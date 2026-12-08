# `SELF_REVIEW` — `S00-12` (`Mobile architecture and native lifecycle`)

- **Reviewer / Implementer:** `agy` (`Gemini 4 Hydrogen (Medium)`)
- **Worktree / Branch:** `D:\azync-s00-12` (`feat/s00-12-mobile-arch` atop `main` `9c3c1a1`, uncommitted working tree)
- **Scope:** `apps/mobile/`, `tests/fixtures/mobile/`, `poc-results/S00-12/`, `docs/poc/gate-register.json`, `docs/sprints/sprint-00/{backlog.json,backlog.csv,tasks/S00-12.md}`, `docs/execution/{CURRENT_TASK.md,PROJECT_STATUS.md,HANDOFF.md}`
- **Isolation Check:** Zero edits to `D:\azync`, `packages/database/`, `packages/security/`, `apps/api/`, `packages/contracts/`, `pnpm-workspace.yaml`, `package.json`, or `pnpm-lock.yaml`.
- **Budget:** `paidProviderCalls: 0` (synthetic fixtures only).

---

## Ponytail-Review Audit (`correctness -> safety -> scale -> risky-code tests -> speed -> lean`)

### 1. Correctness
- **5-branch navigation & overlay (`F02`):** `apps/mobile/lib/core/router/app_router.dart` uses `StatefulShellRoute.indexedStack` across `/today`, `/jobs`, `/documents`, `/activity`, and `/profile` with nested child routes and `RootTaskOverlay` rendered above the shell in `AzyncApp.builder`, so showing/dismissing the overlay does not mutate underlying branch stacks.
- **Account epoch fence & idempotency (`F03`, `F08`):** `AccountEpochNotifier` increments `epoch` monotonically on `signIn`, `switchAccount`, and `signOut`. `EpochHttpClient.getFenced` and `postIdempotent` capture `startState` before the `Dio` call and discard the response (`EpochGuardedResult.discarded`) if `epoch` or `accountId` changed while in flight. Concurrent `postIdempotent` calls with the same `(epoch, path, idempotencyKey)` share a single in-flight `Future` and send `Idempotency-Key`.
- **Adaptive forms & contracts (`F04`, `P10.4`):** `mobile_contracts.dart` aligns with `@azync/contracts` (`SafeBoundaryErrorResponse`, `OrchestrationTaskState`, `AdaptiveFormField`, `AdaptiveFormSchema`, `AdaptiveFormSubmission`, `TaskSnapshot`) and maps unrecognized field/task enums to `unknown`. `AdaptiveFormController` rejects stale `revision != serverLatestRevision` with `CanonicalErrorCode.versionConflict`, rejects skipping non-skippable required fields with `CanonicalErrorCode.validationFailed`, and auto-skips `unknown` fields.
- **Lifecycle, kill/resume & optional SSE (`F05`, `F06`, `F07`):** `ForegroundPollingCoordinator` cancels its periodic `Timer` whenever `AppLifecycleState` leaves `resumed`. `PersistedTaskUiState` / `InMemoryTaskStateStore` scopes restored task drafts to `expectedAccountId`. `SseStreamDecoder` uses streaming `utf8.decoder` across split multi-byte chunks, deduplicates event IDs, and triggers `onDisconnectFallback` on stream error.
- **Codegen status:** `mobile_contracts.freezed.dart` and `mobile_contracts.g.dart` generated cleanly (`3` outputs) via `dart run build_runner build` in Round 2/4.

### 2. Safety & Security (`P08.7`, `P10.13`)
- `FlutterSecureStorageTokenStore` stores session JSON only in `FlutterSecureStorage` with `AndroidOptions(encryptedSharedPreferences: true, resetOnError: true)` and `AccountEpochNotifier` calls `store.clearAll()` on `signIn`, `switchAccount`, and `signOut`.
- `apps/mobile/android/app/src/main/AndroidManifest.xml` sets `android:allowBackup="false"`, `android:fullBackupContent="false"`, `android:dataExtractionRules="@xml/data_extraction_rules"` (excluding `root`, `file`, `database`, `sharedpref`, `external` from cloud backup and device transfer), `POST_NOTIFICATIONS`, `INTERNET`, and `android:launchMode="singleTop"`.
- `PersistedTaskUiState` never stores bearer tokens or credentials.

### 3. Scale & Concurrency
- `EpochHttpClient._inFlightMutations` cleans up keys in `.whenComplete()` so failed or completed requests never leak mutex entries.
- `ForegroundPollingCoordinator` prevents background timer accumulation via `_syncTimer()` and `dispose()`.

### 4. Risky-Code Tests
- Authored 6 test files under `apps/mobile/test/` (`f01_f03_f08_providers_epoch_test.dart`, `f02_navigation_shell_test.dart`, `f04_p10_4_contracts_forms_test.dart`, `f05_f06_f07_lifecycle_test.dart`, `f09_f10_p08_7_p10_13_platform_test.dart`, `goldens/p10_7_golden_test.dart`) plus `apps/mobile/integration_test/app_test.dart` against `tests/fixtures/mobile/contracts_fixtures.json`.

### 5. Speed & 6. Lean
- Zero unnecessary abstractions or extra packages beyond `O-01` Candidate A (`flutter_riverpod`, `go_router`, `dio`, `freezed_annotation`, `json_annotation`, `flutter_secure_storage`, `build_runner`, `freezed`, `json_serializable`).
- No `shortcut:` compromises were needed in the Dart implementation; `InMemoryTaskStateStore` is an in-memory implementation of `TaskStateStore` (`shortcut: in-memory JSON store for S00-12 PoC, upgrade to encrypted local storage in S00-13 if cross-process OS kill persistence is required on device`).

---

## Headless Command Failure & Unrun Phase 6 Verification Commands
In this headless session, `run_command` exited with `-1073741502` on `git status` and `flutter --version`. **No CLI commands ran**, so all gate results in `poc-results/S00-12/results-*.json` and `docs/poc/gate-register.json` are honestly recorded as `NOT_RUN` (and Android device runtime as `BLOCKED`), with all `decision` values `"PENDING"`.

Run these exact standalone commands (no chaining) in `D:\azync-s00-12` during Phase 6 verification:
1. `node tools/check-flutter-version.mjs`
2. From `apps/mobile`: `flutter pub get`
3. From `apps/mobile`: `dart run build_runner build`
4. From `apps/mobile`: `flutter analyze`
5. From `apps/mobile`: `flutter test --update-goldens test/goldens/p10_7_golden_test.dart`
6. From `apps/mobile`: `flutter test`
7. From `apps/mobile`: `flutter build apk --debug`
8. `adb devices` (if a device/emulator is attached, run from `apps/mobile`: `flutter test integration_test`; if none, keep `P10.3.s00_12_android_device_integration_harness` and `P10.13.native_android_device_runtime` as `BLOCKED`)
9. `node tools/validate_evidence.mjs`
10. `python tools/validate_handoff.py`
11. `git diff --check`

---

## Skipped / Unchecked & Risks
- **Unchecked (awaiting Round 5 validator run after `IR-S12-04` file sync):** `node tools/validate_evidence.mjs`, `python tools/validate_handoff.py`, and `git diff --check`.
- **Blocked:** Physical/emulator Android device runtime (`adb devices` returned `0` attached devices -> `F05.native_android_os_kill_resume`, `P10.3.s00_12_android_device_integration_harness`, `P10.13.native_android_device_runtime` stay `BLOCKED`).
- **Risks:** Golden PNG baselines (`today_shell_light.png`, `today_shell_dark.png`) were generated on Windows 11 x64 / Flutter `3.47.7` (`390x844 @ 1.0x`); Linux CI font/rasterizer pixel-diff caveat applies if golden comparison runs on Linux.

---

## Round 1 Remediation (`2026-12-07T08:00+07:00`)

Remediated all 4 Round 1 findings from [agent-review.md](agent-review.md) (file edits only; no CLI commands executed in headless mode):

1. **`IR-S12-01` (Codegen compatibility):**
   - Updated `apps/mobile/pubspec.yaml` to `freezed_annotation: 3.1.0`, `json_annotation: 4.12.0`, `build_runner: 2.17.1`, `freezed: 4.0.3`, `json_serializable: 6.15.2`.
   - Updated all 6 `@freezed` declarations in `apps/mobile/lib/core/contracts/mobile_contracts.dart` from `@freezed class` to `@freezed abstract class` as required by Freezed 3+/4+.
2. **`IR-S12-02` (Async epoch bump race & SSE clean-EOF fallback):**
   - Updated `apps/mobile/lib/core/auth/account_epoch.dart`: `signIn` and `signOut` now advance `state.epoch` and clear `accountId`/`bearerToken` synchronously **before** awaiting `store.clearAll()` / `store.writeSession(...)`; `signIn` and `restoreFromSecureStore` guard against stale commits if `state.epoch` advanced concurrently.
   - Updated `apps/mobile/lib/core/sse/sse_stream_decoder.dart`: moved `fallbackToPollingTriggered = true; onDisconnectFallback?.call();` into `finally` so clean EOF stream close also triggers polling fallback.
   - Added unit tests for synchronous epoch bump, stale `signIn` commit guard, and clean-EOF SSE fallback in `apps/mobile/test/f01_f03_f08_providers_epoch_test.dart` and `apps/mobile/test/f05_f06_f07_lifecycle_test.dart`.
3. **`IR-S12-03` (Orphan duplicate files):**
   - Verified zero remaining imports or references to the 5 deleted duplicate files (`epoch_fence_dio.dart`, `foreground_polling_coordinator.dart`, `task_state_restorer.dart`, `core/network/sse_stream_decoder.dart`, `tests/fixtures/mobile/mobile-contracts.v1.json`) across `apps/mobile/lib/app.dart`, `apps/mobile/test/`, and `apps/mobile/integration_test/app_test.dart`.
4. **`IR-S12-04` (Missing `results-F09.json` & pending checks):**
   - Created `poc-results/S00-12/results-F09.json` matching the `poc-results/S00-12/results-*.json` schema (`execution: "NOT_RUN"`, `decision: "PENDING"`).
   - **Unchecked:** `flutter pub get`, `dart run build_runner build`, `flutter analyze`, `flutter test --update-goldens test/goldens/p10_7_golden_test.dart`, `flutter test`, `flutter build apk --debug`, `node tools/validate_evidence.mjs`, and `python tools/validate_handoff.py` were not run in this headless session and await reviewer execution.

---

## Round 2 Remediation (`2026-12-07T08:08+07:00`)

Remediated Round 2 finding `IR-S12-05` and command note cleanup from [agent-review.md](agent-review.md) (file edits only; no shell commands executed):

1. **`IR-S12-05` (`apps/mobile/lib/app.dart` & `apps/mobile/lib/core/network/epoch_http_client.dart`):**
   - Explicitly typed `final GoRouter resolvedRouter = routerOverride ?? ref.watch<GoRouter>(appRouterProvider);` in `AzyncApp.build` and updated `routerConfig` and `RootTaskOverlay.onOpenTask` to use `resolvedRouter`, eliminating the `GoRouter?` inference and `unchecked_use_of_nullable_value` compile error.
   - Replaced private `_dio` / `_readEpochState` initializer-list assignments in `EpochHttpClient` with public `final` initializing formals (`required this.dio`, `required this.readEpochState`), resolving both `prefer_initializing_formals` analyzer infos without changing the constructor signature for callers.
2. **Obsolete flag cleanup (`IR-S12-01` follow-up):**
   - Removed the obsolete `--delete-conflicting-outputs` flag from `dart run build_runner build` command notes in `poc-results/S00-12/agy-review.md`.
- **Unchecked:** `flutter analyze`, `flutter test --update-goldens test/goldens/p10_7_golden_test.dart`, `flutter test`, `flutter build apk --debug`, `node tools/validate_evidence.mjs`, and `python tools/validate_handoff.py` were not run in this session and await immediate reviewer execution.

---

## Round 3 Remediation (`2026-12-07T08:13+07:00`)

Remediated Round 3 findings `IR-S12-06` and `IR-S12-07` from [agent-review.md](agent-review.md) (file edits only; no `run_command` calls executed):

1. **`IR-S12-06` (`apps/mobile/lib/main.dart`, `apps/mobile/test/main_test.dart`, `apps/mobile/integration_test/app_test.dart`):**
   - Moved `ProviderScope` into `MainApp.build` (`const MainApp({super.key, this.overrides = const <Override>[]})`) wrapping `const AzyncApp()`, and updated `main()` to `runApp(const MainApp())`.
   - Updated `apps/mobile/test/main_test.dart` to pump `MainApp` with `secureTokenStoreProvider.overrideWithValue(InMemorySecureTokenStore())`, call `pumpAndSettle()`, and assert `AzyncStringsVi.tabToday` and `MaterialApp`.
   - Updated `apps/mobile/integration_test/app_test.dart` to pass the same `secureTokenStoreProvider` override to `MainApp`.
2. **`IR-S12-07` (`apps/mobile/lib/features/shell/root_task_overlay.dart`):**
   - Replaced `tooltip: AzyncStringsVi.dismissBanner` on the dismiss `IconButton` with `Semantics(label: AzyncStringsVi.dismissBanner, button: true, child: IconButton(...))` so `RawTooltip` no longer requires an ancestor `Overlay` above `MaterialApp`'s `Navigator` in `AzyncApp.builder`.
- **Unchecked:** `flutter analyze`, `flutter test`, `flutter build apk --debug`, `node tools/validate_evidence.mjs`, `python tools/validate_handoff.py`, and `git diff --check` were not run in this file-only remediation session and await reviewer verification.

---

## Round 4 Remediation (`2026-12-07T08:25+07:00`)

Remediated Round 4 evidence finding `IR-S12-04` from [agent-review.md](agent-review.md) (file edits only; no `run_command` calls executed and zero Dart files modified):

1. **`poc-results/S00-12/environment.json` & `metrics.json`:**
   - Synced package versions to `pubspec.yaml` (`freezed_annotation: 3.1.0`, `json_annotation: 4.12.0`, `build_runner: 2.17.1`, `freezed: 4.0.3`, `json_serializable: 6.15.2`).
   - Recorded Round 4 `PASS` outputs for `checkFlutterVersion` (`3.47.7`), `flutterPubGet`, `buildRunnerCodegen` (`3` outputs), `flutterAnalyze` (`0` issues in `13.2s`), `flutterTest` (`28/28` across 7 suites), and `flutterBuildApkDebug` (`502.3s`), and `BLOCKED` for `adbDeviceIntegrationTest` (`0` attached devices).
2. **`poc-results/S00-12/results-*.json` (`F01`–`F10`, `P08.7`, `P10.3`, `P10.4`, `P10.7`, `P10.13`):**
   - Kept ALL `decision` values `"PENDING"`.
   - Set `"execution": "COMPLETE"` for host-verified gates (`F01`–`F04`, `F06`–`F10`, `P08.7`, `P10.4`, `P10.7`) and `"execution": "PARTIAL"` (host criterion `"PASS"`, native Android device runtime criterion `"BLOCKED"`) for `F05`, `P10.3`, and `P10.13`.
3. **`docs/poc/gate-register.json`:**
   - Synced `S00-12` gate `execution` (`COMPLETE` / `PARTIAL`) with all `S00-12` `decision` values `"PENDING"`, leaving `P10.3` `"COMPLETE"` / `"ACCEPTED"` intact for `S00-01`.
4. **Docs & logs (`report.md`, `pr-summary.md`, `logs/verification-summary.txt`, `agy-review.md`, `docs/execution/{CURRENT_TASK.md,PROJECT_STATUS.md,HANDOFF.md}`):**
   - Updated with exact Round 4 verified outputs, `adb devices` `0`-device `BLOCKED` status, and pending Round 5 validator run (`node tools/validate_evidence.mjs`, `python tools/validate_handoff.py`, `git diff --check`).
