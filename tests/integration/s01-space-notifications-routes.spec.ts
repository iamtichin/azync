import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { and, eq } from 'drizzle-orm';
import {
  createRuntimeDbConnection,
  deviceBindings,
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
import { NotificationService } from '../../apps/api/src/notifications/index.js';
import { startIsolatedPostgres, type IsolatedPostgresHarness } from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

describe('S01 Space Page 41 Notification & Device Installation-ID Routes Integration (PostgreSQL 18.7)', () => {
  let harness: IsolatedPostgresHarness;
  let apiConn: DbConnection;
  let baseUrl = '';
  let closeServer: () => Promise<void> = async () => undefined;

  const mailer = new FakeAuthMailer();
  const logger = createSafeLogger({
    service: 's01-space-notif-routes-test',
    sink: { write: () => undefined },
  });

  const testSigningKey = ['azync', 's01-space', 'notif', 'signing', 'key', '2026'].join('-');
  const alphaEmail = 'alpha.space.notif@example.invalid';
  const betaEmail = 'beta.space.notif@example.invalid';
  const password = 'SyntheticSpaceNotif!2026';

  let alphaBearer = '';
  let betaBearer = '';
  let notificationService: NotificationService;

  async function signUpVerifyAndSignIn(email: string, name: string, accountId: string) {
    const signUpRes = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    expect(signUpRes.status).toBe(200);
    const signUpJson = (await signUpRes.json()) as { user: { id: string } };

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
    await seedSyntheticAccounts(apiConn.db);

    notificationService = new NotificationService(apiConn.db);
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
      notificationService,
      mailer,
      logger,
      port: new URL(baseUrl).port ? Number(new URL(baseUrl).port) : 0,
    });
    baseUrl = server.baseUrl;
    closeServer = server.close;

    alphaBearer = await signUpVerifyAndSignIn(alphaEmail, 'Alpha Space', 'acct_alpha');
    betaBearer = await signUpVerifyAndSignIn(betaEmail, 'Beta Space', 'acct_beta');
  }, 120_000);

  afterAll(async () => {
    await closeServer();
    await apiConn?.pool.end();
    await harness?.stop();
  }, 60_000);

  it('supports PUT/DELETE /devices/:installationId, inbox pagination, unread-count, idempotent mark-read, preferences, and cross-account BOLA 404', async () => {
    // 1. PUT /devices/inst_01 upserts binding with deviceId defaulting to installationId
    const putRes = await fetch(`${baseUrl}/devices/inst_01`, {
      method: 'PUT',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${alphaBearer}`,
      },
      body: JSON.stringify({
        pushToken: 'tok_alpha_inst_01_valid_123456',
        platform: 'android_synthetic',
        osPermissionGranted: true,
        pushConsentEnabled: true,
      }),
    });
    expect(putRes.status).toBe(200);
    const putBody = (await putRes.json()) as {
      deviceId: string;
      installationId: string;
      status: string;
      pushConsentEnabled: boolean;
    };
    expect(putBody.installationId).toBe('inst_01');
    expect(putBody.deviceId).toBe('inst_01');
    expect(putBody.status).toBe('active');
    expect(putBody.pushConsentEnabled).toBe(true);

    // 2. Create 2 notifications for Account A
    const n1 = await notificationService.createNotificationAndEnqueue('acct_alpha', {
      dedupKey: 'space_notif_1',
      eventType: 'task_completed',
      targetRoute: '/today',
    });
    const n2 = await notificationService.createNotificationAndEnqueue('acct_alpha', {
      dedupKey: 'space_notif_2',
      eventType: 'document_ready',
      targetRoute: '/documents/preview/doc_01',
    });

    // 3. GET /notifications/unread-count -> 2
    const unreadRes1 = await fetch(`${baseUrl}/notifications/unread-count`, {
      headers: { authorization: `Bearer ${alphaBearer}` },
    });
    expect(unreadRes1.status).toBe(200);
    expect(await unreadRes1.json()).toEqual({ unreadCount: 2 });

    // 4. GET /notifications?limit=1 -> cursor pagination ordered by revision DESC
    const page1Res = await fetch(`${baseUrl}/notifications?limit=1`, {
      headers: { authorization: `Bearer ${alphaBearer}` },
    });
    expect(page1Res.status).toBe(200);
    const page1 = (await page1Res.json()) as {
      items: Array<{ id: string; revision: number; readAt: string | null }>;
      nextCursor: number | null;
    };
    expect(page1.items).toHaveLength(1);
    expect(page1.items[0]!.id).toBe(n2.notification.id);
    expect(page1.nextCursor).toBe(n2.notification.revision);

    const page2Res = await fetch(`${baseUrl}/notifications?limit=1&cursor=${page1.nextCursor}`, {
      headers: { authorization: `Bearer ${alphaBearer}` },
    });
    expect(page2Res.status).toBe(200);
    const page2 = (await page2Res.json()) as {
      items: Array<{ id: string; revision: number; readAt: string | null }>;
      nextCursor: number | null;
    };
    expect(page2.items).toHaveLength(1);
    expect(page2.items[0]!.id).toBe(n1.notification.id);
    expect(page2.nextCursor).toBeNull();

    // 5. PATCH /notifications/:id/read -> unreadCount becomes 1, idempotent on retry
    const markRes1 = await fetch(`${baseUrl}/notifications/${n2.notification.id}/read`, {
      method: 'PATCH',
      headers: { authorization: `Bearer ${alphaBearer}` },
    });
    expect(markRes1.status).toBe(200);
    const markBody1 = (await markRes1.json()) as {
      notification: { id: string; readAt: string | null };
    };
    expect(markBody1.notification.id).toBe(n2.notification.id);
    expect(markBody1.notification.readAt).toBeTruthy();

    const markRes2 = await fetch(`${baseUrl}/notifications/${n2.notification.id}/read`, {
      method: 'PATCH',
      headers: { authorization: `Bearer ${alphaBearer}` },
    });
    expect(markRes2.status).toBe(200);
    const markBody2 = (await markRes2.json()) as {
      notification: { id: string; readAt: string | null };
    };
    expect(markBody2.notification.readAt).toBe(markBody1.notification.readAt);

    const unreadRes2 = await fetch(`${baseUrl}/notifications/unread-count`, {
      headers: { authorization: `Bearer ${alphaBearer}` },
    });
    expect(unreadRes2.status).toBe(200);
    expect(await unreadRes2.json()).toEqual({ unreadCount: 1 });

    // 6. Cross-account BOLA: Account B cannot read/mutate Account A's notification or delete inst_01
    const bolaRead = await fetch(`${baseUrl}/notifications/${n1.notification.id}/read`, {
      method: 'PATCH',
      headers: { authorization: `Bearer ${betaBearer}` },
    });
    expect(bolaRead.status).toBe(404);

    const bolaDelete = await fetch(`${baseUrl}/devices/inst_01`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${betaBearer}` },
    });
    expect(bolaDelete.status).toBe(404);

    // Account A's unread count and inst_01 binding remain untouched
    const unreadAfterBola = await fetch(`${baseUrl}/notifications/unread-count`, {
      headers: { authorization: `Bearer ${alphaBearer}` },
    });
    expect(await unreadAfterBola.json()).toEqual({ unreadCount: 1 });

    // 7. PUT /notifications/preferences disables push consent on active bindings
    const prefRes = await fetch(`${baseUrl}/notifications/preferences`, {
      method: 'PUT',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${alphaBearer}`,
      },
      body: JSON.stringify({ pushConsentEnabled: false }),
    });
    expect(prefRes.status).toBe(200);
    expect(await prefRes.json()).toEqual({
      pushConsentEnabled: false,
      updatedBindings: 1,
    });

    // 8. DELETE /devices/inst_01 revokes binding with reason 'device_unregistered'
    const delRes = await fetch(`${baseUrl}/devices/inst_01`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${alphaBearer}` },
    });
    expect(delRes.status).toBe(200);
    const delBody = (await delRes.json()) as {
      installationId: string;
      status: string;
      revokedReason: string | null;
    };
    expect(delBody.installationId).toBe('inst_01');
    expect(delBody.status).toBe('revoked');
    expect(delBody.revokedReason).toBe('device_unregistered');

    const dbBindings = await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx
        .select()
        .from(deviceBindings)
        .where(
          and(
            eq(deviceBindings.accountId, 'acct_alpha'),
            eq(deviceBindings.installationId, 'inst_01'),
          ),
        ),
    );
    expect(dbBindings).toHaveLength(1);
    expect(dbBindings[0]!.status).toBe('revoked');
    expect(dbBindings[0]!.revokedReason).toBe('device_unregistered');
  });
});
