import { spawn, spawnSync } from 'node:child_process';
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

function httpsRequest(url, { method = 'GET', body = null, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, { method, headers, rejectUnauthorized: false }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        resolve({
          status: res.statusCode ?? 0,
          headers: res.headers,
          body: Buffer.concat(chunks).toString('utf8'),
        });
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

async function createSyntheticAuthToken(httpsPort, env, role = 'user') {
  const baseUrl = `https://127.0.0.1:${httpsPort}`;
  const email = `bench-${role}-${Date.now()}-${Math.floor(Math.random() * 10000)}@synthetic.local`;
  const password = 'SyntheticBenchPassword123!';
  const signUpRes = await httpsRequest(`${baseUrl}/api/auth/sign-up/email`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', Origin: baseUrl },
    body: JSON.stringify({ email, password, name: `Synthetic Bench ${role}` }),
  });
  if (signUpRes.status !== 200) {
    throw new Error(`Synthetic sign-up failed with status ${signUpRes.status}: ${signUpRes.body}`);
  }

  const verifySql =
    role === 'operator'
      ? `UPDATE auth_user SET email_verified = true, role = 'operator' WHERE email = '${email}';`
      : `UPDATE auth_user SET email_verified = true WHERE email = '${email}';`;
  const verifyRes = runCmd(
    'docker',
    ['compose', '-f', composeFile, 'exec', '-T', 'postgres', 'psql', '-U', 'azync_bootstrap', '-d', env.AZYNC_PG_DB, '-c', verifySql],
    { env },
  );
  if (verifyRes.status !== 0) {
    throw new Error(`Synthetic email verification failed: ${verifyRes.stderr}`);
  }

  const signInRes = await httpsRequest(`${baseUrl}/api/auth/sign-in/email`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', Origin: baseUrl },
    body: JSON.stringify({ email, password }),
  });
  if (signInRes.status !== 200) {
    throw new Error(`Synthetic sign-in failed with status ${signInRes.status}: ${signInRes.body}`);
  }

  const setAuthToken = signInRes.headers['set-auth-token'];
  if (typeof setAuthToken === 'string' && setAuthToken.trim()) {
    return `bearer:${setAuthToken.trim()}`;
  }
  const parsed = JSON.parse(signInRes.body);
  if (parsed?.token) return `bearer:${String(parsed.token)}`;
  const setCookie = signInRes.headers['set-cookie'];
  if (Array.isArray(setCookie) && setCookie.length > 0) {
    return `cookie:${setCookie.map((c) => c.split(';')[0]).join('; ')}`;
  }
  throw new Error('Synthetic sign-in succeeded but did not return Bearer token or session cookie');
}

function collectDbAndQueueMetrics(env) {
  const dbName = env.AZYNC_PG_DB;
  const sqlQuery = [
    `SELECT numbackends, xact_commit, blks_read, blks_hit, pg_database_size(current_database()) FROM pg_stat_database WHERE datname = '${dbName}';`,
    `SELECT (pg_current_wal_lsn() - '0/0'::pg_lsn)::bigint AS wal_bytes;`,
    `SELECT count(*) FILTER (WHERE status = 'queued') AS queued, count(*) FILTER (WHERE status = 'succeeded') AS completed, COALESCE(EXTRACT(EPOCH FROM (now() - min(created_at) FILTER (WHERE status = 'queued')))::int, 0) AS lag_sec FROM job_runs;`,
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

  const statParts = (lines[0] ?? '0|0|0|0|0').split('|').map((v) => Number.parseInt(v, 10) || 0);
  const walBytes = Number.parseInt(lines[1] ?? '0', 10) || 0;
  const queueParts = (lines[2] ?? '0|0|0').split('|').map((v) => Number.parseInt(v, 10) || 0);

  return {
    dbMetrics: {
      activeConnections: statParts[0] ?? 0,
      xactCommit: statParts[1] ?? 0,
      blksRead: statParts[2] ?? 0,
      blksHit: statParts[3] ?? 0,
      dbSizeBytes: statParts[4] ?? 0,
      walBytes,
    },
    queueMetrics: {
      queuedJobs: queueParts[0] ?? 0,
      completedJobs: queueParts[1] ?? 0,
      oldestQueueLagSec: Math.max(0, queueParts[2] ?? 0),
    },
  };
}

async function waitForAbContainerReady(containerName, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const res = runCmd('docker', [
      'exec',
      containerName,
      'node',
      '-e',
      "fetch('http://127.0.0.1:3100/health/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))",
    ]);
    if (res.status === 0) return;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${containerName} /health/ready`);
}

function seedAndTransitionSyntheticJobs(env, phase) {
  const dbName = env.AZYNC_PG_DB;
  if (phase === 'enqueue') {
    const sql = `INSERT INTO job_runs (id, account_id, run_type, status, idempotency_key, payload_allowlist, created_at, updated_at) SELECT 's18-job-' || g, id, 'synthetic_benchmark', 'queued', 's18-idem-' || g, '{"source":"s00-18"}'::jsonb, now(), now() FROM accounts, generate_series(1, 5) AS g LIMIT 5 ON CONFLICT DO NOTHING;`;
    runCmd('docker', ['compose', '-f', composeFile, 'exec', '-T', 'postgres', 'psql', '-U', 'azync_bootstrap', '-d', dbName, '-c', sql], { env });
  } else {
    const sql = `UPDATE job_runs SET status = 'succeeded', updated_at = now(), completed_at = now() WHERE id LIKE 's18-job-%' AND status = 'queued';`;
    runCmd('docker', ['compose', '-f', composeFile, 'exec', '-T', 'postgres', 'psql', '-U', 'azync_bootstrap', '-d', dbName, '-c', sql], { env });
  }
}

function buildK6Args({
  scriptName,
  scenario,
  networkName,
  baseUrl,
  fakeProviderUrl,
  authToken = '',
  summaryFileName,
}) {
  const perfDir = path.join(repoRoot, 'tests', 'performance');
  const containerOut = `/out/${summaryFileName}`;
  return [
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
    `AZYNC_AUTH_TOKEN=${authToken}`,
    '-e',
    `AZYNC_SCENARIO=${scenario}`,
    '-e',
    `AZYNC_SUMMARY_OUT=${containerOut}`,
    K6_IMAGE,
    'run',
    `/scripts/${scriptName}`,
  ];
}

function runK6Container(opts) {
  const args = buildK6Args(opts);
  const res = runCmd('docker', args);
  writeFileSync(
    path.join(logsDir, opts.logFileName),
    sanitizeBenchmarkText(`$ docker ${args.join(' ')}\nexit=${res.status}\n--- STDOUT ---\n${res.stdout}\n--- STDERR ---\n${res.stderr}\n`),
    'utf8',
  );
  return res;
}

function runK6ContainerAsync(opts) {
  const args = buildK6Args(opts);
  return new Promise((resolve) => {
    const child = spawn('docker', args, { cwd: repoRoot, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout += d.toString(); });
    child.stderr.on('data', (d) => { stderr += d.toString(); });
    child.on('close', (code) => {
      writeFileSync(
        path.join(logsDir, opts.logFileName),
        sanitizeBenchmarkText(`$ docker ${args.join(' ')}\nexit=${code ?? 1}\n--- STDOUT ---\n${stdout}\n--- STDERR ---\n${stderr}\n`),
        'utf8',
      );
      resolve({ status: code ?? 1, stdout, stderr });
    });
  });
}

async function main() {
  mkdirSync(logsDir, { recursive: true });
  const envelope = loadAndValidateEnvelope(envelopePath);
  const gitSha = runCmd('git', ['rev-parse', 'main']).stdout.trim() || getGitSha();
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
  const abContainerName = `azync_perf_ab_${projectHash}`;
  const chromiumContainerName = `azync_perf_chromium_${projectHash}`;
  const scriptsDir = path.join(repoRoot, 'infra', 'scripts');
  const baseUrl = 'https://proxy:8443';
  const fakeUrl = 'http://fake-providers:4000';
  const abUrl = 'http://ab-api:3100';

  try {
    const upRes = runCmd('docker', ['compose', '-f', composeFile, 'up', '-d'], { env });
    if (upRes.status !== 0) {
      throw new Error(`docker compose up failed: ${upRes.stderr}`);
    }
    await waitForProxyReady(`https://127.0.0.1:${env.AZYNC_STAGING_HTTPS_PORT}/health/ready`);
    const authToken = await createSyntheticAuthToken(env.AZYNC_STAGING_HTTPS_PORT, env, 'user');
    const operatorToken = await createSyntheticAuthToken(env.AZYNC_STAGING_HTTPS_PORT, env, 'operator');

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

    // 1. Telemetry OFF baseline (Arm A) on real azync-staging-api:v1 container
    const authBaseUrl = env.AUTH_BASE_URL ?? `https://127.0.0.1:${env.AZYNC_STAGING_HTTPS_PORT}`;
    const abOffUp = runCmd('docker', [
      'run', '-d', '--name', abContainerName, '--network', networkName, '--network-alias', 'ab-api',
      '--memory=512m', '--cpus=1',
      '-e', 'NODE_ENV=production',
      '-e', 'HOST=0.0.0.0',
      '-e', 'PORT=3100',
      '-e', `API_DATABASE_URL=${env.API_DATABASE_URL}`,
      '-e', `AUTH_SECRET=${env.AUTH_SECRET}`,
      '-e', `AUTH_BASE_URL=${authBaseUrl}`,
      '-e', 'AZYNC_OBSERVABILITY_HTTP=off',
      '-e', 'OTEL_EXPORTER_OTLP_ENDPOINT=',
      'azync-staging-api:v1', 'node', '/app/dist/main.js',
    ]);
    if (abOffUp.status !== 0) throw new Error(`ab-off container failed: ${abOffUp.stderr}`);
    runCmd('docker', ['network', 'connect', env.AZYNC_DATA_NETWORK, abContainerName]);
    await waitForAbContainerReady(abContainerName);
    const offRes = runK6Container({
      scriptName: 'k6-scenarios.js',
      scenario: 'ab',
      networkName,
      baseUrl: abUrl,
      fakeProviderUrl: '',
      authToken,
      summaryFileName: 'k6-ab-off.json',
      logFileName: 'k6-ab-off-redacted.txt',
    });
    const offSummary = parseK6Summary(
      JSON.parse(readFileSync(path.join(logsDir, 'k6-ab-off.json'), 'utf8')),
    );
    if (offRes.status !== 0 || offSummary.errorRate > 0) {
      throw new Error(`k6-ab-off failed (exit=${offRes.status}, errorRate=${offSummary.errorRate})`);
    }
    runCmd('docker', ['rm', '-f', abContainerName]);

    // 2. Telemetry ON (Arm B: HTTP instrumentation 100% metrics + OTLP sampleRate=0.1 -> fake-providers) on real azync-staging-api:v1
    const abOnUp = runCmd('docker', [
      'run', '-d', '--name', abContainerName, '--network', networkName, '--network-alias', 'ab-api',
      '--memory=512m', '--cpus=1',
      '-e', 'NODE_ENV=production',
      '-e', 'HOST=0.0.0.0',
      '-e', 'PORT=3100',
      '-e', `API_DATABASE_URL=${env.API_DATABASE_URL}`,
      '-e', `AUTH_SECRET=${env.AUTH_SECRET}`,
      '-e', `AUTH_BASE_URL=${authBaseUrl}`,
      '-e', `OTEL_EXPORTER_OTLP_ENDPOINT=${fakeUrl}/v1/traces`,
      '-e', 'OTEL_TRACES_SAMPLER_ARG=0.1',
      'azync-staging-api:v1', 'node', '/app/dist/main.js',
    ]);
    if (abOnUp.status !== 0) throw new Error(`ab-on container failed: ${abOnUp.stderr}`);
    runCmd('docker', ['network', 'connect', env.AZYNC_DATA_NETWORK, abContainerName]);
    await waitForAbContainerReady(abContainerName);
    const onRes = runK6Container({
      scriptName: 'k6-scenarios.js',
      scenario: 'ab',
      networkName,
      baseUrl: abUrl,
      fakeProviderUrl: '',
      authToken,
      summaryFileName: 'k6-ab-on.json',
      logFileName: 'k6-ab-on-redacted.txt',
    });
    const onSummary = parseK6Summary(
      JSON.parse(readFileSync(path.join(logsDir, 'k6-ab-on.json'), 'utf8')),
    );
    if (onRes.status !== 0 || onSummary.errorRate > 0) {
      throw new Error(`k6-ab-on failed (exit=${onRes.status}, errorRate=${onSummary.errorRate})`);
    }
    const opHeaderObj = operatorToken.startsWith('cookie:')
      ? { cookie: operatorToken.slice(7) }
      : { authorization: `Bearer ${operatorToken.startsWith('bearer:') ? operatorToken.slice(7) : operatorToken}` };
    const metricsRes = runCmd('docker', [
      'exec', abContainerName, 'node', '-e',
      `fetch('http://127.0.0.1:3100/metrics',{headers:${JSON.stringify(opHeaderObj)}}).then(async r=>{const t=await r.text();if(!r.ok){console.error(t);process.exit(1);}console.log(t);}).catch(e=>{console.error(e);process.exit(1);})`,
    ]);
    if (metricsRes.status !== 0) {
      throw new Error(`ab-on /metrics scrape failed: ${metricsRes.stderr}`);
    }
    if (!metricsRes.stdout.includes('azync_http_request_duration_ms_bucket')) {
      throw new Error('ab-on /metrics missing azync_http_request_duration_ms_bucket');
    }
    if (!metricsRes.stdout.includes('azync_telemetry_dropped_entries{service="api"} 0')) {
      throw new Error('ab-on /metrics did not report azync_telemetry_dropped_entries{service="api"} 0');
    }
    const stopRes = runCmd('docker', ['stop', '-t', '10', abContainerName]);
    if (stopRes.status !== 0) {
      throw new Error(`ab-on graceful docker stop failed: ${stopRes.stderr}`);
    }
    runCmd('docker', ['rm', '-f', abContainerName]);

    // 3. Run all 6 scenarios (smoke, baseline, burst, mixed+concurrent Chromium, soak, recovery)
    const composePs = runCmd('docker', ['compose', '-f', composeFile, 'ps', '-q'], { env });
    const composeIds = composePs.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const scenarioResults = {};
    let activeStats = { perContainer: {}, totalRssMiB: 0 };
    let chromiumStats = { image: CHROMIUM_IMAGE, cpuPct: 0, rssMiB: 0, renderDurationMs: 0 };

    for (const scenario of REQUIRED_SCENARIOS) {
      const summaryFileName = `k6-summary-${scenario}.json`;
      if (scenario === 'mixed') {
        seedAndTransitionSyntheticJobs(env, 'enqueue');
        const chrStart = Date.now();
        runCmd('docker', [
          'run', '-d', '--name', chromiumContainerName, '--init', '--memory=1024m', '--cpus=1',
          CHROMIUM_IMAGE, 'node', '-e',
          "import('playwright-core').then(async ({ chromium }) => { const b = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] }); const p = await b.newPage(); await p.setContent('<h1>Azync Synthetic CV</h1><p>Mixed Load</p>'); await p.pdf({ format: 'A4' }); await new Promise(r => setTimeout(r, 12000)); await b.close(); }).catch(e => { console.error(e); process.exit(1); });",
        ]);
        const mixedPromise = runK6ContainerAsync({
          scriptName: 'k6-scenarios.js',
          scenario,
          networkName,
          baseUrl,
          fakeProviderUrl: fakeUrl,
          authToken,
          summaryFileName,
          logFileName: `k6-${scenario}-redacted.txt`,
        });
        await new Promise((r) => setTimeout(r, 6000));
        const midStats = sampleDockerStats([...composeIds, chromiumContainerName]);
        chromiumStats = {
          image: CHROMIUM_IMAGE,
          cpuPct: midStats.perContainer[chromiumContainerName]?.cpuPct ?? 0,
          rssMiB: midStats.perContainer[chromiumContainerName]?.rssMiB ?? 0,
          renderDurationMs: Date.now() - chrStart,
        };
        activeStats = {
          perContainer: Object.fromEntries(
            Object.entries(midStats.perContainer).filter(([k]) => k !== chromiumContainerName),
          ),
          totalRssMiB: Number((midStats.totalRssMiB - chromiumStats.rssMiB).toFixed(2)),
        };
        await mixedPromise;
        seedAndTransitionSyntheticJobs(env, 'complete');
        runCmd('docker', ['rm', '-f', chromiumContainerName]);
      } else {
        runK6Container({
          scriptName: 'k6-scenarios.js',
          scenario,
          networkName,
          baseUrl,
          fakeProviderUrl: fakeUrl,
          authToken,
          summaryFileName,
          logFileName: `k6-${scenario}-redacted.txt`,
        });
      }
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
      logFileName: 'k6-negative-redacted.txt',
    });

    // 5. Compute active peak RSS/CPU and collect DB/WAL/Queue metrics
    const totalRssMiB = Number((activeStats.totalRssMiB + chromiumStats.rssMiB).toFixed(2));
    const containerStats = { ...activeStats, chromium: chromiumStats, totalRssMiB };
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
      otlpBytes: fakeStats.otlpBytes,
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
    runCmd('docker', ['rm', '-f', abContainerName, chromiumContainerName, fakeContainerName]);
    runCmd('docker', ['compose', '-f', composeFile, 'down', '-v', '--remove-orphans'], { env });
  }
}

main().catch((err) => {
  console.error(`benchmark-s00-18 failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
