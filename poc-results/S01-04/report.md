# S01-04 Sprint 01 Integrated Acceptance Report

- **Task:** `S01-04` (Sprint 01 Wave `01.3`)
- **Branch:** `feat/s01-space-remediation` (base `336deba`)
- **Timestamp:** `2026-12-26T16:33+07:00`
- **Status:** `READY_FOR_INDEPENDENT_REVIEW` (pending `verifier-9` / `agent-review.md` and owner acceptance)
- **Paid provider calls:** `0` (`paidProviderCalls: 0`, synthetic-only)
- **New dependencies:** `0` (`package.json`, `pnpm-lock.yaml`, `apps/mobile/pubspec.yaml`, `apps/mobile/pubspec.lock` untouched)

## 1. Scope & Acceptance Coverage

| Gate / Target | Coverage & Evidence | Result |
|---|---|---|
| `E2E-01`, `E2E-02` / `LV-01`, `E2E-10` / `LV-21` | `tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts` (Track `s01-04-e2e`, board `#327`) against Testcontainers `postgres:18.7` (`api_runtime` `NOBYPASSRLS`, 22-table `FORCE RLS`) | **PASS** (`3/3` in `51.25s`, `0` leftover containers) |
| `LV-20`, `UI-01..13`, `A11Y-01..12`, `BRAND-01..12` | `apps/mobile/test/s01_04_lv20_a11y_responsive_test.dart` (`FontLoader('BeVietnamPro')`, `[320, 360, 393, 430]` × `[1.0, 1.3, 1.6]` × `TargetPlatform.{android,iOS}` × Light/Dark + `300dp` keyboard inset on `E01, E02, E04, E03B, E03C, A04`, authenticated `LS-P06` rendering `settings_account_summary_tile`, `>= 48dp` Android / `>= 44pt` iOS including `AzyncAdaptiveSwitch` & `nav_item_*`, WCAG `>= 4.5:1` / `>= 3.0:1`, `BRAND-07`, `PopScope` Cancel+Confirm on `E03B, E03C, A04`) | **PASS** (`6/6` tests in `s01_04_lv20_a11y_responsive_test.dart`, included in `90/90` mobile tests) |
| Dual-OS `0%`-Tolerance Visual Goldens | `apps/mobile/test/goldens/s01_04_entry_brand_golden_test.dart` (`393x852 @ 1.0x`, `FontLoader('BeVietnamPro')`, crisp Vietnamese diacritics, `e01_sign_in_{light,dark}_{windows,linux}.png`, `e03_welcome_{light,dark}_{windows,linux}.png`, `h01_shell_{light,dark}_{windows,linux}.png`) + `p10_7_golden_test.dart` | **PASS** (`90/90` in Linux Docker `3.47.7` without `--update-goldens`, `0` leftover containers; `90/90` on Windows `3.47.7` without `--update-goldens`) |
| Live Android Device (`MEmu Player 127.0.0.1:21503`) | `tools/bluestacks-dev.mjs` (`--device`, `AZYNC_ANDROID_DEVICE`, automatic `127.0.0.1:21503` loopback-verified warm-session fallback), `apps/mobile/integration_test/app_test.dart` (real `FlutterSecureStorageTokenStore` + `SyntheticDioAdapter`: sign-in -> `E03..E03C` -> cold-restart resume at `E03D` -> `E03F` -> `LS-H01` 5-tab -> `LS-P06` Light/Dark toggle -> sign out) | **PASS** (`mobile:bs:ensure` warm loopback, `mobile:bs:test` `1/1` in `19s`, `mobile:bs:smoke` `am force-stop`/relaunch `0` crashes; `poc-results/S01-04/logs/memu-s01-verification-redacted.txt`) |
| Runner & Contract Regression | `tests/unit/bluestacks-dev.spec.ts` + `tests/unit/s00-16-observability-acceptance.spec.ts`, `node tools/check-flutter-version.mjs`, `pnpm mobile:analyze`, `git diff --check` | **PASS** (`12/12` Vitest unit tests, `3.47.7` SDK match, `0` analyzer issues, `git diff --check` exit `0`) |

## 2. Exact Observed Command Results

- `docker run --rm -v "${PWD}:/workspace" -w /workspace/apps/mobile ghcr.io/gmeligio/flutter-android:3.47.7 bash -c "git config --global --add safe.directory /workspace && flutter pub get && flutter test --concurrency=2"`: exit `0`, `+90: All tests passed!` (without `--update-goldens`), `docker ps -a --filter "ancestor=ghcr.io/gmeligio/flutter-android:3.47.7"` = `0` containers.
- `cd apps/mobile && flutter pub get --offline && flutter analyze && flutter test --concurrency=2`: `flutter analyze` `No issues found! (ran in 10.2s)`; `flutter test --concurrency=2` `+90: All tests passed!` (without `--update-goldens`).
- `pnpm mobile:bs:ensure`: `MEmu Player ready (127.0.0.1:21503, loopback-verified, warm session reused).`
- `pnpm mobile:bs:test -- --timeout-ms 300000`: `00:18 +1: All tests passed!` on `127.0.0.1:21503` (`MODEL=G011A ANDROID=9 SDK=28 ABI=x86_64 BOOT=1`).
- `pnpm mobile:bs:smoke -- --timeout-ms 300000`: `BlueStacks smoke PASS (com.azync.mobile/.MainActivity relaunched cleanly after force-stop; 0 crashes).` (`logcat -b crash -d`: `0` lines).
- `pnpm exec vitest run tests/unit/bluestacks-dev.spec.ts tests/unit/s00-16-observability-acceptance.spec.ts`: `2 passed (2)`, `12 passed (12)` in `4.91s`.
- `node tools/check-flutter-version.mjs`: `Flutter SDK check PASS: 3.47.7 (matches apps/mobile/pubspec.yaml)`.
- `git diff --check`: exit `0`.

## 3. Limitations & Risks

- **Honest platform runtime:** Android verified on Windows MEmu Player (`127.0.0.1:21503`, Android 9 / API 28, `x86_64`); iOS adaptive fidelity (`TargetPlatform.iOS` `>= 44pt`, Cupertino dialogs/pickers/switches) verified in Flutter widget tests only (no physical iOS/macOS runtime).
- **In-app `SyntheticDioAdapter` in `integration_test/app_test.dart`:** Exercises real `FlutterSecureStorageTokenStore` (`EncryptedSharedPreferences`) and `GoRouter` / `AccountEpoch` state transitions on MEmu without live API server calls (`paidProviderCalls: 0`); live backend + PostgreSQL `18.7` `22`-table `FORCE RLS` verified separately in `tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts` (`3/3`).
- **`API 33+` runtime permission dialog & TalkBack:** Deferred to pre-`REL-01` per `docs/design/ACCESSIBILITY_AND_LOCALIZATION.md`.
