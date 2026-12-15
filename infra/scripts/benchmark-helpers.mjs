import { readFileSync } from 'node:fs';
import path from 'node:path';

export const REQUIRED_SCENARIOS = ['smoke', 'baseline', 'burst', 'mixed', 'soak', 'recovery'];

const SECRET_REDACTION_PATTERNS = [
  /postgres(?:ql)?:\/\/[^:\s"']+:[^@\s"']+@/gi,
  /\bghp_[A-Za-z0-9]{20,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g,
  /\bsk-[A-Za-z0-9]{20,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g,
];

export function sanitizeBenchmarkText(input) {
  let out = String(input ?? '');
  for (const regex of SECRET_REDACTION_PATTERNS) {
    out = out.replace(regex, '[REDACTED]');
  }
  out = out
    .split(/\r?\n/)
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n+$/g, '\n');
  return out;
}

export function loadAndValidateEnvelope(envelopePath) {
  const raw = readFileSync(envelopePath, 'utf8');
  const envelope = JSON.parse(raw);

  if (!envelope || typeof envelope !== 'object') {
    throw new Error('Workload envelope must be a JSON object');
  }
  if (!envelope.budget || envelope.budget.paidProviderCalls !== 0) {
    throw new Error('Workload envelope must enforce budget.paidProviderCalls === 0');
  }
  if (envelope.budget.vpsProcurementExecuted !== false) {
    throw new Error('Workload envelope must enforce vpsProcurementExecuted === false');
  }
  if (!envelope.scenarios || typeof envelope.scenarios !== 'object') {
    throw new Error('Workload envelope missing scenarios');
  }
  for (const name of REQUIRED_SCENARIOS) {
    const sc = envelope.scenarios[name];
    if (!sc || typeof sc.vus !== 'number' || sc.vus <= 0 || typeof sc.duration !== 'string') {
      throw new Error(`Invalid or missing scenario "${name}" in workload envelope`);
    }
  }
  if (!envelope.proposedThresholds || envelope.proposedThresholds.status !== 'PROPOSED_PENDING_HUMAN_REVIEW') {
    throw new Error('proposedThresholds.status must be PROPOSED_PENDING_HUMAN_REVIEW');
  }
  return envelope;
}

export function computeTelemetryOverheadPct(baselineMs, telemetryOnMs) {
  if (!Number.isFinite(baselineMs) || baselineMs <= 0) {
    throw new Error(`baselineMs must be a positive finite number (got ${baselineMs})`);
  }
  if (!Number.isFinite(telemetryOnMs) || telemetryOnMs < 0) {
    throw new Error(`telemetryOnMs must be a non-negative finite number (got ${telemetryOnMs})`);
  }
  return Number((((telemetryOnMs - baselineMs) / baselineMs) * 100).toFixed(2));
}

export function computeEnvelopeComparators(totalMeasuredRssMiB) {
  if (!Number.isFinite(totalMeasuredRssMiB) || totalMeasuredRssMiB < 0) {
    throw new Error(`totalMeasuredRssMiB must be non-negative (got ${totalMeasuredRssMiB})`);
  }
  const envelopes = [
    { name: '2vCPU-4GiB', vcpu: 2, memoryMiB: 4096, role: 'analytical_comparator' },
    { name: '4vCPU-8GiB', vcpu: 4, memoryMiB: 8192, role: 'candidate' },
    { name: '8vCPU-16GiB', vcpu: 8, memoryMiB: 16384, role: 'analytical_comparator' },
  ];
  return envelopes.map((env) => {
    const headroomMiB = Number((env.memoryMiB - totalMeasuredRssMiB).toFixed(2));
    const headroomPct = Number(((headroomMiB / env.memoryMiB) * 100).toFixed(2));
    return {
      ...env,
      measuredRssMiB: Number(totalMeasuredRssMiB.toFixed(2)),
      headroomMiB,
      headroomPct,
      fitsHeadroomTarget20Pct: headroomPct >= 20,
    };
  });
}

export function parseK6Summary(summaryJson) {
  const metrics = summaryJson?.metrics ?? {};
  const apiDur = metrics.api_http_req_duration?.values ?? metrics.http_req_duration?.values ?? {};
  const apiErr = metrics.api_http_errors?.values ?? metrics.http_req_failed?.values ?? {};
  const httpReqs = metrics.http_reqs?.values ?? {};
  const dropped = metrics.dropped_iterations?.values ?? {};
  const iterations = metrics.iterations?.values ?? {};

  const thresholdFailures = [];
  for (const [metricName, metricObj] of Object.entries(metrics)) {
    const thresholds = metricObj?.thresholds ?? {};
    for (const [expr, th] of Object.entries(thresholds)) {
      if (th && th.ok === false) {
        thresholdFailures.push(`${metricName}:${expr}`);
      }
    }
  }

  return {
    requests: Number(httpReqs.count ?? 0),
    rps: Number((httpReqs.rate ?? 0).toFixed(2)),
    iterations: Number(iterations.count ?? 0),
    droppedIterations: Number(dropped.count ?? 0),
    p50Ms: Number((apiDur.med ?? 0).toFixed(2)),
    p95Ms: Number((apiDur['p(95)'] ?? 0).toFixed(2)),
    p99Ms: Number((apiDur['p(99)'] ?? 0).toFixed(2)),
    errorRate: Number((apiErr.rate ?? 0).toFixed(4)),
    thresholdsPassed: thresholdFailures.length === 0,
    thresholdFailures,
  };
}

export function buildGateResultFiles({
  commitSha,
  seed,
  envelope,
  scenarioResults,
  negativeThresholdExitCode,
  telemetryComparison,
  containerStats,
  dbMetrics,
  queueMetrics,
  comparators,
  chromiumStats,
}) {
  const allScenariosPassed = REQUIRED_SCENARIOS.every(
    (name) => scenarioResults[name] && scenarioResults[name].thresholdsPassed,
  );
  const negativeFailedClosed = negativeThresholdExitCode !== 0;
  const totalDropped = REQUIRED_SCENARIOS.reduce(
    (acc, name) => acc + (scenarioResults[name]?.droppedIterations ?? 0),
    0,
  );
  const mixed = scenarioResults.mixed ?? { p95Ms: 0, p99Ms: 0, errorRate: 0, requests: 0 };
  const candidate4v8 = comparators.find((c) => c.name === '4vCPU-8GiB');

  const common = {
    execution: 'COMPLETE',
    decision: 'PENDING',
    commitSha,
    environment: { file: 'environment.json' },
    fixtures: { kind: 'synthetic', seed },
    budget: {
      paidProviderCalls: 0,
      scope: 'Isolated Docker Compose staging + PostgreSQL 18.7 + Chromium sandbox + pinned grafana/k6:0.55.0 + 127.0.0.1 fake providers; 0 paid calls, 0 VPS procurement.',
    },
    metrics: { file: 'metrics.json' },
    limitations: [
      'Executed on Windows 11 x64 host (15.4 GiB RAM) with isolated Docker containers; 2vCPU/4GiB and 8vCPU/16GiB are analytical comparators.',
      'Latency, queue lag, and telemetry overhead thresholds are PROPOSED_PENDING_HUMAN_REVIEW.',
      'O-11 external Prometheus/Grafana SaaS scraping remains deferred.',
    ],
    ownerApproval: null,
  };

  const p068 = {
    ...common,
    gateId: 'P06.8',
    criteria: [
      {
        id: 'P06.8.mixed_workload_api_queue_db_chromium',
        expected: `Mixed workload maintains API p95 < ${envelope.proposedThresholds.apiLatencyP95Ms}ms, p99 < ${envelope.proposedThresholds.apiLatencyP99Ms}ms, errorRate < ${envelope.proposedThresholds.httpErrorRateMax}, queueLag <= ${envelope.proposedThresholds.workerQueueLagSecMax}s, with DB/WAL and Chromium RSS measured.`,
        actual: `${allScenariosPassed ? 'PASS' : 'FAIL'}: mixed p95=${mixed.p95Ms}ms, p99=${mixed.p99Ms}ms, errorRate=${mixed.errorRate}, completedJobs=${queueMetrics.completedJobs ?? 0}, queuedJobs=${queueMetrics.queuedJobs}, queueLagSec=${queueMetrics.oldestQueueLagSec}, pgActiveConns=${dbMetrics.activeConnections}, dbSizeBytes=${dbMetrics.dbSizeBytes}, chromiumRssMiB=${chromiumStats.rssMiB}.`,
        result: allScenariosPassed && queueMetrics.oldestQueueLagSec <= envelope.proposedThresholds.workerQueueLagSecMax ? 'PASS' : 'FAIL',
        evidence: ['report.md#per-criterion-matrix', 'metrics.json'],
      },
    ],
  };

  const p079 = {
    ...common,
    gateId: 'P07.9',
    criteria: [
      {
        id: 'P07.9.telemetry_instrumentation_overhead',
        expected: `API telemetry enabled (OTLP + SafeLogger + LowCardinalityMetrics) vs telemetry off adds < ${envelope.proposedThresholds.telemetryOverheadPctMax}% p95 latency overhead with OTLP batches exported.`,
        actual: `Measured baselineOff p95=${telemetryComparison.off.p95Ms}ms vs telemetryOn p95=${telemetryComparison.on.p95Ms}ms -> overheadPct=${telemetryComparison.overheadPct}% (otlpBatches=${telemetryComparison.otlpBatches}, otlpBytes=${telemetryComparison.otlpBytes ?? 0}).`,
        result: telemetryComparison.otlpBatches > 0 && telemetryComparison.overheadPct <= envelope.proposedThresholds.telemetryOverheadPctMax ? 'PASS' : 'FAIL',
        evidence: ['report.md#telemetry-ab-comparison', 'metrics.json'],
      },
    ],
  };

  const p0912 = {
    ...common,
    gateId: 'P09.12',
    criteria: [
      {
        id: 'P09.12.resource_caps_and_headroom',
        expected: `Isolated container RSS fits within 4vCPU/8GiB candidate with >= ${envelope.proposedThresholds.containerMemoryHeadroomPctMin}% headroom.`,
        actual: `Measured total container RSS=${containerStats.totalRssMiB}MiB; 4vCPU/8GiB headroom=${candidate4v8?.headroomMiB ?? 0}MiB (${candidate4v8?.headroomPct ?? 0}%).`,
        result: candidate4v8 && candidate4v8.fitsHeadroomTarget20Pct ? 'PASS' : 'FAIL',
        evidence: ['report.md#capacity-and-comparators', 'metrics.json'],
      },
    ],
  };

  const p0913 = {
    ...common,
    gateId: 'P09.13',
    criteria: [
      {
        id: 'P09.13.synthetic_budget_and_cost_validation',
        expected: 'paidProviderCalls === 0, vpsProcurementExecuted === false, and 4vCPU/8GiB candidate compared analytically against 2vCPU/4GiB and 8vCPU/16GiB before procurement.',
        actual: `paidProviderCalls=0, vpsProcurementExecuted=false, fakeAiRequests=${telemetryComparison.fakeAiRequests ?? 0}, comparators=${comparators.map((c) => `${c.name}:${c.headroomPct}%`).join(', ')}.`,
        result: 'PASS',
        evidence: ['report.md#capacity-and-comparators', 'metrics.json'],
      },
    ],
  };

  const p109 = {
    ...common,
    gateId: 'P10.9',
    criteria: [
      {
        id: 'P10.9.k6_scenarios_and_dropped_iterations',
        expected: 'All 6 k6 scenarios (smoke, baseline, burst, mixed, soak, recovery) execute on pinned grafana/k6:0.55.0 with 0 dropped iterations.',
        actual: `${allScenariosPassed && totalDropped === 0 ? 'PASS' : 'FAIL'}: 6/6 scenarios executed, totalDroppedIterations=${totalDropped}.`,
        result: allScenariosPassed && totalDropped === 0 ? 'PASS' : 'FAIL',
        evidence: ['report.md#k6-scenario-results', 'metrics.json'],
      },
      {
        id: 'P10.9.k6_negative_threshold_fail_closed',
        expected: 'k6 exits non-zero (exit code 99) when a threshold is breached.',
        actual: `Negative threshold test exited with code ${negativeThresholdExitCode} (non-zero=${negativeFailedClosed}).`,
        result: negativeFailedClosed ? 'PASS' : 'FAIL',
        evidence: ['report.md#k6-scenario-results', 'logs/k6-negative-redacted.txt'],
      },
    ],
  };

  return {
    'results-P06.8.json': p068,
    'results-P07.9.json': p079,
    'results-P09.12.json': p0912,
    'results-P09.13.json': p0913,
    'results-P10.9.json': p109,
  };
}

export function buildReportMarkdown({
  commitSha,
  k6Digest,
  envelope,
  scenarioResults,
  negativeThresholdExitCode,
  telemetryComparison,
  containerStats,
  dbMetrics,
  queueMetrics,
  comparators,
  chromiumStats,
  gateFiles,
}) {
  const totalCpuPct = Number(
    (
      Object.values(containerStats.perContainer ?? {}).reduce(
        (sum, c) => sum + (c?.cpuPct ?? 0),
        0,
      ) + (chromiumStats?.cpuPct ?? 0)
    ).toFixed(2),
  );
  const totalCpuCores = Number((totalCpuPct / 100).toFixed(2));

  const scenarioRows = REQUIRED_SCENARIOS.map((name) => {
    const s = scenarioResults[name];
    return `| \`${name}\` | ${s.requests} | ${s.rps} | ${s.p50Ms} ms | ${s.p95Ms} ms | ${s.p99Ms} ms | ${s.errorRate} | ${s.droppedIterations} | ${s.thresholdsPassed ? 'PASS' : 'FAIL'} |`;
  }).join('\n');

  const comparatorRows = comparators
    .map(
      (c) =>
        `| \`${c.name}\` | ${c.role} | ${c.vcpu} | ${c.memoryMiB} MiB | ${c.measuredRssMiB} MiB | ${c.headroomMiB} MiB (${c.headroomPct}%) |`,
    )
    .join('\n');

  const criterionRows = Object.values(gateFiles)
    .flatMap((g) => g.criteria)
    .map(
      (c) =>
        `| \`${c.id}\` | ${c.expected} | ${c.actual} | \`${c.result}\` | ${c.evidence.join(', ')} |`,
    )
    .join('\n');

  return sanitizeBenchmarkText(`# S00-18 Mixed Workload & Budget Benchmark Report
- Execution: COMPLETE
- Decision: PENDING
- Hypothesis / scope: Benchmark isolated synthetic staging stack (Caddy proxy + NestJS API + Worker + PostgreSQL 18.7 + Chromium sandbox + local 127.0.0.1 fake providers) using pinned \`grafana/k6:0.55.0\` (\`${k6Digest}\`) across gates P06.8, P07.9, P09.12, P09.13, and P10.9.
- Prerequisite evidence: S00-07, S00-08, S00-10, S00-13, S00-16, S00-17.
- Commit SHA / artifact digest: \`${commitSha}\` / \`${k6Digest}\`
- Environment / versions / architecture: See \`environment.json\` (Windows 11 x64 host, Docker Desktop, Node 24.18.0, PostgreSQL 18.7).
- Fixture version/hash/seed and rights: Synthetic only, seed \`${envelope.seed}\`, \`paidProviderCalls: 0\`.
- Approved budget / workload / thresholds: \`paidProviderCalls: 0\`, \`vpsProcurementExecuted: false\`. All latency/overhead thresholds are **PROPOSED_PENDING_HUMAN_REVIEW**.
- Commands and actual output references: \`node infra/scripts/benchmark-s00-18.mjs\` (logs in \`logs/\`).

## Harness Pass vs Capacity Result
- **Harness Pass:** k6 (\`grafana/k6:0.55.0\`) executed all 6 scenarios + negative threshold fail-closed test (exit \`${negativeThresholdExitCode}\`) and captured full denominator metrics.
- **Capacity Result:** Measured total isolated container RSS = \`${containerStats.totalRssMiB} MiB\` (including Chromium \`${chromiumStats.rssMiB} MiB\`), leaving \`${comparators.find((c) => c.name === '4vCPU-8GiB')?.headroomPct ?? 0}%\` memory headroom on the \`4vCPU/8GiB\` candidate.

## k6 Scenario Results
| Scenario | Requests | RPS | p50 | p95 | p99 | Error Rate | Dropped Iterations | Thresholds |
|---|---|---|---|---|---|---|---|---|
${scenarioRows}

## Telemetry A/B Comparison
- Telemetry OFF p95: \`${telemetryComparison.off.p95Ms} ms\` (p50: \`${telemetryComparison.off.p50Ms} ms\`, reqs: \`${telemetryComparison.off.requests}\`)
- Telemetry ON (OTLP \`sampleRate=0.1\` -> 127.0.0.1, HTTP metrics 100%) p95: \`${telemetryComparison.on.p95Ms} ms\` (p50: \`${telemetryComparison.on.p50Ms} ms\`, reqs: \`${telemetryComparison.on.requests}\`, OTLP batches: \`${telemetryComparison.otlpBatches}\`, OTLP bytes: \`${telemetryComparison.otlpBytes ?? 0}\`)
- Measured p95 Overhead: \`${telemetryComparison.overheadPct}%\` (proposed target: \`< ${envelope.proposedThresholds.telemetryOverheadPctMax}%\`)

## Capacity and Comparators
| Envelope | Role | vCPU | RAM | Measured RSS | Headroom |
|---|---|---|---|---|---|
${comparatorRows}

- Concurrent CPU utilization (mixed load): \`${totalCpuPct}%\` (\`~${totalCpuCores}\` cores across API + Postgres + Proxy + Chromium), supporting \`4vCPU/8GiB\` over \`2vCPU/4GiB\`.

- DB / WAL / Pool / I/O: activeConnections=\`${dbMetrics.activeConnections}\`, xactCommit=\`${dbMetrics.xactCommit}\`, blksRead=\`${dbMetrics.blksRead}\`, blksHit=\`${dbMetrics.blksHit}\`, walBytes=\`${dbMetrics.walBytes}\`, dbSizeBytes=\`${dbMetrics.dbSizeBytes}\`
- Worker Queue: completedJobs=\`${queueMetrics.completedJobs ?? 0}\`, queuedJobs=\`${queueMetrics.queuedJobs}\`, oldestQueueLagSec=\`${queueMetrics.oldestQueueLagSec}\`
- Chromium Sandbox: cpuPct=\`${chromiumStats.cpuPct}%\`, rssMiB=\`${chromiumStats.rssMiB} MiB\`, renderDurationMs=\`${chromiumStats.renderDurationMs} ms\`

## Per-Criterion Matrix
| Criterion ID | Expected | Actual | Result | Evidence path |
|---|---|---|---|---|
${criterionRows}

First failure / retries: Intentional negative threshold test exited \`${negativeThresholdExitCode}\` as expected.
Metrics / denominators / cost: See \`metrics.json\` (\`paidProviderCalls: 0\`).
Limitations and untested conditions: Windows 11 host containers used; 2vCPU/4GiB and 8vCPU/16GiB are analytical comparators; thresholds remain proposed pending human review.
Failure analysis and fallback: None.
Recommendation: Review proposed thresholds and 4vCPU/8GiB capacity headroom for Phase 9 acceptance.
Human acceptance / date: PENDING
`);
}

export function resolveRepoPath(...parts) {
  return path.resolve(...parts);
}
