# Sprint 02 — Career Profile, DB-First Jobs Read & Live Mobile-to-API Wiring Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans (or `/swarm` per `docs/engineering/SWARM_PLAYBOOK.md`) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver canonical PostgreSQL persistence and dual-platform mobile editing for the Career Profile (`LS-P01`–`LS-P05`), DB-first Jobs Feed & Detail with `SavedJob` bookmarking (`LS-J01`–`LS-J02`, `0` external network/AI calls on refresh — `LV-02`), `profile_version` staleness invalidation seam (`LV-16`), and live loopback networking between **MuMu Player 12** (`127.0.0.1:16384`) and the host NestJS API (`127.0.0.1:3000` over `adb reverse tcp:3000 tcp:3000`), completing Milestone 1 of 2 ahead of the **`2027-01-18` assignment demo**.

**Architecture:** Wave `02.1` splits into two strictly zero-overlap parallel tracks: **Task 1 (`S02-01`)** builds `@azync/contracts` (`profile.ts`, `jobs.ts`), Drizzle migration `0011_career_profile_and_saved_jobs.sql` (`27`-table `FORCE ROW LEVEL SECURITY` + `AccountDeletionService` purge), and NestJS `/profile/*`, `/jobs/*`, and `/saved-jobs/:jobId` endpoints; **Task 2 (`S02-02`)** adds debug-only Android `127.0.0.1` cleartext `network_security_config.xml`, `AZYNC_API_BASE_URL` + `PUT`/`DELETE` idempotency on `EpochHttpClient`, and pure-Dart `Modern Intelligence` adaptive UI shells for `LS-P01`–`P05` and `LS-J01`–`J02`. Wave `02.2` (**Task 3 / `S02-03`**) syncs Freezed DTOs (`P10.4` parity) and wires Riverpod repositories + `GoRouter`. Wave `02.3` (**Task 4 / `S02-04`**) runs PostgreSQL `18.7` E2E (`E2E-02`, `E2E-03`), dual-OS Windows/Linux goldens, and live MuMu Player 12 <-> real host NestJS API verification.

**Tech Stack:** Locked `S00-21` / Sprint 01 stack (`0` new npm or `pubspec.yaml` dependencies): `Node 24.18.0`, `TypeScript 6.0.3`, `NestJS 12.6.3`, `zod@4.6.7`, `postgres:18.7`, `drizzle-orm@0.45.4`, `vitest@5.1.2`, `Flutter 3.47.7`, `flutter_riverpod@2.6.1`, `go_router@14.8.1`, `dio@5.8.0+1`, `freezed@4.0.3`, and Windows **MuMu Player 12** (`Android 15 / API 35`, `127.0.0.1:16384`).

---

## File Structure & Parallel Disjointness Map

### Wave `02.1` Track A — `S02-01` Backend & Contracts (`0` files in `apps/mobile/`)
- **Create:** `packages/contracts/src/profile.ts` — Zod schemas for `CareerProfileView`, `ProfileCompleteness`, `PatchProfileInput`, `PatchCareerGoalInput`, `ProfileSkillItem` / `UpsertProfileSkillInput`, `ProfileProjectItem` / `UpsertProfileProjectInput`, `ProfileExperienceItem` / `UpsertProfileExperienceInput`.
- **Create:** `packages/contracts/src/jobs.ts` — Zod schemas for `JobsListQuery`, `JobMatchBadgeSummary` (`matchTier`, `summaryVi`, `isStale` seam for Sprint 03), `JobCardSummary`, `JobDetailView`, `JobsListResponse`, `SavedJobMutationResponse`.
- **Modify:** `packages/contracts/src/index.ts` — Re-export `profile.js` and `jobs.js`.
- **Modify:** `packages/database/src/schema.ts` — Add `careerProfiles`, `profileSkills`, `profileProjects`, `profileExperiences`, `savedJobs` tables.
- **Create:** `packages/database/drizzle/0011_career_profile_and_saved_jobs.sql` (+ `meta/` snapshot) — DDL + `ENABLE`/`FORCE ROW LEVEL SECURITY` policies (`app.account_id`) + `api_runtime`/`worker_runtime` DML grants.
- **Modify:** `packages/database/src/rls.ts` — Register the `5` new tenant tables in `RLS_ENABLED_TABLES` (`22 -> 27` tables).
- **Modify:** `apps/api/src/security/deletion-coordinator.ts` — Purge `savedJobs`, `profileSkills`, `profileProjects`, `profileExperiences`, `careerProfiles` inside `AccountDeletionService`.
- **Create:** `apps/api/src/profile/{profile.service.ts,profile.controller.ts,index.ts}` — Transactional `withAccountRls` Profile CRUD, one-time onboarding draft hydration, `expectedVersion` -> `VERSION_CONFLICT`, deleted-evidence unlink, `profile_version` increment, and mandatory masked `audit_events`.
- **Create:** `apps/api/src/jobs/{jobs-read.service.ts,jobs.controller.ts,dev-seed.ts,index.ts}` — DB-only `GET /jobs`, `GET /jobs/:id`, idempotent `PUT/DELETE /saved-jobs/:jobId`, and fail-closed `seedDevSyntheticJobsIfEnabled` (`AZYNC_DEV_SEED_JOBS === 'true' && NODE_ENV !== 'production'`).
- **Modify:** `apps/api/src/auth/mount.ts` (`resolveRouteGroup` `/profile`, `/jobs`, `/saved-jobs`), `apps/api/src/app.module.ts`, `apps/api/src/main.ts`.
- **Create / Modify Tests:** `tests/unit/s02-01-profile-jobs-contracts.spec.ts`, `tests/security/s02-01-profile-jobs-rls-boundary.spec.ts` (+ update `27`-table count assertion in existing RLS security spec if pinned), `tests/integration/s02-01-profile-and-jobs-api.spec.ts`.

### Wave `02.1` Track B — `S02-02` Mobile Loopback & UI Shells (`0` files in `packages/`, `apps/api/`, or `mobile_contracts.dart`)
- **Create:** `apps/mobile/android/app/src/debug/res/xml/network_security_config.xml` & `apps/mobile/android/app/src/debug/AndroidManifest.xml` — Allow cleartext HTTP **strictly** to `127.0.0.1` and `localhost` in debug builds only.
- **Modify:** `apps/mobile/lib/core/network/epoch_http_client.dart` — Read `const String.fromEnvironment('AZYNC_API_BASE_URL', defaultValue: 'http://127.0.0.1:3000')`, raise default `receiveTimeout` to `30s` (with per-request `receiveTimeout` override for Sprint 03 local GPU calls), and add `putIdempotent` & `deleteIdempotent`.
- **Modify:** `apps/mobile/lib/core/l10n/{app_vi.arb,azync_localizations.dart}` — Add centralized Vietnamese strings for `LS-P01`–`P05` and `LS-J01`–`J02`.
- **Create:** `apps/mobile/lib/features/profile/{models/profile_ui_models.dart,screens/profile_hub_screen.dart,screens/profile_basics_goal_screen.dart,screens/profile_skills_screen.dart,screens/profile_projects_screen.dart,screens/profile_experiences_screen.dart}` — Pure-Dart view-models + `Modern Intelligence` dual-platform adaptive screens (`AzyncLabeledField`, `showAzyncAdaptiveOptionPicker`, `showAzyncAdaptiveDatePicker`, `PopScope` unsaved-edit guard).
- **Create:** `apps/mobile/lib/features/jobs/{models/jobs_ui_models.dart,screens/jobs_feed_screen.dart,screens/job_detail_screen.dart}` — `AzyncAdaptiveRefresh`, `AzyncSkeletonPulse`, filter chips, bookmark toggle, explicit `'Chưa rõ'` unknown badges, injectable external URL launcher callback.
- **Create Tests:** `apps/mobile/test/s02_02_loopback_and_epoch_http_test.dart`, `apps/mobile/test/s02_02_profile_and_jobs_ui_test.dart`.

### Wave `02.2` — `S02-03` Cross-Stack Contract Sync & Integration
- **Modify:** `apps/mobile/lib/core/contracts/mobile_contracts.{dart,freezed.dart,g.dart}` & `tests/fixtures/mobile/contracts_fixtures.json` — Add Freezed Profile & Jobs DTOs and golden parity fixtures (`P10.4`).
- **Create:** `apps/mobile/lib/features/profile/{profile_repository.dart,profile_controller.dart}` & `apps/mobile/lib/features/jobs/{jobs_repository.dart,jobs_controller.dart}`.
- **Modify:** `apps/mobile/lib/core/router/app_router.dart` & `apps/mobile/lib/features/shell/azync_shell_scaffold.dart` (if branch wiring lives there) — Mount `/jobs`, `/jobs/detail/:jobId`, `/profile`, `/profile/basics`, `/profile/skills`, `/profile/projects`, `/profile/experiences`.
- **Create Tests:** `apps/mobile/test/s02_03_profile_jobs_integration_test.dart`.

### Wave `02.3` — `S02-04` Integrated E2E, Dual-OS Goldens & Live MuMu Verification
- **Create:** `tests/integration/s02-04-e2e-profile-and-jobs-db.spec.ts`.
- **Create:** `apps/mobile/test/s02_04_lv20_profile_jobs_a11y_test.dart` & `apps/mobile/test/goldens/s02_04_profile_jobs_golden_test.dart` (`p01_light/dark_{windows,linux}.png`, `j01_light/dark_{windows,linux}.png`).
- **Modify / Create:** `apps/mobile/integration_test/app_test.dart` (extend synthetic device smoke) + `apps/mobile/integration_test/live_api_smoke_test.dart` (runs against real `http://127.0.0.1:3000` over `adb -s 127.0.0.1:16384 reverse tcp:3000 tcp:3000`).

---

## Task 1 (`S02-01` — Wave `02.1` Track A): Backend Career Profile CRUD, Migration `0011` & DB-First Jobs Read/Save API

**Files:**
- Create: `packages/contracts/src/profile.ts`, `packages/contracts/src/jobs.ts`
- Modify: `packages/contracts/src/index.ts`
- Modify: `packages/database/src/schema.ts`, `packages/database/src/rls.ts`
- Create: `packages/database/drizzle/0011_career_profile_and_saved_jobs.sql`
- Modify: `apps/api/src/security/deletion-coordinator.ts`, `apps/api/src/auth/mount.ts`, `apps/api/src/app.module.ts`, `apps/api/src/main.ts`
- Create: `apps/api/src/profile/{profile.service.ts,profile.controller.ts,index.ts}`, `apps/api/src/jobs/{jobs-read.service.ts,jobs.controller.ts,dev-seed.ts,index.ts}`
- Test: `tests/unit/s02-01-profile-jobs-contracts.spec.ts`, `tests/security/s02-01-profile-jobs-rls-boundary.spec.ts`, `tests/integration/s02-01-profile-and-jobs-api.spec.ts`

- [ ] **Step 1: Write failing contract & completeness unit tests (`tests/unit/s02-01-profile-jobs-contracts.spec.ts`)**
  - Assert `CareerProfileViewSchema` accepts `'unknown'` skill proficiency, `0` experiences for an Intern/Fresher profile (reaching `100%` completeness when `fullName`, `careerGoal`, `>= 3` skills, and `>= 1` project OR experience are present), and rejects `.strict()` unknown fields or invalid ISO dates (`endDate < startDate`).
  - Assert `JobsListQuerySchema` and `JobDetailViewSchema` preserve explicit `null`/`'unknown'` salary/workMode/deadline, `status: 'active' | 'expired'`, `isSaved: boolean`, and `matchSummary: null | { matchTier, summaryVi, isStale }`.
- [ ] **Step 2: Run Vitest to confirm RED**
  - Run: `pnpm exec vitest run tests/unit/s02-01-profile-jobs-contracts.spec.ts`
  - Expected: `FAIL` (`Cannot find module '@azync/contracts'` exports for `CareerProfileViewSchema` / `JobsListQuerySchema`).
- [ ] **Step 3: Implement `@azync/contracts` `profile.ts` and `jobs.ts` + deterministic `computeProfileCompleteness`**
  - Export all schemas and `computeProfileCompleteness(snapshot)` from `packages/contracts/src/index.ts`; run `pnpm --filter @azync/contracts build` and re-run Step 2 (`PASS`).
- [ ] **Step 4: Write failing RLS, BOLA, deletion & API integration tests (`tests/security/s02-01-profile-jobs-rls-boundary.spec.ts`, `tests/integration/s02-01-profile-and-jobs-api.spec.ts`)**
  - Verify `RLS_ENABLED_TABLES` has `27` tables (`FORCE ROW LEVEL SECURITY` under `api_runtime` `NOBYPASSRLS`).
  - Verify first `GET /profile` hydrates non-destructively from `account_onboarding_states` (`E03B` goal + `E03C` skill tags); `PATCH /profile` with stale `expectedVersion` returns `409 VERSION_CONFLICT`; deleting a `profile_projects` row removes its ID from `profile_skills.evidence_ids` and increments `profile_version`; `acct_beta` cannot read/patch/delete `acct_alpha`'s profile items or `saved_jobs`; `GET /jobs` makes **`0` external HTTP calls** (`LV-02`), filters by `q`/`location`/`workMode`/`savedOnly`, and `POST /me/delete` purges all `5` new tables.
- [ ] **Step 5: Run security & integration tests to confirm RED**
  - Run: `pnpm exec vitest run tests/security/s02-01-profile-jobs-rls-boundary.spec.ts`
  - Expected: `FAIL`.
- [ ] **Step 6: Implement Drizzle migration `0011`, `CareerProfileService`, `JobsReadService`, and `AccountDeletionService` purge**
  - Add `career_profiles`, `profile_skills`, `profile_projects`, `profile_experiences`, `saved_jobs` to `packages/database/src/schema.ts` and `0011_career_profile_and_saved_jobs.sql` (owned by `migrator`, `ENABLE` + `FORCE ROW LEVEL SECURITY`, `GRANT SELECT, INSERT, UPDATE, DELETE` to `api_runtime`, `worker_runtime`).
  - Register in `RLS_ENABLED_TABLES` (`27` tables) and `AccountDeletionService`.
  - Implement `ProfileController` (`/profile`, `/profile/goal`, `/profile/skills`, `/profile/projects`, `/profile/experiences`) and `JobsController` (`/jobs`, `/jobs/:id`, `/saved-jobs/:jobId`), update `resolveRouteGroup` in `apps/api/src/auth/mount.ts`, and wire `AppModule` / `apps/api/src/main.ts` (including fail-closed `AZYNC_DEV_SEED_JOBS` helper).
- [ ] **Step 7: Verify GREEN across build, typecheck, lint, unit, security, and Testcontainers PG `18.7`**
  - Run: `pnpm build:ts; pnpm check:ts; pnpm exec eslint scripts tools packages apps tests; pnpm test:unit; pnpm test:security; pnpm exec vitest run tests/integration/s02-01-profile-and-jobs-api.spec.ts tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts --fileParallelism=false`
  - Expected: `0` errors, all suites `PASS`, `docker ps -a` shows `0` leftover test containers.
- [ ] **Step 8: Write `poc-results/S02-01/{agy-review.md,report.md,pr-summary.md}` (`SELF_REVIEW`) and commit locally**

---

## Task 2 (`S02-02` — Wave `02.1` Track B): Mobile Loopback Networking Config & Adaptive `LS-P01`–`P05` / `LS-J01`–`J02` UI Shells

**Files:**
- Create: `apps/mobile/android/app/src/debug/res/xml/network_security_config.xml`, `apps/mobile/android/app/src/debug/AndroidManifest.xml`
- Modify: `apps/mobile/lib/core/network/epoch_http_client.dart`, `apps/mobile/lib/core/l10n/{app_vi.arb,azync_localizations.dart}`
- Create: `apps/mobile/lib/features/profile/{models/profile_ui_models.dart,screens/profile_hub_screen.dart,screens/profile_basics_goal_screen.dart,screens/profile_skills_screen.dart,screens/profile_projects_screen.dart,screens/profile_experiences_screen.dart}`
- Create: `apps/mobile/lib/features/jobs/{models/jobs_ui_models.dart,screens/jobs_feed_screen.dart,screens/job_detail_screen.dart}`
- Test: `apps/mobile/test/s02_02_loopback_and_epoch_http_test.dart`, `apps/mobile/test/s02_02_profile_and_jobs_ui_test.dart`

- [ ] **Step 1: Write failing unit & manifest tests for loopback config and `EpochHttpClient` `PUT`/`DELETE` (`apps/mobile/test/s02_02_loopback_and_epoch_http_test.dart`)**
  - Assert `EpochHttpClient.putIdempotent` and `deleteIdempotent` deduplicate concurrent double-taps (`F08`), attach `Bearer` + `Idempotency-Key`, and discard stale-epoch responses (`F03`).
  - Assert `src/debug/res/xml/network_security_config.xml` allows cleartext **only** for `127.0.0.1` and `localhost` (`base-config cleartextTrafficPermitted="false"`), while `src/main/AndroidManifest.xml` has zero global `usesCleartextTraffic="true"`.
- [ ] **Step 2: Run `flutter test` on `s02_02_loopback_and_epoch_http_test.dart` to confirm RED**
  - Run: `cd apps/mobile; flutter test test/s02_02_loopback_and_epoch_http_test.dart`
  - Expected: `FAIL`.
- [ ] **Step 3: Implement debug loopback `network_security_config.xml` and `EpochHttpClient` upgrades**
  - Add `putIdempotent`, `deleteIdempotent`, `kDefaultApiBaseUrl = String.fromEnvironment('AZYNC_API_BASE_URL', defaultValue: 'http://127.0.0.1:3000')`, and `Duration? receiveTimeout` override in `epoch_http_client.dart`; add `src/debug/res/xml/network_security_config.xml` + `src/debug/AndroidManifest.xml`; re-run Step 2 (`PASS`).
- [ ] **Step 4: Write failing dual-platform widget tests for `LS-P01`–`P05` and `LS-J01`–`J02` (`apps/mobile/test/s02_02_profile_and_jobs_ui_test.dart`)**
  - Test `LS-P01` completeness checklist & quick navigation; `LS-P02` unsaved `PopScope` discard dialog & explicit Save; `LS-P03` `'unknown'` proficiency & project evidence chip linking; `LS-P04` project date picker; `LS-P05` reassuring Intern/Fresher empty state; `LS-J01` DB-only refresh + filter chips + empty/error states; `LS-J02` `'Chưa rõ'` unknown fields + Save toggle + external URL callback (`0` auto-Applied mutation), across `TargetPlatform.android` (`>= 48dp`) and `TargetPlatform.iOS` (`>= 44pt`) in Light & AMOLED Dark at `320dp x 1.6x`.
- [ ] **Step 5: Run widget test to confirm RED, then implement `app_vi.arb` strings and `LS-P01`–`P05` / `LS-J01`–`J02` screens**
  - Reuse `AzyncLabeledField`, `AzyncAdaptiveAppBar`, `showAzyncAdaptiveBottomSheet`, `showAzyncAdaptiveOptionPicker`, `showAzyncAdaptiveDatePicker`, `AzyncAdaptiveRefresh`, and `AzyncSkeletonPulse` (`0` hardcoded tokens/strings, `elevation: 0`).
- [ ] **Step 6: Verify GREEN on `flutter analyze` and Windows + Linux Docker `flutter test`**
  - Run: `pnpm mobile:analyze; pnpm mobile:test`
  - Expected: `0` analyzer issues, all Flutter tests `PASS` without `--update-goldens`.
- [ ] **Step 7: Write `poc-results/S02-02/{agy-review.md,report.md,pr-summary.md}` (`SELF_REVIEW`) and commit locally**

---

## Task 3 (`S02-03` — Wave `02.2`): Freezed Contract Sync & Profile + DB Jobs Repository/Router Integration

**Files:**
- Modify: `apps/mobile/lib/core/contracts/mobile_contracts.{dart,freezed.dart,g.dart}`, `tests/fixtures/mobile/contracts_fixtures.json`
- Create: `apps/mobile/lib/features/profile/{profile_repository.dart,profile_controller.dart}`, `apps/mobile/lib/features/jobs/{jobs_repository.dart,jobs_controller.dart}`
- Modify: `apps/mobile/lib/core/router/app_router.dart`
- Test: `tests/unit/s00-16-observability-acceptance.spec.ts`, `apps/mobile/test/s02_03_profile_jobs_integration_test.dart`

- [ ] **Step 1: Write failing parity & integration tests (`apps/mobile/test/s02_03_profile_jobs_integration_test.dart` + `contracts_fixtures.json`)**
  - Add `careerProfileSample`, `patchProfileSample`, `jobsListSample`, and `jobDetailSample` to `tests/fixtures/mobile/contracts_fixtures.json` and assert round-trip decoding in both `s00-16-observability-acceptance.spec.ts` and Dart Freezed tests.
  - Assert full `SyntheticDioAdapter` flows: navigating to Tab 5 (`/profile`) loads `GET /profile`, editing Goal/Skills/Projects updates completeness, `409 VERSION_CONFLICT` surfaces the conflict banner, navigating to Tab 2 (`/jobs`) loads `GET /jobs`, pull-to-refresh calls `GET /jobs` only (`0` discovery calls — `LV-02`), and `PUT/DELETE /saved-jobs/:jobId` synchronizes `LS-J01` and `LS-J02`.
- [ ] **Step 2: Run tests to confirm RED, then generate/update Freezed contracts, repositories/controllers, and `GoRouter` routes**
  - Keep existing shell golden defaults (`enableAuthGuard = false` compatibility seam) intact so Sprint 00/01 golden baselines experience `0%` unintended drift.
- [ ] **Step 3: Verify GREEN across TS contract parity and Flutter tests**
  - Run: `pnpm exec vitest run tests/unit/s00-16-observability-acceptance.spec.ts; pnpm mobile:analyze; pnpm mobile:test`
  - Expected: `PASS`.
- [ ] **Step 4: Write `poc-results/S02-03/{agy-review.md,report.md,pr-summary.md}` (`SELF_REVIEW`) and commit locally**

---

## Task 4 (`S02-04` — Wave `02.3`): Integrated E2E (`LV-02`, `LV-05`, `LV-16`), Dual-OS Goldens & Live MuMu `adb reverse` Verification

**Files:**
- Create: `tests/integration/s02-04-e2e-profile-and-jobs-db.spec.ts`
- Create: `apps/mobile/test/s02_04_lv20_profile_jobs_a11y_test.dart`, `apps/mobile/test/goldens/s02_04_profile_jobs_golden_test.dart`
- Modify / Create: `apps/mobile/integration_test/app_test.dart`, `apps/mobile/integration_test/live_api_smoke_test.dart`, `docs/sprints/sprint-02/EXIT_GATE.md`, `poc-results/S02-04/*`

- [ ] **Step 1: Write & run PostgreSQL `18.7` E2E acceptance suite (`tests/integration/s02-04-e2e-profile-and-jobs-db.spec.ts`)**
  - Cover `E2E-02` (register -> verify -> onboarding `E03B`/`E03C` -> `GET /profile` hydration -> CRUD skills/projects/experiences -> delete project unlinks `evidenceIds` & bumps `profile_version` -> `POST /me/delete` purges all `27` RLS tables while `Beta` survives) and `E2E-03` (`LV-02` DB-only `GET /jobs` with `0` outbound calls, `'expired'` status honesty `LV-05`, idempotent `PUT/DELETE /saved-jobs/:jobId`).
- [ ] **Step 2: Write `LV-20` responsive/a11y matrix & capture dual-OS (`_windows.png` + `_linux.png`) goldens for `LS-P01` and `LS-J01`**
  - Capture Linux goldens inside `ghcr.io/gmeligio/flutter-android:3.47.7` and Windows goldens on host, then re-run `flutter test` on **both** Linux Docker and Windows **without** `--update-goldens` (`0%` drift).
- [ ] **Step 3: Execute live MuMu Player 12 (`127.0.0.1:16384`) <-> real host NestJS API (`127.0.0.1:3000`) + PostgreSQL `18.7` E2E smoke**
  - Run `adb -s 127.0.0.1:16384 reverse tcp:3000 tcp:3000`, start synthetic PG `18.7` + built `apps/api/dist/main.js` (`HOST=127.0.0.1`, `PORT=3000`, `AZYNC_DEV_AUTH_MAILBOX=true`, `AZYNC_DEV_SEED_JOBS=true`), run `pnpm mobile:bs:test -- --device 127.0.0.1:16384` and `live_api_smoke_test.dart` (`Sign-Up -> Verify -> Sign-In -> Edit Profile -> Browse & Save DB Job -> Sign Out`), and run `pnpm mobile:bs:smoke -- --device 127.0.0.1:16384` (`0` crashes), saving redacted output to `poc-results/S02-04/logs/mumu-s02-live-api-redacted.txt`.
- [ ] **Step 4: Complete `SELF_REVIEW`, cold-context `INDEPENDENT_REVIEW` (`agent-review.md`), validators (`validate_handoff.py`, `pnpm poc:validate`, `verify_archive.py`), and Phase 8 local git checkpoint**

---

## Plan Self-Review (`writing-plans` 5-Point Check)
1. **Spec coverage:** Covers 100% of Sprint 02 deliverables from [2026-12-28-local-ai-layer-and-jan18-roadmap-design.md](../specs/2026-12-28-local-ai-layer-and-jan18-roadmap-design.md) (`LS-P01`–`P05`, `LS-J01`–`J02` DB read + `SavedJob` toggle, `LV-02`, `LV-05`, `LV-16` `profile_version` seam, `27`-table `FORCE RLS`, and live MuMu `adb reverse` + Android 15 debug loopback `network_security_config.xml`).
2. **Placeholder scan:** Zero `TBD`/`TODO` placeholders; every task specifies exact file paths, tables, endpoints, error codes, and verification commands.
3. **Type & seam consistency:** `JobCardSummary.matchSummary` (`null | { matchTier, summaryVi, isStale }`) and `career_profiles.profile_version` are defined identically in `S02-01` and `S02-03` so Sprint 03 (`S03-01` `match_analyses` + `GET /home`) plugs in without breaking migrations or mobile DTOs.
4. **Parallel disjointness:** Wave `02.1` `S02-01` (`packages/`, `apps/api/`, `tests/`) and `S02-02` (`apps/mobile/` excluding `mobile_contracts.dart`) share `0` files.
5. **Safety & Ponytail discipline:** `0` new external npm or `pubspec` dependencies, `paidProviderCalls: 0`, release TLS/cleartext policy untouched (`cleartextTrafficPermitted` restricted to debug `127.0.0.1`/`localhost` only), and `27/27` private tables protected by `FORCE RLS` + `AccountDeletionService`.
