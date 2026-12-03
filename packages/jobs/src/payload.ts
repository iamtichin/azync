import { z } from 'zod';
import { assertNoSecretCanaries, redactSensitiveString, SafeAppError } from '@azync/security';

export const DEFAULT_MAX_JOB_PAYLOAD_BYTES = 16 * 1024;

const FORBIDDEN_PAYLOAD_KEYS = new Set([
  'prompt',
  'rawprompt',
  'cvtext',
  'rawcv',
  'chathistory',
  'messages',
  'token',
  'accesstoken',
  'refreshtoken',
  'secret',
  'password',
  'apikey',
  'authorization',
  'cookie',
]);

export const JobPayloadAllowlistSchema = z
  .object({
    targetId: z.string().min(1).max(128).optional(),
    profileVersion: z.number().int().nonnegative().optional(),
    templateId: z.string().min(1).max(128).optional(),
    revision: z.number().int().nonnegative().optional(),
    scheduleId: z.string().min(1).max(128).optional(),
    occurrenceKey: z.string().min(1).max(128).optional(),
    stepKey: z.string().min(1).max(128).optional(),
    traceId: z.string().min(1).max(128).optional(),
    requestId: z.string().min(1).max(128).optional(),
    sourceIds: z.array(z.string().min(1).max(128)).max(50).optional(),
  })
  .strict();

export type JobPayloadAllowlist = z.infer<typeof JobPayloadAllowlistSchema>;

function assertNoForbiddenKeys(value: unknown): void {
  if (value === null || typeof value !== 'object') {
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      assertNoForbiddenKeys(item);
    }
    return;
  }
  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    if (FORBIDDEN_PAYLOAD_KEYS.has(key.toLowerCase())) {
      throw new SafeAppError(
        'VALIDATION_FAILED',
        `INVALID_INPUT: forbidden raw payload key "${key}" is not allowed in job payloads`,
      );
    }
    assertNoForbiddenKeys(nested);
  }
}

/**
 * Validate job payload against byte-size limits, strict ID/version allowlist schema,
 * and secret-canary guards (P08.2 / Q07).
 */
export function validateJobPayloadAllowlist(
  rawPayload: unknown,
  maxBytes: number = DEFAULT_MAX_JOB_PAYLOAD_BYTES,
): JobPayloadAllowlist {
  if (rawPayload === null || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
    throw new SafeAppError('VALIDATION_FAILED', 'INVALID_INPUT: job payload must be a JSON object');
  }

  let serialized: string;
  try {
    serialized = JSON.stringify(rawPayload);
  } catch {
    throw new SafeAppError('VALIDATION_FAILED', 'INVALID_INPUT: job payload must be JSON-serializable');
  }

  const byteLength = Buffer.byteLength(serialized, 'utf8');
  if (byteLength > maxBytes) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      `PAYLOAD_TOO_LARGE: job payload (${byteLength} bytes) exceeds limit (${maxBytes} bytes)`,
      { statusCode: 413 },
    );
  }

  assertNoForbiddenKeys(rawPayload);
  assertNoSecretCanaries(rawPayload);
  if (redactSensitiveString(serialized) !== serialized) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      'INVALID_INPUT: job payload contains sensitive PII or credential pattern',
    );
  }

  const parsed = JobPayloadAllowlistSchema.safeParse(rawPayload);
  if (!parsed.success) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      'INVALID_INPUT: job payload failed allowlist schema validation',
    );
  }

  return parsed.data;
}
