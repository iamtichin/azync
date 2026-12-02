import { describe, expect, it } from 'vitest';
import {
  InMemorySpanExporter,
  createSafeLogger,
  createTelemetryRuntime,
  serializeSafeError,
} from '@azync/observability';
import {
  SafeAppError,
  maskAccountId,
  normalizeUsageMeasurement,
  toSafeErrorResponse,
} from '@azync/security';
import { computeAffected } from '../../scripts/check-affected.mjs';

describe('S00-04 observability & security unit tests', () => {
  it('enforces Pino allowlist, safe error serialization, and bounded sink buffer', () => {
    const output: string[] = [];
    let sinkDown = false;
    const logger = createSafeLogger({
      service: 'api',
      maxBufferedEntries: 2,
      sink: {
        write(chunk: string) {
          if (sinkDown) throw new Error('sink unavailable');
          output.push(chunk);
        },
      },
    });

    const rawErr = Object.assign(new Error('DB failure postgres://u:SecretPass99@127.0.0.1:5432/db'), {
      config: { headers: { authorization: 'Bearer synth_secret_hdr' } },
    });
    const serialized = serializeSafeError(rawErr);
    expect(serialized.message).not.toContain('SecretPass99');
    expect((serialized as unknown as Record<string, unknown>).config).toBeUndefined();

    logger.error('api.failed', { requestId: 'req-100', errorCode: 'PROVIDER_UNAVAILABLE' }, rawErr);
    expect(output).toHaveLength(1);
    const parsed = JSON.parse(output[0]!) as Record<string, unknown>;
    expect(parsed.service).toBe('api');
    expect(parsed.requestId).toBe('req-100');
    expect(JSON.stringify(parsed)).not.toContain('SecretPass99');

    sinkDown = true;
    logger.info('buf.1');
    logger.info('buf.2');
    logger.info('buf.drop');
    expect(logger.getStats()).toMatchObject({ buffered: 2, dropped: 1, sinkFailures: 3 });
  });

  it('propagates W3C traceparent and normalizes unknown usage as null (never 0)', async () => {
    const exporter = new InMemorySpanExporter();
    const runtime = createTelemetryRuntime({
      serviceName: 's00-04-unit',
      exporter,
      maxQueueSize: 4,
    });

    const carrier: Record<string, string> = {};
    await runtime.withTraceSpan('root.span', async (span, ctx) => {
      runtime.injectTraceHeaders(carrier, ctx);
      expect(span.spanContext().traceId).toMatch(/^[0-9a-f]{32}$/);
    });
    expect(carrier.traceparent).toMatch(/^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/);

    const unknownUsage = normalizeUsageMeasurement({
      provider: 'synthetic-stub',
      model: 'synth-v1',
      pricingVersion: '2026-12',
    });
    expect(unknownUsage.measurementState).toBe('unknown');
    expect(unknownUsage.totalUnits).toBeNull();

    expect(maskAccountId('acct_alpha')).toBe('acct_***ha');
    const safeResp = toSafeErrorResponse(new SafeAppError('AUDIT_FAILED', 'Audit failed'));
    expect(safeResp.errorCode).toBe('AUDIT_FAILED');
    await runtime.shutdown();
  });

  it('maps packages/security and packages/observability dependents in check-affected.mjs', () => {
    const secAffected = computeAffected(['packages/security/src/redaction.ts']);
    expect(secAffected.affectedTargets).toContain('packages/observability');
    expect(secAffected.affectedTargets).toContain('apps/api');
    expect(secAffected.affectedTargets).toContain('apps/worker');
    expect(secAffected.affectedTargets).toContain('tests/security');
    expect(secAffected.affectedTargets).toContain('tests/integration');

    const obsAffected = computeAffected(['packages/observability/src/logger.ts']);
    expect(obsAffected.affectedTargets).toContain('apps/api');
    expect(obsAffected.affectedTargets).toContain('apps/worker');
    expect(obsAffected.affectedTargets).toContain('tools/smoke-built.mjs');

    const dbAffected = computeAffected(['packages/database/src/schema.ts']);
    expect(dbAffected.affectedTargets).toContain('packages/security');
    expect(dbAffected.affectedTargets).toContain('packages/observability');
    expect(dbAffected.affectedTargets).toContain('tests/unit');
    expect(dbAffected.affectedTargets).toContain('tests/integration');
    expect(dbAffected.affectedTargets).toContain('tests/security');
  });
});
