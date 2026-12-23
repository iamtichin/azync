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
import type { FakeAuthMailer } from './fake-mailer.js';
import { SafeErrorExceptionFilter } from './safe-error.filter.js';

export interface ConfigureApiAppOptions {
  auth?: AzyncAuthInstance;
  logger?: SafeLogger;
  metricsRegistry?: LowCardinalityMetricsRegistry;
  telemetry?: TelemetryRuntime;
}

type ExpressRequestLike = IncomingMessage & {
  originalUrl?: string;
  url?: string;
  method?: string;
  headers: Record<string, string | string[] | undefined>;
};

interface ExpressLikeApp {
  use(
    handler: (
      req: ExpressRequestLike,
      res: ServerResponse,
      next: (err?: unknown) => void,
    ) => void,
  ): void;
  all(
    path: string,
    handler: (req: ExpressRequestLike, res: ServerResponse, next: (err?: unknown) => void) => void,
  ): void;
}

function resolveRouteGroup(rawUrl: string | undefined): string {
  const pathname = (rawUrl ?? '/').split('?')[0] || '/';
  if (pathname === '/') return 'root';
  if (pathname === '/health/live') return 'health_live';
  if (pathname === '/health/ready') return 'health_ready';
  if (pathname === '/metrics') return 'metrics';
  if (pathname === '/ops' || pathname.startsWith('/ops/')) return 'ops';
  if (pathname === '/api/auth' || pathname.startsWith('/api/auth/')) return 'auth';
  if (pathname === '/api/dev' || pathname.startsWith('/api/dev/')) return 'dev_mailbox';
  if (pathname === '/me' || pathname.startsWith('/me/')) return 'me';
  if (pathname === '/onboarding' || pathname.startsWith('/onboarding/')) return 'onboarding';
  if (
    pathname === '/account/deletion-requests' ||
    pathname.startsWith('/account/deletion-requests/')
  ) {
    return 'me';
  }
  if (pathname === '/synthetic-items' || pathname.startsWith('/synthetic-items/')) {
    return 'synthetic_items';
  }
  if (pathname === '/notifications' || pathname.startsWith('/notifications/')) {
    return 'notifications';
  }
  return 'other';
}

function resolveStatusClass(statusCode: number): string {
  if (statusCode >= 500) return '5xx';
  if (statusCode >= 400) return '4xx';
  if (statusCode >= 300) return '3xx';
  if (statusCode >= 200) return '2xx';
  return '1xx';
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

  if (
    process.env.AZYNC_OBSERVABILITY_HTTP !== 'off' &&
    (options.metricsRegistry || options.telemetry)
  ) {
    const { metricsRegistry, telemetry } = options;
    expressApp.use((req, res, next) => {
      const startNs = process.hrtime.bigint();
      const routeGroup = resolveRouteGroup(req.originalUrl ?? req.url);
      const method = (req.method ?? 'GET').toUpperCase();

      if (metricsRegistry) {
        res.once('finish', () => {
          const durationMs = Number(process.hrtime.bigint() - startNs) / 1e6;
          const labels = {
            service: 'api',
            route_group: routeGroup,
            method,
            status_class: resolveStatusClass(res.statusCode),
          };
          metricsRegistry.incCounter('azync_http_requests_total', 'Total HTTP requests', labels);
          metricsRegistry.observeHistogram(
            'azync_http_request_duration_ms',
            'HTTP request duration in ms',
            durationMs,
            labels,
          );
        });
      }

      if (telemetry) {
        const parentContext = telemetry.extractTraceContext(req.headers);
        void telemetry
          .withTraceSpan(
            'api.http_request',
            (span) =>
              new Promise<void>((resolve) => {
                let settled = false;
                const onDone = () => {
                  if (settled) return;
                  settled = true;
                  span.setAttribute('http.status_code', res.statusCode);
                  resolve();
                };
                res.once('finish', onDone);
                res.once('close', onDone);
                next();
              }),
            {
              parentContext,
              attributes: {
                'http.method': method,
                'azync.route_group': routeGroup,
              },
            },
          )
          .catch(next);
        return;
      }

      next();
    });
  }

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
  mailer?: FakeAuthMailer;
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
    ...(options.mailer ? { mailer: options.mailer } : {}),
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
    ...(options.metricsRegistry ? { metricsRegistry: options.metricsRegistry } : {}),
    ...(options.telemetry ? { telemetry: options.telemetry } : {}),
  });
  await app.listen(options.port ?? 0, '127.0.0.1');
  const address = app.getHttpServer().address() as { port: number };
  return {
    app,
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () => app.close(),
  };
}
