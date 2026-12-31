# S02-01 Self-Review (`agy-review.md`)

- **Review Type:** `SELF_REVIEW` (Ponytail `full` priority: correctness -> safety -> scale -> risky-code tests -> speed -> lean)
- **Task:** `S02-01` — Backend Career Profile CRUD, completeness/staleness seams & DB-first Jobs Read + `SavedJob` API
- **Paid Provider Calls:** `0`
- **New External Dependencies:** `0`

## Scope & Diff Audit
1. **Contracts (`packages/contracts/src/{profile.ts,jobs.ts,index.ts}`):**
   - Strict `.strict()` Zod schemas for `CareerProfileViewSchema`, `ProfileBasicsSchema`, `CareerGoalSchema`, `ProfileSkillItemSchema`, `ProfileProjectItemSchema`, `ProfileExperienceItemSchema`, `JobsListQuerySchema`, `JobCardSummarySchema`, `JobDetailViewSchema`, `JobsListResponseSchema`, `SavedJobMutationResponseSchema`.
   - `computeProfileCompleteness` evaluates 4 deterministic keys (`basics`, `careerGoal`, `skills`, `evidence`), allowing `'unknown'` skill proficiency and `0` experiences for interns/freshers with `>= 1` project.
   - `JobCardSummarySchema.matchSummary` (`null | { matchTier, summaryVi, isStale }`) provides the forward-compatible Sprint 03 seam.
2. **Database & RLS (`packages/database/src/{schema.ts,rls.ts}`, `drizzle/0011_career_profile_and_saved_jobs.sql`):**
   - Added `career_profiles`, `profile_skills`, `profile_projects`, `profile_experiences`, and `saved_jobs` with `ENABLE` + `FORCE ROW LEVEL SECURITY` (`app.account_id`) and `api_runtime`/`worker_runtime` DML grants.
   - Registered all 5 tables in `RLS_ENABLED_TABLES` (`27` tables total) and updated pinned `22`-table assertions in `tests/security/rls-aead-deletion-boundary.spec.ts` and `tests/security/s01-01-entry-onboarding-boundary.spec.ts`.
   - Updated `AccountDeletionService` (`apps/api/src/security/deletion-coordinator.ts`) to hard-purge all 5 new tables.
3. **API Services & Controllers (`apps/api/src/profile/`, `apps/api/src/jobs/`, `mount.ts`, `app.module.ts`, `main.ts`):**
   - `CareerProfileService`: one-time non-destructive hydration from `account_onboarding_states`, `expectedVersion` -> `409 VERSION_CONFLICT`, `evidenceIds` validation on skill upsert + automatic cross-item `evidenceIds` unlink on project/experience delete, `profile_version` increment on every mutation (`LV-16` seam), and mandatory masked `audit_events`.
   - `JobsReadService`: DB-only `GET /jobs`, `GET /jobs/:id`, idempotent `PUT/DELETE /saved-jobs/:jobId` with `0` outbound HTTP/AI calls (`LV-02`), honest `'expired'` status (`LV-05`), cursor pagination, and fail-closed `seedDevSyntheticJobsIfEnabled` (`AZYNC_DEV_SEED_JOBS === 'true' && NODE_ENV !== 'production'`).

## Verification Summary (Round 2 Remediation)
- Resolved `IR-S02-01-01` (`workModeCondition` non-null `coalesce` + `remote > hybrid > onsite > unknown` precedence + `ilike` wildcard escaping), `IR-S02-01-02` (`DELETE` JSON body + query `expectedVersion` merge, strict empty query/body on `PUT/DELETE /saved-jobs/:jobId`, strict positive-int preprocessing rejecting booleans/floats), and `IR-S02-01-03` (steady-state `getProfile()` fast-path avoiding `FOR UPDATE`).
- `pnpm build:ts` — PASS
- `pnpm check:ts` — PASS (`0` errors across all workspace packages and `tests/tsconfig.json`)
- `pnpm exec eslint scripts tools packages apps tests` — PASS (`0` errors)
- Workspace package unit tests (`@azync/api` 2/2 files 10 tests, plus all other workspace packages) — PASS
- `tests/unit` (`19` test files, `73` tests) — PASS
- `tests/security` (`18` test files, `74` tests) — PASS
- `pnpm exec vitest run tests/integration/s02-01-profile-and-jobs-api.spec.ts tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts tests/integration/s00-15-security-deletion.spec.ts --fileParallelism=false` — PASS (`3` test files, `9` tests against real `postgres:18.7`)

## Limitations & Notes
- `apps/mobile/` was intentionally untouched (`S02-02` / `S02-03` scope).
- `matchSummary` returns `null` until Sprint 03 `match_analyses` is implemented.
- Independent verification is pending `@verifier` (`poc-results/S02-01/agent-review.md`).
