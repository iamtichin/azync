# Independent Review — `S02-03` (`INDEPENDENT_REVIEW`)

- **Task ID:** `S02-03` — Mobile-Backend Freezed contract sync and Profile (`LS-P01`–`P05`) + DB Jobs (`LS-J01`–`J02`) repository integration
- **Review Classification:** `INDEPENDENT_REVIEW` (cold-context read-only audit + independent command re-execution)
- **Reviewer Platform / Session:** Antigravity `/swarm` cold-context `verifier-11` (`Gemini 4 Carbon (High)`)
- **Discipline:** Ponytail `full` (`correctness -> safety -> holds under real load -> risky-code tests -> speed -> lean`)
- **Branch & Commits Audited:** `feat/sprint-02-profile-jobs-live-wiring` in `D:\azync` — Round 1: `483222877afbb9b642ea8661a1500e23b326ef30` (`git diff dc716ee..4832228`); Round 2: `ac08a3896fcce8ffc13284deb653f840a7adb17a` (`git diff 4832228..ac08a38`); Round 3: `51cd8bc13728d8760574b5ee1aa8dd5725a4127f` (`git diff ac08a38..51cd8bc` / full task diff `dc716ee..51cd8bc`)
- **Round 1 Timestamp:** `2026-12-29T22:46+07:00` (Asia/Saigon)
- **Round 1 Verdict:** **`CHANGES_REQUESTED`** (`3` actionable `HIGH` / `Must fix` findings + `1` `MEDIUM` / `Should fix` finding; `0` forbidden-path, lockfile, or golden-regression violations)
- **Round 2 Timestamp:** `2026-12-30T09:24+07:00` (Asia/Saigon)
- **Round 2 Verdict:** **`CHANGES_REQUESTED`** (`IR-S02-03-01`..`04` marked `PARTIALLY_RESOLVED`; `3` residual edge-case bugs identified in `ac08a38`)
- **Round 3 Timestamp:** `2026-12-30T09:37+07:00` (Asia/Saigon)
- **Round 3 Verdict:** **`PASS`** (`0` unresolved findings; `IR-S02-03-01`, `IR-S02-03-02`, `IR-S02-03-03`, and `IR-S02-03-04` all `RESOLVED` and verified on Windows + Linux Docker at `51cd8bc13728d8760574b5ee1aa8dd5725a4127f`)

---

## Round 1 — Cold-Context Audit & Independent Verification (`2026-12-29T22:46+07:00`)

### 1. Scope, Security & Boundary Invariants Verified
- **Forbidden Path & Dependency Invariants (`PASS`):**
  - `git diff --name-only dc716ee..4832228 -- package.json pnpm-lock.yaml pnpm-workspace.yaml apps/mobile/pubspec.yaml apps/mobile/pubspec.lock packages apps/api apps/mobile/android/app/src/main/AndroidManifest.xml poc-results/S00-01/bluestacks-check.png` returned **`0` files**.
  - Pre-existing untracked `poc-results/S00-01/bluestacks-check.png` and gitignored `Azync_Final_Handoff/` preserved untouched.
- **Router Golden Backward-Compatibility Seam (`PASS`):**
  - `createAppRouter` (`apps/mobile/lib/core/router/app_router.dart:39-47, 173-188, 231-233`) gates live `/jobs` and `/profile` branches via `final liveTabs = useLiveProfileAndJobs ?? enableAuthGuard`, keeping `enableAuthGuard = false` shell/golden tests at `0%` pixel drift across Windows and Linux Docker (`108/108` passing without `--update-goldens`).
- **DB-Only Pull-to-Refresh (`LV-02`), Bodyless `PUT/DELETE /saved-jobs/:jobId`, and `F03` Epoch Purge (`PASS`):**
  - `JobsFeedScreen.onRefresh` invokes `GET /jobs` only (`0` external/discovery/AI requests).
  - `JobsRepository.setSaved` (`apps/mobile/lib/features/jobs/jobs_repository.dart:37-61`) sends bodyless `PUT /saved-jobs/:jobId` and `DELETE /saved-jobs/:jobId`, matching `JobsController.assertEmptyQueryAndBody` (`apps/api/src/jobs/jobs.controller.ts:40-46`), and `JobsController.toggleSave` updates both `feed.items` (`LS-J01`) and `activeDetail` (`LS-J02`) atomically after server confirmation while deduplicating concurrent double-taps via `EpochHttpClient`.
  - `ProfileRepository.delete{Skill,Project,Experience}` (`apps/mobile/lib/features/profile/profile_repository.dart:66-79, 106-119, 146-159`) sends JSON body `{'expectedVersion': expectedVersion}`, matching `ProfileController.mergeDeleteQueryAndBody` (`apps/api/src/profile/profile.controller.ts:38-61`).
  - Both `profileControllerProvider` and `jobsControllerProvider` subscribe to `accountEpochProvider` and purge in-memory state via `resetForEpochChange()` on Sign Out or account switch (`F03`).

### 2. Independently Executed Commands & Observed Results (Round 1)
Executed sequentially under the `15.4 GiB` RAM rule (`0` overlapping Docker vs host Flutter runs, **`0` `--update-goldens`**):
1. `git diff --check dc716ee..4832228 -- ":(exclude)apps/mobile/lib/core/contracts/*.freezed.dart" ":(exclude)apps/mobile/lib/core/contracts/*.g.dart"` -> **EXIT `0`** (`0` whitespace/conflict issues)
2. `pnpm --filter @azync/contracts build` -> **EXIT `0`**
3. `pnpm exec vitest run tests/unit/s00-16-observability-acceptance.spec.ts --fileParallelism=false` -> **EXIT `0`** (`6/6` passed in `4.57s`)
4. `pnpm exec eslint tests/unit/s00-16-observability-acceptance.spec.ts` -> **EXIT `0`** (`0` errors/warnings)
5. Linux Docker (`--rm`, **without** `--update-goldens`):
   `docker run --rm -v "D:/azync:/workspace" -w /workspace/apps/mobile ghcr.io/gmeligio/flutter-android:3.47.7 bash -c "git config --global --add safe.directory /workspace && flutter pub get && flutter test --concurrency=2"` -> **EXIT `0`** (`01:23 +108: All tests passed!`)
6. `docker ps -a` -> **EXIT `0`** (`0` leftover `flutter-android` or Azync test containers)
7. Windows Host (`flutter pub get --offline` restored immediately after Linux Docker, **without** `--update-goldens`):
   - `pnpm mobile:analyze` -> **EXIT `0`** (`No issues found! (ran in 8.5s)`)
   - `cd apps/mobile; flutter test --concurrency=2` -> **EXIT `0`** (`01:13 +108: All tests passed!`)

---

### 3. Actionable Findings (`ponytail-review` Order: Correctness -> Safety -> Scale -> Risky-Code Tests -> Speed -> Lean)

#### `IR-S02-03-01` — `HIGH` (`Must fix`) — `LS-P02` (`saveBasicsAndGoal`) Emits Invalid `'level': 'unknown'` (`400 VALIDATION_FAILED`), Bypasses `F08` Double-Tap Deduplication via `++_mutationSeq`, Cannot Clear Optional Basics/Goal/Education/Link Fields, and Wipes `Experience.technologies` on `PATCH`
- **Owner:** `@s02-02-mobile`
- **Status:** `RESOLVED` (verified in Round 3 at `51cd8bc13728d8760574b5ee1aa8dd5725a4127f`)
- **Files & Lines:**
  - `apps/mobile/lib/features/profile/profile_controller.dart:18, 69-140, 242-275, 422-433`
  - `apps/mobile/lib/core/contracts/mobile_contracts.dart:604-648` (+ regenerated `mobile_contracts.{freezed,g}.dart`)
  - `apps/mobile/lib/features/profile/models/profile_ui_models.dart:179-195, 303-337`
- **Concrete Reproduction / Failure Cases:**
  1. **`400 VALIDATION_FAILED` when `targetLevel == ProfileTargetLevel.unknown` + missing `unknownEnumValue` on `PatchCareerGoalInput`:**
     - Backend `CareerLevelSchema` (`packages/contracts/src/onboarding.ts:21`) only allows `'intern' | 'fresher' | 'junior'`, and `PatchCareerGoalInputSchema.level` (`packages/contracts/src/profile.ts:271`) is `CareerLevelSchema.nullable().optional()` (`null` represents unset/`"Chưa rõ"`, never `'unknown'`).
     - In `ProfileController.saveBasicsAndGoal` (`profile_controller.dart:128, 422-433`), `_toCareerLevel(ProfileTargetLevel.unknown)` returns `CareerLevel.unknown`, which `PatchCareerGoalInput.toJson()` (`mobile_contracts.g.dart:778`) serializes as `{"level": "unknown"}`. Saving `LS-P02` when the user picks `"Chưa rõ"` (or when their hydrated goal had `level: null`) fails on NestJS with HTTP `400 VALIDATION_FAILED` (leaving `PATCH /profile` already committed at `v+1` while `PATCH /profile/goal` rejects!).
     - In addition, `PatchCareerGoalInput` (`mobile_contracts.dart:638-644`) omits `@JsonKey(unknownEnumValue: CareerLevel.unknown)` on `level` and `@JsonKey(unknownEnumValue: ContractWorkMode.unknown)` on `workModes`, so `PatchCareerGoalInput.fromJson` throws `ArgumentError` on unrecognized enum values (`mobile_contracts.g.dart:764, 769`).
  2. **`LS-P02` (`saveBasicsAndGoal`) bypasses `F08` in-flight double-tap deduplication:**
     - `S02-03.md:21` requires double-tap saves on `LS-P02`–`P05` to deduplicate in-flight (`F08`).
     - `profile_controller.dart:118, 131` uses `'profile_basics_${++_mutationSeq}'` and `'profile_goal_${++_mutationSeq}'`. Two concurrent calls to `saveBasicsAndGoal(form)` generate two distinct idempotency keys (`profile_basics_1` vs `profile_basics_2`), bypassing `EpochHttpClient._inFlightMutations` (`epoch_http_client.dart:179`) and firing two concurrent `PATCH /profile` requests with the same `expectedVersion`, causing a self-inflicted `409 VERSION_CONFLICT`.
  3. **Clearing optional fields on `LS-P02` silently fails to clear them on the server:**
     - In `CareerProfileService.patchProfile` and `patchCareerGoal` (`apps/api/src/profile/profile.service.ts:421-435, 490-498`), `!== undefined` retains existing DB columns when a key is omitted, whereas explicit `null` clears the field.
     - Because `PatchProfileBasicsInput` (`mobile_contracts.dart:609-616`) and `PatchCareerGoalInput` (`mobile_contracts.dart:640-641`) annotate `contactEmail`, `phone`, `headline`, `location`, `targetRole`, and `level` with `@JsonKey(includeIfNull: false)`, clearing any of those inputs in `ProfileBasicsGoalScreen` (`_nullableText(...) -> null`) omits the key from JSON instead of sending `null`, leaving the old value in PostgreSQL.
     - Likewise, in `profile_controller.dart:78-103`, clearing `school` (`form.school == null`) or `portfolioUrl` (`form.portfolioUrl == null`) falls back to `: existingEdu` and `: existingLinks` instead of removing the primary item (`existingEdu.skip(1).toList()` / `existingLinks.skip(1).toList()`), preventing users from ever clearing school or portfolio link once set.
  4. **Silent data loss of `ProfileExperienceItem.technologies` on `PATCH /profile/experiences/:id` & level-only goal completeness drift:**
     - `ProfileController.saveExperience` (`profile_controller.dart:256`) hardcodes `'technologies': const <String>[]` on both `POST` and `PATCH`. Because `ProfileExperienceUi` has no technologies editor, updating an existing experience via `PATCH /profile/experiences/:id` wipes `existing.technologies` in PostgreSQL (`profile.service.ts:1038-1039`).
     - `computeProfileCompletenessUi` (`profile_ui_models.dart:315`) checks only `state.goal!.targetRole.trim().isNotEmpty`, whereas backend `computeProfileCompleteness` (`packages/contracts/src/profile.ts:206-210`) marks `careerGoal` complete when `targetRole` is non-empty **or** `level !== null` (`targetLevel != ProfileTargetLevel.unknown`).
- **Smallest Requested Change:**
  1. Add `@JsonKey(unknownEnumValue: CareerLevel.unknown)` and `@JsonKey(unknownEnumValue: ContractWorkMode.unknown)` on `PatchCareerGoalInput` (`mobile_contracts.dart:641, 643`) and re-run `build_runner` (keeping `PatchProfileInput`/`PatchCareerGoalInput` compatible with partial-patch fixtures like `patchProfileSample`).
  2. For `LS-P02` full-form submission in `ProfileController.saveBasicsAndGoal` (via `ProfileRepository` raw/explicit JSON map or explicit-null helper), send explicit `null` for cleared `contactEmail`, `phone`, `headline`, `location`, `targetRole`, and `level` (`form.targetLevel == ProfileTargetLevel.unknown ? null : _toCareerLevel(form.targetLevel).wireValue` — never `'unknown'`), omit `summary` so `current.summary` is preserved, and when `form.school` / `form.portfolioUrl` is empty, send `existingEdu.skip(1).toList()` / `existingLinks.skip(1).toList()`. Guard `form.fullName.trim().isNotEmpty` before issuing `PATCH /profile`. (Optional lean optimization: skip `PATCH /profile` or `PATCH /profile/goal` when that half matches `_lastView`, reducing partial-save conflict surface.)
  3. Coalesce concurrent `saveBasicsAndGoal` calls via an in-flight `Future<bool>? _inFlightBasicsSave` mutex (cleared in `whenComplete` and ignored/reset across epoch changes) + deterministic version-scoped keys (`'profile_basics_v${expectedVersion ?? 0}'`, `'profile_goal_v$goalVersion'`, and `'_v${expectedVersion ?? 0}'` on skill/project/experience mutations) so double-taps deduplicate cleanly (`F08`) while sequential edits across versions never reuse an old `Idempotency-Key`.
  4. Omit `'technologies'` on `updateExperience` (`PATCH`) in `saveExperience` (or retain `technologies` on `ProfileExperienceUi`), and align `computeProfileCompletenessUi` (`profile_ui_models.dart:315`) to accept `state.goal!.targetRole.trim().isNotEmpty || state.goal!.targetLevel != ProfileTargetLevel.unknown`.
- **Impact if Skipped:**
  - Users with `"Chưa rõ"` career level hit `400 VALIDATION_FAILED` on `LS-P02` save (after `PATCH /profile` already mutated `basics`), double-tapping Save on `LS-P02` races against itself into `409 VERSION_CONFLICT`, users cannot clear optional profile fields, and editing an experience destroys its stored `technologies`.

---

#### `IR-S02-03-02` — `HIGH` (`Must fix`) — Broken `CanonicalErrorCode` Localization (`VALIDATIONFAILED` / `RATELIMITED`), Invisible `409 VERSION_CONFLICT` & Error Banners on `LS-P02`–`P05`, and Stale `LS-P02` Form Controllers After Async Load / Reload
- **Owner:** `@s02-02-mobile`
- **Status:** `RESOLVED` (verified in Round 3 at `51cd8bc13728d8760574b5ee1aa8dd5725a4127f`)
- **Files & Lines:**
  - `apps/mobile/lib/features/profile/profile_controller.dart:387-420`
  - `apps/mobile/lib/features/jobs/jobs_controller.dart:163-171`
  - `apps/mobile/lib/core/router/app_router.dart:656-717`
  - `apps/mobile/lib/features/profile/screens/profile_hub_screen.dart:79-87`
  - `apps/mobile/lib/features/profile/screens/profile_basics_goal_screen.dart:25-65`
  - `apps/mobile/lib/features/profile/screens/{profile_skills_screen,profile_projects_screen,profile_experiences_screen}.dart`
- **Concrete Reproduction / Failure Cases:**
  1. **`CanonicalErrorCode.name.toUpperCase()` strips underscores and misses `AzyncLocalizationsVi.errorForCode`:**
     - `ProfileController._localizeError` (`profile_controller.dart:415-417`) and `JobsController._localizeError` (`jobs_controller.dart:166-168`) pass `boundary.errorCode.name.toUpperCase()` to `AzyncLocalizations.vi.errorForCode(...)`.
     - Dart's `CanonicalErrorCode` enum identifiers are camelCase (`validationFailed`, `versionConflict`, `rateLimited`), so `.name.toUpperCase()` yields `'VALIDATIONFAILED'`, `'VERSIONCONFLICT'`, and `'RATELIMITED'` instead of `'VALIDATION_FAILED'`, `'VERSION_CONFLICT'`, and `'RATE_LIMITED'` (`azync_localizations.dart:430-447`), falling through to `errorUnknown`! Non-network exceptions also default to `errorNetworkOffline` instead of checking `DioException` timeout/connection types vs `errorUnknown`.
  2. **`409 VERSION_CONFLICT` and `400`/network mutation errors are invisible on `LS-P02`–`P05`, and `profile_conflict_banner` on `LS-P01` has no Reload button:**
     - `S02-03.md:15` requires *"handling `VERSION_CONFLICT` (`409`) with a clean reload/retry banner"*.
     - All `expectedVersion` mutations happen on `LS-P02` (`/profile/basics`), `LS-P03` (`/profile/skills`), `LS-P04` (`/profile/projects`), and `LS-P05` (`/profile/experiences`), yet none of those 4 screens render `state.conflictMessage` or `state.errorMessage`. When `PATCH /profile` or `POST /profile/projects` fails with `409 VERSION_CONFLICT` or `400 VALIDATION_FAILED` (e.g., invalid URL scheme), `LS-P02`–`P05` show **zero error/conflict UI**, and pressing Back on `LS-P02` traps the user behind `PopScope` discard confirmation! Even on `LS-P01` (`profile_hub_screen.dart:79-86`), `profile_conflict_banner` omits `actionLabel` and `onAction: onRefresh`.
  3. **`ProfileBasicsGoalScreen` (`LS-P02`) never syncs `TextEditingController`s when `initialState` finishes loading or reloads after `409`:**
     - `ProfileBasicsGoalScreen` (`profile_basics_goal_screen.dart:45-64`) reads `widget.initialState` only once in `initState()` with no `didUpdateWidget`. Opening `/profile/basics` directly before `GET /profile` resolves (or tapping Reload after a `409 VERSION_CONFLICT` while on `/profile/basics`) updates `profileControllerProvider`, but `ProfileBasicsGoalScreen` keeps stale/blank field values.
- **Smallest Requested Change:**
  1. Add a shared `wireCode` extension on `CanonicalErrorCode` (or `EpochHttpClient.localizeError(Object err)` helper matching `AuthController._mapAuthError` in `auth_controller.dart:311-355`) mapping `validationFailed -> 'VALIDATION_FAILED'`, `versionConflict -> 'VERSION_CONFLICT'`, `rateLimited -> 'RATE_LIMITED'`, `unauthenticated -> 'UNAUTHENTICATED'`, `forbidden -> 'FORBIDDEN'`, and returning `errorNetworkOffline` only for connection/timeout `DioExceptionType`s (otherwise `errorUnknown`).
  2. Wire `conflictMessage`, `errorMessage`, and `onReload: notifier.loadProfile` into `ProfileBasicsGoalScreen`, `ProfileSkillsScreen`, `ProfileProjectsScreen`, and `ProfileExperiencesScreen` from `app_router.dart` (and add `actionLabel: AzyncLocalizationsVi.profileErrorRetry, onAction: onRefresh` to `profile_conflict_banner` on `ProfileHubScreen`) so a `409` or mutation error displays a visible warning/error banner with a working `>= minTarget` Reload/Retry CTA right on `LS-P02`–`P05`.
  3. Trigger `loadProfile()` if `state.version == 0 && !state.isLoading` when mounting `_LiveProfile{Basics,Skills,Projects,Experiences}Screen`, and add `didUpdateWidget` in `ProfileBasicsGoalScreen` to sync controllers/pickers (and reset `_isDirty = false`) when `widget.initialState.version != oldWidget.initialState.version` while `!_isDirty` or after an explicit conflict reload.
- **Impact if Skipped:**
  - Any `409 VERSION_CONFLICT` or server `400 VALIDATION_FAILED` on `LS-P02`–`P05` fails silently with no banner or reload path, and `400`/`429` canonical error codes misrender as `"Đã xảy ra lỗi ngoài dự kiến"`.

---

#### `IR-S02-03-03` — `HIGH` (`Must fix`) — `_LiveJobDetailScreen` (`LS-J02`) Hangs Forever on Non-Adaptive Spinner Without Back AppBar on `404`/Error or `:jobId` Change, `JobsController` Never Forwards Filters to `GET /jobs`, and Mounted Shell Tabs Stay Blank After In-Session Account Switch
- **Owner:** `@s02-02-mobile`
- **Status:** `RESOLVED` (verified in Round 3 at `51cd8bc13728d8760574b5ee1aa8dd5725a4127f`)
- **Files & Lines:**
  - `apps/mobile/lib/core/router/app_router.dart:544-654`
  - `apps/mobile/lib/features/jobs/jobs_controller.dart:11-102`
  - `apps/mobile/lib/features/jobs/models/jobs_ui_models.dart:180-205`
- **Concrete Reproduction / Failure Cases:**
  1. **Infinite unrecoverable spinner without Back AppBar on `/jobs/detail/:jobId` failure or `:jobId` parameter change:**
     - `JobsController.loadJobDetail` (`jobs_controller.dart:89-101`) swallows exceptions (`catch (_) { state = state.copyWith(isDetailLoading: false); }`) with no `detailErrorMessage`.
     - `_LiveJobDetailScreen` (`app_router.dart:605-609`) checks `if (detail == null || detail.id != widget.jobId)` and always returns `const Scaffold(body: Center(child: CircularProgressIndicator()))`, ignoring `isDetailLoading`. On a `404 NOT_FOUND` deep link or offline error, the screen spins forever with a raw Material `CircularProgressIndicator`, **no `AzyncAdaptiveAppBar` back button**, and **no retry button** (hanging `pumpAndSettle()`).
     - `_LiveJobDetailScreenState` (`app_router.dart:589-598`) also omits `didUpdateWidget`: navigating from `/jobs/detail/job_1` to `/jobs/detail/job_2` leaves `detail.id == 'job_1' != 'job_2'` without calling `loadJobDetail('job_2')`, trapping the UI on the infinite spinner.
  2. **`JobsController` never passes query filters (`q`, `location`, `workMode`, `savedOnly`) to `JobsRepository.fetchJobs`:**
     - `JobsRepository.fetchJobs` (`jobs_repository.dart:10-28`) builds `?q=...&location=...&workMode=...&savedOnly=true` for backend `JobsListQuerySchema`, where `JobsReadService.listJobs` (`apps/api/src/jobs/jobs-read.service.ts:112, 121-139`) caps responses at `limit = 20`, searches `job_postings.description`, and filters `saved_jobs` across PostgreSQL.
     - However, `JobsController.loadJobs` (`jobs_controller.dart:69`) calls `repository.fetchJobs()` with **zero arguments**, leaving `fetchJobs` query params completely unused. Saved jobs outside the latest 20 postings or search terms matching `job_postings.description` are never retrieved from PostgreSQL.
  3. **Mounted `StatefulShellRoute.indexedStack` tabs do not reload after in-session `AccountEpoch` switch:**
     - `_LiveJobsBranchScreen` (`app_router.dart:555-563`) and `_LiveProfileBranchScreen` (`app_router.dart:629-638`) only trigger `loadJobs()` / `loadProfile()` in `initState()`. When `accountEpochProvider.switchAccount(...)` runs while the shell is mounted, `resetForEpochChange()` purges state (`F03`), leaving already-mounted tabs blank until manual pull-to-refresh.
- **Smallest Requested Change:**
  1. Add `String? detailErrorMessage` to `JobsFeatureState`, populate it via `_localizeError(err)` on `loadJobDetail` failure, implement `didUpdateWidget` in `_LiveJobDetailScreenState` (`if (oldWidget.jobId != widget.jobId)` -> reload), and render a `Scaffold` with `AzyncAdaptiveAppBar` + `AzyncSkeletonPulse`/`AzyncAdaptiveSpinner` while `isDetailLoading` and an error card + `>= minTarget` Retry button when `detailErrorMessage != null` or `!isDetailLoading && (detail == null || detail.id != widget.jobId)`.
  2. Pass active `state.feed.filter` (`query`, `location`, `workMode`, `savedOnly`) into `repository.fetchJobs(...)` in `JobsController.loadJobs` (fencing out-of-order responses with a monotonic `int _loadSeq` counter, and caching known `availableLocations` from unfiltered results so the location picker preserves choices while filtered), and trigger `loadJobs()` from `updateFilter` when filter values change.
  3. Listen to `accountEpochProvider` in `_LiveJobsBranchScreenState` and `_LiveProfileBranchScreenState` so transitioning to a new authenticated `(epoch, accountId)` while mounted automatically triggers `loadJobs()` / `loadProfile()`.
- **Impact if Skipped:**
  - Any `404` or transient error on `/jobs/detail/:jobId` (or second job deep link) permanently deadlocks `LS-J02` on an AppBar-less spinner, server-side `GET /jobs` search/saved filters are dead code beyond 20 items, and account switches leave mounted tabs blank.

---

#### `IR-S02-03-04` — `MEDIUM` (`Should fix`) — Add `P10.4` Freezed `toJson()` Round-Trip Parity & Negative Regression Tests for `LS-P02`–`P05` and `LS-J01`–`J02` Integration Paths
- **Owner:** `@s02-02-mobile`
- **Status:** `RESOLVED` (verified in Round 3 at `51cd8bc13728d8760574b5ee1aa8dd5725a4127f`)
- **Files & Lines:**
  - `apps/mobile/test/s02_03_profile_jobs_integration_test.dart:194-388`
  - `tests/unit/s00-16-observability-acceptance.spec.ts:251-270`
- **Concrete Reproduction / Failure Cases:**
  - `s02_03_profile_jobs_integration_test.dart:194-225` tests `.fromJson(...)` only and omits `.toJson()` round-trip parity across `CareerProfileView`, `PatchProfileInput`, `PatchCareerGoalInput`, `JobsListResponse`, `JobDetailView`, and `SavedJobMutationResponse`, which allowed `PatchCareerGoalInput(level: CareerLevel.unknown).toJson()` emitting invalid `'level': 'unknown'` to pass untested.
  - Integration tests do not exercise: (a) concurrent double-tap on `saveBasicsAndGoal` (`LS-P02` `F08`), (b) clearing optional fields & saving `ProfileTargetLevel.unknown` (`level: null`), (c) `_localizeError` returning `errorValidationFailed` / `errorRateLimited` and visible conflict/reload banner UX on `LS-P02`, or (d) `GET /jobs` filter query forwarding + `/jobs/detail/:jobId` `404` error/retry state.
- **Smallest Requested Change:**
  - Extend `apps/mobile/test/s02_03_profile_jobs_integration_test.dart` to verify `fromJson` -> `toJson` -> `fromJson` round-trip parity on all Sprint 02 Freezed DTOs and cover regression cases (a)–(d) above.
- **Impact if Skipped:**
  - Serialization regressions (`toJson` wire drift vs Zod `.strict()`) and error/conflict UI regressions on `LS-P02`–`P05` / `LS-J02` will remain unguarded ahead of `S02-04` live MuMu E2E.

---

### 4. Not Checked / Explicit Boundaries & Carry-Forward Notes
- Live MuMu Player 12 (`127.0.0.1:16384`) <-> real host NestJS API (`127.0.0.1:3000` over `adb reverse`) E2E and dual-OS `LS-P01`/`LS-J01` golden PNG baselines are scoped to `S02-04` *(environment note observed during `docker ps -a`: an unrelated user container `media-review-hub-web-1` currently binds host port `3000`, which `S02-04` should account for via `--dart-define=AZYNC_API_BASE_URL` / free loopback port or owner guidance without killing unrelated user containers)*.

---

## Round 2 — Remediation Re-Audit & Independent Verification (`2026-12-30T09:24+07:00`)

### 1. Scope & Remediation Audit (`ac08a3896fcce8ffc13284deb653f840a7adb17a` atop `4832228`)
- **Forbidden Path & Lockfile Invariants Re-Verified (`PASS`):**
  - `git diff --name-only dc716ee..ac08a38 -- package.json pnpm-lock.yaml pnpm-workspace.yaml apps/mobile/pubspec.yaml apps/mobile/pubspec.lock packages apps/api apps/mobile/android/app/src/main/AndroidManifest.xml poc-results/S00-01/bluestacks-check.png` returned **`0` files**.
  - `git diff --check dc716ee..ac08a38 -- ":(exclude)apps/mobile/lib/core/contracts/*.freezed.dart" ":(exclude)apps/mobile/lib/core/contracts/*.g.dart"` -> **EXIT `0`**.

### 2. Independently Executed Commands & Observed Results (Round 2)
1. `pnpm --filter @azync/contracts build` -> **EXIT `0`**
2. `pnpm exec vitest run tests/unit/s00-16-observability-acceptance.spec.ts --fileParallelism=false` -> **EXIT `0`** (`6/6` passed in `3.74s`)
3. `pnpm exec eslint tests/unit/s00-16-observability-acceptance.spec.ts` -> **EXIT `0`** (`0` errors)
4. Windows `pnpm mobile:analyze` -> **EXIT `0`** (`No issues found! (ran in 8.2s)`)
5. Windows `cd apps/mobile; flutter test --concurrency=2` (**without** `--update-goldens`) -> **EXIT `0`** (`01:14 +109: All tests passed!`)
6. Linux Docker `flutter test --concurrency=2`: `NOT_RUN` on intermediate `CHANGES_REQUESTED` Round 2 commit `ac08a38` to conserve cycle time; mandatory full Linux Docker + Windows dual-OS run will be executed on Round 3 before `PASS`.

### 3. Residual Defects Requiring Round 3 Fix (`IR-S02-03-01`..`04` -> `PARTIALLY_RESOLVED`)

1. **`IR-S02-03-01` Residual (`HIGH` / `Must fix` — Stuck `state.isSaving = true` Locking Out `LS-P03`–`P05` When `basicsUnchanged && goalUnchanged`, Plus Non-Clearable `graduationYear`):**
   - **File & Lines:** `apps/mobile/lib/features/profile/profile_controller.dart:89, 110-114, 154-205`
   - **Concrete Reproduction:**
     - `_executeSaveBasicsAndGoal` sets `state = _copySaving(true)` on `line 89` **before** checking `basicsUnchanged` (`line 154`) and `goalUnchanged` (`line 183`). When a user edits and reverts a field on `LS-P02` (so both `basicsUnchanged` and `goalUnchanged` are `true`) and taps Save, neither `if (!basicsUnchanged)` nor `if (!goalUnchanged)` executes `_applyView`, and `line 205` returns `true` while leaving **`state.isSaving == true` permanently**, disabling every Add/Edit/Delete button across `LS-P03`, `LS-P04`, and `LS-P05` for the rest of the session! (Early `isStale || data == null` returns on `lines 178, 202, 254, 271, 309, 326, 361, 378` should also clear `isSaving` when still in the same epoch.)
     - On `lines 110-114`, clearing `graduationYear` (`form.graduationYear == null`) while keeping `school` non-empty falls back to `existingEdu.first.endDate` instead of `null`, preventing users from clearing `graduationYear`.
   - **Smallest Fix:** Check `if (basicsUnchanged && goalUnchanged) return true;` **before** `state = _copySaving(true);` (and ensure `state = _copySaving(false)` if returning early when only one half ran or when `data == null` in the same epoch), and change `lines 110-114` to `endDate: form.graduationYear != null ? '${form.graduationYear}-06-30' : null`.

2. **`IR-S02-03-02` Residual (`HIGH` / `Must fix` — `LS-P02` `409 VERSION_CONFLICT` Reload CTA Fails to Resync Dirty Controllers When Server `profileVersion` Advanced):**
   - **File & Lines:** `apps/mobile/lib/features/profile/screens/profile_basics_goal_screen.dart:74-96, 245, 257` & `apps/mobile/lib/features/profile/profile_controller.dart:26-49`
   - **Concrete Reproduction:**
     - `ProfileBasicsGoalScreen.didUpdateWidget` (`lines 74-96`) checks `if (versionChanged && (!_isDirty || reloadClearedConflict))`.
     - After a `409 VERSION_CONFLICT` (`version == 3`, `_isDirty == true`, `conflictMessage != null`), tapping `profile_retry_btn` calls `loadProfile()`, which emits **two** states across two frames:
       1) **Frame 1 (`isLoading: true`, `conflictMessage: null`, `version: 3`):** `reloadClearedConflict` is `true`, **but `versionChanged` is `false` (`3 == 3`)**, so sync is skipped.
       2) **Frame 2 (`isLoading: false`, `conflictMessage: null`, `version: 4`, `fullName: 'Server V4'`):** `versionChanged` is `true` (`4 != 3`), **but `oldWidget.conflictMessage` is already `null` from Frame 1** (`reloadClearedConflict == false`) and `_isDirty` is still `true`, so controller sync **never runs**! `_fullNameController.text` stays `'Conflict Name'` and `_isDirty` stays `true`! (`s02_03_profile_jobs_integration_test.dart:585-598` missed this because the fake `409` left server `profileVersion` at `3` and only asserted banner disappearance, not field text reset.)
   - **Smallest Fix:** In `_ProfileBasicsGoalScreenState`, add `bool _pendingReloadSync = false;` and wrap `widget.onReload` in `_handleReload()` (`_pendingReloadSync = true; await widget.onReload!();`), passing `_handleReload` to `ProfileStatusBanner.onAction` (`lines 245, 257`). In `didUpdateWidget`: once `!widget.initialState.isLoading`, if `widget.conflictMessage == null && widget.errorMessage == null && (_pendingReloadSync || (!_isDirty && widget.initialState.version != oldWidget.initialState.version))`, set `_pendingReloadSync = false;` and sync all controllers/pickers + `_isDirty = false` (and clear `_pendingReloadSync = false` without wiping edits if `!widget.initialState.isLoading && (widget.errorMessage != null || widget.conflictMessage != null)`).

3. **`IR-S02-03-03` Residual (`HIGH` / `Must fix` — 1-Frame Red Error Flash on `LS-J02` Mount/`:jobId` Change + Client `filteredItems` Discarding Server `description`-Matched `GET /jobs?q=...` Results):**
   - **Files & Lines:** `apps/mobile/lib/core/router/app_router.dart:612-671`, `apps/mobile/lib/features/jobs/jobs_controller.dart:53-143`, `apps/mobile/lib/features/jobs/models/jobs_ui_models.dart:181-226`
   - **Concrete Reproduction:**
     1) `_LiveJobDetailScreenState` defers `loadJobDetail(widget.jobId)` to `addPostFrameCallback`. On Frame 1 (`isDetailLoading == false`, `detailErrorMessage == null`, `detail == null || detail.id != widget.jobId`), `build()` (`lines 643-671`) renders `job_detail_error_scaffold` (`errorUnknown` in red) for 1 frame before Frame 2 shows `job_detail_loading_scaffold`. `JobsController.loadJobDetail` (`lines 123-143`) also lacks a monotonic `_detailSeq` fence against out-of-order detail responses when `:jobId` changes rapidly.
     2) Backend `GET /jobs?q=Riverpod` (`apps/api/src/jobs/jobs-read.service.ts:124-133`) matches `job_postings.description` (e.g. `"Riverpod"` in `jobDetailSample.description`) and substring `ILIKE` on `location`. After `JobsController.loadJobs` stores the server-matched cards in `state.feed.items`, `JobsFeedScreen` (`jobs_feed_screen.dart:92`) renders `state.filteredItems` (`jobs_ui_models.dart:207-225`), which re-filters `items` client-side against only `title + company + location` (and exact `location == loc`), **discarding valid server-returned cards** and rendering `"Không tìm thấy kết quả"`!
   - **Smallest Fix:**
     1) Track `bool _pendingDetailKickoff = true` in `_LiveJobDetailScreenState` (set `true` in `initState` and in `didUpdateWidget` when `oldWidget.jobId != widget.jobId` via `setState` / direct assignment inside `didUpdateWidget`, and cleared to `false` inside the `addPostFrameCallback` right after calling `loadJobDetail`), rendering `job_detail_loading_scaffold` whenever `_pendingDetailKickoff || jobsState.isDetailLoading`; plus fence `JobsController.loadJobDetail` with `int _detailSeq = 0` (incremented on `resetForEpochChange`).
     2) Add `final bool isServerFiltered;` (`default = false` so `S02-02` pure-UI widget tests remain `100%` unchanged) to `JobsFeedUiState` (`jobs_ui_models.dart`), set `isServerFiltered: true` on `JobsFeedUiState` inside `JobsController.loadJobs` & `toggleSave` (`isServerFiltered: state.feed.isServerFiltered`), and when `isServerFiltered` is `true`, make `JobsFeedUiState.filteredItems` return `filter.savedOnly ? items.where((item) => item.isSaved).toList() : items`. Also return `Future<void>` from `JobsController.updateFilter` (`return changed ? loadJobs() : Future<void>.value();`).

4. **`IR-S02-03-04` Residual (`MEDIUM` / `Should fix` — Pin the 3 Residual Fixes in `s02_03_profile_jobs_integration_test.dart`):**
   - Replace `Future<void>.delayed(const Duration(milliseconds: 20))` (`line 502`) by awaiting `jobsNotifier.updateFilter(...)`, assert that `GET /jobs?q=Riverpod` (a `description`-only term absent from `title`/`company`/`location`) remains visible in `container.read(jobsControllerProvider).feed.filteredItems`, assert `saveBasicsAndGoal` with unchanged fields leaves `state.isSaving == false`, and in the `LS-P02` `409` widget test (`lines 585-598`), increment `api.profile['profileVersion'] = 4` + `api.profile['basics']['fullName'] = 'Nguyễn Văn A (Server V4)'` on conflict and assert tapping `profile_retry_btn` updates `profile_full_name_field` to `'Nguyễn Văn A (Server V4)'`.

---

## Round 3 — Final Re-Audit & Independent Dual-OS Verification (`2026-12-30T09:37+07:00`)

### 1. Scope & Residual Resolution Audit (`51cd8bc13728d8760574b5ee1aa8dd5725a4127f` atop `ac08a38`, full task diff `dc716ee..51cd8bc`)
- **Forbidden Path & Lockfile Invariants Re-Verified (`PASS`):**
  - `git diff --name-only dc716ee..51cd8bc -- package.json pnpm-lock.yaml pnpm-workspace.yaml apps/mobile/pubspec.yaml apps/mobile/pubspec.lock packages apps/api apps/mobile/android/app/src/main/AndroidManifest.xml poc-results/S00-01/bluestacks-check.png` returned **`0` files**.
  - `git diff --check dc716ee..51cd8bc -- ":(exclude)apps/mobile/lib/core/contracts/*.freezed.dart" ":(exclude)apps/mobile/lib/core/contracts/*.g.dart"` -> **EXIT `0`**.
- **`IR-S02-03-01` Resolution Verified (`RESOLVED`):**
  - `apps/mobile/lib/features/profile/profile_controller.dart:109-111, 175-214`: `if (basicsUnchanged && goalUnchanged) return true;` runs before `state = _copySaving(true);`, non-stale early returns clear `state = _copySaving(false)`, and `endDate` maps `form.graduationYear != null ? '${form.graduationYear}-06-30' : null` so clearing `graduationYear` clears `endDate`.
- **`IR-S02-03-02` Resolution Verified (`RESOLVED`):**
  - `apps/mobile/lib/features/profile/screens/profile_basics_goal_screen.dart:50, 74-107, 256, 268`: `_handleReload` sets `_pendingReloadSync = true` before awaiting `widget.onReload!()`, and `didUpdateWidget` syncs all controllers/pickers and clears `_isDirty = false` + `_pendingReloadSync = false` as soon as `!widget.initialState.isLoading && widget.conflictMessage == null && widget.errorMessage == null`.
- **`IR-S02-03-03` Resolution Verified (`RESOLVED`):**
  - `apps/mobile/lib/core/router/app_router.dart:613-649` & `apps/mobile/lib/features/jobs/jobs_controller.dart:47-52, 130-153`: `_pendingDetailKickoff` prevents Frame 1 from flashing `job_detail_error_scaffold` on mount or `:jobId` change (rendering `job_detail_loading_scaffold` immediately), and `int _detailSeq` fences out-of-order `loadJobDetail` responses.
  - `apps/mobile/lib/features/jobs/models/jobs_ui_models.dart:186, 209-214` & `jobs_controller.dart:55-76, 86, 113, 123, 202, 213`: `isServerFiltered` (default `false` for `S02-02` pure-UI tests; `true` on `JobsController` server loads) preserves backend `description` and substring-`location` query results while honoring local `savedOnly` unsave, and `updateFilter` returns `Future<void>`.
- **`IR-S02-03-04` Resolution Verified (`RESOLVED`):**
  - `apps/mobile/test/s02_03_profile_jobs_integration_test.dart:248-279, 345-450, 502-527, 594-625` pins Freezed `fromJson -> toJson -> fromJson` round-trip parity, double-tap `saveBasicsAndGoal` `F08` coalescing, explicit `null` optional field clearing + `level: null` for `ProfileTargetLevel.unknown`, no-op save `isSaving == false`, `CanonicalErrorCode` localization, `LS-P02` `409` reload controller reset, `GET /jobs?q=Riverpod` `description`-only match retention (`await jobsNotifier.updateFilter(...)`), and `LS-J02` Frame 1 loading scaffold -> `404` error/retry scaffold.

### 2. Independently Executed Commands & Observed Results (Round 3)
Executed sequentially under the `15.4 GiB` RAM rule (`0` overlapping Docker vs host runs, **`0` `--update-goldens`**):
1. `git diff --check dc716ee..51cd8bc -- ":(exclude)apps/mobile/lib/core/contracts/*.freezed.dart" ":(exclude)apps/mobile/lib/core/contracts/*.g.dart"` -> **EXIT `0`**
2. `pnpm --filter @azync/contracts build` -> **EXIT `0`**
3. `pnpm exec vitest run tests/unit/s00-16-observability-acceptance.spec.ts --fileParallelism=false` -> **EXIT `0`** (`6/6` passed in `3.44s`)
4. `pnpm exec eslint tests/unit/s00-16-observability-acceptance.spec.ts` -> **EXIT `0`** (`0` errors)
5. Linux Docker (`--rm`, **without** `--update-goldens`):
   `docker run --rm -v "D:/azync:/workspace" -w /workspace/apps/mobile ghcr.io/gmeligio/flutter-android:3.47.7 bash -c "git config --global --add safe.directory /workspace && flutter pub get && flutter test --concurrency=2"` -> **EXIT `0`** (`109/109` passed)
6. `docker ps -a` -> **EXIT `0`** (`0` leftover `flutter-android` or Azync test containers)
7. Windows Host (`flutter pub get --offline` restored immediately after Linux Docker, **without** `--update-goldens`):
   - `pnpm mobile:analyze` -> **EXIT `0`** (`No issues found!`)
   - `cd apps/mobile; flutter test --concurrency=2` -> **EXIT `0`** (`01:13 +109: All tests passed!`)

### 3. Round 3 Final Verdict
- **`PASS`** (`0` unresolved blocking or non-blocking findings; ready for Wave `02.3` `S02-04` integrated E2E, dual-OS `LS-P01`/`LS-J01` goldens, and live MuMu Player 12 <-> host NestJS API verification).
