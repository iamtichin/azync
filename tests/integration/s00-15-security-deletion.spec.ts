import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  accountEncryptedPayloads,
  accounts,
  agentFormCheckpoints,
  agentToolExecutions,
  auditEvents,
  authSessions,
  createPoolFromUrl,
  createRuntimeDbConnection,
  jobCheckpoints,
  jobRuns,
  RLS_ENABLED_TABLES,
  scheduleDefinitions,
  syntheticItems,
  withAccountRls,
  type DbConnection,
} from '@azync/database';
import * as schema from '@azync/database';
import { LocalPrivateArtifactStorage } from '@azync/cv-renderer';
import {
  acquireLease,
  assertExecutionAuthorized,
  createRuntimePgBoss,
  DEFAULT_JOB_QUEUE,
  enqueueJobRun,
  evaluateDueSchedules,
  initializePgbossAsMigrator,
  reclaimExpiredLeases,
  type PgBoss,
} from '@azync/jobs';
import {
  AeadKeyring,
  assertNoSecretCanaries,
  PgAuditTrailRepository,
  verifySyntheticBackupRecovery,
} from '@azync/security';
import {
  createAzyncAuth,
  FakeAuthMailer,
  startAzyncApiServer,
} from '../../apps/api/src/auth/index.js';
import {
  AccountDeletionService,
  assertAccountActiveAndNotDeleted,
  FakeProcessorDeletionSink,
} from '../../apps/api/src/security/index.js';
import { ControlledClock } from '../support/clock.js';
import { startIsolatedPostgres, type IsolatedPostgresHarness } from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

describe('S00-15 Data security, selective RLS, AEAD recovery, and account deletion integration (P08.4, P08.5, P08.12, P08.10)', () => {
  let harness: IsolatedPostgresHarness;
  let apiConn: DbConnection;
  let workerConn: DbConnection;
  let workerBoss: PgBoss;
  let storageRoot: string;
  const clock = new ControlledClock('2026-12-07T00:00:00.000Z');

  beforeAll(async () => {
    harness = await startIsolatedPostgres();
    await initializePgbossAsMigrator(harness.urls.migrator, {
      queues: [{ name: DEFAULT_JOB_QUEUE }],
    });
    apiConn = createRuntimeDbConnection(
      { NODE_ENV: 'test', API_DATABASE_URL: harness.urls.apiRuntime },
      'api_runtime',
    );
    workerConn = createRuntimeDbConnection(
      { NODE_ENV: 'test', WORKER_DATABASE_URL: harness.urls.workerRuntime },
      'worker_runtime',
    );
    workerBoss = createRuntimePgBoss(harness.urls.workerRuntime);
    await workerBoss.start();
    await seedSyntheticAccounts(apiConn.db, clock);
    storageRoot = mkdtempSync(path.join(tmpdir(), 'azync-s0015-storage-'));
  }, 120_000);

  afterAll(async () => {
    await workerBoss?.stop();
    await apiConn?.close();
    await workerConn?.close();
    await harness?.stop();
    if (storageRoot) {
      rmSync(storageRoot, { recursive: true, force: true });
    }
  }, 60_000);

  it('enforces selective RLS with FORCE ROW LEVEL SECURITY, pool reuse, and ROLLBACK isolation under non-owner runtime roles (P08.4)', async () => {
    // Verify pg_class has relrowsecurity = true AND relforcerowsecurity = true for all 18 tables
    const rlsMeta = await apiConn.pool.query<{
      relname: string;
      relrowsecurity: boolean;
      relforcerowsecurity: boolean;
    }>(
      `SELECT relname, relrowsecurity, relforcerowsecurity
       FROM pg_class
       WHERE relnamespace = 'public'::regnamespace
         AND relname = ANY($1::text[])
       ORDER BY relname`,
      [RLS_ENABLED_TABLES],
    );
    expect(rlsMeta.rows).toHaveLength(RLS_ENABLED_TABLES.length);
    for (const row of rlsMeta.rows) {
      expect(row.relrowsecurity).toBe(true);
      expect(row.relforcerowsecurity).toBe(true);
    }

    // Use a single-connection pool (max: 1) to prove pool reuse + ROLLBACK cannot leak app.account_id
    const singlePool = createPoolFromUrl(harness.urls.apiRuntime, 1);
    const singleDb = drizzle(singlePool, { schema });
    try {
      // 1. Missing app.account_id fails closed: 0 rows returned and INSERT rejected
      const withoutContext = await singleDb.select().from(syntheticItems);
      expect(withoutContext).toHaveLength(0);

      await expect(
        singleDb.insert(syntheticItems).values({
          id: 'item_no_rls_ctx',
          accountId: 'acct_alpha',
          sequence: 999,
          label: 'Should fail RLS',
          fixtureVersion: '1.0.0',
          createdAt: clock.now(),
        }),
      ).rejects.toThrow();

      // 2. Rolled-back transaction that set app.account_id = 'acct_alpha' must NOT leak to next pooled checkout
      await expect(
        withAccountRls(singleDb, 'acct_alpha', async (tx) => {
          const alphaRows = await tx.select().from(syntheticItems);
          expect(alphaRows.length).toBeGreaterThanOrEqual(1);
          throw new Error('force rollback');
        }),
      ).rejects.toThrow('force rollback');

      const afterRollbackNoCtx = await singleDb.select().from(syntheticItems);
      expect(afterRollbackNoCtx).toHaveLength(0);

      // 3. Cross-tenant isolation on the same pooled connection
      const alphaOnly = await withAccountRls(singleDb, 'acct_alpha', (tx) =>
        tx.select().from(syntheticItems),
      );
      expect(alphaOnly.every((r) => r.accountId === 'acct_alpha')).toBe(true);

      const betaOnly = await withAccountRls(singleDb, 'acct_beta', (tx) =>
        tx.select().from(syntheticItems),
      );
      expect(betaOnly.every((r) => r.accountId === 'acct_beta')).toBe(true);

      // Cross-tenant write inside acct_alpha context for acct_beta must fail RLS WITH CHECK
      await expect(
        withAccountRls(singleDb, 'acct_alpha', (tx) =>
          tx.insert(syntheticItems).values({
            id: 'item_cross_tenant_write',
            accountId: 'acct_beta',
            sequence: 888,
            label: 'Cross-tenant write',
            fixtureVersion: '1.0.0',
            createdAt: clock.now(),
          }),
        ),
      ).rejects.toThrow();

      // Worker runtime is also subject to RLS
      const workerWithoutCtx = await workerConn.db.select().from(syntheticItems);
      expect(workerWithoutCtx).toHaveLength(0);

      // 4. IR-S15-01: System/unauthenticated mandatory audit (accountId: null) succeeds under api_runtime,
      // while tenant SELECT remains strictly isolated (0 rows without context or across tenants)
      const sysAuditRepo = new PgAuditTrailRepository(singleDb);
      const { auditEvent: sysAudit } = await sysAuditRepo.executeWithMandatoryAudit(
        {
          accountId: null,
          actorRole: 'system',
          action: 'system.rls_null_account_check',
          targetType: 'system',
          targetId: 'sys_check_1',
          outcome: 'succeeded',
          maskedPayload: { check: 'ok' },
          now: clock.now(),
        },
        async () => 'ok',
      );
      expect(sysAudit.accountId).toBeNull();

      const auditNoCtx = await singleDb.select().from(auditEvents);
      expect(auditNoCtx).toHaveLength(0);

      const auditAlphaOnly = await withAccountRls(singleDb, 'acct_alpha', (tx) =>
        tx.select().from(auditEvents),
      );
      expect(auditAlphaOnly.every((r) => r.accountId === 'acct_alpha')).toBe(true);
      expect(auditAlphaOnly.some((r) => r.id === sysAudit.id)).toBe(false);
    } finally {
      await singlePool.end();
    }
  });

  it('persists AEAD-encrypted payloads under RLS, rotates keys, and verifies synthetic backup recovery (P08.5)', async () => {
    const keyV1 = randomBytes(32).toString('hex');
    const keyV2 = randomBytes(32).toString('hex');
    const keyringV1 = new AeadKeyring({ activeKeyVersion: 'v1', keys: { v1: keyV1 } });
    const keyringV2 = new AeadKeyring({
      activeKeyVersion: 'v2',
      keys: { v1: keyV1, v2: keyV2 },
    });

    const contactPlaintext = JSON.stringify({
      email: 'alpha-private@example.invalid',
      phone: '+84-900-111-222',
    });
    const envV1 = keyringV1.encryptField({
      accountId: 'acct_alpha',
      fieldName: 'profile.contact',
      plaintext: contactPlaintext,
    });

    await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx.insert(accountEncryptedPayloads).values({
        id: `enc_${randomUUID()}`,
        accountId: 'acct_alpha',
        fieldName: 'profile.contact',
        keyVersion: envV1.keyVersion,
        envelope: envV1 as unknown as Record<string, unknown>,
        createdAt: clock.now(),
        updatedAt: clock.now(),
      }),
    );

    // Cross-account read returns 0 rows
    const crossRead = await withAccountRls(apiConn.db, 'acct_beta', (tx) =>
      tx.select().from(accountEncryptedPayloads),
    );
    expect(crossRead).toHaveLength(0);

    // Synthetic backup recovery + rotation to v2
    const [stored] = await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx.select().from(accountEncryptedPayloads),
    );
    expect(stored).toBeDefined();

    const recoveryReport = verifySyntheticBackupRecovery(keyringV2, [
      {
        recordId: stored!.id,
        accountId: 'acct_alpha',
        fieldName: 'profile.contact',
        envelope: stored!.envelope,
        expectedPlaintextSha256: createHash('sha256').update(contactPlaintext, 'utf8').digest('hex'),
      },
    ]);
    expect(recoveryReport).toEqual({
      total: 1,
      verified: 1,
      rotated: 1,
      failed: 0,
      failures: [],
    });

    const rotated = keyringV2.reencryptField({
      accountId: 'acct_alpha',
      fieldName: 'profile.contact',
      envelope: stored!.envelope,
    });
    await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx
        .update(accountEncryptedPayloads)
        .set({
          keyVersion: rotated.envelope.keyVersion,
          envelope: rotated.envelope as unknown as Record<string, unknown>,
          updatedAt: clock.now(),
        })
        .where(eq(accountEncryptedPayloads.id, stored!.id)),
    );

    const [afterRotate] = await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx.select().from(accountEncryptedPayloads),
    );
    expect(afterRotate?.keyVersion).toBe('v2');
    expect(
      keyringV2.decryptField({
        accountId: 'acct_alpha',
        fieldName: 'profile.contact',
        envelope: afterRotate!.envelope,
      }),
    ).toBe(contactPlaintext);
  });

  it('fences sessions/jobs/schedules, purges DB & artifacts, reconciles partial failures, and blocks restored deleted accounts via deletion_ledger (P08.12, P08.10)', async () => {
    const mailer = new FakeAuthMailer();
    const storage = new LocalPrivateArtifactStorage(storageRoot);
    const processorSink = new FakeProcessorDeletionSink();
    const deletionService = new AccountDeletionService(apiConn.db, storage, processorSink);
    const auditRepo = new PgAuditTrailRepository(apiConn.db);

    const tempServer = await startAzyncApiServer({ db: apiConn.db, auditRepo, deletionService });
    const baseUrl = tempServer.baseUrl;
    await tempServer.close();

    const port = Number(new URL(baseUrl).port);
    const auth = createAzyncAuth({
      db: apiConn.db,
      secret: 'synthetic-s0015-auth-secret-32chars-min',
      baseURL: baseUrl,
      mailer,
      rateLimit: { enabled: false },
    });

    const serverHandle = await startAzyncApiServer({
      auth,
      db: apiConn.db,
      auditRepo,
      deletionService,
      port,
    });

    try {
      const email = 'delete-test@example.invalid';
      const password = 'SyntheticDeletePass!2026';

      // Sign up, verify email, sign in
      const signUpRes = await fetch(`${serverHandle.baseUrl}/api/auth/sign-up/email`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Delete Target', email, password }),
      });
      expect(signUpRes.status).toBe(200);

      const verif = mailer.getLatest('verification', email);
      expect(verif).toBeDefined();
      const verifyRes = await fetch(
        `${serverHandle.baseUrl}/api/auth/verify-email?token=${encodeURIComponent(verif!.token)}`,
      );
      expect(verifyRes.status).toBe(200);

      const signInRes = await fetch(`${serverHandle.baseUrl}/api/auth/sign-in/email`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      expect(signInRes.status).toBe(200);
      const signInJson = (await signInRes.json()) as { token: string };
      const token = signInJson.token;
      expect(token).toBeTruthy();

      const meBefore = await fetch(`${serverHandle.baseUrl}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      expect(meBefore.status).toBe(200);
      const meBeforeJson = (await meBefore.json()) as { accountId: string; userId: string };
      const targetAccountId = meBeforeJson.accountId;

      // Seed private DB rows (job_run, schedule, artifact) for targetAccountId
      const artifactReceipt = storage.writeArtifactAtomically(
        targetAccountId,
        'rev_del_1',
        Buffer.from('%PDF-1.4 synthetic', 'utf8'),
      );
      expect(artifactReceipt.byteSize).toBeGreaterThan(0);

      await withAccountRls(apiConn.db, targetAccountId, async (tx) => {
        await tx.insert(jobRuns).values({
          id: 'run_del_1',
          accountId: targetAccountId,
          runType: 'cv_render_pdf',
          status: 'queued',
          version: 1,
          idempotencyKey: 'idem-del-1',
          payloadAllowlist: { targetId: 'rev_del_1' },
          createdAt: clock.now(),
          updatedAt: clock.now(),
        });
        await tx.insert(jobCheckpoints).values({
          id: 'chk_del_1',
          jobRunId: 'run_del_1',
          accountId: targetAccountId,
          stepKey: 'render_step',
          attempt: 1,
          status: 'completed',
          artifactPath: '/tmp/synthetic/rev_del_1.pdf',
          createdAt: clock.now(),
        });
        await tx.insert(agentFormCheckpoints).values({
          id: 'fchk_del_1',
          jobRunId: 'run_del_1',
          accountId: targetAccountId,
          formId: 'form_del_1',
          schemaVersion: '1.0',
          revision: 1,
          profileVersion: 1,
          status: 'waiting_input',
          formSchema: { formId: 'form_del_1', fields: [] },
          knownFacts: { city: 'Hanoi' },
          answers: { salaryExpectation: 'synthetic' },
          skippedFieldIds: [],
          createdAt: clock.now(),
          updatedAt: clock.now(),
        });
        await tx.insert(agentToolExecutions).values({
          id: 'tex_del_1',
          jobRunId: 'run_del_1',
          accountId: targetAccountId,
          idempotencyKey: 'tex-idem-del-1',
          workflow: 'cv_kit',
          toolName: 'search_jobs',
          payloadHash: 'hash_del_1',
          outcome: 'succeeded',
          maskedArgs: { query: 'synthetic' },
          maskedOutput: { count: 1 },
          createdAt: clock.now(),
        });
        await tx.insert(scheduleDefinitions).values({
          id: 'sched_del_1',
          accountId: targetAccountId,
          name: 'Daily Discovery',
          timezoneIana: 'Asia/Ho_Chi_Minh',
          localHour: 8,
          localMinute: 0,
          status: 'active',
          version: 1,
          nextRunAt: clock.now(),
          createdAt: clock.now(),
          updatedAt: clock.now(),
        });
      });

      // IR-S15-03: Cross-tenant read of newly RLS-protected tables returns 0 rows
      const crossFormChk = await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
        tx.select().from(agentFormCheckpoints).where(eq(agentFormCheckpoints.id, 'fchk_del_1')),
      );
      expect(crossFormChk).toHaveLength(0);
      const crossToolExec = await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
        tx.select().from(agentToolExecutions).where(eq(agentToolExecutions.id, 'tex_del_1')),
      );
      expect(crossToolExec).toHaveLength(0);
      const crossJobChk = await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
        tx.select().from(jobCheckpoints).where(eq(jobCheckpoints.id, 'chk_del_1')),
      );
      expect(crossJobChk).toHaveLength(0);

      // 1. Simulate processor failure -> MUST fail closed with reconcile_required (no false success!)
      processorSink.simulateFailure = true;
      const failedDeleteRes = await fetch(`${serverHandle.baseUrl}/me/delete`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({ reason: 'user_requested_synthetic' }),
      });
      expect(failedDeleteRes.status).toBe(503);

      const ledgerAfterFail = await deletionService.getDeletionStatus(targetAccountId);
      expect(ledgerAfterFail?.status).toBe('reconcile_required');
      expect(ledgerAfterFail?.reconcileErrorCode).toBe('PROVIDER_UNAVAILABLE');

      // Session & private routes MUST ALREADY be blocked immediately
      const meAfterFail = await fetch(`${serverHandle.baseUrl}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      expect(meAfterFail.status).toBe(401);

      const sessionsAfterFail = await apiConn.db
        .select()
        .from(authSessions)
        .where(eq(authSessions.userId, meBeforeJson.userId));
      expect(sessionsAfterFail).toHaveLength(0);

      // Pending job_runs & schedules MUST be fenced/revoked (P08.10)
      const [fencedRun] = await withAccountRls(apiConn.db, targetAccountId, (tx) =>
        tx.select().from(jobRuns).where(eq(jobRuns.id, 'run_del_1')),
      );
      expect(fencedRun?.status).toBe('cancelled');
      expect(fencedRun?.consentRevokedAt).not.toBeNull();

      const [revokedSched] = await withAccountRls(apiConn.db, targetAccountId, (tx) =>
        tx.select().from(scheduleDefinitions).where(eq(scheduleDefinitions.id, 'sched_del_1')),
      );
      expect(revokedSched?.status).toBe('revoked');

      // 2. Clear processor failure and reconcile via service retry
      processorSink.simulateFailure = false;
      const reconciledReceipt = await deletionService.requestAccountDeletion({
        accountId: targetAccountId,
        actorRole: 'system',
        reason: 'reconcile_retry',
      });
      expect(reconciledReceipt.status).toBe('completed');
      expect(reconciledReceipt.paidProviderCalls).toBe(0);
      expect(processorSink.purgedAccounts.some((p) => p.accountId === targetAccountId)).toBe(true);

      // IR-S15-03: Verify agent_form_checkpoints, agent_tool_executions, job_checkpoints were purged
      const remainingFormChks = await withAccountRls(apiConn.db, targetAccountId, (tx) =>
        tx.select().from(agentFormCheckpoints),
      );
      expect(remainingFormChks).toHaveLength(0);
      const remainingToolExecs = await withAccountRls(apiConn.db, targetAccountId, (tx) =>
        tx.select().from(agentToolExecutions),
      );
      expect(remainingToolExecs).toHaveLength(0);
      const remainingJobChks = await withAccountRls(apiConn.db, targetAccountId, (tx) =>
        tx.select().from(jobCheckpoints),
      );
      expect(remainingJobChks).toHaveLength(0);

      // 3. Synthetic DB snapshot restore simulation:
      // Restore accounts.status = 'active' and resurrect a queued job_run as if an older snapshot was restored,
      // while deletion_ledger survives
      await apiConn.db
        .update(accounts)
        .set({ status: 'active' })
        .where(eq(accounts.id, targetAccountId));

      await withAccountRls(apiConn.db, targetAccountId, (tx) =>
        tx.insert(jobRuns).values({
          id: 'run_restored_1',
          accountId: targetAccountId,
          runType: 'cv_render_pdf',
          status: 'queued',
          version: 1,
          idempotencyKey: 'idem-restored-1',
          payloadAllowlist: { targetId: 'rev_del_1' },
          createdAt: clock.now(),
          updatedAt: clock.now(),
        }),
      );

      // Restored deleted account MUST remain blocked by deletion_ledger!
      await expect(assertAccountActiveAndNotDeleted(apiConn.db, targetAccountId)).rejects.toMatchObject(
        { code: 'FORBIDDEN' },
      );

      // IR-S15-02: Worker lease & execution fences MUST reject snapshot-restored deleted account
      await expect(
        acquireLease(workerConn.db, {
          jobRunId: 'run_restored_1',
          accountId: targetAccountId,
          leaseOwner: 'worker-restored',
          leaseDurationMs: 30_000,
          now: clock.now(),
        }),
      ).rejects.toMatchObject({ code: 'FORBIDDEN' });

      await expect(
        assertExecutionAuthorized(workerConn.db, {
          jobRunId: 'run_restored_1',
          accountId: targetAccountId,
        }),
      ).rejects.toMatchObject({ code: 'FORBIDDEN' });

      const reclaimedRestored = await reclaimExpiredLeases(workerConn.db, clock.now());
      expect(reclaimedRestored.some((r) => r.accountId === targetAccountId)).toBe(false);

      // IR-S15-05: evaluateDueSchedules skips snapshot-restored deleted account, and enqueueJobRun fails closed
      await withAccountRls(apiConn.db, targetAccountId, (tx) =>
        tx.insert(scheduleDefinitions).values({
          id: 'sched_restored_1',
          accountId: targetAccountId,
          name: 'Restored Daily Discovery',
          timezoneIana: 'Asia/Ho_Chi_Minh',
          localHour: 8,
          localMinute: 0,
          status: 'active',
          version: 1,
          nextRunAt: clock.now(),
          createdAt: clock.now(),
          updatedAt: clock.now(),
        }),
      );

      const evaluatedRestored = await evaluateDueSchedules(workerConn.db, workerBoss, {
        now: new Date(clock.now().getTime() + 60_000),
      });
      expect(evaluatedRestored.some((r) => r.scheduleId === 'sched_restored_1')).toBe(false);

      await expect(
        enqueueJobRun(apiConn.db, workerBoss, {
          accountId: targetAccountId,
          runType: 'cv_render_pdf',
          idempotencyKey: 'idem-enqueue-restored-1',
          payload: { targetId: 'rev_del_1' },
          now: clock.now(),
        }),
      ).rejects.toMatchObject({ code: 'FORBIDDEN' });

      // IR-S15-04: Sign-in on restored deleted account MUST be rejected with 0 auth_session rows minted
      const signInRestored = await fetch(`${serverHandle.baseUrl}/api/auth/sign-in/email`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      expect(signInRestored.status).not.toBe(200);
      const sessionsAfterRestoredSignIn = await apiConn.db
        .select()
        .from(authSessions)
        .where(eq(authSessions.userId, meBeforeJson.userId));
      expect(sessionsAfterRestoredSignIn).toHaveLength(0);

      // IR-S15-02: Re-running deletion on snapshot-restored deleted account MUST re-purge & reset status = 'deleted'
      const rePurgeReceipt = await deletionService.requestAccountDeletion({
        accountId: targetAccountId,
        actorRole: 'system',
        reason: 'post_restore_repurge',
      });
      expect(rePurgeReceipt.status).toBe('completed');
      const [rePurgedAccount] = await apiConn.db
        .select({ status: accounts.status })
        .from(accounts)
        .where(eq(accounts.id, targetAccountId));
      expect(rePurgedAccount?.status).toBe('deleted');

      // Verify mandatory redacted audit events exist and contain no secret canaries
      const audits = await withAccountRls(apiConn.db, targetAccountId, (tx) =>
        tx.select().from(auditEvents).where(eq(auditEvents.accountId, targetAccountId)),
      );
      expect(audits.length).toBeGreaterThanOrEqual(3);
      expect(() => assertNoSecretCanaries(audits, 'deletion.audits')).not.toThrow();
    } finally {
      await serverHandle.close();
    }
  });
});
