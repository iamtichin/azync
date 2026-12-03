import { SafeAppError, normalizeUsageMeasurement } from '@azync/security';
import {
  buildGatewayHeaders,
  executeGatewayFetch,
  executeGatewayStreamFetch,
  parseSseStream,
  parseToolCallArguments,
  toNonNegativeIntOrNull,
} from './shared.js';
import type {
  GatewayAdapter,
  GatewayAdapterOptions,
  GatewayMessage,
  GatewayRequest,
  GatewayResponse,
  GatewayStreamChunk,
  GatewayToolCall,
  ModelAliasEntry,
} from '../types.js';

interface OpenAIChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_calls?: Array<{
    id: string;
    type: 'function';
    function: { name: string; arguments: string };
  }>;
  tool_call_id?: string;
  name?: string;
}

interface OpenAIChatResponsePayload {
  model?: string;
  choices?: Array<{
    finish_reason?: string;
    message?: {
      content?: string | null;
      tool_calls?: Array<{
        id: string;
        type: 'function';
        function: { name: string; arguments: string };
      }>;
    };
  }>;
  usage?: {
    prompt_tokens?: unknown;
    completion_tokens?: unknown;
    total_tokens?: unknown;
  };
}

function mapMessagesToOpenAI(
  systemPrompt: string | undefined,
  messages: GatewayMessage[],
): OpenAIChatMessage[] {
  const out: OpenAIChatMessage[] = [];
  if (systemPrompt) {
    out.push({ role: 'system', content: systemPrompt });
  }
  for (const msg of messages) {
    if (msg.role === 'tool') {
      out.push({
        role: 'tool',
        tool_call_id: msg.toolCallId ?? '',
        name: msg.toolName,
        content: typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content),
      });
      continue;
    }
    if (typeof msg.content === 'string') {
      out.push({ role: msg.role, content: msg.content });
      continue;
    }
    const textParts: string[] = [];
    const toolCalls: NonNullable<OpenAIChatMessage['tool_calls']> = [];
    const toolResults: OpenAIChatMessage[] = [];
    for (const block of msg.content) {
      if (block.type === 'text') {
        textParts.push(block.text);
      } else if (block.type === 'tool_use') {
        toolCalls.push({
          id: block.id,
          type: 'function',
          function: { name: block.name, arguments: JSON.stringify(block.input) },
        });
      } else {
        toolResults.push({
          role: 'tool',
          tool_call_id: block.toolUseId,
          content: block.content,
        });
      }
    }
    if (textParts.length > 0 || toolCalls.length > 0) {
      out.push({
        role: msg.role,
        content: textParts.length > 0 ? textParts.join('') : null,
        ...(toolCalls.length > 0 ? { tool_calls: toolCalls } : {}),
      });
    }
    out.push(...toolResults);
  }
  return out;
}

export class OpenAICompatibleAdapter implements GatewayAdapter {
  public readonly protocol = 'openai_compatible' as const;
  private readonly baseUrl: string;
  private readonly authToken?: string;
  private readonly defaultTimeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: GatewayAdapterOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.authToken = options.authToken;
    this.defaultTimeoutMs = options.defaultTimeoutMs ?? 5_000;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  private buildBody(request: GatewayRequest, model: ModelAliasEntry, stream: boolean): string {
    const payload: Record<string, unknown> = {
      model: model.canonicalModel,
      max_tokens: request.maxTokens ?? model.capabilities.maxOutputTokens,
      messages: mapMessagesToOpenAI(request.systemPrompt, request.messages),
      stream,
    };
    if (stream) {
      payload.stream_options = { include_usage: true };
    }
    if (request.temperature !== undefined) {
      payload.temperature = request.temperature;
    }
    if (request.tools && request.tools.length > 0) {
      payload.tools = request.tools.map((t) => ({
        type: 'function',
        function: {
          name: t.name,
          description: t.description,
          parameters: t.inputSchema,
        },
      }));
    }
    if (request.structuredOutput) {
      payload.response_format = {
        type: 'json_schema',
        json_schema: {
          name: request.structuredOutput.schemaName,
          strict: true,
          schema: request.structuredOutput.jsonSchema,
        },
      };
    }
    return JSON.stringify(payload);
  }

  private buildRequestHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};
    if (this.authToken) {
      headers.authorization = `Bearer ${this.authToken}`;
    }
    return buildGatewayHeaders(headers);
  }

  async invoke(
    request: GatewayRequest,
    model: ModelAliasEntry,
    signal?: AbortSignal,
  ): Promise<GatewayResponse> {
    const startMs = Date.now();
    const response = await executeGatewayFetch({
      fetchImpl: this.fetchImpl,
      url: `${this.baseUrl}/v1/chat/completions`,
      headers: this.buildRequestHeaders(),
      body: this.buildBody(request, model, false),
      timeoutMs: request.timeoutMs ?? this.defaultTimeoutMs,
      protocol: this.protocol,
      requestId: request.requestId,
      traceId: request.traceId,
      parentSignal: signal,
    });

    const data = (await response.json()) as OpenAIChatResponsePayload;
    const choice = data.choices?.[0];
    const message = choice?.message;
    const toolCalls: GatewayToolCall[] = (message?.tool_calls ?? []).map((tc) => ({
      id: tc.id,
      name: tc.function.name,
      arguments: parseToolCallArguments(tc.function.arguments, tc.function.name, {
        protocol: this.protocol,
        requestId: request.requestId,
        traceId: request.traceId,
      }),
    }));

    const usage = normalizeUsageMeasurement({
      provider: model.provider,
      model: model.canonicalModel,
      pricingVersion: model.pricingVersion,
      inputTokens: toNonNegativeIntOrNull(data.usage?.prompt_tokens),
      outputTokens: toNonNegativeIntOrNull(data.usage?.completion_tokens),
      totalUnits: toNonNegativeIntOrNull(data.usage?.total_tokens),
    });

    return {
      protocol: this.protocol,
      provider: model.provider,
      modelAlias: model.alias,
      canonicalModel: data.model ?? model.canonicalModel,
      apiVersion: model.apiVersion,
      text: message?.content ?? '',
      toolCalls,
      usage,
      stopReason: choice?.finish_reason ?? 'stop',
      latencyMs: Date.now() - startMs,
      claimVsEvidence: model.claimVsEvidence,
    };
  }

  async *stream(
    request: GatewayRequest,
    model: ModelAliasEntry,
    signal?: AbortSignal,
  ): AsyncIterable<GatewayStreamChunk> {
    const { response, signal: streamSignal, isTimedOut, cleanup } =
      await executeGatewayStreamFetch({
        fetchImpl: this.fetchImpl,
        url: `${this.baseUrl}/v1/chat/completions`,
        headers: this.buildRequestHeaders(),
        body: this.buildBody(request, model, true),
        timeoutMs: request.timeoutMs ?? this.defaultTimeoutMs,
        protocol: this.protocol,
        requestId: request.requestId,
        traceId: request.traceId,
        parentSignal: signal,
      });

    try {
      if (!response.body) {
        throw new SafeAppError('PROVIDER_UNAVAILABLE', 'OpenAI-compatible stream missing body', {
          retryable: true,
        });
      }

      let promptTokens: number | null = null;
      let completionTokens: number | null = null;
      let totalTokens: number | null = null;
      let stopReason = 'stop';

      for await (const evt of parseSseStream(response.body, {
        signal: streamSignal,
        isTimedOut,
        protocol: this.protocol,
        requestId: request.requestId,
        traceId: request.traceId,
      })) {
        if (evt.data === '[DONE]') {
          const usage = normalizeUsageMeasurement({
            provider: model.provider,
            model: model.canonicalModel,
            pricingVersion: model.pricingVersion,
            inputTokens: promptTokens,
            outputTokens: completionTokens,
            totalUnits: totalTokens,
          });
          yield { type: 'usage', usage };
          yield { type: 'done', stopReason };
          return;
        }

        let parsed: {
          choices?: Array<{
            finish_reason?: string | null;
            delta?: { content?: string | null };
          }>;
          usage?: {
            prompt_tokens?: unknown;
            completion_tokens?: unknown;
            total_tokens?: unknown;
          };
        };
        try {
          parsed = JSON.parse(evt.data) as typeof parsed;
        } catch {
          continue;
        }

        const choice = parsed.choices?.[0];
        if (typeof choice?.delta?.content === 'string' && choice.delta.content.length > 0) {
          yield { type: 'text_delta', textDelta: choice.delta.content };
        }
        if (choice?.finish_reason) {
          stopReason = choice.finish_reason;
        }
        if (parsed.usage) {
          promptTokens = toNonNegativeIntOrNull(parsed.usage.prompt_tokens);
          completionTokens = toNonNegativeIntOrNull(parsed.usage.completion_tokens);
          totalTokens = toNonNegativeIntOrNull(parsed.usage.total_tokens);
        }
      }
    } finally {
      cleanup();
    }
  }
}
