import {
  GenericPushPayloadSchema,
  S00_13_SYNTHETIC_LIMITS,
  type GenericPushPayload,
  type NotificationOutboxStatus,
} from '@azync/contracts';
import {
  accounts,
  computePushClaimHash,
  deletionLedger,
  deviceBindings,
  devicePushClaims,
  notificationDeliveries,
  notifications,
  withAccountRls,
  type AzyncDatabase,
} from '@azync/database';
import { and, asc, eq, inArray, isNull, lte, or } from 'drizzle-orm';

export interface WorkerPushSendRequest {
  pushToken: string;
  payload: GenericPushPayload;
  dedupKey: string;
}

export interface WorkerPushSendResult {
  acceptedByProvider: boolean;
  providerMessageId?: string;
  errorCode?: 'INVALID_TOKEN' | 'PROVIDER_UNAVAILABLE' | 'RATE_LIMITED';
  permanentFailure?: boolean;
}

export interface WorkerPushTransportPort {
  send(request: WorkerPushSendRequest): Promise<WorkerPushSendResult>;
}

export interface DispatchDeliveryInput {
  accountId: string;
  deliveryId: string;
  now?: Date;
}

export interface DispatchDeliveryOutcome {
  deliveryId: string;
  outcome:
    | 'delivered_to_provider'
    | 'retry_scheduled'
    | 'dead_letter'
    | 'skipped_revoked'
    | 'already_terminal'
    | 'not_found';
  status?: NotificationOutboxStatus;
  providerMessageId?: string;
  errorCode?: string;
}

const TERMINAL_DELIVERY_STATUSES = new Set<NotificationOutboxStatus>([
  'delivered_to_provider',
  'dead_letter',
  'skipped_revoked',
]);

export class NotificationDispatchWorker {
  private readonly staleTtlMs: number;
  private readonly dispatchLeaseMs: number;

  constructor(
    private readonly db: AzyncDatabase,
    private readonly pushTransport: WorkerPushTransportPort,
    options?: { bindingStaleTtlDays?: number; dispatchLeaseMs?: number },
  ) {
    const ttlDays = options?.bindingStaleTtlDays ?? S00_13_SYNTHETIC_LIMITS.bindingStaleTtlDays;
    this.staleTtlMs = ttlDays * 24 * 60 * 60 * 1000;
    this.dispatchLeaseMs = options?.dispatchLeaseMs ?? 30_000;
  }

  async dispatchDelivery(input: DispatchDeliveryInput): Promise<DispatchDeliveryOutcome> {
    const now = input.now ?? new Date();

    const prep = await withAccountRls(this.db, input.accountId, async (tx) => {
      const [delivery] = await tx
        .select()
        .from(notificationDeliveries)
        .where(
          and(
            eq(notificationDeliveries.id, input.deliveryId),
            eq(notificationDeliveries.accountId, input.accountId),
          ),
        )
        .for('update');

      if (!delivery) {
        return { kind: 'not_found' as const };
      }

      if (TERMINAL_DELIVERY_STATUSES.has(delivery.status)) {
        return { kind: 'already_terminal' as const, status: delivery.status };
      }

      if (delivery.status === 'dispatched') {
        if (now.getTime() - delivery.updatedAt.getTime() < this.dispatchLeaseMs) {
          return {
            kind: 'retry_scheduled' as const,
            status: 'dispatched' as const,
            errorCode: 'IN_FLIGHT_LEASE',
          };
        }
        if (delivery.attemptCount >= delivery.maxAttempts) {
          await tx
            .update(notificationDeliveries)
            .set({
              status: 'dead_letter',
              lastErrorCode: 'DISPATCH_CRASH_EXHAUSTED',
              nextRetryAt: null,
              updatedAt: now,
            })
            .where(eq(notificationDeliveries.id, delivery.id));
          return { kind: 'dead_letter' as const, errorCode: 'DISPATCH_CRASH_EXHAUSTED' };
        }
      }

      if (
        delivery.status === 'failed' &&
        delivery.nextRetryAt !== null &&
        delivery.nextRetryAt.getTime() > now.getTime()
      ) {
        return {
          kind: 'retry_scheduled' as const,
          status: 'failed' as const,
          errorCode: delivery.lastErrorCode ?? 'RETRY_BACKOFF',
        };
      }

      const [ledger] = await tx
        .select({ accountId: deletionLedger.accountId })
        .from(deletionLedger)
        .where(eq(deletionLedger.accountId, input.accountId))
        .limit(1);

      const [account] = await tx
        .select({ status: accounts.status, accountEpoch: accounts.accountEpoch })
        .from(accounts)
        .where(eq(accounts.id, input.accountId))
        .limit(1);

      if (ledger || !account || account.status !== 'active') {
        await tx
          .update(notificationDeliveries)
          .set({
            status: 'skipped_revoked',
            lastErrorCode: 'ACCOUNT_DELETED',
            updatedAt: now,
          })
          .where(eq(notificationDeliveries.id, delivery.id));
        return { kind: 'skipped_revoked' as const, errorCode: 'ACCOUNT_DELETED' };
      }

      const [notification] = await tx
        .select()
        .from(notifications)
        .where(eq(notifications.id, delivery.notificationId))
        .limit(1);

      if (!notification) {
        await tx
          .update(notificationDeliveries)
          .set({
            status: 'skipped_revoked',
            lastErrorCode: 'NOTIFICATION_MISSING',
            updatedAt: now,
          })
          .where(eq(notificationDeliveries.id, delivery.id));
        return { kind: 'skipped_revoked' as const, errorCode: 'NOTIFICATION_MISSING' };
      }

      const binding = delivery.bindingId
        ? (
            await tx
              .select()
              .from(deviceBindings)
              .where(
                and(
                  eq(deviceBindings.id, delivery.bindingId),
                  eq(deviceBindings.accountId, input.accountId),
                ),
              )
              .for('update')
          )[0]
        : undefined;

      if (
        !binding ||
        binding.status !== 'active' ||
        binding.deletedAt !== null ||
        binding.revokedAt !== null
      ) {
        await tx
          .update(notificationDeliveries)
          .set({
            status: 'skipped_revoked',
            lastErrorCode: 'BINDING_REVOKED',
            updatedAt: now,
          })
          .where(eq(notificationDeliveries.id, delivery.id));
        return { kind: 'skipped_revoked' as const, errorCode: 'BINDING_REVOKED' };
      }

      if (binding.accountEpoch !== account.accountEpoch) {
        await tx
          .update(deviceBindings)
          .set({
            status: 'revoked',
            revokedReason: 'epoch_mismatch',
            revokedAt: now,
            updatedAt: now,
          })
          .where(eq(deviceBindings.id, binding.id));
        await tx
          .update(notificationDeliveries)
          .set({
            status: 'skipped_revoked',
            lastErrorCode: 'EPOCH_MISMATCH',
            updatedAt: now,
          })
          .where(eq(notificationDeliveries.id, delivery.id));
        return { kind: 'skipped_revoked' as const, errorCode: 'EPOCH_MISMATCH' };
      }

      if (!binding.osPermissionGranted || !binding.pushConsentEnabled) {
        await tx
          .update(notificationDeliveries)
          .set({
            status: 'skipped_revoked',
            lastErrorCode: 'CONSENT_OR_PERMISSION_DENIED',
            updatedAt: now,
          })
          .where(eq(notificationDeliveries.id, delivery.id));
        return { kind: 'skipped_revoked' as const, errorCode: 'CONSENT_OR_PERMISSION_DENIED' };
      }

      if (now.getTime() - binding.lastSeenAt.getTime() > this.staleTtlMs) {
        await tx
          .update(deviceBindings)
          .set({
            status: 'stale',
            revokedReason: 'stale_ttl',
            revokedAt: now,
            updatedAt: now,
          })
          .where(eq(deviceBindings.id, binding.id));
        await tx
          .update(notificationDeliveries)
          .set({
            status: 'skipped_revoked',
            lastErrorCode: 'BINDING_STALE',
            updatedAt: now,
          })
          .where(eq(notificationDeliveries.id, delivery.id));
        return { kind: 'skipped_revoked' as const, errorCode: 'BINDING_STALE' };
      }

      const claimRows = await tx
        .select()
        .from(devicePushClaims)
        .where(
          inArray(devicePushClaims.claimHash, [
            computePushClaimHash('token', binding.pushToken),
            computePushClaimHash('fid', binding.installationId),
          ]),
        );
      const supersededByClaim = claimRows.some(
        (c) => c.ownerAccountId !== input.accountId || c.ownerBindingId !== binding.id,
      );
      if (supersededByClaim) {
        await tx
          .update(deviceBindings)
          .set({
            status: 'revoked',
            revokedReason: 'superseded_by_account_switch',
            revokedAt: now,
            updatedAt: now,
          })
          .where(eq(deviceBindings.id, binding.id));
        await tx
          .update(notificationDeliveries)
          .set({
            status: 'skipped_revoked',
            lastErrorCode: 'BINDING_SUPERSEDED',
            updatedAt: now,
          })
          .where(eq(notificationDeliveries.id, delivery.id));
        return { kind: 'skipped_revoked' as const, errorCode: 'BINDING_SUPERSEDED' };
      }

      const payload = GenericPushPayloadSchema.parse({
        notificationId: notification.id,
        eventType: notification.eventType,
        targetRoute: notification.targetRoute,
        revision: notification.revision,
        issuedAt: notification.createdAt.toISOString(),
        ...(notification.jobRunId ? { taskId: notification.jobRunId } : {}),
      });

      const claimedAttempt = delivery.attemptCount + 1;
      await tx
        .update(notificationDeliveries)
        .set({
          status: 'dispatched',
          attemptCount: claimedAttempt,
          updatedAt: now,
        })
        .where(eq(notificationDeliveries.id, delivery.id));

      return {
        kind: 'ready' as const,
        delivery,
        claimedAttempt,
        bindingId: binding.id,
        pushToken: binding.pushToken,
        payload,
      };
    });

    if (prep.kind === 'not_found') {
      return { deliveryId: input.deliveryId, outcome: 'not_found' };
    }
    if (prep.kind === 'already_terminal') {
      return {
        deliveryId: input.deliveryId,
        outcome: 'already_terminal',
        status: prep.status,
      };
    }
    if (prep.kind === 'retry_scheduled') {
      return {
        deliveryId: input.deliveryId,
        outcome: 'retry_scheduled',
        status: prep.status,
        errorCode: prep.errorCode,
      };
    }
    if (prep.kind === 'dead_letter') {
      return {
        deliveryId: input.deliveryId,
        outcome: 'dead_letter',
        status: 'dead_letter',
        errorCode: prep.errorCode,
      };
    }
    if (prep.kind === 'skipped_revoked') {
      return {
        deliveryId: input.deliveryId,
        outcome: 'skipped_revoked',
        status: 'skipped_revoked',
        errorCode: prep.errorCode,
      };
    }

    const sendResult = await this.pushTransport.send({
      pushToken: prep.pushToken,
      payload: prep.payload,
      dedupKey: prep.delivery.dedupKey,
    });

    const nextAttempt = prep.claimedAttempt;

    return withAccountRls(this.db, input.accountId, async (tx) => {
      if (sendResult.acceptedByProvider) {
        await tx
          .update(notificationDeliveries)
          .set({
            status: 'delivered_to_provider',
            attemptCount: nextAttempt,
            providerMessageId: sendResult.providerMessageId ?? null,
            lastErrorCode: null,
            dispatchedAt: now,
            nextRetryAt: null,
            updatedAt: now,
          })
          .where(eq(notificationDeliveries.id, input.deliveryId));

        return {
          deliveryId: input.deliveryId,
          outcome: 'delivered_to_provider' as const,
          status: 'delivered_to_provider' as const,
          ...(sendResult.providerMessageId
            ? { providerMessageId: sendResult.providerMessageId }
            : {}),
        };
      }

      if (sendResult.permanentFailure) {
        await tx
          .update(deviceBindings)
          .set({
            status: 'revoked',
            revokedReason: 'invalid_token',
            revokedAt: now,
            updatedAt: now,
          })
          .where(eq(deviceBindings.id, prep.bindingId));

        const errorCode = sendResult.errorCode ?? 'INVALID_TOKEN';
        await tx
          .update(notificationDeliveries)
          .set({
            status: 'skipped_revoked',
            attemptCount: nextAttempt,
            lastErrorCode: errorCode,
            nextRetryAt: null,
            updatedAt: now,
          })
          .where(eq(notificationDeliveries.id, input.deliveryId));

        return {
          deliveryId: input.deliveryId,
          outcome: 'skipped_revoked' as const,
          status: 'skipped_revoked' as const,
          errorCode,
        };
      }

      const errorCode = sendResult.errorCode ?? 'PROVIDER_UNAVAILABLE';
      const exhausted = nextAttempt >= prep.delivery.maxAttempts;
      const status: NotificationOutboxStatus = exhausted ? 'dead_letter' : 'failed';
      const backoffMs = Math.min(60_000, 1_000 * 2 ** Math.max(0, nextAttempt - 1));

      await tx
        .update(notificationDeliveries)
        .set({
          status,
          attemptCount: nextAttempt,
          lastErrorCode: errorCode,
          nextRetryAt: exhausted ? null : new Date(now.getTime() + backoffMs),
          updatedAt: now,
        })
        .where(eq(notificationDeliveries.id, input.deliveryId));

      return {
        deliveryId: input.deliveryId,
        outcome: exhausted ? ('dead_letter' as const) : ('retry_scheduled' as const),
        status,
        errorCode,
      };
    });
  }

  async sweepAccountOutbox(
    accountId: string,
    now = new Date(),
  ): Promise<DispatchDeliveryOutcome[]> {
    const leaseCutoff = new Date(now.getTime() - this.dispatchLeaseMs);
    const dueIds = await withAccountRls(this.db, accountId, async (tx) => {
      const rows = await tx
        .select({ id: notificationDeliveries.id })
        .from(notificationDeliveries)
        .where(
          and(
            eq(notificationDeliveries.accountId, accountId),
            or(
              eq(notificationDeliveries.status, 'pending'),
              and(
                eq(notificationDeliveries.status, 'failed'),
                or(
                  isNull(notificationDeliveries.nextRetryAt),
                  lte(notificationDeliveries.nextRetryAt, now),
                ),
              ),
              and(
                eq(notificationDeliveries.status, 'dispatched'),
                lte(notificationDeliveries.updatedAt, leaseCutoff),
              ),
            ),
          ),
        )
        .orderBy(asc(notificationDeliveries.createdAt))
        .limit(100);
      return rows.map((r) => r.id);
    });

    const outcomes: DispatchDeliveryOutcome[] = [];
    for (const deliveryId of dueIds) {
      outcomes.push(await this.dispatchDelivery({ accountId, deliveryId, now }));
    }
    return outcomes;
  }
}
