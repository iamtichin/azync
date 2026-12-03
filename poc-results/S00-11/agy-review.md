# `agy` Self-Review — `S00-11` (`Authentication integration`)

- **Model:** Gemini 4 Hydrogen (Medium)
- **Branch:** `feat/s00-11-auth-integration` (base `main` `25125bf`)
- **Label:** `SELF_REVIEW` (implementation self-audit only; NOT independent review or owner acceptance)
- **Authorization:** `B-14` closed (`2026-12-04T03:01+07:00`)

## Scope & Implemented Files
- `packages/database/src/schema.ts` & `packages/database/drizzle/0003_amusing_genesis.sql`: Added `auth_user`, `auth_session`, `auth_account`, and `auth_verification` tables cleanly separated from domain `accounts`, with Drizzle migration generated via `pnpm db:generate` and verified under `migrator` + `api_runtime` (`NOSUPERUSER`).
- `apps/api/package.json` & `pnpm-lock.yaml`: Pinned `"better-auth": "1.7.29"` and `"zod": "4.6.7"`.
- `apps/api/src/auth/`:
  - `better-auth.ts`: `createAzyncAuth` using `drizzleAdapter`, `bearer()` plugin, DB-backed sessions (`storeSessionInDatabase: true`), fail-closed `AUTH_SECRET` validation (`>= 32` chars, non-placeholder), `FakeAuthMailer` for verification & password-reset URLs/tokens, verification token replay guard, built-in `rateLimit` (`429`), and server-derived `accountId` binding in `databaseHooks.user.create.before` (`accountId` & `role` marked `input: false`).
  - `fake-mailer.ts`: In-memory synthetic-only mail sink (`0` live network calls, masked `toMasked` list view).
  - `mount.ts`, `main.ts`, `app.module.ts`: Mounted `toNodeHandler(auth)` on `/api/auth/*splat` before `useBodyParser('json')` (`bodyParser: false` in `NestFactory.create`) via shared `configureApiApp` / `startAzyncApiServer` helpers.
  - `guard.ts`, `controller.ts`, `safe-error.filter.ts`: `AuthSessionGuard` (server-derived `req.authPrincipal`), `GET /me`, strict `PATCH /me` (mass-assignment rejection `400 VALIDATION_FAILED`), `GET /synthetic-items` & `GET /synthetic-items/:id` (indistinguishable `404 NOT_FOUND` cross-account BOLA protection), mandatory `PgAuditTrailRepository` audit events, and `SafeErrorExceptionFilter`.
- `scripts/check-affected.mjs`: Added `tests/unit`, `tests/integration`, `tests/security` to `apps/api` dependents.
- `tests/`: Added `apps/api/src/auth.spec.ts`, `tests/unit/s00-11-auth.spec.ts`, `tests/security/auth-bola-session-boundary.spec.ts`, `tests/integration/s00-11-auth.spec.ts`.
- `poc-results/S00-11/` & docs: Added `environment.json`, `metrics.json`, `report.md`, `pr-summary.md`, `results-AUTH.json`, `results-P08.1.json`, `logs/verification-summary.txt`, `agy-review.md`; updated `docs/poc/gate-register.json`, `docs/sprints/sprint-00/tasks/S00-11.md`, `docs/sprints/sprint-00/backlog.{json,csv}` (`REVIEW`).

## Round 1 Remediation (`2026-12-04T04:04+07:00`)
- **`IR-S11-01` (`better-auth.ts`, `tests/integration/s00-11-auth.spec.ts`):** Replaced the in-memory `consumedVerificationHashes` `Set` with PostgreSQL-backed replay persistence in `auth_verification` (SHA-256 hashed key `consumed_verif:<sha256>` with bounded `expiresAt` via `api_runtime`), added an integration test proving verification token replay still fails across a fresh `createAzyncAuth` instance (simulated restart), and pre-checked `authUsers` before inserting a new domain `accounts` row in `databaseHooks.user.create.before` (with integration test asserting duplicate sign-up does not issue a session or create an orphaned `accounts` row).
- **`IR-S11-02` (`safe-error.filter.ts`, `controller.ts`, `apps/api/src/auth.spec.ts`):** Stripped query strings from `req.path ?? req.url` before logging `path` in `SafeErrorExceptionFilter` (with unit test proving `?token=...` is stripped from logs), and made `AuthProtectedController.updateMe` fail closed with `SafeAppError('AUDIT_FAILED', ...)` when `this.auditRepo` is missing (with unit test proving `500 AUDIT_FAILED`).
- **`IR-S11-03` (`guard.ts`, `better-auth.ts`, `tests/security/auth-bola-session-boundary.spec.ts`, `tests/integration/s00-11-auth.spec.ts`, `report.md`, `results-AUTH.json`):** Enforced `!userRecord.emailVerified` fail-closed `401 UNAUTHENTICATED` in `AuthSessionGuard.canActivate` (with security test), explicitly set `emailAndPassword.autoSignIn: false` in `better-auth.ts`, added an integration test proving `POST /api/auth/update-user` cannot mass-assign `accountId`/`role`/`emailVerified`, and documented `rateLimit.storage: 'memory'` limitation in `report.md` and `results-AUTH.json`.

## Verification Outputs (Executed After Final Code Edit)
1. `pnpm install --frozen-lockfile` -> `EXIT 0` (`Already up to date`, `1.3s`)
2. `pnpm check` -> `EXIT 0` (`eslint .`, `pnpm check:ts`, `node tools/check-flutter-version.mjs` `3.47.7`, `flutter analyze` `No issues found!`)
3. `pnpm test:unit` -> `EXIT 0` (all workspace package/app unit suites including `apps/api` `10/10` + root `tests/unit` `27/27` across 6 files)
4. `pnpm test:smoke` -> `EXIT 0` (`4/4` passed, `29119.328ms`)
5. `pnpm test:security` -> `EXIT 0` (`26/26` passed across 6 files in `9.77s`, including `auth-bola-session-boundary.spec.ts` `5/5`)
6. `pnpm test:integration` -> `EXIT 0` (`34/34` passed across 6 files in `56.31s`, including `s00-11-auth.spec.ts` `5/5` on Testcontainers `postgres:18.7` + `api_runtime`)
7. `pnpm poc:validate` -> `EXIT 0` (`PASS: validated 9 PoC bundle(s) (44 results files) with 0 schema/link/secret errors.`)
8. `python tools/validate_handoff.py` -> `EXIT 0` (`PASS: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows.`)
9. `git diff --check` -> `EXIT 0`
10. `docker ps -a` -> `0` leftover test containers
11. Gitleaks `v8.24.3` dir scan (`apps/api/src`, `packages/database/src`, `packages/database/drizzle`, `tests`, `poc-results/S00-11`) -> `0` leaks found

## Limitations & Downstream Boundaries
- `paidProviderCalls: 0` — email verification and password reset use `FakeAuthMailer` in-memory sink only.
- `O-07` production email delivery and production session/TTL policies remain separate downstream decisions.
- `S00-12` Flutter mobile secure token storage remains separate downstream (`apps/mobile/` untouched).
- Untouched preserved: `apps/mobile/`, `infra/`, `poc-results/S00-01/bluestacks-check.png`, `.gitleaks.toml`, prior `poc-results/` bundles.
- No `git commit` or `git push` executed.
