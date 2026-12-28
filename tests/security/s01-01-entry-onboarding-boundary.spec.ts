import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  accountOnboardingStates,
  accounts,
  deletionLedger,
  RLS_ENABLED_TABLES,
  type AzyncDatabase,
} from '@azync/database';
import { createSafeLogger } from '@azync/observability';
import {
  FakeAuthMailer,
  startAzyncApiServer,
  type AzyncAuthInstance,
} from '../../apps/api/src/auth/index.js';

function createOnboardingBoundaryMockDb(getAccountId: () => string): AzyncDatabase {
  const onboardingRows = new Map<string, Record<string, unknown>>([
    [
      'acct_alpha',
      {
        accountId: 'acct_alpha',
        currentStep: 'E03C',
        completedAt: null,
        skippedSteps: ['E03B'],
        careerGoal: { targetRole: 'Backend Engineer', level: 'junior', location: 'HCMC' },
        careerContext: null,
        agentDraft: null,
        notificationChoice: 'unset',
        version: 2,
        createdAt: new Date('2026-12-18T00:00:00.000Z'),
        updatedAt: new Date('2026-12-18T00:00:00.000Z'),
      },
    ],
  ]);

  const mockDb = {
    execute: async () => undefined,
    select: () => ({
      from: (table: unknown) => ({
        where: () => {
          if (table === deletionLedger) {
            return { limit: async () => [] };
          }
          if (table === accounts) {
            const acct = getAccountId();
            const row = { id: acct, status: 'active', accountEpoch: 1 };
            return { limit: async () => [row] };
          }
          if (table === accountOnboardingStates) {
            const acct = getAccountId();
            const row = onboardingRows.get(acct);
            return { limit: async () => (row ? [row] : []) };
          }
          return { limit: async () => [] };
        },
      }),
    }),
    transaction: async <T>(fn: (tx: AzyncDatabase) => Promise<T>): Promise<T> =>
      fn(mockDb as unknown as AzyncDatabase),
  };
  return mockDb as unknown as AzyncDatabase;
}

describe('S01-01 Entry, Onboarding & Dev Mailbox Security Boundaries', () => {
  const logger = createSafeLogger({
    service: 'api-s01-01-sec-test',
    sink: { write: () => undefined },
  });
  const mailer = new FakeAuthMailer();
  let baseUrl = '';
  let closeServer: () => Promise<void> = async () => undefined;
  let activeAccountId = 'acct_alpha';

  const alphaBearer = 'synth_s0101_alpha_bearer';
  const betaBearer = 'synth_s0101_beta_bearer';
  const unverifiedBearer = 'synth_s0101_unverified_bearer';

  beforeAll(async () => {
    mailer.record({
      kind: 'verification',
      email: 'alpha.synthetic@example.invalid',
      token: 'synth_verif_tok_1234',
      url: 'http://127.0.0.1/verify?token=synth_verif_tok_1234',
    });

    const mockAuth = {
      api: {
        getSession: async ({ headers }: { headers: Headers }) => {
          const authHeader = headers.get('authorization');
          if (authHeader === `Bearer ${alphaBearer}`) {
            activeAccountId = 'acct_alpha';
            return {
              session: { id: 'sess_alpha' },
              user: {
                id: 'usr_alpha',
                accountId: 'acct_alpha',
                role: 'user',
                email: 'alpha.synthetic@example.invalid',
                emailVerified: true,
                name: 'Alpha Synthetic',
              },
            };
          }
          if (authHeader === `Bearer ${betaBearer}`) {
            activeAccountId = 'acct_beta';
            return {
              session: { id: 'sess_beta' },
              user: {
                id: 'usr_beta',
                accountId: 'acct_beta',
                role: 'user',
                email: 'beta.synthetic@example.invalid',
                emailVerified: true,
                name: 'Beta Synthetic',
              },
            };
          }
          if (authHeader === `Bearer ${unverifiedBearer}`) {
            return {
              session: { id: 'sess_unverified' },
              user: {
                id: 'usr_unverified',
                accountId: 'acct_alpha',
                role: 'user',
                email: 'unverified.synthetic@example.invalid',
                emailVerified: false,
                name: 'Unverified Synthetic',
              },
            };
          }
          return null;
        },
      },
    } as unknown as AzyncAuthInstance;

    const db = createOnboardingBoundaryMockDb(() => activeAccountId);
    const server = await startAzyncApiServer({
      auth: mockAuth,
      db,
      mailer,
      logger,
    });
    baseUrl = server.baseUrl;
    closeServer = server.close;
  });

  afterAll(async () => {
    await closeServer();
  });

  it('registers account_onboarding_states in RLS_ENABLED_TABLES (27 tables total)', () => {
    expect(RLS_ENABLED_TABLES).toHaveLength(27);
    expect(RLS_ENABLED_TABLES).toContain('account_onboarding_states');
  });

  it('rejects unauthenticated and unverified sessions on GET /me and PATCH /onboarding with 401 UNAUTHENTICATED', async () => {
    const unauthMe = await fetch(`${baseUrl}/me`);
    expect(unauthMe.status).toBe(401);
    expect((await unauthMe.json()).errorCode).toBe('UNAUTHENTICATED');

    const unauthPatch = await fetch(`${baseUrl}/onboarding`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nextStep: 'E03B' }),
    });
    expect(unauthPatch.status).toBe(401);
    expect((await unauthPatch.json()).errorCode).toBe('UNAUTHENTICATED');

    const unverifiedMe = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${unverifiedBearer}` },
    });
    expect(unverifiedMe.status).toBe(401);
    expect((await unverifiedMe.json()).errorCode).toBe('UNAUTHENTICATED');

    const unverifiedPatch = await fetch(`${baseUrl}/onboarding`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${unverifiedBearer}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ nextStep: 'E03B' }),
    });
    expect(unverifiedPatch.status).toBe(401);
    expect((await unverifiedPatch.json()).errorCode).toBe('UNAUTHENTICATED');
  });

  it('fails closed (404) on GET /api/dev/synthetic-auth-outbox unless AZYNC_DEV_AUTH_MAILBOX=true and NODE_ENV!=production', async () => {
    const prevMailbox = process.env.AZYNC_DEV_AUTH_MAILBOX;
    const prevNodeEnv = process.env.NODE_ENV;

    try {
      delete process.env.AZYNC_DEV_AUTH_MAILBOX;
      process.env.NODE_ENV = 'test';
      const disabledRes = await fetch(
        `${baseUrl}/api/dev/synthetic-auth-outbox?email=alpha.synthetic@example.invalid&kind=verification`,
      );
      expect(disabledRes.status).toBe(404);
      expect((await disabledRes.json()).errorCode).toBe('NOT_FOUND');

      process.env.AZYNC_DEV_AUTH_MAILBOX = 'true';
      process.env.NODE_ENV = 'production';
      const prodRes = await fetch(
        `${baseUrl}/api/dev/synthetic-auth-outbox?email=alpha.synthetic@example.invalid&kind=verification`,
      );
      expect(prodRes.status).toBe(404);
      expect((await prodRes.json()).errorCode).toBe('NOT_FOUND');

      process.env.AZYNC_DEV_AUTH_MAILBOX = 'true';
      process.env.NODE_ENV = 'test';
      const enabledRes = await fetch(
        `${baseUrl}/api/dev/synthetic-auth-outbox?email=alpha.synthetic@example.invalid&kind=verification`,
      );
      expect(enabledRes.status).toBe(200);
      const payload = (await enabledRes.json()) as { kind: string; token: string; createdAt: string };
      expect(payload.kind).toBe('verification');
      expect(payload.token).toBe('synth_verif_tok_1234');
      expect(typeof payload.createdAt).toBe('string');
    } finally {
      if (prevMailbox === undefined) delete process.env.AZYNC_DEV_AUTH_MAILBOX;
      else process.env.AZYNC_DEV_AUTH_MAILBOX = prevMailbox;
      if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = prevNodeEnv;
    }
  });

  it('prevents cross-account onboarding state read leakage (acct_beta cannot see acct_alpha onboarding)', async () => {
    const betaMe = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${betaBearer}` },
    });
    expect(betaMe.status).toBe(200);
    const betaBody = (await betaMe.json()) as {
      accountId: string;
      onboarding: { currentStep: string; version: number; careerGoal: unknown };
    };
    expect(betaBody.accountId).toBe('acct_beta');
    expect(betaBody.onboarding.currentStep).toBe('E03');
    expect(betaBody.onboarding.version).toBe(0);
    expect(betaBody.onboarding.careerGoal).toBeNull();
  });
});
