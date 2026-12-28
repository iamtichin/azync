import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdir, open, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { and, asc, eq, inArray, or } from 'drizzle-orm';
import {
  accountEncryptedPayloads,
  accountOnboardingStates,
  accounts,
  agentFormCheckpoints,
  agentToolExecutions,
  auditEvents,
  authAccounts,
  authSessions,
  authUsers,
  authVerifications,
  careerProfiles,
  cvArtifacts,
  cvDrafts,
  cvRevisions,
  deletionLedger,
  deviceBindings,
  devicePushClaims,
  discoveryRuns,
  documentKits,
  jobCheckpoints,
  jobObservations,
  jobRuns,
  notificationDeliveries,
  notifications,
  profileExperiences,
  profileProjects,
  profileSkills,
  rateLimitBuckets,
  savedJobs,
  scheduleDefinitions,
  scheduleOccurrences,
  syntheticItems,
  withAccountRls,
  type AzyncDatabase,
  type DeletionLedgerRow,
} from '@azync/database';
import {
  maskAccountId,
  maskIdentifier,
  redactSensitiveValue,
  SafeAppError,
} from '@azync/security';
import { z } from 'zod';

const SAFE_DELETION_REASON_RE = /^[a-z0-9_-]{1,64}$/i;

export function sanitizeDeletionReason(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (
    trimmed.length > 0 &&
    SAFE_DELETION_REASON_RE.test(trimmed) &&
    redactSensitiveValue(trimmed) === trimmed
  ) {
    return trimmed.toLowerCase();
  }
  return 'user_requested';
}

function accountDigest16(accountId: string): string {
  return createHash('sha256').update(accountId, 'utf8').digest('hex').slice(0, 16);
}

export function buildDeletedAccountEmail(accountId: string): string {
  return `deleted+${accountDigest16(accountId)}@deleted.invalid`;
}

export function buildDeletedAccountSlug(accountId: string): string {
  return `deleted-${accountDigest16(accountId)}`;
}

export const DeletionTombstoneRecordSchema = z
  .object({
    v: z.literal(1),
    accountId: z.string().min(1),
    accountEpoch: z.number().int().min(1),
    status: z.enum(['in_progress', 'reconcile_required', 'completed']),
    reason: z.string().min(1).max(64),
    requestedAt: z.string().min(1),
    updatedAt: z.string().min(1),
    digest: z.string().regex(/^[a-f0-9]{64}$/),
  })
  .strict();

export type DeletionTombstoneRecord = z.infer<typeof DeletionTombstoneRecordSchema>;

export interface DeletionTombstoneJournalPort {
  append(entry: Omit<DeletionTombstoneRecord, 'v' | 'digest'>): Promise<DeletionTombstoneRecord>;
  readAllLatest(): Promise<DeletionTombstoneRecord[]>;
}

const TOMBSTONE_STATUS_RANK: Record<DeletionTombstoneRecord['status'], number> = {
  in_progress: 0,
  reconcile_required: 1,
  completed: 2,
};

function computeTombstoneDigest(entry: Omit<DeletionTombstoneRecord, 'v' | 'digest'>): string {
  return createHash('sha256')
    .update(
      `v1|${entry.accountId}|${entry.accountEpoch}|${entry.status}|${entry.reason}|${entry.requestedAt}|${entry.updatedAt}`,
      'utf8',
    )
    .digest('hex');
}

function verifyAndDedupeTombstoneRecords(rawEntries: unknown[]): DeletionTombstoneRecord[] {
  const latestByAccount = new Map<string, DeletionTombstoneRecord>();

  for (const raw of rawEntries) {
    const parsed = DeletionTombstoneRecordSchema.safeParse(raw);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Corrupted deletion tombstone journal entry');
    }
    const rec = parsed.data;
    const expectedDigest = computeTombstoneDigest({
      accountId: rec.accountId,
      accountEpoch: rec.accountEpoch,
      status: rec.status,
      reason: rec.reason,
      requestedAt: rec.requestedAt,
      updatedAt: rec.updatedAt,
    });
    const actualBuf = Buffer.from(rec.digest, 'hex');
    const expectedBuf = Buffer.from(expectedDigest, 'hex');
    if (actualBuf.length !== expectedBuf.length || !timingSafeEqual(actualBuf, expectedBuf)) {
      throw new SafeAppError('VALIDATION_FAILED', 'Corrupted deletion tombstone journal entry');
    }

    const prev = latestByAccount.get(rec.accountId);
    if (
      !prev ||
      rec.accountEpoch > prev.accountEpoch ||
      (rec.accountEpoch === prev.accountEpoch &&
        TOMBSTONE_STATUS_RANK[rec.status] >= TOMBSTONE_STATUS_RANK[prev.status])
    ) {
      latestByAccount.set(rec.accountId, rec);
    }
  }

  return [...latestByAccount.values()];
}

export class InMemoryDeletionTombstoneJournal implements DeletionTombstoneJournalPort {
  private readonly entries: DeletionTombstoneRecord[] = [];

  async append(
    entry: Omit<DeletionTombstoneRecord, 'v' | 'digest'>,
  ): Promise<DeletionTombstoneRecord> {
    const record: DeletionTombstoneRecord = {
      v: 1,
      ...entry,
      reason: sanitizeDeletionReason(entry.reason),
      digest: '',
    };
    record.digest = computeTombstoneDigest({
      accountId: record.accountId,
      accountEpoch: record.accountEpoch,
      status: record.status,
      reason: record.reason,
      requestedAt: record.requestedAt,
      updatedAt: record.updatedAt,
    });
    this.entries.push(record);
    return record;
  }

  async readAllLatest(): Promise<DeletionTombstoneRecord[]> {
    return verifyAndDedupeTombstoneRecords(this.entries);
  }
}

export class FileDeletionTombstoneJournal implements DeletionTombstoneJournalPort {
  public simulateWriteFailure = false;

  constructor(private readonly filePath: string) {}

  async append(
    entry: Omit<DeletionTombstoneRecord, 'v' | 'digest'>,
  ): Promise<DeletionTombstoneRecord> {
    if (this.simulateWriteFailure) {
      throw new SafeAppError(
        'PROVIDER_UNAVAILABLE',
        'Simulated deletion tombstone journal write failure',
      );
    }
    const reason = sanitizeDeletionReason(entry.reason);
    const record: DeletionTombstoneRecord = {
      v: 1,
      accountId: entry.accountId,
      accountEpoch: entry.accountEpoch,
      status: entry.status,
      reason,
      requestedAt: entry.requestedAt,
      updatedAt: entry.updatedAt,
      digest: computeTombstoneDigest({
        accountId: entry.accountId,
        accountEpoch: entry.accountEpoch,
        status: entry.status,
        reason,
        requestedAt: entry.requestedAt,
        updatedAt: entry.updatedAt,
      }),
    };
    await mkdir(dirname(this.filePath), { recursive: true });
    const handle = await open(this.filePath, 'a');
    try {
      await handle.write(`${JSON.stringify(record)}\n`, undefined, 'utf8');
      await handle.sync();
    } finally {
      await handle.close();
    }
    return record;
  }

  async readAllLatest(): Promise<DeletionTombstoneRecord[]> {
    let content: string;
    try {
      content = await readFile(this.filePath, 'utf8');
    } catch (err) {
      if ((err as NodeJS.ErrnoException)?.code === 'ENOENT') {
        return [];
      }
      throw err;
    }

    const parsedLines: unknown[] = [];
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed.length === 0) {
        continue;
      }
      try {
        parsedLines.push(JSON.parse(trimmed));
      } catch {
        throw new SafeAppError('VALIDATION_FAILED', 'Corrupted deletion tombstone journal entry');
      }
    }
    return verifyAndDedupeTombstoneRecords(parsedLines);
  }
}

export interface AccountArtifactPurgePort {
  purgeAccountArtifacts(accountId: string): number;
}

export interface ProcessorDeletionInput {
  accountId: string;
  accountEpoch: number;
  reason: string;
}

export interface ProcessorDeletionSink {
  purgeAccount(input: ProcessorDeletionInput): Promise<void>;
}

export class FakeProcessorDeletionSink implements ProcessorDeletionSink {
  public readonly purgedAccounts: ProcessorDeletionInput[] = [];
  public simulateFailure = false;
  public readonly paidProviderCalls = 0;

  async purgeAccount(input: ProcessorDeletionInput): Promise<void> {
    if (this.simulateFailure) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Simulated processor deletion failure');
    }
    this.purgedAccounts.push(input);
  }
}

export interface RequestAccountDeletionInput {
  accountId: string;
  actorRole: string;
  reason: string;
  requestId?: string | null;
  forceRepurge?: boolean;
  simulateStorageFailure?: boolean;
  simulateProcessorFailure?: boolean;
  now?: Date;
}

export interface TombstoneJournalReconcileReport {
  journalEntries: number;
  rehydratedLedgers: number;
  repurgedAccounts: number;
  alreadyReconciled: number;
  failed: number;
  errors: Array<{ accountIdMasked: string; errorCode: string }>;
  paidProviderCalls: 0;
}

export interface DeletionReconcileSweepReport {
  scanned: number;
  completed: number;
  failed: number;
  errors: Array<{ accountIdMasked: string; errorCode: string }>;
  paidProviderCalls: 0;
}

export interface AccountDeletionReceipt {
  accountId: string;
  accountEpoch: number;
  status: 'completed';
  dbPurgedAt: Date;
  storagePurgedAt: Date;
  processorPurgedAt: Date;
  completedAt: Date;
  purgedArtifactFiles: number;
  paidProviderCalls: 0;
}

export async function assertAccountActiveAndNotDeleted(
  db: AzyncDatabase,
  accountId: string,
): Promise<{ accountEpoch: number }> {
  const [ledger] = await db
    .select({
      accountId: deletionLedger.accountId,
      status: deletionLedger.status,
    })
    .from(deletionLedger)
    .where(eq(deletionLedger.accountId, accountId))
    .limit(1);

  if (ledger) {
    throw new SafeAppError('FORBIDDEN', 'Account is deleted or pending deletion');
  }

  const [account] = await db
    .select({
      id: accounts.id,
      status: accounts.status,
      accountEpoch: accounts.accountEpoch,
    })
    .from(accounts)
    .where(eq(accounts.id, accountId))
    .limit(1);

  if (!account || account.status !== 'active') {
    throw new SafeAppError('FORBIDDEN', 'Account is not active');
  }

  return { accountEpoch: account.accountEpoch };
}

export class AccountDeletionService {
  constructor(
    private readonly db: AzyncDatabase,
    private readonly storage: AccountArtifactPurgePort,
    private readonly processorSink: ProcessorDeletionSink,
    private readonly tombstoneJournal: DeletionTombstoneJournalPort = new InMemoryDeletionTombstoneJournal(),
  ) {}

  async getDeletionStatus(accountId: string): Promise<DeletionLedgerRow | null> {
    const [row] = await this.db
      .select()
      .from(deletionLedger)
      .where(eq(deletionLedger.accountId, accountId))
      .limit(1);
    return row ?? null;
  }

  async requestAccountDeletion(
    input: RequestAccountDeletionInput,
  ): Promise<AccountDeletionReceipt> {
    const now = input.now ?? new Date();
    const reason = sanitizeDeletionReason(input.reason);

    const phase1 = await withAccountRls(this.db, input.accountId, async (tx) => {
      const [account] = await tx
        .select()
        .from(accounts)
        .where(eq(accounts.id, input.accountId))
        .for('update');

      if (!account) {
        throw new SafeAppError('NOT_FOUND', 'Account not found');
      }

      const [existingLedger] = await tx
        .select()
        .from(deletionLedger)
        .where(eq(deletionLedger.accountId, input.accountId))
        .for('update');

      if (
        !input.forceRepurge &&
        existingLedger?.status === 'completed' &&
        account.status === 'deleted' &&
        account.displayName === '[DELETED]'
      ) {
        return {
          alreadyCompleted: true as const,
          ledger: existingLedger,
          accountEpoch: existingLedger.accountEpoch,
        };
      }

      const nextEpoch = Math.max(
        account.status === 'deleted' ? account.accountEpoch : account.accountEpoch + 1,
        existingLedger?.accountEpoch ?? 0,
      );

      await tx
        .update(accounts)
        .set({
          status: 'deleted',
          displayName: '[DELETED]',
          email: buildDeletedAccountEmail(input.accountId),
          slug: buildDeletedAccountSlug(input.accountId),
          accountEpoch: nextEpoch,
          updatedAt: now,
        })
        .where(eq(accounts.id, input.accountId));

      const preservedStoragePurgedAt = input.forceRepurge
        ? null
        : (existingLedger?.storagePurgedAt ?? null);
      const preservedProcessorPurgedAt = input.forceRepurge
        ? null
        : (existingLedger?.processorPurgedAt ?? null);

      const [ledger] = await tx
        .insert(deletionLedger)
        .values({
          accountId: input.accountId,
          accountEpoch: nextEpoch,
          status: 'in_progress',
          reason,
          dbPurgedAt: now,
          storagePurgedAt: preservedStoragePurgedAt,
          processorPurgedAt: preservedProcessorPurgedAt,
          reconcileErrorCode: null,
          requestedAt: existingLedger?.requestedAt ?? now,
          completedAt: null,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: deletionLedger.accountId,
          set: {
            accountEpoch: nextEpoch,
            status: 'in_progress',
            reason,
            reconcileErrorCode: null,
            dbPurgedAt: now,
            storagePurgedAt: preservedStoragePurgedAt,
            processorPurgedAt: preservedProcessorPurgedAt,
            completedAt: null,
            updatedAt: now,
          },
        })
        .returning();

      // Revoke and hard-delete Better Auth verification/session/account/user rows
      const linkedUsers = await tx
        .select({ id: authUsers.id, email: authUsers.email })
        .from(authUsers)
        .where(eq(authUsers.accountId, input.accountId));
      const userIds = linkedUsers.map((u) => u.id);
      const emailSet = new Set<string>();
      for (const u of linkedUsers) {
        emailSet.add(u.email);
        emailSet.add(u.email.trim().toLowerCase());
      }
      if (!account.email.endsWith('@deleted.invalid')) {
        emailSet.add(account.email);
        emailSet.add(account.email.trim().toLowerCase());
      }
      const candidateEmails = [...emailSet];
      if (candidateEmails.length > 0 && userIds.length > 0) {
        await tx
          .delete(authVerifications)
          .where(
            or(
              inArray(authVerifications.identifier, candidateEmails),
              inArray(authVerifications.value, userIds),
            ),
          );
      } else if (candidateEmails.length > 0) {
        await tx
          .delete(authVerifications)
          .where(inArray(authVerifications.identifier, candidateEmails));
      } else if (userIds.length > 0) {
        await tx.delete(authVerifications).where(inArray(authVerifications.value, userIds));
      }

      if (userIds.length > 0) {
        await tx.delete(authSessions).where(inArray(authSessions.userId, userIds));
        await tx.delete(authAccounts).where(inArray(authAccounts.userId, userIds));
      }
      await tx.delete(authUsers).where(eq(authUsers.accountId, input.accountId));

      // Fence queued/running/waiting job_runs (P08.10) and scrub all historical job_runs
      await tx
        .update(jobRuns)
        .set({
          status: 'cancelled',
          consentRevokedAt: now,
          errorCode: 'ACCOUNT_DELETED',
          leaseOwner: null,
          leaseToken: null,
          leaseExpiresAt: null,
          payloadAllowlist: {},
          resultSummary: null,
          updatedAt: now,
          completedAt: now,
        })
        .where(
          and(
            eq(jobRuns.accountId, input.accountId),
            inArray(jobRuns.status, ['queued', 'running', 'waiting_input', 'waiting_approval']),
          ),
        );

      await tx
        .update(jobRuns)
        .set({
          payloadAllowlist: {},
          resultSummary: null,
          leaseOwner: null,
          leaseToken: null,
          leaseExpiresAt: null,
        })
        .where(eq(jobRuns.accountId, input.accountId));

      // Revoke and scrub schedule definitions
      await tx
        .update(scheduleDefinitions)
        .set({
          status: 'revoked',
          name: '[DELETED]',
          lastOccurrenceKey: null,
          updatedAt: now,
        })
        .where(eq(scheduleDefinitions.accountId, input.accountId));

      // Purge private DB rows (FK-safe order for CV tables)
      await tx
        .delete(accountEncryptedPayloads)
        .where(eq(accountEncryptedPayloads.accountId, input.accountId));
      await tx.delete(syntheticItems).where(eq(syntheticItems.accountId, input.accountId));
      await tx
        .delete(agentFormCheckpoints)
        .where(eq(agentFormCheckpoints.accountId, input.accountId));
      await tx
        .delete(agentToolExecutions)
        .where(eq(agentToolExecutions.accountId, input.accountId));
      await tx.delete(jobCheckpoints).where(eq(jobCheckpoints.accountId, input.accountId));
      await tx
        .delete(scheduleOccurrences)
        .where(eq(scheduleOccurrences.accountId, input.accountId));
      await tx.delete(rateLimitBuckets).where(eq(rateLimitBuckets.accountId, input.accountId));
      await tx.delete(cvArtifacts).where(eq(cvArtifacts.accountId, input.accountId));
      await tx.delete(cvRevisions).where(eq(cvRevisions.accountId, input.accountId));
      await tx.delete(cvDrafts).where(eq(cvDrafts.accountId, input.accountId));
      await tx.delete(documentKits).where(eq(documentKits.accountId, input.accountId));
      await tx.delete(jobObservations).where(eq(jobObservations.accountId, input.accountId));
      await tx.delete(discoveryRuns).where(eq(discoveryRuns.accountId, input.accountId));
      await tx
        .update(deviceBindings)
        .set({
          status: 'revoked',
          revokedReason: 'account_deleted',
          revokedAt: now,
          deletedAt: now,
          pushToken: '[DELETED]',
          updatedAt: now,
        })
        .where(eq(deviceBindings.accountId, input.accountId));
      await tx
        .delete(devicePushClaims)
        .where(eq(devicePushClaims.ownerAccountId, input.accountId));
      await tx
        .delete(notificationDeliveries)
        .where(eq(notificationDeliveries.accountId, input.accountId));
      await tx.delete(notifications).where(eq(notifications.accountId, input.accountId));
      await tx.delete(deviceBindings).where(eq(deviceBindings.accountId, input.accountId));
      await tx
        .delete(accountOnboardingStates)
        .where(eq(accountOnboardingStates.accountId, input.accountId));
      await tx.delete(savedJobs).where(eq(savedJobs.accountId, input.accountId));
      await tx.delete(profileSkills).where(eq(profileSkills.accountId, input.accountId));
      await tx.delete(profileProjects).where(eq(profileProjects.accountId, input.accountId));
      await tx.delete(profileExperiences).where(eq(profileExperiences.accountId, input.accountId));
      await tx.delete(careerProfiles).where(eq(careerProfiles.accountId, input.accountId));

      await tx.insert(auditEvents).values({
        id: `aud_${randomUUID()}`,
        accountId: input.accountId,
        actorRole: input.actorRole,
        action: 'account.deletion_db_purged',
        targetType: 'account',
        targetId: maskIdentifier(input.accountId),
        outcome: 'succeeded',
        reasonCode: null,
        requestId: input.requestId ?? null,
        traceId: null,
        maskedPayload: {
          accountIdMasked: maskAccountId(input.accountId),
          accountEpoch: nextEpoch,
          reason,
        },
        createdAt: now,
      });

      return {
        alreadyCompleted: false as const,
        ledger: ledger!,
        accountEpoch: nextEpoch,
      };
    });

    if (phase1.alreadyCompleted) {
      return {
        accountId: input.accountId,
        accountEpoch: phase1.accountEpoch,
        status: 'completed',
        dbPurgedAt: phase1.ledger.dbPurgedAt ?? now,
        storagePurgedAt: phase1.ledger.storagePurgedAt ?? now,
        processorPurgedAt: phase1.ledger.processorPurgedAt ?? now,
        completedAt: phase1.ledger.completedAt ?? now,
        purgedArtifactFiles: 0,
        paidProviderCalls: 0,
      };
    }

    let purgedArtifactFiles = 0;
    let storagePurgedAt = phase1.ledger.storagePurgedAt;
    let processorPurgedAt = phase1.ledger.processorPurgedAt;
    let completedAt: Date;

    try {
      await this.tombstoneJournal.append({
        accountId: input.accountId,
        accountEpoch: phase1.accountEpoch,
        status: 'in_progress',
        reason,
        requestedAt: phase1.ledger.requestedAt.toISOString(),
        updatedAt: now.toISOString(),
      });

      if (!storagePurgedAt) {
        if (input.simulateStorageFailure) {
          throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Simulated storage purge failure');
        }
        purgedArtifactFiles = this.storage.purgeAccountArtifacts(input.accountId);
        storagePurgedAt = new Date();
        await this.db
          .update(deletionLedger)
          .set({ storagePurgedAt, updatedAt: storagePurgedAt })
          .where(eq(deletionLedger.accountId, input.accountId));
      }

      if (!processorPurgedAt) {
        if (input.simulateProcessorFailure) {
          throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Simulated processor purge failure');
        }
        await this.processorSink.purgeAccount({
          accountId: input.accountId,
          accountEpoch: phase1.accountEpoch,
          reason,
        });
        processorPurgedAt = new Date();
        await this.db
          .update(deletionLedger)
          .set({ processorPurgedAt, updatedAt: processorPurgedAt })
          .where(eq(deletionLedger.accountId, input.accountId));
      }

      completedAt = new Date();
      await this.tombstoneJournal.append({
        accountId: input.accountId,
        accountEpoch: phase1.accountEpoch,
        status: 'completed',
        reason,
        requestedAt: phase1.ledger.requestedAt.toISOString(),
        updatedAt: completedAt.toISOString(),
      });
    } catch (err) {
      const errorCode = err instanceof SafeAppError ? err.code : 'PROVIDER_UNAVAILABLE';
      const failedAt = new Date();
      await withAccountRls(this.db, input.accountId, async (tx) => {
        await tx
          .update(deletionLedger)
          .set({
            status: 'reconcile_required',
            reconcileErrorCode: errorCode,
            updatedAt: failedAt,
          })
          .where(eq(deletionLedger.accountId, input.accountId));

        await tx.insert(auditEvents).values({
          id: `aud_${randomUUID()}`,
          accountId: input.accountId,
          actorRole: input.actorRole,
          action: 'account.deletion_reconcile_required',
          targetType: 'account',
          targetId: maskIdentifier(input.accountId),
          outcome: 'failed',
          reasonCode: errorCode,
          requestId: input.requestId ?? null,
          traceId: null,
          maskedPayload: {
            accountIdMasked: maskAccountId(input.accountId),
            accountEpoch: phase1.accountEpoch,
            storagePurged: Boolean(storagePurgedAt),
            processorPurged: Boolean(processorPurgedAt),
          },
          createdAt: failedAt,
        });
      });

      throw new SafeAppError(
        'PROVIDER_UNAVAILABLE',
        'Account deletion incomplete; reconciliation required',
        { cause: err },
      );
    }

    await withAccountRls(this.db, input.accountId, async (tx) => {
      await tx
        .update(deletionLedger)
        .set({
          status: 'completed',
          reconcileErrorCode: null,
          completedAt,
          updatedAt: completedAt,
        })
        .where(eq(deletionLedger.accountId, input.accountId));

      await tx.insert(auditEvents).values({
        id: `aud_${randomUUID()}`,
        accountId: input.accountId,
        actorRole: input.actorRole,
        action: 'account.deletion_completed',
        targetType: 'account',
        targetId: maskIdentifier(input.accountId),
        outcome: 'succeeded',
        reasonCode: null,
        requestId: input.requestId ?? null,
        traceId: null,
        maskedPayload: {
          accountIdMasked: maskAccountId(input.accountId),
          accountEpoch: phase1.accountEpoch,
          purgedArtifactFiles,
        },
        createdAt: completedAt,
      });
    });

    return {
      accountId: input.accountId,
      accountEpoch: phase1.accountEpoch,
      status: 'completed',
      dbPurgedAt: phase1.ledger.dbPurgedAt ?? now,
      storagePurgedAt: storagePurgedAt!,
      processorPurgedAt: processorPurgedAt!,
      completedAt,
      purgedArtifactFiles,
      paidProviderCalls: 0,
    };
  }

  private async reconcileLedgerOnlyTombstone(params: {
    accountId: string;
    accountEpoch: number;
    reason: string;
    requestedAt: string;
    now: Date;
  }): Promise<void> {
    const reason = sanitizeDeletionReason(params.reason);
    try {
      this.storage.purgeAccountArtifacts(params.accountId);
      const storagePurgedAt = new Date();
      await this.processorSink.purgeAccount({
        accountId: params.accountId,
        accountEpoch: params.accountEpoch,
        reason,
      });
      const completedAt = new Date();
      await this.tombstoneJournal.append({
        accountId: params.accountId,
        accountEpoch: params.accountEpoch,
        status: 'completed',
        reason,
        requestedAt: params.requestedAt,
        updatedAt: completedAt.toISOString(),
      });
      await this.db
        .update(deletionLedger)
        .set({
          status: 'completed',
          storagePurgedAt,
          processorPurgedAt: completedAt,
          reconcileErrorCode: null,
          completedAt,
          updatedAt: completedAt,
        })
        .where(eq(deletionLedger.accountId, params.accountId));
    } catch (err) {
      const errorCode = err instanceof SafeAppError ? err.code : 'PROVIDER_UNAVAILABLE';
      await this.db
        .update(deletionLedger)
        .set({
          status: 'reconcile_required',
          reconcileErrorCode: errorCode,
          updatedAt: params.now,
        })
        .where(eq(deletionLedger.accountId, params.accountId));
      throw err instanceof SafeAppError
        ? err
        : new SafeAppError('PROVIDER_UNAVAILABLE', 'Ledger-only tombstone reconciliation failed', {
            cause: err,
          });
    }
  }

  async reconcileFromTombstoneJournal(options?: {
    now?: Date;
    forceRepurgeAll?: boolean;
  }): Promise<TombstoneJournalReconcileReport> {
    const now = options?.now ?? new Date();
    const entries = await this.tombstoneJournal.readAllLatest();
    let rehydratedLedgers = 0;
    let repurgedAccounts = 0;
    let alreadyReconciled = 0;
    const errors: Array<{ accountIdMasked: string; errorCode: string }> = [];

    for (const entry of entries) {
      const [existingAccount] = await this.db
        .select({
          id: accounts.id,
          status: accounts.status,
          displayName: accounts.displayName,
          email: accounts.email,
          accountEpoch: accounts.accountEpoch,
        })
        .from(accounts)
        .where(eq(accounts.id, entry.accountId))
        .limit(1);

      const [existingLedger] = await this.db
        .select()
        .from(deletionLedger)
        .where(eq(deletionLedger.accountId, entry.accountId))
        .limit(1);

      const accountAlreadyScrubbed =
        !existingAccount ||
        (existingAccount.status === 'deleted' &&
          existingAccount.displayName === '[DELETED]' &&
          existingAccount.email.endsWith('@deleted.invalid'));

      if (
        !options?.forceRepurgeAll &&
        existingLedger?.status === 'completed' &&
        existingLedger.accountEpoch >= entry.accountEpoch &&
        accountAlreadyScrubbed
      ) {
        alreadyReconciled += 1;
        continue;
      }

      const restoredEpoch = Math.max(
        (existingAccount?.accountEpoch ?? 0) +
          (existingAccount && existingAccount.status !== 'deleted' ? 1 : 0),
        existingLedger?.accountEpoch ?? 0,
        entry.accountEpoch,
      );

      if (!existingLedger) {
        rehydratedLedgers += 1;
      }

      const parsedRequestedAt = new Date(entry.requestedAt);
      const requestedAt = Number.isNaN(parsedRequestedAt.getTime()) ? now : parsedRequestedAt;
      const sanitizedReason = sanitizeDeletionReason(entry.reason);

      await this.db
        .insert(deletionLedger)
        .values({
          accountId: entry.accountId,
          accountEpoch: restoredEpoch,
          status: 'reconcile_required',
          reason: sanitizedReason,
          dbPurgedAt: existingLedger?.dbPurgedAt ?? null,
          storagePurgedAt: existingLedger?.storagePurgedAt ?? null,
          processorPurgedAt: existingLedger?.processorPurgedAt ?? null,
          reconcileErrorCode: null,
          requestedAt,
          completedAt: null,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: deletionLedger.accountId,
          set: {
            accountEpoch: restoredEpoch,
            reason: sanitizedReason,
            updatedAt: now,
          },
        });

      try {
        if (existingAccount) {
          await this.requestAccountDeletion({
            accountId: entry.accountId,
            actorRole: 'system',
            reason: 'tombstone_journal_reconcile',
            forceRepurge: true,
            now,
          });
          repurgedAccounts += 1;
        } else {
          await this.reconcileLedgerOnlyTombstone({
            accountId: entry.accountId,
            accountEpoch: restoredEpoch,
            reason: 'tombstone_journal_reconcile',
            requestedAt: requestedAt.toISOString(),
            now,
          });
        }
      } catch (err) {
        const errorCode = err instanceof SafeAppError ? err.code : 'PROVIDER_UNAVAILABLE';
        errors.push({ accountIdMasked: maskAccountId(entry.accountId), errorCode });
      }
    }

    return {
      journalEntries: entries.length,
      rehydratedLedgers,
      repurgedAccounts,
      alreadyReconciled,
      failed: errors.length,
      errors,
      paidProviderCalls: 0,
    };
  }

  async reconcilePendingDeletions(options?: {
    limit?: number;
    now?: Date;
  }): Promise<DeletionReconcileSweepReport> {
    const limit = options?.limit ?? 25;
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new SafeAppError(
        'VALIDATION_FAILED',
        'Reconciliation limit must be an integer between 1 and 100',
      );
    }

    const now = options?.now ?? new Date();
    const pendingRows = await this.db
      .select()
      .from(deletionLedger)
      .where(inArray(deletionLedger.status, ['in_progress', 'reconcile_required']))
      .orderBy(asc(deletionLedger.updatedAt))
      .limit(limit);

    let completed = 0;
    const errors: Array<{ accountIdMasked: string; errorCode: string }> = [];

    for (const row of pendingRows) {
      try {
        const [existingAccount] = await this.db
          .select({ id: accounts.id })
          .from(accounts)
          .where(eq(accounts.id, row.accountId))
          .limit(1);

        if (existingAccount) {
          await this.requestAccountDeletion({
            accountId: row.accountId,
            actorRole: 'system',
            reason: 'reconcile_retry',
            now,
          });
        } else {
          await this.reconcileLedgerOnlyTombstone({
            accountId: row.accountId,
            accountEpoch: row.accountEpoch,
            reason: 'reconcile_retry',
            requestedAt: row.requestedAt.toISOString(),
            now,
          });
        }
        completed += 1;
      } catch (err) {
        const errorCode = err instanceof SafeAppError ? err.code : 'PROVIDER_UNAVAILABLE';
        errors.push({ accountIdMasked: maskAccountId(row.accountId), errorCode });
      }
    }

    return {
      scanned: pendingRows.length,
      completed,
      failed: errors.length,
      errors,
      paidProviderCalls: 0,
    };
  }
}
