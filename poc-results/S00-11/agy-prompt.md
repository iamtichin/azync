# `agy` Delegation Prompt — `S00-11`: Authentication Integration (`AUTH`, `P08.1`)

- **Model:** `gemini-4-hydrogen-medium`
- **Branch:** `feat/s00-11-auth-integration` (base `main` `25125bf`)
- **Authorization:** `B-14` closed (`2026-12-04T03:01+07:00`) approving exact-pinned `better-auth@1.7.29` (`apps/api/package.json` & `pnpm-lock.yaml`), Better Auth Drizzle tables + migration `0003_*.sql` (`packages/database/`), and synthetic-only fake mail sink (`paidProviderCalls: 0`, `O-07` production email/session policies remain separate downstream).

## Non-Negotiable Constraints
1. **Do NOT run `git commit` or `git push`.** Leave changes cleanly in the working tree for Phase 6 independent review.
2. **Do NOT touch:** `apps/mobile/`, `infra/` (except `infra/scripts` only if strictly needed — avoid touching Compose/Dockerfile), `poc-results/S00-01/bluestacks-check.png`, `Azync_Final_Handoff/`, `.gitleaks.toml`, or any prior accepted `poc-results/` bundles (`S00-01`..`S00-06`, `S00-09`).
3. **Exact dependency pin & peer compatibility (`O-02` follow-up):**
   - Pin `"better-auth": "1.7.29"` in `apps/api/package.json` (verified peer compatible with repo's `zod@4.6.7`, `pg@8.23.1`, `drizzle-orm@0.45.4`, `drizzle-kit@0.31.11`, `vitest@5.1.2`).
   - Run `pnpm install --no-frozen-lockfile` once, then verify `pnpm install --frozen-lockfile` passes!
   - Also make sure `tools/smoke-built.mjs` (compiled API `node` smoke test!) continues to pass `4/4` (fail-closed env guard for auth secret/config MUST still work cleanly without breaking existing `apps/api` unit/smoke tests or with clean dev/test defaults/guards — verify `pnpm test:smoke` passes!).
4. **No secret / Gitleaks false positives & zero live calls (`paidProviderCalls: 0`):**
   - Never hardcode real secrets or high-entropy literals next to `secret`, `token`, `password`, `apiKey`, `idempotencyKey` fields that trigger Gitleaks `generic-api-key` (check all new/modified paths with `docker run --rm -v "${PWD}:/repo" -w /repo zricethezav/gitleaks:v8.24.3 dir --redact --config=/repo/.gitleaks.toml` and confirm `0` leaks without editing `.gitleaks.toml`!).
   - Never log raw session tokens, verification tokens, reset tokens, passwords, raw `Authorization` headers, or secret strings (`@azync/security` `redactSensitiveValue` / `@azync/observability` logger).
   - Never call real SMTP/email APIs; capture verification and password-reset URLs/tokens exclusively via an **in-memory synthetic fake mailer sink**.
   - **No invented JWT refresh flow:** Use Better Auth's pinned official Node/Express handler (`toNodeHandler` from `better-auth/node`), `drizzleAdapter` (`better-auth/adapters/drizzle`), database-backed sessions, and the official `bearer()` plugin (`better-auth/plugins`).

## Architecture & Deliverables

### 1. Better Auth Drizzle Schema & Migration (`packages/database/`)
Inspect `better-auth@1.7.29` Drizzle schema requirements after installing `better-auth@1.7.29` (e.g. `node_modules/@better-auth/drizzle-adapter` / `better-auth/db`).
- Define Better Auth library tables in `packages/database/src/schema.ts` with clean distinct table names so there is ZERO collision with our existing tenant domain `accounts` table:
  - e.g., SQL table names `auth_user`, `auth_session`, `auth_account`, `auth_verification` (mapped via Drizzle / Better Auth schema or `modelName` cleanly in `drizzleAdapter(db, { provider: 'pg', schema: { user: authUsers, session: authSessions, account: authAccounts, verification: authVerifications } })` — verify exact `better-auth@1.7.29` `drizzleAdapter` API from installed package typings!).
  - Link `auth_user` safely to tenant `accountId` (e.g. an optional or indexed `accountId` additional field / column or `account_memberships` / `syntheticItems` ownership lookup — remember Better Auth `signUp` MUST NOT let untrusted clients pass privileged `role` / `accountId` via mass assignment! Client-supplied `accountId`, `role`, or `emailVerified` on signup or profile updates MUST be ignored or rejected cleanly with `400 VALIDATION_FAILED` / server-derived `accountId`).
- Generate Drizzle migration `packages/database/drizzle/0003_*.sql` via `pnpm db:generate` (NEVER hand-edit `drizzle/meta/` snapshots!), and verify both `migrator` migration AND `api_runtime` (`NOSUPERUSER`) DML-only access pass in Testcontainers `postgres:18.7`.
- Update `scripts/check-affected.mjs` if needed (check `packages/database` -> `apps/api`, `apps/api` -> `tests/unit`, `tests/integration`, `tests/security`, `tools/smoke-built.mjs`).

### 2. NestJS Mounted Better Auth + API Surface (`apps/api/src/auth/`)
Verify official exports from `node_modules/better-auth` (`better-auth`, `better-auth/node`, `better-auth/adapters/drizzle`, `better-auth/plugins`):
- **`src/auth/better-auth.ts`:**
  - `createAzyncAuth(options)` factory initializing `betterAuth(...)` with:
    - `database: drizzleAdapter(db, { provider: 'pg', schema: ... })`
    - `secret`: fail-closed validation requiring `>= 32` chars in test/runtime (never defaulting silently in prod/live; for local unit/smoke DI wiring where `API_DATABASE_URL` is absent, ensure `AppModule` / `smoke-built.mjs` behaves cleanly!).
    - `emailAndPassword`: `{ enabled: true, requireEmailVerification: true (or configurable for test flows), sendResetPassword: ... }`
    - `emailVerification`: `{ sendVerificationEmail: ... }` pushing `{ kind: 'verification' | 'reset_password', toMasked, token, url, expiresAt }` into the injected `FakeAuthMailer` (in-memory only, zero outbound HTTP/SMTP).
    - `session`: `{ expiresIn, updateAge, storeSessionInDatabase: true }` (clean DB-backed session expiry, plus explicit session revocation via `/api/auth/revoke-session` / `/api/auth/sign-out` and `delete` / DB expiration tests!).
    - `plugins: [bearer()]` for Bearer token transport across API & Flutter/mobile clients (`S00-12` downstream).
    - `rateLimit`: configure Better Auth built-in rate limit AND/OR server-side Postgres/in-memory auth rate limit integration so brute-force login/reset attempts return `429` (`RATE_LIMITED`)!
    - Also configure non-enumerating errors on login/forgot-password/sign-up duplicate checks where appropriate (`no account enumeration` — forgot-password / reset returns generic `200`/`202` regardless of whether email exists; wrong email vs wrong password both return generic invalid-credentials error).
- **NestJS Mounting (`src/auth/mount.ts` & `src/main.ts`):**
  - Mount Better Auth's `toNodeHandler(auth)` onto Express **BEFORE** Express JSON body parsing (`bodyParser: false` in `NestFactory.create(AppModule, { logger: false, bodyParser: false })`, mount `app.use('/api/auth', authRateLimiter, toNodeHandler(auth))`, then mount `express.json()` + `express.urlencoded(...)` for standard NestJS controllers, reusing a clean helper `configureApiApp(app, auth)` so **Supertest / Nest TestingModule integration tests use the EXACT same middleware/routing setup as production `main.ts`**!).
- **Guards, Scoped Principal & BOLA/Mass-Assignment Endpoints (`src/auth/guard.ts`, `src/auth/controller.ts`):**
  - `AuthSessionGuard`: extracts Bearer token (or Better Auth session cookie via `auth.api.getSession({ headers })`), rejects missing/invalid/expired/revoked sessions with generic `401` `SafeAppError('UNAUTHENTICATED', ...)` (using `@azync/security` `toSafeErrorResponse`, never leaking tokens or DB details).
  - Server-derived principal (`req.authPrincipal = { userId, sessionId, accountId, role }`) — NEVER trusts client-supplied `accountId` header/query/body!
  - Implement clean test/foundation routes (`GET /me`, `PATCH /me/preferences` or `GET /synthetic-items/:id` / `GET /synthetic-items`):
    - **`GET /me`:** returns server-derived `{ userId, accountId, email, emailVerified, displayName }` (no raw session token or password hashes).
    - **Mass assignment prevention (`PATCH /me` or strict Zod schema):** rejects unexpected privileged fields (`accountId`, `role`, `id`, `emailVerified`, `status`) with `400 VALIDATION_FAILED` (no silent privilege escalation).
    - **Cross-account BOLA & existence-leak prevention (`GET /synthetic-items/:id`):** queries `syntheticItems` scoped by `AND account_id = principal.accountId`, returning generic `404 NOT_FOUND` both when item does not exist AND when item belongs to another account (`acct_beta` queried by `acct_alpha` -> indistinguishable `404`!).
    - **Account switch / revocation safety:** switching accounts / revoking old session immediately invalidates the revoked Bearer token (`401 UNAUTHENTICATED`), and queries under the new account cannot see prior account items.
    - **Mandatory audit events (`PgAuditTrailRepository`):** record `auth.*` / access-denied / revocation audit events with masked IDs and zero secrets/tokens.

### 3. Tests (`tests/unit/`, `tests/security/`, `tests/integration/`)
- **`apps/api/src/auth.spec.ts` & `tests/unit/s00-11-auth.spec.ts`:**
  - Verify Nest `AppModule` / auth module wiring, fail-closed `AUTH_SECRET` length/guard validation, strict mass-assignment Zod validation, generic error mapping (`toSafeErrorResponse`), and fake mailer isolation (`0` live network calls).
- **`tests/security/auth-bola-session-boundary.spec.ts`:**
  - Verify cross-account BOLA protection (`acct_alpha` reading `acct_beta` `synthetic_items` -> identical generic `404`, zero existence leak), property-level filtering (never returning `passwordHash` / `session.token` / private fields), mass assignment rejection (`accountId`, `role`, `emailVerified` in request body -> `400`), no account enumeration on `/api/auth/request-password-reset` / sign-in failures, Bearer token missing/tampered -> `401`, and zero secret/token leaks in `@azync/observability` logs (`assertNoSecretCanaries`).
- **`tests/integration/s00-11-auth.spec.ts` (real PostgreSQL `18.7` Testcontainers + `api_runtime` non-owner role + real HTTP requests against configured Nest Express app):**
  - Sign up synthetic user (`alice@example.invalid`) -> verification email captured in `FakeAuthMailer` (never live SMTP) -> verify email via token -> fail-closed replay (same verification token rejected if reused) & expired verification token rejected (`AUTH`).
  - Sign in -> inspect DB `auth_session` row (`migrations` & DML via `api_runtime`) -> capture Bearer token -> call `GET /me` (`200`) and `GET /synthetic-items/:id` (`200` own item, `404` other-account item) (`AUTH`, `P08.1`).
  - Expired session (manipulate `expiresAt` in DB backward or test expired token) -> `GET /me` returns `401`.
  - Session revocation (`/api/auth/revoke-session` or `/api/auth/sign-out`) -> previously valid Bearer token immediately returns `401`.
  - Account switch: sign in second synthetic user (`bob@example.invalid`) -> new Bearer token accesses only `acct_beta`, while revoked `acct_alpha` token stays `401` (`no stale response/identity cross-bleed`).
  - Password reset flow via fake mail (`request-password-reset` -> reset token -> reset password -> old password fails, new password succeeds, reset token replay fails, unknown email request-password-reset returns generic non-enumerating success response).
  - Auth rate limit enforcement: burst of failed sign-in attempts triggers `429` (`RATE_LIMITED`)!

### 4. PoC Evidence & Documentation Updates
- Create `poc-results/S00-11/`:
  - `environment.json`
  - `metrics.json` (`paidProviderCalls: 0`, added package `better-auth@1.7.29`, auth/BOLA/session/rate-limit counts, latency)
  - `report.md` (architecture summary, Better Auth + Drizzle schema & Nest Express mounting notes, proposed `O-02` pin `better-auth@1.7.29`, local verification commands & exact observed outputs, explicit `paidProviderCalls: 0` & `O-07`/`S00-12` boundaries)
  - `pr-summary.md`
  - `logs/verification-summary.txt`
  - `results-AUTH.json` & `results-P08.1.json` (each `"execution": "COMPLETE"`, `"decision": "PENDING"`, `"ownerApproval": null`, `"budget": { "paidProviderCalls": 0, ... }`, explicit `limitations` noting fake mail sink & `O-07` production email/TTL + `S00-12` Flutter secure token tests downstream).
- Update `docs/poc/gate-register.json` (`AUTH`, `P08.1` -> `"execution": "COMPLETE"`, `"decision": "PENDING"`, `"evidence": "poc-results/S00-11/report.md"`, `"resultsFile": "poc-results/S00-11/results-{AUTH,P08.1}.json"`).
- Update `docs/sprints/sprint-00/tasks/S00-11.md`, `docs/sprints/sprint-00/backlog.json`, `docs/sprints/sprint-00/backlog.csv` (`REVIEW`).
- Write `poc-results/S00-11/agy-review.md` (`SELF_REVIEW`, exact commands & results executed after final edit). Do NOT check Phases 6–9 in `docs/execution/CURRENT_TASK.md` or record owner acceptance.

### 5. Verification Before Finishing
Run after your final edit and include exact outputs in `poc-results/S00-11/agy-review.md`:
1. `pnpm install --frozen-lockfile`
2. `pnpm check`
3. `pnpm test:unit`
4. `pnpm test:smoke`
5. `pnpm test:security`
6. `pnpm test:integration`
7. `pnpm poc:validate`
8. `python tools/validate_handoff.py`
9. `git diff --check`
10. `docker ps -a` (0 leftover test containers)
11. `docker run --rm -v "${PWD}:/repo" -w /repo zricethezav/gitleaks:v8.24.3 dir --redact --config=/repo/.gitleaks.toml` on `apps/api/src`, `packages/database/src`, `packages/database/drizzle`, `tests/`, and `poc-results/S00-11` (`0` leaks found).
