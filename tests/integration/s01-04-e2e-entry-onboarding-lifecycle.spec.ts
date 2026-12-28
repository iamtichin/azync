import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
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
import type { MeProfileResponse, OnboardingStateView } from '@azync/contracts';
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

interface SafeErrorBody {
  errorCode: string;
  message?: string;
}

describe('S01-04 E2E Entry, Onboarding & Account Lifecycle (PostgreSQL 18.7)', () => {
  let harness: IsolatedPostgresHarness;
  let conn: DbConnection;
  let baseUrl = '';
  let closeServer: () => Promise<void> = async () => undefined;
  let storageRoot = '';
  const mailer = new FakeAuthMailer();
  const logger = createSafeLogger({
    service: 'api-s01-04-e2e-test',
    sink: { write: () => undefined },
  });

  const testSigningKey = ['azync', 's01-04', 'synthetic', 'signing', 'key', '2026'].join('-');
  const alphaEmail = 'alpha.synthetic@example.invalid';
  const alphaPass1 = 'SyntheticAlphaPass!2026';
  const alphaPass2 = 'SyntheticAlphaPassNew!2026';
  const betaEmail = 'beta.synthetic@example.invalid';
  const betaPass = 'SyntheticBetaPass!2026';

  let alphaBearer = '';

  async function patchOnboarding(
    bearer: string,
    payload: Record<string, unknown>,
  ): Promise<Response> {
    return fetch(`${baseUrl}/onboarding`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${bearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  }

  async function signIn(email: string, password: string): Promise<Response> {
    return fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  }

  beforeAll(async () => {
    harness = await startIsolatedPostgres();
    conn = createRuntimeDbConnection({ API_DATABASE_URL: harness.urls.apiRuntime }, 'api_runtime');
    await seedSyntheticAccounts(conn.db);
    storageRoot = mkdtempSync(path.join(tmpdir(), 'azync-s0104-storage-'));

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

  it('E2E-01: enforces sign-up -> unverified block -> single-use verification -> GET /me -> anti-enumeration recovery & session revocation', async () => {
    // 1. Sign up Alpha
    const signUpRes = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: alphaEmail,
        password: alphaPass1,
        name: 'Alpha Synthetic',
      }),
    });
    expect(signUpRes.status).toBe(200);

    // 2. Unverified sign-in is blocked (403)
    const unverifiedSignIn = await signIn(alphaEmail, alphaPass1);
    expect(unverifiedSignIn.status).toBe(403);

    // 3. Inspect FakeAuthMailer outbox and reject invalid verification token
    const verifMail = mailer.getLatest('verification', alphaEmail);
    expect(verifMail).toBeDefined();

    const invalidVerifyRes = await fetch(
      `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent('invalid-synthetic-token-000')}`,
    );
    expect(invalidVerifyRes.ok).toBe(false);

    // 4. Single-use verification succeeds once and fails on reuse
    const verifyRes = await fetch(
      `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(verifMail!.token)}`,
    );
    expect(verifyRes.status).toBe(200);

    const reuseVerifyRes = await fetch(
      `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(verifMail!.token)}`,
    );
    expect(reuseVerifyRes.status).toBe(400);

    // 5. Sign in returns bearer token and GET /me returns hydrated initial onboarding profile
    const signInRes = await signIn(alphaEmail, alphaPass1);
    expect(signInRes.status).toBe(200);
    const signInBody = (await signInRes.json()) as { token?: string };
    expect(typeof signInBody.token).toBe('string');
    const initialBearer = signInBody.token!;

    const meRes = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${initialBearer}` },
    });
    expect(meRes.status).toBe(200);
    const me = (await meRes.json()) as MeProfileResponse;
    expect(me.accountId).toBe('acct_alpha');
    expect(me.emailVerified).toBe(true);
    expect(me.onboarding.currentStep).toBe('E03');
    expect(me.onboarding.version).toBe(0);
    expect(me.onboarding.isCompleted).toBe(false);

    // 6. Anti-enumeration password reset request returns identical generic 200 response
    const unknownResetRes = await fetch(`${baseUrl}/api/auth/request-password-reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nonexistent.nobody@example.invalid',
        redirectTo: `${baseUrl}/reset`,
      }),
    });
    const knownResetRes = await fetch(`${baseUrl}/api/auth/request-password-reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: alphaEmail,
        redirectTo: `${baseUrl}/reset`,
      }),
    });
    expect(unknownResetRes.status).toBe(200);
    expect(knownResetRes.status).toBe(200);
    const unknownResetBody = (await unknownResetRes.json()) as Record<string, unknown>;
    const knownResetBody = (await knownResetRes.json()) as Record<string, unknown>;
    expect(unknownResetBody).toEqual(knownResetBody);

    // 7. Completing password reset revokes prior active session and switches credentials
    const resetMail = mailer.getLatest('reset_password', alphaEmail);
    expect(resetMail).toBeDefined();

    const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPassword: alphaPass2, token: resetMail!.token }),
    });
    expect(resetRes.status).toBe(200);

    const oldSessionMeRes = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${initialBearer}` },
    });
    expect([401, 403]).toContain(oldSessionMeRes.status);

    const oldPassSignIn = await signIn(alphaEmail, alphaPass1);
    expect(oldPassSignIn.ok).toBe(false);

    const newPassSignIn = await signIn(alphaEmail, alphaPass2);
    expect(newPassSignIn.status).toBe(200);
    alphaBearer = ((await newPassSignIn.json()) as { token: string }).token;
    expect(alphaBearer.length).toBeGreaterThan(0);
  }, 60_000);

  it('E2E-02 / LV-01: completes 6-step progressive onboarding with skip, stale conflict, checkpoint resume, and 0 auto-AI runs', async () => {
    // 1. E03 -> skip E03B -> E03C
    const step1 = await patchOnboarding(alphaBearer, {
      nextStep: 'E03C',
      markSkippedStep: 'E03B',
      expectedVersion: 0,
    });
    expect(step1.status).toBe(200);
    const v1 = (await step1.json()) as OnboardingStateView;
    expect(v1.currentStep).toBe('E03C');
    expect(v1.skippedSteps).toEqual(['E03B']);
    expect(v1.version).toBe(1);

    // 2. E03C careerContext -> E03D
    const careerContext = {
      skills: ['TypeScript', 'NestJS', 'PostgreSQL'],
      summaryNote: 'Synthetic candidate context for E2E-02',
    };
    const step2 = await patchOnboarding(alphaBearer, {
      nextStep: 'E03D',
      careerContext,
      expectedVersion: 1,
    });
    expect(step2.status).toBe(200);
    const v2 = (await step2.json()) as OnboardingStateView;
    expect(v2.currentStep).toBe('E03D');
    expect(v2.careerContext).toEqual(careerContext);
    expect(v2.version).toBe(2);

    // 3. E03D careerGoal -> A04
    const careerGoal = {
      targetRole: 'Backend Engineer',
      level: 'junior',
      location: 'Ho Chi Minh City',
    };
    const step3 = await patchOnboarding(alphaBearer, {
      nextStep: 'A04',
      careerGoal,
      expectedVersion: 2,
    });
    expect(step3.status).toBe(200);
    const v3 = (await step3.json()) as OnboardingStateView;
    expect(v3.currentStep).toBe('A04');
    expect(v3.careerGoal).toEqual(careerGoal);
    expect(v3.version).toBe(3);

    // 4. A04 agentDraft (preferredDailyTime: '08:30') -> E03E
    const agentDraft = {
      targetRole: 'Backend Engineer',
      location: 'Ho Chi Minh City',
      level: 'junior',
      preferredDailyTime: '08:30',
      scheduleConsentDraft: true,
    };
    const step4 = await patchOnboarding(alphaBearer, {
      nextStep: 'E03E',
      agentDraft,
      expectedVersion: 3,
    });
    expect(step4.status).toBe(200);
    const v4 = (await step4.json()) as OnboardingStateView;
    expect(v4.currentStep).toBe('E03E');
    expect(v4.agentDraft).toEqual(agentDraft);
    expect(v4.version).toBe(4);

    // 5. Stale expectedVersion returns 409 VERSION_CONFLICT
    const staleRes = await patchOnboarding(alphaBearer, {
      nextStep: 'E03F',
      expectedVersion: 2,
    });
    expect(staleRes.status).toBe(409);
    const staleBody = (await staleRes.json()) as SafeErrorBody;
    expect(staleBody.errorCode).toBe('VERSION_CONFLICT');

    // 6. Fresh sign-in / GET /me resumes cleanly at E03E with persisted checkpoint state
    const freshSignInRes = await signIn(alphaEmail, alphaPass2);
    expect(freshSignInRes.status).toBe(200);
    const freshBearer = ((await freshSignInRes.json()) as { token: string }).token;

    const resumedMeRes = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${freshBearer}` },
    });
    expect(resumedMeRes.status).toBe(200);
    const resumedMe = (await resumedMeRes.json()) as MeProfileResponse;
    expect(resumedMe.onboarding.currentStep).toBe('E03E');
    expect(resumedMe.onboarding.version).toBe(4);
    expect(resumedMe.onboarding.skippedSteps).toEqual(['E03B']);
    expect(resumedMe.onboarding.careerContext).toEqual(careerContext);
    expect(resumedMe.onboarding.agentDraft).toEqual(agentDraft);

    // 7. Complete E03E (notificationChoice) -> E03F -> COMPLETED
    const step5 = await patchOnboarding(freshBearer, {
      nextStep: 'E03F',
      notificationChoice: 'granted',
      expectedVersion: 4,
    });
    expect(step5.status).toBe(200);
    const v5 = (await step5.json()) as OnboardingStateView;
    expect(v5.currentStep).toBe('E03F');
    expect(v5.notificationChoice).toBe('granted');
    expect(v5.version).toBe(5);

    const step6 = await patchOnboarding(freshBearer, {
      nextStep: 'COMPLETED',
      expectedVersion: 5,
    });
    expect(step6.status).toBe(200);
    const v6 = (await step6.json()) as OnboardingStateView;
    expect(v6.currentStep).toBe('COMPLETED');
    expect(v6.isCompleted).toBe(true);
    expect(v6.version).toBe(6);

    alphaBearer = freshBearer;

    // 8. Assert zero automatic AI or discovery runs during onboarding (LV-01)
    const zeroAiCounts = await withAccountRls(conn.db, 'acct_alpha', async (tx) => {
      const jobs = await tx.select().from(jobRuns).where(eq(jobRuns.accountId, 'acct_alpha'));
      const disc = await tx
        .select()
        .from(discoveryRuns)
        .where(eq(discoveryRuns.accountId, 'acct_alpha'));
      const usage = await tx
        .select()
        .from(usageEvents)
        .where(eq(usageEvents.accountId, 'acct_alpha'));
      return {
        jobRuns: jobs.length,
        discoveryRuns: disc.length,
        usageEvents: usage.length,
      };
    });
    expect(zeroAiCounts).toEqual({
      jobRuns: 0,
      discoveryRuns: 0,
      usageEvents: 0,
    });
  }, 60_000);

  it('E2E-10 / LV-21: enforces cross-account FORCE RLS isolation, Sign Out schedule preservation, and Account Deletion hard purge', async () => {
    // 1. Register & verify Beta for cross-account isolation checks
    const betaSignUp = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: betaEmail,
        password: betaPass,
        name: 'Beta Synthetic',
      }),
    });
    expect(betaSignUp.status).toBe(200);
    const betaVerif = mailer.getLatest('verification', betaEmail);
    expect(betaVerif).toBeDefined();
    const betaVerifyRes = await fetch(
      `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(betaVerif!.token)}`,
    );
    expect(betaVerifyRes.status).toBe(200);

    const betaSignInRes = await signIn(betaEmail, betaPass);
    expect(betaSignInRes.status).toBe(200);
    const betaBearer = ((await betaSignInRes.json()) as { token: string }).token;

    // 2. Seed active schedule_definitions row + register active device_bindings row for Alpha
    const now = new Date();
    const alphaDeviceId = 'dev_s0104_alpha_1';
    await withAccountRls(conn.db, 'acct_alpha', async (tx) => {
      await tx.insert(scheduleDefinitions).values({
        id: 'sched_s0104_alpha_1',
        accountId: 'acct_alpha',
        name: 'Morning Agent E2E',
        timezoneIana: 'Asia/Ho_Chi_Minh',
        localHour: 8,
        localMinute: 30,
        status: 'active',
        nextRunAt: now,
        createdAt: now,
        updatedAt: now,
      });
    });

    const registerBindingRes = await fetch(`${baseUrl}/notifications/bindings`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        deviceId: alphaDeviceId,
        installationId: 'inst_s0104_alpha_1',
        pushToken: 'synth_push_token_s0104_alpha_1',
        platform: 'android_synthetic',
        osPermissionGranted: true,
        pushConsentEnabled: true,
      }),
    });
    expect(registerBindingRes.status).toBe(200);

    // 3. Cross-account isolation: Beta cannot read or revoke Alpha's device binding or RLS rows
    const betaGetAlphaBinding = await fetch(`${baseUrl}/notifications/bindings/${alphaDeviceId}`, {
      headers: { Authorization: `Bearer ${betaBearer}` },
    });
    expect([403, 404]).toContain(betaGetAlphaBinding.status);

    const betaRevokeAlphaBinding = await fetch(
      `${baseUrl}/notifications/bindings/${alphaDeviceId}/revoke`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${betaBearer}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason: 'user_logout' }),
      },
    );
    expect([403, 404]).toContain(betaRevokeAlphaBinding.status);

    const betaRlsVisibility = await withAccountRls(conn.db, 'acct_beta', async (tx) => {
      const scheds = await tx.select().from(scheduleDefinitions);
      const bindings = await tx.select().from(deviceBindings);
      const onboardingRows = await tx.select().from(accountOnboardingStates);
      return {
        schedCount: scheds.length,
        bindingCount: bindings.length,
        onboardingCount: onboardingRows.length,
      };
    });
    expect(betaRlsVisibility).toEqual({
      schedCount: 0,
      bindingCount: 0,
      onboardingCount: 0,
    });

    // 4. Sign Out revokes session & device binding while preserving active schedule_definitions
    const revokeRes = await fetch(`${baseUrl}/notifications/bindings/${alphaDeviceId}/revoke`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reason: 'user_logout' }),
    });
    expect(revokeRes.status).toBe(200);

    const signOutRes = await fetch(`${baseUrl}/api/auth/sign-out`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${alphaBearer}` },
    });
    expect(signOutRes.status).toBe(200);

    const afterSignOutMe = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${alphaBearer}` },
    });
    expect([401, 403]).toContain(afterSignOutMe.status);

    const afterSignOutDb = await withAccountRls(conn.db, 'acct_alpha', async (tx) => {
      const scheds = await tx
        .select()
        .from(scheduleDefinitions)
        .where(eq(scheduleDefinitions.accountId, 'acct_alpha'));
      const bindings = await tx
        .select()
        .from(deviceBindings)
        .where(eq(deviceBindings.accountId, 'acct_alpha'));
      return {
        schedStatus: scheds[0]?.status,
        bindingStatus: bindings[0]?.status,
      };
    });
    expect(afterSignOutDb).toEqual({
      schedStatus: 'active',
      bindingStatus: 'revoked',
    });

    // Re-sign-in succeeds after Sign Out
    const reSignInRes = await signIn(alphaEmail, alphaPass2);
    expect(reSignInRes.status).toBe(200);
    const alphaBearer2 = ((await reSignInRes.json()) as { token: string }).token;

    // 5. Account Deletion (POST /me/delete) hard-purges private rows, writes deletion_ledger, and blocks re-sign-in
    const deleteRes = await fetch(`${baseUrl}/me/delete`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${alphaBearer2}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reason: 'user_requested' }),
    });
    expect(deleteRes.status).toBe(200);

    const afterDeleteMe = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${alphaBearer2}` },
    });
    expect([401, 403]).toContain(afterDeleteMe.status);

    const afterDeleteSignIn = await signIn(alphaEmail, alphaPass2);
    expect(afterDeleteSignIn.ok).toBe(false);

    const afterDeleteDb = await withAccountRls(conn.db, 'acct_alpha', async (tx) => {
      const onboardingRows = await tx
        .select()
        .from(accountOnboardingStates)
        .where(eq(accountOnboardingStates.accountId, 'acct_alpha'));
      const bindings = await tx
        .select()
        .from(deviceBindings)
        .where(eq(deviceBindings.accountId, 'acct_alpha'));
      const scheds = await tx
        .select()
        .from(scheduleDefinitions)
        .where(eq(scheduleDefinitions.accountId, 'acct_alpha'));
      const ledger = await tx
        .select()
        .from(deletionLedger)
        .where(eq(deletionLedger.accountId, 'acct_alpha'));
      return {
        onboardingCount: onboardingRows.length,
        bindingCount: bindings.length,
        schedStatus: scheds[0]?.status,
        ledgerCount: ledger.length,
      };
    });
    expect(afterDeleteDb).toEqual({
      onboardingCount: 0,
      bindingCount: 0,
      schedStatus: 'revoked',
      ledgerCount: 1,
    });

    // Verify Alpha's auth sessions were purged while Beta's session remains isolated
    const alphaSessions = await conn.db
      .select({ id: authSessions.id })
      .from(authSessions)
      .where(eq(authSessions.token, alphaBearer2));
    expect(alphaSessions.length).toBe(0);

    const betaMeRes = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${betaBearer}` },
    });
    expect(betaMeRes.status).toBe(200);
    const betaMe = (await betaMeRes.json()) as MeProfileResponse;
    expect(betaMe.accountId).toBe('acct_beta');
  }, 60_000);
});
