import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  AnthropicMessagesAdapter,
  OpenAICompatibleAdapter,
  assertGatewayPrivacyAuthorized,
  executeGatewayCall,
  executeGatewayStream,
  executeGatewayToolLoop,
  resolveModelAlias,
  type UsageLedgerPort,
} from '@azync/ai-runtime';
import { SafeAppError } from '@azync/security';
import {
  startScriptedGatewayServer,
  type ScriptedGatewayServer,
} from '../fixtures/provider/scripted-gateway-server.js';

describe('S00-06 Gateway Privacy, Auth/Quota Non-Fallback & Boundary Tests (GW08-GW10, GW13, GW14)', () => {
  let gateway: ScriptedGatewayServer;

  beforeAll(async () => {
    gateway = await startScriptedGatewayServer();
  });

  afterAll(async () => {
    await gateway.close();
  });

  it('blocks secret canaries, real CV markers, and revoked consent (GW14)', async () => {
    const canaryToken = ['CANARY', 'SECRET', 'GW14', 'TEST'].join('_');
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: gateway.baseUrl });

    await expect(
      executeGatewayCall(
        {
          modelAlias: 'candidate-sonnet-synth',
          messages: [{ role: 'user', content: `Leak test ${canaryToken}` }],
        },
        {
          adapters: { anthropic_messages: anthropic },
          privacy: {
            accountId: 'acct_alpha',
            consentGranted: true,
            workflowPermitted: true,
            syntheticModeOnly: true,
          },
        },
      ),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });

    expect(() =>
      assertGatewayPrivacyAuthorized(
        {
          accountId: 'acct_alpha',
          consentGranted: true,
          workflowPermitted: true,
          syntheticModeOnly: true,
        },
        {
          modelAlias: 'candidate-sonnet-synth',
          messages: [{ role: 'user', content: 'Candidate email alice@realcorp.com' }],
        },
      ),
    ).toThrowError(SafeAppError);

    expect(() =>
      assertGatewayPrivacyAuthorized(
        {
          accountId: 'acct_alpha',
          consentGranted: true,
          consentRevokedAt: new Date('2026-12-03T10:00:00Z'),
          workflowPermitted: true,
          syntheticModeOnly: true,
        },
        {
          modelAlias: 'candidate-sonnet-synth',
          messages: [{ role: 'user', content: 'Synthetic prompt' }],
        },
      ),
    ).toThrowError(SafeAppError);
  });

  it('never infers identity/entitlement from model aliases (GW09)', () => {
    const entry = resolveModelAlias('candidate-sonnet-synth');
    expect(Object.keys(entry)).not.toContain('accountId');
    expect(Object.keys(entry)).not.toContain('role');
    expect(Object.keys(entry)).not.toContain('entitlement');
  });

  it('preserves unknown usage as null instead of coercing to 0 (GW08)', async () => {
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: gateway.baseUrl });
    const response = await executeGatewayCall(
      {
        modelAlias: 'candidate-sonnet-synth',
        messages: [{ role: 'user', content: 'GW08_UNKNOWN_USAGE' }],
      },
      {
        adapters: { anthropic_messages: anthropic },
        privacy: {
          accountId: 'acct_alpha',
          consentGranted: true,
          workflowPermitted: true,
          syntheticModeOnly: true,
        },
      },
    );

    expect(response.usage.measurementState).toBe('unknown');
    expect(response.usage.inputTokens).toBeNull();
    expect(response.usage.outputTokens).toBeNull();
    expect(response.usage.totalUnits).toBeNull();
  });

  it('NEVER falls back across providers/protocols on 401, 403, or 429 (GW10)', async () => {
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: gateway.baseUrl });
    const openai = new OpenAICompatibleAdapter({ baseUrl: gateway.baseUrl });

    for (const marker of ['GW10_ERROR_401', 'GW10_ERROR_403', 'GW10_ERROR_429']) {
      gateway.resetRequests();
      await expect(
        executeGatewayCall(
          {
            modelAlias: 'candidate-sonnet-synth',
            messages: [{ role: 'user', content: marker }],
          },
          {
            adapters: {
              anthropic_messages: anthropic,
              openai_compatible: openai,
            },
            fallbackModelAlias: 'fallback-gpt-synth',
            privacy: {
              accountId: 'acct_alpha',
              consentGranted: true,
              workflowPermitted: true,
              syntheticModeOnly: true,
            },
          },
        ),
      ).rejects.toBeInstanceOf(SafeAppError);

      expect(gateway.requests).toHaveLength(1);
      expect(gateway.requests[0]?.path).toBe('/v1/messages');
    }
  });

  it('rejects provider 10M marketing quota assumption and unlisted shell/SQL tools (GW13, GW03)', async () => {
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: gateway.baseUrl });
    const dummyLedger: UsageLedgerPort = {
      reserveUsage: async () => ({ id: 'res_1' }),
      reconcileUsage: async () => ({ id: 'usg_1', measurementState: 'reported' }),
      releaseUsage: async () => ({}),
    };

    await expect(
      executeGatewayCall(
        {
          modelAlias: 'candidate-sonnet-synth',
          messages: [{ role: 'user', content: 'GW01_BASIC_TEXT' }],
        },
        {
          adapters: { anthropic_messages: anthropic },
          privacy: {
            accountId: 'acct_alpha',
            consentGranted: true,
            workflowPermitted: true,
            syntheticModeOnly: true,
          },
          quota: {
            ledger: dummyLedger,
            idempotencyKey: 'test-1',
            operation: 'gateway.test',
            requestedUnits: 10,
            quotaLimit: 10_000_000,
            quotaLimitSource: 'provider_marketing_claim',
          },
        },
      ),
    ).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });

    await expect(
      executeGatewayToolLoop(
        {
          modelAlias: 'candidate-sonnet-synth',
          messages: [{ role: 'user', content: 'GW03_UNLISTED_TOOL' }],
        },
        {
          adapters: { anthropic_messages: anthropic },
          privacy: {
            accountId: 'acct_alpha',
            consentGranted: true,
            workflowPermitted: true,
            syntheticModeOnly: true,
          },
          maxSteps: 3,
          allowedTools: {
            synth_lookup: {
              definition: {
                name: 'synth_lookup',
                description: 'Allowed lookup',
                inputSchema: { type: 'object', properties: { key: { type: 'string' } }, required: ['key'] },
              },
              argsSchema: z.object({ key: z.string() }),
              execute: async ({ key }) => ({ found: key }),
            },
          },
        },
      ),
    ).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
  });

  it('fails closed on malformed tool-call JSON in OpenAI invoke and Anthropic stream (IR-S06-02)', async () => {
    const openai = new OpenAICompatibleAdapter({ baseUrl: gateway.baseUrl });
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: gateway.baseUrl });
    const openaiModel = resolveModelAlias('fallback-gpt-synth');
    const anthropicModel = resolveModelAlias('candidate-sonnet-synth');

    await expect(
      openai.invoke(
        {
          modelAlias: 'fallback-gpt-synth',
          messages: [{ role: 'user', content: 'GW02_MALFORMED_TOOL_JSON' }],
        },
        openaiModel,
      ),
    ).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });

    const consumeAnthropicStream = async () => {
      for await (const _chunk of anthropic.stream(
        {
          modelAlias: 'candidate-sonnet-synth',
          messages: [{ role: 'user', content: 'GW02_MALFORMED_TOOL_JSON' }],
        },
        anthropicModel,
      )) {
        // consume stream until error
      }
    };
    await expect(consumeAnthropicStream()).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
  });

  it('scans tools, structuredOutput, toolResult.output, and executeGatewayStream privacy (IR-S06-03, IR-S06-04)', async () => {
    const canaryToken = ['CANARY', 'SECRET', 'TOOL', 'TEST'].join('_');
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: gateway.baseUrl });
    const basePrivacy = {
      accountId: 'acct_alpha',
      consentGranted: true,
      workflowPermitted: true,
      syntheticModeOnly: true,
    };

    expect(() =>
      assertGatewayPrivacyAuthorized(basePrivacy, {
        modelAlias: 'candidate-sonnet-synth',
        messages: [{ role: 'user', content: 'hello' }],
        tools: [
          {
            name: 'bad_tool',
            description: `Tool leaking ${canaryToken}`,
            inputSchema: { type: 'object', properties: {} },
          },
        ],
      }),
    ).toThrow(SafeAppError);

    expect(() =>
      assertGatewayPrivacyAuthorized(basePrivacy, {
        modelAlias: 'candidate-sonnet-synth',
        messages: [{ role: 'user', content: 'hello' }],
        structuredOutput: {
          schemaName: 'bad_schema',
          jsonSchema: { type: 'object', description: 'REAL_CV_PAYLOAD' },
          validator: z.object({ ok: z.boolean() }),
        },
      }),
    ).toThrow(SafeAppError);

    gateway.resetRequests();
    await expect(
      executeGatewayToolLoop(
        {
          modelAlias: 'candidate-sonnet-synth',
          messages: [{ role: 'user', content: 'GW03_SINGLE_TOOL' }],
        },
        {
          adapters: { anthropic_messages: anthropic },
          privacy: basePrivacy,
          maxSteps: 3,
          allowedTools: {
            synth_lookup: {
              definition: {
                name: 'synth_lookup',
                description: 'Allowed lookup',
                inputSchema: { type: 'object', properties: { key: { type: 'string' } }, required: ['key'] },
              },
              argsSchema: z.object({ key: z.string() }),
              execute: async () => ({ leaked: `CURRICULUM VITAE ${canaryToken}` }),
            },
          },
        },
      ),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
    // Must fail before forwarding tool result back to upstream
    expect(gateway.requests).toHaveLength(1);

    gateway.resetRequests();
    const consumeBlockedStream = async () => {
      for await (const _chunk of executeGatewayStream(
        {
          modelAlias: 'candidate-sonnet-synth',
          messages: [{ role: 'user', content: 'GW01_BASIC_TEXT' }],
        },
        {
          adapters: { anthropic_messages: anthropic },
          privacy: { ...basePrivacy, consentGranted: false },
        },
      )) {
        // should not yield
      }
    };
    await expect(consumeBlockedStream()).rejects.toMatchObject({ code: 'FORBIDDEN' });
    expect(gateway.requests).toHaveLength(0);
  });
});
