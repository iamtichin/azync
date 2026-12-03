import { redactSensitiveString } from './redaction.js';

export const APP_ERROR_CODES = [
  'VALIDATION_FAILED',
  'UNAUTHENTICATED',
  'FORBIDDEN',
  'NOT_FOUND',
  'VERSION_CONFLICT',
  'APPROVAL_REQUIRED',
  'QUOTA_EXCEEDED',
  'RATE_LIMITED',
  'PROVIDER_UNAVAILABLE',
  'TASK_TERMINAL',
  'UNSUPPORTED_FORM',
  'AUDIT_FAILED',
] as const;

export type AppErrorCode = (typeof APP_ERROR_CODES)[number];

export interface SafeErrorResponse {
  errorCode: AppErrorCode;
  message: string;
  statusCode: number;
  retryable: boolean;
  requestId?: string;
  traceId?: string;
}

export interface SafeAppErrorOptions {
  statusCode?: number;
  retryable?: boolean;
  requestId?: string;
  traceId?: string;
  cause?: unknown;
}

const DEFAULT_STATUS_BY_CODE: Record<AppErrorCode, number> = {
  VALIDATION_FAILED: 400,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  VERSION_CONFLICT: 409,
  APPROVAL_REQUIRED: 409,
  QUOTA_EXCEEDED: 429,
  RATE_LIMITED: 429,
  PROVIDER_UNAVAILABLE: 503,
  TASK_TERMINAL: 409,
  UNSUPPORTED_FORM: 422,
  AUDIT_FAILED: 500,
};

export class SafeAppError extends Error {
  public readonly code: AppErrorCode;
  public readonly statusCode: number;
  public readonly retryable: boolean;
  public readonly requestId?: string;
  public readonly traceId?: string;

  constructor(code: AppErrorCode, message: string, options: SafeAppErrorOptions = {}) {
    const safeMessage = redactSensitiveString(message);
    super(safeMessage, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = 'SafeAppError';
    this.code = code;
    this.statusCode = options.statusCode ?? DEFAULT_STATUS_BY_CODE[code];
    this.retryable = options.retryable ?? (code === 'RATE_LIMITED' || code === 'PROVIDER_UNAVAILABLE');
    if (options.requestId !== undefined) {
      this.requestId = options.requestId;
    }
    if (options.traceId !== undefined) {
      this.traceId = options.traceId;
    }
  }
}

export function toSafeErrorResponse(
  err: unknown,
  context: { requestId?: string; traceId?: string } = {},
): SafeErrorResponse {
  if (err instanceof SafeAppError) {
    const response: SafeErrorResponse = {
      errorCode: err.code,
      message: redactSensitiveString(err.message),
      statusCode: err.statusCode,
      retryable: err.retryable,
    };
    const reqId = err.requestId ?? context.requestId;
    const trId = err.traceId ?? context.traceId;
    if (reqId !== undefined) response.requestId = reqId;
    if (trId !== undefined) response.traceId = trId;
    return response;
  }

  const response: SafeErrorResponse = {
    errorCode: 'PROVIDER_UNAVAILABLE',
    message: 'An unexpected internal error occurred.',
    statusCode: 500,
    retryable: false,
  };
  if (context.requestId !== undefined) response.requestId = context.requestId;
  if (context.traceId !== undefined) response.traceId = context.traceId;
  return response;
}
