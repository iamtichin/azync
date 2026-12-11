import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createRuntimeDbConnection,
  jobRuns,
  notificationDeliveries,
  notifications,
  withAccountRls,
  type DbConnection,
} from '@azync/database';
import {
  createDefaultMetricsRegistry,
  createSafeLogger,
  createTelemetryRuntime,
} from '@azync/observability';
import { assertNoSecretCanaries, PgAuditTrailRepository } from '@azync/security';
import {
  createAzyncAuth,
  FakeAuthMailer,
  startAzyncApiServer,
} from '../../apps/api/src/auth/index.js';
import { WorkerObservabilityProbe } from '../../apps/worker/src/observability-probe.js';
import { startIsolatedPostgres, type IsolatedPostgresHarness } from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

describe('S00-16 Integrated Observability & Ops Acceptance (P07.6, P07.8)', () => {
  let harness: IsolatedPostgresHarness;
  let apiConn: DbConnection;
  let workerConn: DbConnection;
  let baseUrl = '';
  let closeServer: () => Promise<void> = async () => undefined;

  let sinkFailing = false;
  const capturedLogs: string[] = [];
  const logger = createSafeLogger({
    service: 's00-16-int-api',
    maxBufferedEntries: 4,
    sink: {
      write(chunk: string) {
        if (sinkFailing) {
          throw new Error('simulated log sink failure');
        }
        capturedLogs.push(chunk);
      },
    },
  });

  const telemetry = createTelemetryRuntime({
    serviceName: 's00-16-int-api',
    exporter: {
      export(_spans, cb) {
        cb({ code: sinkFailing ? 1 : 0 });
      },
      shutdown: async () => undefined,
    },
    maxQueueSize: 4,
    maxExportBatchSize: 2,
    exportTimeoutMillis: 100,
  });

  const metricsRegistry = createDefaultMetricsRegistry();
  const mailer = new FakeAuthMailer();
  const testSigningKey = ['azync', 's0016', 'synthetic', 'signing', 'key', '2026'].join('-');
  const operatorEmail = 'operator.s16@example.invalid';
  const regularUserEmail = 'user.s16@example.invalid';
  const password = 'SyntheticS16Pass!2026';

  let operatorBearer = '';
  let userBearer = '';

  async function signUpVerifyAndSignIn(
    email: string,
    name: string,
    accountId: string,
    role: 'operator' | 'user',
  ) {
    const signUpRes = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    expect(signUpRes.status).toBe(200);
    const signUpJson = (await signUpRes.json()) as { user: { id: string } };

    await apiConn.pool.query(
      `UPDATE auth_user SET account_id = $1, email_verified = true, role = $2 WHERE id = $3`,
      [accountId, role, signUpJson.user.id],
    );

    const signInRes = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    expect(signInRes.status).toBe(200);
    const token = signInRes.headers.get('set-auth-token');
    expect(token).toBeTruthy();
    return token!;
  }

  beforeAll(async () => {
    harness = await startIsolatedPostgres();
    apiConn = createRuntimeDbConnection({ API_DATABASE_URL: harness.urls.apiRuntime }, 'api_runtime');
    workerConn = createRuntimeDbConnection(
      { WORKER_DATABASE_URL: harness.urls.workerRuntime },
      'worker_runtime',
    );
    await seedSyntheticAccounts(apiConn.db);

    const auditRepo = new PgAuditTrailRepository(apiConn.db);
    const tempServer = await startAzyncApiServer({ db: apiConn.db, auditRepo, logger });
    baseUrl = tempServer.baseUrl;
    await tempServer.close();

    const auth = createAzyncAuth({
      db: apiConn.db,
      secret: testSigningKey,
      baseURL: baseUrl,
      mailer,
      logger,
      requireEmailVerification: true,
    });

    const server = await startAzyncApiServer({
      auth,
      db: apiConn.db,
      auditRepo,
      logger,
      telemetry,
      metricsRegistry,
      port: new URL(baseUrl).port ? Number(new URL(baseUrl).port) : 0,
    });
    baseUrl = server.baseUrl;
    closeServer = server.close;

    operatorBearer = await signUpVerifyAndSignIn(
      operatorEmail,
      'Operator S16',
      'acct_alpha',
      'operator',
    );
    userBearer = await signUpVerifyAndSignIn(regularUserEmail, 'User S16', 'acct_beta', 'user');
  }, 120_000);

  afterAll(async () => {
    await telemetry.shutdown();
    await closeServer();
    await apiConn?.close();
    await workerConn?.close();
    await harness?.stop();
  });

  it('keeps /health/ready at 200 ready with telemetrySink=degraded when telemetry sink fails', async () => {
    const liveRes = await fetch(`${baseUrl}/health/live`);
    expect(liveRes.status).toBe(200);
    const liveJson = (await liveRes.json()) as { status: string };
    expect(liveJson.status).toBe('ok');

    sinkFailing = true;
    logger.info('s00-16.sink_outage_probe');
    await telemetry.withTraceSpan('s00-16.span_outage_probe', async () => 'ok');
    await telemetry.forceFlush();

    const readyRes = await fetch(`${baseUrl}/health/ready`);
    expect(readyRes.status).toBe(200);
    const readyJson = (await readyRes.json()) as {
      status: string;
      checks: { database: string; telemetrySink: string };
    };
    expect(readyJson.status).toBe('ready');
    expect(readyJson.checks.database).toBe('up');
    expect(readyJson.checks.telemetrySink).toBe('degraded');
    sinkFailing = false;
  });

  it('collects worker queue lag, stale leases, and dead-letter alerts and exposes masked operator diagnostics', async () => {
    const oldTime = new Date(Date.now() - 300_000);
    const jobRunId = `job_s16_${randomUUID()}`;
    const notifId = `ntf_s16_${randomUUID()}`;
    const delivId = `dlv_s16_${randomUUID()}`;

    await withAccountRls(workerConn.db, 'acct_alpha', async (tx) => {
      await tx.insert(jobRuns).values({
        id: jobRunId,
        accountId: 'acct_alpha',
        runType: 'matching',
        status: 'running',
        version: 1,
        idempotencyKey: `idem_${jobRunId}`,
        leaseOwner: 'worker-1',
        leaseToken: 'tok-1',
        leaseExpiresAt: oldTime,
        heartbeatAt: oldTime,
        attemptCount: 1,
        maxAttempts: 3,
        approvalVersion: 0,
        approvalState: 'none',
        consentVersion: 1,
        payloadAllowlist: { secretProbe: 'should_not_appear_in_ops' },
        createdAt: oldTime,
        updatedAt: oldTime,
      });

      await tx.insert(notifications).values({
        id: notifId,
        accountId: 'acct_alpha',
        jobRunId,
        dedupKey: `dedup_${notifId}`,
        eventType: 'task_failed',
        targetRoute: '/today',
        revision: 1,
        accountEpoch: 1,
        createdAt: oldTime,
      });

      await tx.insert(notificationDeliveries).values({
        id: delivId,
        accountId: 'acct_alpha',
        notificationId: notifId,
        dedupKey: `dedup_${delivId}`,
        status: 'dead_letter',
        attemptCount: 5,
        maxAttempts: 5,
        lastErrorCode: 'PROVIDER_UNAVAILABLE',
        createdAt: oldTime,
        updatedAt: oldTime,
      });
    });

    const probe = new WorkerObservabilityProbe(workerConn.db, metricsRegistry);
    const snapshot = await probe.collectSnapshot({ accountId: 'acct_alpha' });
    expect(snapshot.metrics.staleLeases).toBeGreaterThanOrEqual(1);
    expect(snapshot.metrics.outboxDeadLetters).toBeGreaterThanOrEqual(1);
    expect(snapshot.alerts.some((a) => a.name === 'job_stale_leases' && a.triggered)).toBe(true);
    expect(snapshot.alerts.some((a) => a.name === 'outbox_dead_letters' && a.triggered)).toBe(true);

    // Regular user must be rejected with 403
    const userMetricsRes = await fetch(`${baseUrl}/metrics`, {
      headers: { authorization: `Bearer ${userBearer}` },
    });
    expect(userMetricsRes.status).toBe(403);

    const userOpsRes = await fetch(`${baseUrl}/ops/diagnostics`, {
      headers: { authorization: `Bearer ${userBearer}` },
    });
    expect(userOpsRes.status).toBe(403);

    // Operator gets /metrics and masked /ops/diagnostics + mandatory audit event
    const opMetricsRes = await fetch(`${baseUrl}/metrics`, {
      headers: { authorization: `Bearer ${operatorBearer}` },
    });
    expect(opMetricsRes.status).toBe(200);
    const metricsText = await opMetricsRes.text();
    expect(metricsText).toContain('azync_alerts_active');
    expect(metricsText).toContain('azync_outbox_dead_letters_total');
    expect(metricsText).not.toContain('acct_alpha');

    const opOpsRes = await fetch(`${baseUrl}/ops/diagnostics?accountId=acct_alpha&limit=10`, {
      headers: { authorization: `Bearer ${operatorBearer}`, 'x-request-id': 'req_ops_s16_1' },
    });
    expect(opOpsRes.status).toBe(200);
    const opOpsJson = (await opOpsRes.json()) as {
      status: string;
      targetAccountIdMasked: string;
      auditEvents: Array<{ action: string; accountIdMasked: string }>;
      jobRuns: Array<{ id: string; accountIdMasked: string }>;
      notificationDeliveries: Array<{ id: string; accountIdMasked: string }>;
    };
    expect(opOpsJson.status).toBe('ok');
    expect(opOpsJson.targetAccountIdMasked).toContain('***');
    expect(opOpsJson.jobRuns.some((r) => r.id === jobRunId)).toBe(true);
    expect(opOpsJson.notificationDeliveries.some((d) => d.id === delivId)).toBe(true);
    expect(JSON.stringify(opOpsJson)).not.toContain('should_not_appear_in_ops');
    expect(JSON.stringify(opOpsJson)).not.toContain('acct_alpha');
    assertNoSecretCanaries(opOpsJson, 'ops.diagnostics.integration');
  });
});
