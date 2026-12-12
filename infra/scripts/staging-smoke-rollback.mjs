import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildStagingImage, getGitSha } from './staging-build-scan.mjs';
import { deriveWorktreeEnv } from './worktree-env.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');
const composeFile = path.join(repoRoot, 'infra', 'docker', 'compose.staging.yml');

function runDocker(args, env) {
  const res = spawnSync('docker', args, {
    cwd: repoRoot,
    env,
    encoding: 'utf8',
    stdio: 'pipe',
  });
  return {
    status: res.status ?? 1,
    stdout: res.stdout ?? '',
    stderr: res.stderr ?? '',
    command: `docker ${args.join(' ')}`,
  };
}

function httpsRequest(url, { method = 'GET', body = null, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      url,
      {
        method,
        headers,
        rejectUnauthorized: false, // Synthetic local staging uses Caddy `tls internal`
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      },
    );
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

async function waitForHttps(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await httpsRequest(url);
      if (res.status === 200) return res;
    } catch {
      // Retry until proxy + api are ready
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timed out waiting for HTTPS endpoint ${url}`);
}

export function buildStagingEnv(base = deriveWorktreeEnv({ mode: 'test' })) {
  const hash = base.composeProject.split('_').pop() ?? '00000000';
  const project = `azync_stg_${hash}`;
  const dbName = project;
  const bootstrapPass = `stg_boot_${hash}`;
  const migratorPass = `stg_migr_${hash}`;
  const apiPass = `stg_api_${hash}`;
  const workerPass = `stg_work_${hash}`;
  const httpsPort = 18443 + (Number.parseInt(hash, 16) % 5000);

  return {
    ...process.env,
    COMPOSE_PROJECT_NAME: project,
    AZYNC_PG_DB: dbName,
    AZYNC_PG_VOLUME: `${project}_pgdata`,
    AZYNC_EDGE_NETWORK: `${project}_edge`,
    AZYNC_DATA_NETWORK: `${project}_data`,
    AZYNC_STAGING_HTTPS_PORT: String(httpsPort),
    POSTGRES_USER: 'azync_bootstrap',
    POSTGRES_PASSWORD: bootstrapPass,
    BOOTSTRAP_DATABASE_URL: `postgres://azync_bootstrap:${bootstrapPass}@postgres:5432/${dbName}`,
    MIGRATOR_DATABASE_URL: `postgres://migrator:${migratorPass}@postgres:5432/${dbName}`,
    API_DATABASE_URL: `postgres://api_runtime:${apiPass}@postgres:5432/${dbName}`,
    WORKER_DATABASE_URL: `postgres://worker_runtime:${workerPass}@postgres:5432/${dbName}`,
    API_RUNTIME_PASSWORD: apiPass,
    WORKER_RUNTIME_PASSWORD: workerPass,
    AUTH_SECRET: `stg_auth_secret_material_${hash}_32chars`,
    AUTH_BASE_URL: `https://127.0.0.1:${httpsPort}`,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf('--out');
  const outPath =
    outIdx >= 0 && args[outIdx + 1] ? path.resolve(repoRoot, args[outIdx + 1]) : null;

  const gitSha = getGitSha();
  const v1Migrator = buildStagingImage({ role: 'migrator', dockerfile: 'infra/docker/backend.Dockerfile', target: 'migrator', tag: 'azync-staging-migrator:v1', version: 'v1', gitSha });
  const v1Api = buildStagingImage({ role: 'api', dockerfile: 'infra/docker/backend.Dockerfile', target: 'api', tag: 'azync-staging-api:v1', version: 'v1', gitSha });
  const v1Worker = buildStagingImage({ role: 'worker', dockerfile: 'infra/docker/backend.Dockerfile', target: 'worker', tag: 'azync-staging-worker:v1', version: 'v1', gitSha });
  const v2Api = buildStagingImage({ role: 'api', dockerfile: 'infra/docker/backend.Dockerfile', target: 'api', tag: 'azync-staging-api:v2', version: 'v2', gitSha });
  const v2Worker = buildStagingImage({ role: 'worker', dockerfile: 'infra/docker/backend.Dockerfile', target: 'worker', tag: 'azync-staging-worker:v2', version: 'v2', gitSha });
  const proxyImg = buildStagingImage({ role: 'proxy', dockerfile: 'infra/docker/proxy.Dockerfile', target: null, tag: 'azync-staging-proxy:v1', version: 'v1', gitSha });

  const envV2 = {
    ...buildStagingEnv(),
    AZYNC_MIGRATOR_IMAGE: v1Migrator.immutableRef,
    AZYNC_API_IMAGE: v2Api.immutableRef,
    AZYNC_WORKER_IMAGE: v2Worker.immutableRef,
    AZYNC_PROXY_IMAGE: proxyImg.immutableRef,
    AZYNC_SIMULATE_EXPAND_V2: '1',
  };

  const baseCompose = ['compose', '-p', envV2.COMPOSE_PROJECT_NAME, '-f', composeFile];
  const baseUrl = `https://127.0.0.1:${envV2.AZYNC_STAGING_HTTPS_PORT}`;
  const summary = {
    project: envV2.COMPOSE_PROJECT_NAME,
    httpsPort: Number(envV2.AZYNC_STAGING_HTTPS_PORT),
    digests: {
      migrator: v1Migrator.imageId,
      apiV1: v1Api.imageId,
      workerV1: v1Worker.imageId,
      apiV2: v2Api.imageId,
      workerV2: v2Worker.imageId,
      proxy: proxyImg.imageId,
    },
    checks: {},
  };

  try {
    const upV2 = runDocker([...baseCompose, 'up', '-d', '--wait'], envV2);
    if (upV2.status !== 0) {
      const logs = runDocker([...baseCompose, 'logs', '--no-color', 'migrator', 'api', 'worker'], envV2);
      throw new Error(`Compose v2 up failed: ${upV2.stderr || upV2.stdout}\n--- LOGS ---\n${logs.stdout}\n${logs.stderr}`);
    }

    let rootRes;
    try {
      rootRes = await waitForHttps(`${baseUrl}/`);
    } catch (err) {
      const proxyLogs = runDocker([...baseCompose, 'logs', '--no-color', 'proxy'], envV2);
      throw new Error(
        `${err instanceof Error ? err.message : String(err)}\n--- PROXY LOGS ---\n${proxyLogs.stdout}\n${proxyLogs.stderr}`,
        { cause: err },
      );
    }

    const authOkRes = await httpsRequest(`${baseUrl}/api/auth/ok`);
    const meRes = await httpsRequest(`${baseUrl}/me`);
    const signUpPayload = JSON.stringify({
      email: 'staging-smoke@synthetic.local',
      password: 'StgSmokePassword123!',
      name: 'Staging Smoke',
    });
    const signUpV2Res = await httpsRequest(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: baseUrl,
      },
      body: signUpPayload,
    });
    const opsRes = await httpsRequest(`${baseUrl}/ops/health`);
    const opsUpperRes = await httpsRequest(`${baseUrl}/OPS/health`);
    const opsEncodedRes = await httpsRequest(`${baseUrl}/%6fps/health`);
    const internalRes = await httpsRequest(`${baseUrl}/internal/debug`);
    const metricsRes = await httpsRequest(`${baseUrl}/metrics`);
    const sseRes = await httpsRequest(`${baseUrl}/api/events`);
    const oversizedBody = 'x'.repeat(1024 * 1024 + 64);
    const bodyCapRes = await httpsRequest(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: baseUrl },
      body: oversizedBody,
    });

    summary.checks.edgeTls = {
      rootStatus: rootRes.status,
      nosniffHeader: rootRes.headers['x-content-type-options'] ?? null,
      frameHeader: rootRes.headers['x-frame-options'] ?? null,
      authOkStatus: authOkRes.status,
      meUnauthStatus: meRes.status,
      signUpV2Status: signUpV2Res.status,
      opsBlockedStatus: opsRes.status,
      opsUpperBlockedStatus: opsUpperRes.status,
      opsEncodedBlockedStatus: opsEncodedRes.status,
      internalBlockedStatus: internalRes.status,
      metricsBlockedStatus: metricsRes.status,
      sseExcludedStatus: sseRes.status,
      bodyCapStatus: bodyCapRes.status,
    };

    if (
      rootRes.status !== 200 ||
      rootRes.headers['x-content-type-options'] !== 'nosniff' ||
      rootRes.headers['x-frame-options'] !== 'DENY' ||
      authOkRes.status !== 200 ||
      meRes.status !== 401 ||
      signUpV2Res.status !== 200 ||
      opsRes.status !== 403 ||
      opsUpperRes.status !== 403 ||
      opsEncodedRes.status !== 403 ||
      internalRes.status !== 403 ||
      metricsRes.status !== 403 ||
      sseRes.status !== 404 ||
      bodyCapRes.status !== 413
    ) {
      throw new Error(`Edge TLS/proxy checks failed: ${JSON.stringify(summary.checks.edgeTls)}`);
    }

    // Pause worker, enqueue a synthetic pg-boss job, and roll back api+worker to v1 without DB restore
    const stopWorker = runDocker([...baseCompose, 'stop', 'worker'], envV2);
    if (stopWorker.status !== 0) {
      throw new Error(`Failed to pause worker: ${stopWorker.stderr}`);
    }

    const jobId = '11111111-1111-4111-8111-111111111111';
    const enqueueSql = `INSERT INTO pgboss.job (id, name, data, state) VALUES ('${jobId}', 'azync.job_run', '{"source":"s00-17-rollback-drill"}', 'created') ON CONFLICT DO NOTHING;`;
    const enqueueRes = runDocker(
      [...baseCompose, 'exec', '-T', 'postgres', 'psql', '-U', 'azync_bootstrap', '-d', envV2.AZYNC_PG_DB, '-c', enqueueSql],
      envV2,
    );
    if (enqueueRes.status !== 0) {
      throw new Error(`Failed to enqueue rollback drill job: ${enqueueRes.stderr}`);
    }

    const envV1 = {
      ...envV2,
      AZYNC_API_IMAGE: v1Api.immutableRef,
      AZYNC_WORKER_IMAGE: v1Worker.immutableRef,
      AZYNC_SIMULATE_EXPAND_V2: '0',
    };
    const rollbackUp = runDocker([...baseCompose, 'up', '-d', '--no-deps', '--wait', 'api', 'worker'], envV1);
    if (rollbackUp.status !== 0) {
      throw new Error(`Rollback to v1 failed: ${rollbackUp.stderr || rollbackUp.stdout}`);
    }

    const v1RootRes = await waitForHttps(`${baseUrl}/`);
    const v1ProbeBearerRes = await httpsRequest(`${baseUrl}/me`, {
      headers: { Authorization: 'Bearer syn_invalid_probe_token' },
    });
    const v1SignInExistingRes = await httpsRequest(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: baseUrl },
      body: JSON.stringify({
        email: 'staging-smoke@synthetic.local',
        password: 'StgSmokePassword123!',
      }),
    });
    const v1SignInMissingRes = await httpsRequest(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: baseUrl },
      body: JSON.stringify({
        email: 'nonexistent-probe@synthetic.local',
        password: 'StgSmokePassword123!',
      }),
    });

    let jobState = 'created';
    const deadline = Date.now() + 20000;
    while (Date.now() < deadline) {
      const checkJob = runDocker(
        [
          ...baseCompose,
          'exec',
          '-T',
          'postgres',
          'psql',
          '-U',
          'azync_bootstrap',
          '-d',
          envV2.AZYNC_PG_DB,
          '-tAc',
          `SELECT state FROM pgboss.job WHERE id='${jobId}';`,
        ],
        envV1,
      );
      jobState = checkJob.stdout.trim();
      if (jobState === 'completed') break;
      await new Promise((r) => setTimeout(r, 500));
    }

    const colCheck = runDocker(
      [
        ...baseCompose,
        'exec',
        '-T',
        'postgres',
        'psql',
        '-U',
        'azync_bootstrap',
        '-d',
        envV2.AZYNC_PG_DB,
        '-tAc',
        "SELECT column_name FROM information_schema.columns WHERE table_name='job_runs' AND column_name='staging_v2_note';",
      ],
      envV1,
    );

    summary.checks.rollback = {
      v1RootStatus: v1RootRes.status,
      v1ProbeBearerStatus: v1ProbeBearerRes.status,
      v1SignInExistingUnverifiedStatus: v1SignInExistingRes.status,
      v1SignInMissingStatus: v1SignInMissingRes.status,
      recoveredJobState: jobState,
      expandColumnPreserved: colCheck.stdout.trim() === 'staging_v2_note',
    };

    if (
      v1RootRes.status !== 200 ||
      v1ProbeBearerRes.status !== 401 ||
      v1SignInExistingRes.status !== 403 ||
      v1SignInMissingRes.status !== 401 ||
      jobState !== 'completed' ||
      !summary.checks.rollback.expandColumnPreserved
    ) {
      throw new Error(`Rollback/recovery check failed: ${JSON.stringify(summary.checks.rollback)}`);
    }

    const formatted = `${JSON.stringify(summary, null, 2)}\n`;
    if (outPath) {
      mkdirSync(path.dirname(outPath), { recursive: true });
      writeFileSync(outPath, formatted, 'utf8');
    }
    console.log(formatted.trimEnd());
  } finally {
    runDocker([...baseCompose, 'down', '-v', '--remove-orphans'], envV2);
  }
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
