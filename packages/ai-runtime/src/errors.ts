import { SafeAppError } from '@azync/security';
import type { GatewayProtocol } from './types.js';

export interface MapGatewayErrorOptions {
  protocol?: GatewayProtocol;
  requestId?: string;
  traceId?: string;
  isTimeout?: boolean;
}

export function isAbortOrTimeoutError(err: unknown): boolean {
  if (!(err instanceof Error)) {
    return false;
  }
  return err.name === 'AbortError' || err.name === 'TimeoutError';
}

/**
 * Maps gateway transport, timeout, and HTTP errors to SafeAppError without leaking raw bodies or keys (GW10).
 */
export function mapGatewayHttpError(
  status: number,
  options: MapGatewayErrorOptions = {},
): SafeAppError {
  const label = options.protocol ? `${options.protocol} gateway` : 'gateway';
  const baseOpts = {
    requestId: options.requestId,
    traceId: options.traceId,
  };

  if (options.isTimeout || status === 408 || status === 504) {
    return new SafeAppError('PROVIDER_UNAVAILABLE', `${label} request timed out`, {
      ...baseOpts,
      statusCode: 503,
      retryable: true,
    });
  }
  if (status === 401 || status === 403) {
    return new SafeAppError('FORBIDDEN', `${label} authentication or authorization failed (${status})`, {
      ...baseOpts,
      statusCode: status,
      retryable: false,
    });
  }
  if (status === 429) {
    return new SafeAppError('RATE_LIMITED', `${label} rate or quota limit reached (429)`, {
      ...baseOpts,
      statusCode: 429,
      retryable: true,
    });
  }
  if (status === 400 || status === 422) {
    return new SafeAppError('VALIDATION_FAILED', `${label} rejected invalid request (${status})`, {
      ...baseOpts,
      statusCode: status,
      retryable: false,
    });
  }
  return new SafeAppError('PROVIDER_UNAVAILABLE', `${label} upstream failure (${status})`, {
    ...baseOpts,
    statusCode: status >= 500 && status < 600 ? status : 503,
    retryable: true,
  });
}

export function isAuthOrQuotaError(err: unknown): boolean {
  if (!(err instanceof SafeAppError)) {
    return false;
  }
  return (
    err.code === 'FORBIDDEN' ||
    err.code === 'UNAUTHENTICATED' ||
    err.code === 'RATE_LIMITED' ||
    err.code === 'QUOTA_EXCEEDED' ||
    err.statusCode === 401 ||
    err.statusCode === 403 ||
    err.statusCode === 429
  );
}

/**
 * Enforces GW10: never perform automatic fallback across providers/protocols on auth (401/403) or quota (429) errors.
 */
export function assertFallbackAllowed(err: unknown): void {
  if (isAuthOrQuotaError(err)) {
    throw err;
  }
}
