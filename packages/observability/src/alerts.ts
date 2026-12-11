export type AlertSeverity = 'ok' | 'warning' | 'critical';

export interface AlertThresholds {
  maxHeartbeatAgeSec: number;
  maxQueueLagSec: number;
  maxOutboxLagSec: number;
  maxStaleLeases: number;
  maxOutboxDeadLetters: number;
  maxTelemetryDrops: number;
}

export const DEFAULT_ALERT_THRESHOLDS: AlertThresholds = {
  maxHeartbeatAgeSec: 60,
  maxQueueLagSec: 120,
  maxOutboxLagSec: 120,
  maxStaleLeases: 0,
  maxOutboxDeadLetters: 0,
  maxTelemetryDrops: 0,
};

export interface WorkerHealthMetricsInput {
  heartbeatAgeSec: number | null;
  queuedJobs: number;
  runningJobs: number;
  failedJobs: number;
  staleLeases: number;
  oldestQueueLagSec: number;
  outboxPending: number;
  outboxFailed: number;
  outboxDeadLetters: number;
  oldestOutboxLagSec: number;
  telemetryDropped?: number;
  telemetrySinkFailures?: number;
}

export interface AlertEvaluation {
  name:
    | 'worker_heartbeat_stale'
    | 'job_queue_lag'
    | 'job_stale_leases'
    | 'outbox_lag'
    | 'outbox_dead_letters'
    | 'telemetry_sink_degraded';
  ruleSeverity: 'warning' | 'critical';
  severity: AlertSeverity;
  triggered: boolean;
  observed: number | null;
  threshold: number;
  summary: string;
}

export function evaluateWorkerHealthAlerts(
  input: WorkerHealthMetricsInput,
  thresholds: AlertThresholds = DEFAULT_ALERT_THRESHOLDS,
): AlertEvaluation[] {
  const alerts: AlertEvaluation[] = [];

  const hasPendingWork =
    input.queuedJobs > 0 || input.runningJobs > 0 || input.outboxPending > 0;
  const heartbeatTriggered =
    (input.heartbeatAgeSec === null && hasPendingWork) ||
    (input.heartbeatAgeSec !== null && input.heartbeatAgeSec > thresholds.maxHeartbeatAgeSec);
  alerts.push({
    name: 'worker_heartbeat_stale',
    ruleSeverity: 'critical',
    severity: heartbeatTriggered ? 'critical' : 'ok',
    triggered: heartbeatTriggered,
    observed: input.heartbeatAgeSec,
    threshold: thresholds.maxHeartbeatAgeSec,
    summary: heartbeatTriggered
      ? input.heartbeatAgeSec === null
        ? 'Worker heartbeat missing while queued/running work or pending outbox items exist'
        : `Worker heartbeat age ${input.heartbeatAgeSec}s exceeds ${thresholds.maxHeartbeatAgeSec}s`
      : 'Worker heartbeat within threshold',
  });

  const queueLagTriggered = input.oldestQueueLagSec > thresholds.maxQueueLagSec;
  alerts.push({
    name: 'job_queue_lag',
    ruleSeverity: 'warning',
    severity: queueLagTriggered ? 'warning' : 'ok',
    triggered: queueLagTriggered,
    observed: input.oldestQueueLagSec,
    threshold: thresholds.maxQueueLagSec,
    summary: queueLagTriggered
      ? `Oldest queued job lag ${input.oldestQueueLagSec}s exceeds ${thresholds.maxQueueLagSec}s`
      : 'Job queue lag within threshold',
  });

  const staleLeasesTriggered = input.staleLeases > thresholds.maxStaleLeases;
  alerts.push({
    name: 'job_stale_leases',
    ruleSeverity: 'critical',
    severity: staleLeasesTriggered ? 'critical' : 'ok',
    triggered: staleLeasesTriggered,
    observed: input.staleLeases,
    threshold: thresholds.maxStaleLeases,
    summary: staleLeasesTriggered
      ? `Detected ${input.staleLeases} expired running job lease(s)`
      : 'No stale job leases',
  });

  const outboxLagTriggered = input.oldestOutboxLagSec > thresholds.maxOutboxLagSec;
  alerts.push({
    name: 'outbox_lag',
    ruleSeverity: 'warning',
    severity: outboxLagTriggered ? 'warning' : 'ok',
    triggered: outboxLagTriggered,
    observed: input.oldestOutboxLagSec,
    threshold: thresholds.maxOutboxLagSec,
    summary: outboxLagTriggered
      ? `Oldest pending notification outbox lag ${input.oldestOutboxLagSec}s exceeds ${thresholds.maxOutboxLagSec}s`
      : 'Notification outbox lag within threshold',
  });

  const deadLettersTriggered = input.outboxDeadLetters > thresholds.maxOutboxDeadLetters;
  alerts.push({
    name: 'outbox_dead_letters',
    ruleSeverity: 'critical',
    severity: deadLettersTriggered ? 'critical' : 'ok',
    triggered: deadLettersTriggered,
    observed: input.outboxDeadLetters,
    threshold: thresholds.maxOutboxDeadLetters,
    summary: deadLettersTriggered
      ? `Notification outbox has ${input.outboxDeadLetters} dead-letter item(s)`
      : 'No notification outbox dead letters',
  });

  const telemetryDrops = (input.telemetryDropped ?? 0) + (input.telemetrySinkFailures ?? 0);
  const telemetryDegraded = telemetryDrops > thresholds.maxTelemetryDrops;
  alerts.push({
    name: 'telemetry_sink_degraded',
    ruleSeverity: 'warning',
    severity: telemetryDegraded ? 'warning' : 'ok',
    triggered: telemetryDegraded,
    observed: telemetryDrops,
    threshold: thresholds.maxTelemetryDrops,
    summary: telemetryDegraded
      ? `Telemetry sink degraded (${telemetryDrops} drops/failures); core service unaffected`
      : 'Telemetry sink healthy',
  });

  return alerts;
}
