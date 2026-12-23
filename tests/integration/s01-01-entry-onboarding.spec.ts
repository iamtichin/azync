import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import {
  accountOnboardingStates,
  authSessions,
  createRuntimeDbConnection,
  deletionLedger,
  deviceBindings,
  discoveryRuns,
  jobRuns,
  scheduleDefinitions,
  usageEvents,
  withAccountRls,
  type DbConnection,
} from '@azync/database';
import { createSafeLogger } from '@azync/observability';
import { PgAuditTrailRepository } from '@azync/security';
import { LocalPrivateArtifactStorage } from '@azync/cv-renderer';
import {
  createAzyncAuth,
  FakeAuthMailer,
  startAzyncApiServer,
} from '../../apps/api/src/auth/index.js';
import { NotificationService } from '../../apps/api/src/notifications/index.js';
import {
  AccountDeletionService,
  FakeProcessorDeletionSink,
  FileDeletionTombstoneJournal,
} from '../../apps/api/src/security/index.js';
import { startIsolatedPostgres, type IsolatedPostgresHarness } from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

describe('S01-01 Entry, Session & Progressive Onboarding Integration (PostgreSQL 18.7)', () => {
  let harness: IsolatedPostgresHarness;
  let conn: DbConnection;
  let baseUrl = '';
  let closeServer: () => Promise<void> = async () => undefined;
  let storageRoot = '';
  const mailer = new FakeAuthMailer();
  const logger = createSafeLogger({
    service: 'api-s01-01-int-test',
    sink: { write: () => undefined },
  });

  const testSigningKey = ['azync', 's01-01', 'synthetic', 'signing', 'key', '2026'].join('-');
  const alphaEmail = 'alpha.synthetic@example.invalid';
  const alphaPass = 'SyntheticAlphaPass!2026';

  beforeAll(async () => {
    harness = await startIsolatedPostgres();
    conn = createRuntimeDbConnection({ API_DATABASE_URL: harness.urls.apiRuntime }, 'api_runtime');
    await seedSyntheticAccounts(conn.db);
    storageRoot = mkdtempSync(path.join(tmpdir(), 'azync-s0101-storage-'));

    const auditRepo = new PgAuditTrailRepository(conn.db);
    const notificationService = new NotificationService(conn.db);
    const deletionService = new AccountDeletionService(
      conn.db,
      new LocalPrivateArtifactStorage(storageRoot),
      new FakeProcessorDeletionSink(),
      new FileDeletionTombstoneJournal(path.join(storageRoot, 'tombstones.jsonl')),
    );

    const tempServer = await startAzyncApiServer({
      db: conn.db,
      auditRepo,
      deletionService,
      notificationService,
      mailer,
      logger,
    });
    baseUrl = tempServer.baseUrl;
    await tempServer.close();

    const auth = createAzyncAuth({
      db: conn.db,
      secret: testSigningKey,
      baseURL: baseUrl,
      mailer,
      logger,
      requireEmailVerification: true,
    });

    const port = Number(new URL(baseUrl).port);
    const server = await startAzyncApiServer({
      auth,
      db: conn.db,
      auditRepo,
      deletionService,
      notificationService,
      mailer,
      logger,
      port,
    });
    baseUrl = server.baseUrl;
    closeServer = server.close;
  }, 120_000);

  afterAll(async () => {
    await closeServer();
    await conn?.close();
    await harness?.stop();
    if (storageRoot) {
      rmSync(storageRoot, { recursive: true, force: true });
    }
  }, 60_000);

  it('completes sign-up -> unverified block -> verify -> onboarding progression (0 AI runs) -> VERSION_CONFLICT -> Sign Out vs Account Deletion', async () => {
    // 1. Sign up
    const signUpRes = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: alphaEmail,
        password: alphaPass,
        name: 'Alpha Synthetic',
      }),
    });
    expect(signUpRes.status).toBe(200);

    // Unverified sign-in blocked (403) & GET /me unauthenticated (401)
    const unverifiedSignIn = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: alphaEmail, password: alphaPass }),
    });
    expect(unverifiedSignIn.status).toBe(403);

    const unauthMe = await fetch(`${baseUrl}/me`);
    expect(unauthMe.status).toBe(401);

    // 2. Verify email using captured FakeAuthMailer token
    const verifMail = mailer.getLatest('verification', alphaEmail);
    expect(verifMail).toBeDefined();
    const verifyRes = await fetch(
      `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(verifMail!.token)}`,
    );
    expect(verifyRes.status).toBe(200);

    // 3. Sign in
    const signInRes = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: alphaEmail, password: alphaPass }),
    });
    expect(signInRes.status).toBe(200);
    const signInBody = (await signInRes.json()) as { token?: string };
    expect(typeof signInBody.token).toBe('string');
    const bearer = signInBody.token!;

    // 4. Initial GET /me synthesizes default E03 onboarding state
    const initialMeRes = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${bearer}` },
    });
    expect(initialMeRes.status).toBe(200);
    const initialMe = (await initialMeRes.json()) as {
      accountId: string;
      accountEpoch: number;
      onboarding: { currentStep: string; version: number; isCompleted: boolean };
    };
    expect(initialMe.accountId).toBe('acct_alpha');
    expect(initialMe.accountEpoch).toBe(1);
    expect(initialMe.onboarding.currentStep).toBe('E03');
    expect(initialMe.onboarding.version).toBe(0);
    expect(initialMe.onboarding.isCompleted).toBe(false);

    // 5. Progressive onboarding: skip E03B -> save E03C -> save A04 agentDraft -> complete E03F->COMPLETED
    const step1 = await fetch(`${baseUrl}/onboarding`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${bearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nextStep: 'E03C',
        markSkippedStep: 'E03B',
        expectedVersion: 0,
      }),
    });
    expect(step1.status).toBe(200);
    expect((await step1.json()).version).toBe(1);

    const step2 = await fetch(`${baseUrl}/onboarding`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${bearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nextStep: 'E03D',
        careerContext: {
          skills: ['TypeScript', 'NestJS'],
          summaryNote: 'Synthetic candidate note',
        },
        expectedVersion: 1,
      }),
    });
    expect(step2.status).toBe(200);
    expect((await step2.json()).version).toBe(2);

    const step3 = await fetch(`${baseUrl}/onboarding`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${bearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nextStep: 'E03E',
        agentDraft: {
          targetRole: 'Backend Engineer',
          location: 'Ho Chi Minh City',
          level: 'junior',
          preferredDailyTime: '08:30',
          scheduleConsentDraft: true,
        },
        expectedVersion: 2,
      }),
    });
    expect(step3.status).toBe(200);
    expect((await step3.json()).version).toBe(3);

    const step4 = await fetch(`${baseUrl}/onboarding`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${bearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nextStep: 'COMPLETED',
        notificationChoice: 'skipped',
        expectedVersion: 3,
      }),
    });
    expect(step4.status).toBe(200);
    const completedState = (await step4.json()) as {
      currentStep: string;
      isCompleted: boolean;
      version: number;
    };
    expect(completedState.currentStep).toBe('COMPLETED');
    expect(completedState.isCompleted).toBe(true);
    expect(completedState.version).toBe(4);

    // 6. Assert 0 rows in job_runs, discovery_runs, usage_events (LV-01)
    const zeroAiCheck = await withAccountRls(conn.db, 'acct_alpha', async (tx) => {
      const jobs = await tx.select().from(jobRuns).where(eq(jobRuns.accountId, 'acct_alpha'));
      const disc = await tx
        .select()
        .from(discoveryRuns)
        .where(eq(discoveryRuns.accountId, 'acct_alpha'));
      const usage = await tx.select().from(usageEvents).where(eq(usageEvents.accountId, 'acct_alpha'));
      return { jobs: jobs.length, disc: disc.length, usage: usage.length };
    });
    expect(zeroAiCheck).toEqual({ jobs: 0, disc: 0, usage: 0 });

    // 7. Stale expectedVersion fails with VERSION_CONFLICT (409),
    //    completed non-regression fails with VALIDATION_FAILED (400),
    //    and idempotent completed retry preserves version (4).
    const staleRes = await fetch(`${baseUrl}/onboarding`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${bearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nextStep: 'E03B',
        expectedVersion: 0,
      }),
    });
    expect(staleRes.status).toBe(409);
    expect((await staleRes.json()).errorCode).toBe('VERSION_CONFLICT');

    const regressRes = await fetch(`${baseUrl}/onboarding`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${bearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nextStep: 'E03B',
        expectedVersion: 4,
      }),
    });
    expect(regressRes.status).toBe(400);
    expect((await regressRes.json()).errorCode).toBe('VALIDATION_FAILED');

    const idempotentRetry = await fetch(`${baseUrl}/onboarding`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${bearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nextStep: 'COMPLETED',
        notificationChoice: 'skipped',
        expectedVersion: 4,
      }),
    });
    expect(idempotentRetry.status).toBe(200);
    expect((await idempotentRetry.json()).version).toBe(4);

    // 8. Seed a device binding and schedule definition, then Sign Out
    const now = new Date();
    await withAccountRls(conn.db, 'acct_alpha', async (tx) => {
      await tx.insert(deviceBindings).values({
        id: 'bind_s0101_1',
        accountId: 'acct_alpha',
        deviceId: 'dev_s0101_1',
        installationId: 'inst_s0101_1',
        pushToken: 'synth_push_s0101_1',
        platform: 'android_synthetic',
        status: 'active',
        accountEpoch: 1,
        osPermissionGranted: false,
        pushConsentEnabled: true,
        lastSeenAt: now,
        createdAt: now,
        updatedAt: now,
      });
      await tx.insert(scheduleDefinitions).values({
        id: 'sched_s0101_1',
        accountId: 'acct_alpha',
        name: 'Morning Agent',
        timezoneIana: 'Asia/Ho_Chi_Minh',
        localHour: 8,
        localMinute: 30,
        status: 'active',
        nextRunAt: now,
        createdAt: now,
        updatedAt: now,
      });
    });

    const revokeRes = await fetch(`${baseUrl}/notifications/bindings/dev_s0101_1/revoke`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${bearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reason: 'user_logout' }),
    });
    expect(revokeRes.status).toBe(200);

    const signOutRes = await fetch(`${baseUrl}/api/auth/sign-out`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${bearer}` },
    });
    expect(signOutRes.status).toBe(200);

    // Schedule remains active after Sign Out
    const afterLogoutSched = await withAccountRls(conn.db, 'acct_alpha', async (tx) =>
      tx.select().from(scheduleDefinitions).where(eq(scheduleDefinitions.accountId, 'acct_alpha')),
    );
    expect(afterLogoutSched[0]?.status).toBe('active');

    // 9. Re-login and delete account via POST /account/deletion-requests
    const reloginRes = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: alphaEmail, password: alphaPass }),
    });
    expect(reloginRes.status).toBe(200);
    const bearer2 = ((await reloginRes.json()) as { token: string }).token;

    const delRes = await fetch(`${baseUrl}/account/deletion-requests`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${bearer2}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reason: 'user_requested' }),
    });
    expect(delRes.status).toBe(200);

    // Onboarding state purged, schedule revoked, deletion_ledger written, session blocked
    const afterDelete = await withAccountRls(conn.db, 'acct_alpha', async (tx) => {
      const onboardingRows = await tx
        .select()
        .from(accountOnboardingStates)
        .where(eq(accountOnboardingStates.accountId, 'acct_alpha'));
      const scheds = await tx
        .select()
        .from(scheduleDefinitions)
        .where(eq(scheduleDefinitions.accountId, 'acct_alpha'));
      const sessions = await tx.select().from(authSessions);
      const ledger = await tx
        .select()
        .from(deletionLedger)
        .where(eq(deletionLedger.accountId, 'acct_alpha'));
      return {
        onboardingCount: onboardingRows.length,
        schedStatus: scheds[0]?.status,
        sessionCount: sessions.length,
        ledgerCount: ledger.length,
      };
    });
    expect(afterDelete).toEqual({
      onboardingCount: 0,
      schedStatus: 'revoked',
      sessionCount: 0,
      ledgerCount: 1,
    });
  }, 60_000);

  it('serializes concurrent initial PATCH /onboarding (no 500) and enforces LF-01 password-reset anti-enumeration & session revocation', async () => {
    const betaEmail = 'beta.synthetic@example.invalid';
    const betaPass1 = 'SyntheticBetaPass!2026';
    const betaPass2 = 'SyntheticBetaPassNew!2026';

    const signUp = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: betaEmail, password: betaPass1, name: 'Beta Synthetic' }),
    });
    expect(signUp.status).toBe(200);

    const verifMail = mailer.getLatest('verification', betaEmail);
    expect(verifMail).toBeDefined();
    const verifyRes = await fetch(
      `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(verifMail!.token)}`,
    );
    expect(verifyRes.status).toBe(200);

    const signIn = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: betaEmail, password: betaPass1 }),
    });
    expect(signIn.status).toBe(200);
    const betaBearer = ((await signIn.json()) as { token: string }).token;

    // Concurrent initial PATCH /onboarding with expectedVersion: 0 -> one 200 (v1), one 409 VERSION_CONFLICT (never 500)
    const [r1, r2] = await Promise.all([
      fetch(`${baseUrl}/onboarding`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${betaBearer}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ nextStep: 'E03B', expectedVersion: 0 }),
      }),
      fetch(`${baseUrl}/onboarding`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${betaBearer}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ nextStep: 'E03C', markSkippedStep: 'E03B', expectedVersion: 0 }),
      }),
    ]);
    const statuses = [r1.status, r2.status].sort((a, b) => a - b);
    expect(statuses).toEqual([200, 409]);

    // LF-01: Uniform non-enumerating password reset request for unknown and registered emails
    const unknownReset = await fetch(`${baseUrl}/api/auth/request-password-reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'unknown.nobody@example.invalid', redirectTo: `${baseUrl}/reset` }),
    });
    const knownReset = await fetch(`${baseUrl}/api/auth/request-password-reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: betaEmail, redirectTo: `${baseUrl}/reset` }),
    });
    expect(unknownReset.status).toBe(200);
    expect(knownReset.status).toBe(200);

    const resetMail = mailer.getLatest('reset_password', betaEmail);
    expect(resetMail).toBeDefined();
    const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPassword: betaPass2, token: resetMail!.token }),
    });
    expect(resetRes.status).toBe(200);

    // Prior session revoked after password reset
    const meAfterReset = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${betaBearer}` },
    });
    expect(meAfterReset.status).toBe(401);
  }, 60_000);
});
