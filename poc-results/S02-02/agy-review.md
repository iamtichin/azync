# S02-02 Self-Review (`SELF_REVIEW` — `Ponytail full`)

- **Task ID:** `S02-02`
- **Reviewer Role:** Self-review by implementer (`s02-02-mobile`; NOT independent review — independent review belongs to `@verifier` in `poc-results/S02-02/agent-review.md`).

## `ponytail-review` Priority Audit

1. **Correctness:**
   - Added debug-only `apps/mobile/android/app/src/debug/res/xml/network_security_config.xml` (`base-config cleartextTrafficPermitted="false"`, cleartext permitted strictly for `127.0.0.1` and `localhost` with `includeSubdomains="false"`) and wired `android:networkSecurityConfig="@xml/network_security_config"` in `src/debug/AndroidManifest.xml` without touching `src/main/AndroidManifest.xml`.
   - Updated `apps/mobile/lib/core/network/epoch_http_client.dart`: added `kDefaultApiBaseUrl` via `const String.fromEnvironment('AZYNC_API_BASE_URL', defaultValue: 'http://127.0.0.1:3000')`, raised `dioProvider` `receiveTimeout` to `30s`, added optional per-request `Duration? receiveTimeout` override on `getFenced` and all idempotent mutations, and added `putIdempotent` and `deleteIdempotent` with `F08` double-tap deduplication and `F03` stale-epoch fencing.
   - Added UTF-8 NFC Vietnamese copy in `apps/mobile/lib/core/l10n/{app_vi.arb,azync_localizations.dart}`, pure-Dart view-models (`profile_ui_models.dart`, `jobs_ui_models.dart`), and dual-platform adaptive screens for `LS-P01`–`P05` and `LS-J01`–`J02` reusing `AzyncSemanticColors`, `AzyncPrimitiveTokens`, `AzyncComponentTokens`, `AzyncAdaptiveAppBar`, `AzyncLabeledField`, `showAzyncAdaptiveOptionPicker`, `showAzyncAdaptiveDatePicker`, `showAzyncAdaptiveBottomSheet`, `showAzyncAdaptiveConfirmDialog`, `AzyncAdaptiveRefresh`, and `AzyncSkeletonPulse`.
2. **Safety:**
   - Synthetic-only tests, zero secrets, zero PII, zero new `pubspec.yaml` dependencies.
   - Release `src/main/AndroidManifest.xml` has zero global `usesCleartextTraffic="true"`.
   - `LS-P02` enforces `PopScope` unsaved-edit confirmation; `LS-J02` external URL callback never auto-marks `Applied`; `JobMatchSummaryUi` uses monochrome neutral text + icon + label (`0` red for Low / `0` violet for High).
   - Zero edits to `packages/*`, `apps/api/*`, `tests/*`, `mobile_contracts.dart`, `app_router.dart`, `account_settings_screen.dart`, `pubspec.yaml`, `pubspec.lock`, `docs/*`, or `agent-review.md`.
3. **Scale & Responsiveness:**
   - Verified zero overflow at `320dp` width x `1.6x` text scale + `300dp` keyboard inset across Light (`#FFFFFF`) and AMOLED Dark (`#000000`) on `TargetPlatform.android` (`>= 48dp` touch targets) and `TargetPlatform.iOS` (`>= 44pt` touch targets, `CupertinoSliverRefreshControl`), with `elevation: 0` throughout.
4. **Risky-Code Tests:**
   - TDD red-then-green suites in `s02_02_loopback_and_epoch_http_test.dart` (`6/6`) and `s02_02_profile_and_jobs_ui_test.dart` (`8/8`), plus full `pnpm mobile:test` (`104/104`, `0` golden changes/failures).
   - Round 2 remediation (`IR-S02-02-01` & `IR-S02-02-02`): added `location` filter chip + `query` preservation on `jobs_filter_all`; added shared monochrome `JobMatchSummaryBanner` on both `LS-J01` and `LS-J02`; removed `ProfileTargetLevel.mid` to align with `@azync/contracts`; added `contactEmail` (validated) & `phone` fields, `graduationYear` validation (`1970..2040`), `endDate >= startDate` validation + clear date buttons + `AzyncLabeledField` date wrappers on `LS-P04`/`LS-P05`; wrapped `profile_skill_evidence_chip_*` in `minTouchTargetFor(platform)`, added `Semantics` on `jobs_search_field`, added `PopScope` guards on `_SkillEditorSheet`/`_ProjectEditorSheet`/`_ExperienceEditorSheet`, wrapped empty states in `SingleChildScrollView`, and expanded widget tests (`FontLoader('BeVietnamPro')`, `PopScope` confirm + cancel, all 7 screens at `320dp x 1.6x + 300dp keyboard`).
5. **Speed & Lean:**
   - Reused existing adaptive controls and theme tokens with zero duplicated primitives.

## Unchecked / Skipped & Risks

- Physical iOS/macOS execution not run (verified via `TargetPlatform.iOS` widget tests on Windows).
- Linux Docker `flutter test` and live MuMu Player 12 `adb reverse tcp:3000 tcp:3000` runtime check are scheduled in downstream `S02-04`.
- `S02-02` screens are pure-Dart UI shells; Riverpod/GoRouter repository wiring is owned by `S02-03`.
