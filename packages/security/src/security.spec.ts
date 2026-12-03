import { describe, expect, it } from 'vitest';
import {
  SafeAppError,
  assertNoSecretCanaries,
  maskAccountId,
  normalizeUsageMeasurement,
  redactSensitiveValue,
  toSafeErrorResponse,
} from './index.js';

describe('@azync/security unit tests', () => {
  it('redacts canary secrets, bearer tokens, postgres URLs, and sensitive keys', () => {
    const dynamicCanary = ['SYNTH', 'CANARY', 'TOKEN', 'UNIT1'].join('_');
    const input = {
      authorization: `Bearer ${dynamicCanary}`,
      databaseUrl: `postgresql://migrator:${dynamicCanary}@127.0.0.1:5432/azync`,
      rawCv: 'Confidential CV text',
      nested: {
        email: 'synthetic.user@example.test',
        note: `Contains ${dynamicCanary} inline`,
      },
    };

    const redacted = redactSensitiveValue(input) as Record<string, unknown>;
    expect(redacted.authorization).toBe('[REDACTED]');
    expect(redacted.databaseUrl).toBe('[REDACTED]');
    expect(redacted.rawCv).toBe('[REDACTED]');
    const nested = redacted.nested as Record<string, unknown>;
    expect(nested.email).toBe('[REDACTED]');
    expect(nested.note).toBe('Contains [REDACTED] inline');
    expect(() => assertNoSecretCanaries(redacted)).not.toThrow();
    expect(() => assertNoSecretCanaries(input)).toThrow();
  });

  it('normalizes usage without coercing unknown usage to 0', () => {
    expect(
      normalizeUsageMeasurement({
        provider: 'stub',
        model: 'synthetic-1',
        pricingVersion: 'v1',
        inputTokens: 120,
        outputTokens: 30,
      }),
    ).toMatchObject({
      measurementState: 'reported',
      inputTokens: 120,
      outputTokens: 30,
      totalUnits: 150,
    });

    expect(
      normalizeUsageMeasurement({
        provider: 'stub',
        model: 'synthetic-1',
        pricingVersion: 'v1',
        estimatedUnits: 80,
      }),
    ).toMatchObject({
      measurementState: 'estimated',
      totalUnits: 80,
    });

    expect(
      normalizeUsageMeasurement({
        provider: 'stub',
        model: 'synthetic-1',
        pricingVersion: 'v1',
      }),
    ).toEqual({
      provider: 'stub',
      model: 'synthetic-1',
      pricingVersion: 'v1',
      measurementState: 'unknown',
      inputTokens: null,
      outputTokens: null,
      totalUnits: null,
    });
  });

  it('masks account IDs and strips raw details in toSafeErrorResponse', () => {
    expect(maskAccountId('acct_alpha')).toBe('acct_***ha');
    expect(maskAccountId(null)).toBe('[NONE]');

    const safeErr = new SafeAppError('QUOTA_EXCEEDED', 'Quota exceeded for SYNTH_CANARY_TOKEN_ERR');
    const resp = toSafeErrorResponse(safeErr, { requestId: 'req-1', traceId: 'tr-1' });
    expect(resp).toEqual({
      errorCode: 'QUOTA_EXCEEDED',
      message: 'Quota exceeded for [REDACTED]',
      statusCode: 429,
      retryable: false,
      requestId: 'req-1',
      traceId: 'tr-1',
    });

    const unknownResp = toSafeErrorResponse(new Error('raw postgres://u:secretpass@db/x'), {
      requestId: 'req-2',
    });
    expect(unknownResp.errorCode).toBe('PROVIDER_UNAVAILABLE');
    expect(unknownResp.message).toBe('An unexpected internal error occurred.');
  });
});
