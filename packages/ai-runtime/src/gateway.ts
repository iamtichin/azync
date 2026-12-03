import { createHash } from 'node:crypto';
import type { SafeLogger, TelemetryRuntime } from '@azync/observability';
import { SafeAppError, maskAccountId, type NormalizedUsage } from '@azync/security';
import { resolveModelAlias } from './capabilities.js';
import { compactGatewayContext } from './compaction.js';
import type { GatewayConcurrencyLimiter } from './concurrency.js';
import { assertFallbackAllowed } from './errors.js';
import { validateStructuredOutput } from './forms.js';
import {
  assertGatewayPrivacyAuthorized,
  assertSafeGatewayPayload,
  type GatewayPrivacyContext,
} from './privacy.js';
import type {
  GatewayAdapter,
  GatewayMessage,
  GatewayProtocol,
  GatewayRequest,
  GatewayResponse,
  GatewayStreamChunk,
  GatewayToolCall,
  GatewayToolDefinition,
  GatewayToolResult,
  ModelAliasEntry,
} from './types.js';
import type { z } from 'zod';

export interface UsageLedgerPort {
  reserveUsage(input: {
    accountId: string;
    idempotencyKey: string;
    operation: string;
    requestedUnits: number;
    quotaLimit: number;
    pricingVersion: string;
    payloadHash: string;
    traceId?: string | null;
  }): Promise<{ id: string }>;
  reconcileUsage(input: {
    accountId: string;
    idempotencyKey: string;
    reservationId?: string | null;
    provider: string;
    model: string;
    pricingVersion: string;
    inputTokens?: number | null;
    outputTokens?: number | null;
    totalUnits?: number | null;
    estimatedUnits?: number | null;
    traceId?: string | null;
  }): Promise<{ id: string; measurementState: string }>;
  releaseUsage(input: { accountId: string; reservationId: string }): Promise<unknown>;
}

export interface GatewayQuotaOptions {
  ledger: UsageLedgerPort;
  idempotencyKey: string;
  operation: string;
  requestedUnits: number;
  quotaLimit: number;
  quotaLimitSource?: 'canonical_ledger' | 'provider_marketing_claim';
}

export interface ExecuteGatewayOptions {
  adapters: Partial<Record<GatewayProtocol, GatewayAdapter>>;
  privacy: GatewayPrivacyContext;
  limiter?: GatewayConcurrencyLimiter;
  quota?: GatewayQuotaOptions;
  fallbackModelAlias?: string;
  customRegistry?: Readonly<Record<string, ModelAliasEntry>>;
  logger?: SafeLogger;
  telemetry?: TelemetryRuntime;
  signal?: AbortSignal;
}

export interface AllowedToolHandler {
  definition: GatewayToolDefinition;
  argsSchema: z.ZodType<Record<string, unknown>>;
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}

export interface ToolLoopOptions extends ExecuteGatewayOptions {
  allowedTools: Readonly<Record<string, AllowedToolHandler>>;
  maxSteps: number;
}

export interface ToolLoopResult {
  finalResponse: GatewayResponse;
  stepsExecuted: number;
  toolResults: GatewayToolResult[];
}

function hashGatewayPayload(request: GatewayRequest, model: ModelAliasEntry): string {
  return createHash('sha256')
    .update(
      JSON.stringify({
        model: model.canonicalModel,
        systemPrompt: request.systemPrompt ?? null,
        messages: request.messages,
      }),
    )
    .digest('hex');
}

function assertValidCanonicalQuota(quota: GatewayQuotaOptions): void {
  if (quota.quotaLimitSource === 'provider_marketing_claim') {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      'Provider marketing quota claims (e.g. 10M assumption) cannot be used as canonical quotaLimit',
    );
  }
  if (!Number.isInteger(quota.quotaLimit) || quota.quotaLimit < 0) {
    throw new SafeAppError('VALIDATION_FAILED', 'Canonical quotaLimit must be a non-negative integer');
  }
}

function buildCompactedRequest(request: GatewayRequest, model: ModelAliasEntry): GatewayRequest {
  const compacted = compactGatewayContext({
    systemPrompt: request.systemPrompt,
    messages: request.messages,
    maxContextTokens: model.capabilities.contextWindowTokens,
    reservedOutputTokens: Math.min(
      request.maxTokens ?? model.capabilities.maxOutputTokens,
      model.capabilities.maxOutputTokens,
    ),
  });

  return {
    ...request,
    systemPrompt: compacted.systemPrompt,
    messages: compacted.messages,
  };
}

async function invokeSingleAdapter(
  adapter: GatewayAdapter,
  request: GatewayRequest,
  model: ModelAliasEntry,
  options: ExecuteGatewayOptions,
): Promise<GatewayResponse> {
  const runCall = async (): Promise<GatewayResponse> => {
    const effectiveRequest = buildCompactedRequest(request, model);

    const callFn = (): Promise<GatewayResponse> =>
      options.limiter
        ? options.limiter.run(() => adapter.invoke(effectiveRequest, model, options.signal))
        : adapter.invoke(effectiveRequest, model, options.signal);

    const response = options.telemetry
      ? await options.telemetry.withTraceSpan(
          'gateway.invoke',
          () => callFn(),
          {
            attributes: {
              'gateway.protocol': model.protocol,
              'gateway.model': model.canonicalModel,
              'gateway.account_masked': maskAccountId(options.privacy.accountId),
            },
          },
        )
      : await callFn();

    if (request.structuredOutput) {
      response.structuredOutput = validateStructuredOutput(
        response.text,
        request.structuredOutput,
      );
    }

    return response;
  };

  return runCall();
}

export async function executeGatewayCall(
  request: GatewayRequest,
  options: ExecuteGatewayOptions,
): Promise<GatewayResponse> {
  assertGatewayPrivacyAuthorized(options.privacy, request);

  const primaryModel = resolveModelAlias(request.modelAlias, options.customRegistry);
  const primaryAdapter = options.adapters[primaryModel.protocol];
  if (!primaryAdapter) {
    throw new SafeAppError(
      'PROVIDER_UNAVAILABLE',
      `No adapter configured for protocol ${primaryModel.protocol}`,
    );
  }

  let reservationId: string | null = null;
  if (options.quota) {
    assertValidCanonicalQuota(options.quota);
    const reservation = await options.quota.ledger.reserveUsage({
      accountId: options.privacy.accountId,
      idempotencyKey: `${options.quota.idempotencyKey}:reserve`,
      operation: options.quota.operation,
      requestedUnits: options.quota.requestedUnits,
      quotaLimit: options.quota.quotaLimit,
      pricingVersion: primaryModel.pricingVersion,
      payloadHash: hashGatewayPayload(request, primaryModel),
      traceId: request.traceId ?? null,
    });
    reservationId = reservation.id;
  }

  const executeWithOptionalFallback = async (): Promise<GatewayResponse> => {
    try {
      return await invokeSingleAdapter(primaryAdapter, request, primaryModel, options);
    } catch (err) {
      // GW10: Never automatically fall back across providers/protocols on auth (401/403) or quota (429).
      assertFallbackAllowed(err);

      if (!options.fallbackModelAlias) {
        throw err;
      }

      const fallbackModel = resolveModelAlias(options.fallbackModelAlias, options.customRegistry);
      const fallbackAdapter = options.adapters[fallbackModel.protocol];
      if (!fallbackAdapter) {
        throw err;
      }

      options.logger?.warn('gateway.fallback_invoked', {
        requestId: request.requestId,
        traceId: request.traceId,
        accountIdMasked: maskAccountId(options.privacy.accountId),
        meta: {
          fromProtocol: primaryModel.protocol,
          toProtocol: fallbackModel.protocol,
        },
      });

      return await invokeSingleAdapter(fallbackAdapter, request, fallbackModel, options);
    }
  };

  let response: GatewayResponse;
  try {
    response = await executeWithOptionalFallback();
  } catch (err) {
    if (options.quota && reservationId) {
      await options.quota.ledger
        .releaseUsage({
          accountId: options.privacy.accountId,
          reservationId,
        })
        .catch(() => undefined);
    }
    options.logger?.error(
      'gateway.call_failed',
      {
        requestId: request.requestId,
        traceId: request.traceId,
        accountIdMasked: maskAccountId(options.privacy.accountId),
        errorCode: err instanceof SafeAppError ? err.code : 'PROVIDER_UNAVAILABLE',
      },
      err,
    );
    throw err;
  }

  if (options.quota) {
    const usage: NormalizedUsage = response.usage;
    await options.quota.ledger.reconcileUsage({
      accountId: options.privacy.accountId,
      idempotencyKey: `${options.quota.idempotencyKey}:reconcile`,
      reservationId,
      provider: usage.provider,
      model: usage.model,
      pricingVersion: usage.pricingVersion,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      totalUnits: usage.totalUnits,
      traceId: request.traceId ?? null,
    });
  }

  options.logger?.info('gateway.call_succeeded', {
    requestId: request.requestId,
    traceId: request.traceId,
    accountIdMasked: maskAccountId(options.privacy.accountId),
    durationMs: response.latencyMs,
    outcome: response.usage.measurementState,
    meta: {
      protocol: response.protocol,
      model: response.canonicalModel,
    },
  });

  return response;
}

/**
 * Executes a streaming gateway call with GW14 privacy check, GW12 compaction,
 * GW11 concurrency limiting, and GW13 quota reserve/reconcile/release.
 */
export async function* executeGatewayStream(
  request: GatewayRequest,
  options: ExecuteGatewayOptions,
): AsyncIterable<GatewayStreamChunk> {
  assertGatewayPrivacyAuthorized(options.privacy, request);

  const primaryModel = resolveModelAlias(request.modelAlias, options.customRegistry);
  const primaryAdapter = options.adapters[primaryModel.protocol];
  if (!primaryAdapter) {
    throw new SafeAppError(
      'PROVIDER_UNAVAILABLE',
      `No adapter configured for protocol ${primaryModel.protocol}`,
    );
  }

  let reservationId: string | null = null;
  if (options.quota) {
    assertValidCanonicalQuota(options.quota);
    const reservation = await options.quota.ledger.reserveUsage({
      accountId: options.privacy.accountId,
      idempotencyKey: `${options.quota.idempotencyKey}:reserve`,
      operation: options.quota.operation,
      requestedUnits: options.quota.requestedUnits,
      quotaLimit: options.quota.quotaLimit,
      pricingVersion: primaryModel.pricingVersion,
      payloadHash: hashGatewayPayload(request, primaryModel),
      traceId: request.traceId ?? null,
    });
    reservationId = reservation.id;
  }

  const effectiveRequest = buildCompactedRequest(request, primaryModel);
  const streamIterable = options.limiter
    ? options.limiter.runStream(() =>
        primaryAdapter.stream(effectiveRequest, primaryModel, options.signal),
      )
    : primaryAdapter.stream(effectiveRequest, primaryModel, options.signal);

  const startMs = Date.now();
  let terminalUsage: NormalizedUsage | null = null;
  let streamFailed = false;
  let caughtErr: unknown = null;

  try {
    for await (const chunk of streamIterable) {
      if (chunk.type === 'usage') {
        terminalUsage = chunk.usage ?? null;
      } else if (chunk.type === 'error') {
        streamFailed = true;
      }
      yield chunk;
    }
  } catch (err) {
    streamFailed = true;
    caughtErr = err;
    throw err;
  } finally {
    const durationMs = Date.now() - startMs;
    if (options.quota) {
      if (terminalUsage && !streamFailed) {
        await options.quota.ledger.reconcileUsage({
          accountId: options.privacy.accountId,
          idempotencyKey: `${options.quota.idempotencyKey}:reconcile`,
          reservationId,
          provider: terminalUsage.provider,
          model: terminalUsage.model,
          pricingVersion: terminalUsage.pricingVersion,
          inputTokens: terminalUsage.inputTokens,
          outputTokens: terminalUsage.outputTokens,
          totalUnits: terminalUsage.totalUnits,
          traceId: request.traceId ?? null,
        });
      } else if (reservationId) {
        await options.quota.ledger
          .releaseUsage({
            accountId: options.privacy.accountId,
            reservationId,
          })
          .catch(() => undefined);
      }
    }

    if (streamFailed || !terminalUsage) {
      options.logger?.error(
        'gateway.stream_failed',
        {
          requestId: request.requestId,
          traceId: request.traceId,
          accountIdMasked: maskAccountId(options.privacy.accountId),
          durationMs,
          errorCode: caughtErr instanceof SafeAppError ? caughtErr.code : 'PROVIDER_UNAVAILABLE',
        },
        caughtErr,
      );
    } else {
      options.logger?.info('gateway.stream_succeeded', {
        requestId: request.requestId,
        traceId: request.traceId,
        accountIdMasked: maskAccountId(options.privacy.accountId),
        durationMs,
        outcome: terminalUsage.measurementState,
        meta: {
          protocol: primaryModel.protocol,
          model: primaryModel.canonicalModel,
        },
      });
    }
  }
}

async function runAllowedToolCall(
  toolCall: GatewayToolCall,
  allowedTools: Readonly<Record<string, AllowedToolHandler>>,
): Promise<GatewayToolResult> {
  const handler = Object.prototype.hasOwnProperty.call(allowedTools, toolCall.name)
    ? allowedTools[toolCall.name]
    : undefined;
  if (!handler) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      `Tool call rejected: ${toolCall.name} is not in the explicit allowlist`,
    );
  }
  const parsedArgs = handler.argsSchema.safeParse(toolCall.arguments);
  if (!parsedArgs.success) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      `Tool call ${toolCall.name} failed argument schema validation`,
    );
  }
  const output = await handler.execute(parsedArgs.data);
  return {
    toolCallId: toolCall.id,
    name: toolCall.name,
    output,
  };
}

/**
 * Executes single-step (GW03) and multi-step (GW04) tool loops bounded by maxSteps,
 * enforcing explicit tool allowlist and Zod argument validation on every tool call.
 */
export async function executeGatewayToolLoop(
  initialRequest: GatewayRequest,
  options: ToolLoopOptions,
): Promise<ToolLoopResult> {
  if (!Number.isInteger(options.maxSteps) || options.maxSteps < 1) {
    throw new SafeAppError('VALIDATION_FAILED', 'maxSteps must be a positive integer');
  }

  const tools = Object.values(options.allowedTools).map((entry) => entry.definition);
  let messages: GatewayMessage[] = [...initialRequest.messages];
  const allToolResults: GatewayToolResult[] = [];

  for (let step = 1; step <= options.maxSteps; step += 1) {
    const stepRequest: GatewayRequest = {
      ...initialRequest,
      messages,
      tools,
    };
    const response = await executeGatewayCall(stepRequest, options);

    if (response.toolCalls.length === 0) {
      return {
        finalResponse: response,
        stepsExecuted: step,
        toolResults: allToolResults,
      };
    }

    const assistantBlocks = [
      ...(response.text ? [{ type: 'text' as const, text: response.text }] : []),
      ...response.toolCalls.map((tc) => ({
        type: 'tool_use' as const,
        id: tc.id,
        name: tc.name,
        input: tc.arguments,
      })),
    ];
    messages = [...messages, { role: 'assistant', content: assistantBlocks }];

    for (const tc of response.toolCalls) {
      const toolResult = await runAllowedToolCall(tc, options.allowedTools);
      assertSafeGatewayPayload(toolResult.output, `gateway.tool_result.${tc.name}`);
      allToolResults.push(toolResult);
      messages.push({
        role: 'tool',
        toolCallId: tc.id,
        toolName: tc.name,
        content: JSON.stringify(toolResult.output),
      });
    }
  }

  throw new SafeAppError(
    'VALIDATION_FAILED',
    `Tool loop exceeded maxSteps (${options.maxSteps}) without final response`,
  );
}
