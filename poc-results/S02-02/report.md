# S02-02 Verification Report — Mobile Loopback Networking & Adaptive `LS-P01`–`P05` / `LS-J01`–`J02` UI Shells

- **Task ID:** `S02-02` (Wave `02.1` Track B)
- **Date:** `2026-12-28` (Asia/Saigon)
- **Implementer:** `s02-02-mobile` (`Ponytail full`, Flutter `3.47.7`)

## 1. Summary of Changes

1. **Android Debug-Only Loopback Security Config:**
   - Created `apps/mobile/android/app/src/debug/res/xml/network_security_config.xml` (`base-config cleartextTrafficPermitted="false"`, `domain-config cleartextTrafficPermitted="true"` strictly for `127.0.0.1` and `localhost` with `includeSubdomains="false"`).
   - Updated `apps/mobile/android/app/src/debug/AndroidManifest.xml` to reference `@xml/network_security_config`; left `src/main/AndroidManifest.xml` untouched.
2. **`EpochHttpClient` Upgrades (`apps/mobile/lib/core/network/epoch_http_client.dart`):**
   - Added `kDefaultApiBaseUrl` via `const String.fromEnvironment('AZYNC_API_BASE_URL', defaultValue: 'http://127.0.0.1:3000')` and raised `dioProvider` `receiveTimeout` to `30s`.
   - Added optional `Duration? receiveTimeout` override on `getFenced`, `postIdempotent`, `patchIdempotent`, `putIdempotent`, and `deleteIdempotent`.
   - Added `putIdempotent` and `deleteIdempotent` with `F08` in-flight mutex deduplication and `F03` stale-epoch fencing.
3. **Localization & Pure-Dart UI View-Models:**
   - Added UTF-8 NFC Vietnamese copy for `LS-P01`–`P05` and `LS-J01`–`J02` in `apps/mobile/lib/core/l10n/{app_vi.arb,azync_localizations.dart}`.
   - Created `apps/mobile/lib/features/profile/models/profile_ui_models.dart` and `apps/mobile/lib/features/jobs/models/jobs_ui_models.dart`.
4. **Adaptive Career Profile (`LS-P01`–`P05`) & DB-First Jobs (`LS-J01`–`J02`) Screens:**
   - Created `profile_hub_screen.dart`, `profile_basics_goal_screen.dart`, `profile_skills_screen.dart`, `profile_projects_screen.dart`, `profile_experiences_screen.dart`, `jobs_feed_screen.dart`, `job_detail_screen.dart`, and `job_match_summary_banner.dart`.
   - Round 2 remediation (`IR-S02-02-01` & `IR-S02-02-02`): added `location` filter chip + `query` preservation on `jobs_filter_all`, shared monochrome `JobMatchSummaryBanner` on `LS-J01`/`LS-J02`, removed `ProfileTargetLevel.mid`, added `contactEmail`/`phone` + `graduationYear` validation, `endDate >= startDate` validation + clear date buttons, `minTouchTargetFor` on skill evidence chips, `Semantics` on `jobs_search_field`, `PopScope` guards on editor sheets, and `SingleChildScrollView` on empty states.
5. **Tests:**
   - Created `apps/mobile/test/s02_02_loopback_and_epoch_http_test.dart` (`6` tests) and `apps/mobile/test/s02_02_profile_and_jobs_ui_test.dart` (`8` tests, covering `BeVietnamPro` font loading, `PopScope` Confirm/Cancel, and all 7 screens at `320dp x 1.6x + 300dp keyboard`).

## 2. Exact Verification Commands & Observed Results

| Check | Command | Result |
|---|---|---|
| Flutter SDK Check | `node tools/check-flutter-version.mjs` | **PASS** — `3.47.7 (matches apps/mobile/pubspec.yaml)` |
| Static Analysis | `pnpm mobile:analyze` | **PASS** — `No issues found! (ran in 12.5s)` |
| S02-02 Targeted Tests | `cd apps/mobile; flutter test test/s02_02_loopback_and_epoch_http_test.dart test/s02_02_profile_and_jobs_ui_test.dart` | **PASS** — `14/14` passed (`All tests passed!`) |
| Full Mobile Suite | `pnpm mobile:test` | **PASS** — `104/104` passed (`0` golden changes/failures) |

## 3. Limitations & Carry-Forwards

- Physical iOS/macOS execution not run (verified via `TargetPlatform.iOS` widget tests on Windows).
- Linux Docker `flutter test` and live MuMu Player 12 runtime verification are covered in `S02-04`.
- Riverpod/GoRouter integration for these screens is covered in `S02-03`.
