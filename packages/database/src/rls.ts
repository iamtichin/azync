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
