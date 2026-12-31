# Independent Review — `S02-01` (`INDEPENDENT_REVIEW`)

- **Task ID:** `S02-01` — Backend Career Profile CRUD, completeness/staleness seams & DB-first Jobs Read + `SavedJob` API
- **Review Classification:** `INDEPENDENT_REVIEW` (cold-context read-only audit + independent command re-execution)
- **Reviewer Platform / Session:** Antigravity `/swarm` cold-context `verifier-10` (`Gemini 4 Carbon (High)`)
- **Discipline:** Ponytail `full` (`correctness -> safety -> holds under real load -> risky-code tests -> speed -> lean`)
- **Share Workspace & Commits Audited:** `C:\Users\tuanl\.gemini\antigravity\worktrees\6dd437e2-2a0a-417c-8946-05e6bb7be47c\swarm-s02-01-backend-34d925f5` — Round 1 commit `d4acf842f109e056b9e6a236eafdf7ca628e2841`; Round 2 commit `0871bb675ba6154b11ca3bc1f86bbda8cad104b8` (diffed against `ebcd6a6`)
- **Round 1 Timestamp:** `2026-12-29T19:28+07:00` (Asia/Saigon)
- **Round 1 Verdict:** **`CHANGES_REQUESTED`** (`2` actionable `HIGH` / `Must fix` findings + `1` `LOW` / `Should fix` finding; `0` forbidden-path, lockfile, RLS, deletion, or outbound-HTTP violations)
- **Round 2 Timestamp:** `2026-12-29T21:54+07:00` (Asia/Saigon)
- **Round 2 Verdict:** **`PASS`** (`0` unresolved findings; `IR-S02-01-01`, `IR-S02-01-02`, and `IR-S02-01-03` all `RESOLVED` at `0871bb675ba6154b11ca3bc1f86bbda8cad104b8`)

---

## Round 1 — Cold-Context Audit & Independent Verification (`2026-12-29T19:28+07:00`)

### 1. Scope, Security & Boundary Invariants Verified
- **Forbidden Path & Dependency Invariants (`PASS`):**
  - `git diff ebcd6a6..d4acf842f109e056b9e6a236eafdf7ca628e2841 --stat` and `git diff ebcd6a6..d4acf842f109e056b9e6a236eafdf7ca628e2841 --check` (EXIT `0`): `27` files changed; `0` touches to `apps/mobile/`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `docs/*`, or `poc-results/S02-01/agent-review.md`.
- **27-Table `ENABLE` + `FORCE ROW LEVEL SECURITY` & Connected Callers (`PASS`):**
  - `packages/database/drizzle/0011_career_profile_and_saved_jobs.sql` defines `career_profiles`, `profile_skills`, `profile_projects`, `profile_experiences`, and `saved_jobs` with `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, `app.account_id` tenant-isolation policies, and explicit `SELECT, INSERT, UPDATE, DELETE` grants to `api_runtime` and `worker_runtime` (no DDL/admin privilege escalation).
  - `packages/database/src/rls.ts` registers all 5 tables in `RLS_ENABLED_TABLES` (`27` tables total). Audited connected callers beyond the diff: `infra/scripts/backup-pg.mjs` dynamically checks `RLS_ENABLED_TABLES.length`, `packages/security/src/ports.ts` (`PgAuditTrailRepository.executeWithMandatoryAudit`) enforces `setAccountRlsInTx`, and `tests/security/{rls-aead-deletion-boundary,s01-01-entry-onboarding-boundary,s02-01-profile-jobs-rls-boundary}.spec.ts` validate all `27` tables.
- **`AccountDeletionService` Hard Purge (`PASS`):**
  - `apps/api/src/security/deletion-coordinator.ts:276-281` hard-purges `savedJobs`, `profileSkills`, `profileProjects`, `profileExperiences`, and `careerProfiles` inside the account-deletion transaction while preserving cross-account rows; verified on real PostgreSQL `18.7` in `s02-01-profile-and-jobs-api.spec.ts` and `s00-15-security-deletion.spec.ts`.
- **DB-Only `GET /jobs` & `GET /jobs/:id` (`LV-02`, `LV-05`) & Fail-Closed Dev Seeder (`PASS`):**
  - `apps/api/src/jobs/jobs-read.service.ts` makes `0` external HTTP, Playwright, search, or AI calls (`globalThis.fetch` spy = `0` calls), preserves honest `'active' | 'expired'` `status` (`LV-05`), and `seedDevSyntheticJobsIfEnabled` (`apps/api/src/jobs/dev-seed.ts:89-93`) fails closed unless `AZYNC_DEV_SEED_JOBS === 'true' && NODE_ENV !== 'production'`.
- **Hydration, `profile_version` Seam (`LV-16`), and Mandatory Masked Audit (`PASS`):**
  - `apps/api/src/profile/profile.service.ts` hydrates once non-destructively from `account_onboarding_states` (`hydrated_from_onboarding_at`), increments `profile_version` on every profile/goal/skill/project/experience mutation without modifying `cv_revisions`, validates `evidenceIds` against same-account projects/experiences, unlinks deleted project/experience IDs from `profile_skills.evidence_ids`, and writes masked `audit_events` (`maskAccountId`, `maskIdentifier`, zero raw PII).

### 2. Independently Executed Commands & Observed Results (Round 1)
Executed sequentially inside `C:\Users\tuanl\.gemini\antigravity\worktrees\6dd437e2-2a0a-417c-8946-05e6bb7be47c\swarm-s02-01-backend-34d925f5` while no Flutter Docker container was running (`15.4 GiB` RAM rule):
1. `git diff ebcd6a6..d4acf842f109e056b9e6a236eafdf7ca628e2841 --check` -> **EXIT `0`**
2. `pnpm build:ts` -> **EXIT `0`** (`11/12` workspace TypeScript projects built cleanly)
3. `pnpm check:ts` -> **EXIT `0`** (`pnpm -r check` + `tsc -p tests/tsconfig.json --noEmit` `0` errors)
4. `pnpm exec eslint scripts tools packages apps tests` -> **EXIT `0`** (`0` errors)
5. `pnpm test:unit` -> **EXIT `0`** (`14` workspace unit files / `58` tests + `19` root `tests/unit` files / `73` tests = `33` files / `131` unit tests passed)
6. `pnpm test:security` -> **EXIT `0`** (`18` files / `74` security tests passed)
7. `pnpm exec vitest run tests/integration/s02-01-profile-and-jobs-api.spec.ts tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts tests/integration/s00-15-security-deletion.spec.ts --fileParallelism=false` -> **EXIT `0`** (`3` files / `9` integration tests passed against real Testcontainers `postgres:18.7`)
8. `docker ps -a` -> **EXIT `0`** (`0` leftover `postgres:18.7` / `testcontainers` containers)

---

### 3. Actionable Findings (`ponytail-review` Order: Correctness -> Safety -> Scale -> Risky-Code Tests -> Speed -> Lean)

#### `IR-S02-01-01` — `HIGH` (`Must fix`) — SQL 3-Valued `NULL` Logic Drops `workMode=unknown` Postings When `employment_type IS NULL`, Precedence Drift vs `deriveWorkMode`, and Unescaped `ILIKE` Wildcards/Backslashes in `GET /jobs`
- **Owner:** `@s02-01-backend`
- **Status:** `RESOLVED` (verified in Round 2 at `0871bb675ba6154b11ca3bc1f86bbda8cad104b8`)
- **Files & Lines:**
  - `apps/api/src/jobs/jobs-read.service.ts:60-88, 127-142`
  - `tests/integration/s02-01-profile-and-jobs-api.spec.ts:288-378`
- **Concrete Reproduction / Failure Cases:**
  1. **`GET /jobs?workMode=unknown` drops every row where `employment_type IS NULL`:**
     - `job_postings.employment_type` is nullable (`packages/database/src/schema.ts:515`). For a posting with `location = 'Ho Chi Minh City'` and `employment_type = NULL`, `deriveWorkMode` (`jobs-read.service.ts:60-66`) returns `'unknown'`.
     - However, in `workModeCondition('unknown')` (`lines 68-88`), `isRemote` evaluates `('Ho Chi Minh City' ILIKE '%remote%') OR (NULL ILIKE '%remote%')` = `FALSE OR NULL` = `NULL` in SQL 3-valued logic (`isHybrid` and `isOnsite` likewise evaluate to `NULL`), so `not(or(isRemote, isHybrid, isOnsite))` evaluates `NOT (NULL)` = `NULL`, silently excluding the row from `WHERE` and `count(*)`. (`dev-seed.ts:43` masked this because `job_vn_dev_02` set non-null `employmentType: 'Full-time Fresher'`).
  2. **`workModeCondition` precedence disagrees with `deriveWorkMode` on multi-keyword strings:**
     - For `location = 'Remote / Hybrid Vietnam'`, `deriveWorkMode` returns `'remote'` (`lines 62-63`), but `GET /jobs?workMode=hybrid` (`line 85`) checks `isHybrid` without `NOT isRemote`, returning a card whose serialized `workMode` is `'remote'`.
  3. **Unescaped `%`, `_`, and `\` metacharacters in `q` and `location` `ILIKE` filters:**
     - `jobs-read.service.ts:128, 138` interpolates raw `query.q` and `query.location` into `` `%${val}%` ``. Querying `GET /jobs?q=%` or `q=_` matches every posting as a SQL wildcard instead of literal `%`/`_`, and a trailing backslash (`GET /jobs?q=Node\`) produces `'%Node\%'`, escaping the closing `%` wildcard in PostgreSQL `ILIKE` (default escape char `\`).
- **Smallest Requested Change:**
  1. Add a helper `escapeIlikePattern(val: string): string` (`val.replace(/[\\%_]/g, '\\$&')`) and use `` `%${escapeIlikePattern(query.q)}%` `` and `` `%${escapeIlikePattern(query.location)}%` `` with Drizzle `ilike(...)` (PostgreSQL's default `ILIKE` escape character is `\`).
  2. Evaluate `workModeCondition` against the guaranteed non-null combined expression `sql`(${jobPostings.location} || ' ' || coalesce(${jobPostings.employmentType}, ''))`` with exact `deriveWorkMode` precedence:
     - `'remote'` -> `hasRemote`
     - `'hybrid'` -> `and(not(hasRemote), hasHybrid)!`
     - `'onsite'` -> `and(not(hasRemote), not(hasHybrid), hasOnsite)!`
     - `'unknown'` -> `and(not(hasRemote), not(hasHybrid), not(hasOnsite))!`
  3. Add integration coverage in `tests/integration/s02-01-profile-and-jobs-api.spec.ts` for a posting with `employmentType: null` under `GET /jobs?workMode=unknown` and literal `%`/`_`/`\` search queries.
- **Impact if Skipped:**
  - Real discovered job postings without `employment_type` vanish whenever a user filters by `workMode=unknown`, `workMode=hybrid`/`onsite` can return cards labeled `remote`, and `%`/`_`/`\` search inputs misbehave in PostgreSQL `ILIKE`.

#### `IR-S02-01-02` — `HIGH` (`Must fix`) — `DELETE /profile/{skills,projects,experiences}/:id` Ignores JSON Request `@Body()` (Bypassing `expectedVersion` `409 VERSION_CONFLICT` & `.strict()` Validation) and `PUT/DELETE /saved-jobs/:jobId` Skips Boundary Unknown-Field Rejection
- **Owner:** `@s02-01-backend`
- **Status:** `RESOLVED` (verified in Round 2 at `0871bb675ba6154b11ca3bc1f86bbda8cad104b8`)
- **Files & Lines:**
  - `apps/api/src/profile/profile.controller.ts:113-127, 156-170, 199-213`
  - `apps/api/src/jobs/jobs.controller.ts:68-88`
  - `packages/contracts/src/profile.ts:377-381`
  - `packages/contracts/src/jobs.ts:52`
  - `tests/integration/s02-01-profile-and-jobs-api.spec.ts`
- **Concrete Reproduction / Failure Cases:**
  1. **`DELETE /profile/{skills,projects,experiences}/:id` silently ignores JSON `@Body()`:**
     - `CareerProfileService.deleteSkill/deleteProject/deleteExperience` name their parameter `rawQueryOrBody` (`profile.service.ts:649, 865, 1059`), and mobile `EpochHttpClient.deleteIdempotent` (`apps/mobile/lib/core/network/epoch_http_client.dart:155-169`) sends JSON `body` (`Object? body`) with no `queryParameters` parameter.
     - Yet `ProfileController.deleteSkill/deleteProject/deleteExperience` (`profile.controller.ts:113-127, 156-170, 199-213`) only read `@Query() query` and completely ignore `@Body()`. Sending `DELETE /profile/projects/:id` with JSON body `{"expectedVersion": 1}` when `profileVersion` is `5` silently skips `assertExpectedVersion` and deletes the project instead of returning `409 VERSION_CONFLICT`! Sending `{"unexpected": 1}` also returns `200` instead of `400 VALIDATION_FAILED` (`S02-01.md:26`).
  2. **`PUT /saved-jobs/:jobId` and `DELETE /saved-jobs/:jobId` ignore unknown query/body fields, and `z.coerce.number()` accepts booleans:**
     - `JobsController.saveJob/unsaveJob` (`jobs.controller.ts:68-88`) do not validate `@Query()` or optional `@Body()`, so `PUT /saved-jobs/job_1?extra=1` or JSON body `{"unexpected": true}` succeeds instead of failing closed with `400 VALIDATION_FAILED` (`S02-01.md:26`, while empty/`undefined` body must remain valid).
     - `DeleteProfileItemInputSchema.expectedVersion` (`packages/contracts/src/profile.ts:379`) and `JobsListQuerySchema.limit` (`packages/contracts/src/jobs.ts:52`) use `z.coerce.number()`, which coerces JSON boolean `true` to `1` (`Number(true) === 1`) instead of rejecting non-numeric booleans.
  3. **Missing task-card negative/regression assertions in `s02-01-profile-and-jobs-api.spec.ts`:**
     - `S02-01.md:26-27` requires integration coverage verifying `DELETE` JSON-body `expectedVersion` `409 VERSION_CONFLICT`, unknown-property rejection (`400 VALIDATION_FAILED`), `experience` deletion unlinking from `profile_skills.evidence_ids` (currently only `project` deletion is tested), and `cv_revisions` remaining untouched when `profile_version` increments.
- **Smallest Requested Change:**
  1. In `ProfileController.delete{Skill,Project,Experience}`, accept `@Query() query: Record<string, unknown>` and `@Body() body: unknown`; reject non-plain-object non-empty bodies or conflicting `query.expectedVersion` vs `body.expectedVersion` with `VALIDATION_FAILED`, and merge `{ ...bodyObj, ...query }` (when `body` is undefined/empty, `{ ...query }`) into `rawQueryOrBody`.
  2. In `JobsController.{saveJob,unsaveJob}`, validate `@Query()` and optional `@Body()` against `z.object({}).strict()` (treating `undefined` body as `{}`) so unexpected query/body keys fail closed with `400 VALIDATION_FAILED` while bodyless `PUT`/`DELETE` continues to work.
  3. Replace `z.coerce.number().int()` in `DeleteProfileItemInputSchema.expectedVersion` and `JobsListQuerySchema.limit` with strict integer-or-digit-string preprocessing (rejecting booleans/arrays/whitespace-only strings).
  4. Extend `tests/integration/s02-01-profile-and-jobs-api.spec.ts` and `tests/unit/s02-01-profile-jobs-contracts.spec.ts` to cover JSON-body `DELETE` stale `expectedVersion` (`409`), unknown properties (`400`), `experience` delete `evidenceIds` unlink, and `cv_revisions` immutability across profile mutations.
- **Impact if Skipped:**
  - `S02-03` mobile calls via `EpochHttpClient.deleteIdempotent(..., body: {'expectedVersion': v})` would bypass optimistic concurrency checks completely and delete items on stale versions without `409 VERSION_CONFLICT`.

#### `IR-S02-01-03` — `LOW` (`Should fix`) — Read-Only `GET /profile` Acquires Exclusive `SELECT ... FOR UPDATE` Row Lock on `accounts` on Every Request After Hydration
- **Owner:** `@s02-01-backend`
- **Status:** `RESOLVED` (verified in Round 2 at `0871bb675ba6154b11ca3bc1f86bbda8cad104b8`)
- **Files & Lines:**
  - `apps/api/src/profile/profile.service.ts:173-189, 348-356`
- **Concrete Reproduction / Failure Case:**
  - `CareerProfileService.getProfile()` (`lines 348-356`) unconditionally calls `ensureHydratedProfileInTx()`, which immediately runs `SELECT id FROM accounts WHERE id = ${accountId} FOR UPDATE` (`line 178`) before checking whether `career_profiles` already exists.
  - Once an account's `career_profiles` row is hydrated (every steady-state session), every read-only `GET /profile` still takes an exclusive row lock on `accounts`, serializing concurrent `GET /profile` requests and contending with `PgUsageLedgerRepository.lockAccount` (`packages/security/src/ports.ts:98`).
- **Smallest Requested Change:**
  - In `getProfile()`, query `careerProfiles` by `accountId` inside `withAccountRls` first; if the row already exists, return `this.loadViewInTx(tx, accountId, existing)` directly without locking `accounts`. Only fall back to `this.ensureHydratedProfileInTx(tx, accountId, now)` (`FOR UPDATE` + re-check) when no `career_profiles` row exists yet (keeping `ensureHydratedProfileInTx` with `FOR UPDATE` on all write/mutation methods to serialize `profile_version` increments).
- **Impact if Skipped:**
  - Unnecessary write-lock contention on `accounts` during read-only `GET /profile` traffic and parallel mobile screen loads (`S02-03`).

---

### 4. Not Checked / Explicit Boundaries
- Mobile client live wiring (`S02-03` scope; `apps/mobile/` verified untouched in `S02-01`).
- Sprint 03 `match_analyses` computation (`matchSummary` intentionally returns `null` in `S02-01` while locking the nullable contract seam).

---

## Round 2 — Remediation Re-Audit & Independent Verification (`2026-12-29T21:54+07:00`)

### 1. Scope & Remediation Audit (`0871bb675ba6154b11ca3bc1f86bbda8cad104b8` atop `d4acf842f109e056b9e6a236eafdf7ca628e2841`)
- **Forbidden Path & Lockfile Invariants Re-Verified (`PASS`):**
  - `git diff ebcd6a6..0871bb675ba6154b11ca3bc1f86bbda8cad104b8 --stat` and `--check` (EXIT `0`): `27` total changed files (`10` files changed in remediation commit `d4acf84..0871bb6`); `0` touches to `apps/mobile/`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `docs/*`, or `poc-results/S02-01/agent-review.md`.
- **`IR-S02-01-01` Resolution Verified (`RESOLVED`):**
  - `apps/api/src/jobs/jobs-read.service.ts:68-82, 121-136`: `workModeCondition` evaluates against guaranteed non-null `sql<string>`(${jobPostings.location} || ' ' || coalesce(${jobPostings.employmentType}, ''))`` with exact `remote > hybrid > onsite > unknown` precedence matching `deriveWorkMode`, and `escapeIlikeLiteral` (`value.replace(/[\\%_]/g, '\\$&')`) escapes `%`, `_`, and `\` before `ilike(...)` on `q` and `location`.
  - `tests/integration/s02-01-profile-and-jobs-api.spec.ts:522-585` verifies `employmentType: null` inclusion under `GET /jobs?workMode=unknown`, `'Remote / Hybrid'` exclusion from `workMode=hybrid`, and literal `'100%_real\\test'` matching on real PostgreSQL `18.7`.
- **`IR-S02-01-02` Resolution Verified (`RESOLVED`):**
  - `apps/api/src/profile/profile.controller.ts:38-61, 138-153, 182-197, 226-241`: `mergeDeleteQueryAndBody` validates and merges `@Body()` and `@Query()` across `DELETE /profile/{skills,projects,experiences}/:id`, rejecting non-plain-object bodies and conflicting query/body `expectedVersion` values with `400 VALIDATION_FAILED`, and enforcing JSON-body `expectedVersion` `409 VERSION_CONFLICT` + `.strict()` unknown-key rejection.
  - `apps/api/src/jobs/jobs.controller.ts:38-46, 80-112`: `assertEmptyQueryAndBody` enforces `z.object({}).strict()` on `@Query()` and optional `@Body()` (`undefined` -> `{}`) for `PUT /saved-jobs/:jobId` and `DELETE /saved-jobs/:jobId`.
  - `packages/contracts/src/profile.ts:377-389` (`StrictPositiveIntSchema`) and `packages/contracts/src/jobs.ts:44-50, 60` (`StrictLimitSchema`) accept only integers or digit strings and reject booleans/floats (`tests/unit/s02-01-profile-jobs-contracts.spec.ts:107-110`).
  - `tests/integration/s02-01-profile-and-jobs-api.spec.ts:307-412, 496-521` verifies JSON-body `DELETE` stale `expectedVersion` (`409`), unknown fields (`400`), `experience` deletion `evidenceIds` unlink, and `cv_revisions` snapshot/checksum immutability across `profile_version` increments.
- **`IR-S02-01-03` Resolution Verified (`RESOLVED`):**
  - `apps/api/src/profile/profile.service.ts:257, 348-361`: `getProfile()` checks `careerProfiles` inside `withAccountRls` first (`existing ?? await this.ensureHydratedProfileInTx(tx, accountId, now)`), eliminating steady-state `SELECT ... FOR UPDATE` locks on `accounts` during read-only `GET /profile` while preserving `FOR UPDATE` serialization on initial hydration and mutations (plus deterministic `createdAt` offsets for hydrated onboarding skills).

### 2. Independently Executed Commands & Observed Results (Round 2)
Executed sequentially inside `C:\Users\tuanl\.gemini\antigravity\worktrees\6dd437e2-2a0a-417c-8946-05e6bb7be47c\swarm-s02-01-backend-34d925f5` at `HEAD=0871bb675ba6154b11ca3bc1f86bbda8cad104b8` while `0` Flutter Docker containers were running (`15.4 GiB` RAM rule):
1. `git diff ebcd6a6..0871bb675ba6154b11ca3bc1f86bbda8cad104b8 --check` -> **EXIT `0`**
2. `pnpm build:ts` -> **EXIT `0`** (`11/12` workspace TypeScript projects built cleanly)
3. `pnpm check:ts` -> **EXIT `0`** (`pnpm -r check` + `tsc -p tests/tsconfig.json --noEmit` `0` errors)
4. `pnpm exec eslint scripts tools packages apps tests` -> **EXIT `0`** (`0` errors)
5. Unit Suites:
   - `pnpm -r test:unit` (via `pnpm test:unit`) -> **EXIT `0`** across all `14` workspace package unit files (`58/58` tests passed).
   - First `vitest run tests/unit` run (default 19-worker parallel cold-import on Windows) hit `5000ms` `TestTimeoutError` on `ci-and-evidence.spec.ts` and `s00-05-durable-jobs.spec.ts` (`17/19` files passed); re-run via `pnpm exec vitest run tests/unit --fileParallelism=false` -> **EXIT `0`** (`19/19` files / `73/73` root unit tests passed; `ci-and-evidence.spec.ts` `2986ms`, `s00-05-durable-jobs.spec.ts` `2439ms`, `s02-01-profile-jobs-contracts.spec.ts` `100ms`; `33` files / `131` total unit tests passed).
6. `pnpm test:security` -> **EXIT `0`** (`18/18` files / `74/74` security tests passed)
7. `pnpm exec vitest run tests/integration/s02-01-profile-and-jobs-api.spec.ts tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts tests/integration/s00-15-security-deletion.spec.ts --fileParallelism=false` -> **EXIT `0`** (`3/3` files / `9/9` integration tests passed against real Testcontainers `postgres:18.7`)
8. `docker ps -a` -> **EXIT `0`** (`0` leftover `postgres:18.7` / `testcontainers` containers)

### 3. Round 2 Final Verdict
- **`PASS`** (`0` unresolved blocking or non-blocking findings; ready to land into `feat/sprint-02-profile-jobs-live-wiring` for Wave `02.2` `S02-03`).
