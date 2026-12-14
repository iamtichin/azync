import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  computeEnvelopeComparators,
  computeTelemetryOverheadPct,
  loadAndValidateEnvelope,
  parseK6Summary,
  REQUIRED_SCENARIOS,
} from '../../infra/scripts/benchmark-helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');

describe('S00-18 workload envelope and benchmark helpers', () => {
  it('loads and validates the frozen synthetic workload envelope', () => {
    const envelopePath = path.join(repoRoot, 'infra', 'monitoring', 'workload-envelope.json');
    const envelope = loadAndValidateEnvelope(envelopePath);
    expect(envelope.budget.paidProviderCalls).toBe(0);
    expect(envelope.budget.vpsProcurementExecuted).toBe(false);
    expect(envelope.proposedThresholds.status).toBe('PROPOSED_PENDING_HUMAN_REVIEW');
    for (const name of REQUIRED_SCENARIOS) {
      expect(envelope.scenarios[name]).toBeDefined();
      expect(envelope.scenarios[name].vus).toBeGreaterThan(0);
    }
  });

  it('computes telemetry overhead percentage accurately and rejects invalid baselines', () => {
    expect(computeTelemetryOverheadPct(100, 103.5)).toBe(3.5);
    expect(computeTelemetryOverheadPct(80, 76)).toBe(-5);
    expect(() => computeTelemetryOverheadPct(0, 10)).toThrow();
    expect(() => computeTelemetryOverheadPct(100, -1)).toThrow();
  });

  it('computes 4vCPU/8GiB candidate and 2/4 + 8/16 analytical comparators', () => {
    const comparators = computeEnvelopeComparators(1500);
    expect(comparators).toHaveLength(3);
    const c24 = comparators.find((c) => c.name === '2vCPU-4GiB');
    const c48 = comparators.find((c) => c.name === '4vCPU-8GiB');
    const c816 = comparators.find((c) => c.name === '8vCPU-16GiB');
    expect(c24?.role).toBe('analytical_comparator');
    expect(c48?.role).toBe('candidate');
    expect(c48?.fitsHeadroomTarget20Pct).toBe(true);
    expect(c816?.headroomPct).toBeGreaterThan(c48?.headroomPct ?? 0);
  });

  it('parses k6 summary JSON including threshold failures and dropped iterations', () => {
    const parsed = parseK6Summary({
      metrics: {
        http_reqs: { values: { count: 120, rate: 12.5 } },
        iterations: { values: { count: 120 } },
        dropped_iterations: { values: { count: 2 } },
        api_http_req_duration: {
          values: { med: 14.2, 'p(95)': 48.1, 'p(99)': 92.4 },
          thresholds: { 'p(95)<250': { ok: true } },
        },
        api_http_errors: {
          values: { rate: 0.05 },
          thresholds: { 'rate<0.02': { ok: false } },
        },
      },
    });
    expect(parsed.requests).toBe(120);
    expect(parsed.droppedIterations).toBe(2);
    expect(parsed.thresholdsPassed).toBe(false);
    expect(parsed.thresholdFailures).toEqual(['api_http_errors:rate<0.02']);
  });
});
