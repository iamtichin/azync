# Independent Review — `S00-12` (`Mobile architecture and native lifecycle`)

- **Classification:** `INDEPENDENT_REVIEW` (Round 1 — `ponytail-review` order: **correctness -> safety -> scale -> risky-code tests -> speed -> lean**)
- **Timestamp:** `2026-12-07T07:59+07:00` (Asia/Saigon)
- **Worktree / Branch:** `D:\azync-s00-12` (`feat/s00-12-mobile-arch` atop `main` `9c3c1a1`, uncommitted working tree)
- **Implementer Artifact Reviewed:** [agy-review.md](agy-review.md), [report.md](report.md), [pubspec.yaml](../../apps/mobile/pubspec.yaml), `apps/mobile/lib/**`, `apps/mobile/test/**`, `apps/mobile/integration_test/app_test.dart`, [gate-register.json](../../docs/poc/gate-register.json)
- **Overall Round 1 Verdict:** `CHANGES_REQUESTED` — 4 actionable findings (`1` High, `3` Medium) must be remediated by `agy --model gemini-4-hydrogen-medium` in `D:\azync-s00-12`.

---

## Checks Independently Executed in Round 1
| Command (in `D:\azync-s00-12`) | Exit Code | Observed Result |
|---|---|---|
| `node tools/validate_evidence.mjs` | `0` | `PASS: validated 13 PoC bundle(s) (67 results files)` (note `results-F09.json` missing — `IR-S12-04`) |
| `python tools/validate_handoff.py` | `0` | `PASS: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows` |
| `git diff --check` | `0` | Clean whitespace |
| `adb devices` | `0` | `List of devices attached` empty (`0` physical/emulator Android devices attached -> native device tests remain `BLOCKED`) |
| `flutter pub get` + `dart run build_runner build --delete-conflicting-outputs` (in `apps/mobile`) | **`78`** | **`flutter pub get` succeeded, then `build_runner` precompile FAILED (`json_serializable-6.9.4/lib/src/field_helpers.dart:84`: `ClassElement` cannot be assigned to `InterfaceElementImpl` under `analyzer 7.7.1`)** -> `flutter analyze` did not run |
| `flutter test` / `flutter build apk --debug` | `NOT_RUN` | Blocked by `IR-S12-01` (`build_runner` exit `78`) |

---

## Findings (`ponytail-review` order)

### `IR-S12-01` — `HIGH` — Correctness (`F10` / Build & Codegen): Incompatible `freezed` / `json_serializable` / `build_runner` pins break `build_runner` (`exit 78`)
- **Concrete failure case:** Running `flutter pub get` followed by `dart run build_runner build --delete-conflicting-outputs` inside `D:\azync-s00-12\apps\mobile` fails precompilation with exit code `78`:
  - `json_serializable 6.9.4` + `freezed 2.5.8` + `build_runner 2.4.15` resolved `analyzer 7.7.1`, causing `/json_serializable-6.9.4/lib/src/field_helpers.dart:84:52: Error: The argument type 'ClassElement' can't be assigned to the parameter type 'InterfaceElementImpl'`.
  - Consequently `mobile_contracts.freezed.dart` and `mobile_contracts.g.dart` are missing, blocking `flutter analyze`, `flutter test`, golden generation, and `flutter build apk --debug`.
- **Files:** `apps/mobile/pubspec.yaml`, `apps/mobile/pubspec.lock`, `apps/mobile/lib/core/contracts/mobile_contracts.dart`
- **Smallest working fix:** Pin an actually tested compatible codegen tuple for Dart `3.13.5` / Flutter `3.47.7` in `apps/mobile/pubspec.yaml` (e.g., compatible `freezed` / `freezed_annotation` / `json_serializable` / `json_annotation` / `build_runner` versions without pulling incompatible `analyzer 7.7.1` vs `json_serializable 6.9.4`) — or upgrade to the resolver-compatible set (`freezed: 3.x`/`4.x`, `json_serializable: 6.13+`/`6.15.x`, `build_runner: 2.11+` verified via `flutter pub get` + `dart run build_runner build`) so `build_runner`, `flutter analyze`, `flutter test`, and `flutter build apk --debug` all succeed. Note exact syntax compatibility if upgrading `freezed` (`sealed`/`abstract` class changes in Freezed 3+!).
- **Impact if skipped:** Mobile package fails to compile or pass CI (`mobile.yml`).
- **Status:** `UNRESOLVED`

### `IR-S12-02` — `MEDIUM` — Safety & Correctness (`F03`, `F08`, `P08.7`): Async epoch bump race in `AccountEpochNotifier` + missing clean-EOF fallback in `SseStreamDecoder`
- **Concrete failure cases:**
  1. `apps/mobile/lib/core/auth/account_epoch.dart:51-87`: `signIn`, `switchAccount`, and `signOut` perform `await store.clearAll()` and `await store.writeSession(...)` **before** incrementing `state.epoch` and clearing in-memory `bearerToken`/`accountId`. While `await store.clearAll()` is suspended, an in-flight `EpochHttpClient` request captures or compares the old pre-increment epoch (`endState.epoch == startState.epoch`) and can commit stale account data across a concurrent `signOut()`/`switchAccount()` boundary (`F03`, `P08.7`).
  2. `apps/mobile/lib/core/sse/sse_stream_decoder.dart:82-85`: `fallbackToPollingTriggered = true` and `onDisconnectFallback?.call()` are only called inside `catch (_)`. If the SSE server ends/closes the TCP response stream cleanly (`EOF` with zero thrown error), the `await for` loop terminates without falling back to REST polling (`F06`).
- **Smallest working fix:**
  1. In `AccountEpochNotifier.signIn` / `signOut`, advance `state` **synchronously first** (bumping `epoch` immediately and clearing `accountId`/`bearerToken` on `signOut` / while awaiting storage writes), then commit authenticated `accountId`/`bearerToken` after `writeSession` ONLY if `state.epoch == nextEpoch` (zero newer signout/switch happened concurrently). Also clear `TaskStateStore` cleanly on account switch/signout where appropriate.
  2. In `SseStreamDecoder.decodeBytes`, invoke `fallbackToPollingTriggered = true; onDisconnectFallback?.call();` in `finally` (whenever the stream closes before caller cancels, whether by error or clean EOF) and add a negative unit test covering clean server stream close (`EOF`).
- **Impact if skipped:** Late responses or aborted SSE streams can survive account switch or hang without REST fallback.
- **Status:** `UNRESOLVED`

### `IR-S12-03` — `MEDIUM` — Lean (`-425+` lines dead/duplicate code): Remove 5 leftover unused duplicate files from interrupted session
- **Concrete evidence:** `Select-String` across all files in `apps/mobile/lib/`, `apps/mobile/test/`, and `apps/mobile/integration_test/` confirms **0 references** to:
  - `apps/mobile/lib/core/network/epoch_fence_dio.dart` (`188` lines — duplicates `epoch_http_client.dart`)
  - `apps/mobile/lib/core/lifecycle/foreground_polling_coordinator.dart` (`69` lines — exact duplicate class name `ForegroundPollingCoordinator` with `foreground_poller.dart`)
  - `apps/mobile/lib/core/lifecycle/task_state_restorer.dart` (`79` lines — duplicates `task_state_store.dart`)
  - `apps/mobile/lib/core/network/sse_stream_decoder.dart` (`89` lines — duplicates `core/sse/sse_stream_decoder.dart`)
  - `tests/fixtures/mobile/mobile-contracts.v1.json` (unused duplicate fixture alongside `contracts_fixtures.json`)
- **Smallest working fix:** Delete all 5 unused files (`Lean: -425 lines` + duplicate JSON fixture removed).
- **Impact if skipped:** Confusing dead parallel APIs and duplicate class symbols in `package:mobile`.
- **Status:** `UNRESOLVED`

### `IR-S12-04` — `MEDIUM` — Evidence Completeness (`F09` & Gate Alignment): Missing `poc-results/S00-12/results-F09.json` & unexecuted checks
- **Concrete evidence:** `docs/poc/gate-register.json:320` declares `"resultsFile": "poc-results/S00-12/results-F09.json"`, which does not exist on disk in `poc-results/S00-12/`. Furthermore, after fixing `IR-S12-01`..`IR-S12-03`, `flutter pub get`, `build_runner`, `flutter analyze`, `flutter test --update-goldens test/goldens/p10_7_golden_test.dart`, `flutter test`, `flutter build apk --debug`, and `validate_*` must be executed so gate results reflect actual tested outcomes (`COMPLETE` for host/widget/golden/APK/contract criteria, and explicitly **`BLOCKED`** for physical/emulator Android device runtime criteria when `adb devices` is empty, keeping `P10.3` `S00-01` acceptance intact and all `S00-12` gate `decision` values `"PENDING"`).
- **Files:** `poc-results/S00-12/results-F09.json` (new), `poc-results/S00-12/results-*.json`, `poc-results/S00-12/metrics.json`, `poc-results/S00-12/report.md`, `poc-results/S00-12/logs/verification-summary.txt`, `docs/poc/gate-register.json`.
- **Status:** `UNRESOLVED`

---

## Next Action
Send `IR-S12-01`..`IR-S12-04` back to `agy --model gemini-4-hydrogen-medium` in `D:\azync-s00-12` for remediation; then independently verify every command and write Round 2 results.

---

## Round 2 Re-Review (`2026-12-07T08:08+07:00`, `INDEPENDENT_REVIEW`)
- **Overall Round 2 Verdict:** `CHANGES_REQUESTED` — `IR-S12-01` (`build_runner`), `IR-S12-02` (`account_epoch` race + SSE clean EOF), and `IR-S12-03` (`5` orphan duplicate files) are **`RESOLVED`** (`18` tests in `f01_f03_f08`, `f04_p10_4`, `f05_f06_f07` passed); `1` new compiler error (`IR-S12-05`) and final evidence execution (`IR-S12-04`) remain.

### Checks Independently Executed in Round 2
| Command (in `D:\azync-s00-12\apps\mobile`) | Exit Code | Observed Result |
|---|---|---|
| `flutter pub get` | `0` | Resolved `freezed 4.0.3`, `freezed_annotation 3.1.0`, `json_serializable 6.15.2`, `json_annotation 4.12.0`, `build_runner 2.17.1`, `analyzer 14.7.0` (`Changed 19 dependencies`) |
| `dart run build_runner build --delete-conflicting-outputs` | `0` | `Built with build_runner/aot in 132s; wrote 3 outputs` (`mobile_contracts.freezed.dart` & `.g.dart` generated cleanly; note `--delete-conflicting-outputs` is obsolete/ignored in `build_runner 2.17.1`) |
| `flutter analyze` | **`1`** | **`1` error:** `lib\app.dart:41:42 - unchecked_use_of_nullable_value` (`router` inferred `GoRouter?`); **`2` infos:** `lib\core\network\epoch_http_client.dart:54:9`, `55:9` (`prefer_initializing_formals`) |
| `flutter test test/f01_f03_f08_providers_epoch_test.dart test/f02_navigation_shell_test.dart test/f04_p10_4_contracts_forms_test.dart test/f05_f06_f07_lifecycle_test.dart` | **`1`** | **`18` tests passed** across `f01_f03_f08`, `f04_p10_4`, `f05_f06_f07`; **`f02_navigation_shell_test.dart` failed to compile** due to `lib/app.dart:41:42` |

### Status Tracking (`IR-S12-01`..`IR-S12-05`)
- **`IR-S12-01`:** **`RESOLVED`** — `build_runner` generated code cleanly (`exit 0`). Remove obsolete `--delete-conflicting-outputs` flag from doc command notes.
- **`IR-S12-02`:** **`RESOLVED`** — Synchronous epoch fence + clean-EOF SSE fallback implemented and verified passing in unit tests (`18/18` non-UI tests passed).
- **`IR-S12-03`:** **`RESOLVED`** — All 5 duplicate files deleted; zero orphan imports remain.
- **`IR-S12-05` — `HIGH` — Correctness (`lib/app.dart:41:42` compile error + `epoch_http_client.dart` lints):**
  - **Concrete failure case:** Both `flutter analyze` (`exit 1`) and `flutter test test/f02_navigation_shell_test.dart` fail to compile `lib/app.dart:41:42` (`Error: Method 'go' cannot be called on 'GoRouter?' because it is potentially null`). Also `epoch_http_client.dart:54-55` emits 2 `prefer_initializing_formals` analyzer infos.
  - **Smallest working fix:** In `apps/mobile/lib/app.dart:21`, ensure `router` is non-null `GoRouter` (e.g., `final router = routerOverride ?? ref.watch(appRouterProvider);` -> type `final GoRouter router = routerOverride ?? ref.watch<GoRouter>(appRouterProvider);` or pass `onOpenTask: (taskId) => router?.go(...)` / non-null `GoRouter` local so `unchecked_use_of_nullable_value` disappears cleanly). Also resolve or silence cleanly the 2 `prefer_initializing_formals` lints in `apps/mobile/lib/core/network/epoch_http_client.dart:54-55` (e.g. `EpochHttpClient({required this.dio, required this.readEpochState})` or Dart 3 private named formals if supported, keeping existing public test call sites working!).
  - **Status:** `UNRESOLVED`
- **`IR-S12-04`:** **`UNRESOLVED`** — `results-F09.json` created, awaiting final verification run (`flutter analyze`, `flutter test --update-goldens`, `flutter test`, `flutter build apk --debug`, `validate_*`) and syncing `gate-register.json` / `results-*.json` / `report.md` from actual passing/blocked command outputs (`adb devices` empty -> Android device runtime `BLOCKED`).

### Next Action
Send `IR-S12-05` + `IR-S12-04` to `agy --model gemini-4-hydrogen-medium` (file-only remediation) in `D:\azync-s00-12`, then run full Phase 6 verification checks and update final evidence statuses cleanly.

---

## Round 3 Re-Review (`2026-12-07T08:12+07:00`, `INDEPENDENT_REVIEW`)
- **Overall Round 3 Verdict:** `CHANGES_REQUESTED` — `IR-S12-05` (`flutter analyze` `0` issues! and `2/2` golden PNG baselines generated!) is **`RESOLVED`**; **`flutter test` ran all suites cleanly, passing 26 tests and exposing 2 real runtime/widget defects (`IR-S12-06`, `IR-S12-07`)**.

### Checks Independently Executed in Round 3
| Command (in `D:\azync-s00-12\apps\mobile`) | Exit Code | Observed Result |
|---|---|---|
| `flutter analyze` | `0` | **`No issues found! (ran in 55.3s)`** |
| `flutter test --update-goldens test/goldens/p10_7_golden_test.dart` | `0` | **`2/2` passed** (`today_shell_light.png` & `today_shell_dark.png` generated cleanly) |
| `flutter test` | **`1`** | **`26` passed, `2` failed:** `main_test.dart` (`Bad state: No ProviderScope found` + stale `'Azync'` assertion) & `f02_navigation_shell_test.dart:65` (`RawTooltip` `No Overlay widget found` -> `RenderFlex overflowed by 99441 pixels`) |

### Findings Remaining (`IR-S12-06`, `IR-S12-07`, `IR-S12-04`)
- **`IR-S12-06` — `HIGH` — Correctness (`main.dart` & `test/main_test.dart`):**
  - **Concrete failure case:** `apps/mobile/lib/main.dart:6-15` puts `ProviderScope` in `main()` rather than inside `MainApp.build()`, so pumping `const MainApp()` in `test/main_test.dart:7` (and `integration_test/app_test.dart:12`) throws `Bad state: No ProviderScope found`. Furthermore `test/main_test.dart:8` still checks the deleted `S00-01` string `'Azync'`.
  - **Smallest working fix:** Wrap `const AzyncApp()` in `ProviderScope(overrides: overrides, child: const AzyncApp())` inside `MainApp.build()` (with `runApp(const MainApp())` in `main()`), and update `test/main_test.dart` to verify `AzyncStringsVi.tabToday` and `MaterialApp`.
  - **Status:** `UNRESOLVED`

- **`IR-S12-07` — `HIGH` — Correctness (`F02` `RootTaskOverlay` missing `Overlay` ancestor):**
  - **Concrete failure case:** `AzyncApp.builder` renders `RootTaskOverlay` **above** `MaterialApp`'s `Navigator`/`Overlay`, while `apps/mobile/lib/features/shell/root_task_overlay.dart:106-112` sets `tooltip: AzyncStringsVi.dismissBanner` on `IconButton`. `RawTooltip` throws `No Overlay widget found`, producing an `ErrorWidget` overflow (`99441 pixels`) and causing `f02_navigation_shell_test.dart:63-65` to fail tapping `root_overlay_dismiss_btn`.
  - **Smallest working fix:** Keep `RootTaskOverlay` above branches in `AzyncApp.builder`, replace `tooltip:` on `IconButton` with `Semantics(label: AzyncStringsVi.dismissBanner, button: true, child: IconButton(...))` (or wrap the banner overlay cleanly inside its own `Overlay`), preserving accessibility without requiring a parent `Navigator` `Overlay`.
  - **Status:** `UNRESOLVED`

- **`IR-S12-04`:** **`UNRESOLVED`** — Once `flutter test` (`28/28` / all pass), `flutter build apk --debug`, `validate_evidence.mjs`, `validate_handoff.py`, and `git diff --check` pass cleanly, finalize `poc-results/S00-12/{results-*.json,metrics.json,report.md,logs/verification-summary.txt,agy-review.md}` and `docs/poc/gate-register.json` / `docs/sprints/sprint-00/*` (`execution: COMPLETE` or `PARTIAL` for host-verified gates, keeping native device runtime `BLOCKED` and all `decision: "PENDING"`).

### Next Action
Send `IR-S12-06` + `IR-S12-07` to `agy --model gemini-4-hydrogen-medium` (file-only edit) in `D:\azync-s00-12`, then re-run `flutter analyze`, `flutter test`, `flutter build apk --debug`, and validators.

---

## Round 4 Re-Review (`2026-12-07T08:23+07:00`, `INDEPENDENT_REVIEW`)
- **Overall Round 4 Verdict:** `CHANGES_REQUESTED (EVIDENCE_ONLY)` — All code, analyzer, unit/widget/golden test, and Android APK build findings (`IR-S12-01`..`IR-S12-03`, `IR-S12-05`..`IR-S12-07`) are **`RESOLVED`** (`28/28` `flutter test` PASS, `0` analyzer issues, `app-debug.apk` built!). Only **`IR-S12-04`** (reconciling `poc-results/S00-12/*`, `gate-register.json`, `docs/execution/*`, and `backlog.*` from `NOT_RUN` -> actual observed pass/blocked statuses and updated `pubspec.lock` versions) remains before Phase 7–8 checkpoint.

### Checks Independently Executed in Round 4
| Command (in `D:\azync-s00-12`) | Exit Code | Observed Result |
|---|---|---|
| `node tools/check-flutter-version.mjs` | `0` | `Flutter SDK check PASS: 3.47.7 (matches apps/mobile/pubspec.yaml)` |
| `flutter pub get` (from Round 2) + `dart run build_runner build` | `0` | `freezed 4.0.3`, `freezed_annotation 3.1.0`, `json_serializable 6.15.2`, `json_annotation 4.12.0`, `build_runner 2.17.1`, `analyzer 14.7.0`; `3` outputs generated cleanly |
| `flutter analyze` (in `apps/mobile`) | `0` | `No issues found! (ran in 13.2s)` |
| `flutter test` (in `apps/mobile`) | `0` | **`28/28` tests passed!** (all 7 suites: `f01_f03_f08`, `f02`, `f04_p10_4`, `f05_f06_f07`, `f09_f10_p08_7_p10_13`, `main_test`, `goldens/p10_7`) |
| `flutter build apk --debug` (in `apps/mobile`) | `0` | `Running Gradle task 'assembleDebug'... 502.3s` -> `Built build\app\outputs\flutter-apk\app-debug.apk` |
| `adb devices` | `0` | `List of devices attached` empty -> `0` devices/emulators attached; native Android device runtime stays **`BLOCKED`** |

### Status Tracking
- **`IR-S12-01`..`IR-S12-03`, `IR-S12-05`..`IR-S12-07`:** **`RESOLVED`**
- **`IR-S12-04` — `UNRESOLVED` (Final Evidence Sync Required):**
  1. Update [environment.json](environment.json) & [metrics.json](metrics.json) package versions to match `pubspec.yaml` (`freezed_annotation: 3.1.0`, `json_annotation: 4.12.0`, `build_runner: 2.17.1`, `freezed: 4.0.3`, `json_serializable: 6.15.2`) and update `executedChecks` to reflect the real Round 4 results above (`checkFlutterVersion`, `flutterPubGet`, `buildRunnerCodegen`, `flutterAnalyze`, `flutterTest: 28/28`, `flutterBuildApkDebug: 502.3s` PASS; `adbDeviceIntegrationTest: BLOCKED`).
  2. Update `poc-results/S00-12/results-*.json` (`F01`–`F10`, `P08.7`, `P10.3`, `P10.4`, `P10.7`, `P10.13`) from `NOT_RUN` to actual observed results:
     - Keep ALL `decision` values `"PENDING"`.
     - Host/widget/contract/golden/APK gates (`F01`–`F04`, `F06` optional synthetic client test, `F07`–`F10`, `P08.7`, `P10.4`, `P10.7`) -> `"execution": "COMPLETE"` (honestly noting any physical device follow-up or Linux CI golden diff caveat in `limitations`).
     - Gates with explicit native Android device runtime criteria (`F05`, `P10.3`, `P10.13`) -> host criterion `"PASS"`, native Android device criterion `"BLOCKED"` (`adb devices` returned `0` devices), `"execution": "PARTIAL"`.
  3. Update [gate-register.json](../../docs/poc/gate-register.json): sync `execution` (`COMPLETE` / `PARTIAL`) while keeping **`P10.3` `"COMPLETE"` / `"ACCEPTED"` intact for `S00-01`**, and keeping all other `S00-12` gate `decision` values `"PENDING"`.
  4. Update [report.md](report.md), [pr-summary.md](pr-summary.md), [verification-summary.txt](logs/verification-summary.txt), [agy-review.md](agy-review.md), [CURRENT_TASK.md](../../docs/execution/CURRENT_TASK.md), [PROJECT_STATUS.md](../../docs/execution/PROJECT_STATUS.md), and [HANDOFF.md](../../docs/execution/HANDOFF.md) (checklist Phases 1–6 `[x]`/`[~]`, Phases 7–9 `[ ]` until reviewer validates) with exact commands and counts above.

### Next Action
Send `IR-S12-04` to `agy --model gemini-4-hydrogen-medium` (file-only edit) in `D:\azync-s00-12`, then run `node tools/validate_evidence.mjs`, `python tools/validate_handoff.py`, and `git diff --check` for final Round 5 approval.

---

## Round 5 Final Validation (`2026-12-07T08:27+07:00`, `INDEPENDENT_REVIEW`)
- **Overall Round 5 Verdict:** **`APPROVED FOR PHASE 8 LOCAL CHECKPOINT`** — `IR-S12-01`..`IR-S12-07` are all **`RESOLVED`**. Zero edits outside `S00-12` scope (`apps/mobile/`, `tests/fixtures/mobile/`, `poc-results/S00-12/`, `docs/decisions/OPEN_DECISIONS.md`, `docs/poc/gate-register.json`, `docs/sprints/sprint-00/`, `docs/execution/*`; `packages/database/`, `packages/security/`, `apps/api/`, `packages/contracts/`, `pnpm-lock.yaml` untouched).

### Checks Independently Executed After `IR-S12-04` Sync
| Command (in `D:\azync-s00-12`) | Exit Code | Observed Result |
|---|---|---|
| `node tools/validate_evidence.mjs` | `0` | `PASS: validated 13 PoC bundle(s) (68 results files) with 0 schema/link/secret errors.` |
| `python tools/validate_handoff.py` | `0` | `PASS: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows.` |
| `git diff --check` | `0` | Clean whitespace across all modified/untracked `S00-12` files |

### Remaining Limitations & Risks (Preserved Explicitly)
1. **Native Android Device / Emulator (`BLOCKED`):** `adb devices` returned `0` attached devices; `F05.native_android_os_kill_resume`, `P10.3.s00_12_android_device_integration_harness`, and `P10.13.native_android_device_runtime` remain `BLOCKED` and all gate `decision` fields remain `"PENDING"` for owner review.
2. **Cross-OS Golden Rendering Note (`P10.7`):** Golden PNGs (`today_shell_light.png`, `today_shell_dark.png`) were generated and passed on Windows 11 x64 (`390x844 @ 1.0x`); CI on `ubuntu-latest` (`.github/workflows/mobile.yml`) will test Linux font rasterization once pushed.
3. **Parallel Merge Coordination:** When `S00-15` (`feat/s00-15-security-deletion`) and `S00-12` (`feat/s00-12-mobile-arch`) merge sequentially into `main`, shared state files (`gate-register.json`, `backlog.*`, `docs/execution/*`) must be cleanly reconciled and CI re-run on the second PR before merge.

### Next Action
Commit local Phase 8 checkpoint on `feat/s00-12-mobile-arch` (`D:\azync-s00-12`, no push/merge without owner authorization) and await owner review (`Phase 9`).

---

## Round 6 Dual-OS Golden Baseline Update & CI Sync (`2026-12-07T10:42+07:00`, `INDEPENDENT_REVIEW`)
- **Trigger:** After PR `#41` (`51f1def`) passed `Affected Dependency Check`, `Lint/Typecheck/Evidence`, `Unit/Smoke`, `Gitleaks`, `Trivy`, `OSV`, `Workflow Linter`, and `ci-required`, Linux CI (`ubuntu-latest`) failed on `p10_7_golden_test.dart` due to deterministic `0.93%` (`3069px` / `3075px`) Windows-vs-Linux font/Skia rasterization diff. At `2026-12-07T08:34+07:00`, owner approved dual-OS golden baseline update and pushing back to PR `#41`.
- **Changes Verified:**
  - Renamed Windows baselines to `today_shell_{light,dark}_windows.png`.
  - Updated [p10_7_golden_test.dart](../../apps/mobile/test/goldens/p10_7_golden_test.dart) (`_goldenPlatformSuffix()`) preserving strict `0%`-tolerance `matchesGoldenFile('today_shell_{light,dark}_$suffix.png')`.
  - Generated & verified Linux baselines (`today_shell_light_linux.png`, `today_shell_dark_linux.png`) inside Debian Bookworm AMD64 Docker container (`Flutter 3.47.7`): `flutter analyze --no-fatal-infos` (`0` issues in `54.0s`), `flutter test --update-goldens test/goldens/p10_7_golden_test.dart` (`2/2`), `flutter test` (`28/28` PASS).
  - Re-verified locally on Windows 11 x64 (`apps/mobile`): `flutter analyze` (`0` issues in `19.6s`), `flutter test` (`28/28` PASS).
- **Verdict:** **`APPROVED FOR PR #41 PUSH`** (`node tools/validate_evidence.mjs`, `python tools/validate_handoff.py`, `git diff --check` re-run after doc updates).

---

## Round 7 — BlueStacks 5 Device Verification (`2026-12-09T03:25+07:00`, `INDEPENDENT_REVIEW`)
- **Trigger:** Owner selected **Option B** (`"bật bluestack để test nhé cũng là phương án B"`) to verify `S00-12` mobile harness and debug APK runtime on BlueStacks 5 Pie64 (`127.0.0.1:5555`, Android 9 / API 28, `x86_64`) on isolated branch `chore/s00-12-bluestacks-evidence` atop `origin/main` (`964f0dc`), without touching PR `#43` (`chore/s00-15-acceptance`).
- **Observed BlueStacks Execution (`task-4960`, `EXIT 0`, see [bluestacks-device-test-redacted.txt](logs/bluestacks-device-test-redacted.txt)):**
  - `Get-NetTCPConnection`: `127.0.0.1:5555` loopback-only (`OwningProcess: 5292`), `PING=ping`, `BOOT=1`, `ANDROID=9 SDK=28 ABI=x86_64`.
  - `flutter devices`: `SM G998B (mobile) • 127.0.0.1:5555 • android-x64 • Android 9 (API 28)`.
  - `flutter test integration_test/app_test.dart -d 127.0.0.1:5555 --no-pub --reporter=expanded`: `assembleDebug` `1006.2s`, APK install `69.0s`, **`00:48 +1: All tests passed!`**
  - `flutter build apk --debug --no-pub` (`213.3s`), `adb install -r` (`Success`), cold `am start -W` (`WaitTime: 20991`), `am force-stop com.azync.mobile`, relaunch `am start -W` (`WaitTime: 10627`), `mFocusedApp` & `mResumedActivity` `com.azync.mobile/.MainActivity`, `adb logcat -b crash -d` empty (`0` crashes).
  - Clean teardown: `HD-Player.exe` stopped in `finally`.
- **Gate Reconciliation (`decision` kept `"PENDING"` for owner acceptance):**
  - `P10.3` (`results-P10.3.json`) -> `"execution": "COMPLETE"` (`P10.3.s00_12_android_device_integration_harness`: `"PASS"`).
  - `P10.13` (`results-P10.13.json`, `gate-register.json`) -> `"execution": "COMPLETE"` for Android 9 / API 28 runtime (`P10.13.native_android_device_runtime`: `"PASS"`), noting API 33+ runtime `POST_NOTIFICATIONS` dialog belongs to `S00-13`.
  - `F05` (`results-F05.json`, `gate-register.json`) -> stays `"execution": "PARTIAL"` (honest): BlueStacks `am force-stop` + relaunch passed with `0` crashes, while cross-process task-draft persistence stays `"BLOCKED"` in `S00-12` (`InMemoryTaskStateStore` RAM-only `shortcut:` deferred to `S00-13`).
- **Verdict:** **`APPROVED FOR PHASE 8 LOCAL CHECKPOINT`** (re-verified `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check`, and `0` running `HD-Player` processes).
