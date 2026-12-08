import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import {
  accounts,
  auditEvents,
  authSessions,
  authUsers,
  createRuntimeDbConnection,
  withAccountRls,
  type DbConnection,
} from '@azync/database';
import { createSafeLogger } from '@azync/observability';
import { assertNoSecretCanaries, PgAuditTrailRepository } from '@azync/security';
import {
  createAzyncAuth,
  FakeAuthMailer,
  startAzyncApiServer,
} from '../../apps/api/src/auth/index.js';
import { startIsolatedPostgres, type IsolatedPostgresHarness } from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

describe('S00-11 Better Auth + Drizzle + NestJS integration (AUTH, P08.1)', () => {
  let harness: IsolatedPostgresHarness;
  let conn: DbConnection;
  let baseUrl = '';
  let closeServer: () => Promise<void> = async () => undefined;
  const mailer = new FakeAuthMailer();
  const logChunks: string[] = [];
  const logger = createSafeLogger({
    service: 'api-int-test',
    sink: {
      write(chunk: string) {
        logChunks.push(chunk);
      },
    },
  });

  const testSigningKey = ['azync', 'synthetic', 'integration', 'signing', 'key', '2026'].join('-');
  const alphaEmail = 'alpha.synthetic@example.invalid';
  const betaEmail = 'beta.synthetic@example.invalid';
  const alphaPassInitial = 'SyntheticAlphaPass!2026';
  const alphaPassUpdated = 'SyntheticAlphaPassNew!2026';
  const betaPass = 'SyntheticBetaPass!2026';

  let alphaBearer = '';
  let betaBearer = '';

  beforeAll(async () => {
    harness = await startIsolatedPostgres();
    conn = createRuntimeDbConnection({ API_DATABASE_URL: harness.urls.apiRuntime }, 'api_runtime');
    await seedSyntheticAccounts(conn.db);

    const auditRepo = new PgAuditTrailRepository(conn.db);
    // Start server on ephemeral port first so we know exact baseURL for Better Auth
    const tempServer = await startAzyncApiServer({ db: conn.db, auditRepo, logger });
    baseUrl = tempServer.baseUrl;
    await tempServer.close();

    const auth = createAzyncAuth({
      db: conn.db,
      secret: testSigningKey,
      baseURL: baseUrl,
      mailer,
      logger,
      requireEmailVerification: true,
      rateLimit: {
        enabled: true,
        windowSeconds: 60,
        max: 100,
        signInMax: 6,
        resetMax: 5,
      },
    });

    const port = Number(new URL(baseUrl).port);
    const server = await startAzyncApiServer({ auth, db: conn.db, auditRepo, logger, port });
    baseUrl = server.baseUrl;
    closeServer = server.close;
  }, 120000);

  afterAll(async () => {
    await closeServer();
    await conn?.close();
    await harness?.stop();
  });

  it('signs up with mass-assignment protection, captures fake verification mail, and rejects replay/expired verification', async () => {
    // 1. Attempted mass assignment of accountId/role on sign-up is rejected fail-closed (400)
    const massAssignSignUp = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: alphaEmail,
        password: alphaPassInitial,
        name: 'Alpha Synthetic User',
        accountId: 'acct_beta',
        role: 'admin',
      }),
    });
    expect(massAssignSignUp.status).toBe(400);

    // 2. Clean sign-up succeeds and server derives accountId ('acct_alpha'), role ('user'), emailVerified (false)
    const signUpRes = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: alphaEmail,
        password: alphaPassInitial,
        name: 'Alpha Synthetic User',
      }),
    });
    expect(signUpRes.status).toBe(200);

    // Verify DB user has server-derived accountId ('acct_alpha'), role ('user'), and emailVerified (false)
    const [alphaUserRow] = await conn.db
      .select()
      .from(authUsers)
      .where(eq(authUsers.email, alphaEmail));
    expect(alphaUserRow).toBeDefined();
    expect(alphaUserRow?.accountId).toBe('acct_alpha');
    expect(alphaUserRow?.role).toBe('user');
    expect(alphaUserRow?.emailVerified).toBe(false);

    // 2. Unverified user cannot sign in
    const unverifiedSignIn = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: alphaEmail, password: alphaPassInitial }),
    });
    expect(unverifiedSignIn.status).toBe(403);

    // 3. Verification email captured in FakeAuthMailer (never live SMTP)
    const verifMail = mailer.getLatest('verification', alphaEmail);
    expect(verifMail).toBeDefined();
    expect(verifMail?.toMasked).toBe('al***@example.invalid');

    // 4. Verify email via captured token
    const verifyRes = await fetch(
      `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(verifMail!.token)}`,
    );
    expect(verifyRes.status).toBe(200);

    // 5. Replay of same verification token fails closed
    const replayRes = await fetch(
      `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(verifMail!.token)}`,
    );
    expect(replayRes.status).toBeGreaterThanOrEqual(400);

    // 5b. Simulated process restart: a fresh createAzyncAuth instance STILL rejects replayed verification token
    const restartedAuth = createAzyncAuth({
      db: conn.db,
      secret: testSigningKey,
      baseURL: baseUrl,
      mailer: new FakeAuthMailer(),
      logger,
      requireEmailVerification: true,
      rateLimit: { enabled: false },
    });
    const restartedReplayRes = await restartedAuth.handler(
      new Request(`${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(verifMail!.token)}`),
    );
    expect(restartedReplayRes.status).toBeGreaterThanOrEqual(400);

    // 5c. Duplicate sign-up with existing email does not issue a session or create an orphaned accounts row
    const accountsBeforeDup = await conn.db.select({ id: accounts.id }).from(accounts);
    const dupSignUp = await restartedAuth.handler(
      new Request(`${baseUrl}/api/auth/sign-up/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: alphaEmail,
          password: alphaPassInitial,
          name: 'Duplicate Alpha',
        }),
      }),
    );
    const dupSignUpBody = (await dupSignUp.json()) as Record<string, unknown>;
    expect(dupSignUpBody.token ?? null).toBeNull();
    const accountsAfterDup = await conn.db.select({ id: accounts.id }).from(accounts);
    expect(accountsAfterDup).toHaveLength(accountsBeforeDup.length);

    // 6. Expired verification token (expiresIn: -10s) is rejected fail-closed
    const expiredMailer = new FakeAuthMailer();
    const expiredAuth = createAzyncAuth({
      db: conn.db,
      secret: testSigningKey,
      baseURL: baseUrl,
      mailer: expiredMailer,
      logger,
      requireEmailVerification: true,
      verificationExpiresInSeconds: -10,
    });
    const expSendRes = await expiredAuth.handler(
      new Request(`${baseUrl}/api/auth/send-verification-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'expired.check@example.invalid' }),
      }),
    );
    expect(expSendRes.status).toBe(200);

    // Sign up beta cleanly, verify email, and also verify an expired JWT token fails
    const betaSignUp = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: betaEmail,
        password: betaPass,
        name: 'Beta Synthetic User',
      }),
    });
    expect(betaSignUp.status).toBe(200);

    // Issue an already-expired token for beta via expiredAuth and verify it is rejected
    await expiredAuth.handler(
      new Request(`${baseUrl}/api/auth/send-verification-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: betaEmail }),
      }),
    );
    const expiredBetaMail = expiredMailer.getLatest('verification', betaEmail);
    expect(expiredBetaMail).toBeDefined();
    const expiredVerify = await fetch(
      `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(expiredBetaMail!.token)}`,
    );
    expect(expiredVerify.status).toBeGreaterThanOrEqual(400);

    // Verify beta with the valid non-expired token from sign-up
    const validBetaMail = mailer.getLatest('verification', betaEmail);
    expect(validBetaMail).toBeDefined();
    const betaVerify = await fetch(
      `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(validBetaMail!.token)}`,
    );
    expect(betaVerify.status).toBe(200);
  });

  it('issues DB-backed Bearer session, enforces BOLA/mass-assignment, and rejects expired/revoked sessions', async () => {
    // Sign in alpha and capture Bearer token
    const signInRes = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: alphaEmail, password: alphaPassInitial }),
    });
    expect(signInRes.status).toBe(200);
    alphaBearer = signInRes.headers.get('set-auth-token') ?? '';
    expect(alphaBearer.length).toBeGreaterThan(10);

    // Inspect DB session row via api_runtime
    const [alphaUser] = await conn.db
      .select()
      .from(authUsers)
      .where(eq(authUsers.email, alphaEmail));
    const sessions = await conn.db
      .select()
      .from(authSessions)
      .where(eq(authSessions.userId, alphaUser!.id));
    expect(sessions.length).toBeGreaterThanOrEqual(1);

    // GET /me returns server-derived principal without secrets/tokens
    const meRes = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${alphaBearer}` },
    });
    expect(meRes.status).toBe(200);
    const meBody = (await meRes.json()) as Record<string, unknown>;
    expect(meBody).toMatchObject({
      accountId: 'acct_alpha',
      email: alphaEmail,
      emailVerified: true,
      role: 'user',
    });
    expect(JSON.stringify(meBody)).not.toContain(alphaBearer);

    // BOLA: own item -> 200; other account item -> 404; missing item -> identical 404
    const ownItem = await fetch(`${baseUrl}/synthetic-items/item_alpha_001`, {
      headers: { Authorization: `Bearer ${alphaBearer}` },
    });
    expect(ownItem.status).toBe(200);

    const otherItem = await fetch(`${baseUrl}/synthetic-items/item_beta_001`, {
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'x-account-id': 'acct_beta',
      },
    });
    expect(otherItem.status).toBe(404);

    const missingItem = await fetch(`${baseUrl}/synthetic-items/item_missing_999`, {
      headers: { Authorization: `Bearer ${alphaBearer}` },
    });
    expect(missingItem.status).toBe(404);
    expect(await otherItem.json()).toEqual(await missingItem.json());

    // Mass assignment on PATCH /me rejected with 400
    const massAssignRes = await fetch(`${baseUrl}/me`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ displayName: 'Alpha', accountId: 'acct_beta', role: 'admin' }),
    });
    expect(massAssignRes.status).toBe(400);

    // Mass assignment on Better Auth POST /api/auth/update-user cannot alter accountId, role, or emailVerified
    const updateUserMassAssign = await fetch(`${baseUrl}/api/auth/update-user`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Alpha Safe Name',
        accountId: 'acct_beta',
        role: 'admin',
        emailVerified: false,
      }),
    });
    expect([200, 400]).toContain(updateUserMassAssign.status);
    const [alphaAfterUpdateUser] = await conn.db
      .select()
      .from(authUsers)
      .where(eq(authUsers.email, alphaEmail));
    expect(alphaAfterUpdateUser?.accountId).toBe('acct_alpha');
    expect(alphaAfterUpdateUser?.role).toBe('user');
    expect(alphaAfterUpdateUser?.emailVerified).toBe(true);

    // Valid PATCH /me updates displayName and writes mandatory audit event
    const patchMeRes = await fetch(`${baseUrl}/me`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${alphaBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ displayName: 'Alpha Updated' }),
    });
    expect(patchMeRes.status).toBe(200);

    // Expire session in DB -> GET /me returns 401
    await conn.db
      .update(authSessions)
      .set({ expiresAt: new Date(Date.now() - 60_000) })
      .where(eq(authSessions.userId, alphaUser!.id));

    const expiredMeRes = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${alphaBearer}` },
    });
    expect(expiredMeRes.status).toBe(401);

    // Restore expiry and test explicit sign-out revocation -> 401
    await conn.db
      .update(authSessions)
      .set({ expiresAt: new Date(Date.now() + 3600_000) })
      .where(eq(authSessions.userId, alphaUser!.id));

    const signOutRes = await fetch(`${baseUrl}/api/auth/sign-out`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${alphaBearer}` },
    });
    expect(signOutRes.status).toBe(200);

    const afterSignOutRes = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${alphaBearer}` },
    });
    expect(afterSignOutRes.status).toBe(401);
  });

  it('enforces clean account switch without stale identity cross-bleed', async () => {
    const betaSignIn = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: betaEmail, password: betaPass }),
    });
    expect(betaSignIn.status).toBe(200);
    betaBearer = betaSignIn.headers.get('set-auth-token') ?? '';
    expect(betaBearer.length).toBeGreaterThan(10);

    // Beta accesses own item (200) and cannot access alpha item (404)
    const betaOwn = await fetch(`${baseUrl}/synthetic-items/item_beta_001`, {
      headers: { Authorization: `Bearer ${betaBearer}` },
    });
    expect(betaOwn.status).toBe(200);

    const betaCross = await fetch(`${baseUrl}/synthetic-items/item_alpha_001`, {
      headers: { Authorization: `Bearer ${betaBearer}` },
    });
    expect(betaCross.status).toBe(404);

    // Revoked alpha token remains 401
    const oldAlpha = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${alphaBearer}` },
    });
    expect(oldAlpha.status).toBe(401);
  });

  it('supports password reset via fake mail without account enumeration and rejects token replay', async () => {
    // Unknown email returns generic non-enumerating 200
    const unknownReset = await fetch(`${baseUrl}/api/auth/request-password-reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nobody.synthetic@example.invalid',
        redirectTo: `${baseUrl}/reset`,
      }),
    });
    expect(unknownReset.status).toBe(200);

    // Known email captures reset token in FakeAuthMailer
    const knownReset = await fetch(`${baseUrl}/api/auth/request-password-reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: alphaEmail,
        redirectTo: `${baseUrl}/reset`,
      }),
    });
    expect(knownReset.status).toBe(200);

    const resetMail = mailer.getLatest('reset_password', alphaEmail);
    expect(resetMail).toBeDefined();

    // Reset password
    const resetConfirm = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        newPassword: alphaPassUpdated,
        token: resetMail!.token,
      }),
    });
    expect(resetConfirm.status).toBe(200);

    // Replay of reset token fails
    const resetReplay = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        newPassword: 'AnotherPass!2026',
        token: resetMail!.token,
      }),
    });
    expect(resetReplay.status).toBeGreaterThanOrEqual(400);

    // Old password fails with generic invalid-credentials error (same status as unknown email)
    const oldPwSignIn = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: alphaEmail, password: alphaPassInitial }),
    });
    const wrongEmailSignIn = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'missing.synthetic@example.invalid', password: alphaPassInitial }),
    });
    expect(oldPwSignIn.status).toBe(401);
    expect(wrongEmailSignIn.status).toBe(401);
    expect(await oldPwSignIn.json()).toEqual(await wrongEmailSignIn.json());

    // New password succeeds
    const newPwSignIn = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: alphaEmail, password: alphaPassUpdated }),
    });
    expect(newPwSignIn.status).toBe(200);
  });

  it('enforces auth rate limit (429) on burst sign-in attempts and records masked audit events', async () => {
    let hit429 = false;
    for (let i = 0; i < 10; i += 1) {
      const res = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: alphaEmail, password: 'WrongPassword!123' }),
      });
      if (res.status === 429) {
        hit429 = true;
        break;
      }
    }
    expect(hit429).toBe(true);

    // Verify audit events recorded with zero secret canaries
    const [alphaUser] = await conn.db
      .select({ accountId: authUsers.accountId })
      .from(authUsers)
      .where(eq(authUsers.email, alphaEmail));
    const audits = await withAccountRls(conn.db, alphaUser!.accountId!, (tx) =>
      tx.select().from(auditEvents),
    );
    expect(audits.some((a) => a.action === 'auth.profile_updated')).toBe(true);
    expect(audits.some((a) => a.action === 'auth.synthetic_item_access_denied')).toBe(true);
    assertNoSecretCanaries(audits, 'audit_events');
    assertNoSecretCanaries(logChunks.join(''), 'api_logs');
  });
});
