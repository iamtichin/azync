import { sql } from 'drizzle-orm';
import { rateLimitBuckets, type AzyncDatabase } from '@azync/database';
import { SafeAppError, type AzyncTransaction } from '@azync/security';

export interface RateLimitCheckInput {
  accountId: string;
  bucketKey: string;
  windowSeconds: number;
  maxRequests: number;
  now?: Date;
}

export interface RateLimitResult {
  allowed: boolean;
  count: number;
  remaining: number;
  resetAt: Date;
}

/**
 * Atomically consume 1 unit from a durable PostgreSQL rate-limit bucket (P08.2 / Q07).
 * Uses `INSERT ... ON CONFLICT (key) DO UPDATE` so concurrent callers cannot bypass limits.
 */
export async function consumeRateLimit(
  db: AzyncDatabase | AzyncTransaction,
  input: RateLimitCheckInput,
): Promise<RateLimitResult> {
  if (!Number.isInteger(input.windowSeconds) || input.windowSeconds <= 0) {
    throw new SafeAppError('VALIDATION_FAILED', 'windowSeconds must be a positive integer');
  }
  if (!Number.isInteger(input.maxRequests) || input.maxRequests <= 0) {
    throw new SafeAppError('VALIDATION_FAILED', 'maxRequests must be a positive integer');
  }

  const now = input.now ?? new Date();
  const windowMs = input.windowSeconds * 1000;
  const windowStart = new Date(Math.floor(now.getTime() / windowMs) * windowMs);
  const resetAt = new Date(windowStart.getTime() + windowMs);
  const scopedKey = `${input.accountId}:${input.bucketKey}`;

  const [row] = await db
    .insert(rateLimitBuckets)
    .values({
      key: scopedKey,
      accountId: input.accountId,
      windowStart,
      count: 1,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: rateLimitBuckets.key,
      set: {
        windowStart: sql`CASE WHEN ${rateLimitBuckets.windowStart} < ${windowStart} THEN ${windowStart} ELSE ${rateLimitBuckets.windowStart} END`,
        count: sql`CASE WHEN ${rateLimitBuckets.windowStart} < ${windowStart} THEN 1 ELSE ${rateLimitBuckets.count} + 1 END`,
        updatedAt: now,
      },
    })
    .returning();

  const count = row?.count ?? 1;
  const allowed = count <= input.maxRequests;
  return {
    allowed,
    count,
    remaining: Math.max(0, input.maxRequests - count),
    resetAt,
  };
}

/**
 * Enforce a durable rate limit and throw `SafeAppError('RATE_LIMITED', ...)` if exceeded.
 */
export async function enforceRateLimit(
  db: AzyncDatabase | AzyncTransaction,
  input: RateLimitCheckInput,
): Promise<RateLimitResult> {
  const result = await consumeRateLimit(db, input);
  if (!result.allowed) {
    throw new SafeAppError('RATE_LIMITED', 'Rate limit exceeded for account bucket', {
      retryable: true,
    });
  }
  return result;
}
