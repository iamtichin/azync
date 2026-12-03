# Independent Review — `S00-11` (`Authentication integration`)

- **Reviewer:** Receiving Agent (Phase 6 Independent Review)
- **Target Branch:** `feat/s00-11-auth-integration` (base `main` `25125bf`)
- **Implementation Reviewed:** `agy` (`Gemini 4 Hydrogen (Medium)`) Phases 3–5 output & [agy-review.md](agy-review.md) (`SELF_REVIEW`)

## Initial Independent Check (`2026-12-04T03:45+07:00`)
- Gitleaks `v8.24.3` dir scan across `apps/api/src`, `packages/database/src`, `packages/database/drizzle`, `tests/unit/s00-11-auth.spec.ts`, `tests/security/auth-bola-session-boundary.spec.ts`, `tests/integration/s00-11-auth.spec.ts`, and `poc-results/S00-11` → **EXIT 0 (`0` leaks found)**.

---

## Round 1 Findings (`2026-12-04T03:46+07:00`)

| ID | Severity | Status | Summary |
|---|---|---|---|
| `IR-S11-01` | `HIGH` | `OPEN` | `consumedVerificationHashes` in `apps/api/src/auth/better-auth.ts:72, 145-166` is an unbounded in-memory `Set<string>`, so restarting the API process makes verified JWT tokens replayable again. Additionally, `databaseHooks.user.create.before` (`better-auth.ts:187-228`) inserts into domain `accounts` before `auth_user` creation without pre-checking duplicate email or atomic rollback, risking orphaned `accounts` rows on failed sign-up. |
| `IR-S11-02` | `MEDIUM` | `OPEN` | `SafeErrorExceptionFilter` (`apps/api/src/auth/safe-error.filter.ts:63`) logs `path: req.path ?? req.url`, which would include `?token=...` query parameters if `req.path` is unset. In `AuthProtectedController.updateMe` (`apps/api/src/auth/controller.ts:111-121`), the `!this.auditRepo` fallback mutates `auth_user` without updating `accounts` or failing closed when mandatory audit is absent (`SECURITY.md` fail-closed audit rule). |
| `IR-S11-03` | `MEDIUM` | `OPEN` | `AuthSessionGuard` (`apps/api/src/auth/guard.ts:53-65`) does not reject `emailVerified: false` sessions fail-closed, `better-auth.ts:108-125` relies on Better Auth's default `autoSignIn` instead of setting `autoSignIn: false` explicitly, Better Auth's `/api/auth/update-user` route lacks an explicit mass-assignment negative test for `accountId`/`role`/`emailVerified`, and `rateLimit.storage: 'memory'` limitation should be stated in `report.md` and `results-AUTH.json`. |

### Required Remediation
1. **`IR-S11-01`:** Replace the in-memory `consumedVerificationHashes` `Set` with PostgreSQL-backed replay persistence in `auth_verification` (e.g., inserting/checking a SHA-256 hashed consumed-token record with bounded `expiresAt` under `api_runtime`, proven in integration tests to survive creating a **fresh** `createAzyncAuth` instance / simulated restart!). Also guard `databaseHooks.user.create.before` against duplicate `auth_user` emails before creating new `accounts` rows.
2. **`IR-S11-02`:** Strip query strings in `SafeErrorExceptionFilter` (`(req.path ?? (req.url ? req.url.split('?')[0] : undefined))`) and add a unit/security test verifying query tokens are never logged on error; in `AuthProtectedController.updateMe`, require `this.auditRepo` (fail closed with `SafeAppError('AUDIT_FAILED', ...)` if omitted on valid updates) so `auth_user` and `accounts` never diverge or skip mandatory audit.
3. **`IR-S11-03`:** Require `Boolean(userRecord.emailVerified)` inside `AuthSessionGuard.canActivate` (`401 UNAUTHENTICATED` fail-closed), set `emailAndPassword.autoSignIn: false` explicitly in `better-auth.ts`, add an integration test proving `/api/auth/update-user` rejects or ignores `accountId`/`role`/`emailVerified` mass-assignment while authenticated, and document `rateLimit.storage: 'memory'` in `report.md` and `results-AUTH.json` limitations.

## Round 1 Outcome
- **Decision:** **CHANGES REQUESTED** (`IR-S11-01`..`IR-S11-03` returned to `agy` for Phase 6 remediation).

---

## Round 2 Independent Verification & Closure (`2026-12-04T04:21+07:00`)

`agy` (`Gemini 4 Hydrogen (Medium)`, `task-2264`) remediated all 3 Round 1 findings cleanly without modifying `.gitleaks.toml` or prior accepted PoC bundles:

1. **`IR-S11-01` (`RESOLVED`):** Persisted consumed verification token hashes (`consumed_verif:<sha256>`) in PostgreSQL `auth_verification` with bounded `expiresAt` under `api_runtime`, proven across a fresh `createAzyncAuth` instance (simulated process restart); added pre-check against `authUsers` before domain `accounts` insertion in `databaseHooks.user.create.before` with duplicate-signup negative assertion.
2. **`IR-S11-02` (`RESOLVED`):** Stripped query strings (`split('?')[0]`) from logged `path` in `SafeErrorExceptionFilter` (`safe-error.filter.ts`) and updated `AuthProtectedController.updateMe` (`controller.ts`) to fail closed (`500 AUDIT_FAILED`) when `auditRepo` is absent, both verified by new unit tests (`apps/api/src/auth.spec.ts`).
3. **`IR-S11-03` (`RESOLVED`):** Required `userRecord.emailVerified` fail-closed in `AuthSessionGuard` (`guard.ts`, tested in `auth-bola-session-boundary.spec.ts`), set `emailAndPassword.autoSignIn: false` explicitly (`better-auth.ts`), added integration coverage proving `POST /api/auth/update-user` cannot mass-assign `accountId`/`role`/`emailVerified`, and documented `rateLimit.storage: 'memory'` limitation in `report.md` and `results-AUTH.json`.

### Final Independent Verification Commands Executed (`2026-12-04T04:13–04:21+07:00`)
- `pnpm install --frozen-lockfile` → **EXIT 0**
- `pnpm check` → **EXIT 0** (`eslint .`, `tsc`, `check-flutter-version.mjs` `3.47.7`, `flutter analyze` `No issues found!`)
- `pnpm test:unit` → **EXIT 0** (`59/59`: packages `20`, `apps/api` `10`, `apps/worker` `2`, root `tests/unit` `27`)
- `pnpm test:smoke` → **EXIT 0** (`4/4`)
- `pnpm test:security` → **EXIT 0** (`26/26` across 6 files, including `auth-bola-session-boundary.spec.ts` `5/5`)
- `pnpm test:integration` → **EXIT 0** (`34/34` in `60.12s` across 6 files, including `s00-11-auth.spec.ts` `5/5` on Testcontainers `postgres:18.7` + `api_runtime`)
- `pnpm poc:validate` → **EXIT 0** (`PASS: validated 9 PoC bundle(s) (44 results files) with 0 schema/link/secret errors.`)
- `python tools/validate_handoff.py` → **EXIT 0** (`PASS: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows.`)
- `git diff --check` → **EXIT 0**
- `docker ps -a` → **EXIT 0** (`0` leftover test containers)

## Round 2 Outcome
- **Decision:** **APPROVED FOR PHASE 8 LOCAL CHECKPOINT** (`IR-S11-01`..`IR-S11-03` all `RESOLVED`; `S00-11` awaits owner push/PR authorization and Phase 9 owner acceptance `AUTH`, `P08.1`, plus `O-02` `better-auth@1.7.29` follow-up, keeping `O-07` & `S00-12` separate downstream).
