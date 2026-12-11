import type { LogBufferStats } from './logger.js';
import type { TelemetryStats } from './tracing.js';

export type DatabaseReadinessStatus = 'up' | 'down' | 'not_configured';
export type TelemetrySinkStatus = 'healthy' | 'degraded';

export interface LivenessReport {
  status: 'ok';
  service: string;
  uptimeSec: number;
  checkedAt: string;
}

export interface ReadinessReport {
  status: 'ready' | 'not_ready';
  service: string;
  checkedAt: string;
  checks: {
    database: DatabaseReadinessStatus;
    telemetrySink: TelemetrySinkStatus;
  };
  telemetry: {
    logBuffered: number;
    logDropped: number;
    logSinkFailures: number;
    spanQueued: number;
    spanDropped: number;
    spanExportFailures: number;
  };
}

export function buildLivenessReport(
  service: string,
  uptimeSec = Math.floor(process.uptime()),
  now: Date = new Date(),
): LivenessReport {
  return {
    status: 'ok',
    service,
    uptimeSec,
    checkedAt: now.toISOString(),
  };
}

/**
 * Builds `/health/ready` report.
 * Critical invariant (`P07.6`, `P07.8`): optional external telemetry sink degradation
 * (`telemetrySink: 'degraded'`) NEVER fails service readiness (`status: 'ready'`).
 * Only core dependency failure (`database === 'down'`) marks the service `not_ready`.
 */
export function buildReadinessReport(params: {
  service: string;
  database: DatabaseReadinessStatus;
  logStats?: LogBufferStats;
  telemetryStats?: TelemetryStats;
  now?: Date;
}): ReadinessReport {
  const logBuffered = params.logStats?.buffered ?? 0;
  const logDropped = params.logStats?.dropped ?? 0;
  const logSinkFailures = params.logStats?.sinkFailures ?? 0;
  const spanQueued = params.telemetryStats?.queued ?? 0;
  const spanDropped = params.telemetryStats?.dropped ?? 0;
  const spanExportFailures = params.telemetryStats?.exportFailures ?? 0;

  const isTelemetryDegraded =
    logSinkFailures > 0 || logDropped > 0 || spanExportFailures > 0 || spanDropped > 0;

  const isReady = params.database !== 'down';

  return {
    status: isReady ? 'ready' : 'not_ready',
    service: params.service,
    checkedAt: (params.now ?? new Date()).toISOString(),
    checks: {
      database: params.database,
      telemetrySink: isTelemetryDegraded ? 'degraded' : 'healthy',
    },
    telemetry: {
      logBuffered,
      logDropped,
      logSinkFailures,
      spanQueued,
      spanDropped,
      spanExportFailures,
    },
  };
}
