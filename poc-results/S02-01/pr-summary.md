# PR Summary — `S02-01`: Career Profile CRUD & DB-First Jobs Read/Save API

## Summary
- Added `@azync/contracts` schemas (`profile.ts`, `jobs.ts`) and deterministic `computeProfileCompleteness` (never penalizing interns/freshers with `0` experiences when `>= 1` project exists; `'unknown'` skill proficiency; forward-compatible `matchSummary` seam).
- Added Drizzle migration `0011_career_profile_and_saved_jobs.sql` (`career_profiles`, `profile_skills`, `profile_projects`, `profile_experiences`, `saved_jobs`) with `ENABLE`/`FORCE ROW LEVEL SECURITY`, `api_runtime`/`worker_runtime` DML grants, `27`-table `RLS_ENABLED_TABLES` registration, and `AccountDeletionService` hard-purge.
- Implemented `CareerProfileService`/`ProfileController` (`/profile`, `/profile/goal`, `/profile/skills`, `/profile/projects`, `/profile/experiences`) with one-time non-destructive onboarding hydration, `expectedVersion` -> `409 VERSION_CONFLICT`, automatic `evidenceIds` unlink on delete, `profile_version` increments, and masked `audit_events`.
- Implemented DB-only `JobsReadService`/`JobsController` (`GET /jobs`, `GET /jobs/:id`, `PUT/DELETE /saved-jobs/:jobId`) with `0` external HTTP/AI calls, honest `'expired'` status, and fail-closed `AZYNC_DEV_SEED_JOBS` helper.

## Checks
- `pnpm build:ts` — PASS
- `pnpm check:ts` — PASS
- `pnpm exec eslint scripts tools packages apps tests` — PASS
- `pnpm test:unit` — PASS (`19` files, `73` tests)
- `pnpm test:security` — PASS (`18` files, `74` tests)
- `vitest run tests/integration/s02-01-profile-and-jobs-api.spec.ts tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts tests/integration/s00-15-security-deletion.spec.ts --fileParallelism=false` — PASS (`3` files, `9` tests)
