import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  AnthropicMessagesAdapter,
  GatewayConcurrencyLimiter,
  OpenAICompatibleAdapter,
  UnsupportedFormError,
  compactGatewayContext,
  executeGatewayCall,
  executeGatewayStream,
  executeGatewayToolLoop,
  resolveModelAlias,
  validateDynamicFormSchema,
  type GatewayStreamChunk,
} from '@azync/ai-runtime';
import { createRuntimeDbConnection, type DbConnection } from '@azync/database';
import { createSafeLogger, createTelemetryRuntime, InMemorySpanExporter } from '@azync/observability';
import {
  PgAuditTrailRepository,
  PgUsageLedgerRepository,
  SafeAppError,
  assertNoSecretCanaries,
} from '@azync/security';
import {
  startScriptedGatewayServer,
  type ScriptedGatewayServer,
} from '../fixtures/provider/scripted-gateway-server.js';
import { ControlledClock } from '../support/clock.js';
import { startIsolatedPostgres, type IsolatedPostgresHarness } from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

describe('S00-06 Gateway Compatibility Synthetic Integration (GW01-GW14)', () => {
  let harness: IsolatedPostgresHarness;
  let apiConn: DbConnection;
  let gateway: ScriptedGatewayServer;
  const clock = new ControlledClock('2026-12-03T12:00:00.000Z');

  beforeAll(async () => {
    harness = await startIsolatedPostgres();
    apiConn = createRuntimeDbConnection(
      { NODE_ENV: 'test', API_DATABASE_URL: harness.urls.apiRuntime },
      'api_runtime',
    );
    await seedSyntheticAccounts(apiConn.db, clock);
    gateway = await startScriptedGatewayServer();
  }, 120_000);

  afterAll(async () => {
    await gateway?.close();
    await apiConn?.close();
    await harness?.stop();
  }, 60_000);

  const syntheticPrivacy = {
    accountId: 'acct_alpha',
    consentGranted: true,
    workflowPermitted: true,
    syntheticModeOnly: true,
  };

  it('GW01 & GW02: basic text and system message on Anthropic candidate and OpenAI fallback', async () => {
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: gateway.baseUrl });
    const openai = new OpenAICompatibleAdapter({ baseUrl: gateway.baseUrl });

    const r1Anthropic = await executeGatewayCall(
      {
        modelAlias: 'candidate-sonnet-synth',
        messages: [{ role: 'user', content: 'GW01_BASIC_TEXT' }],
      },
      { adapters: { anthropic_messages: anthropic }, privacy: syntheticPrivacy },
    );
    expect(r1Anthropic.protocol).toBe('anthropic_messages');
    expect(r1Anthropic.text).toContain('Anthropic-compatible');

    const r1OpenAI = await executeGatewayCall(
      {
        modelAlias: 'fallback-gpt-synth',
        messages: [{ role: 'user', content: 'GW01_BASIC_TEXT' }],
      },
      { adapters: { openai_compatible: openai }, privacy: syntheticPrivacy },
    );
    expect(r1OpenAI.protocol).toBe('openai_compatible');
    expect(r1OpenAI.text).toContain('OpenAI-compatible');

    const r2Anthropic = await executeGatewayCall(
      {
        modelAlias: 'candidate-sonnet-synth',
        systemPrompt: 'SYNTH_SYSTEM_DIRECTIVE_V1',
        messages: [{ role: 'user', content: 'GW02_SYSTEM_CHECK' }],
      },
      { adapters: { anthropic_messages: anthropic }, privacy: syntheticPrivacy },
    );
    expect(r2Anthropic.text).toBe('SYSTEM_DIRECTIVE_CONFIRMED');

    const r2OpenAI = await executeGatewayCall(
      {
        modelAlias: 'fallback-gpt-synth',
        systemPrompt: 'SYNTH_SYSTEM_DIRECTIVE_V1',
        messages: [{ role: 'user', content: 'GW02_SYSTEM_CHECK' }],
      },
      { adapters: { openai_compatible: openai }, privacy: syntheticPrivacy },
    );
    expect(r2OpenAI.text).toBe('SYSTEM_DIRECTIVE_CONFIRMED');
  });

  it('GW03 & GW04: single-step and multi-step tool loops across candidate and fallback', async () => {
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: gateway.baseUrl });
    const openai = new OpenAICompatibleAdapter({ baseUrl: gateway.baseUrl });

    const allowedTools = {
      synth_lookup: {
        definition: {
          name: 'synth_lookup',
          description: 'Synthetic lookup tool',
          inputSchema: { type: 'object' as const, properties: { key: { type: 'string' as const } }, required: ['key'] },
        },
        argsSchema: z.object({ key: z.string() }),
        execute: async (args: Record<string, unknown>) => ({ value: `resolved:${String(args.key)}` }),
      },
      synth_score: {
        definition: {
          name: 'synth_score',
          description: 'Synthetic scoring tool',
          inputSchema: {
            type: 'object' as const,
            properties: { item: { type: 'string' as const }, weight: { type: 'number' as const } },
            required: ['item', 'weight'],
          },
        },
        argsSchema: z.object({ item: z.string(), weight: z.number() }),
        execute: async (args: Record<string, unknown>) => ({ score: Number(args.weight) * 40 }),
      },
    };

    const gw03 = await executeGatewayToolLoop(
      {
        modelAlias: 'candidate-sonnet-synth',
        messages: [{ role: 'user', content: 'GW03_SINGLE_TOOL' }],
      },
      {
        adapters: { anthropic_messages: anthropic },
        privacy: syntheticPrivacy,
        allowedTools,
        maxSteps: 3,
      },
    );
    expect(gw03.stepsExecuted).toBe(2);
    expect(gw03.toolResults).toHaveLength(1);
    expect(gw03.finalResponse.text).toContain('alpha-ok');

    const gw04 = await executeGatewayToolLoop(
      {
        modelAlias: 'fallback-gpt-synth',
        messages: [{ role: 'user', content: 'GW04_MULTI_TOOL' }],
      },
      {
        adapters: { openai_compatible: openai },
        privacy: syntheticPrivacy,
        allowedTools,
        maxSteps: 4,
      },
    );
    expect(gw04.stepsExecuted).toBe(3);
    expect(gw04.toolResults).toHaveLength(2);
    expect(gw04.finalResponse.text).toContain('multi-step completed');
  });

  it('GW05 & GW06: structured schema output and dynamic form validation with fail-closed fallback', async () => {
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: gateway.baseUrl });
    const spec = {
      schemaName: 'match_result',
      jsonSchema: {
        type: 'object' as const,
        required: ['role', 'matchScore', 'synthetic'],
        properties: {
          role: { type: 'string' as const },
          matchScore: { type: 'integer' as const },
          synthetic: { type: 'boolean' as const },
        },
        additionalProperties: false,
      },
      validator: z.object({
        role: z.string(),
        matchScore: z.number().int(),
        synthetic: z.literal(true),
      }),
    };

    const validSchemaResp = await executeGatewayCall(
      {
        modelAlias: 'candidate-sonnet-synth',
        messages: [{ role: 'user', content: 'GW05_SCHEMA_VALID' }],
        structuredOutput: spec,
      },
      { adapters: { anthropic_messages: anthropic }, privacy: syntheticPrivacy },
    );
    expect(validSchemaResp.structuredOutput).toEqual({
      role: 'backend-engineer',
      matchScore: 88,
      synthetic: true,
    });

    await expect(
      executeGatewayCall(
        {
          modelAlias: 'candidate-sonnet-synth',
          messages: [{ role: 'user', content: 'GW05_SCHEMA_INVALID' }],
          structuredOutput: spec,
        },
        { adapters: { anthropic_messages: anthropic }, privacy: syntheticPrivacy },
      ),
    ).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });

    const validFormResp = await executeGatewayCall(
      {
        modelAlias: 'candidate-sonnet-synth',
        messages: [{ role: 'user', content: 'GW06_FORM_VALID' }],
      },
      { adapters: { anthropic_messages: anthropic }, privacy: syntheticPrivacy },
    );
    const parsedForm = validateDynamicFormSchema(JSON.parse(validFormResp.text));
    expect(parsedForm.formId).toBe('clarify_synth_v1');

    const badFormResp = await executeGatewayCall(
      {
        modelAlias: 'candidate-sonnet-synth',
        messages: [{ role: 'user', content: 'GW06_FORM_UNSUPPORTED' }],
      },
      { adapters: { anthropic_messages: anthropic }, privacy: syntheticPrivacy },
    );
    expect(() =>
      validateDynamicFormSchema(JSON.parse(badFormResp.text), { years: 4 }),
    ).toThrowError(UnsupportedFormError);
  });

  it('GW07: SSE streaming for Anthropic and OpenAI + clean client abort', async () => {
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: gateway.baseUrl });
    const openai = new OpenAICompatibleAdapter({ baseUrl: gateway.baseUrl });

    const anthropicModel = resolveModelAlias('candidate-sonnet-synth');
    const anthropicChunks: GatewayStreamChunk[] = [];
    for await (const chunk of anthropic.stream(
      { modelAlias: 'candidate-sonnet-synth', messages: [{ role: 'user', content: 'stream' }] },
      anthropicModel,
    )) {
      anthropicChunks.push(chunk);
    }
    const anthropicText = anthropicChunks
      .filter((c) => c.type === 'text_delta')
      .map((c) => c.textDelta ?? '')
      .join('');
    expect(anthropicText).toBe('Synth stream chunk');
    expect(anthropicChunks.some((c) => c.type === 'usage' && c.usage?.measurementState === 'reported')).toBe(
      true,
    );

    const openaiModel = resolveModelAlias('fallback-gpt-synth');
    const openaiChunks: GatewayStreamChunk[] = [];
    for await (const chunk of openai.stream(
      { modelAlias: 'fallback-gpt-synth', messages: [{ role: 'user', content: 'stream' }] },
      openaiModel,
    )) {
      openaiChunks.push(chunk);
    }
    const openaiText = openaiChunks
      .filter((c) => c.type === 'text_delta')
      .map((c) => c.textDelta ?? '')
      .join('');
    expect(openaiText).toBe('OpenAI stream');

    // Aborted stream
    const ac = new AbortController();
    const abortedChunks: GatewayStreamChunk[] = [];
    for await (const chunk of anthropic.stream(
      { modelAlias: 'candidate-sonnet-synth', messages: [{ role: 'user', content: 'stream' }] },
      anthropicModel,
      ac.signal,
    )) {
      abortedChunks.push(chunk);
      ac.abort();
    }
    expect(abortedChunks.length).toBeGreaterThanOrEqual(1);
    expect(abortedChunks.some((c) => c.type === 'done')).toBe(false);
  });

  it('GW08, GW09, GW10, GW11, GW12: usage unknown, alias mismatch, timeout/fallback on 503 only, concurrency, compaction', async () => {
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: gateway.baseUrl });
    const openai = new OpenAICompatibleAdapter({ baseUrl: gateway.baseUrl });

    // GW08 unknown usage
    const unknownResp = await executeGatewayCall(
      {
        modelAlias: 'candidate-sonnet-synth',
        messages: [{ role: 'user', content: 'GW08_UNKNOWN_USAGE' }],
      },
      { adapters: { anthropic_messages: anthropic }, privacy: syntheticPrivacy },
    );
    expect(unknownResp.usage.measurementState).toBe('unknown');
    expect(unknownResp.usage.totalUnits).toBeNull();

    // GW09 claim vs evidence
    const mismatchResp = await executeGatewayCall(
      {
        modelAlias: 'claim-mismatch-synth',
        messages: [{ role: 'user', content: 'GW01_BASIC_TEXT' }],
      },
      { adapters: { anthropic_messages: anthropic }, privacy: syntheticPrivacy },
    );
    expect(mismatchResp.claimVsEvidence.mismatches.length).toBe(2);

    // GW10 timeout -> PROVIDER_UNAVAILABLE retryable
    await expect(
      executeGatewayCall(
        {
          modelAlias: 'candidate-sonnet-synth',
          messages: [{ role: 'user', content: 'GW10_TIMEOUT_SLOW' }],
          timeoutMs: 80,
        },
        { adapters: { anthropic_messages: anthropic }, privacy: syntheticPrivacy },
      ),
    ).rejects.toMatchObject({ code: 'PROVIDER_UNAVAILABLE', retryable: true });

    // GW10 503 allows explicit fallback to OpenAI-compatible
    const fallbackResp = await executeGatewayCall(
      {
        modelAlias: 'candidate-sonnet-synth',
        messages: [{ role: 'user', content: 'GW10_ERROR_503' }],
      },
      {
        adapters: { anthropic_messages: anthropic, openai_compatible: openai },
        fallbackModelAlias: 'fallback-gpt-synth',
        privacy: syntheticPrivacy,
      },
    );
    expect(fallbackResp.protocol).toBe('openai_compatible');

    // GW11 concurrency limiter
    const limiter = new GatewayConcurrencyLimiter(2, 2);
    const parallel = await Promise.all([
      executeGatewayCall(
        { modelAlias: 'candidate-sonnet-synth', messages: [{ role: 'user', content: 'GW01_BASIC_TEXT' }] },
        { adapters: { anthropic_messages: anthropic }, privacy: syntheticPrivacy, limiter },
      ),
      executeGatewayCall(
        { modelAlias: 'candidate-sonnet-synth', messages: [{ role: 'user', content: 'GW01_BASIC_TEXT' }] },
        { adapters: { anthropic_messages: anthropic }, privacy: syntheticPrivacy, limiter },
      ),
      executeGatewayCall(
        { modelAlias: 'candidate-sonnet-synth', messages: [{ role: 'user', content: 'GW01_BASIC_TEXT' }] },
        { adapters: { anthropic_messages: anthropic }, privacy: syntheticPrivacy, limiter },
      ),
    ]);
    expect(parallel).toHaveLength(3);
    expect(limiter.getStats().active).toBe(0);

    // GW12 compaction
    const compacted = compactGatewayContext({
      systemPrompt: 'System anchor',
      maxContextTokens: 45,
      reservedOutputTokens: 10,
      messages: [
        { role: 'user', content: 'First very long synthetic turn that should be compacted away cleanly' },
        { role: 'user', content: 'Final turn' },
      ],
    });
    expect(compacted.droppedTurns).toBe(1);
    expect(compacted.messages).toHaveLength(1);
  });

  it('GW13 & GW14: durable PG quota reserve/reconcile/release, over-quota block, and sanitized telemetry/audit', async () => {
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: gateway.baseUrl });
    const ledger = new PgUsageLedgerRepository(apiConn.db);
    const auditRepo = new PgAuditTrailRepository(apiConn.db);

    const logs: string[] = [];
    const logger = createSafeLogger({
      service: 'ai-gateway-test',
      sink: { write: (chunk) => logs.push(chunk) },
    });
    const exporter = new InMemorySpanExporter();
    const telemetry = createTelemetryRuntime({
      serviceName: 'ai-gateway-test',
      exporter,
    });

    const { result: gwResp, auditEvent } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: 'acct_alpha',
        actorRole: 'api_runtime',
        action: 'gateway.synthetic_invoke',
        targetType: 'gateway_call',
        targetId: 'gw13_call_1',
        outcome: 'succeeded',
        maskedPayload: { modelAlias: 'candidate-sonnet-synth', synthetic: true },
        now: clock.now(),
      },
      async () =>
        executeGatewayCall(
          {
            requestId: 'req_gw13_1',
            modelAlias: 'candidate-sonnet-synth',
            messages: [{ role: 'user', content: 'GW01_BASIC_TEXT' }],
          },
          {
            adapters: { anthropic_messages: anthropic },
            privacy: syntheticPrivacy,
            logger,
            telemetry,
            quota: {
              ledger,
              idempotencyKey: 'gw13-idem-1',
              operation: 'gateway.synthetic',
              requestedUnits: 40,
              quotaLimit: 50,
              quotaLimitSource: 'canonical_ledger',
            },
          },
        ),
    );

    expect(gwResp.usage.totalUnits).toBe(30);
    expect(auditEvent.action).toBe('gateway.synthetic_invoke');

    // Over-quota rejection against canonical ledger (30 used + 25 requested > 50 limit)
    await expect(
      executeGatewayCall(
        {
          requestId: 'req_gw13_over',
          modelAlias: 'candidate-sonnet-synth',
          messages: [{ role: 'user', content: 'GW01_BASIC_TEXT' }],
        },
        {
          adapters: { anthropic_messages: anthropic },
          privacy: syntheticPrivacy,
          quota: {
            ledger,
            idempotencyKey: 'gw13-idem-over',
            operation: 'gateway.synthetic',
            requestedUnits: 25,
            quotaLimit: 50,
            quotaLimitSource: 'canonical_ledger',
          },
        },
      ),
    ).rejects.toMatchObject({ code: 'QUOTA_EXCEEDED' });

    // Pre-response failure releases reservation cleanly
    await expect(
      executeGatewayCall(
        {
          requestId: 'req_gw13_release',
          modelAlias: 'candidate-sonnet-synth',
          messages: [{ role: 'user', content: 'GW10_ERROR_503' }],
        },
        {
          adapters: { anthropic_messages: anthropic },
          privacy: syntheticPrivacy,
          logger,
          quota: {
            ledger,
            idempotencyKey: 'gw13-idem-release',
            operation: 'gateway.synthetic',
            requestedUnits: 10,
            quotaLimit: 50,
            quotaLimitSource: 'canonical_ledger',
          },
        },
      ),
    ).rejects.toBeInstanceOf(SafeAppError);

    await telemetry.forceFlush();
    const spans = exporter.getFinishedSpans();
    expect(spans.length).toBeGreaterThanOrEqual(1);
    assertNoSecretCanaries(logs.join('\n'), 'gateway.logs');
    assertNoSecretCanaries(spans.map((s) => s.attributes), 'gateway.spans');
    await telemetry.shutdown();
  });

  it('IR-S06-03: bounds stalled SSE body duration with timeoutMs and enforces quota/limiter in executeGatewayStream', async () => {
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: gateway.baseUrl, defaultTimeoutMs: 5000 });
    const openai = new OpenAICompatibleAdapter({ baseUrl: gateway.baseUrl, defaultTimeoutMs: 5000 });
    const ledger = new PgUsageLedgerRepository(apiConn.db);
    const limiter = new GatewayConcurrencyLimiter(1, 1);

    // Stalled Anthropic SSE stream times out with retryable PROVIDER_UNAVAILABLE and releases quota
    const consumeStalledAnthropic = async () => {
      for await (const _chunk of executeGatewayStream(
        {
          requestId: 'req_sse_stall_anth',
          modelAlias: 'candidate-sonnet-synth',
          messages: [{ role: 'user', content: 'GW07_SSE_STALL' }],
          timeoutMs: 80,
        },
        {
          adapters: { anthropic_messages: anthropic },
          privacy: syntheticPrivacy,
          limiter,
          quota: {
            ledger,
            idempotencyKey: 'gw07-stall-anth',
            operation: 'gateway.stream_stall',
            requestedUnits: 10,
            quotaLimit: 500,
            quotaLimitSource: 'canonical_ledger',
          },
        },
      )) {
        // wait for stall timeout
      }
    };
    await expect(consumeStalledAnthropic()).rejects.toMatchObject({
      code: 'PROVIDER_UNAVAILABLE',
      retryable: true,
    });
    expect(limiter.getStats().active).toBe(0);

    // Stalled OpenAI SSE stream also times out with retryable PROVIDER_UNAVAILABLE
    const consumeStalledOpenAI = async () => {
      for await (const _chunk of openai.stream(
        {
          requestId: 'req_sse_stall_oai',
          modelAlias: 'fallback-gpt-synth',
          messages: [{ role: 'user', content: 'GW07_SSE_STALL' }],
          timeoutMs: 80,
        },
        resolveModelAlias('fallback-gpt-synth'),
      )) {
        // wait for stall timeout
      }
    };
    await expect(consumeStalledOpenAI()).rejects.toMatchObject({
      code: 'PROVIDER_UNAVAILABLE',
      retryable: true,
    });

    // Successful executeGatewayStream reconciles usage and releases limiter slot
    const chunks: GatewayStreamChunk[] = [];
    for await (const chunk of executeGatewayStream(
      {
        requestId: 'req_stream_ok',
        modelAlias: 'candidate-sonnet-synth',
        messages: [{ role: 'user', content: 'GW07_STREAM' }],
      },
      {
        adapters: { anthropic_messages: anthropic },
        privacy: syntheticPrivacy,
        limiter,
        quota: {
          ledger,
          idempotencyKey: 'gw07-stream-ok',
          operation: 'gateway.stream_ok',
          requestedUnits: 30,
          quotaLimit: 500,
          quotaLimitSource: 'canonical_ledger',
        },
      },
    )) {
      chunks.push(chunk);
    }
    expect(chunks.some((c) => c.type === 'usage' && c.usage?.totalUnits === 24)).toBe(true);
    expect(chunks.some((c) => c.type === 'done')).toBe(true);
    expect(limiter.getStats().active).toBe(0);
  });
});
