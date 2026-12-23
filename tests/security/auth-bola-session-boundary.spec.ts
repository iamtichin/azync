import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { accounts, deletionLedger, type AzyncDatabase } from '@azync/database';
import { createSafeLogger } from '@azync/observability';
import { assertNoSecretCanaries } from '@azync/security';
import { startAzyncApiServer, type AzyncAuthInstance } from '../../apps/api/src/auth/index.js';

interface SyntheticItemRecord {
  id: string;
  accountId: string;
  sequence: number;
  label: string;
  fixtureVersion: string;
}

const ITEMS: SyntheticItemRecord[] = [
  {
    id: 'item_alpha_1',
    accountId: 'acct_alpha',
    sequence: 1,
    label: 'Alpha synthetic item 1',
    fixtureVersion: 'v1',
  },
  {
    id: 'item_beta_1',
    accountId: 'acct_beta',
    sequence: 1,
    label: 'Beta synthetic item 1',
    fixtureVersion: 'v1',
  },
];

function extractStrings(node: unknown, seen = new WeakSet<object>(), out: string[] = []): string[] {
  if (typeof node === 'string') {
    out.push(node);
    return out;
  }
  if (!node || typeof node !== 'object') {
    return out;
  }
  if (seen.has(node)) {
    return out;
  }
  seen.add(node);
  if (Array.isArray(node)) {
    for (const item of node) extractStrings(item, seen, out);
  } else {
    for (const val of Object.values(node as Record<string, unknown>)) {
      extractStrings(val, seen, out);
    }
  }
  return out;
}

function createBolaMockDb(getCurrentAccountId: () => string): AzyncDatabase {
  let lastQueryId: string | undefined;
  const mockDb = {
    execute: async () => undefined,
    select: () => ({
      from: (table: unknown) => ({
        where: (condition: unknown) => {
          if (table === deletionLedger) {
            return {
              orderBy: async () => [],
              limit: async () => [],
            };
          }
          if (table === accounts) {
            const acct = getCurrentAccountId();
            const row = { id: acct, status: 'active', accountEpoch: 1 };
            return {
              orderBy: async () => [row],
              limit: async () => [row],
            };
          }
          const strings = extractStrings(condition);
          lastQueryId = strings.includes('item_beta_1')
            ? 'item_beta_1'
            : strings.includes('item_alpha_1')
              ? 'item_alpha_1'
              : 'unknown';
          const acct = getCurrentAccountId();
          const filtered = ITEMS.filter((i) => i.accountId === acct);
          return {
            orderBy: async () => filtered,
            limit: async () => filtered.filter((i) => i.id === lastQueryId),
          };
        },
      }),
    }),
    transaction: async <T>(fn: (tx: AzyncDatabase) => Promise<T>): Promise<T> =>
      fn(mockDb as unknown as AzyncDatabase),
  };
  return mockDb as unknown as AzyncDatabase;
}

describe('P08.1 Auth, BOLA, property filtering, and mass-assignment boundaries', () => {
  const logChunks: string[] = [];
  const logger = createSafeLogger({
    service: 'api-sec-test',
    sink: {
      write(chunk: string) {
        logChunks.push(chunk);
      },
    },
  });

  let baseUrl = '';
  let closeServer: () => Promise<void> = async () => undefined;
  let activeAccountId = 'acct_alpha';

  const validBearerAlpha = 'synth_alpha_bearer_value_0001';
  const unverifiedBearer = 'synth_unverified_bearer_value_0002';
  const canaryBearer = 'CANARY_SECRET_BEARER_DO_NOT_LOG_99';

  beforeAll(async () => {
    const mockAuth = {
      api: {
        getSession: async ({ headers }: { headers: Headers }) => {
          const authHeader = headers.get('authorization');
          if (authHeader === `Bearer ${validBearerAlpha}`) {
            activeAccountId = 'acct_alpha';
            return {
              session: { id: 'sess_alpha_1', token: validBearerAlpha },
              user: {
                id: 'usr_alpha_1',
                accountId: 'acct_alpha',
                role: 'user',
                email: 'alice@example.invalid',
                emailVerified: true,
                name: 'Alice Synthetic',
                passwordHash: 'should-never-be-returned',
              },
            };
          }
          if (authHeader === `Bearer ${unverifiedBearer}`) {
            return {
              session: { id: 'sess_unverified_1', token: unverifiedBearer },
              user: {
                id: 'usr_unverified_1',
                accountId: 'acct_alpha',
                role: 'user',
                email: 'unverified@example.invalid',
                emailVerified: false,
                name: 'Unverified Synthetic',
              },
            };
          }
          if (authHeader === `Bearer ${canaryBearer}`) {
            return null;
          }
          return null;
        },
      },
    } as unknown as AzyncAuthInstance;

    const db = createBolaMockDb(() => activeAccountId);
    const server = await startAzyncApiServer({ auth: mockAuth, db, logger });
    baseUrl = server.baseUrl;
    closeServer = server.close;
  });

  afterAll(async () => {
    await closeServer();
  });

  it('rejects missing and tampered Bearer tokens with generic 401 UNAUTHENTICATED', async () => {
    const missingRes = await fetch(`${baseUrl}/me`);
    expect(missingRes.status).toBe(401);
    const missingBody = (await missingRes.json()) as Record<string, unknown>;
    expect(missingBody.errorCode).toBe('UNAUTHENTICATED');

    const tamperedRes = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${canaryBearer}` },
    });
    expect(tamperedRes.status).toBe(401);
    const tamperedBody = (await tamperedRes.json()) as Record<string, unknown>;
    expect(tamperedBody.errorCode).toBe('UNAUTHENTICATED');
    expect(JSON.stringify(tamperedBody)).not.toContain(canaryBearer);

    const unverifiedRes = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${unverifiedBearer}` },
    });
    expect(unverifiedRes.status).toBe(401);
    const unverifiedBody = (await unverifiedRes.json()) as Record<string, unknown>;
    expect(unverifiedBody.errorCode).toBe('UNAUTHENTICATED');
  });

  it('prevents cross-account BOLA and existence leaks with indistinguishable 404 responses', async () => {
    const ownRes = await fetch(`${baseUrl}/synthetic-items/item_alpha_1`, {
      headers: { Authorization: `Bearer ${validBearerAlpha}` },
    });
    expect(ownRes.status).toBe(200);
    const ownBody = (await ownRes.json()) as Record<string, unknown>;
    expect(ownBody.id).toBe('item_alpha_1');
    expect(ownBody.accountId).toBe('acct_alpha');

    // Attempt cross-account access AND spoofed x-account-id / query parameter
    const crossRes = await fetch(`${baseUrl}/synthetic-items/item_beta_1?accountId=acct_beta`, {
      headers: {
        Authorization: `Bearer ${validBearerAlpha}`,
        'x-account-id': 'acct_beta',
      },
    });
    expect(crossRes.status).toBe(404);
    const crossBody = (await crossRes.json()) as Record<string, unknown>;

    const missingRes = await fetch(`${baseUrl}/synthetic-items/item_nonexistent_999`, {
      headers: { Authorization: `Bearer ${validBearerAlpha}` },
    });
    expect(missingRes.status).toBe(404);
    const missingBody = (await missingRes.json()) as Record<string, unknown>;

    expect(crossBody).toEqual(missingBody);
    expect(crossBody).toMatchObject({
      errorCode: 'NOT_FOUND',
      statusCode: 404,
      message: 'Resource not found',
    });
  });

  it('enforces property-level filtering on GET /me', async () => {
    const res = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${validBearerAlpha}` },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body).toEqual({
      userId: 'usr_alpha_1',
      accountId: 'acct_alpha',
      accountEpoch: 1,
      email: 'alice@example.invalid',
      emailVerified: true,
      displayName: 'Alice Synthetic',
      role: 'user',
      onboarding: {
        currentStep: 'E03',
        isCompleted: false,
        completedAt: null,
        skippedSteps: [],
        careerGoal: null,
        careerContext: null,
        agentDraft: null,
        notificationChoice: 'unset',
        version: 0,
        updatedAt: null,
      },
    });
    expect(body).not.toHaveProperty('password');
    expect(body).not.toHaveProperty('passwordHash');
    expect(body).not.toHaveProperty('token');
    expect(JSON.stringify(body)).not.toContain(validBearerAlpha);
  });

  it('rejects mass assignment of privileged fields on PATCH /me', async () => {
    const privilegedPayloads = [
      { displayName: 'Alice', accountId: 'acct_beta' },
      { displayName: 'Alice', role: 'admin' },
      { displayName: 'Alice', emailVerified: true },
      { displayName: 'Alice', status: 'suspended' },
      { displayName: 'Alice', id: 'usr_other' },
    ];

    for (const payload of privilegedPayloads) {
      const res = await fetch(`${baseUrl}/me`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${validBearerAlpha}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      expect(res.status).toBe(400);
      const body = (await res.json()) as Record<string, unknown>;
      expect(body.errorCode).toBe('VALIDATION_FAILED');
    }
  });

  it('emits zero secret canaries or raw Bearer tokens into observability logs', () => {
    const logsCombined = logChunks.join('');
    assertNoSecretCanaries(logsCombined, 'auth-security-logs');
    expect(logsCombined).not.toContain(validBearerAlpha);
    expect(logsCombined).not.toContain(canaryBearer);
  });
});
