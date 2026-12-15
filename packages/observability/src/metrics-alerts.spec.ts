import { describe, expect, it } from 'vitest';
import {
  buildLivenessReport,
  buildReadinessReport,
  createDefaultMetricsRegistry,
  evaluateWorkerHealthAlerts,
} from './index.js';

describe('@azync/observability metrics, alerts, and health unit tests', () => {
  it('enforces low-cardinality label allowlist and renders Prometheus text', () => {
    const registry = createDefaultMetricsRegistry();
    const canary = ['SYNTH', 'CANARY', 'LABEL', '01'].join('_');

    registry.incCounter('azync_http_requests_total', 'Total HTTP requests', {
      service: 'api',
      route_group: 'health',
      method: 'GET',
      status_class: '2xx',
      accountId: 'acct_should_be_dropped',
      email: `leak+${canary}@example.test`,
      jobId: 'job_12345',
    });

    registry.observeHistogram(
      'azync_http_request_duration_ms',
      'HTTP request duration ms',
      18,
      { service: 'api', route_group: 'health', method: 'GET', status_class: '2xx' },
    );

    expect(registry.getDroppedHighCardinalityLabels()).toBe(3);
    const text = registry.renderPrometheusText();
    expect(text).toContain('# TYPE azync_http_requests_total counter');
    expect(text).toContain('service="api"');
    expect(text).toContain('route_group="health"');
    expect(text).not.toContain('acct_should_be_dropped');
    expect(text).not.toContain(canary);
    expect(text).not.toContain('job_12345');
    expect(text).toContain('azync_http_request_duration_ms_bucket{');

    expect(() =>
      registry.observeHistogram('azync_http_requests_total', 'Collision test', 10),
    ).toThrow(/already registered as counter/);
    expect(() =>
      registry.incCounter('azync_http_request_duration_ms', 'Collision test'),
    ).toThrow(/already registered as histogram/);
  });

  it('keeps droppedHighCardinalityLabels accurate across repeated cached label lookups', () => {
    const registry = createDefaultMetricsRegistry();
    const labels = {
      service: 'api',
      route_group: 'me',
      method: 'GET',
      status_class: '2xx',
      userId: 'usr_cached_1',
    };
    registry.incCounter('azync_http_requests_total', 'Total HTTP requests', labels);
    registry.incCounter('azync_http_requests_total', 'Total HTTP requests', labels);
    registry.observeHistogram('azync_http_request_duration_ms', 'Duration', 12, labels);
    expect(registry.getDroppedHighCardinalityLabels()).toBe(3);
  });

  it('evaluates worker heartbeat, queue lag, stale leases, and outbox dead letters', () => {
    const okAlerts = evaluateWorkerHealthAlerts({
      heartbeatAgeSec: 5,
      queuedJobs: 2,
      runningJobs: 1,
      failedJobs: 0,
      staleLeases: 0,
      oldestQueueLagSec: 10,
      outboxPending: 1,
      outboxFailed: 0,
      outboxDeadLetters: 0,
      oldestOutboxLagSec: 4,
      telemetryDropped: 0,
      telemetrySinkFailures: 0,
    });
    expect(okAlerts.every((a) => !a.triggered)).toBe(true);
    expect(okAlerts.find((a) => a.name === 'worker_heartbeat_stale')?.ruleSeverity).toBe('critical');

    const deadWorkerAlerts = evaluateWorkerHealthAlerts({
      heartbeatAgeSec: null,
      queuedJobs: 1,
      runningJobs: 0,
      failedJobs: 0,
      staleLeases: 0,
      oldestQueueLagSec: 0,
      outboxPending: 0,
      outboxFailed: 0,
      outboxDeadLetters: 0,
      oldestOutboxLagSec: 0,
    });
    expect(deadWorkerAlerts.find((a) => a.name === 'worker_heartbeat_stale')?.triggered).toBe(true);

    const triggeredAlerts = evaluateWorkerHealthAlerts({
      heartbeatAgeSec: 180,
      queuedJobs: 12,
      runningJobs: 2,
      failedJobs: 1,
      staleLeases: 2,
      oldestQueueLagSec: 300,
      outboxPending: 5,
      outboxFailed: 1,
      outboxDeadLetters: 3,
      oldestOutboxLagSec: 250,
      telemetryDropped: 4,
      telemetrySinkFailures: 2,
    });
    expect(triggeredAlerts.every((a) => a.triggered)).toBe(true);
  });

  it('keeps /health/ready ready when telemetry sink is degraded, and fails only when database is down', () => {
    const live = buildLivenessReport('api', 42);
    expect(live.status).toBe('ok');
    expect(live.uptimeSec).toBe(42);

    const degradedTelemetry = buildReadinessReport({
      service: 'api',
      database: 'up',
      logStats: { written: 1, buffered: 2, dropped: 1, sinkFailures: 3, maxBufferedEntries: 2 },
      telemetryStats: {
        enqueued: 5,
        exported: 2,
        dropped: 1,
        exportFailures: 2,
        queued: 0,
        maxQueueSize: 5,
      },
    });
    expect(degradedTelemetry.status).toBe('ready');
    expect(degradedTelemetry.checks.database).toBe('up');
    expect(degradedTelemetry.checks.telemetrySink).toBe('degraded');

    const dbDown = buildReadinessReport({
      service: 'api',
      database: 'down',
    });
    expect(dbDown.status).toBe('not_ready');
    expect(dbDown.checks.database).toBe('down');
  });
});
