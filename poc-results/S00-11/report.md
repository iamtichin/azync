# PoC Report — `S00-11`: Authentication Integration (`AUTH`, `P08.1`)

- **Task:** `S00-11` (`Priority: P0`, `Status: DONE`)
- **Branch / Base:** `feat/s00-11-auth-integration` (`f70a66f`, merged into `main` `e690045` via PR `#32`; base `main` `25125bf`)
- **Gates:** `AUTH`, `P08.1` (`execution: COMPLETE`, `decision: ACCEPTED`, `ownerApproval:` [owner-acceptance.md](owner-acceptance.md) `2026-12-04T13:59+07:00`)
- **Budget:** `paidProviderCalls: 0` (in-memory `FakeAuthMailer`, Testcontainers `postgres:18.7`, loopback `127.0.0.1` Nest Express only)
- **Accepted `O-02` Pin:** `better-auth@1.7.29` in `apps/api/package.json` (`zod@4.6.7` also listed directly in `apps/api/package.json`; accepted for dev/CI/synthetic scope in [OPEN_DECISIONS.md](../../docs/decisions/OPEN_DECISIONS.md#o-02--tested-developmentsynthetic-toolchain-and-package-versions))

## Architecture & Implementation Summary

1. **Better Auth + Drizzle Schema (`packages/database/`):**
   - Added `auth_user`, `auth_session`, `auth_account`, and `auth_verification` tables in `packages/database/src/schema.ts`, cleanly separated from domain `accounts` (`auth_user.account_id` references `accounts.id`).
   - Generated Drizzle migration `packages/database/drizzle/0003_amusing_genesis.sql` via `pnpm db:generate` (run under `migrator`, DML-only access verified under `api_runtime` `NOSUPERUSER`).

2. **NestJS Express Mounting & Better Auth (`apps/api/src/auth/`):**
   - `src/auth/better-auth.ts`: `createAzyncAuth` initializes `betterAuth` with `drizzleAdapter(db, { provider: 'pg', schema: { user: authUsers, session: authSessions, account: authAccounts, verification: authVerifications } })`, `bearer()` plugin (`better-auth/plugins`), DB-backed sessions (`storeSessionInDatabase: true`), fail-closed `AUTH_SECRET` validation (`>= 32` chars, non-placeholder), `emailAndPassword` (`autoSignIn: false`, `requireEmailVerification: true`, `revokeSessionsOnPasswordReset: true`), `FakeAuthMailer` capture for verification & password-reset URLs/tokens, PostgreSQL-backed `auth_verification` replay persistence (SHA-256 hashed key with bounded `expiresAt` under `api_runtime`), built-in `rateLimit` (`429`), and server-side `accountId` binding in `databaseHooks.user.create.before` (pre-checking existing `auth_user` before creating domain `accounts`, with `accountId` & `role` marked `input: false`).
   - `src/auth/mount.ts`: `configureApiApp` mounts `toNodeHandler(auth)` (`better-auth/node`) on `/api/auth/*splat` **before** `app.useBodyParser('json', ...)` (`bodyParser: false` in `NestFactory.create`), ensuring production `main.ts` and integration tests share the exact same middleware/routing setup.
   - `src/auth/guard.ts`, `src/auth/controller.ts`, `src/auth/safe-error.filter.ts`: `AuthSessionGuard` derives `req.authPrincipal` from Better Auth session/Bearer token (`fromNodeHeaders`), rejects missing/invalid/expired/revoked or unverified (`!userRecord.emailVerified`) sessions with generic `401 UNAUTHENTICATED`, rejects `PATCH /me` mass-assignment fields via strict Zod schema (`400 VALIDATION_FAILED`), fails closed with `SafeAppError('AUDIT_FAILED', ...)` if `auditRepo` is absent on `PATCH /me`, strips query strings in `SafeErrorExceptionFilter` before logging `path`, and scopes `GET /synthetic-items/:id` by `account_id = principal.accountId` returning indistinguishable `404 NOT_FOUND` for missing or cross-account items.

3. **Boundaries (`paidProviderCalls: 0`):**
   - `rateLimit.storage` uses `'memory'` (single-process in-memory store); distributed multi-instance rate limiting remains a separate downstream production concern.
   - `O-07` production email delivery and session/TTL policies remain separate downstream decisions.
   - `S00-12` Flutter mobile secure token storage remains separate downstream (`apps/mobile/` untouched).

## Local Verification Results

See [logs/verification-summary.txt](logs/verification-summary.txt) for full command outputs executed after the final edit:
- `pnpm install --frozen-lockfile` — PASS (exit `0`)
- `pnpm check` (`eslint`, `tsc`, `flutter check-version` & `flutter analyze`) — PASS (exit `0`)
- `pnpm test:unit` — PASS (exit `0`)
- `pnpm test:smoke` — PASS (`4/4`, exit `0`)
- `pnpm test:security` — PASS (`26/26`, exit `0`)
- `pnpm test:integration` — PASS (`34/34`, exit `0`)
- `pnpm poc:validate` — PASS (exit `0`)
- `python tools/validate_handoff.py` — PASS (exit `0`)
- `git diff --check` — PASS (exit `0`)
- `docker ps -a` — `0` leftover test containers
- Gitleaks `v8.24.3` dir scan — `0` leaks found
