import { Controller, Get, Header, Inject, Optional, Query, Req, UseGuards } from '@nestjs/common';
import { and, count, desc, eq, inArray, lt, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  jobRuns,
  notificationDeliveries,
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
} from '@azync/security';
import { AUDIT_REPO } from '../auth/controller.js';
import { AuthSessionGuard, DB_CLIENT, type AuthenticatedRequest } from '../auth/guard.js';
import { SAFE_LOGGER } from '../auth/safe-error.filter.js';
import { METRICS_REGISTRY, TELEMETRY_RUNTIME } from './health.controller.js';
import { OperatorRoleGuard } from './operator.guard.js';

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
      'azync_telemetry_dropped_total',
      'Dropped log and span telemetry entries due to bounded buffer limits',
      (logStats?.dropped ?? 0) + (telStats?.dropped ?? 0),
      { service: 'api' },
    );
    this.registry.setGauge(
      'azync_telemetry_sink_failures_total',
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
    const requestIdHeader = req.headers['x-request-id'];
    const requestId =
      typeof requestIdHeader === 'string' && requestIdHeader.trim().length > 0
        ? requestIdHeader.trim()
        : null;

    if (this.db && !this.auditRepo) {
      throw new SafeAppError('AUDIT_FAILED', 'Mandatory audit repository is not configured');
    }

    const targetAccountId = parsed.data.accountId;
    const limit = parsed.data.limit;
    const now = new Date();

    if (this.auditRepo) {
      await this.auditRepo.executeWithMandatoryAudit(
        {
          accountId: targetAccountId ?? null,
          actorRole: principal.role,
          action: 'ops.diagnostics_queried',
          targetType: 'ops_diagnostics',
          targetId: targetAccountId ? maskAccountId(targetAccountId) : 'global',
          outcome: 'succeeded',
          requestId,
          maskedPayload: {
            operatorAccountIdMasked: maskAccountId(principal.accountId),
            targetAccountIdMasked: targetAccountId ? maskAccountId(targetAccountId) : null,
            limit,
          },
          now,
        },
        async () => undefined,
      );
    }

    let auditEvents: unknown[] = [];
    let usageEvents: unknown[] = [];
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
      const maskedRepo = new PgOperatorMaskedQueryRepository(this.db);
      auditEvents = await maskedRepo.queryMaskedAuditEvents({
        ...(targetAccountId ? { accountId: targetAccountId } : {}),
        limit,
      });
      usageEvents = await maskedRepo.queryMaskedUsageEvents({
        ...(targetAccountId ? { accountId: targetAccountId } : {}),
        limit,
      });

      const jobRows = targetAccountId
        ? await withAccountRls(this.db, targetAccountId, (tx) =>
            tx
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
              .where(eq(jobRuns.accountId, targetAccountId))
              .orderBy(desc(jobRuns.createdAt))
              .limit(limit),
          )
        : await this.db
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

      const outboxRows = targetAccountId
        ? await withAccountRls(this.db, targetAccountId, (tx) =>
            tx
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
              .where(eq(notificationDeliveries.accountId, targetAccountId))
              .orderBy(desc(notificationDeliveries.createdAt))
              .limit(limit),
          )
        : await this.db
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

      const readAggregates = async (reader: AzyncDatabase | AzyncDbTransaction) => {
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
        await withAccountRls(this.db, targetAccountId, readAggregates);
      } else {
        await readAggregates(this.db);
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
      auditEvents,
      usageEvents,
      jobRuns: maskedJobRuns,
      notificationDeliveries: maskedOutbox,
    };
  }
}
