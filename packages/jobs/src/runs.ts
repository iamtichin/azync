import { randomUUID } from 'node:crypto';
import { and, eq, gt, isNull, lte, or, sql } from 'drizzle-orm';
import { fromDrizzle, type PgBoss } from 'pg-boss';
import {
  accounts,
  deletionLedger,
  jobCheckpoints,
  jobRuns,
  scheduleDefinitions,
  setAccountRlsInTx,
  withAccountRls,
  type AzyncDatabase,
  type JobCheckpointRow,
  type JobRunRow,
} from '@azync/database';
import { PgUsageLedgerRepository, SafeAppError } from '@azync/security';
import { DEFAULT_JOB_QUEUE } from './pgboss.js';
import { validateJobPayloadAllowlist } from './payload.js';
import { enforceRateLimit } from './rate-limit.js';

export type AzyncTx = Parameters<Parameters<AzyncDatabase['transaction']>[0]>[0];

export async function assertAccountActiveAndNotDeletedInTx(
  tx: AzyncTx,
  accountId: string,
): Promise<void> {
  const [ledger] = await tx
    .select({ accountId: deletionLedger.accountId })
    .from(deletionLedger)
    .where(eq(deletionLedger.accountId, accountId))
    .limit(1);

  if (ledger) {
    throw new SafeAppError('FORBIDDEN', 'Account is deleted or pending deletion');
  }

  const [account] = await tx
    .select({ status: accounts.status })
    .from(accounts)
    .where(eq(accounts.id, accountId))
    .limit(1);

  if (!account || account.status !== 'active') {
    throw new SafeAppError('FORBIDDEN', 'Account is not active');
  }
}

export interface EnqueueJobRunInput {
  id?: string;
  accountId: string;
  runType: string;
  idempotencyKey: string;
  payload: Record<string, unknown>;
  maxPayloadBytes?: number;
  maxAttempts?: number;
  approvalVersion?: number;
  approvalState?: 'none' | 'pending' | 'approved' | 'stale' | 'rejected';
  consentVersion?: number;
  queueName?: string;
  rateLimit?: {
    bucketKey: string;
    windowSeconds: number;
    maxRequests: number;
  };
  usageReservation?: {
    operation: string;
    requestedUnits: number;
    quotaLimit: number;
    pricingVersion: string;
    payloadHash: string;
  };
  now?: Date;
  onBeforeCommit?: (tx: AzyncTx, jobRun: JobRunRow) => Promise<void> | void;
}

export interface EnqueueJobRunResult {
  jobRun: JobRunRow;
  pgBossJobId: string | null;
  deduplicated: boolean;
}

/**
 * Send a minimal IDs/versions-only payload to `pg-boss` inside an existing Drizzle transaction.
 */
export async function sendJobRunInTransaction(
  tx: AzyncTx,
  boss: PgBoss,
  jobRun: Pick<JobRunRow, 'id' | 'accountId' | 'runType' | 'version' | 'approvalVersion' | 'consentVersion'>,
  queueName: string = DEFAULT_JOB_QUEUE,
  singletonKey?: string,
): Promise<string | null> {
  return boss.send(
    queueName,
    {
      jobRunId: jobRun.id,
      accountId: jobRun.accountId,
      runType: jobRun.runType,
      version: jobRun.version,
      approvalVersion: jobRun.approvalVersion,
      consentVersion: jobRun.consentVersion,
    },
    {
      db: fromDrizzle(tx, sql),
      singletonKey: singletonKey ?? `${jobRun.accountId}:${jobRun.id}:v${jobRun.version}`,
    },
  );
}

/**
 * Atomically persist a `job_runs` record and enqueue a `pg-boss` job inside a single
 * Drizzle transaction using `fromDrizzle(tx, sql)` (Q01: zero dual-dispatch / no orphan).
 */
export async function enqueueJobRun(
  db: AzyncDatabase,
  boss: PgBoss,
  input: EnqueueJobRunInput,
): Promise<EnqueueJobRunResult> {
  const now = input.now ?? new Date();
  const validatedPayload = validateJobPayloadAllowlist(input.payload, input.maxPayloadBytes);
  const queueName = input.queueName ?? DEFAULT_JOB_QUEUE;

  if (!input.idempotencyKey.trim()) {
    throw new SafeAppError('VALIDATION_FAILED', 'idempotencyKey is required');
  }

  return db.transaction(async (tx) => {
    await setAccountRlsInTx(tx, input.accountId);
    await assertAccountActiveAndNotDeletedInTx(tx, input.accountId);
    const [existing] = await tx
      .select()
      .from(jobRuns)
      .where(
        and(
          eq(jobRuns.accountId, input.accountId),
          eq(jobRuns.idempotencyKey, input.idempotencyKey),
        ),
      );

    if (existing) {
      return { jobRun: existing, pgBossJobId: null, deduplicated: true };
    }

    if (input.rateLimit) {
      await enforceRateLimit(tx, {
        accountId: input.accountId,
        bucketKey: input.rateLimit.bucketKey,
        windowSeconds: input.rateLimit.windowSeconds,
        maxRequests: input.rateLimit.maxRequests,
        now,
      });
    }

    if (input.usageReservation) {
      const usageRepo = new PgUsageLedgerRepository(tx);
      await usageRepo.reserveUsageInTx(tx, {
        accountId: input.accountId,
        idempotencyKey: `job:${input.idempotencyKey}`,
        operation: input.usageReservation.operation,
        requestedUnits: input.usageReservation.requestedUnits,
        quotaLimit: input.usageReservation.quotaLimit,
        pricingVersion: input.usageReservation.pricingVersion,
        payloadHash: input.usageReservation.payloadHash,
        traceId: validatedPayload.traceId ?? null,
        now,
      });
    }

    const jobRunId = input.id ?? `run_${randomUUID()}`;
    const [inserted] = await tx
      .insert(jobRuns)
      .values({
        id: jobRunId,
        accountId: input.accountId,
        runType: input.runType,
        status: 'queued',
        version: 1,
        idempotencyKey: input.idempotencyKey,
        attemptCount: 0,
        maxAttempts: input.maxAttempts ?? 3,
        approvalVersion: input.approvalVersion ?? 0,
        approvalState: input.approvalState ?? 'none',
        consentVersion: input.consentVersion ?? 1,
        payloadAllowlist: validatedPayload,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    if (!inserted) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Failed to insert job_runs row');
    }

    const pgBossJobId = await sendJobRunInTransaction(
      tx,
      boss,
      inserted,
      queueName,
      `${input.accountId}:${input.idempotencyKey}`,
    );

    if (input.onBeforeCommit) {
      await input.onBeforeCommit(tx, inserted);
    }

    return { jobRun: inserted, pgBossJobId, deduplicated: false };
  });
}

export interface AcquireLeaseInput {
  jobRunId: string;
  accountId: string;
  leaseOwner: string;
  leaseDurationMs: number;
  now?: Date;
}

/**
 * Acquire a fenced execution lease on a queued or expired-lease `job_runs` row (Q04 / Q06).
 */
export async function acquireLease(db: AzyncDatabase, input: AcquireLeaseInput): Promise<JobRunRow> {
  const now = input.now ?? new Date();
  if (!Number.isInteger(input.leaseDurationMs) || input.leaseDurationMs <= 0) {
    throw new SafeAppError('VALIDATION_FAILED', 'leaseDurationMs must be positive');
  }
  const leaseExpiresAt = new Date(now.getTime() + input.leaseDurationMs);
  const leaseToken = `lease_${randomUUID()}`;

  return db.transaction(async (tx) => {
    await setAccountRlsInTx(tx, input.accountId);
    await assertAccountActiveAndNotDeletedInTx(tx, input.accountId);
    const [current] = await tx
      .select()
      .from(jobRuns)
      .where(and(eq(jobRuns.id, input.jobRunId), eq(jobRuns.accountId, input.accountId)))
      .for('update');

    if (!current) {
      throw new SafeAppError('NOT_FOUND', 'Job run not found');
    }
    if (current.consentRevokedAt !== null) {
      throw new SafeAppError('FORBIDDEN', 'Account consent has been revoked');
    }
    if (
      current.status === 'succeeded' ||
      current.status === 'partial' ||
      current.status === 'failed' ||
      current.status === 'cancelled'
    ) {
      throw new SafeAppError('TASK_TERMINAL', `Job run is in terminal status "${current.status}"`);
    }
    if (current.status === 'waiting_input' || current.status === 'waiting_approval') {
      throw new SafeAppError('APPROVAL_REQUIRED', `Job run is waiting ("${current.status}")`);
    }
    if (current.attemptCount >= current.maxAttempts) {
      throw new SafeAppError('TASK_TERMINAL', 'Job run exceeded maxAttempts');
    }
    if (
      current.status === 'running' &&
      current.leaseExpiresAt !== null &&
      current.leaseExpiresAt.getTime() > now.getTime()
    ) {
      throw new SafeAppError('VERSION_CONFLICT', 'Job run currently holds an active lease');
    }

    const [updated] = await tx
      .update(jobRuns)
      .set({
        status: 'running',
        leaseOwner: input.leaseOwner,
        leaseToken,
        leaseExpiresAt,
        heartbeatAt: now,
        attemptCount: current.attemptCount + 1,
        version: current.version + 1,
        updatedAt: now,
      })
      .where(and(eq(jobRuns.id, current.id), eq(jobRuns.version, current.version)))
      .returning();

    if (!updated) {
      throw new SafeAppError('VERSION_CONFLICT', 'Concurrent lease acquisition conflict');
    }
    return updated;
  });
}

export interface RenewLeaseInput {
  jobRunId: string;
  accountId: string;
  leaseToken: string;
  expectedVersion: number;
  leaseDurationMs: number;
  now?: Date;
}

/**
 * Renew an active lease verifying `leaseToken`, `version`, and non-expired `leaseExpiresAt` (Q04).
 */
export async function renewLease(db: AzyncDatabase, input: RenewLeaseInput): Promise<JobRunRow> {
  const now = input.now ?? new Date();
  const leaseExpiresAt = new Date(now.getTime() + input.leaseDurationMs);

  const [updated] = await withAccountRls(db, input.accountId, (tx) =>
    tx
      .update(jobRuns)
      .set({
        leaseExpiresAt,
        heartbeatAt: now,
        version: input.expectedVersion + 1,
        updatedAt: now,
      })
      .where(
        and(
          eq(jobRuns.id, input.jobRunId),
          eq(jobRuns.accountId, input.accountId),
          eq(jobRuns.status, 'running'),
          eq(jobRuns.leaseToken, input.leaseToken),
          eq(jobRuns.version, input.expectedVersion),
          gt(jobRuns.leaseExpiresAt, now),
          isNull(jobRuns.consentRevokedAt),
        ),
      )
      .returning(),
  );

  if (!updated) {
    throw new SafeAppError('VERSION_CONFLICT', 'Stale or expired lease cannot be renewed');
  }
  return updated;
}

export interface CheckpointStepInput {
  jobRunId: string;
  accountId: string;
  leaseToken: string;
  expectedVersion: number;
  stepKey: string;
  attempt: number;
  status: string;
  artifactPath?: string | null;
  now?: Date;
}

/**
 * Record an idempotent step checkpoint fenced by active leaseToken + version (Q04 / Q06 / P10.10).
 */
export async function checkpointStep(
  db: AzyncDatabase,
  input: CheckpointStepInput,
): Promise<{ checkpoint: JobCheckpointRow; deduplicated: boolean }> {
  const now = input.now ?? new Date();

  return db.transaction(async (tx) => {
    await setAccountRlsInTx(tx, input.accountId);
    await assertAccountActiveAndNotDeletedInTx(tx, input.accountId);
    const [run] = await tx
      .select()
      .from(jobRuns)
      .where(and(eq(jobRuns.id, input.jobRunId), eq(jobRuns.accountId, input.accountId)))
      .for('update');

    if (!run) {
      throw new SafeAppError('NOT_FOUND', 'Job run not found');
    }
    if (run.consentRevokedAt !== null) {
      throw new SafeAppError('FORBIDDEN', 'Account consent revoked; checkpoint blocked');
    }
    if (
      run.status !== 'running' ||
      run.leaseToken !== input.leaseToken ||
      run.version !== input.expectedVersion ||
      run.leaseExpiresAt === null ||
      run.leaseExpiresAt.getTime() <= now.getTime()
    ) {
      throw new SafeAppError(
        'VERSION_CONFLICT',
        'Fenced checkpoint rejected: stale leaseToken, version, or expired lease',
      );
    }

    const [existing] = await tx
      .select()
      .from(jobCheckpoints)
      .where(
        and(
          eq(jobCheckpoints.jobRunId, input.jobRunId),
          eq(jobCheckpoints.stepKey, input.stepKey),
        ),
      );

    if (existing) {
      return { checkpoint: existing, deduplicated: true };
    }

    const [inserted] = await tx
      .insert(jobCheckpoints)
      .values({
        id: `chk_${randomUUID()}`,
        jobRunId: input.jobRunId,
        accountId: input.accountId,
        stepKey: input.stepKey,
        attempt: input.attempt,
        status: input.status,
        artifactPath: input.artifactPath ?? null,
        createdAt: now,
      })
      .returning();

    if (!inserted) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Failed to insert job checkpoint');
    }
    return { checkpoint: inserted, deduplicated: false };
  });
}

export interface CompleteJobRunInput {
  jobRunId: string;
  accountId: string;
  leaseToken: string;
  expectedVersion: number;
  status: 'succeeded' | 'partial' | 'failed' | 'cancelled';
  resultSummary?: Record<string, unknown> | null;
  errorCode?: string | null;
  now?: Date;
}

/**
 * Fenced completion of a job run (Q04 / Q06 / P08.10 / P10.10).
 * Rejects zombie workers with stale `leaseToken` or `version`, and blocks positive commits
 * if account consent was revoked.
 */
export async function completeJobRun(
  db: AzyncDatabase,
  input: CompleteJobRunInput,
): Promise<JobRunRow> {
  const now = input.now ?? new Date();

  return db.transaction(async (tx) => {
    await setAccountRlsInTx(tx, input.accountId);
    await assertAccountActiveAndNotDeletedInTx(tx, input.accountId);
    const [run] = await tx
      .select()
      .from(jobRuns)
      .where(and(eq(jobRuns.id, input.jobRunId), eq(jobRuns.accountId, input.accountId)))
      .for('update');

    if (!run) {
      throw new SafeAppError('NOT_FOUND', 'Job run not found');
    }
    if (
      (input.status === 'succeeded' || input.status === 'partial') &&
      run.consentRevokedAt !== null
    ) {
      throw new SafeAppError('FORBIDDEN', 'Consent revoked; positive job commit blocked');
    }
    if (
      run.status !== 'running' ||
      run.leaseToken !== input.leaseToken ||
      run.version !== input.expectedVersion ||
      run.leaseExpiresAt === null ||
      run.leaseExpiresAt.getTime() <= now.getTime()
    ) {
      throw new SafeAppError(
        'VERSION_CONFLICT',
        'Zombie completion rejected: stale leaseToken, version, or expired lease',
      );
    }

    const [updated] = await tx
      .update(jobRuns)
      .set({
        status: input.status,
        leaseOwner: null,
        leaseToken: null,
        leaseExpiresAt: null,
        resultSummary: input.resultSummary ?? null,
        errorCode: input.errorCode ?? null,
        version: run.version + 1,
        updatedAt: now,
        completedAt: now,
      })
      .where(and(eq(jobRuns.id, run.id), eq(jobRuns.version, run.version)))
      .returning();

    if (!updated) {
      throw new SafeAppError('VERSION_CONFLICT', 'Concurrent completion conflict');
    }
    return updated;
  });
}

export interface TransitionToWaitingInput {
  jobRunId: string;
  accountId: string;
  leaseToken: string;
  expectedVersion: number;
  waitType: 'waiting_input' | 'waiting_approval';
  now?: Date;
}

/**
 * Transition `running` -> `waiting_input` | `waiting_approval`, releasing the worker lease (Q05).
 */
export async function transitionToWaiting(
  db: AzyncDatabase,
  input: TransitionToWaitingInput,
): Promise<JobRunRow> {
  const now = input.now ?? new Date();

  const [updated] = await withAccountRls(db, input.accountId, (tx) =>
    tx
      .update(jobRuns)
      .set({
        status: input.waitType,
        approvalState: input.waitType === 'waiting_approval' ? 'pending' : 'none',
        approvalVersion:
          input.waitType === 'waiting_approval' ? sql`${jobRuns.approvalVersion} + 1` : jobRuns.approvalVersion,
        leaseOwner: null,
        leaseToken: null,
        leaseExpiresAt: null,
        version: input.expectedVersion + 1,
        updatedAt: now,
      })
      .where(
        and(
          eq(jobRuns.id, input.jobRunId),
          eq(jobRuns.accountId, input.accountId),
          eq(jobRuns.status, 'running'),
          eq(jobRuns.leaseToken, input.leaseToken),
          eq(jobRuns.version, input.expectedVersion),
          gt(jobRuns.leaseExpiresAt, now),
        ),
      )
      .returning(),
  );

  if (!updated) {
    throw new SafeAppError('VERSION_CONFLICT', 'Cannot transition to waiting: stale lease or version');
  }
  return updated;
}

export interface ApproveJobRunInput {
  jobRunId: string;
  accountId: string;
  expectedApprovalVersion: number;
  decision: 'approved' | 'rejected';
  now?: Date;
}

/**
 * Record an approval/rejection decision fenced by account ownership and `approvalVersion` (Q05 / P08.10).
 */
export async function approveJobRun(
  db: AzyncDatabase,
  input: ApproveJobRunInput,
): Promise<JobRunRow> {
  const now = input.now ?? new Date();

  return db.transaction(async (tx) => {
    await setAccountRlsInTx(tx, input.accountId);
    await assertAccountActiveAndNotDeletedInTx(tx, input.accountId);
    const [run] = await tx
      .select()
      .from(jobRuns)
      .where(and(eq(jobRuns.id, input.jobRunId), eq(jobRuns.accountId, input.accountId)))
      .for('update');

    if (!run) {
      throw new SafeAppError('NOT_FOUND', 'Job run not found');
    }
    if (run.consentRevokedAt !== null) {
      throw new SafeAppError('FORBIDDEN', 'Consent revoked; approval rejected');
    }
    if (run.status !== 'waiting_approval') {
      throw new SafeAppError('VERSION_CONFLICT', `Job run is not waiting_approval ("${run.status}")`);
    }
    if (run.approvalVersion !== input.expectedApprovalVersion) {
      throw new SafeAppError('VERSION_CONFLICT', 'Stale approvalVersion');
    }

    const nextStatus = input.decision === 'rejected' ? 'cancelled' : run.status;
    const [updated] = await tx
      .update(jobRuns)
      .set({
        approvalState: input.decision,
        approvalVersion: run.approvalVersion + 1,
        status: nextStatus,
        version: run.version + 1,
        updatedAt: now,
        completedAt: input.decision === 'rejected' ? now : null,
      })
      .where(and(eq(jobRuns.id, run.id), eq(jobRuns.version, run.version)))
      .returning();

    if (!updated) {
      throw new SafeAppError('VERSION_CONFLICT', 'Concurrent approval conflict');
    }
    return updated;
  });
}

/**
 * Revoke consent for an account: fences all non-terminal `job_runs` and revokes active schedules (P08.10).
 */
export async function revokeAccountConsent(
  db: AzyncDatabase,
  input: { accountId: string; now?: Date },
): Promise<{ fencedRunsCount: number; revokedSchedulesCount: number }> {
  const now = input.now ?? new Date();

  return db.transaction(async (tx) => {
    await setAccountRlsInTx(tx, input.accountId);
    const updatedRuns = await tx
      .update(jobRuns)
      .set({
        consentRevokedAt: now,
        consentVersion: sql`${jobRuns.consentVersion} + 1`,
        updatedAt: now,
      })
      .where(
        and(
          eq(jobRuns.accountId, input.accountId),
          or(
            eq(jobRuns.status, 'queued'),
            eq(jobRuns.status, 'running'),
            eq(jobRuns.status, 'waiting_input'),
            eq(jobRuns.status, 'waiting_approval'),
          ),
        ),
      )
      .returning({ id: jobRuns.id });

    const updatedSchedules = await tx
      .update(scheduleDefinitions)
      .set({
        status: 'revoked',
        version: sql`${scheduleDefinitions.version} + 1`,
        updatedAt: now,
      })
      .where(
        and(
          eq(scheduleDefinitions.accountId, input.accountId),
          or(eq(scheduleDefinitions.status, 'active'), eq(scheduleDefinitions.status, 'paused')),
        ),
      )
      .returning({ id: scheduleDefinitions.id });

    return {
      fencedRunsCount: updatedRuns.length,
      revokedSchedulesCount: updatedSchedules.length,
    };
  });
}

export interface ResumeJobRunInput {
  jobRunId: string;
  accountId: string;
  expectedApprovalVersion?: number;
  expectedConsentVersion?: number;
  queueName?: string;
  now?: Date;
}

/**
 * Resume a waiting job run into `queued` + `pg-boss` enqueue inside one transaction,
 * enforcing ownership, non-revoked consent, and approval version fences (Q05 / P08.10).
 */
export async function resumeJobRun(
  db: AzyncDatabase,
  boss: PgBoss,
  input: ResumeJobRunInput,
): Promise<{ jobRun: JobRunRow; pgBossJobId: string | null }> {
  const now = input.now ?? new Date();
  const queueName = input.queueName ?? DEFAULT_JOB_QUEUE;

  return db.transaction(async (tx) => {
    await setAccountRlsInTx(tx, input.accountId);
    await assertAccountActiveAndNotDeletedInTx(tx, input.accountId);
    const [run] = await tx
      .select()
      .from(jobRuns)
      .where(and(eq(jobRuns.id, input.jobRunId), eq(jobRuns.accountId, input.accountId)))
      .for('update');

    if (!run) {
      throw new SafeAppError('NOT_FOUND', 'Job run not found');
    }
    if (run.consentRevokedAt !== null) {
      throw new SafeAppError('FORBIDDEN', 'Account consent revoked; resume denied');
    }
    if (
      input.expectedConsentVersion !== undefined &&
      run.consentVersion !== input.expectedConsentVersion
    ) {
      throw new SafeAppError('VERSION_CONFLICT', 'Stale consentVersion');
    }
    if (run.status === 'waiting_approval') {
      if (run.approvalState !== 'approved') {
        throw new SafeAppError('APPROVAL_REQUIRED', 'Approval is required before resuming');
      }
      if (
        input.expectedApprovalVersion !== undefined &&
        run.approvalVersion !== input.expectedApprovalVersion
      ) {
        throw new SafeAppError('VERSION_CONFLICT', 'Stale approvalVersion');
      }
    } else if (run.status !== 'waiting_input') {
      throw new SafeAppError('VERSION_CONFLICT', `Job run cannot be resumed from "${run.status}"`);
    }

    const [updated] = await tx
      .update(jobRuns)
      .set({
        status: 'queued',
        version: run.version + 1,
        updatedAt: now,
      })
      .where(and(eq(jobRuns.id, run.id), eq(jobRuns.version, run.version)))
      .returning();

    if (!updated) {
      throw new SafeAppError('VERSION_CONFLICT', 'Concurrent resume conflict');
    }

    const pgBossJobId = await sendJobRunInTransaction(
      tx,
      boss,
      updated,
      queueName,
      `${updated.accountId}:${updated.id}:v${updated.version}`,
    );

    return { jobRun: updated, pgBossJobId };
  });
}

/**
 * Re-verify ownership, non-revoked consent, and approval version immediately before
 * executing an external side effect or final commit (Q05 / P08.10).
 */
export async function assertExecutionAuthorized(
  db: AzyncDatabase,
  input: {
    jobRunId: string;
    accountId: string;
    expectedApprovalVersion?: number;
    expectedConsentVersion?: number;
  },
): Promise<JobRunRow> {
  const [run] = await withAccountRls(db, input.accountId, async (tx) => {
    await assertAccountActiveAndNotDeletedInTx(tx, input.accountId);
    return tx
      .select()
      .from(jobRuns)
      .where(and(eq(jobRuns.id, input.jobRunId), eq(jobRuns.accountId, input.accountId)));
  });

  if (!run) {
    throw new SafeAppError('NOT_FOUND', 'Job run not found');
  }
  if (run.consentRevokedAt !== null) {
    throw new SafeAppError('FORBIDDEN', 'Account consent revoked; external side effect blocked');
  }
  if (
    input.expectedConsentVersion !== undefined &&
    run.consentVersion !== input.expectedConsentVersion
  ) {
    throw new SafeAppError('VERSION_CONFLICT', 'Stale consentVersion before side effect');
  }
  if (
    input.expectedApprovalVersion !== undefined &&
    run.approvalVersion !== input.expectedApprovalVersion
  ) {
    throw new SafeAppError('VERSION_CONFLICT', 'Stale approvalVersion before side effect');
  }
  return run;
}

/**
 * Reclaim expired running leases back to `queued` (for recovery tests / supervisor).
 */
export async function reclaimExpiredLeases(
  db: AzyncDatabase,
  now: Date = new Date(),
  accountId?: string,
): Promise<JobRunRow[]> {
  if (accountId) {
    return withAccountRls(db, accountId, async (tx) => {
      await assertAccountActiveAndNotDeletedInTx(tx, accountId);
      return tx
        .update(jobRuns)
        .set({
          status: 'queued',
          leaseOwner: null,
          leaseToken: null,
          leaseExpiresAt: null,
          version: sql`${jobRuns.version} + 1`,
          updatedAt: now,
        })
        .where(
          and(
            eq(jobRuns.accountId, accountId),
            eq(jobRuns.status, 'running'),
            lte(jobRuns.leaseExpiresAt, now),
          ),
        )
        .returning();
    });
  }

  const activeAccounts = await db
    .select({ id: accounts.id })
    .from(accounts)
    .leftJoin(deletionLedger, eq(accounts.id, deletionLedger.accountId))
    .where(and(eq(accounts.status, 'active'), isNull(deletionLedger.accountId)));

  const reclaimed: JobRunRow[] = [];
  for (const acct of activeAccounts) {
    const rows = await withAccountRls(db, acct.id, (tx) =>
      tx
        .update(jobRuns)
        .set({
          status: 'queued',
          leaseOwner: null,
          leaseToken: null,
          leaseExpiresAt: null,
          version: sql`${jobRuns.version} + 1`,
          updatedAt: now,
        })
        .where(
          and(
            eq(jobRuns.accountId, acct.id),
            eq(jobRuns.status, 'running'),
            lte(jobRuns.leaseExpiresAt, now),
          ),
        )
        .returning(),
    );
    reclaimed.push(...rows);
  }
  return reclaimed;
}
