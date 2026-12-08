import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { createServer as createNetServer } from 'node:net';
import { once } from 'node:events';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import {
  accounts,
  auditEvents,
  createRuntimeDbConnection,
  syntheticItems,
  usageEvents,
  withAccountRls,
  type DbConnection,
} from '@azync/database';
import { createSafeLogger, createTelemetryRuntime } from '@azync/observability';
import {
  PgAuditTrailRepository,
  PgOperatorMaskedQueryRepository,
  PgUsageLedgerRepository,
  SafeAppError,
  assertNoSecretCanaries,
} from '@azync/security';
import { dispatchSyntheticJobWithTrace } from '../../apps/api/src/telemetry.js';
import { executeSyntheticJobWithTrace } from '../../apps/worker/src/telemetry.js';
import { ControlledClock } from '../support/clock.js';
import { startIsolatedPostgres, type IsolatedPostgresHarness } from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

async function getFreePort(): Promise<number> {
  const srv = createNetServer();
  srv.listen(0, '127.0.0.1');
  await once(srv, 'listening');
  const addr = srv.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  srv.close();
  await once(srv, 'close');
  return port;
}

describe('S00-04 Telemetry & Policy Harness Integration (P07.1-P07.5, P07.8, P08.13)', () => {
  let harness: IsolatedPostgresHarness;
  let apiConn: DbConnection;
  let workerConn: DbConnection;
  const clock = new ControlledClock('2026-12-02T09:00:00.000Z');

  beforeAll(async () => {
    harness = await startIsolatedPostgres();
    apiConn = createRuntimeDbConnection(
      { NODE_ENV: 'test', API_DATABASE_URL: harness.urls.apiRuntime },
      'api_runtime',
    );
    workerConn = createRuntimeDbConnection(
      { NODE_ENV: 'test', WORKER_DATABASE_URL: harness.urls.workerRuntime },
      'worker_runtime',
    );
    await seedSyntheticAccounts(apiConn.db, clock);
  }, 120_000);

  afterAll(async () => {
    await apiConn?.close();
    await workerConn?.close();
    await harness?.stop();
  }, 60_000);

  it('propagates API -> Worker -> synthetic provider traceparent and records usage separately (P07.1, P07.2, P07.3, P08.13)', async () => {
    const otlpRequests: string[] = [];
    const providerTraceparents: string[] = [];

    const otlpServer = createServer((req: IncomingMessage, res: ServerResponse) => {
      const chunks: Buffer[] = [];
      req.on('data', (c: Buffer) => chunks.push(c));
      req.on('end', () => {
        otlpRequests.push(Buffer.concat(chunks).toString('utf8'));
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end('{}');
      });
    });
    otlpServer.listen(0, '127.0.0.1');
    await once(otlpServer, 'listening');
    const otlpPort = (otlpServer.address() as { port: number }).port;

    const providerServer = createServer((req: IncomingMessage, res: ServerResponse) => {
      const tp = req.headers.traceparent;
      if (typeof tp === 'string') providerTraceparents.push(tp);
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(
        JSON.stringify({
          provider: 'synthetic-loopback',
          model: 'synth-model-v1',
          inputTokens: 100,
          outputTokens: 25,
          pricingVersion: '2026-12-02',
        }),
      );
    });
    providerServer.listen(0, '127.0.0.1');
    await once(providerServer, 'listening');
    const providerPort = (providerServer.address() as { port: number }).port;

    const apiLogs: string[] = [];
    const workerLogs: string[] = [];
    const apiLogger = createSafeLogger({
      service: 'api',
      sink: { write: (c) => apiLogs.push(c) },
    });
    const workerLogger = createSafeLogger({
      service: 'worker',
      sink: { write: (c) => workerLogs.push(c) },
    });

    const apiTelemetry = createTelemetryRuntime({
      serviceName: 'azync-api',
      otlpEndpoint: `http://127.0.0.1:${otlpPort}/v1/traces`,
    });
    const workerTelemetry = createTelemetryRuntime({
      serviceName: 'azync-worker',
      otlpEndpoint: `http://127.0.0.1:${otlpPort}/v1/traces`,
    });

    try {
      const ledgerRepo = new PgUsageLedgerRepository(workerConn.db);
      const reservation = await ledgerRepo.reserveUsage({
        accountId: 'acct_alpha',
        idempotencyKey: 'idem-res-trace-1',
        operation: 'synthetic_eval',
        requestedUnits: 200,
        quotaLimit: 500,
        pricingVersion: '2026-12-02',
        payloadHash: 'hash_alpha_1',
        now: clock.now(),
      });

      const dispatched = await dispatchSyntheticJobWithTrace(
        apiTelemetry,
        {
          jobId: 'job-trace-1',
          accountId: 'acct_alpha',
          operation: 'synthetic_eval',
          idempotencyKey: 'idem-usage-trace-1',
          payloadHash: 'hash_alpha_1',
          requestId: 'req-trace-1',
        },
        apiLogger,
      );

      const workerResult = await executeSyntheticJobWithTrace(
        workerTelemetry,
        dispatched.envelope,
        `http://127.0.0.1:${providerPort}/invoke`,
        {
          logger: workerLogger,
          ledgerRepo,
          reservationId: reservation.id,
        },
      );

      await apiTelemetry.forceFlush();
      await workerTelemetry.forceFlush();

      expect(workerResult.traceId).toBe(dispatched.traceId);
      expect(providerTraceparents).toHaveLength(1);
      expect(providerTraceparents[0]).toContain(`00-${dispatched.traceId}-`);
      expect(otlpRequests.length).toBeGreaterThanOrEqual(2);
      expect(apiLogs.join('\n')).toContain('"accountIdMasked":"acct_***ha"');
      expect(apiLogs.join('\n')).not.toContain('acct_alpha');
      expect(() => assertNoSecretCanaries(apiLogs.join('\n'), 'apiLogs')).not.toThrow();
      expect(() => assertNoSecretCanaries(workerLogs.join('\n'), 'workerLogs')).not.toThrow();

      const [storedUsage] = await withAccountRls(workerConn.db, 'acct_alpha', (tx) =>
        tx
          .select()
          .from(usageEvents)
          .where(eq(usageEvents.idempotencyKey, 'idem-usage-trace-1')),
      );
      expect(storedUsage?.totalUnits).toBe(125);
      expect(storedUsage?.measurementState).toBe('reported');
    } finally {
      await apiTelemetry.shutdown();
      await workerTelemetry.shutdown();
      otlpServer.close();
      providerServer.close();
    }
  });

  it('enforces usage quota, idempotency, conflict, and unknown != 0 (P07.4)', async () => {
    const ledger = new PgUsageLedgerRepository(apiConn.db);

    const first = await ledger.reserveUsage({
      accountId: 'acct_beta',
      idempotencyKey: 'idem-beta-1',
      operation: 'cv_draft',
      requestedUnits: 100,
      quotaLimit: 150,
      pricingVersion: '2026-12-02',
      payloadHash: 'hash-1',
      now: clock.now(),
    });
    const retry = await ledger.reserveUsage({
      accountId: 'acct_beta',
      idempotencyKey: 'idem-beta-1',
      operation: 'cv_draft',
      requestedUnits: 100,
      quotaLimit: 150,
      pricingVersion: '2026-12-02',
      payloadHash: 'hash-1',
      now: clock.now(),
    });
    expect(retry.id).toBe(first.id);

    await expect(
      ledger.reserveUsage({
        accountId: 'acct_beta',
        idempotencyKey: 'idem-beta-1',
        operation: 'cv_draft',
        requestedUnits: 100,
        quotaLimit: 150,
        pricingVersion: '2026-12-02',
        payloadHash: 'hash-different',
      }),
    ).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });

    await expect(
      ledger.reserveUsage({
        accountId: 'acct_beta',
        idempotencyKey: 'idem-beta-over',
        operation: 'cv_draft',
        requestedUnits: 60,
        quotaLimit: 150,
        pricingVersion: '2026-12-02',
        payloadHash: 'hash-over',
      }),
    ).rejects.toMatchObject({ code: 'QUOTA_EXCEEDED' });

    const unknownEvent = await ledger.reconcileUsage({
      accountId: 'acct_beta',
      reservationId: first.id,
      idempotencyKey: 'idem-reconcile-unknown-1',
      provider: 'synthetic-stub',
      model: 'synth-v1',
      pricingVersion: '2026-12-02',
      now: clock.now(),
    });
    const duplicateReconcile = await ledger.reconcileUsage({
      accountId: 'acct_beta',
      reservationId: first.id,
      idempotencyKey: 'idem-reconcile-unknown-1',
      provider: 'synthetic-stub',
      model: 'synth-v1',
      pricingVersion: '2026-12-02',
      now: clock.now(),
    });

    expect(duplicateReconcile.id).toBe(unknownEvent.id);
    expect(unknownEvent.measurementState).toBe('unknown');
    expect(unknownEvent.totalUnits).toBeNull();
  });

  it('serializes concurrent reserveUsage capacity races and supports releaseUsage + ownership checks (P07.4)', async () => {
    const ledger = new PgUsageLedgerRepository(apiConn.db);

    await apiConn.db
      .insert(accounts)
      .values({
        id: 'acct_race',
        slug: 'synth-race',
        displayName: 'Synthetic Race Account',
        email: 'race-synth@example.invalid',
        status: 'active',
        fixtureVersion: '1.0.0',
        createdAt: clock.now(),
        updatedAt: clock.now(),
      })
      .onConflictDoNothing();

    const outcomes = await Promise.allSettled([
      ledger.reserveUsage({
        accountId: 'acct_race',
        idempotencyKey: 'idem-race-1',
        operation: 'cv_draft',
        requestedUnits: 80,
        quotaLimit: 120,
        pricingVersion: '2026-12-02',
        payloadHash: 'hash-race-1',
        now: clock.now(),
      }),
      ledger.reserveUsage({
        accountId: 'acct_race',
        idempotencyKey: 'idem-race-2',
        operation: 'cv_draft',
        requestedUnits: 80,
        quotaLimit: 120,
        pricingVersion: '2026-12-02',
        payloadHash: 'hash-race-2',
        now: clock.now(),
      }),
    ]);

    const fulfilled = outcomes.filter(
      (o): o is PromiseFulfilledResult<Awaited<ReturnType<PgUsageLedgerRepository['reserveUsage']>>> =>
        o.status === 'fulfilled',
    );
    const rejected = outcomes.filter((o): o is PromiseRejectedResult => o.status === 'rejected');

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect(rejected[0]?.reason).toMatchObject({ code: 'QUOTA_EXCEEDED' });

    const winner = fulfilled[0]!.value;

    // Release frees reserved capacity for a subsequent reservation
    const released = await ledger.releaseUsage({
      accountId: 'acct_race',
      reservationId: winner.id,
      now: clock.now(),
    });
    expect(released.status).toBe('released');

    // Releasing an already-released reservation is idempotent
    const releasedAgain = await ledger.releaseUsage({
      accountId: 'acct_race',
      reservationId: winner.id,
      now: clock.now(),
    });
    expect(releasedAgain.status).toBe('released');

    // Reconciling a released reservation fails with VERSION_CONFLICT
    await expect(
      ledger.reconcileUsage({
        accountId: 'acct_race',
        reservationId: winner.id,
        idempotencyKey: 'idem-reconcile-after-release',
        provider: 'synthetic-stub',
        model: 'synth-v1',
        pricingVersion: '2026-12-02',
        now: clock.now(),
      }),
    ).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });

    // Freed capacity allows a new 80-unit reservation within quotaLimit=120
    const nextRes = await ledger.reserveUsage({
      accountId: 'acct_race',
      idempotencyKey: 'idem-race-after-release',
      operation: 'cv_draft',
      requestedUnits: 80,
      quotaLimit: 120,
      pricingVersion: '2026-12-02',
      payloadHash: 'hash-race-3',
      now: clock.now(),
    });
    expect(nextRes.status).toBe('reserved');

    // Cross-account and nonexistent reservationId are rejected with NOT_FOUND
    await expect(
      ledger.reconcileUsage({
        accountId: 'acct_alpha',
        reservationId: nextRes.id,
        idempotencyKey: 'idem-cross-account-reconcile',
        provider: 'synthetic-stub',
        model: 'synth-v1',
        pricingVersion: '2026-12-02',
      }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });

    await expect(
      ledger.reconcileUsage({
        accountId: 'acct_race',
        reservationId: 'res_nonexistent',
        idempotencyKey: 'idem-nonexistent-reconcile',
        provider: 'synthetic-stub',
        model: 'synth-v1',
        pricingVersion: '2026-12-02',
      }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });

    // Reconcile the valid reservation, then verify releaseUsage rejects with VERSION_CONFLICT
    await ledger.reconcileUsage({
      accountId: 'acct_race',
      reservationId: nextRes.id,
      idempotencyKey: 'idem-reconcile-valid-race',
      provider: 'synthetic-stub',
      model: 'synth-v1',
      inputTokens: 40,
      outputTokens: 10,
      pricingVersion: '2026-12-02',
      now: clock.now(),
    });

    await expect(
      ledger.releaseUsage({
        accountId: 'acct_race',
        reservationId: nextRes.id,
      }),
    ).rejects.toMatchObject({ code: 'VERSION_CONFLICT' });
  });

  it('commits atomic audit + business write, fails closed on canary/audit error, and serves masked views (P07.5)', async () => {
    const auditRepo = new PgAuditTrailRepository(apiConn.db);
    const opsRepo = new PgOperatorMaskedQueryRepository(apiConn.db);

    const { result, auditEvent } = await auditRepo.executeWithMandatoryAudit(
      {
        accountId: 'acct_alpha',
        actorRole: 'user',
        action: 'synthetic_item.create',
        targetType: 'synthetic_item',
        targetId: 'item_audited_1',
        outcome: 'succeeded',
        requestId: 'req-aud-1',
        maskedPayload: {
          label: 'Audited Item',
          email: 'hidden.user@example.invalid',
        },
        now: clock.now(),
      },
      async (tx) => {
        const [inserted] = await tx
          .insert(syntheticItems)
          .values({
            id: 'item_audited_1',
            accountId: 'acct_alpha',
            sequence: 99,
            label: 'Audited Item',
            fixtureVersion: '1.0.0',
            createdAt: clock.now(),
          })
          .returning();
        return inserted;
      },
    );

    expect(result?.id).toBe('item_audited_1');
    expect(auditEvent.maskedPayload.email).toBe('[REDACTED]');

    // Negative: invalid account FK on audit_events fails closed and rolls back synthetic_items insert
    await expect(
      auditRepo.executeWithMandatoryAudit(
        {
          accountId: 'acct_nonexistent_fk',
          actorRole: 'user',
          action: 'synthetic_item.create',
          targetType: 'synthetic_item',
          targetId: 'item_rollback_audit_1',
          outcome: 'succeeded',
          maskedPayload: { label: 'Should Rollback' },
        },
        async (tx) => {
          await tx.insert(syntheticItems).values({
            id: 'item_rollback_audit_1',
            accountId: 'acct_alpha',
            sequence: 100,
            label: 'Should Rollback',
            fixtureVersion: '1.0.0',
            createdAt: clock.now(),
          });
        },
      ),
    ).rejects.toBeInstanceOf(SafeAppError);

    const rolledBack = await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx
        .select()
        .from(syntheticItems)
        .where(eq(syntheticItems.id, 'item_rollback_audit_1')),
    );
    expect(rolledBack).toHaveLength(0);

    // Operator masked views never return raw accountId
    const maskedAudits = await opsRepo.queryMaskedAuditEvents({ accountId: 'acct_alpha' });
    expect(maskedAudits.length).toBeGreaterThanOrEqual(1);
    expect(maskedAudits[0]?.accountIdMasked).toBe('acct_***ha');
    expect(JSON.stringify(maskedAudits)).not.toContain('acct_alpha');
    expect(JSON.stringify(maskedAudits)).not.toContain('hidden.user@example.invalid');

    const maskedUsage = await opsRepo.queryMaskedUsageEvents({ accountId: 'acct_alpha' });
    expect(maskedUsage.length).toBeGreaterThanOrEqual(1);
    expect(maskedUsage[0]?.accountIdMasked).toBe('acct_***ha');
    expect(JSON.stringify(maskedUsage)).not.toContain('acct_alpha');

    const rawAuditCount = await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx.select().from(auditEvents),
    );
    expect(rawAuditCount.length).toBeGreaterThanOrEqual(1);
  });

  it('isolates unreachable OTLP collector and bounded queue without crashing caller (P07.8)', async () => {
    const deadPort = await getFreePort();
    const telemetry = createTelemetryRuntime({
      serviceName: 'otlp-failure-test',
      otlpEndpoint: `http://127.0.0.1:${deadPort}/v1/traces`,
      maxQueueSize: 2,
      maxExportBatchSize: 2,
      exportTimeoutMillis: 200,
    });

    await telemetry.withTraceSpan('span.1', async () => 'ok');
    await telemetry.withTraceSpan('span.2', async () => 'ok');
    await telemetry.withTraceSpan('span.3', async () => 'ok');

    await expect(telemetry.forceFlush()).resolves.toBeUndefined();
    const stats = telemetry.getStats();
    expect(stats.enqueued).toBe(2);
    expect(stats.dropped).toBe(1);
    expect(stats.exportFailures).toBeGreaterThanOrEqual(1);
    await telemetry.shutdown();
  });
});
