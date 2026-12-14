import { Controller, Get, Header, Inject, Optional, Query, Req, UseGuards } from '@nestjs/common';
import { and, count, desc, eq, inArray, lt, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  accounts,
  auditEvents,
  jobRuns,
  notificationDeliveries,
  readGlobalObservabilitySummary,
  usageEvents,
  withAccountRls,
  type AzyncDatabase,
  type AzyncDbTransaction,
} from '@azync/database';
import {
  createDefaultMetricsRegistry,
  evaluateWorkerHealthAlerts,
  type LowCardinalityMetricsRegistry,
  type SafeLogger,
  type TelemetryRuntime,
} from '@azync/observability';
import {
  maskAccountId,
  PgAuditTrailRepository,
  PgOperatorMaskedQueryRepository,
  redactSensitiveValue,
  SafeAppError,
  type MeasurementState,
} from '@azync/security';
import { AUDIT_REPO } from '../auth/controller.js';
import { AuthSessionGuard, DB_CLIENT, type AuthenticatedRequest } from '../auth/guard.js';
import { SAFE_LOGGER } from '../auth/safe-error.filter.js';
import { METRICS_REGISTRY, TELEMETRY_RUNTIME } from './health.controller.js';
import { OperatorRoleGuard, sanitizeRequestId } from './operator.guard.js';

const OpsDiagnosticsQuerySchema = z
  .object({
    accountId: z.string().trim().min(1).max(128).optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict();

function secondsSince(date: Date | null | undefined, now: Date): number {
  if (!date) return 0;
  return Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));
}

@Controller()
@UseGuards(AuthSessionGuard, OperatorRoleGuard)
export class OpsController {
  private readonly registry: LowCardinalityMetricsRegistry;

  constructor(
    @Optional() @Inject(DB_CLIENT) private readonly db?: AzyncDatabase,
    @Optional() @Inject(AUDIT_REPO) private readonly auditRepo?: PgAuditTrailRepository,
    @Optional() @Inject(SAFE_LOGGER) private readonly logger?: SafeLogger,
    @Optional() @Inject(TELEMETRY_RUNTIME) private readonly telemetry?: TelemetryRuntime,
    @Optional() @Inject(METRICS_REGISTRY) metrics?: LowCardinalityMetricsRegistry,
  ) {
    this.registry = metrics ?? createDefaultMetricsRegistry();
  }

  @Get('metrics')
  @Header('Content-Type', 'text/plain; version=0.0.4; charset=utf-8')
  getMetrics(): string {
    const logStats = this.logger?.getStats();
    const telStats = this.telemetry?.getStats();
    this.registry.setGauge(
      'azync_telemetry_dropped_entries',
      'Dropped log and span telemetry entries due to bounded buffer limits',
      (logStats?.dropped ?? 0) + (telStats?.dropped ?? 0),
      { service: 'api' },
    );
    this.registry.setGauge(
      'azync_telemetry_sink_failures',
      'Telemetry sink write/export failures',
      (logStats?.sinkFailures ?? 0) + (telStats?.exportFailures ?? 0),
      { service: 'api' },
    );
    this.registry.incCounter('azync_http_requests_total', 'Total HTTP requests', {
      service: 'api',
      route_group: 'metrics',
      method: 'GET',
      status_class: '2xx',
    });
    return this.registry.renderPrometheusText();
  }

  @Get('ops/diagnostics')
  async getDiagnostics(@Req() req: AuthenticatedRequest, @Query() rawQuery: unknown) {
    const parsed = OpsDiagnosticsQuerySchema.safeParse(rawQuery ?? {});
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid ops diagnostics query');
    }

    const principal = req.authPrincipal!;
    const requestId = sanitizeRequestId(req.headers['x-request-id']);

    if (this.db && !this.auditRepo) {
      throw new SafeAppError('AUDIT_FAILED', 'Mandatory audit repository is not configured');
    }

    const targetAccountId = parsed.data.accountId;
    const limit = parsed.data.limit;
    const now = new Date();

    let auditAccountId: string | null = null;
    if (targetAccountId && this.db) {
      const [acctRow] = await this.db
        .select({ id: accounts.id })
        .from(accounts)
        .where(eq(accounts.id, targetAccountId))
        .limit(1);
      if (acctRow) {
        auditAccountId = targetAccountId;
      }
    }

    if (this.auditRepo) {
      await this.auditRepo.executeWithMandatoryAudit(
        {
          accountId: auditAccountId,
          actorRole: principal.role,
          action: 'ops.diagnostics_queried',
          targetType: 'ops_diagnostics',
          targetId: targetAccountId ? maskAccountId(targetAccountId) : 'global',
          outcome: 'succeeded',
          requestId,
          maskedPayload: {
            operatorAccountIdMasked: maskAccountId(principal.accountId),
            targetAccountIdMasked: targetAccountId ? maskAccountId(targetAccountId) : null,
            targetAccountExists: targetAccountId ? auditAccountId !== null : null,
            limit,
          },
          now,
        },
        async () => undefined,
      );
    }

    let maskedAuditEvents: unknown[] = [];
    let maskedUsageEvents: unknown[] = [];
    let maskedJobRuns: unknown[] = [];
    let maskedOutbox: unknown[] = [];

    let queuedJobs = 0;
    let runningJobs = 0;
    let failedJobs = 0;
    let staleLeases = 0;
    let oldestQueueLagSec = 0;
    let heartbeatAgeSec: number | null = null;
    let outboxPending = 0;
    let outboxFailed = 0;
    let outboxDeadLetters = 0;
    let oldestOutboxLagSec = 0;

    if (this.db) {
      const readAggregates = async (reader: AzyncDatabase | AzyncDbTransaction) => {
        const jobRows = await reader
          .select({
            id: jobRuns.id,
            accountId: jobRuns.accountId,
            runType: jobRuns.runType,
            status: jobRuns.status,
            attemptCount: jobRuns.attemptCount,
            maxAttempts: jobRuns.maxAttempts,
            errorCode: jobRuns.errorCode,
            heartbeatAt: jobRuns.heartbeatAt,
            createdAt: jobRuns.createdAt,
          })
          .from(jobRuns)
          .where(targetAccountId ? eq(jobRuns.accountId, targetAccountId) : undefined)
          .orderBy(desc(jobRuns.createdAt))
          .limit(limit);

        maskedJobRuns = jobRows.map((row) =>
          redactSensitiveValue({
            id: row.id,
            accountIdMasked: maskAccountId(row.accountId),
            runType: row.runType,
            status: row.status,
            attemptCount: row.attemptCount,
            maxAttempts: row.maxAttempts,
            errorCode: row.errorCode,
            heartbeatAt: row.heartbeatAt,
            createdAt: row.createdAt,
          }),
        );

        const outboxRows = await reader
          .select({
            id: notificationDeliveries.id,
            accountId: notificationDeliveries.accountId,
            status: notificationDeliveries.status,
            attemptCount: notificationDeliveries.attemptCount,
            maxAttempts: notificationDeliveries.maxAttempts,
            lastErrorCode: notificationDeliveries.lastErrorCode,
            createdAt: notificationDeliveries.createdAt,
          })
          .from(notificationDeliveries)
          .where(targetAccountId ? eq(notificationDeliveries.accountId, targetAccountId) : undefined)
          .orderBy(desc(notificationDeliveries.createdAt))
          .limit(limit);

        maskedOutbox = outboxRows.map((row) =>
          redactSensitiveValue({
            id: row.id,
            accountIdMasked: maskAccountId(row.accountId),
            status: row.status,
            attemptCount: row.attemptCount,
            maxAttempts: row.maxAttempts,
            lastErrorCode: row.lastErrorCode,
            createdAt: row.createdAt,
          }),
        );

        const jobCounts = await reader
          .select({ status: jobRuns.status, total: count() })
          .from(jobRuns)
          .where(inArray(jobRuns.status, ['queued', 'running', 'failed']))
          .groupBy(jobRuns.status);
        for (const row of jobCounts) {
          if (row.status === 'queued') queuedJobs = Number(row.total);
          if (row.status === 'running') runningJobs = Number(row.total);
          if (row.status === 'failed') failedJobs = Number(row.total);
        }

        const [oldestQueued] = await reader
          .select({ oldestCreatedAt: sql<Date | null>`min(${jobRuns.createdAt})` })
          .from(jobRuns)
          .where(eq(jobRuns.status, 'queued'));
        if (oldestQueued?.oldestCreatedAt) {
          const parsedDate =
            oldestQueued.oldestCreatedAt instanceof Date
              ? oldestQueued.oldestCreatedAt
              : new Date(oldestQueued.oldestCreatedAt);
          oldestQueueLagSec = secondsSince(parsedDate, now);
        }

        const [staleRow] = await reader
          .select({ total: count() })
          .from(jobRuns)
          .where(and(eq(jobRuns.status, 'running'), lt(jobRuns.leaseExpiresAt, now)));
        staleLeases = Number(staleRow?.total ?? 0);

        const [hbRow] = await reader
          .select({ latestHeartbeat: sql<Date | null>`max(${jobRuns.heartbeatAt})` })
          .from(jobRuns);
        if (hbRow?.latestHeartbeat) {
          const parsedHb =
            hbRow.latestHeartbeat instanceof Date
              ? hbRow.latestHeartbeat
              : new Date(hbRow.latestHeartbeat);
          heartbeatAgeSec = secondsSince(parsedHb, now);
        }

        const outboxCounts = await reader
          .select({ status: notificationDeliveries.status, total: count() })
          .from(notificationDeliveries)
          .where(inArray(notificationDeliveries.status, ['pending', 'failed', 'dead_letter']))
          .groupBy(notificationDeliveries.status);
        for (const row of outboxCounts) {
          if (row.status === 'pending') outboxPending = Number(row.total);
          if (row.status === 'failed') outboxFailed = Number(row.total);
          if (row.status === 'dead_letter') outboxDeadLetters = Number(row.total);
        }

        const [oldestOutbox] = await reader
          .select({ oldestCreatedAt: sql<Date | null>`min(${notificationDeliveries.createdAt})` })
          .from(notificationDeliveries)
          .where(eq(notificationDeliveries.status, 'pending'));
        if (oldestOutbox?.oldestCreatedAt) {
          const parsedDate =
            oldestOutbox.oldestCreatedAt instanceof Date
              ? oldestOutbox.oldestCreatedAt
              : new Date(oldestOutbox.oldestCreatedAt);
          oldestOutboxLagSec = secondsSince(parsedDate, now);
        }
      };

      if (targetAccountId) {
        // Single consolidated withAccountRls transaction for all tenant-scoped tables.
        await withAccountRls(this.db, targetAccountId, async (tx) => {
          const auditRows = await tx
            .select()
            .from(auditEvents)
            .where(eq(auditEvents.accountId, targetAccountId))
            .orderBy(desc(auditEvents.createdAt))
            .limit(limit);
          maskedAuditEvents = auditRows.map((row) => ({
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

          const usageRows = await tx
            .select()
            .from(usageEvents)
            .where(eq(usageEvents.accountId, targetAccountId))
            .orderBy(desc(usageEvents.createdAt))
            .limit(limit);
          maskedUsageEvents = usageRows.map((row) => ({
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

          await readAggregates(tx);
        });
      } else {
        const maskedRepo = new PgOperatorMaskedQueryRepository(this.db);
        maskedAuditEvents = await maskedRepo.queryMaskedAuditEvents({ limit });
        maskedUsageEvents = await maskedRepo.queryMaskedUsageEvents({ limit });
        const summary = await readGlobalObservabilitySummary(this.db, now);
        queuedJobs = summary.queuedJobs;
        runningJobs = summary.runningJobs;
        failedJobs = summary.failedJobs;
        staleLeases = summary.staleLeases;
        oldestQueueLagSec = summary.oldestQueueLagSec;
        heartbeatAgeSec = summary.latestHeartbeatAt
          ? secondsSince(summary.latestHeartbeatAt, now)
          : null;
        outboxPending = summary.outboxPending;
        outboxFailed = summary.outboxFailed;
        outboxDeadLetters = summary.outboxDeadLetters;
        oldestOutboxLagSec = summary.oldestOutboxLagSec;
      }
    }

    const logStats = this.logger?.getStats();
    const telStats = this.telemetry?.getStats();
    const alerts = evaluateWorkerHealthAlerts({
      heartbeatAgeSec,
      queuedJobs,
      runningJobs,
      failedJobs,
      staleLeases,
      oldestQueueLagSec,
      outboxPending,
      outboxFailed,
      outboxDeadLetters,
      oldestOutboxLagSec,
      telemetryDropped: (logStats?.dropped ?? 0) + (telStats?.dropped ?? 0),
      telemetrySinkFailures: (logStats?.sinkFailures ?? 0) + (telStats?.exportFailures ?? 0),
    });

    return {
      status: 'ok',
      queriedAt: now.toISOString(),
      targetAccountIdMasked: targetAccountId ? maskAccountId(targetAccountId) : null,
      alerts,
      auditEvents: maskedAuditEvents,
      usageEvents: maskedUsageEvents,
      jobRuns: maskedJobRuns,
      notificationDeliveries: maskedOutbox,
    };
  }
}
