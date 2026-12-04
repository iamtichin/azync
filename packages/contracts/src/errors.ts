import { z } from 'zod';

/**
 * Canonical boundary error codes shared across API, worker, and agent orchestrator.
 */
export const CANONICAL_ERROR_CODES = [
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
] as const;

export type CanonicalErrorCode = (typeof CANONICAL_ERROR_CODES)[number];

export const CanonicalErrorCodeSchema = z.enum(CANONICAL_ERROR_CODES);

export const SafeBoundaryErrorResponseSchema = z
  .object({
    errorCode: CanonicalErrorCodeSchema,
    message: z.string().min(1).max(500),
    statusCode: z.number().int().min(400).max(599),
    retryable: z.boolean(),
    requestId: z.string().min(1).optional(),
    traceId: z.string().min(1).optional(),
  })
  .strict();

export type SafeBoundaryErrorResponse = z.infer<typeof SafeBoundaryErrorResponseSchema>;
