import http from 'node:http';
import {
  createDefaultMetricsRegistry,
  createSafeLogger,
  createTelemetryRuntime,
} from '@azync/observability';

const args = process.argv.slice(2);
const modeIdx = args.indexOf('--telemetry');
const telemetryEnabled = (modeIdx >= 0 ? args[modeIdx + 1] : 'off') === 'on';
const portIdx = args.indexOf('--port');
const port = portIdx >= 0 && args[portIdx + 1] ? Number.parseInt(args[portIdx + 1], 10) : 3100;
const otlpEndpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT?.trim() || 'http://fake-providers:4000/v1/traces';

const logger = telemetryEnabled ? createSafeLogger({ service: 'api-ab' }) : null;
const metrics = telemetryEnabled ? createDefaultMetricsRegistry() : null;
const telemetry = telemetryEnabled
  ? createTelemetryRuntime({
      serviceName: 'api-ab',
      otlpEndpoint,
      maxQueueSize: 512,
      maxExportBatchSize: 32,
      exportTimeoutMillis: 2000,
    })
  : null;

let flushTimer = null;
if (telemetry) {
  flushTimer = setInterval(() => {
    void telemetry.forceFlush().catch(() => undefined);
  }, 500);
}

const server = http.createServer((req, res) => {
  const startNs = process.hrtime.bigint();
  const finish = () => {
    if (telemetryEnabled && metrics && logger) {
      const durMs = Number(process.hrtime.bigint() - startNs) / 1e6;
      metrics.incCounter('azync_http_requests_total', 'Total HTTP requests', {
        service: 'api-ab',
        route_group: 'ab_probe',
        method: req.method ?? 'GET',
        status_class: '2xx',
      });
      metrics.observeHistogram(
        'azync_http_request_duration_ms',
        'HTTP request duration in ms',
        durMs,
        { service: 'api-ab', route_group: 'ab_probe', method: req.method ?? 'GET', status_class: '2xx' },
      );
      logger.info('api.ab_request', { outcome: 'ok', durationMs: Number(durMs.toFixed(2)) });
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, telemetry: telemetryEnabled ? 'on' : 'off' }));
  };

  if (telemetry) {
    void telemetry
      .withTraceSpan('api.ab_request', async () => {
        finish();
      }, { attributes: { 'http.method': req.method ?? 'GET', 'azync.route_group': 'ab_probe' } })
      .catch(() => {
        if (!res.headersSent) {
          res.writeHead(500);
          res.end();
        }
      });
  } else {
    finish();
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`AB benchmark server listening on 0.0.0.0:${port} (telemetry=${telemetryEnabled ? 'on' : 'off'})`);
});

const shutdown = async () => {
  if (flushTimer) clearInterval(flushTimer);
  if (telemetry) await telemetry.shutdown().catch(() => undefined);
  server.close(() => process.exit(0));
};
process.once('SIGTERM', () => { void shutdown(); });
process.once('SIGINT', () => { void shutdown(); });
