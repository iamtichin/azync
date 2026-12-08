import { randomUUID } from 'node:crypto';
import { and, desc, eq, sql } from 'drizzle-orm';
import {
  accounts,
  auditEvents,
  setAccountRlsInTx,
  usageEvents,
  usageReservations,
  withAccountRls,
  type AuditEventRow,
  type AzyncDatabase,
  type UsageEventRow,
  type UsageReservationRow,
} from '@azync/database';
import { SafeAppError } from './errors.js';
import {
  assertNoSecretCanaries,
  maskAccountId,
  redactSensitiveValue,
} from './redaction.js';
import { normalizeUsageMeasurement, type MeasurementState, type RawUsageInput } from './usage.js';

export type AzyncTransaction = Parameters<Parameters<AzyncDatabase['transaction']>[0]>[0];

export interface ReserveUsageInput {
  accountId: string;
  idempotencyKey: string;
  operation: string;
  requestedUnits: number;
  quotaLimit: number;
  pricingVersion: string;
  payloadHash: string;
  traceId?: string | null;
  now?: Date;
}

export interface ReconcileUsageInput extends RawUsageInput {
  accountId: string;
  idempotencyKey: string;
  reservationId?: string | null;
  traceId?: string | null;
  now?: Date;
}

export interface ReleaseUsageInput {
  accountId: string;
  reservationId: string;
  now?: Date;
}

export interface MandatoryAuditInput {
  accountId?: string | null;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  outcome: 'succeeded' | 'denied' | 'failed';
  reasonCode?: string | null;
  requestId?: string | null;
  traceId?: string | null;
  maskedPayload: Record<string, unknown>;
  now?: Date;
}

export interface MaskedAuditEventView {
  id: string;
  accountIdMasked: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  outcome: string;
  reasonCode: string | null;
  requestId: string | null;
  traceId: string | null;
  maskedPayload: Record<string, unknown>;
  createdAt: Date;
}

export interface MaskedUsageEventView {
  id: string;
  accountIdMasked: string;
  reservationId: string | null;
  provider: string;
  model: string;
  measurementState: MeasurementState;
  inputTokens: number | null;
  outputTokens: number | null;
  totalUnits: number | null;
  pricingVersion: string;
  traceId: string | null;
  createdAt: Date;
}

export class PgUsageLedgerRepository {
  constructor(private readonly db: AzyncDatabase | AzyncTransaction) {}

  private async lockAccount(tx: AzyncTransaction, accountId: string): Promise<void> {
    const [accountRow] = await tx
      .select({ id: accounts.id })
      .from(accounts)
      .where(eq(accounts.id, accountId))
      .for('update');
    if (!accountRow) {
      throw new SafeAppError('NOT_FOUND', 'Account not found');
    }
  }

  async reserveUsage(input: ReserveUsageInput): Promise<UsageReservationRow> {
    return this.db.transaction((tx) => this.reserveUsageInTx(tx, input));
  }

  async reserveUsageInTx(tx: AzyncTransaction, input: ReserveUsageInput): Promise<UsageReservationRow> {
    if (!Number.isInteger(input.requestedUnits) || input.requestedUnits <= 0) {
      throw new SafeAppError('VALIDATION_FAILED', 'requestedUnits must be a positive integer');
    }
    if (!Number.isInteger(input.quotaLimit) || input.quotaLimit < 0) {
      throw new SafeAppError('VALIDATION_FAILED', 'quotaLimit must be a non-negative integer');
    }
    if (!input.idempotencyKey.trim() || !input.payloadHash.trim()) {
      throw new SafeAppError('VALIDATION_FAILED', 'idempotencyKey and payloadHash are required');
    }

    await setAccountRlsInTx(tx, input.accountId);
    await this.lockAccount(tx, input.accountId);

    const existing = await tx
      .select()
      .from(usageReservations)
      .where(eq(usageReservations.idempotencyKey, input.idempotencyKey))
      .limit(1);

    if (existing[0]) {
      if (existing[0].payloadHash !== input.payloadHash) {
        throw new SafeAppError(
          'VERSION_CONFLICT',
          'Idempotency key reused with a different payload hash',
        );
      }
      return existing[0];
    }

    const [reservedAgg] = await tx
      .select({
        total: sql<number>`coalesce(sum(${usageReservations.reservedUnits}), 0)::int`,
      })
      .from(usageReservations)
      .where(
        sql`${usageReservations.accountId} = ${input.accountId} AND ${usageReservations.status} = 'reserved'`,
      );

    const [usedAgg] = await tx
      .select({
        total: sql<number>`coalesce(sum(${usageEvents.totalUnits}), 0)::int`,
      })
      .from(usageEvents)
      .where(
        sql`${usageEvents.accountId} = ${input.accountId} AND ${usageEvents.totalUnits} IS NOT NULL`,
      );

    const currentCommitted = (reservedAgg?.total ?? 0) + (usedAgg?.total ?? 0);
    if (currentCommitted + input.requestedUnits > input.quotaLimit) {
      throw new SafeAppError('QUOTA_EXCEEDED', 'Account usage quota exceeded');
    }

    const now = input.now ?? new Date();
    const [inserted] = await tx
      .insert(usageReservations)
      .values({
        id: `res_${randomUUID()}`,
        accountId: input.accountId,
        idempotencyKey: input.idempotencyKey,
        operation: input.operation,
        requestedUnits: input.requestedUnits,
        reservedUnits: input.requestedUnits,
        status: 'reserved',
        pricingVersion: input.pricingVersion,
        payloadHash: input.payloadHash,
        traceId: input.traceId ?? null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    if (!inserted) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Failed to persist usage reservation');
    }
    return inserted;
  }

  async releaseUsage(input: ReleaseUsageInput): Promise<UsageReservationRow> {
    if (!input.reservationId.trim()) {
      throw new SafeAppError('VALIDATION_FAILED', 'reservationId is required');
    }

    return this.db.transaction(async (tx) => {
      await setAccountRlsInTx(tx, input.accountId);
      await this.lockAccount(tx, input.accountId);

      const [reservation] = await tx
        .select()
        .from(usageReservations)
        .where(
          and(
            eq(usageReservations.id, input.reservationId),
            eq(usageReservations.accountId, input.accountId),
          ),
        )
        .for('update');

      if (!reservation) {
        throw new SafeAppError('NOT_FOUND', 'Usage reservation not found');
      }
      if (reservation.status === 'released') {
        return reservation;
      }
      if (reservation.status === 'reconciled') {
        throw new SafeAppError('VERSION_CONFLICT', 'Cannot release a reconciled reservation');
      }

      const [updated] = await tx
        .update(usageReservations)
        .set({ status: 'released', updatedAt: input.now ?? new Date() })
        .where(
          and(
            eq(usageReservations.id, input.reservationId),
            eq(usageReservations.accountId, input.accountId),
          ),
        )
        .returning();

      if (!updated) {
        throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Failed to release usage reservation');
      }
      return updated;
    });
  }

  async reconcileUsage(input: ReconcileUsageInput): Promise<UsageEventRow> {
    if (!input.idempotencyKey.trim()) {
      throw new SafeAppError('VALIDATION_FAILED', 'idempotencyKey is required');
    }

    const normalized = normalizeUsageMeasurement(input);

    return this.db.transaction(async (tx) => {
      await setAccountRlsInTx(tx, input.accountId);
      await this.lockAccount(tx, input.accountId);

      const existing = await tx
        .select()
        .from(usageEvents)
        .where(eq(usageEvents.idempotencyKey, input.idempotencyKey))
        .limit(1);

      if (existing[0]) {
        return existing[0];
      }

      if (input.reservationId) {
        const [reservation] = await tx
          .select()
          .from(usageReservations)
          .where(
            and(
              eq(usageReservations.id, input.reservationId),
              eq(usageReservations.accountId, input.accountId),
            ),
          )
          .for('update');

        if (!reservation) {
          throw new SafeAppError('NOT_FOUND', 'Usage reservation not found');
        }
        if (reservation.status === 'released') {
          throw new SafeAppError('VERSION_CONFLICT', 'Cannot reconcile a released reservation');
        }
      }

      const now = input.now ?? new Date();
      const [inserted] = await tx
        .insert(usageEvents)
        .values({
          id: `usg_${randomUUID()}`,
          accountId: input.accountId,
          reservationId: input.reservationId ?? null,
          idempotencyKey: input.idempotencyKey,
          provider: normalized.provider,
          model: normalized.model,
          measurementState: normalized.measurementState,
          inputTokens: normalized.inputTokens,
          outputTokens: normalized.outputTokens,
          totalUnits: normalized.totalUnits,
          pricingVersion: normalized.pricingVersion,
          traceId: input.traceId ?? null,
          createdAt: now,
        })
        .returning();

      if (!inserted) {
        throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Failed to persist usage event');
      }

      if (input.reservationId) {
        await tx
          .update(usageReservations)
          .set({ status: 'reconciled', updatedAt: now })
          .where(
            and(
              eq(usageReservations.id, input.reservationId),
              eq(usageReservations.accountId, input.accountId),
            ),
          );
      }

      return inserted;
    });
  }
}

export class PgAuditTrailRepository {
  constructor(private readonly db: AzyncDatabase) {}

  async executeWithMandatoryAudit<T>(
    auditInput: MandatoryAuditInput,
    fn: (tx: AzyncTransaction) => Promise<T>,
  ): Promise<{ result: T; auditEvent: AuditEventRow }> {
    return this.db.transaction(async (tx) => {
      if (auditInput.accountId && auditInput.accountId.trim().length > 0) {
        await setAccountRlsInTx(tx, auditInput.accountId);
      }
      let result: T;
      try {
        result = await fn(tx);
      } catch (err) {
        if (err instanceof SafeAppError) {
          throw err;
        }
        throw new SafeAppError('AUDIT_FAILED', 'Audited mutation failed; transaction rolled back', {
          cause: err,
        });
      }

      const sanitizedPayload = redactSensitiveValue(auditInput.maskedPayload) as Record<
        string,
        unknown
      >;
      try {
        assertNoSecretCanaries(sanitizedPayload, 'audit.maskedPayload');
        assertNoSecretCanaries(
          {
            actorRole: auditInput.actorRole,
            action: auditInput.action,
            targetType: auditInput.targetType,
            targetId: auditInput.targetId,
            reasonCode: auditInput.reasonCode,
          },
          'audit.metadata',
        );
      } catch (err) {
        throw new SafeAppError('AUDIT_FAILED', 'Audit payload failed privacy validation', {
          cause: err,
        });
      }

      try {
        const auditEvent: AuditEventRow = {
          id: `aud_${randomUUID()}`,
          accountId: auditInput.accountId ?? null,
          actorRole: auditInput.actorRole,
          action: auditInput.action,
          targetType: auditInput.targetType,
          targetId: auditInput.targetId,
          outcome: auditInput.outcome,
          reasonCode: auditInput.reasonCode ?? null,
          requestId: auditInput.requestId ?? null,
          traceId: auditInput.traceId ?? null,
          maskedPayload: sanitizedPayload,
          createdAt: auditInput.now ?? new Date(),
        };
        // Omit RETURNING so system/unauthenticated inserts (accountId: null) do not require SELECT visibility
        await tx.insert(auditEvents).values(auditEvent);

        return { result, auditEvent };
      } catch (err) {
        if (err instanceof SafeAppError) {
          throw err;
        }
        throw new SafeAppError('AUDIT_FAILED', 'Mandatory audit write failed; mutation rolled back', {
          cause: err,
        });
      }
    });
  }
}

export class PgOperatorMaskedQueryRepository {
  constructor(private readonly db: AzyncDatabase) {}

  async queryMaskedAuditEvents(
    options: { accountId?: string; limit?: number } = {},
  ): Promise<MaskedAuditEventView[]> {
    const limit = Math.min(Math.max(options.limit ?? 50, 1), 100);
    const rows = options.accountId
      ? await withAccountRls(this.db, options.accountId, (tx) =>
          tx
            .select()
            .from(auditEvents)
            .where(eq(auditEvents.accountId, options.accountId!))
            .orderBy(desc(auditEvents.createdAt))
            .limit(limit),
        )
      : await this.db
          .select()
          .from(auditEvents)
          .orderBy(desc(auditEvents.createdAt))
          .limit(limit);

    return rows.map((row) => ({
      id: row.id,
      accountIdMasked: maskAccountId(row.accountId),
      actorRole: row.actorRole,
      action: row.action,
      targetType: row.targetType,
      targetId: row.targetId,
      outcome: row.outcome,
      reasonCode: row.reasonCode,
      requestId: row.requestId,
      traceId: row.traceId,
      maskedPayload: redactSensitiveValue(row.maskedPayload) as Record<string, unknown>,
      createdAt: row.createdAt,
    }));
  }

  async queryMaskedUsageEvents(
    options: { accountId?: string; limit?: number } = {},
  ): Promise<MaskedUsageEventView[]> {
    const limit = Math.min(Math.max(options.limit ?? 50, 1), 100);
    const rows = options.accountId
      ? await withAccountRls(this.db, options.accountId, (tx) =>
          tx
            .select()
            .from(usageEvents)
            .where(eq(usageEvents.accountId, options.accountId!))
            .orderBy(desc(usageEvents.createdAt))
            .limit(limit),
        )
      : await this.db
          .select()
          .from(usageEvents)
          .orderBy(desc(usageEvents.createdAt))
          .limit(limit);

    return rows.map((row) => ({
      id: row.id,
      accountIdMasked: maskAccountId(row.accountId),
      reservationId: row.reservationId,
      provider: row.provider,
      model: row.model,
      measurementState: row.measurementState as MeasurementState,
      inputTokens: row.inputTokens,
      outputTokens: row.outputTokens,
      totalUnits: row.totalUnits,
      pricingVersion: row.pricingVersion,
      traceId: row.traceId,
      createdAt: row.createdAt,
    }));
  }
}
