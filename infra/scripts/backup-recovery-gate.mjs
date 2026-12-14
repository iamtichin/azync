import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { SafeAppError } from '@azync/security';

export const REQUIRED_RECOVERY_CHECKS = [
  'manifest_and_checksums',
  'roles_and_force_rls',
  'aead_keyring_unwrap',
  'deletion_tombstone_reconcile',
  'revoked_sessions_intact',
];

export const RecoveryGateStateSchema = z
  .object({
    v: z.literal(1),
    status: z.enum(['PENDING', 'FAILED', 'VERIFIED']),
    backupId: z.string().trim().min(1),
    rpoTimestamp: z.string().datetime(),
    verifiedAt: z.string().datetime().nullable(),
    failureReason: z.string().nullable(),
    checks: z.object({
      manifest_and_checksums: z.boolean(),
      roles_and_force_rls: z.boolean(),
      aead_keyring_unwrap: z.boolean(),
      deletion_tombstone_reconcile: z.boolean(),
      revoked_sessions_intact: z.boolean(),
    }),
  })
  .strict();

export function writeRecoveryGateState(gateFilePath, state) {
  const parsed = RecoveryGateStateSchema.parse(state);
  mkdirSync(path.dirname(gateFilePath), { recursive: true });
  writeFileSync(gateFilePath, JSON.stringify(parsed, null, 2), 'utf8');
  return parsed;
}

export function initPendingRecoveryGate(gateFilePath, { backupId, rpoTimestamp }) {
  return writeRecoveryGateState(gateFilePath, {
    v: 1,
    status: 'PENDING',
    backupId,
    rpoTimestamp,
    verifiedAt: null,
    failureReason: null,
    checks: {
      manifest_and_checksums: false,
      roles_and_force_rls: false,
      aead_keyring_unwrap: false,
      deletion_tombstone_reconcile: false,
      revoked_sessions_intact: false,
    },
  });
}

export function markFailedRecoveryGate(gateFilePath, { backupId, rpoTimestamp, failureReason, checks }) {
  return writeRecoveryGateState(gateFilePath, {
    v: 1,
    status: 'FAILED',
    backupId,
    rpoTimestamp,
    verifiedAt: null,
    failureReason: String(failureReason || 'Recovery verification failed').slice(0, 240),
    checks: {
      manifest_and_checksums: Boolean(checks?.manifest_and_checksums),
      roles_and_force_rls: Boolean(checks?.roles_and_force_rls),
      aead_keyring_unwrap: Boolean(checks?.aead_keyring_unwrap),
      deletion_tombstone_reconcile: Boolean(checks?.deletion_tombstone_reconcile),
      revoked_sessions_intact: Boolean(checks?.revoked_sessions_intact),
    },
  });
}

export function markVerifiedRecoveryGate(gateFilePath, { backupId, rpoTimestamp, checks }) {
  for (const key of REQUIRED_RECOVERY_CHECKS) {
    if (!checks?.[key]) {
      throw new SafeAppError(
        'FORBIDDEN',
        `Cannot mark recovery gate VERIFIED while check "${key}" is false`,
      );
    }
  }
  return writeRecoveryGateState(gateFilePath, {
    v: 1,
    status: 'VERIFIED',
    backupId,
    rpoTimestamp,
    verifiedAt: new Date().toISOString(),
    failureReason: null,
    checks: {
      manifest_and_checksums: true,
      roles_and_force_rls: true,
      aead_keyring_unwrap: true,
      deletion_tombstone_reconcile: true,
      revoked_sessions_intact: true,
    },
  });
}

/**
 * Fail-closed guard executed before starting any worker after restore.
 * Refuses worker startup unless the recovery gate exists, parses cleanly,
 * has status === 'VERIFIED', and every required check is true.
 */
export function assertWorkerRecoveryGatePassed(gateFilePath) {
  if (typeof gateFilePath !== 'string' || !existsSync(gateFilePath)) {
    throw new SafeAppError(
      'FORBIDDEN',
      'Worker startup blocked: post-restore recovery gate state is missing',
    );
  }
  let raw;
  try {
    raw = JSON.parse(readFileSync(gateFilePath, 'utf8'));
  } catch {
    throw new SafeAppError(
      'FORBIDDEN',
      'Worker startup blocked: post-restore recovery gate state is unreadable',
    );
  }
  const parsed = RecoveryGateStateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new SafeAppError(
      'FORBIDDEN',
      'Worker startup blocked: invalid post-restore recovery gate schema',
    );
  }
  const gate = parsed.data;
  if (gate.status !== 'VERIFIED' || !gate.verifiedAt) {
    throw new SafeAppError(
      'FORBIDDEN',
      `Worker startup blocked: recovery gate status is ${gate.status}`,
    );
  }
  for (const key of REQUIRED_RECOVERY_CHECKS) {
    if (!gate.checks[key]) {
      throw new SafeAppError(
        'FORBIDDEN',
        `Worker startup blocked: recovery check "${key}" has not passed`,
      );
    }
  }
  return gate;
}

export const RevokedSessionRecordSchema = z
  .object({
    v: z.literal(1),
    sessionId: z.string().trim().min(1),
    userId: z.string().trim().min(1),
    revokedAt: z.string().datetime(),
    reason: z.string().trim().min(1).max(64),
  })
  .strict();

/**
 * Reconcile post-RPO revoked Better Auth sessions against a restored database.
 * Prevents sessions that were active at backup time and revoked post-RPO from resurrecting.
 */
export async function reconcileRevokedSessions(pool, rawRecords) {
  if (!Array.isArray(rawRecords)) {
    throw new SafeAppError('VALIDATION_FAILED', 'Revoked session journal must be an array');
  }
  const sessionIds = [];
  for (const raw of rawRecords) {
    const parsed = RevokedSessionRecordSchema.safeParse(raw);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid revoked session journal record');
    }
    sessionIds.push(parsed.data.sessionId);
  }
  if (sessionIds.length === 0) {
    return { journalEntries: 0, deletedCount: 0, remainingCount: 0 };
  }
  const delRes = await pool.query(
    `DELETE FROM auth_session WHERE id = ANY($1::text[]) RETURNING id`,
    [sessionIds],
  );
  const checkRes = await pool.query(
    `SELECT COUNT(*)::int AS cnt FROM auth_session WHERE id = ANY($1::text[])`,
    [sessionIds],
  );
  const remainingCount = Number(checkRes.rows[0]?.cnt ?? 0);
  if (remainingCount !== 0) {
    throw new SafeAppError('FORBIDDEN', 'Failed to purge all post-RPO revoked sessions');
  }
  return {
    journalEntries: sessionIds.length,
    deletedCount: delRes.rowCount ?? delRes.rows.length,
    remainingCount,
  };
}
