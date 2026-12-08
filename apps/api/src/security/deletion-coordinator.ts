import { randomUUID } from 'node:crypto';
import { and, eq, inArray } from 'drizzle-orm';
import {
  accountEncryptedPayloads,
  accounts,
  agentFormCheckpoints,
  agentToolExecutions,
  auditEvents,
  authSessions,
  authUsers,
  cvArtifacts,
  cvDrafts,
  cvRevisions,
  deletionLedger,
  discoveryRuns,
  documentKits,
  jobCheckpoints,
  jobObservations,
  jobRuns,
  rateLimitBuckets,
  scheduleDefinitions,
  scheduleOccurrences,
  syntheticItems,
  withAccountRls,
  type AzyncDatabase,
  type DeletionLedgerRow,
} from '@azync/database';
import { maskAccountId, maskIdentifier, SafeAppError } from '@azync/security';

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
  simulateStorageFailure?: boolean;
  simulateProcessorFailure?: boolean;
  now?: Date;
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
    const reason = input.reason.trim() || 'user_requested';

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

      if (existingLedger?.status === 'completed' && account.status === 'deleted') {
        return {
          alreadyCompleted: true as const,
          ledger: existingLedger,
          accountEpoch: existingLedger.accountEpoch,
        };
      }

      const nextEpoch =
        account.status === 'deleted' ? account.accountEpoch : account.accountEpoch + 1;

      if (account.status !== 'deleted') {
        await tx
          .update(accounts)
          .set({
            status: 'deleted',
            accountEpoch: nextEpoch,
            updatedAt: now,
          })
          .where(eq(accounts.id, input.accountId));
      }

      const [ledger] = await tx
        .insert(deletionLedger)
        .values({
          accountId: input.accountId,
          accountEpoch: nextEpoch,
          status: 'in_progress',
          reason,
          dbPurgedAt: now,
          storagePurgedAt: existingLedger?.storagePurgedAt ?? null,
          processorPurgedAt: existingLedger?.processorPurgedAt ?? null,
          reconcileErrorCode: null,
          requestedAt: existingLedger?.requestedAt ?? now,
          completedAt: null,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: deletionLedger.accountId,
          set: {
            status: 'in_progress',
            reconcileErrorCode: null,
            dbPurgedAt: now,
            updatedAt: now,
          },
        })
        .returning();

      // Revoke Better Auth sessions for all auth_user rows linked to this account
      const linkedUsers = await tx
        .select({ id: authUsers.id })
        .from(authUsers)
        .where(eq(authUsers.accountId, input.accountId));
      const userIds = linkedUsers.map((u) => u.id);
      if (userIds.length > 0) {
        await tx.delete(authSessions).where(inArray(authSessions.userId, userIds));
      }

      // Fence queued/running/waiting job_runs (P08.10)
      await tx
        .update(jobRuns)
        .set({
          status: 'cancelled',
          consentRevokedAt: now,
          errorCode: 'ACCOUNT_DELETED',
          updatedAt: now,
          completedAt: now,
        })
        .where(
          and(
            eq(jobRuns.accountId, input.accountId),
            inArray(jobRuns.status, ['queued', 'running', 'waiting_input', 'waiting_approval']),
          ),
        );

      // Revoke schedule definitions
      await tx
        .update(scheduleDefinitions)
        .set({
          status: 'revoked',
          updatedAt: now,
        })
        .where(eq(scheduleDefinitions.accountId, input.accountId));

      // Purge private DB rows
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
      await tx
        .update(cvArtifacts)
        .set({ status: 'purged', deletedAt: now, updatedAt: now })
        .where(eq(cvArtifacts.accountId, input.accountId));
      await tx
        .update(cvRevisions)
        .set({ deletedAt: now })
        .where(eq(cvRevisions.accountId, input.accountId));
      await tx
        .update(cvDrafts)
        .set({ deletedAt: now, updatedAt: now })
        .where(eq(cvDrafts.accountId, input.accountId));
      await tx
        .update(documentKits)
        .set({ deletedAt: now, updatedAt: now })
        .where(eq(documentKits.accountId, input.accountId));
      await tx.delete(jobObservations).where(eq(jobObservations.accountId, input.accountId));
      await tx.delete(discoveryRuns).where(eq(discoveryRuns.accountId, input.accountId));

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

    try {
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

    const completedAt = new Date();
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
}
