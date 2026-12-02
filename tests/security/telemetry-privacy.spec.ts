import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  InMemorySpanExporter,
  createSafeLogger,
  createTelemetryRuntime,
} from '@azync/observability';
import {
  SafeAppError,
  assertNoSecretCanaries,
  maskAccountId,
  redactSensitiveValue,
  toSafeErrorResponse,
} from '@azync/security';

interface CanaryFixtureFile {
  version: string;
  seed: number;
  cases: Array<{
    id: string;
    raw: string;
    expectedSubstring: string;
    forbiddenSubstring: string;
  }>;
  maskedAccountExamples: Array<{
    raw: string;
    expectedMasked: string;
  }>;
}

describe('Telemetry & policy privacy (P07.2, P08.13)', () => {
  const fixturePath = resolve(import.meta.dirname, '../fixtures/security/canary-fixtures.v1.json');
  const fixture = JSON.parse(readFileSync(fixturePath, 'utf8')) as CanaryFixtureFile;

  it('redacts all canary fixture patterns across logs, traces, errors, and objects', async () => {
    const logLines: string[] = [];
    const logger = createSafeLogger({
      service: 'privacy-test',
      sink: {
        write(chunk: string) {
          logLines.push(chunk);
        },
      },
    });
    const exporter = new InMemorySpanExporter();
    const runtime = createTelemetryRuntime({
      serviceName: 'privacy-test',
      exporter,
    });

    for (const c of fixture.cases) {
      const redacted = redactSensitiveValue({
        message: c.raw,
        rawCv: 'Private CV content',
        chatMessage: 'Private chat turn',
      }) as Record<string, unknown>;

      expect(String(redacted.message)).toContain(c.expectedSubstring);
      expect(JSON.stringify(redacted)).not.toContain(c.forbiddenSubstring);
      expect(redacted.rawCv).toBe('[REDACTED]');
      expect(redacted.chatMessage).toBe('[REDACTED]');
      expect(() => assertNoSecretCanaries(redacted, c.id)).not.toThrow();

      logger.info('privacy.probe', {
        requestId: `req-${c.id}`,
        meta: { sample: c.raw },
      });

      await runtime.withTraceSpan(
        `span.${c.id}`,
        async () => undefined,
        { attributes: { 'azync.sample': c.raw } },
      );

      const errResp = toSafeErrorResponse(new SafeAppError('VALIDATION_FAILED', c.raw));
      expect(errResp.message).not.toContain(c.forbiddenSubstring);
    }

    await runtime.forceFlush();
    const combinedLogs = logLines.join('\n');
    const combinedSpans = JSON.stringify(exporter.getFinishedSpans().map((s) => s.attributes));
    for (const c of fixture.cases) {
      expect(combinedLogs).not.toContain(c.forbiddenSubstring);
      expect(combinedSpans).not.toContain(c.forbiddenSubstring);
    }
    expect(() => assertNoSecretCanaries(combinedLogs, 'logs')).not.toThrow();
    expect(() => assertNoSecretCanaries(combinedSpans, 'spans')).not.toThrow();

    await runtime.shutdown();
  });

  it('fails closed when unredacted secret canaries are passed to assertNoSecretCanaries', () => {
    for (const c of fixture.cases) {
      if (c.id === 'canary-email-pii') continue; // email is redacted by redactSensitiveValue; secret patterns trigger canary check
      expect(() => assertNoSecretCanaries(c.raw, c.id)).toThrow();
    }
    for (const ex of fixture.maskedAccountExamples) {
      expect(maskAccountId(ex.raw)).toBe(ex.expectedMasked);
    }
  });
});
