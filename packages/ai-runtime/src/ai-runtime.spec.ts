import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { SafeAppError } from '@azync/security';
import {
  GatewayConcurrencyLimiter,
  UnsupportedFormError,
  assertFallbackAllowed,
  assertGatewayPrivacyAuthorized,
  compactGatewayContext,
  evaluateClaimVsEvidence,
  mapGatewayHttpError,
  resolveModelAlias,
  validateDynamicFormAnswers,
  validateDynamicFormSchema,
  validateStructuredOutput,
} from './index.js';

describe('@azync/ai-runtime unit tests', () => {
  it('resolves model aliases without inferring identity or entitlement (GW09)', () => {
    const candidate = resolveModelAlias('candidate-sonnet-synth');
    expect(candidate.protocol).toBe('anthropic_messages');
    expect(candidate.canonicalModel).toBe('synth-anthropic-sonnet-v1');
    expect('accountId' in candidate).toBe(false);
    expect('tenantRole' in candidate).toBe(false);

    const mismatch = evaluateClaimVsEvidence(candidate.capabilities, {
      contextWindowTokens: 8192,
      supportsStructuredOutput: false,
    });
    expect(mismatch.mismatches).toHaveLength(2);
    expect(() => resolveModelAlias('unknown-alias')).toThrowError(SafeAppError);
  });

  it('maps gateway HTTP/timeout errors and blocks fallback on 401/403/429 (GW10)', () => {
    const timeoutErr = mapGatewayHttpError(408, { protocol: 'anthropic_messages', isTimeout: true });
    expect(timeoutErr.code).toBe('PROVIDER_UNAVAILABLE');
    expect(timeoutErr.retryable).toBe(true);

    const authErr = mapGatewayHttpError(401, { protocol: 'anthropic_messages' });
    expect(authErr.code).toBe('FORBIDDEN');
    expect(authErr.retryable).toBe(false);
    expect(() => assertFallbackAllowed(authErr)).toThrowError(authErr);

    const rateErr = mapGatewayHttpError(429, { protocol: 'openai_compatible' });
    expect(rateErr.code).toBe('RATE_LIMITED');
    expect(() => assertFallbackAllowed(rateErr)).toThrowError(rateErr);

    const upstreamErr = mapGatewayHttpError(503, { protocol: 'anthropic_messages' });
    expect(upstreamErr.code).toBe('PROVIDER_UNAVAILABLE');
    expect(() => assertFallbackAllowed(upstreamErr)).not.toThrow();
  });

  it('validates structured output and dynamic forms fail-closed while preserving prior answers (GW05, GW06)', () => {
    const schemaSpec = {
      schemaName: 'role_summary',
      jsonSchema: {
        type: 'object' as const,
        required: ['role', 'score'],
        properties: {
          role: { type: 'string' as const },
          score: { type: 'integer' as const },
        },
        additionalProperties: false,
      },
      validator: z.object({ role: z.string().min(1), score: z.number().int().min(0).max(100) }),
    };

    expect(validateStructuredOutput('{"role":"backend","score":92}', schemaSpec)).toEqual({
      role: 'backend',
      score: 92,
    });
    expect(() => validateStructuredOutput('{invalid-json', schemaSpec)).toThrowError(SafeAppError);
    expect(() => validateStructuredOutput('{"role":"backend","score":"nan"}', schemaSpec)).toThrowError(
      SafeAppError,
    );

    const validForm = validateDynamicFormSchema({
      schemaVersion: '1.0',
      formId: 'clarify_exp_v1',
      revision: 1,
      title: 'Clarify Experience',
      fields: [
        {
          fieldId: 'years',
          type: 'number',
          label: 'Years of experience',
          required: true,
          min: 0,
          max: 40,
        },
        {
          fieldId: 'notes',
          type: 'textarea',
          label: 'Notes',
          required: false,
          skippable: true,
        },
      ],
    });
    expect(validateDynamicFormAnswers(validForm, { years: 5 }, { skippedFieldIds: ['notes'] })).toEqual({
      years: 5,
    });

    const priorAnswers = { years: 5, summary: 'synth prior answer' };
    try {
      validateDynamicFormSchema(
        {
          schemaVersion: '1.0',
          formId: 'bad_form',
          revision: 1,
          title: 'Bad',
          fields: [{ fieldId: 'x', type: 'html_widget', label: '<script>alert(1)</script>', required: true }],
        },
        priorAnswers,
      );
      expect.unreachable('Should have thrown UnsupportedFormError');
    } catch (err) {
      expect(err).toBeInstanceOf(UnsupportedFormError);
      expect((err as UnsupportedFormError).code).toBe('UNSUPPORTED_FORM');
      expect((err as UnsupportedFormError).preservedPriorAnswers).toEqual(priorAnswers);
    }
  });

  it('compacts context preserving system prompt and tool_use/tool_result pairs (GW12)', () => {
    const compacted = compactGatewayContext({
      systemPrompt: 'You are a synthetic assistant.',
      maxContextTokens: 80,
      reservedOutputTokens: 10,
      messages: [
        { role: 'user', content: 'Old turn one with plenty of words to exceed budget easily' },
        {
          role: 'assistant',
          content: [{ type: 'tool_use', id: 'tc_1', name: 'lookup', input: { q: 'alpha' } }],
        },
        { role: 'tool', toolCallId: 'tc_1', toolName: 'lookup', content: '{"ok":true}' },
        { role: 'user', content: 'Latest short question' },
      ],
    });

    expect(compacted.systemPrompt).toBe('You are a synthetic assistant.');
    expect(compacted.droppedTurns).toBeGreaterThanOrEqual(1);
    const hasOrphanToolResult = compacted.messages.some(
      (m, idx) => m.role === 'tool' && (idx === 0 || compacted.messages[idx - 1]?.role !== 'assistant'),
    );
    expect(hasOrphanToolResult).toBe(false);
  });

  it('enforces bounded concurrency without slot leaks (GW11)', async () => {
    const limiter = new GatewayConcurrencyLimiter(1, 1);
    let releaseFirst!: () => void;
    const firstHold = new Promise<void>((resolve) => {
      releaseFirst = resolve;
    });

    const p1 = limiter.run(async () => {
      await firstHold;
      return 'first';
    });
    const p2 = limiter.run(async () => 'second');
    const p3 = limiter.run(async () => 'overflow');

    await expect(p3).rejects.toMatchObject({ code: 'RATE_LIMITED' });
    releaseFirst();
    await expect(p1).resolves.toBe('first');
    await expect(p2).resolves.toBe('second');
    expect(limiter.getStats()).toMatchObject({ active: 0, queued: 0, completed: 2, rejected: 1 });
  });

  it('enforces privacy, consent, synthetic-only O-04 fence, and no-CV rules (GW14)', () => {
    expect(() =>
      assertGatewayPrivacyAuthorized(
        {
          accountId: 'acct_alpha',
          consentGranted: false,
          workflowPermitted: true,
          syntheticModeOnly: true,
        },
        { modelAlias: 'candidate-sonnet-synth', messages: [{ role: 'user', content: 'hi' }] },
      ),
    ).toThrowError(SafeAppError);

    expect(() =>
      assertGatewayPrivacyAuthorized(
        {
          accountId: 'acct_alpha',
          consentGranted: true,
          workflowPermitted: true,
          syntheticModeOnly: false,
        },
        { modelAlias: 'candidate-sonnet-synth', messages: [{ role: 'user', content: 'hi' }] },
      ),
    ).toThrowError(SafeAppError);
  });
});
