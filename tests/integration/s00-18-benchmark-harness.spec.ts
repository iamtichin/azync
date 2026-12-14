import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { startFakeProvidersServer } from '../../infra/scripts/benchmark-fake-providers.mjs';
import {
  buildGateResultFiles,
  computeEnvelopeComparators,
  loadAndValidateEnvelope,
  REQUIRED_SCENARIOS,
} from '../../infra/scripts/benchmark-helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');

describe('S00-18 fake providers and evidence builder integration', () => {
  let server: Awaited<ReturnType<typeof startFakeProvidersServer>> | undefined;

  afterEach(async () => {
    if (server) {
      await server.close();
      server = undefined;
    }
  });

  it('serves deterministic synthetic AI/job responses, error injection, and OTLP trace ingestion with 0 paid calls', async () => {
    server = await startFakeProvidersServer({
      host: '127.0.0.1',
      port: 0,
      aiP50Ms: 5,
      aiP95Ms: 10,
      aiErrorRate: 0,
      jobP50Ms: 5,
      jobP95Ms: 10,
      jobErrorRate: 0,
    });

    const aiOk = await fetch(`${server.baseUrl}/fake-ai/generate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt: 'synthetic' }),
    });
    expect(aiOk.status).toBe(200);
    const aiBody = (await aiOk.json()) as { paidProviderCalls: number };
    expect(aiBody.paidProviderCalls).toBe(0);

    const aiErr = await fetch(`${server.baseUrl}/fake-ai/generate?injectError=1`, {
      method: 'POST',
    });
    expect(aiErr.status).toBe(503);

    const jobOk = await fetch(`${server.baseUrl}/fake-jobs/feed`);
    expect(jobOk.status).toBe(200);

    const otlp = await fetch(`${server.baseUrl}/v1/traces`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ resourceSpans: [] }),
    });
    expect(otlp.status).toBe(200);

    const stats = server.getStats();
    expect(stats.paidProviderCalls).toBe(0);
    expect(stats.aiRequests).toBe(2);
    expect(stats.aiInjectedErrors).toBe(1);
    expect(stats.jobRequests).toBe(1);
    expect(stats.otlpBatches).toBe(1);
  });

  it('builds schema-valid PENDING gate result files across P06.8, P07.9, P09.12, P09.13, P10.9', () => {
    const envelope = loadAndValidateEnvelope(
      path.join(repoRoot, 'infra', 'monitoring', 'workload-envelope.json'),
    );
    const scenarioResults = Object.fromEntries(
      REQUIRED_SCENARIOS.map((name) => [
        name,
        {
          requests: 100,
          rps: 10,
          iterations: 100,
          droppedIterations: 0,
          p50Ms: 12,
          p95Ms: 35,
          p99Ms: 60,
          errorRate: 0,
          thresholdsPassed: true,
          thresholdFailures: [],
        },
      ]),
    );
    const gateFiles = buildGateResultFiles({
      commitSha: '4a0a39a',
      seed: envelope.seed,
      envelope,
      scenarioResults,
      negativeThresholdExitCode: 99,
      telemetryComparison: {
        off: { p50Ms: 11, p95Ms: 32, requests: 100 },
        on: { p50Ms: 11.5, p95Ms: 33, requests: 100 },
        overheadPct: 3.13,
        otlpBatches: 4,
        fakeAiRequests: 20,
      },
      containerStats: { totalRssMiB: 1200 },
      dbMetrics: { activeConnections: 4, xactCommit: 200, blksRead: 0, blksHit: 1000, walBytes: 4096 },
      queueMetrics: { queuedJobs: 0, oldestQueueLagSec: 0 },
      comparators: computeEnvelopeComparators(1200),
      chromiumStats: { cpuPct: 12.5, rssMiB: 280, renderDurationMs: 2100 },
    });

    expect(Object.keys(gateFiles)).toEqual([
      'results-P06.8.json',
      'results-P07.9.json',
      'results-P09.12.json',
      'results-P09.13.json',
      'results-P10.9.json',
    ]);
    for (const file of Object.values(gateFiles)) {
      expect(file.decision).toBe('PENDING');
      expect(file.execution).toBe('COMPLETE');
      expect(file.budget.paidProviderCalls).toBe(0);
    }
  });
});
