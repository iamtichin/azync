# S02-03 Self-Review (`SELF_REVIEW` — `Ponytail full`)

- **Task ID:** `S02-03`
- **Branch:** `feat/sprint-02-profile-jobs-live-wiring`
- **Reviewer Role:** Self-review by implementer (`s02-02-mobile`; NOT independent review — independent review belongs to `@verifier` in `poc-results/S02-03/agent-review.md`).

## `ponytail-review` Priority Audit

1. **Correctness:**
   - Added Sprint 02 Profile & Jobs Freezed DTOs (`ContractWorkMode`, `ContractSkillProficiency`, `ContractProfileCompletenessKey`, `ContractJobStatus`, `ContractJobMatchTier`, `ProfileEducationItem`, `ProfileLinkItem`, `ProfileBasics`, `CareerGoal`, `ProfileSkillItem`, `ProfileProjectItem`, `ProfileExperienceItem`, `ProfileCompleteness`, `CareerProfileView`, `PatchProfileBasicsInput`, `PatchProfileInput`, `PatchCareerGoalInput`, `JobMatchBadgeSummary`, `JobProvenance`, `JobCardSummary`, `JobDetailView`, `JobsListResponse`, `SavedJobMutationResponse`) in `apps/mobile/lib/core/contracts/mobile_contracts.dart` and regenerated `.freezed.dart` / `.g.dart` with `dart run build_runner build`.
   - Added `careerProfileSample`, `patchProfileSample`, `jobsListSample`, and `jobDetailSample` to `tests/fixtures/mobile/contracts_fixtures.json` and extended `tests/unit/s00-16-observability-acceptance.spec.ts` (`P10.4`) so Zod schemas, Dart enums, and Dart Freezed `fromJson` validate the exact same fixtures.
   - Implemented `ProfileRepository` & `ProfileController` (`GET /profile`, `PATCH /profile`, `PATCH /profile/goal`, `POST/PATCH/DELETE /profile/{skills,projects,experiences}`) and `JobsRepository` & `JobsController` (`GET /jobs`, `GET /jobs/:id`, `PUT/DELETE /saved-jobs/:jobId`) over `EpochHttpClient`.
   - Wired `/jobs`, `/jobs/detail/:jobId`, `/profile`, `/profile/basics`, `/profile/skills`, `/profile/projects`, `/profile/experiences` into `app_router.dart` (`StatefulShellRoute.indexedStack`), gated by `useLiveProfileAndJobs ?? enableAuthGuard` so existing shell/golden tests (`enableAuthGuard = false`) experience `0%` drift.
2. **Safety:**
   - `409 VERSION_CONFLICT` surfaces `AzyncLocalizationsVi.profileConflictBanner` cleanly; `AccountEpoch` changes / Sign Out purge all in-memory Profile & Jobs state (`F03`); concurrent double-tap mutations deduplicate via `EpochHttpClient` (`F08`).
   - Pull-to-refresh on `LS-J01` invokes `GET /jobs` only (`0` external/AI calls — `LV-02`).
   - `0` new dependencies (`package.json`, `pnpm-lock.yaml`, `pubspec.yaml`, `pubspec.lock` untouched); `0` edits to `packages/*`, `apps/api/*`, or `poc-results/S00-01/bluestacks-check.png`.
3. **Scale & Responsiveness:**
   - Atomic bookmark state syncs `JobsFeedUiState` and `activeDetail` (`LS-J01` + `LS-J02`).
4. **Risky-Code Tests:**
   - `tests/unit/s00-16-observability-acceptance.spec.ts` (`6/6`), `s02_03_profile_jobs_integration_test.dart` (`4/4`), Windows `flutter test --concurrency=2` (`108/108`), and Linux Docker `flutter test --concurrency=2` (`108/108`, `0` golden changes/failures).
5. **Speed & Lean:**
   - Reused `EpochHttpClient`, `AzyncLocalizationsVi`, `ProfileHubScreen`..`JobDetailScreen` from `S02-02`, and existing `StatefulShellRoute.indexedStack` structure.

## Unchecked / Skipped & Risks

- Live mobile-to-NestJS (`127.0.0.1:3000` over `adb reverse`) on MuMu Player 12 is scoped to `S02-04`.
- `ProfileController.saveBasicsAndGoal` issues sequential `PATCH /profile` then `PATCH /profile/goal` using the updated `profileVersion`; if `PATCH /profile/goal` fails with `409`, basics were already persisted at the intermediate version (user reloads via conflict banner).

## Round 2 Remediation (`IR-S02-03-01`..`04`, `2026-12-30`)

- **`IR-S02-03-01` (`RESOLVED`):** Added `@JsonKey(unknownEnumValue: ...)` on `PatchCareerGoalInput` and regenerated Freezed/JSON code; updated `saveBasicsAndGoal` to send explicit `null` for cleared optional fields (`contactEmail`, `phone`, `headline`, `location`, `targetRole`, `level: null` for `ProfileTargetLevel.unknown`), omit `summary`, clear primary `education`/`links` when emptied, skip unchanged halves, coalesce concurrent calls via `_inFlightBasicsSave` + version-scoped deterministic `Idempotency-Key`s (`_v<N>`), omit `technologies` on `PATCH /profile/experiences/:id`, and align `computeProfileCompletenessUi` with backend `computeProfileCompleteness`.
- **`IR-S02-03-02` (`RESOLVED`):** Added `CanonicalErrorCodeWireX.wireCode` + `EpochHttpClient.localizeError`; wired `conflictMessage`, `errorMessage`, and `onReload` onto `LS-P01`..`P05`; added `didUpdateWidget` controller/picker sync on `ProfileBasicsGoalScreen` and `loadProfile()` on direct sub-route mount.
- **`IR-S02-03-03` (`RESOLVED`):** Added `detailErrorMessage`, `didUpdateWidget` on `:jobId` change, `AzyncAdaptiveAppBar` + `AzyncSkeletonPulse`/Error Retry UI on `_LiveJobDetailScreen`, `GET /jobs` query param forwarding (`q`, `location`, `workMode`, `savedOnly`) with `_loadSeq` fencing + `cachedLocations`, and `accountEpochProvider` listeners on mounted `/jobs` and `/profile` tabs.
- **`IR-S02-03-04` (`RESOLVED`):** Added Freezed `fromJson -> toJson -> fromJson` round-trip parity assertions and regression tests for (a)–(d) in `s02_03_profile_jobs_integration_test.dart` (`109/109` Windows + Linux Docker).

## Round 3 Residual Fixes (`2026-12-30`)

- **`IR-S02-03-01` Residual (`RESOLVED`):** Checked `if (basicsUnchanged && goalUnchanged) return true;` before `_copySaving(true)` in `profile_controller.dart`, cleared `isSaving` on non-stale early returns, and set `endDate: form.graduationYear != null ? '${form.graduationYear}-06-30' : null` so clearing `graduationYear` clears `endDate`.
- **`IR-S02-03-02` Residual (`RESOLVED`):** Added `_pendingReloadSync` + `_handleReload` wrapper on `ProfileBasicsGoalScreen` so `didUpdateWidget` resets dirty controllers/pickers to server values once `loadProfile()` finishes without conflict/error.
- **`IR-S02-03-03` Residual (`RESOLVED`):** Added `_pendingDetailKickoff` + `_detailSeq` out-of-order guard on `_LiveJobDetailScreenState`/`JobsController.loadJobDetail` so Frame 1 renders `job_detail_loading_scaffold` without flashing `job_detail_error_scaffold`, added `isServerFiltered` on `JobsFeedUiState` (preserving backend `description` matches while honoring local `savedOnly`), and returned `Future<void>` from `updateFilter`.
- **`IR-S02-03-04` Residual (`RESOLVED`):** Pinned all 3 residual fixes in `s02_03_profile_jobs_integration_test.dart` (`109/109` Windows + Linux Docker, `0` golden drift).
