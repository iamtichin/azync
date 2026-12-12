import type { IncomingMessage, ServerResponse } from 'node:http';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { AzyncDatabase } from '@azync/database';
import type {
  LowCardinalityMetricsRegistry,
  SafeLogger,
  TelemetryRuntime,
} from '@azync/observability';
import { PgAuditTrailRepository } from '@azync/security';
import { toNodeHandler } from 'better-auth/node';
import { AppModule } from '../app.module.js';
import type { AccountDeletionService } from '../security/deletion-coordinator.js';
import type { NotificationService } from '../notifications/index.js';
import type { AzyncAuthInstance } from './better-auth.js';
import { SafeErrorExceptionFilter } from './safe-error.filter.js';

export interface ConfigureApiAppOptions {
  auth?: AzyncAuthInstance;
  logger?: SafeLogger;
}

interface ExpressLikeApp {
  all(
    path: string,
    handler: (req: IncomingMessage & { originalUrl?: string }, res: ServerResponse, next: (err?: unknown) => void) => void,
  ): void;
}

/**
 * Configure Express middleware and Better Auth mounting on a Nest application
 * created with `{ bodyParser: false }`.
 *
 * Mounts Better Auth's `toNodeHandler(auth)` BEFORE `useBodyParser('json')` so Better Auth
 * can read the raw request stream cleanly, then registers JSON/urlencoded body parsers
 * for standard NestJS controllers and the global `SafeErrorExceptionFilter`.
 */
export function configureApiApp(
  app: NestExpressApplication,
  options: ConfigureApiAppOptions = {},
): NestExpressApplication {
  app.useGlobalFilters(new SafeErrorExceptionFilter(options.logger));

  const expressApp = app.getHttpAdapter().getInstance() as ExpressLikeApp;

  if (options.auth) {
    const nodeHandler = toNodeHandler(options.auth);
    expressApp.all('/api/auth/*splat', (req, res, next) => {
      if (req.url && !req.url.startsWith('/api/auth') && req.originalUrl) {
        req.url = req.originalUrl;
      }
      void nodeHandler(req, res).catch(next);
    });
  }

  app.useBodyParser('json', { limit: '256kb' });
  app.useBodyParser('urlencoded', { extended: true, limit: '256kb' });

  return app;
}

export interface StartAzyncApiServerOptions {
  auth?: AzyncAuthInstance;
  db?: AzyncDatabase;
  auditRepo?: PgAuditTrailRepository;
  deletionService?: AccountDeletionService;
  notificationService?: NotificationService;
  logger?: SafeLogger;
  telemetry?: TelemetryRuntime;
  metricsRegistry?: LowCardinalityMetricsRegistry;
  port?: number;
}

export async function startAzyncApiServer(options: StartAzyncApiServerOptions = {}): Promise<{
  app: NestExpressApplication;
  baseUrl: string;
  close: () => Promise<void>;
}> {
  const moduleRef = AppModule.forRoot({
    ...(options.auth ? { auth: options.auth } : {}),
    ...(options.db ? { db: options.db } : {}),
    ...(options.auditRepo ? { auditRepo: options.auditRepo } : {}),
    ...(options.deletionService ? { deletionService: options.deletionService } : {}),
    ...(options.notificationService ? { notificationService: options.notificationService } : {}),
    ...(options.logger ? { logger: options.logger } : {}),
    ...(options.telemetry ? { telemetry: options.telemetry } : {}),
    ...(options.metricsRegistry ? { metricsRegistry: options.metricsRegistry } : {}),
  });

  const app = await NestFactory.create<NestExpressApplication>(moduleRef, {
    logger: false,
    bodyParser: false,
  });
  configureApiApp(app, {
    ...(options.auth ? { auth: options.auth } : {}),
    ...(options.logger ? { logger: options.logger } : {}),
  });
  await app.listen(options.port ?? 0, '127.0.0.1');
  const address = app.getHttpServer().address() as { port: number };
  return {
    app,
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () => app.close(),
  };
}
