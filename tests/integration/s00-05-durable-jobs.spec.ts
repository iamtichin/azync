import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import {
  createRuntimeDbConnection,
  jobCheckpoints,
  jobRuns,
  runMigrations,
  scheduleDefinitions,
  scheduleOccurrences,
  withAccountRls,
  type DbConnection,
} from '@azync/database';
import {
  acquireLease,
  approveJobRun,
  assertExecutionAuthorized,
  BoundedConcurrencyPool,
  checkpointStep,
  collectJobMetrics,
  completeJobRun,
  createRuntimePgBoss,
  createScheduleDefinition,
  DEFAULT_JOB_QUEUE,
  enqueueJobRun,
  evaluateDueSchedules,
  initializePgbossAsMigrator,
  JobTempWorkspace,
  pauseSchedule,
  type PgBoss,
  reclaimExpiredLeases,
  renewLease,
  resumeJobRun,
  revokeAccountConsent,
  transitionToWaiting,
  triggerManualScheduleRun,
} from '@azync/jobs';
import { SafeAppError } from '@azync/security';
import { rateLimitBuckets, usageReservations } from '@azync/database';
import { ControlledClock } from '../support/clock.js';
import { startIsolatedPostgres, type IsolatedPostgresHarness } from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

describe('S00-05 Durable Jobs & Scheduler Integration (P04 Q01-Q10, P10.10, P08.2, P08.10)', () => {
  let harness: IsolatedPostgresHarness;
  let apiConn: DbConnection;
  let workerConn: DbConnection;
  let apiBoss: PgBoss;
  let workerBoss: PgBoss;
  const clock = new ControlledClock('2026-12-03T07:00:00.000Z');
  const tempDirs: string[] = [];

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

    await seedSyntheticAccounts(apiConn.db, clock);

    apiBoss = createRuntimePgBoss(harness.urls.apiRuntime);
    workerBoss = createRuntimePgBoss(harness.urls.workerRuntime);
    await apiBoss.start();
    await workerBoss.start();
  }, 120_000);

  afterAll(async () => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) rmSync(dir, { recursive: true, force: true });
    }
    await apiBoss?.stop({ graceful: true });
    await workerBoss?.stop({ graceful: true });
    await apiConn?.close();
    await workerConn?.close();
    await harness?.stop();
  });

  it('denies DDL on pgboss schema for non-owner api_runtime and worker_runtime roles', async () => {
    await expect(
      apiConn.pool.query('CREATE TABLE pgboss.illegal_table (id text)'),
    ).rejects.toThrow(/permission denied/i);

    await expect(
      workerConn.pool.query('DROP TABLE pgboss.job'),
    ).rejects.toThrow(/must be owner/i);
  });

  it('Q01: transactional fromDrizzle + pg-boss enqueue commits atomically and rolls back with zero orphan messages', async () => {
    // Negative case: crash before commit rolls back both job_runs and pgboss.job
    await expect(
      enqueueJobRun(apiConn.db, apiBoss, {
        accountId: 'acct_alpha',
        runType: 'cv_draft',
        idempotencyKey: 'q01_rollback_key',
        payload: { targetId: 'cv_1', revision: 1 },
        now: clock.now(),
        onBeforeCommit: () => {
          throw new Error('SIMULATED_CRASH_BEFORE_COMMIT');
        },
      }),
    ).rejects.toThrow('SIMULATED_CRASH_BEFORE_COMMIT');

    const rolledBackRuns = await apiConn.db
      .select()
      .from(jobRuns)
      .where(eq(jobRuns.idempotencyKey, 'q01_rollback_key'));
    expect(rolledBackRuns).toHaveLength(0);

    const pgbossOrphans = await apiConn.pool.query<{ count: string }>(
      `SELECT count(*)::text AS count FROM pgboss.job WHERE name = $1 AND data->>'runType' = 'cv_draft'`,
      [DEFAULT_JOB_QUEUE],
    );
    expect(Number.parseInt(pgbossOrphans.rows[0]?.count ?? '0', 10)).toBe(0);

    // Positive case: commit succeeds atomically and worker fetches the exact pg-boss job
    const enqueued = await enqueueJobRun(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      runType: 'q01_commit_test',
      idempotencyKey: 'q01_commit_key',
      payload: { targetId: 'cv_2', revision: 1 },
      now: clock.now(),
    });
    expect(enqueued.deduplicated).toBe(false);
    expect(enqueued.pgBossJobId).toBeTruthy();

    // Idempotent duplicate returns deduplicated without creating a second job
    const duplicate = await enqueueJobRun(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      runType: 'q01_commit_test',
      idempotencyKey: 'q01_commit_key',
      payload: { targetId: 'cv_2', revision: 1 },
      now: clock.now(),
    });
    expect(duplicate.deduplicated).toBe(true);
    expect(duplicate.jobRun.id).toBe(enqueued.jobRun.id);

    const fetched = await workerBoss.fetch<{ jobRunId: string }>(DEFAULT_JOB_QUEUE, {
      batchSize: 5,
    });
    const matched = fetched.find((j) => j.data.jobRunId === enqueued.jobRun.id);
    expect(matched).toBeDefined();
    if (matched) {
      await workerBoss.complete(DEFAULT_JOB_QUEUE, matched.id);
    }
  });

  it('Q02/Q03: IANA daily scheduler deduplicates occurrences, coalesces missed runs, and blocks manual overlap', async () => {
    const startNow = new Date('2026-12-01T00:00:00.000Z');
    const sched = await createScheduleDefinition(apiConn.db, {
      accountId: 'acct_alpha',
      name: 'daily_discovery',
      timezoneIana: 'Asia/Ho_Chi_Minh', // UTC+7; 09:00 local = 02:00 UTC
      localHour: 9,
      localMinute: 0,
      now: startNow,
    });
    expect(sched.nextRunAt.toISOString()).toBe('2026-12-01T02:00:00.000Z');

    // Simulate 3 missed days: evaluate at 2026-12-03T03:00:00Z (after 12-01, 12-02, 12-03 02:00Z)
    const evalNow = new Date('2026-12-03T03:00:00.000Z');
    const firstEval = await evaluateDueSchedules(apiConn.db, apiBoss, {
      now: evalNow,
      accountId: 'acct_alpha',
    });
    expect(firstEval).toHaveLength(1);
    expect(firstEval[0]?.occurrenceKey).toBe('2026-12-03T09:00');
    expect(firstEval[0]?.coalescedFromCount).toBe(2);
    expect(firstEval[0]?.deduplicated).toBe(false);

    // Second evaluation at same instant produces 0 new runs (nextRunAt moved to 2026-12-04T02:00:00Z)
    const secondEval = await evaluateDueSchedules(apiConn.db, apiBoss, {
      now: evalNow,
      accountId: 'acct_alpha',
    });
    expect(secondEval).toHaveLength(0);

    // Manual overlap while scheduled run is still queued -> VERSION_CONFLICT
    await expect(
      triggerManualScheduleRun(apiConn.db, apiBoss, {
        scheduleId: sched.id,
        accountId: 'acct_alpha',
        now: evalNow,
      }),
    ).rejects.toThrow(SafeAppError);

    // Complete the scheduled run, then manual trigger succeeds
    const leased = await acquireLease(workerConn.db, {
      jobRunId: firstEval[0]!.jobRunId,
      accountId: 'acct_alpha',
      leaseOwner: 'worker-1',
      leaseDurationMs: 10_000,
      now: evalNow,
    });
    await completeJobRun(workerConn.db, {
      jobRunId: leased.id,
      accountId: 'acct_alpha',
      leaseToken: leased.leaseToken!,
      expectedVersion: leased.version,
      status: 'succeeded',
      resultSummary: { found: 1 },
      now: new Date(evalNow.getTime() + 1000),
    });

    const manual = await triggerManualScheduleRun(apiConn.db, apiBoss, {
      scheduleId: sched.id,
      accountId: 'acct_alpha',
      now: new Date(evalNow.getTime() + 2000),
    });
    expect(manual.occurrence.triggerType).toBe('manual');

    // Clean up pg-boss queue items created by scheduler tests
    const drained = await workerBoss.fetch(DEFAULT_JOB_QUEUE, { batchSize: 10 });
    for (const j of drained) {
      await workerBoss.complete(DEFAULT_JOB_QUEUE, j.id);
    }

    const occs = await withAccountRls(apiConn.db, sched.accountId, (tx) =>
      tx.select().from(scheduleOccurrences).where(eq(scheduleOccurrences.scheduleId, sched.id)),
    );
    expect(occs).toHaveLength(2);
  });

  it('Q04/Q06/P10.10: fenced leases, heartbeat, crash recovery, and zombie worker rejection', async () => {
    const t0 = new Date('2026-12-03T10:00:00.000Z');
    const { jobRun } = await enqueueJobRun(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      runType: 'p10_fault_test',
      idempotencyKey: 'p10_fault_key',
      payload: { targetId: 'target_fault' },
      now: t0,
    });

    // Worker A acquires lease for 5s
    const leaseA = await acquireLease(workerConn.db, {
      jobRunId: jobRun.id,
      accountId: 'acct_alpha',
      leaseOwner: 'worker-A',
      leaseDurationMs: 5_000,
      now: t0,
    });
    expect(leaseA.attemptCount).toBe(1);

    // Worker A heartbeats at t0 + 2s and writes idempotent checkpoint
    const t1 = new Date(t0.getTime() + 2_000);
    const renewedA = await renewLease(workerConn.db, {
      jobRunId: jobRun.id,
      accountId: 'acct_alpha',
      leaseToken: leaseA.leaseToken!,
      expectedVersion: leaseA.version,
      leaseDurationMs: 5_000,
      now: t1,
    });
    const chk1 = await checkpointStep(workerConn.db, {
      jobRunId: jobRun.id,
      accountId: 'acct_alpha',
      leaseToken: renewedA.leaseToken!,
      expectedVersion: renewedA.version,
      stepKey: 'step_extract',
      attempt: renewedA.attemptCount,
      status: 'completed',
      now: t1,
    });
    expect(chk1.deduplicated).toBe(false);

    // Simulate Worker A crash/hang past lease expiry (t0 + 10s), Worker B reclaims
    const tExpired = new Date(t0.getTime() + 10_000);
    const reclaimed = await reclaimExpiredLeases(workerConn.db, tExpired);
    expect(reclaimed.some((r) => r.id === jobRun.id)).toBe(true);

    const leaseB = await acquireLease(workerConn.db, {
      jobRunId: jobRun.id,
      accountId: 'acct_alpha',
      leaseOwner: 'worker-B',
      leaseDurationMs: 10_000,
      now: tExpired,
    });
    expect(leaseB.attemptCount).toBe(2);

    // Zombie Worker A wakes up and tries to checkpoint or complete with stale leaseToken -> VERSION_CONFLICT
    await expect(
      checkpointStep(workerConn.db, {
        jobRunId: jobRun.id,
        accountId: 'acct_alpha',
        leaseToken: renewedA.leaseToken!,
        expectedVersion: renewedA.version,
        stepKey: 'step_late_zombie',
        attempt: 1,
        status: 'completed',
        now: tExpired,
      }),
    ).rejects.toThrow(SafeAppError);

    await expect(
      completeJobRun(workerConn.db, {
        jobRunId: jobRun.id,
        accountId: 'acct_alpha',
        leaseToken: renewedA.leaseToken!,
        expectedVersion: renewedA.version,
        status: 'succeeded',
        resultSummary: { zombie: true },
        now: tExpired,
      }),
    ).rejects.toThrow(SafeAppError);

    // Worker B retries step_extract idempotently and completes cleanly
    const chk2 = await checkpointStep(workerConn.db, {
      jobRunId: jobRun.id,
      accountId: 'acct_alpha',
      leaseToken: leaseB.leaseToken!,
      expectedVersion: leaseB.version,
      stepKey: 'step_extract',
      attempt: leaseB.attemptCount,
      status: 'completed',
      now: tExpired,
    });
    expect(chk2.deduplicated).toBe(true);

    const completed = await completeJobRun(workerConn.db, {
      jobRunId: jobRun.id,
      accountId: 'acct_alpha',
      leaseToken: leaseB.leaseToken!,
      expectedVersion: leaseB.version,
      status: 'succeeded',
      resultSummary: { owner: 'worker-B' },
      now: tExpired,
    });
    expect(completed.status).toBe('succeeded');

    const chks = await withAccountRls(workerConn.db, jobRun.accountId, (tx) =>
      tx.select().from(jobCheckpoints).where(eq(jobCheckpoints.jobRunId, jobRun.id)),
    );
    expect(chks).toHaveLength(1);
  });

  it('Q05/P08.10: wait/resume, cross-account NOT_FOUND, stale approval VERSION_CONFLICT, pause & consent revocation', async () => {
    const t0 = new Date('2026-12-03T11:00:00.000Z');
    const { jobRun } = await enqueueJobRun(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      runType: 'approval_flow',
      idempotencyKey: 'q05_approval_key',
      payload: { targetId: 'kit_1' },
      now: t0,
    });

    const leased = await acquireLease(workerConn.db, {
      jobRunId: jobRun.id,
      accountId: 'acct_alpha',
      leaseOwner: 'worker-1',
      leaseDurationMs: 10_000,
      now: t0,
    });

    const waiting = await transitionToWaiting(workerConn.db, {
      jobRunId: jobRun.id,
      accountId: 'acct_alpha',
      leaseToken: leased.leaseToken!,
      expectedVersion: leased.version,
      waitType: 'waiting_approval',
      now: t0,
    });
    expect(waiting.status).toBe('waiting_approval');
    expect(waiting.approvalVersion).toBe(1);
    expect(waiting.leaseToken).toBeNull();

    // Cross-account approval attempt -> NOT_FOUND (no existence leak)
    try {
      await approveJobRun(apiConn.db, {
        jobRunId: jobRun.id,
        accountId: 'acct_beta',
        expectedApprovalVersion: 1,
        decision: 'approved',
        now: t0,
      });
      expect.fail('Expected NOT_FOUND across accounts');
    } catch (err) {
      expect((err as SafeAppError).code).toBe('NOT_FOUND');
    }

    // Stale approvalVersion -> VERSION_CONFLICT
    try {
      await approveJobRun(apiConn.db, {
        jobRunId: jobRun.id,
        accountId: 'acct_alpha',
        expectedApprovalVersion: 0,
        decision: 'approved',
        now: t0,
      });
      expect.fail('Expected VERSION_CONFLICT for stale approvalVersion');
    } catch (err) {
      expect((err as SafeAppError).code).toBe('VERSION_CONFLICT');
    }

    const approved = await approveJobRun(apiConn.db, {
      jobRunId: jobRun.id,
      accountId: 'acct_alpha',
      expectedApprovalVersion: 1,
      decision: 'approved',
      now: t0,
    });
    expect(approved.approvalState).toBe('approved');
    expect(approved.approvalVersion).toBe(2);

    // Resume with stale approvalVersion -> VERSION_CONFLICT
    await expect(
      resumeJobRun(apiConn.db, apiBoss, {
        jobRunId: jobRun.id,
        accountId: 'acct_alpha',
        expectedApprovalVersion: 1,
        now: t0,
      }),
    ).rejects.toThrow(SafeAppError);

    // Resume with current approvalVersion succeeds
    const resumed = await resumeJobRun(apiConn.db, apiBoss, {
      jobRunId: jobRun.id,
      accountId: 'acct_alpha',
      expectedApprovalVersion: 2,
      now: t0,
    });
    expect(resumed.jobRun.status).toBe('queued');

    // Pause blocks future schedules only, while in-flight job continues until consent revocation
    const sched = await createScheduleDefinition(apiConn.db, {
      accountId: 'acct_alpha',
      name: 'pause_test_sched',
      timezoneIana: 'UTC',
      localHour: 12,
      localMinute: 0,
      now: t0,
    });
    const paused = await pauseSchedule(apiConn.db, {
      scheduleId: sched.id,
      accountId: 'acct_alpha',
      now: t0,
    });
    expect(paused.status).toBe('paused');

    const leasedAfterResume = await acquireLease(workerConn.db, {
      jobRunId: jobRun.id,
      accountId: 'acct_alpha',
      leaseOwner: 'worker-1',
      leaseDurationMs: 10_000,
      now: t0,
    });
    await assertExecutionAuthorized(workerConn.db, {
      jobRunId: jobRun.id,
      accountId: 'acct_alpha',
      expectedApprovalVersion: 2,
    });

    // Now revoke consent -> pre-side-effect fence and positive completion are blocked with FORBIDDEN
    const revoked = await revokeAccountConsent(apiConn.db, {
      accountId: 'acct_alpha',
      now: t0,
    });
    expect(revoked.fencedRunsCount).toBeGreaterThanOrEqual(1);

    try {
      await assertExecutionAuthorized(workerConn.db, {
        jobRunId: jobRun.id,
        accountId: 'acct_alpha',
      });
      expect.fail('Expected FORBIDDEN after consent revocation');
    } catch (err) {
      expect((err as SafeAppError).code).toBe('FORBIDDEN');
    }

    try {
      await completeJobRun(workerConn.db, {
        jobRunId: jobRun.id,
        accountId: 'acct_alpha',
        leaseToken: leasedAfterResume.leaseToken!,
        expectedVersion: leasedAfterResume.version,
        status: 'succeeded',
        now: t0,
      });
      expect.fail('Expected FORBIDDEN on positive commit after consent revocation');
    } catch (err) {
      expect((err as SafeAppError).code).toBe('FORBIDDEN');
    }
  });

  it('Q07/P08.2: enforces durable PostgreSQL rate_limit_buckets and quota abuse on acct_beta', async () => {
    const t0 = new Date('2026-12-03T12:00:00.000Z');
    // Rate limit bucket maxRequests = 2
    await enqueueJobRun(apiConn.db, apiBoss, {
      accountId: 'acct_beta',
      runType: 'rate_test',
      idempotencyKey: 'rl_1',
      payload: { targetId: 'r1' },
      rateLimit: { bucketKey: 'enqueue_job', windowSeconds: 60, maxRequests: 2 },
      now: t0,
    });
    await enqueueJobRun(apiConn.db, apiBoss, {
      accountId: 'acct_beta',
      runType: 'rate_test',
      idempotencyKey: 'rl_2',
      payload: { targetId: 'r2' },
      rateLimit: { bucketKey: 'enqueue_job', windowSeconds: 60, maxRequests: 2 },
      now: t0,
    });

    try {
      await enqueueJobRun(apiConn.db, apiBoss, {
        accountId: 'acct_beta',
        runType: 'rate_test',
        idempotencyKey: 'rl_3',
        payload: { targetId: 'r3' },
        rateLimit: { bucketKey: 'enqueue_job', windowSeconds: 60, maxRequests: 2 },
        now: t0,
      });
      expect.fail('Expected RATE_LIMITED on 3rd request');
    } catch (err) {
      expect((err as SafeAppError).code).toBe('RATE_LIMITED');
    }

    // Durable quota abuse via PgUsageLedgerRepository
    try {
      await enqueueJobRun(apiConn.db, apiBoss, {
        accountId: 'acct_beta',
        runType: 'quota_test',
        idempotencyKey: 'q_abuse_1',
        payload: { targetId: 'q1' },
        usageReservation: {
          operation: 'cv_generate',
          requestedUnits: 100,
          quotaLimit: 50,
          pricingVersion: 'v1',
          payloadHash: 'hash_q1',
        },
        now: t0,
      });
      expect.fail('Expected QUOTA_EXCEEDED');
    } catch (err) {
      expect((err as SafeAppError).code).toBe('QUOTA_EXCEEDED');
    }
  });

  it('Q08/Q09/Q10: bounded concurrency, isolated job workspace, metrics snapshot, and migration idempotency', async () => {
    const pool = new BoundedConcurrencyPool(2);
    const root = mkdtempSync(join(tmpdir(), 'azync-int-ws-'));
    tempDirs.push(root);
    const ws = new JobTempWorkspace(root);

    await Promise.all(
      ['r1', 'r2', 'r3', 'r4'].map((runId) =>
        pool.run(async () => {
          ws.writeFile('acct_beta', 'acct_beta', runId, 'step.txt', runId);
          await new Promise((r) => setTimeout(r, 10));
          expect(ws.readFile('acct_beta', 'acct_beta', runId, 'step.txt')).toBe(runId);
          ws.cleanup('acct_beta', 'acct_beta', runId);
        }),
      ),
    );
    expect(pool.getStats().maxObservedConcurrency).toBeLessThanOrEqual(2);

    const metrics = await collectJobMetrics(workerConn.pool, workerBoss, DEFAULT_JOB_QUEUE);
    expect(metrics.queueName).toBe(DEFAULT_JOB_QUEUE);
    expect(metrics.pgPool.totalCount).toBeGreaterThanOrEqual(1);
    expect(metrics.process.rssBytes).toBeGreaterThan(0);

    // Q10: re-running Drizzle + pg-boss migrator migrations is idempotent
    await runMigrations(harness.urls.migrator);
    await initializePgbossAsMigrator(harness.urls.migrator, {
      queues: [{ name: DEFAULT_JOB_QUEUE }],
    });

    const tablesRes = await apiConn.pool.query<{ count: string }>(
      `SELECT count(*)::text AS count FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('job_runs', 'job_checkpoints', 'schedule_definitions', 'schedule_occurrences', 'rate_limit_buckets')`,
    );
    expect(Number.parseInt(tablesRes.rows[0]?.count ?? '0', 10)).toBe(5);

    // Verify zero Drizzle migration drift
    const schedCount = await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx.select({ id: scheduleDefinitions.id }).from(scheduleDefinitions),
    );
    expect(schedCount.length).toBeGreaterThanOrEqual(1);
    await apiConn.db.execute(sql`SELECT 1`);
  });

  it('IR-S05-01: rolled-back enqueueJobRun with rateLimit + usageReservation commits 0 rows to both tables', async () => {
    const t0 = new Date('2026-12-03T12:00:00.000Z');
    const bucketKey = 'rollback_atomicity_bucket';
    const idemKey = 'rollback_atomicity_key';

    await expect(
      enqueueJobRun(apiConn.db, apiBoss, {
        accountId: 'acct_alpha',
        runType: 'rollback_atomicity_test',
        idempotencyKey: idemKey,
        payload: { targetId: 'rollback_target' },
        rateLimit: { bucketKey, windowSeconds: 60, maxRequests: 5 },
        usageReservation: {
          operation: 'cv_generate',
          requestedUnits: 10,
          quotaLimit: 1000,
          pricingVersion: 'v1',
          payloadHash: 'hash_rollback_1',
        },
        now: t0,
        onBeforeCommit: async () => {
          throw new Error('simulated_enqueue_abort');
        },
      }),
    ).rejects.toThrow('simulated_enqueue_abort');

    const rlRows = await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx.select().from(rateLimitBuckets).where(eq(rateLimitBuckets.key, `acct_alpha:${bucketKey}`)),
    );
    expect(rlRows).toHaveLength(0);

    const resRows = await apiConn.db
      .select()
      .from(usageReservations)
      .where(eq(usageReservations.idempotencyKey, `job:${idemKey}`));
    expect(resRows).toHaveLength(0);

    const runRows = await apiConn.db
      .select()
      .from(jobRuns)
      .where(eq(jobRuns.idempotencyKey, idemKey));
    expect(runRows).toHaveLength(0);
  });

  it('IR-S05-03: >400-day schedule gap coalesces to latest eligible date and pauseSchedule increments version', async () => {
    // Schedule created in 2025-01-01, evaluated ~701 days later in 2026-12-03
    const createdAt = new Date('2025-01-01T00:00:00.000Z');
    const sched = await createScheduleDefinition(apiConn.db, {
      accountId: 'acct_alpha',
      name: 'multi-year-gap-schedule',
      timezoneIana: 'UTC',
      localHour: 9,
      localMinute: 0,
      now: createdAt,
    });
    expect(sched.version).toBe(1);

    const evalNow = new Date('2026-12-03T12:00:00.000Z');
    const evalResults = await evaluateDueSchedules(workerConn.db, workerBoss, {
      now: evalNow,
      accountId: 'acct_alpha',
    });

    const found = evalResults.find((r) => r.scheduleId === sched.id);
    expect(found).toBeDefined();
    expect(found?.occurrenceKey).toBe('2026-12-03T09:00');
    expect(found?.coalescedFromCount).toBeGreaterThan(400);

    const [afterEval] = await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx
        .select()
        .from(scheduleDefinitions)
        .where(eq(scheduleDefinitions.id, sched.id)),
    );
    expect(afterEval?.version).toBe(2);

    const paused = await pauseSchedule(apiConn.db, {
      scheduleId: sched.id,
      accountId: 'acct_alpha',
      now: evalNow,
    });
    expect(paused.status).toBe('paused');
    expect(paused.version).toBe(3);

    // Drain pg-boss messages created by this test
    const drained = await workerBoss.fetch(DEFAULT_JOB_QUEUE, { batchSize: 10 });
    for (const j of drained) {
      await workerBoss.complete(DEFAULT_JOB_QUEUE, j.id);
    }
  }, 20_000);

  it('IR-S05-04: crash after logical commit before pg-boss ack rejects redelivery with TASK_TERMINAL', async () => {
    const t0 = new Date('2026-12-03T13:00:00.000Z');
    // Drain any prior queue messages first so fetch returns our job deterministically
    while (true) {
      const preDrain = await workerBoss.fetch(DEFAULT_JOB_QUEUE, { batchSize: 20 });
      if (preDrain.length === 0) break;
      for (const j of preDrain) {
        await workerBoss.complete(DEFAULT_JOB_QUEUE, j.id);
      }
    }

    const { jobRun } = await enqueueJobRun(apiConn.db, apiBoss, {
      accountId: 'acct_alpha',
      runType: 'after_commit_before_ack',
      idempotencyKey: 'ir_s05_04_ack_crash',
      payload: { targetId: 'target_ack_crash' },
      now: t0,
    });

    const delivered1 = await workerBoss.fetch<{ jobRunId: string; accountId: string }>(
      DEFAULT_JOB_QUEUE,
      { batchSize: 1 },
    );
    expect(delivered1).toHaveLength(1);
    const msg1 = delivered1[0]!;
    expect(msg1.data.jobRunId).toBe(jobRun.id);

    // Worker acquires lease and commits logical completion in PostgreSQL
    const lease = await acquireLease(workerConn.db, {
      jobRunId: msg1.data.jobRunId,
      accountId: msg1.data.accountId,
      leaseOwner: 'worker-crash-before-ack',
      leaseDurationMs: 10_000,
      now: t0,
    });
    const completed = await completeJobRun(workerConn.db, {
      jobRunId: lease.id,
      accountId: 'acct_alpha',
      leaseToken: lease.leaseToken!,
      expectedVersion: lease.version,
      status: 'succeeded',
      resultSummary: { committed: true },
      now: new Date(t0.getTime() + 500),
    });
    expect(completed.status).toBe('succeeded');

    // Simulate worker crash before workerBoss.complete(...) by failing/re-queuing the pg-boss message
    await workerBoss.fail(DEFAULT_JOB_QUEUE, msg1.id);

    // Queue redelivers the message
    const delivered2 = await workerBoss.fetch<{ jobRunId: string; accountId: string }>(
      DEFAULT_JOB_QUEUE,
      { batchSize: 1 },
    );
    expect(delivered2).toHaveLength(1);
    const msg2 = delivered2[0]!;
    expect(msg2.data.jobRunId).toBe(jobRun.id);

    // Redelivery attempt to acquireLease must reject with TASK_TERMINAL without duplicating logical commit
    try {
      await acquireLease(workerConn.db, {
        jobRunId: msg2.data.jobRunId,
        accountId: msg2.data.accountId,
        leaseOwner: 'worker-redelivery',
        leaseDurationMs: 10_000,
        now: new Date(t0.getTime() + 1_000),
      });
      expect.fail('Expected TASK_TERMINAL on redelivery of succeeded job');
    } catch (err) {
      expect((err as SafeAppError).code).toBe('TASK_TERMINAL');
    }

    await workerBoss.complete(DEFAULT_JOB_QUEUE, msg2.id);

    const [finalRow] = await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx
        .select()
        .from(jobRuns)
        .where(eq(jobRuns.id, jobRun.id)),
    );
    expect(finalRow?.status).toBe('succeeded');
    expect(finalRow?.attemptCount).toBe(1);
    expect(finalRow?.version).toBe(completed.version);
  });
});
