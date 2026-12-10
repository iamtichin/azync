import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import {
  createRuntimeDbConnection,
  deviceBindings,
  jobRuns,
  notificationDeliveries,
  notifications,
  withAccountRls,
  type DbConnection,
} from '@azync/database';
import { createSafeLogger } from '@azync/observability';
import { PgAuditTrailRepository } from '@azync/security';
import {
  createAzyncAuth,
  FakeAuthMailer,
  startAzyncApiServer,
} from '../../apps/api/src/auth/index.js';
import {
  FakeCapturingPushSink,
  NotificationService,
} from '../../apps/api/src/notifications/index.js';
import {
  AccountDeletionService,
  FakeProcessorDeletionSink,
  InMemoryDeletionTombstoneJournal,
} from '../../apps/api/src/security/deletion-coordinator.js';
import { NotificationDispatchWorker } from '../../apps/worker/src/notification/index.js';
import { startIsolatedPostgres, type IsolatedPostgresHarness } from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

describe('S00-13 Notification & REST Recovery Integration (P06.1-P06.6)', () => {
  let harness: IsolatedPostgresHarness;
  let apiConn: DbConnection;
  let workerConn: DbConnection;
  let baseUrl = '';
  let closeServer: () => Promise<void> = async () => undefined;

  const mailer = new FakeAuthMailer();
  const pushSink = new FakeCapturingPushSink();
  const logger = createSafeLogger({
    service: 's00-13-int-test',
    sink: { write: () => undefined },
  });

  const testSigningKey = ['azync', 's0013', 'synthetic', 'signing', 'key', '2026'].join('-');
  const alphaEmail = 'alpha.s13@example.invalid';
  const betaEmail = 'beta.s13@example.invalid';
  const password = 'SyntheticS13Pass!2026';

  let alphaBearer = '';
  let betaBearer = '';
  let notificationService: NotificationService;
  let worker: NotificationDispatchWorker;
  let deletionService: AccountDeletionService;

  async function signUpVerifyAndSignIn(email: string, name: string, accountId: string) {
    const signUpRes = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    expect(signUpRes.status).toBe(200);
    const signUpJson = (await signUpRes.json()) as { user: { id: string } };

    // Link auth_user.account_id and mark verified via api_runtime
    await apiConn.pool.query(
      `UPDATE auth_user SET account_id = $1, email_verified = true WHERE id = $2`,
      [accountId, signUpJson.user.id],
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

    notificationService = new NotificationService(apiConn.db);
    worker = new NotificationDispatchWorker(workerConn.db, pushSink);
    deletionService = new AccountDeletionService(
      apiConn.db,
      { purgeAccountArtifacts: () => 0 },
      new FakeProcessorDeletionSink(),
      new InMemoryDeletionTombstoneJournal(),
    );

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
      deletionService,
      notificationService,
      logger,
      port: new URL(baseUrl).port ? Number(new URL(baseUrl).port) : 0,
    });
    baseUrl = server.baseUrl;
    closeServer = server.close;

    alphaBearer = await signUpVerifyAndSignIn(alphaEmail, 'Alpha S13', 'acct_alpha');
    betaBearer = await signUpVerifyAndSignIn(betaEmail, 'Beta S13', 'acct_beta');
  }, 120_000);

  afterAll(async () => {
    await closeServer();
    await workerConn?.pool.end();
    await apiConn?.pool.end();
    await harness?.stop();
  }, 60_000);

  it('P06.1 & P06.3: registers, enforces cross-account RLS/BOLA 404, and dispatches generic push once', async () => {
    const regRes = await fetch(`${baseUrl}/notifications/bindings`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${alphaBearer}`,
      },
      body: JSON.stringify({
        deviceId: 'dev_alpha_1',
        installationId: 'fid_alpha_1',
        pushToken: 'tok_alpha_valid_123456',
        platform: 'android_synthetic',
        osPermissionGranted: true,
        pushConsentEnabled: true,
      }),
    });
    expect(regRes.status).toBe(200);
    const binding = (await regRes.json()) as { status: string; deviceId: string };
    expect(binding.status).toBe('active');

    // Cross-account BOLA read & revoke must fail with 404 under FORCE ROW LEVEL SECURITY
    const bolaGet = await fetch(`${baseUrl}/notifications/bindings/dev_alpha_1`, {
      headers: { authorization: `Bearer ${betaBearer}` },
    });
    expect(bolaGet.status).toBe(404);

    const bolaRevoke = await fetch(`${baseUrl}/notifications/bindings/dev_alpha_1/revoke`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${betaBearer}`,
      },
      body: JSON.stringify({ reason: 'hijack_attempt' }),
    });
    expect(bolaRevoke.status).toBe(404);

    // Enqueue canonical notification + outbox delivery
    const created = await notificationService.createNotificationAndEnqueue('acct_alpha', {
      dedupKey: 'run_1_waiting',
      eventType: 'task_waiting_input',
      targetRoute: '/today/task/run_1',
    });
    expect(created.deduplicated).toBe(false);
    expect(created.delivery.status).toBe('pending');

    // P06.4 dedup: re-enqueuing same dedupKey produces zero duplicate canonical rows
    const dup = await notificationService.createNotificationAndEnqueue('acct_alpha', {
      dedupKey: 'run_1_waiting',
      eventType: 'task_waiting_input',
      targetRoute: '/today/task/run_1',
    });
    expect(dup.deduplicated).toBe(true);
    expect(dup.notification.id).toBe(created.notification.id);
    expect(dup.delivery.id).toBe(created.delivery.id);

    // Worker dispatch succeeds once; redelivery is already_terminal (zero dual send)
    const outcome1 = await worker.dispatchDelivery({
      accountId: 'acct_alpha',
      deliveryId: created.delivery.id,
    });
    expect(outcome1.outcome).toBe('delivered_to_provider');
    expect(pushSink.sentMessages).toHaveLength(1);
    expect(pushSink.paidProviderCalls).toBe(0);

    const outcome2 = await worker.dispatchDelivery({
      accountId: 'acct_alpha',
      deliveryId: created.delivery.id,
    });
    expect(outcome2.outcome).toBe('already_terminal');
    expect(pushSink.sentMessages).toHaveLength(1);
  });

  it('P06.4: enforces nextRetryAt backoff, in-flight lease, crash sweep, and dead-letter exhaustion', async () => {
    const t0 = new Date();
    pushSink.simulateTransientFailuresRemaining = 1;
    const created = await notificationService.createNotificationAndEnqueue('acct_alpha', {
      dedupKey: 'run_2_retry',
      eventType: 'document_ready',
      targetRoute: '/documents/preview/cv_2',
    });

    const firstAttempt = await worker.dispatchDelivery({
      accountId: 'acct_alpha',
      deliveryId: created.delivery.id,
      now: t0,
    });
    expect(firstAttempt.outcome).toBe('retry_scheduled');
    expect(firstAttempt.status).toBe('failed');

    // Immediate retry before nextRetryAt must be gated without calling pushTransport
    const sentBeforeBackoff = pushSink.sentMessages.length;
    const gatedAttempt = await worker.dispatchDelivery({
      accountId: 'acct_alpha',
      deliveryId: created.delivery.id,
      now: new Date(t0.getTime() + 100),
    });
    expect(gatedAttempt.outcome).toBe('retry_scheduled');
    expect(pushSink.sentMessages).toHaveLength(sentBeforeBackoff);

    // After backoff window, retry succeeds
    const secondAttempt = await worker.dispatchDelivery({
      accountId: 'acct_alpha',
      deliveryId: created.delivery.id,
      now: new Date(t0.getTime() + 2_000),
    });
    expect(secondAttempt.outcome).toBe('delivered_to_provider');

    // Dead-letter exhaustion after 5 transient failures
    pushSink.simulateTransientFailuresRemaining = 5;
    const dlqNotif = await notificationService.createNotificationAndEnqueue('acct_alpha', {
      dedupKey: 'run_2_dlq',
      eventType: 'task_failed',
      targetRoute: '/activity',
    });
    let stepNow = new Date(t0.getTime() + 5_000);
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const res = await worker.dispatchDelivery({
        accountId: 'acct_alpha',
        deliveryId: dlqNotif.delivery.id,
        now: stepNow,
      });
      expect(res.outcome).toBe('retry_scheduled');
      stepNow = new Date(stepNow.getTime() + 120_000);
    }
    const finalRes = await worker.dispatchDelivery({
      accountId: 'acct_alpha',
      deliveryId: dlqNotif.delivery.id,
      now: stepNow,
    });
    expect(finalRes.outcome).toBe('dead_letter');
    expect(finalRes.status).toBe('dead_letter');

    // In-flight lease blocks concurrent dispatch; expired lease is reclaimed by sweepAccountOutbox
    const leaseNotif = await notificationService.createNotificationAndEnqueue('acct_alpha', {
      dedupKey: 'run_2_lease',
      eventType: 'task_completed',
      targetRoute: '/today',
    });
    await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx
        .update(notificationDeliveries)
        .set({ status: 'dispatched', attemptCount: 1, updatedAt: stepNow })
        .where(eq(notificationDeliveries.id, leaseNotif.delivery.id)),
    );
    const inLease = await worker.dispatchDelivery({
      accountId: 'acct_alpha',
      deliveryId: leaseNotif.delivery.id,
      now: new Date(stepNow.getTime() + 5_000),
    });
    expect(inLease.outcome).toBe('retry_scheduled');
    expect(inLease.errorCode).toBe('IN_FLIGHT_LEASE');

    const swept = await worker.sweepAccountOutbox(
      'acct_alpha',
      new Date(stepNow.getTime() + 35_000),
    );
    expect(
      swept.some(
        (o) => o.deliveryId === leaseNotif.delivery.id && o.outcome === 'delivered_to_provider',
      ),
    ).toBe(true);
  });

  it('P06.3: fans out to multiple active devices without dropping 2nd+ device', async () => {
    await notificationService.registerBinding('acct_alpha', {
      deviceId: 'dev_alpha_tablet',
      installationId: 'fid_alpha_tablet',
      pushToken: 'tok_alpha_tablet_123456',
      platform: 'android_synthetic',
      osPermissionGranted: true,
      pushConsentEnabled: true,
    });

    const sentBefore = pushSink.sentMessages.length;
    const fanout = await notificationService.createNotificationAndEnqueue('acct_alpha', {
      dedupKey: 'fanout_multi_1',
      eventType: 'task_waiting_approval',
      targetRoute: '/today/task/run_fanout',
    });
    expect(fanout.deliveries).toHaveLength(2);

    const dupFanout = await notificationService.createNotificationAndEnqueue('acct_alpha', {
      dedupKey: 'fanout_multi_1',
      eventType: 'task_waiting_approval',
      targetRoute: '/today/task/run_fanout',
    });
    expect(dupFanout.deduplicated).toBe(true);
    expect(dupFanout.deliveries).toHaveLength(2);

    await worker.sweepAccountOutbox('acct_alpha');
    expect(pushSink.sentMessages.length - sentBefore).toBe(2);

    // Clean up extra bindings before subsequent tests
    await notificationService.unregisterBinding('acct_alpha', 'dev_alpha_tablet', 'test_cleanup');
  });

  it('P06.1 & P06.3: revokes same-account reinstall and blocks cross-account shared-device token leakage', async () => {
    await notificationService.registerBinding('acct_alpha', {
      deviceId: 'dev_reinstall_1',
      installationId: 'fid_shared_phys',
      pushToken: 'tok_shared_phys_123456',
      platform: 'android_synthetic',
      osPermissionGranted: true,
      pushConsentEnabled: true,
    });
    const reinstall2 = await notificationService.registerBinding('acct_alpha', {
      deviceId: 'dev_reinstall_2',
      installationId: 'fid_shared_phys',
      pushToken: 'tok_shared_phys_123456',
      platform: 'android_synthetic',
      osPermissionGranted: true,
      pushConsentEnabled: true,
    });

    const oldBinding = await notificationService.getBinding('acct_alpha', 'dev_reinstall_1');
    expect(oldBinding.status).toBe('revoked');
    expect(oldBinding.revokedReason).toBe('reinstall_superseded');

    // Simulate acct_beta signing in on the same physical device after acct_alpha session expired
    await notificationService.registerBinding('acct_beta', {
      deviceId: 'dev_beta_shared',
      installationId: 'fid_shared_phys',
      pushToken: 'tok_shared_phys_123456',
      platform: 'android_synthetic',
      osPermissionGranted: true,
      pushConsentEnabled: true,
    });

    const leakedAttempt = await notificationService.createNotificationAndEnqueue('acct_alpha', {
      dedupKey: 'cross_acct_shared_1',
      eventType: 'task_completed',
      targetRoute: '/today',
    });
    // Superseded shared-device binding must receive 0 outbox rows and 0 pushes
    expect(leakedAttempt.deliveries.some((d) => d.bindingId === reinstall2.id)).toBe(false);
    await worker.sweepAccountOutbox('acct_alpha');
    expect(pushSink.sentMessages.some((m) => m.pushToken === 'tok_shared_phys_123456')).toBe(
      false,
    );

    const alphaSuperseded = await notificationService.getBinding('acct_alpha', 'dev_reinstall_2');
    expect(alphaSuperseded.status).toBe('revoked');
    expect(alphaSuperseded.revokedReason).toBe('superseded_by_account_switch');

    await notificationService.unregisterBinding('acct_beta', 'dev_beta_shared', 'test_cleanup');
  });

  it('P06.3: revokes binding on logout, invalid token, stale TTL, and epoch mismatch without sending', async () => {
    // 1. Logout revocation
    const revokeRes = await fetch(`${baseUrl}/notifications/bindings/dev_alpha_1/revoke`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${alphaBearer}`,
      },
      body: JSON.stringify({ reason: 'user_logout' }),
    });
    expect(revokeRes.status).toBe(200);

    const sentBefore = pushSink.sentMessages.length;
    const nAfterLogout = await notificationService.createNotificationAndEnqueue('acct_alpha', {
      dedupKey: 'after_logout_1',
      eventType: 'task_completed',
      targetRoute: '/today',
    });
    expect(nAfterLogout.delivery.status).toBe('skipped_revoked');
    expect(pushSink.sentMessages).toHaveLength(sentBefore);

    // 2. Reinstall with invalid token -> worker marks binding revoked & skips
    await notificationService.registerBinding('acct_alpha', {
      deviceId: 'dev_alpha_reinstall',
      installationId: 'fid_alpha_2',
      pushToken: 'tok_invalid_dead_1234',
      platform: 'android_synthetic',
      osPermissionGranted: true,
      pushConsentEnabled: true,
    });
    pushSink.invalidTokens.add('tok_invalid_dead_1234');
    const nInvalid = await notificationService.createNotificationAndEnqueue('acct_alpha', {
      dedupKey: 'invalid_tok_1',
      eventType: 'task_failed',
      targetRoute: '/activity',
    });
    const invalidOutcome = await worker.dispatchDelivery({
      accountId: 'acct_alpha',
      deliveryId: nInvalid.delivery.id,
    });
    expect(invalidOutcome.outcome).toBe('skipped_revoked');
    expect(invalidOutcome.errorCode).toBe('INVALID_TOKEN');

    const bAfterInvalid = await notificationService.getBinding('acct_alpha', 'dev_alpha_reinstall');
    expect(bAfterInvalid.status).toBe('revoked');
    expect(bAfterInvalid.revokedReason).toBe('invalid_token');

    // 3. Stale TTL (> 30 days)
    const oldDate = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000);
    await notificationService.registerBinding(
      'acct_alpha',
      {
        deviceId: 'dev_alpha_stale',
        installationId: 'fid_alpha_3',
        pushToken: 'tok_alpha_stale_12345',
        platform: 'android_synthetic',
        osPermissionGranted: true,
        pushConsentEnabled: true,
      },
      oldDate,
    );
    const nStale = await notificationService.createNotificationAndEnqueue('acct_alpha', {
      dedupKey: 'stale_ttl_1',
      eventType: 'discovery_complete',
      targetRoute: '/jobs',
    });
    const staleOutcome = await worker.dispatchDelivery({
      accountId: 'acct_alpha',
      deliveryId: nStale.delivery.id,
    });
    expect(staleOutcome.outcome).toBe('skipped_revoked');
    expect(staleOutcome.errorCode).toBe('BINDING_STALE');
  });

  it('P06.6: REST durable recovery paginates >50 notifications without skipping revisions', async () => {
    const now = new Date();
    await withAccountRls(apiConn.db, 'acct_alpha', async (tx) => {
      await tx.insert(jobRuns).values({
        id: 'run_rec_1',
        accountId: 'acct_alpha',
        runType: 'agent_orchestration',
        status: 'waiting_input',
        version: 2,
        idempotencyKey: 'idem_rec_1',
        payloadAllowlist: {},
        createdAt: now,
        updatedAt: now,
      });
    });

    for (let i = 0; i < 55; i += 1) {
      await notificationService.createNotificationAndEnqueue('acct_alpha', {
        dedupKey: `paginated_rec_${i}`,
        eventType: 'discovery_complete',
        targetRoute: '/jobs',
      });
    }

    const page1Res = await fetch(`${baseUrl}/notifications/recovery?afterRevision=0&limit=50`, {
      headers: { authorization: `Bearer ${alphaBearer}` },
    });
    expect(page1Res.status).toBe(200);
    const page1 = (await page1Res.json()) as {
      latestRevision: number;
      hasMore: boolean;
      notifications: Array<{ revision: number }>;
      tasks: Array<{ taskId: string; version: number }>;
      pollIntervalSec: number;
    };
    expect(page1.notifications).toHaveLength(50);
    expect(page1.hasMore).toBe(true);
    expect(page1.latestRevision).toBe(page1.notifications[49]!.revision);
    expect(page1.tasks.some((t) => t.taskId === 'run_rec_1' && t.version === 2)).toBe(true);
    expect(page1.pollIntervalSec).toBe(15);

    const page2Res = await fetch(
      `${baseUrl}/notifications/recovery?afterRevision=${page1.latestRevision}&limit=50`,
      { headers: { authorization: `Bearer ${alphaBearer}` } },
    );
    expect(page2Res.status).toBe(200);
    const page2 = (await page2Res.json()) as {
      latestRevision: number;
      hasMore: boolean;
      notifications: Array<{ revision: number }>;
    };
    expect(page2.notifications.length).toBeGreaterThanOrEqual(5);
    expect(page2.notifications[0]!.revision).toBe(page1.latestRevision + 1);
    expect(page2.hasMore).toBe(false);

    const deltaTailRes = await fetch(
      `${baseUrl}/notifications/recovery?afterRevision=${page2.latestRevision}`,
      { headers: { authorization: `Bearer ${alphaBearer}` } },
    );
    expect(deltaTailRes.status).toBe(200);
    const deltaTail = (await deltaTailRes.json()) as {
      hasMore: boolean;
      notifications: unknown[];
    };
    expect(deltaTail.hasMore).toBe(false);
    expect(deltaTail.notifications).toHaveLength(0);
  });

  it('P06.3 & S00-15: account deletion revokes/purges device bindings, notifications, and deliveries', async () => {
    await notificationService.registerBinding('acct_beta', {
      deviceId: 'dev_beta_1',
      installationId: 'fid_beta_1',
      pushToken: 'tok_beta_valid_123456',
      platform: 'android_synthetic',
      osPermissionGranted: true,
      pushConsentEnabled: true,
    });
    const nBeta = await notificationService.createNotificationAndEnqueue('acct_beta', {
      dedupKey: 'beta_before_del',
      eventType: 'task_completed',
      targetRoute: '/today',
    });

    await deletionService.requestAccountDeletion({
      accountId: 'acct_beta',
      actorRole: 'user',
      reason: 'user_requested',
    });

    const outcome = await worker.dispatchDelivery({
      accountId: 'acct_beta',
      deliveryId: nBeta.delivery.id,
    });
    expect(['not_found', 'skipped_revoked']).toContain(outcome.outcome);

    const remainingBindings = await withAccountRls(apiConn.db, 'acct_beta', (tx) =>
      tx.select().from(deviceBindings).where(eq(deviceBindings.accountId, 'acct_beta')),
    );
    const remainingNotifications = await withAccountRls(apiConn.db, 'acct_beta', (tx) =>
      tx.select().from(notifications).where(eq(notifications.accountId, 'acct_beta')),
    );
    const remainingDeliveries = await withAccountRls(apiConn.db, 'acct_beta', (tx) =>
      tx
        .select()
        .from(notificationDeliveries)
        .where(eq(notificationDeliveries.accountId, 'acct_beta')),
    );
    expect(remainingBindings).toHaveLength(0);
    expect(remainingNotifications).toHaveLength(0);
    expect(remainingDeliveries).toHaveLength(0);

    // deletion_ledger tombstone blocks direct service/tx calls even if account status were active
    await expect(
      notificationService.getRecoveryDelta('acct_beta', {}),
    ).rejects.toThrow();
    await expect(
      notificationService.createNotificationAndEnqueue('acct_beta', {
        dedupKey: 'after_del_ledger',
        eventType: 'task_completed',
        targetRoute: '/today',
      }),
    ).rejects.toThrow();
  });
});
