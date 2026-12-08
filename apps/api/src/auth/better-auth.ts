import { createHash, randomUUID } from 'node:crypto';
import { betterAuth } from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { bearer } from 'better-auth/plugins';
import { eq } from 'drizzle-orm';
import {
  accounts,
  authAccounts,
  authSessions,
  authUsers,
  authVerifications,
  deletionLedger,
  type AzyncDatabase,
} from '@azync/database';
import { createSafeLogger, type SafeLogger } from '@azync/observability';
import { maskAccountId, maskIdentifier, SafeAppError } from '@azync/security';
import { FakeAuthMailer } from './fake-mailer.js';

const PLACEHOLDER_SECRET_PATTERNS = [
  /^REPLACE_WITH_/i,
  /^CHANGE_ME_/i,
  /^dev-secret/i,
  /^test-secret/i,
  /^example/i,
];

export function validateAuthSecret(secret: string | undefined): string {
  if (typeof secret !== 'string' || secret.trim().length < 32) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      'AUTH_SECRET must be configured with at least 32 characters',
    );
  }
  const trimmed = secret.trim();
  for (const pattern of PLACEHOLDER_SECRET_PATTERNS) {
    if (pattern.test(trimmed)) {
      throw new SafeAppError(
        'VALIDATION_FAILED',
        'AUTH_SECRET must not use a placeholder value',
      );
    }
  }
  return trimmed;
}

export interface AzyncAuthRateLimitConfig {
  enabled?: boolean;
  windowSeconds?: number;
  max?: number;
  signInMax?: number;
  resetMax?: number;
}

export interface AzyncAuthOptions {
  db: AzyncDatabase;
  secret: string;
  baseURL: string;
  mailer: FakeAuthMailer;
  logger?: SafeLogger;
  requireEmailVerification?: boolean;
  sessionExpiresInSeconds?: number;
  sessionUpdateAgeSeconds?: number;
  verificationExpiresInSeconds?: number;
  resetPasswordExpiresInSeconds?: number;
  rateLimit?: AzyncAuthRateLimitConfig;
}

export function createAzyncAuth(options: AzyncAuthOptions) {
  const validSecret = validateAuthSecret(options.secret);
  const logger = options.logger ?? createSafeLogger({ service: 'api.auth' });
  const windowSeconds = options.rateLimit?.windowSeconds ?? 60;

  return betterAuth({
    database: drizzleAdapter(options.db, {
      provider: 'pg',
      schema: {
        user: authUsers,
        session: authSessions,
        account: authAccounts,
        verification: authVerifications,
      },
    }),
    secret: validSecret,
    baseURL: options.baseURL,
    basePath: '/api/auth',
    trustedOrigins: [options.baseURL],
    user: {
      additionalFields: {
        accountId: {
          type: 'string',
          required: false,
          input: false,
        },
        role: {
          type: 'string',
          required: false,
          defaultValue: 'user',
          input: false,
        },
      },
    },
    session: {
      expiresIn: options.sessionExpiresInSeconds ?? 60 * 60 * 24 * 7,
      updateAge: options.sessionUpdateAgeSeconds ?? 60 * 60 * 24,
      storeSessionInDatabase: true,
    },
    emailAndPassword: {
      enabled: true,
      autoSignIn: false,
      requireEmailVerification: options.requireEmailVerification ?? true,
      resetPasswordTokenExpiresIn: options.resetPasswordExpiresInSeconds ?? 3600,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url, token }) => {
        options.mailer.record({
          kind: 'reset_password',
          email: user.email,
          token,
          url,
        });
        logger.info('auth.reset_password_captured', {
          outcome: 'succeeded',
          meta: { userIdMasked: maskIdentifier(user.id) },
        });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: false,
      expiresIn: options.verificationExpiresInSeconds ?? 3600,
      sendVerificationEmail: async ({ user, url, token }) => {
        options.mailer.record({
          kind: 'verification',
          email: user.email,
          token,
          url,
        });
        logger.info('auth.verification_captured', {
          outcome: 'succeeded',
          meta: { userIdMasked: maskIdentifier(user.id) },
        });
      },
    },
    plugins: [bearer()],
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/verify-email') {
          const token = typeof ctx.query?.token === 'string' ? ctx.query.token : '';
          if (token) {
            const hash = createHash('sha256').update(token).digest('hex');
            const consumedKey = `consumed_verif:${hash}`;
            const existing = await options.db
              .select({ id: authVerifications.id })
              .from(authVerifications)
              .where(eq(authVerifications.id, consumedKey))
              .limit(1);
            if (existing.length > 0) {
              throw new APIError('BAD_REQUEST', {
                message: 'Verification token has already been used',
              });
            }
          }
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/verify-email' && !(ctx.context.returned instanceof Error)) {
          const token = typeof ctx.query?.token === 'string' ? ctx.query.token : '';
          if (token) {
            const hash = createHash('sha256').update(token).digest('hex');
            const consumedKey = `consumed_verif:${hash}`;
            const now = new Date();
            const ttlSeconds = Math.max(60, options.verificationExpiresInSeconds ?? 3600);
            const expiresAt = new Date(now.getTime() + ttlSeconds * 1000);
            await options.db
              .insert(authVerifications)
              .values({
                id: consumedKey,
                identifier: consumedKey,
                value: 'consumed',
                expiresAt,
                createdAt: now,
                updatedAt: now,
              })
              .onConflictDoNothing({ target: authVerifications.id });
          }
        }
      }),
    },
    rateLimit: {
      enabled: options.rateLimit?.enabled ?? true,
      storage: 'memory',
      window: windowSeconds,
      max: options.rateLimit?.max ?? 100,
      customRules: {
        '/sign-in/email': {
          window: windowSeconds,
          max: options.rateLimit?.signInMax ?? 10,
        },
        '/request-password-reset': {
          window: windowSeconds,
          max: options.rateLimit?.resetMax ?? 5,
        },
      },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const [authUser] = await options.db
              .select({ accountId: authUsers.accountId })
              .from(authUsers)
              .where(eq(authUsers.id, session.userId))
              .limit(1);

            if (authUser?.accountId) {
              const [ledger] = await options.db
                .select({ accountId: deletionLedger.accountId })
                .from(deletionLedger)
                .where(eq(deletionLedger.accountId, authUser.accountId))
                .limit(1);
              if (ledger) {
                throw new APIError('FORBIDDEN', {
                  message: 'Account is deleted or pending deletion',
                });
              }

              const [account] = await options.db
                .select({ status: accounts.status })
                .from(accounts)
                .where(eq(accounts.id, authUser.accountId))
                .limit(1);
              if (!account || account.status !== 'active') {
                throw new APIError('FORBIDDEN', {
                  message: 'Account is not active',
                });
              }
            }
          },
        },
      },
      user: {
        create: {
          before: async (user) => {
            const normalizedEmail = String(user.email).trim().toLowerCase();
            const existingAuthUser = await options.db
              .select({ id: authUsers.id })
              .from(authUsers)
              .where(eq(authUsers.email, normalizedEmail))
              .limit(1);
            if (existingAuthUser.length > 0) {
              throw new APIError('BAD_REQUEST', {
                message: 'User already exists',
              });
            }

            const existingAccount = await options.db
              .select({ id: accounts.id })
              .from(accounts)
              .where(eq(accounts.email, normalizedEmail))
              .limit(1);

            let resolvedAccountId = existingAccount[0]?.id;
            if (!resolvedAccountId) {
              const now = new Date();
              resolvedAccountId = `acct_${randomUUID()}`;
              const slug = `acct-${randomUUID().slice(0, 12)}`;
              await options.db.insert(accounts).values({
                id: resolvedAccountId,
                slug,
                displayName:
                  typeof user.name === 'string' && user.name.trim().length > 0
                    ? user.name.trim()
                    : 'Synthetic User',
                email: normalizedEmail,
                status: 'active',
                fixtureVersion: 'auth-signup-v1',
                createdAt: now,
                updatedAt: now,
              });
            }

            logger.info('auth.user_account_bound', {
              outcome: 'succeeded',
              meta: { accountIdMasked: maskAccountId(resolvedAccountId) },
            });

            return {
              data: {
                ...user,
                email: normalizedEmail,
                accountId: resolvedAccountId,
                role: 'user',
              },
            };
          },
        },
      },
    },
  });
}

export type AzyncAuthInstance = ReturnType<typeof createAzyncAuth>;
