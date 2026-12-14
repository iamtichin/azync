import { Inject, Injectable, Optional } from '@nestjs/common';
import { count, eq, inArray, and, lt, sql } from 'drizzle-orm';
import {
  jobRuns,
  notificationDeliveries,
  readGlobalObservabilitySummary,
  withAccountRls,
  type AzyncDatabase,
  type AzyncDbTransaction,
} from '@azync/database';
import {
  DEFAULT_ALERT_THRESHOLDS,
  evaluateWorkerHealthAlerts,
  type AlertEvaluation,
  type AlertThresholds,
  type LowCardinalityMetricsRegistry,
  type WorkerHealthMetricsInput,
} from '@azync/observability';

export const WORKER_DB_CLIENT = Symbol('AZYNC_WORKER_DB_CLIENT');
export const WORKER_METRICS_REGISTRY = Symbol('AZYNC_WORKER_METRICS_REGISTRY');

export interface WorkerObservabilitySnapshot {
  checkedAt: string;
  lastLocalHeartbeatAt: string | null;
  metrics: WorkerHealthMetricsInput;
  alerts: AlertEvaluation[];
}

function secondsSince(date: Date | null | undefined, now: Date): number {
  if (!date) return 0;
  return Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));
}

@Injectable()
export class WorkerObservabilityProbe {
  private lastLocalHeartbeatAt: Date | null = null;

  constructor(
    @Optional() @Inject(WORKER_DB_CLIENT) private readonly db?: AzyncDatabase,
    @Optional() @Inject(WORKER_METRICS_REGISTRY) private readonly registry?: LowCardinalityMetricsRegistry,
  ) {}

  recordHeartbeat(now: Date = new Date()): string {
    this.lastLocalHeartbeatAt = now;
    return now.toISOString();
  }

  async collectSnapshot(
    options: {
      accountId?: string;
      now?: Date;
      thresholds?: AlertThresholds;
      telemetryDropped?: number;
      telemetrySinkFailures?: number;
    } = {},
  ): Promise<WorkerObservabilitySnapshot> {
    const now = options.now ?? new Date();
    const thresholds = options.thresholds ?? DEFAULT_ALERT_THRESHOLDS;

    let queuedJobs = 0;
    let runningJobs = 0;
    let failedJobs = 0;
    let staleLeases = 0;
    let oldestQueueLagSec = 0;
    let latestHeartbeatAt: Date | null = this.lastLocalHeartbeatAt;

    let outboxPending = 0;
    let outboxFailed = 0;
    let outboxDeadLetters = 0;
    let oldestOutboxLagSec = 0;

    const queryCounts = async (reader: AzyncDatabase | AzyncDbTransaction) => {
      const jobCounts = await reader
        .select({
          status: jobRuns.status,
          total: count(),
        })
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
        const parsed =
          oldestQueued.oldestCreatedAt instanceof Date
            ? oldestQueued.oldestCreatedAt
            : new Date(oldestQueued.oldestCreatedAt);
        oldestQueueLagSec = secondsSince(parsed, now);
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
        const parsed =
          hbRow.latestHeartbeat instanceof Date
            ? hbRow.latestHeartbeat
            : new Date(hbRow.latestHeartbeat);
        if (!latestHeartbeatAt || parsed.getTime() > latestHeartbeatAt.getTime()) {
          latestHeartbeatAt = parsed;
        }
      }

      const outboxCounts = await reader
        .select({
          status: notificationDeliveries.status,
          total: count(),
        })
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
        const parsed =
          oldestOutbox.oldestCreatedAt instanceof Date
            ? oldestOutbox.oldestCreatedAt
            : new Date(oldestOutbox.oldestCreatedAt);
        oldestOutboxLagSec = secondsSince(parsed, now);
      }
    };

    if (this.db) {
      if (options.accountId) {
        await withAccountRls(this.db, options.accountId, queryCounts);
      } else {
        const summary = await readGlobalObservabilitySummary(this.db, now);
        queuedJobs = summary.queuedJobs;
        runningJobs = summary.runningJobs;
        failedJobs = summary.failedJobs;
        staleLeases = summary.staleLeases;
        oldestQueueLagSec = summary.oldestQueueLagSec;
        if (
          summary.latestHeartbeatAt &&
          (!latestHeartbeatAt || summary.latestHeartbeatAt.getTime() > latestHeartbeatAt.getTime())
        ) {
          latestHeartbeatAt = summary.latestHeartbeatAt;
        }
        outboxPending = summary.outboxPending;
        outboxFailed = summary.outboxFailed;
        outboxDeadLetters = summary.outboxDeadLetters;
        oldestOutboxLagSec = summary.oldestOutboxLagSec;
      }
    }

    const heartbeatAgeSec = latestHeartbeatAt ? secondsSince(latestHeartbeatAt, now) : null;

    const metrics: WorkerHealthMetricsInput = {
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
      telemetryDropped: options.telemetryDropped ?? 0,
      telemetrySinkFailures: options.telemetrySinkFailures ?? 0,
    };

    const alerts = evaluateWorkerHealthAlerts(metrics, thresholds);

    if (this.registry) {
      this.registry.setGauge(
        'azync_worker_queue_lag_seconds',
        'Oldest queued job lag in seconds',
        oldestQueueLagSec,
        { service: 'worker', queue: 'job_runs' },
      );
      this.registry.setGauge(
        'azync_worker_heartbeat_age_seconds',
        'Age of latest worker heartbeat in seconds (-1 if no heartbeat recorded)',
        heartbeatAgeSec ?? -1,
        { service: 'worker' },
      );
      this.registry.setGauge(
        'azync_outbox_dead_letters',
        'Current dead-letter count in notification outbox',
        outboxDeadLetters,
        { service: 'worker', queue: 'notification_deliveries' },
      );
      for (const alert of alerts) {
        this.registry.setGauge(
          'azync_alerts_active',
          'Active alert status (1=triggered, 0=ok)',
          alert.triggered ? 1 : 0,
          { service: 'worker', alert_name: alert.name, severity: alert.ruleSeverity },
        );
      }
    }

    return {
      checkedAt: now.toISOString(),
      lastLocalHeartbeatAt: this.lastLocalHeartbeatAt ? this.lastLocalHeartbeatAt.toISOString() : null,
      metrics,
      alerts,
    };
  }
}
