# S00-12 PoC Report — Mobile Architecture and Native Lifecycle

- **Task:** `S00-12` (`Mobile architecture and native lifecycle`)
- **Worktree / Branch:** `D:\azync-s00-12` (`feat/s00-12-mobile-arch` atop `main` `9c3c1a1`)
- **Decision Context:** `O-01` Candidate A (`ACCEPTED` `2026-12-07T07:43+07:00`), `B-20` (`CLOSED`), `paidProviderCalls: 0`
- **Target Gates:** `F01`–`F10`, `P08.7`, `P10.3`, `P10.4`, `P10.7`, `P10.13` (all `decision: "PENDING"` until Phase 9 owner acceptance)

## Implemented Architecture & Deliverables
1. **Dependencies & Contracts (`F10`, `P10.4`):**
   - Pinned Flutter `3.47.7` / Dart `^3.13.5` and Candidate A packages in `apps/mobile/pubspec.yaml`.
   - Implemented Freezed/json_serializable DTOs in `apps/mobile/lib/core/contracts/mobile_contracts.dart` matching `@azync/contracts` (`SafeBoundaryErrorResponse`, `OrchestrationTaskState`, `AdaptiveFormField`, `AdaptiveFormSchema`, `AdaptiveFormSubmission`, `TaskSnapshot`, `SseEventEnvelope`).
   - Added synthetic contract fixtures in `tests/fixtures/mobile/contracts_fixtures.json` (`seed: 20261207`, `paidProviderCalls: 0`).
2. **Navigation & Root Overlay (`F02`):**
   - Implemented 5-branch `StatefulShellRoute.indexedStack` (`today`, `jobs`, `documents`, `activity`, `profile`) with nested child routes, deep-link resolution, and `RootTaskOverlay` in `apps/mobile/lib/core/router/app_router.dart` and `apps/mobile/lib/features/shell/root_task_overlay.dart`.
3. **Riverpod, Account Epoch Fence & Idempotent Writes (`F01`, `F03`, `F08`):**
   - Implemented `AccountEpochNotifier` (`apps/mobile/lib/core/auth/account_epoch.dart`) and `EpochHttpClient` (`apps/mobile/lib/core/network/epoch_http_client.dart`) with stale-epoch response discard and in-flight `Idempotency-Key` deduplication.
4. **Adaptive Form Registry (`F04`):**
   - Implemented `AdaptiveFormController` and `AdaptiveFormView` (`apps/mobile/lib/features/forms/form_registry.dart`) supporting `question`, `single_choice`, `multi_choice`, `confirm`, unknown-field safe skip, required non-skippable validation, and stale `revision` rejection (`VERSION_CONFLICT`).
5. **Lifecycle, Polling, Kill/Resume & Optional SSE (`F05`, `F06`, `F07`):**
   - Implemented `PersistedTaskUiState` / `InMemoryTaskStateStore` (`apps/mobile/lib/core/lifecycle/task_state_store.dart`), `ForegroundPollingCoordinator` (`apps/mobile/lib/core/lifecycle/foreground_poller.dart`), and `SseStreamDecoder` (`apps/mobile/lib/core/sse/sse_stream_decoder.dart`).
6. **Secure Storage, Android Manifest & Localization/Theme/Goldens (`P08.7`, `F09`, `P10.7`, `P10.13`):**
   - Implemented `SecureTokenStore` / `FlutterSecureStorageTokenStore` (`apps/mobile/lib/core/storage/secure_token_store.dart`), `AndroidManifest.xml` (`allowBackup="false"`, `fullBackupContent="false"`, `dataExtractionRules`, `POST_NOTIFICATIONS`, `singleTop`), and `AzyncTheme` / `AzyncStringsVi` (`apps/mobile/lib/core/theme/app_theme.dart`).
   - Authored unit/widget/golden tests in `apps/mobile/test/` and integration harness in `apps/mobile/integration_test/app_test.dart`.

## Local Verification Results
- **Execution Status:** Host build, codegen, static analysis, unit/widget/golden tests across Windows 11 x64 and Linux AMD64 Docker (`Flutter 3.47.7`), and debug APK build **`PASS`** (`2026-12-07T10:41+07:00`); native Android device runtime **`BLOCKED`** (`adb devices` returned `0` attached devices/emulators).
  - `node tools/check-flutter-version.mjs`: `EXIT 0` (`Flutter SDK check PASS: 3.47.7 (matches apps/mobile/pubspec.yaml)`)
  - `flutter pub get` (in `apps/mobile`): `EXIT 0` (`freezed 4.0.3`, `freezed_annotation 3.1.0`, `json_serializable 6.15.2`, `json_annotation 4.12.0`, `build_runner 2.17.1`, `analyzer 14.7.0`)
  - `dart run build_runner build` (in `apps/mobile`): `EXIT 0` (`3` outputs generated cleanly: `mobile_contracts.freezed.dart`, `mobile_contracts.g.dart`)
  - `flutter analyze` (Windows 11 x64 in `apps/mobile`): `EXIT 0` (`No issues found! (ran in 19.6s)`)
  - `flutter test` (Windows 11 x64 in `apps/mobile`): `EXIT 0` (`28/28` tests passed across all 7 suites matching `today_shell_{light,dark}_windows.png`)
  - Linux AMD64 Debian Bookworm container (`node:24.18.0-bookworm-slim` + Flutter `3.47.7`): `flutter analyze` (`0` issues in `54.0s`), `flutter test --update-goldens test/goldens/p10_7_golden_test.dart` (`2/2` generated `today_shell_{light,dark}_linux.png`), and `flutter test` (`28/28` PASS) all exited `0` (owner-approved dual-OS golden baseline update `2026-12-07T08:34+07:00` after PR `#41` Linux CI `0.93%` pixel diff)
  - `flutter build apk --debug` (in `apps/mobile` on `51f1def` code): `EXIT 0` (`Running Gradle task 'assembleDebug'... 502.3s` -> `Built build\app\outputs\flutter-apk\app-debug.apk`)
  - `adb devices` (2026-12-07 PR `#41` baseline): `EXIT 0` (`List of devices attached` empty -> `0` devices/emulators attached)

## BlueStacks 5 Device Verification
- **Run Timestamp:** `2026-12-09T03:15+07:00` (Asia/Saigon, owner Option B verification atop `origin/main` `964f0dc` on `chore/s00-12-bluestacks-evidence`)
- **Device Target:** BlueStacks 5 Pie64 (`5.22.296.1002`, `SM G998B`, loopback-only `127.0.0.1:5555` verified via `Get-NetTCPConnection`, `BOOT=1`, `ANDROID=9 SDK=28 ABI=x86_64`)
- **Executed Device Checks (`EXIT 0`, see [bluestacks-device-test-redacted.txt](logs/bluestacks-device-test-redacted.txt)):**
  - `flutter devices`: detected `SM G998B (mobile) • 127.0.0.1:5555 • android-x64 • Android 9 (API 28)`
  - `flutter test integration_test/app_test.dart -d 127.0.0.1:5555 --no-pub --reporter=expanded`: `assembleDebug` `1006.2s`, APK install `69.0s`, **`00:48 +1: All tests passed!`** (`P10.3.s00_12_android_device_integration_harness` **`PASS`**)
  - `flutter build apk --debug --no-pub`: `213.3s` -> `adb -s 127.0.0.1:5555 install -r build\app\outputs\flutter-apk\app-debug.apk` (`Success`)
  - Cold launch (`am start -W -n com.azync.mobile/.MainActivity`: `WaitTime: 20991`, `Complete`), OS kill (`adb -s 127.0.0.1:5555 shell am force-stop com.azync.mobile`), relaunch (`am start -W`: `WaitTime: 10627`, `Complete`), `dumpsys window windows` (`mFocusedApp` & `mResumedActivity: ActivityRecord{... com.azync.mobile/.MainActivity}`), and `adb -s 127.0.0.1:5555 logcat -b crash -d` empty (`0` crashes) (`P10.13.native_android_device_runtime` **`PASS`** for Android 9 / API 28 scope)

## Headless Execution Limitations
- **`F05.native_android_os_kill_resume` (stays `PARTIAL` / criterion `BLOCKED` by `S00-12` scope):** BlueStacks `am force-stop com.azync.mobile` + `am start -W` verified clean process termination and 0-crash relaunch, while cross-process task-draft persistence remains deferred to `S00-13` because `InMemoryTaskStateStore` is intentionally RAM-only in `S00-12` (`shortcut:` in `apps/mobile/lib/core/lifecycle/task_state_store.dart`).
- **`P10.13` API level note:** Verified on BlueStacks 5 Pie64 (`Android 9 / API 28`); `POST_NOTIFICATIONS` runtime OS permission prompt dialog applies only on Android 13+ (`API 33+`) and remains to be exercised on an `API 33+` target in `S00-13`.
- Golden PNG baselines use OS-keyed pairs (`today_shell_{light,dark}_windows.png` on Windows 11 x64 and `today_shell_{light,dark}_linux.png` on Linux AMD64, Flutter `3.47.7`, `390x844 @ 1.0x`) under strict `0%`-tolerance `matchesGoldenFile`.
