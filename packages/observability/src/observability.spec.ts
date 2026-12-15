import { InMemorySpanExporter } from '@opentelemetry/sdk-trace';
import { describe, expect, it } from 'vitest';
import { createSafeLogger, createTelemetryRuntime } from './index.js';

describe('@azync/observability unit tests', () => {
  it('enforces strict log allowlist, redaction, and bounded buffer on sink failure', () => {
    const lines: string[] = [];
    let shouldFail = false;
    const logger = createSafeLogger({
      service: 'api-test',
      maxBufferedEntries: 2,
      sink: {
        write(chunk: string) {
          if (shouldFail) {
            throw new Error('sink down');
          }
          lines.push(chunk);
        },
      },
    });

    const dynamicCanary = ['SYNTH', 'CANARY', 'TOKEN', 'OBS1'].join('_');
    logger.info('request.completed', {
      requestId: 'req-1',
      accountIdMasked: 'acct_***ha',
      meta: { note: `secret=${dynamicCanary}`, authorization: 'Bearer abcdef123456' },
      // @ts-expect-error testing runtime allowlist stripping of disallowed fields
      rawPrompt: 'should be stripped',
    });

    expect(lines).toHaveLength(1);
    const parsed = JSON.parse(lines[0]!) as Record<string, unknown>;
    expect(parsed.service).toBe('api-test');
    expect(parsed.event).toBe('request.completed');
    expect(parsed.rawPrompt).toBeUndefined();
    expect(JSON.stringify(parsed)).not.toContain(dynamicCanary);
    expect(JSON.stringify(parsed)).not.toContain('abcdef123456');

    shouldFail = true;
    logger.info('buffered.1');
    logger.info('buffered.2');
    logger.info('dropped.3');
    expect(logger.getStats()).toMatchObject({
      buffered: 2,
      dropped: 1,
      sinkFailures: 3,
    });

    shouldFail = false;
    logger.flush();
    expect(logger.getStats().buffered).toBe(0);
    expect(lines).toHaveLength(3);
  });

  it('propagates W3C traceparent, sanitizes span attributes, and bounds queue', async () => {
    const exporter = new InMemorySpanExporter();
    const runtime = createTelemetryRuntime({
      serviceName: 'obs-unit',
      exporter,
      maxQueueSize: 2,
      maxExportBatchSize: 2,
    });

    const headers: Record<string, string> = {};
    await runtime.withTraceSpan(
      'parent.op',
      async (_span, ctx) => {
        runtime.injectTraceHeaders(headers, ctx);
        const extracted = runtime.extractTraceContext(headers);
        await runtime.withTraceSpan(
          'child.op',
          async () => 'ok',
          { parentContext: extracted, attributes: { token: 'SYNTH_CANARY_TOKEN_SPAN' } },
        );
      },
      { attributes: { 'azync.account_masked': 'acct_***ha' } },
    );

    // Third span should be dropped since maxQueueSize = 2
    await runtime.withTraceSpan('dropped.op', async () => 'dropped');

    await runtime.forceFlush();
    const stats = runtime.getStats();
    expect(stats.enqueued).toBe(2);
    expect(stats.dropped).toBe(1);
    expect(stats.exported).toBe(2);

    const finished = exporter.getFinishedSpans();
    expect(finished).toHaveLength(2);
    expect(headers.traceparent).toMatch(/^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/);
    expect(JSON.stringify(finished.map((s) => s.attributes))).not.toContain('SYNTH_CANARY_TOKEN_SPAN');
    await runtime.shutdown();
  });

  it('auto-drains queued spans on scheduledDelayMillis and respects sampleRate', async () => {
    const autoExporter = new InMemorySpanExporter();
    const autoRuntime = createTelemetryRuntime({
      serviceName: 'obs-autodrain',
      exporter: autoExporter,
      maxQueueSize: 16,
      maxExportBatchSize: 4,
      scheduledDelayMillis: 25,
    });

    await autoRuntime.withTraceSpan('autodrain.op', async () => 'ok', {
      attributes: { secret: 'Bearer synth_autodrain_secret' },
    });
    await new Promise((r) => setTimeout(r, 80));
    expect(autoRuntime.getStats().exported).toBe(1);
    expect(autoExporter.getFinishedSpans()).toHaveLength(1);
    expect(JSON.stringify(autoExporter.getFinishedSpans()[0]!.attributes)).not.toContain(
      'synth_autodrain_secret',
    );
    await autoRuntime.shutdown();

    const sampledExporter = new InMemorySpanExporter();
    const sampledRuntime = createTelemetryRuntime({
      serviceName: 'obs-sampled',
      exporter: sampledExporter,
      sampleRate: 0,
      scheduledDelayMillis: 0,
    });

    const unsampledResult = await sampledRuntime.withTraceSpan('unsampled.op', async (span) => {
      return span.isRecording();
    });
    expect(unsampledResult).toBe(false);

    // Already-sampled incoming W3C traceparent (-01) must still be honored even when sampleRate=0
    const parentCtx = sampledRuntime.extractTraceContext({
      traceparent: '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01',
    });
    const honoredResult = await sampledRuntime.withTraceSpan(
      'sampled.parent.op',
      async (span) => span.isRecording(),
      { parentContext: parentCtx },
    );
    expect(honoredResult).toBe(true);
    await sampledRuntime.forceFlush();
    expect(sampledExporter.getFinishedSpans()).toHaveLength(1);
    await sampledRuntime.shutdown();

    expect(() =>
      createTelemetryRuntime({ serviceName: 'bad-rate', exporter: sampledExporter, sampleRate: 1.5 }),
    ).toThrow(/sampleRate/);
  });
});
