import { randomUUID } from 'node:crypto';
import { and, eq, inArray, isNull, lte, sql } from 'drizzle-orm';
import type { PgBoss } from 'pg-boss';
import {
  accounts,
  deletionLedger,
  jobRuns,
  scheduleDefinitions,
  scheduleOccurrences,
  setAccountRlsInTx,
  withAccountRls,
  type AzyncDatabase,
  type JobRunRow,
  type ScheduleDefinitionRow,
  type ScheduleOccurrenceRow,
} from '@azync/database';
import { SafeAppError } from '@azync/security';
import { DEFAULT_JOB_QUEUE } from './pgboss.js';
import { assertAccountActiveAndNotDeletedInTx, sendJobRunInTransaction } from './runs.js';

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(date);
  const map: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = Number.parseInt(part.value, 10);
    }
  }
  return {
    year: map.year ?? 0,
    month: map.month ?? 1,
    day: map.day ?? 1,
    hour: map.hour === 24 ? 0 : (map.hour ?? 0),
    minute: map.minute ?? 0,
    second: map.second ?? 0,
  };
}

function addCalendarDays(year: number, month: number, day: number, deltaDays: number): {
  year: number;
  month: number;
  day: number;
} {
  const d = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

function formatDateKey(year: number, month: number, day: number, hour: number, minute: number): string {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  const hh = String(hour).padStart(2, '0');
  const min = String(minute).padStart(2, '0');
  return `${year}-${mm}-${dd}T${hh}:${min}`;
}

/**
 * Convert a local wall-clock `(year, month, day, hour, minute)` in `timezoneIana` to UTC `Date`.
 * Handles DST spring-forward (non-existent local time advances to first valid instant after gap)
 * and DST fall-back (picks the earlier occurrence).
 */
export function resolveLocalDailyTimeToUtc(
  timezoneIana: string,
  year: number,
  month: number,
  day: number,
  localHour: number,
  localMinute: number,
): Date {
  const targetUtcApprox = Date.UTC(year, month - 1, day, localHour, localMinute, 0, 0);
  // Scan -14h to +14h around UTC approx in 15-minute steps, then refine by minute
  // to reliably handle any IANA timezone offset and DST transition.
  const searchStart = targetUtcApprox - 14 * 3600_000;
  const searchEnd = targetUtcApprox + 14 * 3600_000;

  let firstMatch: number | null = null;
  let firstAfterGap: number | null = null;

  for (let ms = searchStart; ms <= searchEnd; ms += 60_000) {
    const candidate = new Date(ms);
    const p = getZonedParts(candidate, timezoneIana);
    if (p.year === year && p.month === month && p.day === day) {
      if (p.hour === localHour && p.minute === localMinute) {
        firstMatch = ms;
        break;
      }
      if (
        firstAfterGap === null &&
        (p.hour > localHour || (p.hour === localHour && p.minute > localMinute))
      ) {
        firstAfterGap = ms;
      }
    }
  }

  if (firstMatch !== null) {
    return new Date(firstMatch);
  }
  if (firstAfterGap !== null) {
    return new Date(firstAfterGap);
  }
  return new Date(targetUtcApprox);
}

/**
 * Compute the next daily UTC run instant strictly after `afterUtc` in `timezoneIana` (Q02).
 */
export function computeNextDailyRunUtc(params: {
  timezoneIana: string;
  localHour: number;
  localMinute: number;
  afterUtc: Date;
}): Date {
  if (!Number.isInteger(params.localHour) || params.localHour < 0 || params.localHour > 23) {
    throw new SafeAppError('VALIDATION_FAILED', 'localHour must be between 0 and 23');
  }
  if (!Number.isInteger(params.localMinute) || params.localMinute < 0 || params.localMinute > 59) {
    throw new SafeAppError('VALIDATION_FAILED', 'localMinute must be between 0 and 59');
  }
  // Validate timezoneIana
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: params.timezoneIana });
  } catch {
    throw new SafeAppError('VALIDATION_FAILED', `Invalid IANA timezone: ${params.timezoneIana}`);
  }

  const localNow = getZonedParts(params.afterUtc, params.timezoneIana);
  const todayCandidate = resolveLocalDailyTimeToUtc(
    params.timezoneIana,
    localNow.year,
    localNow.month,
    localNow.day,
    params.localHour,
    params.localMinute,
  );
  if (todayCandidate.getTime() > params.afterUtc.getTime()) {
    return todayCandidate;
  }
  const tomorrow = addCalendarDays(localNow.year, localNow.month, localNow.day, 1);
  return resolveLocalDailyTimeToUtc(
    params.timezoneIana,
    tomorrow.year,
    tomorrow.month,
    tomorrow.day,
    params.localHour,
    params.localMinute,
  );
}

export function formatOccurrenceKeyForDate(
  scheduledForUtc: Date,
  timezoneIana: string,
  localHour: number,
  localMinute: number,
): string {
  const parts = getZonedParts(scheduledForUtc, timezoneIana);
  return formatDateKey(parts.year, parts.month, parts.day, localHour, localMinute);
}

export interface CreateScheduleInput {
  id?: string;
  accountId: string;
  name: string;
  timezoneIana: string;
  localHour: number;
  localMinute: number;
  now?: Date;
}

export async function createScheduleDefinition(
  db: AzyncDatabase,
  input: CreateScheduleInput,
): Promise<ScheduleDefinitionRow> {
  const now = input.now ?? new Date();
  const nextRunAt = computeNextDailyRunUtc({
    timezoneIana: input.timezoneIana,
    localHour: input.localHour,
    localMinute: input.localMinute,
    afterUtc: now,
  });

  const [created] = await withAccountRls(db, input.accountId, (tx) =>
    tx
      .insert(scheduleDefinitions)
      .values({
        id: input.id ?? `sched_${randomUUID()}`,
        accountId: input.accountId,
        name: input.name,
        timezoneIana: input.timezoneIana,
        localHour: input.localHour,
        localMinute: input.localMinute,
        status: 'active',
        version: 1,
        nextRunAt,
        createdAt: now,
        updatedAt: now,
      })
      .returning(),
  );

  if (!created) {
    throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Failed to create schedule definition');
  }
  return created;
}

/**
 * Pause a schedule so future occurrences are blocked while already-running jobs continue (Q05).
 */
export async function pauseSchedule(
  db: AzyncDatabase,
  input: { scheduleId: string; accountId: string; now?: Date },
): Promise<ScheduleDefinitionRow> {
  const now = input.now ?? new Date();
  const [updated] = await withAccountRls(db, input.accountId, (tx) =>
    tx
      .update(scheduleDefinitions)
      .set({
        status: 'paused',
        version: sql`${scheduleDefinitions.version} + 1`,
        updatedAt: now,
      })
      .where(
        and(
          eq(scheduleDefinitions.id, input.scheduleId),
          eq(scheduleDefinitions.accountId, input.accountId),
          eq(scheduleDefinitions.status, 'active'),
        ),
      )
      .returning(),
  );

  if (!updated) {
    throw new SafeAppError('NOT_FOUND', 'Active schedule not found');
  }
  return updated;
}

export interface EvaluatedScheduleResult {
  scheduleId: string;
  occurrenceKey: string;
  jobRunId: string;
  pgBossJobId: string | null;
  coalescedFromCount: number;
  deduplicated: boolean;
}

/**
 * Evaluate due active schedules at `now`, coalescing missed intervals to the single latest
 * eligible candidate, deduplicating via unique `(scheduleId, occurrenceKey)`, and atomically
 * persisting `schedule_occurrences` + `job_runs` + `pg-boss` enqueue via `fromDrizzle` (Q02 / Q03).
 */
export async function evaluateDueSchedules(
  db: AzyncDatabase,
  boss: PgBoss,
  input: { now: Date; accountId?: string; queueName?: string },
): Promise<EvaluatedScheduleResult[]> {
  if (!input.accountId) {
    const activeAccounts = await db
      .select({ id: accounts.id })
      .from(accounts)
      .leftJoin(deletionLedger, eq(accounts.id, deletionLedger.accountId))
      .where(and(eq(accounts.status, 'active'), isNull(deletionLedger.accountId)));
    const allResults: EvaluatedScheduleResult[] = [];
    for (const acct of activeAccounts) {
      const perAccount = await evaluateDueSchedules(db, boss, {
        ...input,
        accountId: acct.id,
      });
      allResults.push(...perAccount);
    }
    return allResults;
  }

  const targetAccountId = input.accountId;
  const queueName = input.queueName ?? DEFAULT_JOB_QUEUE;

  return withAccountRls(db, targetAccountId, async (tx) => {
    const whereClause = and(
      eq(scheduleDefinitions.status, 'active'),
      lte(scheduleDefinitions.nextRunAt, input.now),
      eq(scheduleDefinitions.accountId, targetAccountId),
    );

    const dueSchedules = await tx
      .select()
      .from(scheduleDefinitions)
      .where(whereClause)
      .for('update', { skipLocked: true });

    const results: EvaluatedScheduleResult[] = [];

    for (const sched of dueSchedules) {
      // Collect all due instants from sched.nextRunAt up to input.now, keeping only the latest.
      let candidate = sched.nextRunAt;
      let latestEligible = sched.nextRunAt;
      let eligibleCount = 0;

      while (candidate.getTime() <= input.now.getTime()) {
        latestEligible = candidate;
        eligibleCount += 1;

        // Jump near input.now for multi-day/multi-year gaps while preserving exact DST/local-time coalescing
        const jumpAnchor = new Date(input.now.getTime() - 3 * 86_400_000);
        if (jumpAnchor.getTime() > candidate.getTime()) {
          const jumped = computeNextDailyRunUtc({
            timezoneIana: sched.timezoneIana,
            localHour: sched.localHour,
            localMinute: sched.localMinute,
            afterUtc: jumpAnchor,
          });
          if (jumped.getTime() <= input.now.getTime() && jumped.getTime() > candidate.getTime()) {
            const skippedDays = Math.max(
              1,
              Math.round((jumped.getTime() - candidate.getTime()) / 86_400_000),
            );
            eligibleCount += skippedDays - 1;
            candidate = jumped;
            continue;
          }
        }

        candidate = computeNextDailyRunUtc({
          timezoneIana: sched.timezoneIana,
          localHour: sched.localHour,
          localMinute: sched.localMinute,
          afterUtc: candidate,
        });
      }

      const nextFutureRunAt = computeNextDailyRunUtc({
        timezoneIana: sched.timezoneIana,
        localHour: sched.localHour,
        localMinute: sched.localMinute,
        afterUtc: input.now,
      });

      const occurrenceKey = formatOccurrenceKeyForDate(
        latestEligible,
        sched.timezoneIana,
        sched.localHour,
        sched.localMinute,
      );
      const coalescedFromCount = Math.max(0, eligibleCount - 1);

      const [existingOcc] = await tx
        .select()
        .from(scheduleOccurrences)
        .where(
          and(
            eq(scheduleOccurrences.scheduleId, sched.id),
            eq(scheduleOccurrences.occurrenceKey, occurrenceKey),
          ),
        );

      if (existingOcc) {
        await tx
          .update(scheduleDefinitions)
          .set({
            nextRunAt: nextFutureRunAt,
            version: sched.version + 1,
            updatedAt: input.now,
          })
          .where(eq(scheduleDefinitions.id, sched.id));

        results.push({
          scheduleId: sched.id,
          occurrenceKey,
          jobRunId: existingOcc.jobRunId,
          pgBossJobId: null,
          coalescedFromCount: existingOcc.coalescedFromCount,
          deduplicated: true,
        });
        continue;
      }

      const jobRunId = `run_${randomUUID()}`;
      const [insertedRun] = await tx
        .insert(jobRuns)
        .values({
          id: jobRunId,
          accountId: sched.accountId,
          runType: 'scheduled_daily',
          status: 'queued',
          version: 1,
          idempotencyKey: `sched:${sched.id}:${occurrenceKey}`,
          attemptCount: 0,
          maxAttempts: 3,
          approvalVersion: 0,
          approvalState: 'none',
          consentVersion: 1,
          payloadAllowlist: {
            scheduleId: sched.id,
            occurrenceKey,
          },
          createdAt: input.now,
          updatedAt: input.now,
        })
        .returning();

      if (!insertedRun) {
        throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Failed to insert scheduled job run');
      }

      await tx.insert(scheduleOccurrences).values({
        id: `occ_${randomUUID()}`,
        scheduleId: sched.id,
        accountId: sched.accountId,
        occurrenceKey,
        scheduledFor: latestEligible,
        coalescedFromCount,
        triggerType: 'scheduled',
        jobRunId: insertedRun.id,
        createdAt: input.now,
      });

      const pgBossJobId = await sendJobRunInTransaction(
        tx,
        boss,
        insertedRun,
        queueName,
        `sched:${sched.id}:${occurrenceKey}`,
      );

      await tx
        .update(scheduleDefinitions)
        .set({
          nextRunAt: nextFutureRunAt,
          lastEnqueuedAt: input.now,
          lastOccurrenceKey: occurrenceKey,
          version: sched.version + 1,
          updatedAt: input.now,
        })
        .where(eq(scheduleDefinitions.id, sched.id));

      results.push({
        scheduleId: sched.id,
        occurrenceKey,
        jobRunId: insertedRun.id,
        pgBossJobId,
        coalescedFromCount,
        deduplicated: false,
      });
    }

    return results;
  });
}

/**
 * Trigger a manual run for a schedule while preventing concurrent overlap with an already
 * active (`queued` | `running`) scheduled or manual run for that schedule (Q03).
 */
export async function triggerManualScheduleRun(
  db: AzyncDatabase,
  boss: PgBoss,
  input: {
    scheduleId: string;
    accountId: string;
    now: Date;
    occurrenceKey?: string;
    queueName?: string;
  },
): Promise<{ jobRun: JobRunRow; occurrence: ScheduleOccurrenceRow; pgBossJobId: string | null }> {
  const queueName = input.queueName ?? DEFAULT_JOB_QUEUE;

  return db.transaction(async (tx) => {
    await setAccountRlsInTx(tx, input.accountId);
    await assertAccountActiveAndNotDeletedInTx(tx, input.accountId);
    const [sched] = await tx
      .select()
      .from(scheduleDefinitions)
      .where(
        and(
          eq(scheduleDefinitions.id, input.scheduleId),
          eq(scheduleDefinitions.accountId, input.accountId),
        ),
      )
      .for('update');

    if (!sched) {
      throw new SafeAppError('NOT_FOUND', 'Schedule not found');
    }
    if (sched.status === 'revoked') {
      throw new SafeAppError('FORBIDDEN', 'Schedule has been revoked');
    }

    // Prevent concurrent overlap with any active run created by this schedule
    const activeRuns = await tx
      .select({ id: jobRuns.id })
      .from(scheduleOccurrences)
      .innerJoin(jobRuns, eq(scheduleOccurrences.jobRunId, jobRuns.id))
      .where(
        and(
          eq(scheduleOccurrences.scheduleId, sched.id),
          inArray(jobRuns.status, ['queued', 'running', 'waiting_input', 'waiting_approval']),
        ),
      )
      .limit(1);

    if (activeRuns.length > 0) {
      throw new SafeAppError(
        'VERSION_CONFLICT',
        'Manual trigger rejected: concurrent active schedule run already exists',
      );
    }

    const occurrenceKey =
      input.occurrenceKey ??
      `manual:${formatOccurrenceKeyForDate(input.now, sched.timezoneIana, sched.localHour, sched.localMinute)}:${input.now.getTime()}`;

    const jobRunId = `run_${randomUUID()}`;
    const [insertedRun] = await tx
      .insert(jobRuns)
      .values({
        id: jobRunId,
        accountId: sched.accountId,
        runType: 'scheduled_manual',
        status: 'queued',
        version: 1,
        idempotencyKey: `sched:${sched.id}:${occurrenceKey}`,
        attemptCount: 0,
        maxAttempts: 3,
        approvalVersion: 0,
        approvalState: 'none',
        consentVersion: 1,
        payloadAllowlist: {
          scheduleId: sched.id,
          occurrenceKey,
        },
        createdAt: input.now,
        updatedAt: input.now,
      })
      .returning();

    if (!insertedRun) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Failed to insert manual job run');
    }

    const [insertedOcc] = await tx
      .insert(scheduleOccurrences)
      .values({
        id: `occ_${randomUUID()}`,
        scheduleId: sched.id,
        accountId: sched.accountId,
        occurrenceKey,
        scheduledFor: input.now,
        coalescedFromCount: 0,
        triggerType: 'manual',
        jobRunId: insertedRun.id,
        createdAt: input.now,
      })
      .returning();

    if (!insertedOcc) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Failed to insert schedule occurrence');
    }

    const pgBossJobId = await sendJobRunInTransaction(
      tx,
      boss,
      insertedRun,
      queueName,
      `sched:${sched.id}:${occurrenceKey}`,
    );

    return { jobRun: insertedRun, occurrence: insertedOcc, pgBossJobId };
  });
}
