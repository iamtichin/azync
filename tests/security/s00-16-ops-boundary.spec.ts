import { describe, expect, it } from 'vitest';
import { createDefaultMetricsRegistry, createSafeLogger } from '@azync/observability';
import { assertNoSecretCanaries } from '@azync/security';
import { startAzyncApiServer } from '../../apps/api/src/auth/mount.js';
import type { AzyncAuthInstance } from '../../apps/api/src/auth/better-auth.js';

function buildFakeAuthForRole(role: string, accountId = 'acct_alpha'): AzyncAuthInstance {
  return {
    api: {
      async getSession() {
        return {
          session: { id: 'sess_syn_1', userId: 'usr_syn_1' },
          user: {
            id: 'usr_syn_1',
            email: 'syn.user@example.invalid',
            emailVerified: true,
            name: 'Synthetic Tester',
            accountId,
            role,
          },
        };
      },
    },
  } as unknown as AzyncAuthInstance;
}

describe('S00-16 Ops & Metrics Security Boundary (P07.6, P08.13, LV-22)', () => {
  it('denies unauthenticated access to /metrics and /ops/diagnostics with 401 UNAUTHENTICATED', async () => {
    const server = await startAzyncApiServer();
    try {
      const metricsRes = await fetch(`${server.baseUrl}/metrics`);
      expect(metricsRes.status).toBe(401);
      const metricsBody = (await metricsRes.json()) as { errorCode: string };
      expect(metricsBody.errorCode).toBe('UNAUTHENTICATED');

      const opsRes = await fetch(`${server.baseUrl}/ops/diagnostics`);
      expect(opsRes.status).toBe(401);
      const opsBody = (await opsRes.json()) as { errorCode: string };
      expect(opsBody.errorCode).toBe('UNAUTHENTICATED');
    } finally {
      await server.close();
    }
  }, 30_000);

  it('denies non-operator authenticated user on /metrics and /ops/diagnostics with 403 FORBIDDEN', async () => {
    const server = await startAzyncApiServer({
      auth: buildFakeAuthForRole('user'),
    });
    try {
      const metricsRes = await fetch(`${server.baseUrl}/metrics`);
      expect(metricsRes.status).toBe(403);
      const metricsBody = (await metricsRes.json()) as { errorCode: string };
      expect(metricsBody.errorCode).toBe('FORBIDDEN');

      const opsRes = await fetch(`${server.baseUrl}/ops/diagnostics`);
      expect(opsRes.status).toBe(403);
      const opsBody = (await opsRes.json()) as { errorCode: string };
      expect(opsBody.errorCode).toBe('FORBIDDEN');
    } finally {
      await server.close();
    }
  });

  it('allows operator role on /metrics and /ops/diagnostics, validates query, and strips secret canaries', async () => {
    const registry = createDefaultMetricsRegistry();
    const canary = ['AZYNC', 'CANARY', 'SECRET'].join('_');
    registry.incCounter('azync_http_requests_total', 'Total HTTP requests', {
      service: 'api',
      route_group: 'ops',
      method: 'GET',
      status_class: '2xx',
      accountId: `acct_${canary}`,
      secret: canary,
    });

    const logger = createSafeLogger({
      service: 'api-sec-test',
      sink: { write: () => undefined },
    });

    const server = await startAzyncApiServer({
      auth: buildFakeAuthForRole('operator'),
      metricsRegistry: registry,
      logger,
    });

    try {
      const metricsRes = await fetch(`${server.baseUrl}/metrics`);
      expect(metricsRes.status).toBe(200);
      const metricsText = await metricsRes.text();
      expect(metricsText).toContain('azync_http_requests_total');
      expect(metricsText).not.toContain(canary);
      assertNoSecretCanaries(metricsText, 'metrics');

      const badQueryRes = await fetch(
        `${server.baseUrl}/ops/diagnostics?limit=999&unknownKey=1`,
      );
      expect(badQueryRes.status).toBe(400);
      const badQueryBody = (await badQueryRes.json()) as { errorCode: string };
      expect(badQueryBody.errorCode).toBe('VALIDATION_FAILED');

      const opsRes = await fetch(`${server.baseUrl}/ops/diagnostics?limit=10`);
      expect(opsRes.status).toBe(200);
      const opsBody = (await opsRes.json()) as { status: string; alerts: unknown[] };
      expect(opsBody.status).toBe('ok');
      expect(Array.isArray(opsBody.alerts)).toBe(true);
      assertNoSecretCanaries(opsBody, 'ops.diagnostics');
    } finally {
      await server.close();
    }
  });

  it('returns 503 PROVIDER_UNAVAILABLE on /health/ready when database check fails', async () => {
    const failingDb = {
      execute: async () => {
        throw new Error('simulated pg connection error');
      },
    } as unknown as NonNullable<Parameters<typeof startAzyncApiServer>[0]>['db'];

    const server = await startAzyncApiServer({ db: failingDb });
    try {
      const liveRes = await fetch(`${server.baseUrl}/health/live`);
      expect(liveRes.status).toBe(200);

      const readyRes = await fetch(`${server.baseUrl}/health/ready`);
      expect(readyRes.status).toBe(503);
      const readyBody = (await readyRes.json()) as { errorCode: string };
      expect(readyBody.errorCode).toBe('PROVIDER_UNAVAILABLE');
    } finally {
      await server.close();
    }
  });
});
