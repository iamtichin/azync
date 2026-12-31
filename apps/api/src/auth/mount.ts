import { createHash } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { AzyncDatabase } from '@azync/database';
import type {
  LowCardinalityMetricsRegistry,
  SafeLogger,
  TelemetryRuntime,
} from '@azync/observability';
import { PgAuditTrailRepository, SafeAppError, toSafeErrorResponse } from '@azync/security';
import { toNodeHandler } from 'better-auth/node';
import { AppModule } from '../app.module.js';
import type { AccountDeletionService } from '../security/deletion-coordinator.js';
import type { NotificationService } from '../notifications/index.js';
import type { AzyncAuthInstance } from './better-auth.js';
import type { FakeAuthMailer } from './fake-mailer.js';
import { SafeErrorExceptionFilter } from './safe-error.filter.js';

export interface ApiRateLimitOptions {
  windowMs?: number;
  maxRequests?: number;
  maxTrackedKeys?: number;
  enabled?: boolean;
}

export interface ConfigureApiAppOptions {
  auth?: AzyncAuthInstance;
  logger?: SafeLogger;
  metricsRegistry?: LowCardinalityMetricsRegistry;
  telemetry?: TelemetryRuntime;
  rateLimit?: ApiRateLimitOptions;
}

type ExpressRequestLike = IncomingMessage & {
  originalUrl?: string;
  url?: string;
  method?: string;
  headers: Record<string, string | string[] | undefined>;
};

interface ExpressLikeApp {
  disable?(setting: string): void;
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
  if (pathname === '/devices' || pathname.startsWith('/devices/')) {
    return 'devices';
  }
  if (pathname === '/profile' || pathname.startsWith('/profile/')) {
    return 'profile';
  }
  if (pathname === '/jobs' || pathname.startsWith('/jobs/')) {
    return 'jobs';
  }
  if (pathname === '/saved-jobs' || pathname.startsWith('/saved-jobs/')) {
    return 'saved_jobs';
  }
  return 'other';
}

const RATE_LIMIT_EXEMPT_PATHS = new Set(['/health/live', '/health/ready']);

function resolveRateLimitKey(req: ExpressRequestLike): string {
  const rawAuth = req.headers['authorization'];
  const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;
  if (typeof authHeader === 'string') {
    const match = /^bearer\s+(.+)$/i.exec(authHeader.trim());
    if (match?.[1]) {
      const digest = createHash('sha256').update(match[1].trim()).digest('hex');
      return `bearer:${digest}`;
    }
  }
  const remoteAddress = req.socket?.remoteAddress || 'unknown';
  return `ip:${remoteAddress}`;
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
  expressApp.disable?.('x-powered-by');

  expressApp.use((_req, res, next) => {
    res.removeHeader('X-Powered-By');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    next();
  });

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

  const rateLimitEnabled =
    options.rateLimit?.enabled ?? process.env.AZYNC_RATE_LIMIT !== 'off';
  if (rateLimitEnabled) {
    const windowMs = Math.max(1000, options.rateLimit?.windowMs ?? 60_000);
    const maxRequests = Math.max(1, options.rateLimit?.maxRequests ?? 120);
    const maxTrackedKeys = Math.max(1, options.rateLimit?.maxTrackedKeys ?? 4096);
    const buckets = new Map<string, number[]>();

    expressApp.use((req, res, next) => {
      const pathname = (req.originalUrl ?? req.url ?? '/').split('?')[0] || '/';
      if (RATE_LIMIT_EXEMPT_PATHS.has(pathname)) {
        next();
        return;
      }

      const now = Date.now();
      const cutoff = now - windowMs;
      const key = resolveRateLimitKey(req);

      const existing = buckets.get(key);
      let recent: number[];
      if (existing) {
        recent = existing.filter((ts) => ts > cutoff);
        buckets.delete(key);
        buckets.set(key, recent);
      } else {
        if (buckets.size >= maxTrackedKeys) {
          for (const [k, ts] of buckets) {
            if (ts.length === 0 || ts[ts.length - 1]! <= cutoff) {
              buckets.delete(k);
            }
          }
          while (buckets.size >= maxTrackedKeys) {
            const oldestKey = buckets.keys().next().value;
            if (oldestKey === undefined) break;
            buckets.delete(oldestKey);
          }
        }
        recent = [];
        buckets.set(key, recent);
      }

      if (recent.length >= maxRequests) {
        const retryAfterSec = Math.max(1, Math.ceil((recent[0]! + windowMs - now) / 1000));
        const rawReqId = req.headers['x-request-id'];
        const requestId =
          typeof rawReqId === 'string' && rawReqId.trim().length > 0 ? rawReqId.trim() : undefined;
        const payload = toSafeErrorResponse(
          new SafeAppError('RATE_LIMITED', 'Too many requests', { statusCode: 429 }),
          requestId ? { requestId } : {},
        );
        res.statusCode = 429;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Retry-After', String(retryAfterSec));
        res.end(JSON.stringify(payload));
        return;
      }

      recent.push(now);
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
  rateLimit?: ApiRateLimitOptions;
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
    ...(options.rateLimit ? { rateLimit: options.rateLimit } : {}),
  });
  await app.listen(options.port ?? 0, '127.0.0.1');
  const address = app.getHttpServer().address() as { port: number };
  return {
    app,
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () => app.close(),
  };
}
