# PR Summary — `S02-02`: Mobile Loopback Networking & Adaptive `LS-P01`–`P05` / `LS-J01`–`J02` UI Shells

- **Task / Gate IDs:** `S02-02`, `LP-02`, `LP-03`, `LP-09`, `LF-03`, `LF-04`, `LV-02`, `LV-20`, `UI-01..13`, `A11Y-01..12`

## Changes
- **Android Debug Loopback:** Added `apps/mobile/android/app/src/debug/res/xml/network_security_config.xml` (cleartext restricted strictly to `127.0.0.1` and `localhost`, `base-config cleartextTrafficPermitted="false"`) and wired it in `apps/mobile/android/app/src/debug/AndroidManifest.xml` (`src/main/AndroidManifest.xml` untouched).
- **`EpochHttpClient`:** Added `kDefaultApiBaseUrl` (`AZYNC_API_BASE_URL` default `http://127.0.0.1:3000`), `30s` default `receiveTimeout`, optional per-request `receiveTimeout` override, and `putIdempotent` / `deleteIdempotent` with `F08` deduplication and `F03` epoch fencing.
- **L10n & View-Models:** Added UTF-8 NFC Vietnamese strings in `app_vi.arb` + `azync_localizations.dart` and pure-Dart models in `profile_ui_models.dart` and `jobs_ui_models.dart`.
- **Adaptive Screens:** Built `LS-P01`–`P05` (`profile_{hub,basics_goal,skills,projects,experiences}_screen.dart`) and `LS-J01`–`J02` (`jobs_feed_screen.dart`, `job_detail_screen.dart`, `job_match_summary_banner.dart`) reusing `Modern Intelligence` tokens and `azync_adaptive_controls.dart` (with `IR-S02-02-01` & `IR-S02-02-02` remediations: `location` filter, monochrome `JobMatchSummaryBanner` on both `LS-J01`/`LS-J02`, `contactEmail`/`phone` + `graduationYear`/`dateRange` validation, `PopScope` on editor sheets, and `>=48dp/44pt` chip targets).
- **Tests:** Added `s02_02_loopback_and_epoch_http_test.dart` (`6` tests) and `s02_02_profile_and_jobs_ui_test.dart` (`8` tests).

## Verification
- `node tools/check-flutter-version.mjs`: PASS (`3.47.7`)
- `pnpm mobile:analyze`: PASS (`0` issues)
- `cd apps/mobile && flutter test test/s02_02_loopback_and_epoch_http_test.dart test/s02_02_profile_and_jobs_ui_test.dart`: PASS (`14/14`)
- `pnpm mobile:test`: PASS (`104/104`, `0` golden changes/failures)

## Rollback Notes
- Revert the uncommitted `S02-02` files in `apps/mobile/` and `poc-results/S02-02/`; `0` backend, contract, router, or `pubspec.yaml` changes are coupled to this task.
