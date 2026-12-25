import { randomUUID } from 'node:crypto';
import {
  DeviceBindingViewSchema,
  NotificationEventTypeSchema,
  NotificationInboxItemSchema,
  NotificationInboxListQuerySchema,
  NotificationInboxListResponseSchema,
  NotificationPreferencesViewSchema,
  NotificationUnreadCountResponseSchema,
  RegisterDeviceBindingInputSchema,
  RestRecoveryDeltaQuerySchema,
  RestRecoveryDeltaResponseSchema,
  S00_13_SYNTHETIC_LIMITS,
  SafeDeepLinkRouteSchema,
  UpdateNotificationPreferencesInputSchema,
  UpsertInstallationDeviceInputSchema,
  type DeviceBindingView,
  type NotificationEventType,
  type NotificationInboxItem,
  type NotificationInboxListQuery,
  type NotificationInboxListResponse,
  type NotificationPreferencesView,
  type NotificationUnreadCountResponse,
  type RegisterDeviceBindingInput,
  type RestRecoveryDeltaQuery,
  type RestRecoveryDeltaResponse,
  type UpdateNotificationPreferencesInput,
  type UpsertInstallationDeviceInput,
} from '@azync/contracts';
import {
  accounts,
  computePushClaimHash,
  deletionLedger,
  deviceBindings,
  devicePushClaims,
  jobRuns,
  notificationDeliveries,
  notifications,
  withAccountRls,
  type AzyncDatabase,
  type AzyncDbTransaction,
  type DeviceBindingRow,
  type NotificationDeliveryRow,
  type NotificationRow,
} from '@azync/database';
import { SafeAppError } from '@azync/security';
import { and, asc, desc, eq, gt, inArray, isNull, lt, ne, or, sql } from 'drizzle-orm';
import { assertAccountActiveAndNotDeleted } from '../security/deletion-coordinator.js';

export interface NotificationEnqueueDispatcher {
  enqueueDispatch(input: { accountId: string; deliveryId: string }): Promise<void>;
}

export interface CreateNotificationInput {
  jobRunId?: string | null;
  dedupKey: string;
  eventType: NotificationEventType;
  targetRoute: string;
}

export interface CreateNotificationResult {
  notification: NotificationRow;
  delivery: NotificationDeliveryRow;
  deliveries: NotificationDeliveryRow[];
  deduplicated: boolean;
}

async function assertNotInDeletionLedger(
  tx: AzyncDbTransaction,
  accountId: string,
): Promise<void> {
  const [ledger] = await tx
    .select({ accountId: deletionLedger.accountId })
    .from(deletionLedger)
    .where(eq(deletionLedger.accountId, accountId))
    .limit(1);
  if (ledger) {
    throw new SafeAppError('FORBIDDEN', 'Account is deleted');
  }
}

const INSTALLATION_ID_RE = /^[a-zA-Z0-9._-]{3,128}$/;

async function requireActiveAccountInTx(
  tx: AzyncDbTransaction,
  accountId: string,
): Promise<{ id: string; status: string; accountEpoch: number }> {
  const [account] = await tx
    .select({ id: accounts.id, status: accounts.status, accountEpoch: accounts.accountEpoch })
    .from(accounts)
    .where(eq(accounts.id, accountId))
    .limit(1);

  if (!account || account.status !== 'active') {
    throw new SafeAppError('FORBIDDEN', 'Account is not active');
  }
  await assertNotInDeletionLedger(tx, accountId);
  return account;
}

function toInboxItem(row: NotificationRow): NotificationInboxItem {
  return NotificationInboxItemSchema.parse({
    id: row.id,
    eventType: row.eventType,
    targetRoute: row.targetRoute,
    revision: row.revision,
    jobRunId: row.jobRunId,
    readAt: row.readAt ? row.readAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  });
}

function toBindingView(row: DeviceBindingRow): DeviceBindingView {
  return DeviceBindingViewSchema.parse({
    id: row.id,
    deviceId: row.deviceId,
    installationId: row.installationId,
    platform: row.platform,
    status: row.status,
    accountEpoch: row.accountEpoch,
    osPermissionGranted: row.osPermissionGranted,
    pushConsentEnabled: row.pushConsentEnabled,
    lastSeenAt: row.lastSeenAt.toISOString(),
    revokedReason: row.revokedReason,
  });
}

export class NotificationService {
  constructor(
    private readonly db: AzyncDatabase,
    private readonly dispatcher?: NotificationEnqueueDispatcher,
  ) {}

  async registerBinding(
    accountId: string,
    rawInput: RegisterDeviceBindingInput,
    now = new Date(),
  ): Promise<DeviceBindingView> {
    const parsed = RegisterDeviceBindingInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid device binding payload');
    }
    const input = parsed.data;

    return withAccountRls(this.db, accountId, async (tx) => {
      const [account] = await tx
        .select({ id: accounts.id, status: accounts.status, accountEpoch: accounts.accountEpoch })
        .from(accounts)
        .where(eq(accounts.id, accountId))
        .limit(1);

      if (!account || account.status !== 'active') {
        throw new SafeAppError('FORBIDDEN', 'Account is not active');
      }
      await assertNotInDeletionLedger(tx, accountId);

      // Revoke same-account reinstall bindings sharing installationId or pushToken
      const superseded = await tx
        .update(deviceBindings)
        .set({
          status: 'revoked',
          revokedReason: 'reinstall_superseded',
          revokedAt: now,
          updatedAt: now,
        })
        .where(
          and(
            eq(deviceBindings.accountId, accountId),
            ne(deviceBindings.deviceId, input.deviceId),
            eq(deviceBindings.status, 'active'),
            or(
              eq(deviceBindings.installationId, input.installationId),
              eq(deviceBindings.pushToken, input.pushToken),
            ),
          ),
        )
        .returning({ id: deviceBindings.id });

      if (superseded.length > 0) {
        await tx.delete(devicePushClaims).where(
          inArray(
            devicePushClaims.ownerBindingId,
            superseded.map((r) => r.id),
          ),
        );
      }

      const [existing] = await tx
        .select()
        .from(deviceBindings)
        .where(
          and(eq(deviceBindings.accountId, accountId), eq(deviceBindings.deviceId, input.deviceId)),
        )
        .limit(1);

      let binding: DeviceBindingRow;
      if (existing) {
        const [updated] = await tx
          .update(deviceBindings)
          .set({
            installationId: input.installationId,
            pushToken: input.pushToken,
            platform: input.platform,
            status: 'active',
            accountEpoch: account.accountEpoch,
            osPermissionGranted: input.osPermissionGranted,
            pushConsentEnabled: input.pushConsentEnabled,
            revokedReason: null,
            revokedAt: null,
            deletedAt: null,
            lastSeenAt: now,
            updatedAt: now,
          })
          .where(eq(deviceBindings.id, existing.id))
          .returning();
        binding = updated!;
      } else {
        const [inserted] = await tx
          .insert(deviceBindings)
          .values({
            id: `bind_${randomUUID()}`,
            accountId,
            deviceId: input.deviceId,
            installationId: input.installationId,
            pushToken: input.pushToken,
            platform: input.platform,
            status: 'active',
            accountEpoch: account.accountEpoch,
            osPermissionGranted: input.osPermissionGranted,
            pushConsentEnabled: input.pushConsentEnabled,
            revokedReason: null,
            revokedAt: null,
            deletedAt: null,
            lastSeenAt: now,
            createdAt: now,
            updatedAt: now,
          })
          .returning();
        binding = inserted!;
      }

      const claimHashes = [
        computePushClaimHash('token', input.pushToken),
        computePushClaimHash('fid', input.installationId),
      ];
      for (const claimHash of claimHashes) {
        await tx
          .insert(devicePushClaims)
          .values({
            claimHash,
            ownerAccountId: accountId,
            ownerBindingId: binding.id,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: devicePushClaims.claimHash,
            set: {
              ownerAccountId: accountId,
              ownerBindingId: binding.id,
              updatedAt: now,
            },
          });
      }

      return toBindingView(binding);
    });
  }

  async unregisterBinding(
    accountId: string,
    deviceId: string,
    reason = 'user_logout',
    now = new Date(),
  ): Promise<DeviceBindingView> {
    const safeReason = /^[a-z0-9_-]{1,64}$/i.test(reason) ? reason.toLowerCase() : 'user_logout';
    return withAccountRls(this.db, accountId, async (tx) => {
      const [updated] = await tx
        .update(deviceBindings)
        .set({
          status: 'revoked',
          revokedReason: safeReason,
          revokedAt: now,
          updatedAt: now,
        })
        .where(
          and(
            eq(deviceBindings.accountId, accountId),
            eq(deviceBindings.deviceId, deviceId),
            isNull(deviceBindings.deletedAt),
          ),
        )
        .returning();

      if (!updated) {
        throw new SafeAppError('NOT_FOUND', 'Device binding not found');
      }
      await tx
        .delete(devicePushClaims)
        .where(
          and(
            eq(devicePushClaims.ownerAccountId, accountId),
            eq(devicePushClaims.ownerBindingId, updated.id),
          ),
        );
      return toBindingView(updated);
    });
  }

  async listBindings(accountId: string): Promise<DeviceBindingView[]> {
    return withAccountRls(this.db, accountId, async (tx) => {
      const rows = await tx
        .select()
        .from(deviceBindings)
        .where(and(eq(deviceBindings.accountId, accountId), isNull(deviceBindings.deletedAt)))
        .orderBy(desc(deviceBindings.lastSeenAt));
      return rows.map(toBindingView);
    });
  }

  async getBinding(accountId: string, deviceId: string): Promise<DeviceBindingView> {
    return withAccountRls(this.db, accountId, async (tx) => {
      const [row] = await tx
        .select()
        .from(deviceBindings)
        .where(
          and(
            eq(deviceBindings.accountId, accountId),
            eq(deviceBindings.deviceId, deviceId),
            isNull(deviceBindings.deletedAt),
          ),
        )
        .limit(1);

      if (!row) {
        throw new SafeAppError('NOT_FOUND', 'Device binding not found');
      }
      return toBindingView(row);
    });
  }

  /**
   * Atomically creates a canonical notification + outbox delivery row inside the caller's
   * transaction (`P06.4`). Deduplicates on `(accountId, dedupKey)` so retries never create
   * duplicate canonical notifications or dual sends.
   */
  async enqueueNotificationInTx(
    tx: AzyncDbTransaction,
    accountId: string,
    input: CreateNotificationInput,
    now = new Date(),
  ): Promise<CreateNotificationResult> {
    const parsedType = NotificationEventTypeSchema.safeParse(input.eventType);
    const parsedRoute = SafeDeepLinkRouteSchema.safeParse(input.targetRoute);
    const dedupKey = input.dedupKey.trim();
    if (!parsedType.success || !parsedRoute.success || !dedupKey || dedupKey.length > 128) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid notification payload or target route');
    }

    const [account] = await tx
      .select({ id: accounts.id, status: accounts.status, accountEpoch: accounts.accountEpoch })
      .from(accounts)
      .where(eq(accounts.id, accountId))
      .for('update');

    if (!account || account.status !== 'active') {
      throw new SafeAppError('FORBIDDEN', 'Account is not active');
    }
    await assertNotInDeletionLedger(tx, accountId);

    const [existingNotification] = await tx
      .select()
      .from(notifications)
      .where(and(eq(notifications.accountId, accountId), eq(notifications.dedupKey, dedupKey)))
      .limit(1);

    if (existingNotification) {
      const existingDeliveries = await tx
        .select()
        .from(notificationDeliveries)
        .where(
          and(
            eq(notificationDeliveries.accountId, accountId),
            eq(notificationDeliveries.notificationId, existingNotification.id),
          ),
        )
        .orderBy(asc(notificationDeliveries.createdAt));

      if (existingDeliveries.length > 0) {
        return {
          notification: existingNotification,
          delivery: existingDeliveries[0]!,
          deliveries: existingDeliveries,
          deduplicated: true,
        };
      }
    }

    const [revRow] = await tx
      .select({ maxRev: sql<number>`COALESCE(MAX(${notifications.revision}), 0)::int` })
      .from(notifications)
      .where(eq(notifications.accountId, accountId));
    const nextRevision = (revRow?.maxRev ?? 0) + 1;

    const [insertedNotification] = await tx
      .insert(notifications)
      .values({
        id: `ntf_${randomUUID()}`,
        accountId,
        jobRunId: input.jobRunId ?? null,
        dedupKey,
        eventType: parsedType.data,
        targetRoute: parsedRoute.data,
        revision: nextRevision,
        accountEpoch: account.accountEpoch,
        readAt: null,
        createdAt: now,
      })
      .returning();

    const candidateBindings = await tx
      .select()
      .from(deviceBindings)
      .where(
        and(
          eq(deviceBindings.accountId, accountId),
          eq(deviceBindings.status, 'active'),
          eq(deviceBindings.accountEpoch, account.accountEpoch),
          eq(deviceBindings.osPermissionGranted, true),
          eq(deviceBindings.pushConsentEnabled, true),
          isNull(deviceBindings.deletedAt),
        ),
      )
      .orderBy(desc(deviceBindings.lastSeenAt));

    const claimHashesToCheck = new Set<string>();
    for (const b of candidateBindings) {
      claimHashesToCheck.add(computePushClaimHash('token', b.pushToken));
      claimHashesToCheck.add(computePushClaimHash('fid', b.installationId));
    }

    const claimRows =
      claimHashesToCheck.size > 0
        ? await tx
            .select()
            .from(devicePushClaims)
            .where(inArray(devicePushClaims.claimHash, [...claimHashesToCheck]))
        : [];
    const claimByHash = new Map(claimRows.map((c) => [c.claimHash, c]));

    const eligibleBindings: DeviceBindingRow[] = [];
    const seenInstallations = new Set<string>();
    const seenTokens = new Set<string>();

    for (const b of candidateBindings) {
      const tokenClaim = claimByHash.get(computePushClaimHash('token', b.pushToken));
      const fidClaim = claimByHash.get(computePushClaimHash('fid', b.installationId));
      const supersededByOther =
        (tokenClaim &&
          (tokenClaim.ownerAccountId !== accountId || tokenClaim.ownerBindingId !== b.id)) ||
        (fidClaim && (fidClaim.ownerAccountId !== accountId || fidClaim.ownerBindingId !== b.id));

      if (supersededByOther) {
        await tx
          .update(deviceBindings)
          .set({
            status: 'revoked',
            revokedReason: 'superseded_by_account_switch',
            revokedAt: now,
            updatedAt: now,
          })
          .where(eq(deviceBindings.id, b.id));
        continue;
      }

      if (seenInstallations.has(b.installationId) || seenTokens.has(b.pushToken)) {
        continue;
      }
      seenInstallations.add(b.installationId);
      seenTokens.add(b.pushToken);
      eligibleBindings.push(b);
    }

    const deliveryValues =
      eligibleBindings.length === 0
        ? [
            {
              id: `ndel_${randomUUID()}`,
              accountId,
              notificationId: insertedNotification!.id,
              bindingId: null,
              dedupKey: `${dedupKey}:none`,
              status: 'skipped_revoked' as const,
              attemptCount: 0,
              maxAttempts: S00_13_SYNTHETIC_LIMITS.outboxMaxAttempts,
              providerMessageId: null,
              lastErrorCode: 'NO_ELIGIBLE_BINDING',
              nextRetryAt: null,
              dispatchedAt: null,
              createdAt: now,
              updatedAt: now,
            },
          ]
        : eligibleBindings.map((b) => ({
            id: `ndel_${randomUUID()}`,
            accountId,
            notificationId: insertedNotification!.id,
            bindingId: b.id,
            dedupKey: `${dedupKey}:${b.id}`,
            status: 'pending' as const,
            attemptCount: 0,
            maxAttempts: S00_13_SYNTHETIC_LIMITS.outboxMaxAttempts,
            providerMessageId: null,
            lastErrorCode: null,
            nextRetryAt: null,
            dispatchedAt: null,
            createdAt: now,
            updatedAt: now,
          }));

    const insertedDeliveries = await tx
      .insert(notificationDeliveries)
      .values(deliveryValues)
      .returning();

    return {
      notification: insertedNotification!,
      delivery: insertedDeliveries[0]!,
      deliveries: insertedDeliveries,
      deduplicated: false,
    };
  }

  async createNotificationAndEnqueue(
    accountId: string,
    input: CreateNotificationInput,
    now = new Date(),
  ): Promise<CreateNotificationResult> {
    await assertAccountActiveAndNotDeleted(this.db, accountId);

    const result = await withAccountRls(this.db, accountId, (tx) =>
      this.enqueueNotificationInTx(tx, accountId, input, now),
    );

    if (!result.deduplicated && this.dispatcher) {
      for (const delivery of result.deliveries) {
        if (delivery.status === 'pending') {
          await this.dispatcher.enqueueDispatch({
            accountId,
            deliveryId: delivery.id,
          });
        }
      }
    }

    return result;
  }

  async getRecoveryDelta(
    accountId: string,
    rawQuery: Partial<RestRecoveryDeltaQuery> = {},
  ): Promise<RestRecoveryDeltaResponse> {
    const parsed = RestRecoveryDeltaQuerySchema.safeParse(rawQuery);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid recovery query parameters');
    }
    const query = parsed.data;

    return withAccountRls(this.db, accountId, async (tx) => {
      const [account] = await tx
        .select({ accountEpoch: accounts.accountEpoch, status: accounts.status })
        .from(accounts)
        .where(eq(accounts.id, accountId))
        .limit(1);

      if (!account || account.status !== 'active') {
        throw new SafeAppError('FORBIDDEN', 'Account is not active');
      }
      await assertNotInDeletionLedger(tx, accountId);

      const [revRow] = await tx
        .select({ maxRev: sql<number>`COALESCE(MAX(${notifications.revision}), 0)::int` })
        .from(notifications)
        .where(eq(notifications.accountId, accountId));

      const notificationRows = await tx
        .select()
        .from(notifications)
        .where(
          and(
            eq(notifications.accountId, accountId),
            gt(notifications.revision, query.afterRevision),
          ),
        )
        .orderBy(asc(notifications.revision))
        .limit(query.limit);

      const taskRows = await tx
        .select({
          id: jobRuns.id,
          runType: jobRuns.runType,
          status: jobRuns.status,
          version: jobRuns.version,
          updatedAt: jobRuns.updatedAt,
        })
        .from(jobRuns)
        .where(eq(jobRuns.accountId, accountId))
        .orderBy(desc(jobRuns.updatedAt))
        .limit(50);

      const maxRev = revRow?.maxRev ?? 0;
      const pageRev =
        notificationRows.length > 0
          ? notificationRows[notificationRows.length - 1]!.revision
          : Math.max(query.afterRevision, maxRev);
      const latestRevision = Math.min(pageRev, maxRev);

      return RestRecoveryDeltaResponseSchema.parse({
        accountEpoch: account.accountEpoch,
        latestRevision,
        hasMore: maxRev > latestRevision,
        notifications: notificationRows.map((row) => ({
          id: row.id,
          eventType: row.eventType,
          targetRoute: row.targetRoute,
          revision: row.revision,
          jobRunId: row.jobRunId,
          readAt: row.readAt ? row.readAt.toISOString() : null,
          createdAt: row.createdAt.toISOString(),
        })),
        tasks: taskRows.map((row) => ({
          taskId: row.id,
          runType: row.runType,
          status: row.status,
          version: row.version,
          updatedAt: row.updatedAt.toISOString(),
        })),
        pollIntervalSec: S00_13_SYNTHETIC_LIMITS.restRecoveryPollIntervalSec,
      });
    });
  }

  async upsertDeviceByInstallationId(
    accountId: string,
    installationId: string,
    rawInput: UpsertInstallationDeviceInput,
    now = new Date(),
  ): Promise<DeviceBindingView> {
    if (!INSTALLATION_ID_RE.test(installationId)) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid installationId');
    }
    const parsed = UpsertInstallationDeviceInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid device payload');
    }
    return this.registerBinding(
      accountId,
      {
        ...parsed.data,
        installationId,
        deviceId: parsed.data.deviceId ?? installationId,
      },
      now,
    );
  }

  async unregisterByInstallationId(
    accountId: string,
    installationId: string,
    reason = 'device_unregistered',
    now = new Date(),
  ): Promise<DeviceBindingView> {
    if (!INSTALLATION_ID_RE.test(installationId)) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid installationId');
    }
    const safeReason = /^[a-z0-9_-]{1,64}$/i.test(reason)
      ? reason.toLowerCase()
      : 'device_unregistered';

    return withAccountRls(this.db, accountId, async (tx) => {
      await requireActiveAccountInTx(tx, accountId);

      const updated = await tx
        .update(deviceBindings)
        .set({
          status: 'revoked',
          revokedReason: safeReason,
          revokedAt: now,
          updatedAt: now,
        })
        .where(
          and(
            eq(deviceBindings.accountId, accountId),
            eq(deviceBindings.installationId, installationId),
            isNull(deviceBindings.deletedAt),
            ne(deviceBindings.status, 'revoked'),
          ),
        )
        .returning();

      if (updated.length === 0) {
        throw new SafeAppError('NOT_FOUND', 'Device binding not found');
      }

      await tx.delete(devicePushClaims).where(
        and(
          eq(devicePushClaims.ownerAccountId, accountId),
          inArray(
            devicePushClaims.ownerBindingId,
            updated.map((r) => r.id),
          ),
        ),
      );

      return toBindingView(updated[0]!);
    });
  }

  async listNotifications(
    accountId: string,
    rawQuery: Partial<NotificationInboxListQuery> = {},
  ): Promise<NotificationInboxListResponse> {
    const parsed = NotificationInboxListQuerySchema.safeParse(rawQuery);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid notification query parameters');
    }
    const query = parsed.data;

    return withAccountRls(this.db, accountId, async (tx) => {
      const account = await requireActiveAccountInTx(tx, accountId);
      const whereClause =
        query.cursor !== undefined
          ? and(
              eq(notifications.accountId, accountId),
              eq(notifications.accountEpoch, account.accountEpoch),
              lt(notifications.revision, query.cursor),
            )
          : and(
              eq(notifications.accountId, accountId),
              eq(notifications.accountEpoch, account.accountEpoch),
            );

      const rows = await tx
        .select()
        .from(notifications)
        .where(whereClause)
        .orderBy(desc(notifications.revision))
        .limit(query.limit + 1);

      const hasMore = rows.length > query.limit;
      const items = rows.slice(0, query.limit).map(toInboxItem);
      const nextCursor = hasMore && items.length > 0 ? items[items.length - 1]!.revision : null;

      return NotificationInboxListResponseSchema.parse({ items, nextCursor });
    });
  }

  async getUnreadCount(accountId: string): Promise<NotificationUnreadCountResponse> {
    return withAccountRls(this.db, accountId, async (tx) => {
      const account = await requireActiveAccountInTx(tx, accountId);
      const [row] = await tx
        .select({ count: sql<number>`COUNT(*)::int` })
        .from(notifications)
        .where(
          and(
            eq(notifications.accountId, accountId),
            eq(notifications.accountEpoch, account.accountEpoch),
            isNull(notifications.readAt),
          ),
        );
      return NotificationUnreadCountResponseSchema.parse({ unreadCount: row?.count ?? 0 });
    });
  }

  async markNotificationRead(
    accountId: string,
    notificationId: string,
    now = new Date(),
  ): Promise<{ notification: NotificationInboxItem }> {
    const trimmedId = notificationId.trim();
    if (!trimmedId || trimmedId.length > 128) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid notification id');
    }

    return withAccountRls(this.db, accountId, async (tx) => {
      const account = await requireActiveAccountInTx(tx, accountId);
      const [updated] = await tx
        .update(notifications)
        .set({
          readAt: sql`COALESCE(${notifications.readAt}, ${now})`,
        })
        .where(
          and(
            eq(notifications.id, trimmedId),
            eq(notifications.accountId, accountId),
            eq(notifications.accountEpoch, account.accountEpoch),
          ),
        )
        .returning();

      if (!updated) {
        throw new SafeAppError('NOT_FOUND', 'Notification not found');
      }

      return { notification: toInboxItem(updated) };
    });
  }

  async updateNotificationPreferences(
    accountId: string,
    rawInput: UpdateNotificationPreferencesInput,
    now = new Date(),
  ): Promise<NotificationPreferencesView> {
    const parsed = UpdateNotificationPreferencesInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid notification preferences payload');
    }

    return withAccountRls(this.db, accountId, async (tx) => {
      const account = await requireActiveAccountInTx(tx, accountId);
      const updated = await tx
        .update(deviceBindings)
        .set({
          pushConsentEnabled: parsed.data.pushConsentEnabled,
          updatedAt: now,
        })
        .where(
          and(
            eq(deviceBindings.accountId, accountId),
            eq(deviceBindings.accountEpoch, account.accountEpoch),
            eq(deviceBindings.status, 'active'),
            isNull(deviceBindings.deletedAt),
          ),
        )
        .returning({ id: deviceBindings.id });

      return NotificationPreferencesViewSchema.parse({
        pushConsentEnabled: parsed.data.pushConsentEnabled,
        updatedBindings: updated.length,
      });
    });
  }
}
