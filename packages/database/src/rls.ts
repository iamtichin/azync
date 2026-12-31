import { createHash } from 'node:crypto';
import { sql } from 'drizzle-orm';
import type { AzyncDatabase } from './client.js';

export function computePushClaimHash(kind: 'token' | 'fid', value: string): string {
  return createHash('sha256').update(`${kind}:${value}`, 'utf8').digest('hex');
}

export type AzyncDbTransaction = Parameters<Parameters<AzyncDatabase['transaction']>[0]>[0];

export const RLS_ENABLED_TABLES = [
  'usage_reservations',
  'usage_events',
  'audit_events',
  'job_runs',
  'schedule_definitions',
  'cv_drafts',
  'cv_revisions',
  'cv_artifacts',
  'document_kits',
  'job_observations',
  'synthetic_items',
  'account_encrypted_payloads',
  'agent_form_checkpoints',
  'agent_tool_executions',
  'job_checkpoints',
  'schedule_occurrences',
  'rate_limit_buckets',
  'discovery_runs',
  'device_bindings',
  'notifications',
  'notification_deliveries',
  'account_onboarding_states',
  'career_profiles',
  'profile_skills',
  'profile_projects',
  'profile_experiences',
  'saved_jobs',
] as const;

export async function setAccountRlsInTx(
  tx: AzyncDbTransaction,
  accountId: string,
): Promise<void> {
  const trimmed = typeof accountId === 'string' ? accountId.trim() : '';
  if (!trimmed) {
    throw new Error('accountId is required for transaction-scoped RLS');
  }
  await tx.execute(sql`SELECT set_config('app.account_id', ${trimmed}, true)`);
}

export async function withAccountRls<T>(
  db: AzyncDatabase,
  accountId: string,
  fn: (tx: AzyncDbTransaction) => Promise<T>,
): Promise<T> {
  const trimmed = typeof accountId === 'string' ? accountId.trim() : '';
  if (!trimmed) {
    throw new Error('accountId is required for transaction-scoped RLS');
  }
  return db.transaction(async (tx) => {
    await setAccountRlsInTx(tx, trimmed);
    return fn(tx);
  });
}

export const withTenantTransaction = withAccountRls;

export interface GlobalObservabilitySummary {
  queuedJobs: number;
  runningJobs: number;
  failedJobs: number;
  staleLeases: number;
  oldestQueueLagSec: number;
  latestHeartbeatAt: Date | null;
  outboxPending: number;
  outboxFailed: number;
  outboxDeadLetters: number;
  oldestOutboxLagSec: number;
}

/**
 * Read global (cross-tenant) aggregate job and outbox metrics via the
 * `SECURITY DEFINER` function `public.azync_global_observability_summary`.
 * Returns a single aggregate row with zero PII, account IDs, or row IDs.
 */
export async function readGlobalObservabilitySummary(
  db: AzyncDatabase | AzyncDbTransaction,
  now: Date = new Date(),
): Promise<GlobalObservabilitySummary> {
  const result = await db.execute(
    sql`SELECT
      queued_jobs,
      running_jobs,
      failed_jobs,
      stale_leases,
      oldest_queue_lag_sec,
      latest_heartbeat_at,
      outbox_pending,
      outbox_failed,
      outbox_dead_letters,
      oldest_outbox_lag_sec
    FROM public.azync_global_observability_summary(${now.toISOString()}::timestamptz)`,
  );
  const row = (result.rows?.[0] ?? {}) as Record<string, unknown>;
  const rawHb = row.latest_heartbeat_at;
  const latestHeartbeatAt =
    rawHb instanceof Date
      ? rawHb
      : typeof rawHb === 'string' && rawHb.length > 0
        ? new Date(rawHb)
        : null;

  return {
    queuedJobs: Number(row.queued_jobs ?? 0),
    runningJobs: Number(row.running_jobs ?? 0),
    failedJobs: Number(row.failed_jobs ?? 0),
    staleLeases: Number(row.stale_leases ?? 0),
    oldestQueueLagSec: Number(row.oldest_queue_lag_sec ?? 0),
    latestHeartbeatAt:
      latestHeartbeatAt && !Number.isNaN(latestHeartbeatAt.getTime()) ? latestHeartbeatAt : null,
    outboxPending: Number(row.outbox_pending ?? 0),
    outboxFailed: Number(row.outbox_failed ?? 0),
    outboxDeadLetters: Number(row.outbox_dead_letters ?? 0),
    oldestOutboxLagSec: Number(row.oldest_outbox_lag_sec ?? 0),
  };
}
