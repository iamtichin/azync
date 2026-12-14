import { randomUUID } from 'node:crypto';
import { sql } from 'drizzle-orm';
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

    // Regular user must be rejected with 403 and persist mandatory ops.access_denied audit event
    const userMetricsRes = await fetch(`${baseUrl}/metrics`, {
      headers: { authorization: `Bearer ${userBearer}` },
    });
    expect(userMetricsRes.status).toBe(403);

    const userOpsRes = await fetch(`${baseUrl}/ops/diagnostics`, {
      headers: {
        authorization: `Bearer ${userBearer}`,
        'x-request-id': 'req_denied_s16_1',
      },
    });
    expect(userOpsRes.status).toBe(403);

    // Operator gets /metrics (including /health/* counters from shared registry) and masked /ops/diagnostics
    const opMetricsRes = await fetch(`${baseUrl}/metrics`, {
      headers: { authorization: `Bearer ${operatorBearer}` },
    });
    expect(opMetricsRes.status).toBe(200);
    const metricsText = await opMetricsRes.text();
    expect(metricsText).toContain('azync_alerts_active');
    expect(metricsText).toContain('alert_name="job_stale_leases",service="worker",severity="critical"} 1');
    expect(metricsText).toContain('azync_outbox_dead_letters{');
    expect(metricsText).toContain('route_group="health_live"');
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
    expect(opOpsJson.auditEvents.some((e) => e.action === 'ops.diagnostics_queried')).toBe(true);
    expect(JSON.stringify(opOpsJson)).not.toContain('should_not_appear_in_ops');
    expect(JSON.stringify(opOpsJson)).not.toContain('acct_alpha');
    assertNoSecretCanaries(opOpsJson, 'ops.diagnostics.integration');

    // Verify alert recovery overwrites the exact same {alert_name, service, severity} series from 1 -> 0
    await withAccountRls(workerConn.db, 'acct_alpha', async (tx) => {
      await tx.delete(notificationDeliveries);
      await tx.delete(notifications);
      await tx.delete(jobRuns);
    });
    probe.recordHeartbeat();
    const recoveredSnapshot = await probe.collectSnapshot({ accountId: 'acct_alpha' });
    expect(recoveredSnapshot.alerts.every((a) => !a.triggered)).toBe(true);

    const recoveredMetricsRes = await fetch(`${baseUrl}/metrics`, {
      headers: { authorization: `Bearer ${operatorBearer}` },
    });
    expect(recoveredMetricsRes.status).toBe(200);
    const recoveredMetricsText = await recoveredMetricsRes.text();
    expect(recoveredMetricsText).toContain(
      'alert_name="job_stale_leases",service="worker",severity="critical"} 0',
    );
    expect(recoveredMetricsText).not.toContain(
      'alert_name="job_stale_leases",service="worker",severity="critical"} 1',
    );

    // Operator query for deleted/unknown accountId succeeds (200) without FK crash and writes audit event
    const missingAcctOpsRes = await fetch(
      `${baseUrl}/ops/diagnostics?accountId=acct_deleted_or_unknown&limit=5`,
      {
        headers: {
          authorization: `Bearer ${operatorBearer}`,
          'x-request-id': 'req_ops_missing_acct',
        },
      },
    );
    expect(missingAcctOpsRes.status).toBe(200);
    const missingAcctJson = (await missingAcctOpsRes.json()) as {
      status: string;
      targetAccountIdMasked: string;
    };
    expect(missingAcctJson.status).toBe('ok');
    expect(missingAcctJson.targetAccountIdMasked).toContain('***');

    // Verify ops.access_denied audit event was recorded for acct_beta (userBearer)
    const betaOpsRes = await fetch(`${baseUrl}/ops/diagnostics?accountId=acct_beta&limit=10`, {
      headers: {
        authorization: `Bearer ${operatorBearer}`,
        'x-request-id': 'req_ops_beta_audit',
      },
    });
    expect(betaOpsRes.status).toBe(200);
    const betaOpsJson = (await betaOpsRes.json()) as {
      auditEvents: Array<{ action: string; outcome: string }>;
    };
    expect(
      betaOpsJson.auditEvents.some(
        (e) => e.action === 'ops.access_denied' && e.outcome === 'denied',
      ),
    ).toBe(true);
  });

  it('aggregates global observability summary across tenants under FORCE RLS without leaking tenant IDs or allowing direct table spoofing', async () => {
    const oldTime = new Date(Date.now() - 300_000);
    const alphaJobId = `job_s16_alpha_${randomUUID()}`;
    const alphaNotifId = `ntf_s16_alpha_${randomUUID()}`;
    const alphaDelivId = `dlv_s16_alpha_${randomUUID()}`;
    const betaJobId = `job_s16_beta_${randomUUID()}`;
    const betaNotifId = `ntf_s16_beta_${randomUUID()}`;
    const betaDelivId = `dlv_s16_beta_${randomUUID()}`;

    try {
      await withAccountRls(workerConn.db, 'acct_alpha', async (tx) => {
        await tx.insert(jobRuns).values({
          id: alphaJobId,
          accountId: 'acct_alpha',
          runType: 'matching',
          status: 'queued',
          version: 1,
          idempotencyKey: `idem_${alphaJobId}`,
          attemptCount: 0,
          maxAttempts: 3,
          approvalVersion: 0,
          approvalState: 'none',
          consentVersion: 1,
          payloadAllowlist: { secretProbe: 'alpha_should_not_leak' },
          createdAt: oldTime,
          updatedAt: oldTime,
        });
        await tx.insert(notifications).values({
          id: alphaNotifId,
          accountId: 'acct_alpha',
          jobRunId: alphaJobId,
          dedupKey: `dedup_${alphaNotifId}`,
          eventType: 'task_queued',
          targetRoute: '/today',
          revision: 1,
          accountEpoch: 1,
          createdAt: oldTime,
        });
        await tx.insert(notificationDeliveries).values({
          id: alphaDelivId,
          accountId: 'acct_alpha',
          notificationId: alphaNotifId,
          dedupKey: `dedup_${alphaDelivId}`,
          status: 'pending',
          attemptCount: 0,
          maxAttempts: 5,
          createdAt: oldTime,
          updatedAt: oldTime,
        });
      });

      await withAccountRls(workerConn.db, 'acct_beta', async (tx) => {
        await tx.insert(jobRuns).values({
          id: betaJobId,
          accountId: 'acct_beta',
          runType: 'matching',
          status: 'running',
          version: 1,
          idempotencyKey: `idem_${betaJobId}`,
          leaseOwner: 'worker-2',
          leaseToken: 'tok-2',
          leaseExpiresAt: oldTime,
          heartbeatAt: oldTime,
          attemptCount: 1,
          maxAttempts: 3,
          approvalVersion: 0,
          approvalState: 'none',
          consentVersion: 1,
          payloadAllowlist: { secretProbe: 'beta_should_not_leak' },
          createdAt: oldTime,
          updatedAt: oldTime,
        });
        await tx.insert(notifications).values({
          id: betaNotifId,
          accountId: 'acct_beta',
          jobRunId: betaJobId,
          dedupKey: `dedup_${betaNotifId}`,
          eventType: 'task_failed',
          targetRoute: '/today',
          revision: 1,
          accountEpoch: 1,
          createdAt: oldTime,
        });
        await tx.insert(notificationDeliveries).values({
          id: betaDelivId,
          accountId: 'acct_beta',
          notificationId: betaNotifId,
          dedupKey: `dedup_${betaDelivId}`,
          status: 'dead_letter',
          attemptCount: 5,
          maxAttempts: 5,
          lastErrorCode: 'PROVIDER_UNAVAILABLE',
          createdAt: oldTime,
          updatedAt: oldTime,
        });
      });

      // (a) Unscoped probe.collectSnapshot() & GET /ops/diagnostics sum across tenants without leaking IDs/payloads
      const probe = new WorkerObservabilityProbe(workerConn.db, metricsRegistry);
      const globalSnapshot = await probe.collectSnapshot();
      expect(globalSnapshot.metrics.queuedJobs).toBe(1);
      expect(globalSnapshot.metrics.runningJobs).toBe(1);
      expect(globalSnapshot.metrics.staleLeases).toBe(1);
      expect(globalSnapshot.metrics.outboxPending).toBe(1);
      expect(globalSnapshot.metrics.outboxDeadLetters).toBe(1);
      expect(globalSnapshot.metrics.oldestQueueLagSec).toBeGreaterThanOrEqual(200);
      expect(globalSnapshot.metrics.oldestOutboxLagSec).toBeGreaterThanOrEqual(200);
      expect(globalSnapshot.alerts.some((a) => a.name === 'job_stale_leases' && a.triggered)).toBe(true);
      expect(globalSnapshot.alerts.some((a) => a.name === 'outbox_dead_letters' && a.triggered)).toBe(true);

      const globalOpsRes = await fetch(`${baseUrl}/ops/diagnostics`, {
        headers: {
          authorization: `Bearer ${operatorBearer}`,
          'x-request-id': 'req_ops_global_s16',
        },
      });
      expect(globalOpsRes.status).toBe(200);
      const globalOpsJson = (await globalOpsRes.json()) as {
        status: string;
        targetAccountIdMasked: string | null;
        alerts: Array<{ name: string; triggered: boolean }>;
        jobRuns: unknown[];
        notificationDeliveries: unknown[];
      };
      expect(globalOpsJson.status).toBe('ok');
      expect(globalOpsJson.targetAccountIdMasked).toBeNull();
      expect(globalOpsJson.alerts.some((a) => a.name === 'job_stale_leases' && a.triggered)).toBe(true);
      expect(globalOpsJson.alerts.some((a) => a.name === 'outbox_dead_letters' && a.triggered)).toBe(true);
      expect(globalOpsJson.jobRuns).toEqual([]);
      expect(globalOpsJson.notificationDeliveries).toEqual([]);

      const serialized = JSON.stringify(globalOpsJson);
      expect(serialized).not.toContain('acct_alpha');
      expect(serialized).not.toContain('acct_beta');
      expect(serialized).not.toContain(alphaJobId);
      expect(serialized).not.toContain(betaJobId);
      expect(serialized).not.toContain(alphaDelivId);
      expect(serialized).not.toContain(betaDelivId);
      expect(serialized).not.toContain('alpha_should_not_leak');
      expect(serialized).not.toContain('beta_should_not_leak');
      assertNoSecretCanaries(globalOpsJson, 'ops.diagnostics.global.integration');

      // (b) Spoof guard: FORCE RLS still returns 0 rows if api_runtime queries job_runs/notification_deliveries
      // directly even after SET LOCAL app.ops_aggregate_scope = 'summary_only'
      const spoofedRows = await apiConn.db.transaction(async (tx) => {
        await tx.execute(sql`SELECT set_config('app.ops_aggregate_scope', 'summary_only', true)`);
        const jobs = await tx.select({ id: jobRuns.id }).from(jobRuns);
        const deliveries = await tx
          .select({ id: notificationDeliveries.id })
          .from(notificationDeliveries);
        return { jobs, deliveries };
      });
      expect(spoofedRows.jobs).toEqual([]);
      expect(spoofedRows.deliveries).toEqual([]);
    } finally {
      for (const acct of ['acct_alpha', 'acct_beta'] as const) {
        await withAccountRls(workerConn.db, acct, async (tx) => {
          await tx.delete(notificationDeliveries);
          await tx.delete(notifications);
          await tx.delete(jobRuns);
        });
      }
    }
  });
});
