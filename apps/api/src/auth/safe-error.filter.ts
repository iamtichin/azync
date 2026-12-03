import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Inject,
  Optional,
} from '@nestjs/common';
import type { IncomingMessage } from 'node:http';
import { createSafeLogger, type SafeLogger } from '@azync/observability';
import { SafeAppError, toSafeErrorResponse } from '@azync/security';

interface HttpResponseLike {
  status(code: number): HttpResponseLike;
  json(body: unknown): void;
}

interface HttpRequestLike extends IncomingMessage {
  path?: string;
}

export const SAFE_LOGGER = Symbol('AZYNC_SAFE_LOGGER');

@Catch()
export class SafeErrorExceptionFilter implements ExceptionFilter {
  private readonly logger: SafeLogger;

  constructor(@Optional() @Inject(SAFE_LOGGER) logger?: SafeLogger) {
    this.logger = logger ?? createSafeLogger({ service: 'api' });
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<HttpResponseLike>();
    const req = ctx.getRequest<HttpRequestLike>();
    const requestIdHeader = req.headers['x-request-id'];
    const requestId =
      typeof requestIdHeader === 'string' && requestIdHeader.trim().length > 0
        ? requestIdHeader.trim()
        : undefined;

    let safeErr: unknown = exception;
    if (!(exception instanceof SafeAppError) && exception instanceof HttpException) {
      const status = exception.getStatus();
      if (status === 401) {
        safeErr = new SafeAppError('UNAUTHENTICATED', 'Authentication required', { statusCode: 401 });
      } else if (status === 403) {
        safeErr = new SafeAppError('FORBIDDEN', 'Access denied', { statusCode: 403 });
      } else if (status === 404) {
        safeErr = new SafeAppError('NOT_FOUND', 'Resource not found', { statusCode: 404 });
      } else if (status === 400) {
        safeErr = new SafeAppError('VALIDATION_FAILED', 'Invalid request payload', { statusCode: 400 });
      } else if (status === 429) {
        safeErr = new SafeAppError('RATE_LIMITED', 'Too many requests', { statusCode: 429 });
      }
    }

    const payload = toSafeErrorResponse(safeErr, requestId ? { requestId } : {});
    const rawPath = req.path ?? req.url;
    const safePath = typeof rawPath === 'string' ? rawPath.split('?')[0] : undefined;
    this.logger.warn('api.request_error', {
      outcome: 'denied',
      meta: {
        method: req.method,
        path: safePath,
        statusCode: payload.statusCode,
        errorCode: payload.errorCode,
      },
    });
    res.status(payload.statusCode).json(payload);
  }
}
