import { rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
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
import { NotificationService } from './notifications/index.js';
import { seedDevSyntheticJobsIfEnabled } from './jobs/index.js';
import {
  AccountDeletionService,
  FakeProcessorDeletionSink,
  FileDeletionTombstoneJournal,
  type AccountArtifactPurgePort,
} from './security/index.js';

const logger = createSafeLogger({ service: 'api' });
const metricsRegistry = createDefaultMetricsRegistry();
const otlpEndpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT?.trim();
const rawSampleRate = process.env.OTEL_TRACES_SAMPLER_ARG?.trim();
const sampleRate = rawSampleRate ? Number(rawSampleRate) : 1;
if (!Number.isFinite(sampleRate) || sampleRate < 0 || sampleRate > 1) {
  throw new Error('OTEL_TRACES_SAMPLER_ARG must be a finite number between 0 and 1');
}
const telemetry = otlpEndpoint
  ? createTelemetryRuntime({
      serviceName: 'api',
      otlpEndpoint,
      maxQueueSize: 2048,
      maxExportBatchSize: 64,
      scheduledDelayMillis: 250,
      sampleRate,
    })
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
  await seedDevSyntheticJobsIfEnabled(conn.db);
  const mailer = new FakeAuthMailer();
  const baseURL = process.env.AUTH_BASE_URL?.trim() || `http://127.0.0.1:${port}`;
  auth = createAzyncAuth({ db: conn.db, secret, baseURL, mailer, logger });
  const auditRepo = new PgAuditTrailRepository(conn.db);
  const notificationService = new NotificationService(conn.db);
  const runtimeStateDir =
    process.env.AZYNC_ARTIFACT_STORAGE_DIR?.trim() || path.join(tmpdir(), 'azync-api-runtime');
  const artifactPurge: AccountArtifactPurgePort = {
    purgeAccountArtifacts(accountId: string): number {
      const targetDir = path.join(runtimeStateDir, 'artifacts', accountId);
      rmSync(targetDir, { recursive: true, force: true });
      return 0;
    },
  };
  const deletionService = new AccountDeletionService(
    conn.db,
    artifactPurge,
    new FakeProcessorDeletionSink(),
    new FileDeletionTombstoneJournal(path.join(runtimeStateDir, 'deletion-tombstones.jsonl')),
  );
  moduleRef = AppModule.forRoot({
    auth,
    db: conn.db,
    auditRepo,
    deletionService,
    notificationService,
    mailer,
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
configureApiApp(app, {
  ...(auth ? { auth } : {}),
  logger,
  metricsRegistry,
  ...(telemetry ? { telemetry } : {}),
});
app.enableShutdownHooks();

let shuttingDown = false;
const gracefulShutdown = async () => {
  if (shuttingDown) return;
  shuttingDown = true;
  try {
    await app.close();
  } catch {
    // best effort
  }
  try {
    await dbClose?.();
  } catch {
    // best effort
  }
  try {
    await telemetry?.shutdown();
  } catch {
    // best effort
  }
  process.exit(0);
};
process.once('SIGTERM', () => {
  void gracefulShutdown();
});
process.once('SIGINT', () => {
  void gracefulShutdown();
});

await app.listen(port, host);
logger.info('api.listening', { outcome: 'started', meta: { port, host } });
