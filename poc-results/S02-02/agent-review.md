# Independent Review — `S02-02` (`INDEPENDENT_REVIEW`)

- **Task ID:** `S02-02` — Mobile live loopback networking config and adaptive Career Profile (`LS-P01`–`P05`) & Jobs Read (`LS-J01`–`J02`) UI shells
- **Review Classification:** `INDEPENDENT_REVIEW` (cold-context read-only audit + independent command re-execution)
- **Reviewer Platform / Session:** Antigravity `/swarm` cold-context `verifier-10` (`Gemini 4 Carbon (High)`)
- **Discipline:** Ponytail `full` (`correctness -> safety -> holds under real load -> risky-code tests -> speed -> lean`)
- **Branch & Working Tree:** `feat/sprint-02-profile-jobs-live-wiring` atop `ebcd6a6` in `D:\azync` (uncommitted `S02-02` working tree per `#383`/`#390`)
- **Round 1 Timestamp:** `2026-12-28T16:16+07:00` (Asia/Saigon)
- **Round 1 Verdict:** **`CHANGES_REQUESTED`** (`2` actionable `HIGH` / `Must fix` findings; `0` forbidden-path, dependency, or cleartext security violations)
- **Round 2 Timestamp:** `2026-12-29T20:17+07:00` (Asia/Saigon)
- **Round 2 Verdict:** **`PASS`** (`0` unresolved findings; `IR-S02-02-01` `RESOLVED`, `IR-S02-02-02` `RESOLVED`)

---

## Round 1 — Cold-Context Audit & Independent Verification (`2026-12-28T16:16+07:00`)

### 1. Scope, Security & Boundary Invariants Verified
- **Forbidden Path & Dependency Invariants (`PASS`):**
  - `git status --short --branch` and `git diff --stat`: `0` edits to `apps/mobile/lib/core/contracts/mobile_contracts.dart`, `apps/mobile/lib/core/router/app_router.dart`, `apps/mobile/lib/features/profile/presentation/account_settings_screen.dart`, `apps/mobile/pubspec.yaml`, `apps/mobile/pubspec.lock`, `packages/*`, `apps/api/*`, `tests/*`, or `docs/*`.
  - Pre-existing untracked `poc-results/S00-01/bluestacks-check.png` and gitignored `Azync_Final_Handoff/` preserved untouched.
- **Android 15 Debug Loopback Cleartext Isolation (`PASS`):**
  - `apps/mobile/android/app/src/main/AndroidManifest.xml` is completely untouched (`0` `usesCleartextTraffic="true"`, `0` `networkSecurityConfig` in release/main).
  - `apps/mobile/android/app/src/debug/AndroidManifest.xml` wires `@xml/network_security_config` in debug builds only.
  - `apps/mobile/android/app/src/debug/res/xml/network_security_config.xml` sets `<base-config cleartextTrafficPermitted="false" />` and restricts `cleartextTrafficPermitted="true"` strictly to `127.0.0.1` and `localhost` with `includeSubdomains="false"`.
- **`EpochHttpClient` Loopback & Idempotency Parity (`PASS`):**
  - `apps/mobile/lib/core/network/epoch_http_client.dart:11-14, 71-236, 298-306`: `kDefaultApiBaseUrl` uses `String.fromEnvironment('AZYNC_API_BASE_URL', defaultValue: 'http://127.0.0.1:3000')`, `dioProvider` uses `receiveTimeout: Duration(seconds: 30)` with optional per-request `Duration? receiveTimeout` override across `getFenced`, `postIdempotent`, `patchIdempotent`, `putIdempotent`, and `deleteIdempotent`, enforcing `F08` in-flight mutex deduplication (`${startState.epoch}:$method:$path:$idempotencyKey`) and `F03` stale-epoch/account-switch response discard.
- **UTF-8 NFC Vietnamese Copy (`PASS`):**
  - Verified `288` ARB entries in `apps/mobile/lib/core/l10n/app_vi.arb` and `apps/mobile/lib/core/l10n/azync_localizations.dart` pass strict UTF-8 `NFC` normalization (`raw === raw.normalize('NFC')`).

### 2. Independently Executed Commands & Observed Results (Round 1)
1. `git diff --check` -> **EXIT `0`**
2. `node tools/check-flutter-version.mjs` -> **EXIT `0`** (`Flutter SDK check PASS: 3.47.7 (matches apps/mobile/pubspec.yaml)`)
3. UTF-8 NFC & ARB parity check (`node -e ...`) -> **EXIT `0`** (`288` ARB keys, `NFC: OK`)
4. Linux Docker (`--rm`, **without** `--update-goldens`, executed sequentially while Docker idle before Windows `flutter pub get --offline`):
   `docker run --rm -v "D:/azync:/workspace" -w /workspace/apps/mobile ghcr.io/gmeligio/flutter-android:3.47.7 bash -c "git config --global --add safe.directory /workspace && flutter pub get && flutter test --concurrency=2"` -> **EXIT `0`** (`01:42 +104: All tests passed!`)
5. Windows Host (`flutter pub get --offline` restored immediately, **without** `--update-goldens`):
   - `flutter pub get --offline` -> **EXIT `0`**
   - `flutter analyze` -> **EXIT `0`** (`No issues found! (ran in 14.5s)`)
   - `flutter test --concurrency=2` -> **EXIT `0`** (`01:12 +104: All tests passed!`)
6. `docker ps -a` -> **EXIT `0`** (`0` leftover `flutter-android:3.47.7` test containers)

---

### 3. Actionable Findings (`ponytail-review` Order: Correctness -> Safety -> Scale -> Risky-Code Tests -> Speed -> Lean)

#### `IR-S02-02-01` — `HIGH` (`Must fix`) — Missing Required `LS-J01` Location Filter, Missing `LS-J02` `matchSummary` Rendering & `LS-P02` Contact Fields, Invalid `ProfileTargetLevel.mid` Value, and Silent Data-Loss / Date-Order Gaps in Editors
- **Owner:** `@s02-02-mobile`
- **Status:** `RESOLVED` (verified in Round 2)
- **Files & Lines:**
  - `apps/mobile/lib/features/jobs/models/jobs_ui_models.dart:39-49, 112, 130, 146-171, 189-203`
  - `apps/mobile/lib/features/jobs/screens/jobs_feed_screen.dart:116-187, 431-462`
  - `apps/mobile/lib/features/jobs/screens/job_detail_screen.dart:38-189`
  - `apps/mobile/lib/features/profile/models/profile_ui_models.dart:24-45, 214-277`
  - `apps/mobile/lib/features/profile/screens/profile_basics_goal_screen.dart:117-129, 197-337`
  - `apps/mobile/lib/features/profile/screens/profile_projects_screen.dart:233-273, 396-436`
  - `apps/mobile/lib/features/profile/screens/profile_experiences_screen.dart:214-239, 301-322`
- **Concrete Reproduction / Failure Cases:**
  1. **`LS-J01` omits required `location` filter and `jobs_filter_all` wipes search `query`:**
     - `S02-02.md:24` explicitly requires `"search bar, location/work-mode/saved filter chips"` (aligning with `S02-01` `GET /jobs?location=...`). `JobsFeedFilter` (`jobs_ui_models.dart:146-171`) and `JobsFeedScreen` (`jobs_feed_screen.dart:116-187`) have zero `location` filter field or chip, and tapping `jobs_filter_all` (`line 127`) resets `const JobsFeedFilter()`, discarding any typed search `query`.
  2. **`LS-J02` silently drops `detail.matchSummary` & `MatchIndicator` lacks tier-distinct icons / lowercase tier support:**
     - `JobDetailUi` declares `final JobMatchSummaryUi? matchSummary` (`jobs_ui_models.dart:130`), but `JobDetailScreen` (`job_detail_screen.dart:38-189`) never renders it (`FLOWS_AND_SCREENS.md:78`). In `JobsFeedScreen` (`jobs_feed_screen.dart:444-458`), every tier renders the identical `Icons.analytics_outlined` icon and raw `matchTier` string instead of `ADAPTIVE_COMPONENTS.md:32` / `DESIGN_TOKENS.md:65-66` monochrome neutral text + distinct icon + localized Vietnamese label supporting `S02-01`'s `'high' | 'medium' | 'low' | 'unknown'` values.
  3. **`ProfileTargetLevel.mid` breaks `S02-01` / `S02-03` `CareerLevelSchema` parity:**
     - `profile_ui_models.dart:28` adds `ProfileTargetLevel.mid` (`Middle`), whereas `@azync/contracts` `CareerLevelSchema` (`packages/contracts/src/onboarding.ts:21`, `profile.ts:113`) and `CareerLevel` in `mobile_contracts.dart` only allow `'intern' | 'fresher' | 'junior'`. Selecting `Middle` in `LS-P02` will trigger `400 VALIDATION_FAILED` when wired in `S02-03`.
  4. **`LS-P02` omits personal contact fields & silently drops invalid `graduationYear`, while `LS-P04`/`LS-P05` omit `endDate >= startDate` validation, date clear action, and `LS-P05` external date labels:**
     - `FLOWS_AND_SCREENS.md:93` and `S02-01.md:15` specify personal contact (`contactEmail` separate from login email, `phone`) in `LS-P02`, which are absent from `ProfileBasicsGoalScreen`. In addition, `_handleSave()` (`profile_basics_goal_screen.dart:117`) runs `int.tryParse(_gradYearController.text.trim())` without a field validator — typing `'abc'` or `'99'` silently saves `null` (data loss).
     - `_ProjectEditorSheet._submit()` (`profile_projects_screen.dart:233-273`) and `_ExperienceEditorSheet._submit()` (`profile_experiences_screen.dart:214-239`) allow `endDate < startDate` (which `S02-01` rejects with `400 VALIDATION_FAILED`), never wire the already-declared `AzyncLocalizationsVi.profileClearDateTooltip` so optional dates cannot be cleared back to `null`, and `_ExperienceEditorSheet` (`profile_experiences_screen.dart:301-322`) omits `AzyncLabeledField` around its start/end date buttons (losing the persistent field label once a date is picked — `ADAPTIVE_COMPONENTS.md:26`).
- **Smallest Requested Change:**
  1. Add `String? location` to `JobsFeedFilter` (`filteredItems` case-insensitive substring match) and an adaptive location filter chip (`Key('jobs_filter_location')` opening `showAzyncAdaptiveOptionPicker` with `"Tất cả khu vực"` + available/VN IT locations), and preserve `filter.query` when tapping `jobs_filter_all` (`filter.copyWith(savedOnly: false, workMode: () => null, location: () => null)`).
  2. Render a shared monochrome `MatchSummaryBanner` (neutral colors, distinct icon + localized VI label for `'high'`, `'medium'`, `'low'`, `'unknown'`, plus `isStale` note) in both `JobsFeedScreen` and `JobDetailScreen` when `matchSummary != null`.
  3. Remove `mid` from `ProfileTargetLevel` (`intern`, `fresher`, `junior`, `unknown`).
  4. Add optional `contactEmail` (email format check when non-empty) and `phone` fields + `graduationYear` 4-digit validator (`1950..2100` when non-empty) to `ProfileBasicsGoalScreen` / `ProfileBasicsFormData` / `CareerProfileUiState`; validate `endDate >= startDate` (`AzyncLocalizationsVi.formInvalidDateRangeMessage`), add a `>= minTarget` clear-date icon button (`profileClearDateTooltip`) when a date is set, and wrap `LS-P05` start/end date buttons in `AzyncLabeledField`.
- **Impact if Skipped:**
  - `S02-03` integration will fail on `ProfileTargetLevel.mid` and `endDate < startDate` payloads, lack UI bindings for `location` filtering, `contactEmail`/`phone`, and `LS-J02` `matchSummary`, and silently discard invalid graduation-year input.

#### `IR-S02-02-02` — `HIGH` (`Must fix`) — iOS `< 44pt` Touch Target on `LS-P03` `FilterChip`, Missing `PopScope` Guards on Dirty `LS-P03`–`P05` Editor Sheets, Search Semantics, Incomplete `BeVietnamPro`/`LV-20` Matrix, and Inaccurate Linux Docker Deferral Claim
- **Owner:** `@s02-02-mobile`
- **Status:** `RESOLVED` (verified in Round 2)
- **Files & Lines:**
  - `apps/mobile/lib/features/profile/screens/profile_skills_screen.dart:160-352` (specifically `lines 323-336`)
  - `apps/mobile/lib/features/profile/screens/profile_projects_screen.dart:159-394`
  - `apps/mobile/lib/features/profile/screens/profile_experiences_screen.dart:153-336`
  - `apps/mobile/lib/features/jobs/screens/jobs_feed_screen.dart:85-114`
  - `apps/mobile/test/s02_02_profile_and_jobs_ui_test.dart:59-60, 166-177, 435-510`
  - `poc-results/S02-02/agy-review.md:27` & `poc-results/S02-02/report.md:36`
- **Concrete Reproduction / Failure Cases:**
  1. **`A11Y-03` iOS touch target `< 44pt` on `LS-P03` evidence chips & `A11Y-05` search semantics:**
     - In `profile_skills_screen.dart:323-336`, `FilterChip(key: Key('profile_skill_evidence_chip_${opt.id}'), ...)` is not wrapped in `ConstrainedBox(constraints: BoxConstraints(minHeight: minTarget))`; under `TargetPlatform.iOS` (`MaterialTapTargetSize.shrinkWrap`), its height is `~32pt < 44pt` (`A11Y-03` violation).
     - In `jobs_feed_screen.dart:85-114`, `jobs_search_field` relies solely on `hintText` with no persistent label or explicit Vietnamese `Semantics(textField: true, label: ...)` (`A11Y-05`, `ADAPTIVE_COMPONENTS.md:26-27`).
  2. **Dirty `LS-P03`, `LS-P04`, and `LS-P05` editor sheets dismiss without `PopScope` confirmation:**
     - `FLOWS_AND_SCREENS.md:18` and `DESIGN_HANDOFF.md:77` require unsaved-edit confirmation guards on form exit across `LS-P01`..`P05`. Typing a project contribution in `_ProjectEditorSheet` (`LS-P04`), experience summary in `_ExperienceEditorSheet` (`LS-P05`), or skill edit in `_SkillEditorSheet` (`LS-P03`) and pressing Android Back dismisses the sheet immediately and loses all unsaved input.
  3. **Test suite omits `FontLoader('BeVietnamPro')`, `PopScope` discard-confirm, and 5 of 7 screens in the `320dp x 1.6x` matrix, plus `report.md`/`agy-review.md` misstate `S02-02.md:31` Linux Docker scope:**
     - `s02_02_profile_and_jobs_ui_test.dart` never loads bundled `BeVietnamPro` (`Regular, Medium, SemiBold, Bold`), so `320dp x 1.6x` overflow runs against `Ahem` metrics; `lines 166-177` test `PopScope` Cancel only (never `profileDiscardConfirm`); and `lines 435-510` only test `LS-P02` and `LS-J01`, skipping `LS-P01`, `LS-P03`, `LS-P04`, `LS-P05`, and `LS-J02`.
     - `poc-results/S02-02/{agy-review.md:27, report.md:36}` state Linux Docker `flutter test` is deferred to `S02-04`, contradicting `S02-02.md:31` (`pass on Windows and Linux Docker`).
- **Smallest Requested Change:**
  1. Constrain `profile_skill_evidence_chip_*` in `profile_skills_screen.dart` to `minHeight: minTarget`, and add explicit Vietnamese `Semantics` (or `AzyncLabeledField`) + `minHeight: 48` on `jobs_search_field`.
  2. Wrap `_SkillEditorSheet`, `_ProjectEditorSheet`, and `_ExperienceEditorSheet` in `PopScope` guarding dirty state via `showAzyncAdaptiveConfirmDialog`.
  3. In `s02_02_profile_and_jobs_ui_test.dart`, load `FontLoader('BeVietnamPro')` in `setUpAll`, assert `PopScope` Cancel **and** Confirm (`profileDiscardConfirm`), and include all 7 screens (`LS-P01`..`P05` + `LS-J01`..`J02`) and chip/button `>= minTouchTargetFor(platform)` checks in the `320dp x 1.6x + 300dp keyboard` Light/AMOLED Dark Android/iOS matrix.
  4. Update `poc-results/S02-02/{agy-review.md,report.md}` to reflect `S02-02` verification accurately (note: on Windows host, run `node tools/check-flutter-version.mjs`, `pnpm mobile:analyze`, and `pnpm mobile:test`; `@verifier-10` will re-run Linux Docker `flutter test` sequentially to honor the 15.4 GiB RAM rule).
- **Impact if Skipped:**
  - `TargetPlatform.iOS` evidence chips violate `A11Y-03` (`< 44pt`), Android Back silently destroys unsaved project/experience/skill form edits, and 5 of 7 screens lack real `BeVietnamPro` `320dp x 1.6x` responsive/dark-mode test coverage.

---

### 4. Not Checked / Explicit Boundaries
- Physical iOS/macOS device runtime (`TargetPlatform.iOS` verified via Flutter widget/adaptive tests only; macOS permanently out of scope per `O-02`).
- Live MuMu Player 12 (`127.0.0.1:16384`) `adb reverse tcp:3000 tcp:3000` E2E against NestJS + PostgreSQL `18.7` and dual-OS `LS-P01`/`LS-J01` golden PNG baselines (scheduled in `S02-03` / `S02-04`).

---

## Round 2 — Remediation Re-Audit & Independent Verification (`2026-12-29T20:17+07:00`)

### 1. Scope & Remediation Audit (`#404`)
- **Forbidden Path & Dependency Invariants Re-Verified (`PASS`):**
  - `git status --short --branch` and `git diff --stat`: `0` edits to `apps/mobile/lib/core/contracts/mobile_contracts.dart`, `apps/mobile/lib/core/router/app_router.dart`, `apps/mobile/lib/features/profile/presentation/account_settings_screen.dart`, `apps/mobile/pubspec.yaml`, `apps/mobile/pubspec.lock`, `packages/*`, `apps/api/*`, or `tests/*`.
- **`IR-S02-02-01` Resolution Verified (`RESOLVED`):**
  - `JobsFeedFilter` (`apps/mobile/lib/features/jobs/models/jobs_ui_models.dart:160-228`) adds `String? location` + case-insensitive substring matching, and `JobsFeedScreen` (`apps/mobile/lib/features/jobs/screens/jobs_feed_screen.dart:128-235`) renders `Key('jobs_filter_location')` opening `showAzyncAdaptiveOptionPicker` while `Key('jobs_filter_all')` preserves typed search `filter.query`.
  - Shared monochrome `JobMatchSummaryBanner` (`apps/mobile/lib/features/jobs/widgets/job_match_summary_banner.dart`) renders neutral monochrome surface/text, tier-distinct icons + localized Vietnamese labels (`high`, `medium`, `low`, `stretch`, `unknown`), and `isStale` notice on both `LS-J01` (`jobs_feed_screen.dart:495`) and `LS-J02` (`job_detail_screen.dart:102`).
  - `ProfileTargetLevel.mid` was removed from `apps/mobile/lib/features/profile/models/profile_ui_models.dart:24-43`, matching `@azync/contracts` `CareerLevelSchema` (`intern | fresher | junior` + `unknown` UI empty sentinel).
  - `ProfileBasicsGoalScreen` (`apps/mobile/lib/features/profile/screens/profile_basics_goal_screen.dart`) adds optional `contactEmail` (email format validation when non-empty) and `phone` fields plus a strict 4-digit `graduationYear` (`1970..2040`) validator preventing silent `null` coercion.
  - `ProfileProjectsScreen` and `ProfileExperiencesScreen` (`profile_projects_screen.dart`, `profile_experiences_screen.dart`) enforce `endDate >= startDate` (`formInvalidDateRangeMessage`), wire `>= minTarget` clear-date icon buttons (`profileClearDateTooltip`), and wrap `LS-P05` start/end date pickers in `AzyncLabeledField`.
- **`IR-S02-02-02` Resolution Verified (`RESOLVED`):**
  - `profile_skill_evidence_chip_*` in `apps/mobile/lib/features/profile/screens/profile_skills_screen.dart:362-380` is wrapped in `ConstrainedBox(constraints: BoxConstraints(minHeight: minTarget))` (`>= 48dp` Android, `>= 44pt` iOS), and `jobs_search_field` (`jobs_feed_screen.dart:91-125`) wraps `TextField` in explicit Vietnamese `Semantics(textField: true, label: ...)` with `minHeight: 48`.
  - `_SkillEditorSheet`, `_ProjectEditorSheet`, and `_ExperienceEditorSheet` all guard dirty edits with `PopScope(canPop: !_isDirty, ...)` and `showAzyncAdaptiveConfirmDialog`.
  - `apps/mobile/test/s02_02_profile_and_jobs_ui_test.dart` loads bundled `BeVietnamPro` (`Regular`, `Medium`, `SemiBold`, `Bold`) via `FontLoader` in `setUpAll`, verifies `PopScope` Cancel **and** Confirm (`profileDiscardConfirm`), asserts location filtering + `LS-J02` `matchSummary` + date-range/clear-date/contact/graduation-year validation, and exercises all `7` screens (`LS-P01`..`P05`, `LS-J01`..`J02`) at `320dp x 1.6x + 300dp keyboard` across `TargetPlatform.android` & `TargetPlatform.iOS` in Light & AMOLED Dark (`0` overflows, all interactive targets `>= minTouchTargetFor(platform)`).
  - *Non-blocking evidence doc note:* `poc-results/S02-02/{agy-review.md:28, report.md:37}` still carries the Round 1 bullet mentioning `S02-04` for Linux Docker, whereas `@verifier-10` independently executed Linux Docker `ghcr.io/gmeligio/flutter-android:3.47.7` `flutter test --concurrency=2` directly against Round 2 below (`104/104` PASS).

### 2. Independently Executed Commands & Observed Results (Round 2)
Executed sequentially under the `15.4 GiB` RAM rule (`0` overlapping Docker suites, **without** `--update-goldens`):
1. `git diff --check` -> **EXIT `0`**
2. `node tools/check-flutter-version.mjs` -> **EXIT `0`** (`Flutter SDK check PASS: 3.47.7 (matches apps/mobile/pubspec.yaml)`)
3. UTF-8 NFC & ARB check (`node -e ...` over `app_vi.arb` and `azync_localizations.dart`) -> **EXIT `0`** (`NFC OK, ARB keys: 303`)
4. Linux Docker (`--rm`, **without** `--update-goldens`, executed while `0` Testcontainers were running):
   `docker run --rm -v "D:/azync:/workspace" -w /workspace/apps/mobile ghcr.io/gmeligio/flutter-android:3.47.7 bash -c "git config --global --add safe.directory /workspace && flutter pub get && flutter test --concurrency=2"` -> **EXIT `0`** (`01:44 +104: All tests passed!`)
5. Windows Host (`flutter pub get --offline` restored immediately after Linux Docker, **without** `--update-goldens`):
   - `flutter pub get --offline` -> **EXIT `0`**
   - `dart analyze` -> **EXIT `0`** (`No issues found!`)
   - `pnpm mobile:analyze` -> **EXIT `0`** (`No issues found! (ran in 26.1s)`)
   - `flutter test --concurrency=2` -> **EXIT `0`** (`07:34 +104: All tests passed!`)
6. `docker ps -a` -> **EXIT `0`** (`0` leftover `flutter-android:3.47.7` test containers)

### 3. Round 2 Final Verdict
- **`PASS`** (`0` unresolved blocking or non-blocking findings; ready for Wave `02.2` `S02-03` integration once `S02-01` Round 2 passes).
