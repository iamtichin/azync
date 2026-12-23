# S01-01 Self-Review (`SELF_REVIEW`)

- Task: `S01-01` — Backend entry, session & progressive onboarding API
- Branch: `feat/s01-01-entry-onboarding-api`
- Discipline: `Ponytail full` (synthetic-only, `0` new npm packages, `paidProviderCalls: 0`)

## Ponytail Review Order

1. **Correctness:**
   - `@azync/contracts` (`packages/contracts/src/onboarding.ts`): `ONBOARDING_STEPS` (`E03..COMPLETED`), `SKIPPABLE_ONBOARDING_STEPS` (`E03B..E03E`), `CareerLevelSchema`, `OnboardingCareerGoalSchema`, `OnboardingCareerContextSchema`, `OnboardingAgentDraftSchema` (strict `HH:MM` regex), `NotificationOnboardingChoiceSchema`, `OnboardingStateViewSchema`, `PatchOnboardingInputSchema` (`strict()`), and `MeProfileResponseSchema` all match `S01-01` spec.
   - `@azync/database` (`packages/database/src/schema.ts`, `rls.ts`, `drizzle/0010_account_onboarding_states.sql`): `account_onboarding_states` added with `account_id` PK FK (`ON DELETE CASCADE`), `ENABLE` + `FORCE ROW LEVEL SECURITY`, `account_isolation_policy` (`NULLIF(current_setting('app.account_id', true), '')`), and `GRANT SELECT, INSERT, UPDATE, DELETE ... TO "api_runtime", "worker_runtime"`. `RLS_ENABLED_TABLES` updated to `22` tables.
   - `OnboardingService` (`apps/api/src/auth/onboarding.service.ts`): `getForAccount` synthesizes default `E03` state (`version: 0`) when no row exists; `patchForAccount` uses `executeWithMandatoryAudit` (`onboarding.checkpoint_saved` with masked accountId and field names only), enforces `expectedVersion` -> `VERSION_CONFLICT`, refuses regressing `isCompleted: true` -> earlier step (`VALIDATION_FAILED`), handles idempotent same-payload retries without bumping `version`, and creates `0` `job_runs`, `discovery_runs`, or `usage_events`.
   - `AccountDeletionService` (`apps/api/src/security/deletion-coordinator.ts`): purges `account_onboarding_states` inside Phase 1 DB purge transaction.
   - `AuthProtectedController` (`apps/api/src/auth/controller.ts`) + `mount.ts`: `GET /me` returns `accountEpoch` + `onboarding`; `PATCH /onboarding` delegates to `OnboardingService`; `POST /account/deletion-requests` aliases `POST /me/delete`; `resolveRouteGroup` maps `/onboarding` -> `'onboarding'` and `/account/deletion-requests` -> `'me'`.
   - Fixed circular ESM barrel initialization between `apps/api/src/app.module.ts`, `apps/api/src/auth/index.ts`, `apps/api/src/auth/controller.ts`, `apps/api/src/auth/guard.ts`, and `apps/api/src/auth/onboarding.service.ts`.

2. **Safety:**
   - `AuthSessionGuard` rejects unauthenticated and `emailVerified: false` sessions with `401 UNAUTHENTICATED`.
   - `DevSyntheticMailboxController` (`GET /api/dev/synthetic-auth-outbox`) fails closed with `404 SafeAppError('NOT_FOUND', ...)` unless `AZYNC_DEV_AUTH_MAILBOX === 'true' && NODE_ENV !== 'production'`.
   - Zero PII/raw notes logged in `onboarding.checkpoint_saved` audit events.

3. **Scale & Risky-Code Tests:**
   - `tests/unit/s01-01-onboarding-contracts.spec.ts` (4 tests)
   - `tests/security/s01-01-entry-onboarding-boundary.spec.ts` (4 tests) + updated `tests/security/rls-aead-deletion-boundary.spec.ts` (`22` tables) + `tests/security/auth-bola-session-boundary.spec.ts` (`GET /me` shape)
   - `tests/integration/s01-01-entry-onboarding.spec.ts` (Testcontainers `postgres:18.7`, full sign-up -> verify -> onboarding -> `0` AI runs -> `VERSION_CONFLICT` -> Sign Out vs Account Deletion)

4. **Known Limitations / Notes:**
   - `tools/smoke-built.mjs` has a `15000ms` child timeout (`exitWithin`), which timed out at ~15.2s on this Windows `C:` worktree due to cold NestJS/Node module load latency (`apps/worker/dist/main.js` exited `0` in `21.87s` when run directly).
   - `tests/integration/s00-15-security-deletion.spec.ts` 3rd test hit Vitest's `5000ms` default timeout at `5025ms` without `--testTimeout`; passed `3/3` with `--testTimeout=30000`.
