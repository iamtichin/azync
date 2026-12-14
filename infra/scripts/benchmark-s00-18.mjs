import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import https from 'node:https';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildGateResultFiles,
  buildReportMarkdown,
  computeEnvelopeComparators,
  computeTelemetryOverheadPct,
  loadAndValidateEnvelope,
  parseK6Summary,
  REQUIRED_SCENARIOS,
  sanitizeBenchmarkText,
} from './benchmark-helpers.mjs';
import { getGitSha } from './staging-build-scan.mjs';
import { buildStagingEnv } from './staging-smoke-rollback.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');
const composeFile = path.join(repoRoot, 'infra', 'docker', 'compose.staging.yml');
const envelopePath = path.join(repoRoot, 'infra', 'monitoring', 'workload-envelope.json');
const outDir = path.join(repoRoot, 'poc-results', 'S00-18');
const logsDir = path.join(outDir, 'logs');
const K6_IMAGE = 'grafana/k6:0.55.0';
const NODE_IMAGE = 'node:24.18.0-bookworm-slim';
const CHROMIUM_IMAGE = 'azync-browser-sandbox:s00-10';

function runCmd(bin, args, { env = process.env, cwd = repoRoot } = {}) {
  const res = spawnSync(bin, args, { cwd, env, encoding: 'utf8', stdio: 'pipe' });
  return {
    status: res.status ?? 1,
    stdout: res.stdout ?? '',
    stderr: res.stderr ?? '',
    command: `${bin} ${args.join(' ')}`,
  };
}

function parseMemToMiB(memStr) {
  const part = String(memStr ?? '').split('/')[0]?.trim() ?? '0MiB';
  const match = part.match(/^([\d.]+)\s*(B|KiB|KB|MiB|MB|GiB|GB)$/i);
  if (!match) return 0;
  const val = Number.parseFloat(match[1]);
  const unit = match[2].toLowerCase();
  if (unit === 'b') return Number((val / (1024 * 1024)).toFixed(2));
  if (unit === 'kib' || unit === 'kb') return Number((val / 1024).toFixed(2));
  if (unit === 'mib' || unit === 'mb') return Number(val.toFixed(2));
  if (unit === 'gib' || unit === 'gb') return Number((val * 1024).toFixed(2));
  return 0;
}

function parseCpuPct(cpuStr) {
  const val = Number.parseFloat(String(cpuStr ?? '0').replace('%', '').trim());
  return Number.isFinite(val) ? val : 0;
}

function httpsGetStatus(url) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, { method: 'GET', rejectUnauthorized: false }, (res) => {
      res.resume();
      res.on('end', () => resolve(res.statusCode ?? 0));
    });
    req.on('error', reject);
    req.end();
  });
}

async function waitForProxyReady(url, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const status = await httpsGetStatus(url);
      if (status === 200) return;
    } catch {
      // retry until ready
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timed out waiting for staging proxy at ${url}`);
}

function sampleDockerStats(containerNames) {
  const res = runCmd('docker', [
    'stats',
    '--no-stream',
    '--format',
    '{{.Name}}|{{.CPUPerc}}|{{.MemUsage}}',
    ...containerNames,
  ]);
  const perContainer = {};
  let totalRssMiB = 0;
  for (const line of res.stdout.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const [name, cpu, mem] = trimmed.split('|');
    const rssMiB = parseMemToMiB(mem);
    const cpuPct = parseCpuPct(cpu);
    perContainer[name] = { cpuPct, rssMiB, rawMem: mem };
    totalRssMiB += rssMiB;
  }
  return { perContainer, totalRssMiB: Number(totalRssMiB.toFixed(2)) };
}

function collectDbAndQueueMetrics(env) {
  const dbName = env.AZYNC_PG_DB;
  const sqlQuery = [
    `SELECT numbackends, xact_commit, blks_read, blks_hit FROM pg_stat_database WHERE datname = '${dbName}';`,
    `SELECT (pg_current_wal_lsn() - '0/0'::pg_lsn)::bigint AS wal_bytes;`,
    `SELECT count(*) FILTER (WHERE status = 'queued') AS queued, COALESCE(EXTRACT(EPOCH FROM (now() - min(created_at)))::int, 0) AS lag_sec FROM job_runs;`,
  ].join(' ');

  const res = runCmd(
    'docker',
    ['compose', '-f', composeFile, 'exec', '-T', 'postgres', 'psql', '-U', 'azync_bootstrap', '-d', dbName, '-t', '-A', '-c', sqlQuery],
    { env },
  );

  const lines = res.stdout
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const statParts = (lines[0] ?? '0|0|0|0').split('|').map((v) => Number.parseInt(v, 10) || 0);
  const walBytes = Number.parseInt(lines[1] ?? '0', 10) || 0;
  const queueParts = (lines[2] ?? '0|0').split('|').map((v) => Number.parseInt(v, 10) || 0);

  return {
    dbMetrics: {
      activeConnections: statParts[0] ?? 0,
      xactCommit: statParts[1] ?? 0,
      blksRead: statParts[2] ?? 0,
      blksHit: statParts[3] ?? 0,
      walBytes,
    },
    queueMetrics: {
      queuedJobs: queueParts[0] ?? 0,
      oldestQueueLagSec: Math.max(0, queueParts[1] ?? 0),
    },
  };
}

function runK6Container({
  scriptName,
  scenario,
  networkName,
  baseUrl,
  fakeProviderUrl,
  summaryFileName,
  logFileName,
}) {
  const perfDir = path.join(repoRoot, 'tests', 'performance');
  const containerOut = `/out/${summaryFileName}`;
  const args = [
    'run',
    '--rm',
    '--network',
    networkName,
    '-v',
    `${perfDir}:/scripts:ro`,
    '-v',
    `${logsDir}:/out`,
    '-e',
    `AZYNC_BASE_URL=${baseUrl}`,
    '-e',
    `AZYNC_FAKE_PROVIDER_URL=${fakeProviderUrl}`,
    '-e',
    `AZYNC_SCENARIO=${scenario}`,
    '-e',
    `AZYNC_SUMMARY_OUT=${containerOut}`,
    K6_IMAGE,
    'run',
    `/scripts/${scriptName}`,
  ];
  const res = runCmd('docker', args);
  writeFileSync(
    path.join(logsDir, logFileName),
    sanitizeBenchmarkText(`$ ${res.command}\nexit=${res.status}\n--- STDOUT ---\n${res.stdout}\n--- STDERR ---\n${res.stderr}\n`),
    'utf8',
  );
  return res;
}

async function runChromiumSandboxSample(projectHash) {
  const containerName = `azync_perf_chromium_${projectHash}`;
  const start = Date.now();
  let cpuPct = 0;
  let rssMiB = 0;
  try {
    const up = runCmd('docker', [
      'run',
      '-d',
      '--name',
      containerName,
      '--init',
      '--memory=1024m',
      '--cpus=1',
      CHROMIUM_IMAGE,
      'node',
      '-e',
      "import('playwright-core').then(async ({ chromium }) => { const b = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] }); const p = await b.newPage(); await p.setContent('<h1>Azync Synthetic CV</h1><p>Benchmark</p>'); await p.pdf({ format: 'A4' }); await new Promise(r => setTimeout(r, 4000)); await b.close(); }).catch(e => { console.error(e); process.exit(1); });",
    ]);
    if (up.status === 0) {
      await new Promise((r) => setTimeout(r, 2500));
      const stats = sampleDockerStats([containerName]);
      cpuPct = stats.perContainer[containerName]?.cpuPct ?? 0;
      rssMiB = stats.perContainer[containerName]?.rssMiB ?? 0;
      runCmd('docker', ['wait', containerName]);
    }
  } finally {
    runCmd('docker', ['rm', '-f', containerName]);
  }
  return {
    image: CHROMIUM_IMAGE,
    cpuPct,
    rssMiB,
    renderDurationMs: Date.now() - start,
  };
}

async function main() {
  mkdirSync(logsDir, { recursive: true });
  const envelope = loadAndValidateEnvelope(envelopePath);
  const gitSha = getGitSha();
  const baseEnv = buildStagingEnv();
  const projectHash = baseEnv.COMPOSE_PROJECT_NAME.split('_').pop() ?? '0000';
  const env = {
    ...baseEnv,
    COMPOSE_PROJECT_NAME: `azync_perf_${projectHash}`,
    AZYNC_PG_VOLUME: `azync_perf_${projectHash}_pgdata`,
    AZYNC_EDGE_NETWORK: `azync_perf_${projectHash}_edge`,
    AZYNC_DATA_NETWORK: `azync_perf_${projectHash}_data`,
    AZYNC_MIGRATOR_IMAGE: 'azync-staging-migrator:v1',
    AZYNC_API_IMAGE: 'azync-staging-api:v1',
    AZYNC_WORKER_IMAGE: 'azync-staging-worker:v1',
    AZYNC_PROXY_IMAGE: 'azync-staging-proxy:v1',
  };

  const k6DigestRes = runCmd('docker', ['image', 'inspect', K6_IMAGE, '--format', '{{index .RepoDigests 0}}']);
  const k6Digest = k6DigestRes.stdout.trim() || K6_IMAGE;
  const networkName = env.AZYNC_EDGE_NETWORK;
  const fakeContainerName = `azync_perf_fake_${projectHash}`;
  const scriptsDir = path.join(repoRoot, 'infra', 'scripts');
  const baseUrl = 'https://proxy:8443';
  const fakeUrl = 'http://fake-providers:4000';

  try {
    const upRes = runCmd('docker', ['compose', '-f', composeFile, 'up', '-d'], { env });
    if (upRes.status !== 0) {
      throw new Error(`docker compose up failed: ${upRes.stderr}`);
    }
    await waitForProxyReady(`https://127.0.0.1:${env.AZYNC_STAGING_HTTPS_PORT}/health/ready`);

    const fakeUp = runCmd('docker', [
      'run',
      '-d',
      '--name',
      fakeContainerName,
      '--network',
      networkName,
      '--network-alias',
      'fake-providers',
      '--memory=128m',
      '--cpus=0.5',
      '-v',
      `${scriptsDir}:/scripts:ro`,
      NODE_IMAGE,
      'node',
      '/scripts/benchmark-fake-providers.mjs',
      '--container-bridge',
      '--port',
      '4000',
      '--seed',
      String(envelope.seed),
    ]);
    if (fakeUp.status !== 0) {
      throw new Error(`fake-providers container failed: ${fakeUp.stderr}`);
    }
    await new Promise((r) => setTimeout(r, 1000));

    // 1. Telemetry OFF baseline (15s)
    runK6Container({
      scriptName: 'k6-scenarios.js',
      scenario: 'baseline',
      networkName,
      baseUrl,
      fakeProviderUrl: '',
      summaryFileName: 'k6-ab-off.json',
      logFileName: 'k6-ab-off.log',
    });
    const offSummary = parseK6Summary(
      JSON.parse(readFileSync(path.join(logsDir, 'k6-ab-off.json'), 'utf8')),
    );

    // 2. Enable OTLP telemetry on API & recreate API
    const envTelOn = {
      ...env,
      OTEL_EXPORTER_OTLP_ENDPOINT: `${fakeUrl}/v1/traces`,
    };
    const upTel = runCmd('docker', ['compose', '-f', composeFile, 'up', '-d', '--no-deps', '--force-recreate', 'api'], { env: envTelOn });
    if (upTel.status !== 0) {
      throw new Error(`docker compose recreate api failed: ${upTel.stderr}`);
    }
    await waitForProxyReady(`https://127.0.0.1:${env.AZYNC_STAGING_HTTPS_PORT}/health/ready`);

    runK6Container({
      scriptName: 'k6-scenarios.js',
      scenario: 'baseline',
      networkName,
      baseUrl,
      fakeProviderUrl: '',
      summaryFileName: 'k6-ab-on.json',
      logFileName: 'k6-ab-on.log',
    });
    const onSummary = parseK6Summary(
      JSON.parse(readFileSync(path.join(logsDir, 'k6-ab-on.json'), 'utf8')),
    );

    // 3. Run all 6 scenarios (smoke, baseline, burst, mixed, soak, recovery)
    const scenarioResults = {};
    for (const scenario of REQUIRED_SCENARIOS) {
      const summaryFileName = `k6-summary-${scenario}.json`;
      runK6Container({
        scriptName: 'k6-scenarios.js',
        scenario,
        networkName,
        baseUrl,
        fakeProviderUrl: fakeUrl,
        summaryFileName,
        logFileName: `k6-${scenario}.log`,
      });
      scenarioResults[scenario] = parseK6Summary(
        JSON.parse(readFileSync(path.join(logsDir, summaryFileName), 'utf8')),
      );
    }

    // 4. Negative threshold fail-closed test (P10.9)
    const negRes = runK6Container({
      scriptName: 'k6-negative-threshold.js',
      scenario: 'negative',
      networkName,
      baseUrl,
      fakeProviderUrl: '',
      summaryFileName: 'k6-negative-unused.json',
      logFileName: 'k6-negative.log',
    });

    // 5. Collect container CPU/RSS, Chromium sandbox sample, and DB/WAL/Queue metrics
    const composePs = runCmd('docker', ['compose', '-f', composeFile, 'ps', '-q'], { env });
    const containerIds = composePs.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const composeStats = sampleDockerStats(containerIds);
    const chromiumStats = await runChromiumSandboxSample(projectHash);
    const totalRssMiB = Number((composeStats.totalRssMiB + chromiumStats.rssMiB).toFixed(2));
    const containerStats = { ...composeStats, chromium: chromiumStats, totalRssMiB };
    const { dbMetrics, queueMetrics } = collectDbAndQueueMetrics(env);
    const comparators = computeEnvelopeComparators(totalRssMiB);
    const fakeStatsRes = runCmd('docker', [
      'exec',
      fakeContainerName,
      'node',
      '-e',
      "fetch('http://127.0.0.1:4000/stats').then(r=>r.text()).then(console.log)",
    ]);
    const fakeStats = JSON.parse(fakeStatsRes.stdout.trim());

    const telemetryComparison = {
      off: offSummary,
      on: onSummary,
      overheadPct: computeTelemetryOverheadPct(offSummary.p95Ms, onSummary.p95Ms),
      otlpBatches: fakeStats.otlpBatches,
      fakeAiRequests: fakeStats.aiRequests,
    };

    const gateFiles = buildGateResultFiles({
      commitSha: gitSha,
      seed: envelope.seed,
      envelope,
      scenarioResults,
      negativeThresholdExitCode: negRes.status,
      telemetryComparison,
      containerStats,
      dbMetrics,
      queueMetrics,
      comparators,
      chromiumStats,
    });

    for (const [fileName, payload] of Object.entries(gateFiles)) {
      writeFileSync(path.join(outDir, fileName), JSON.stringify(payload, null, 2), 'utf8');
    }

    const envJson = {
      status: 'COMPLETE',
      os: `${os.platform()} ${os.release()} (${os.arch()})`,
      hostTotalMemoryGiB: Number((os.totalmem() / 1024 ** 3).toFixed(2)),
      node: process.version,
      k6Image: K6_IMAGE,
      k6Digest,
      chromiumImage: CHROMIUM_IMAGE,
      paidProviderCalls: 0,
      vpsProcurementExecuted: false,
    };
    writeFileSync(path.join(outDir, 'environment.json'), JSON.stringify(envJson, null, 2), 'utf8');

    const metricsJson = {
      status: 'COMPLETE',
      paidProviderCalls: 0,
      fakeProviders: fakeStats,
      telemetryComparison,
      scenarios: scenarioResults,
      negativeThresholdExitCode: negRes.status,
      containerStats,
      dbMetrics,
      queueMetrics,
      comparators,
    };
    writeFileSync(path.join(outDir, 'metrics.json'), JSON.stringify(metricsJson, null, 2), 'utf8');

    const reportMd = buildReportMarkdown({
      commitSha: gitSha,
      k6Digest,
      envelope,
      scenarioResults,
      negativeThresholdExitCode: negRes.status,
      telemetryComparison,
      containerStats,
      dbMetrics,
      queueMetrics,
      comparators,
      chromiumStats,
      gateFiles,
    });
    writeFileSync(path.join(outDir, 'report.md'), reportMd, 'utf8');
    console.log(`S00-18 benchmark complete. Evidence written to ${outDir}`);
  } finally {
    runCmd('docker', ['rm', '-f', fakeContainerName]);
    runCmd('docker', ['compose', '-f', composeFile, 'down', '-v', '--remove-orphans'], { env });
  }
}

main().catch((err) => {
  console.error(`benchmark-s00-18 failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
