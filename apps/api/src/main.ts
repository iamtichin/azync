import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { createRuntimeDbConnection } from '@azync/database';
import {
  createDefaultMetricsRegistry,
  createSafeLogger,
  createTelemetryRuntime,
} from '@azync/observability';
import { PgAuditTrailRepository } from '@azync/security';
import { AppModule } from './app.module.js';
import { resolveApiHost } from './host.js';
import {
  configureApiApp,
  createAzyncAuth,
  FakeAuthMailer,
  validateAuthSecret,
} from './auth/index.js';

const logger = createSafeLogger({ service: 'api' });
const metricsRegistry = createDefaultMetricsRegistry();
const otlpEndpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT?.trim();
const telemetry = otlpEndpoint
  ? createTelemetryRuntime({ serviceName: 'api', otlpEndpoint })
  : undefined;

const port = Number(process.env.PORT ?? '3000');
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error('PORT must be an integer from 0 to 65535');
}
const host = resolveApiHost(process.env.HOST);

const databaseUrl = process.env.API_DATABASE_URL?.trim();
let auth: ReturnType<typeof createAzyncAuth> | undefined;
let dbClose: (() => Promise<void>) | undefined;
let moduleRef: ReturnType<typeof AppModule.forRoot> = AppModule.forRoot({
  logger,
  metricsRegistry,
  ...(telemetry ? { telemetry } : {}),
});

if (databaseUrl) {
  const secret = validateAuthSecret(process.env.AUTH_SECRET);
  const conn = createRuntimeDbConnection(process.env, 'api_runtime');
  dbClose = conn.close;
  const mailer = new FakeAuthMailer();
  const baseURL = process.env.AUTH_BASE_URL?.trim() || `http://127.0.0.1:${port}`;
  auth = createAzyncAuth({ db: conn.db, secret, baseURL, mailer, logger });
  const auditRepo = new PgAuditTrailRepository(conn.db);
  moduleRef = AppModule.forRoot({
    auth,
    db: conn.db,
    auditRepo,
    logger,
    metricsRegistry,
    ...(telemetry ? { telemetry } : {}),
  });
} else if (process.env.NODE_ENV === 'production') {
  throw new Error('API_DATABASE_URL and AUTH_SECRET are required in production');
}

const app = await NestFactory.create<NestExpressApplication>(moduleRef, {
  logger: false,
  bodyParser: false,
});
configureApiApp(app, { ...(auth ? { auth } : {}), logger });
app.enableShutdownHooks();

if (dbClose || telemetry) {
  const closePool = dbClose;
  process.once('beforeExit', () => {
    if (closePool) void closePool();
    if (telemetry) void telemetry.shutdown();
  });
}

await app.listen(port, host);
logger.info('api.listening', { outcome: 'started', meta: { port, host } });
