# S01-05 Independent Review (`INDEPENDENT_REVIEW` — `Ponytail full`)

- **Task ID:** `S01-05` (Task 1 of `docs/superpowers/plans/2026-12-25-space-drift-remediation.md`)
- **Branch / Workspace:** `feat/s01-space-remediation` (`D:\azync`, uncommitted working tree per Wave 1 brief)
- **Reviewer:** `verifier-6` (cold-context read-only reviewer; `SELF_REVIEW` by `s01-05-mobile` in `agy-review.md` NOT treated as independent review)
- **Date:** `2026-12-25` (Asia/Saigon)
- **Verdict:** **PASS** (0 unresolved findings after Round 2 remediation)

## 1. Diff & Connected-Caller Scope Inspected

- `apps/mobile/pubspec.yaml`, `apps/mobile/pubspec.lock`: `0` new dependencies (`git diff` empty).
- `apps/mobile/lib/core/theme/{primitive_tokens,semantic_tokens,component_tokens,app_theme}.dart`: Page `14` typography scale (`Body 15/22 w400`, `Display 32/40`..`Label Small 12/18`), `borderControl`, `surfaceSubtle`, `surfaceElevated`, `textMuted`, `brandContainer`/`brandOnContainer`, `navGlassFill` (`0xE0`, ~88% opacity), `inputRadius = 16`, `inputMinHeight = 56`, `agentCenterFabSize = 64`, `navGlassBlur = 16`, `motionFast/Normal/Standard/Slow`, `horizontalMarginForWidth`.
- `apps/mobile/lib/core/widgets/azync_adaptive_controls.dart`: `S01-05` shortcut comment removed; `AzyncLabeledField`, `AzyncAdaptiveAppBar`, `showAzyncAdaptiveBottomSheet` (`surfaceElevated`, `elevation: 0`).
- `apps/mobile/lib/features/forms/form_registry.dart` & `apps/mobile/lib/core/l10n/{app_vi.arb,azync_localizations.dart}`: external persistent labels via `AzyncLabeledField` (`decoration.labelText == null`), localized validation/status templates.
- `apps/mobile/lib/features/shell/{azync_shell_scaffold,root_task_overlay}.dart` & `apps/mobile/lib/core/brand/azync_lockup.dart`: `64x64` `brandAccent` center orb with Page `22` Robot Mascot (`AzyncAgentMascotAvatar(size: 56)`), `BackdropFilter` (`blur 16`, `navGlassFill`) with `A11Y-08` solid `surfaceElevated` + `borderControl` fallback on `highContrast || accessibleNavigation || disableAnimations`, bottom nav hidden when `viewInsets.bottom > 0`, iOS `brandContainer` capsule without `InkWell` vs Android active indicator + `InkWell`, `labelSmall` nav labels.
- `apps/mobile/android/app/src/main/res/mipmap-anydpi-v26/ic_launcher{,_round}.xml`: `<monochrome android:drawable="@drawable/ic_launcher_foreground" />` added.
- Connected callers: `apps/mobile/lib/core/router/app_router.dart` (5-branch `AzyncShellScaffold` wiring intact; `_HomeBranchScreen` placeholder layout outside `S01-05` scope), `tests/unit/s00-16-observability-acceptance.spec.ts` (`P10.4` / `P10.7` contract & golden PNG integrity intact).
- Docs & goldens: `docs/design/DESIGN_HANDOFF.md`, `docs/sprints/sprint-01/{BACKLOG.md,tasks/S01-05.md}`, `apps/mobile/test/goldens/today_shell_{light,dark}_{windows,linux}.png`, `apps/mobile/test/{s01_02_design_system_brand_shell_test,s01_05_space_adaptive_parity_test}.dart`, `poc-results/S01-05/{report,agy-review}.md`.

## 2. Findings & Remediation Log

| ID | Severity | Finding | Resolution |
|---|---|---|---|
| `IR-1` | Blocking | `apps/mobile/test/s01_05_space_adaptive_parity_test.dart:3` had `unnecessary_import` (`package:flutter/cupertino.dart`), causing `flutter analyze` to exit `1` (`1 issue found`). | **Resolved** — removed unused import; re-ran `flutter analyze` (`No issues found!`, exit `0`). |
| `IR-2` | Blocking | `AzyncAdaptiveAppBar` and `showAzyncAdaptiveBottomSheet` (`azync_adaptive_controls.dart:157,195`) were newly added public APIs with 0 callers and 0 tests. | **Resolved** — added iOS (`TargetPlatform.iOS`) & Android (`TargetPlatform.android`) widget tests in `s01_05_space_adaptive_parity_test.dart` verifying `centerTitle`, `elevation: 0`, and `surfaceElevated` modal sheets. |

## 3. Independent Verification Commands & Observed Results

- `cd D:\azync\apps\mobile; flutter analyze`: **PASS** (`No issues found! (ran in 17.1s)`, exit `0`).
- `cd D:\azync\apps\mobile; flutter test` (Windows, no `--update-goldens`): **PASS** (`56/56` — `All tests passed!`, exit `0`).
- `pnpm exec vitest run tests/unit/s00-16-observability-acceptance.spec.ts`: **PASS** (`6/6` passed, exit `0`; `mobile_contracts.dart` and golden PNGs unchanged).
- `docker ps -a`: **PASS** (`0` leftover `flutter-android` / Testcontainers containers).

---

# S01-05.2 Independent Review (`INDEPENDENT_REVIEW` — `Ponytail full`)

- **Task ID:** `S01-05.2` (Native & Adaptive Hardening Pass, pre-`S01-03`)
- **Branch / Workspace:** `feat/s01-space-remediation` (`D:\azync`, uncommitted working tree atop `f7b7944`)
- **Reviewer:** `verifier-7` (`Gemini Carbon (High)`, cold-context read-only reviewer; `SELF_REVIEW` by `s01-05-native` in `agy-review.md` NOT treated as independent review)
- **Date:** `2026-12-25` (Round 1) / `2026-12-26T14:12+07:00` (Round 2, Asia/Saigon)
- **Verdict:** **PASS** (`0` unresolved findings after Round 2 verification; ready for Phase 8 local checkpoint & Phase 9 owner review)

## 1. Diff & Connected-Caller Scope Inspected

- **Dependency & boundary lock:** `git diff apps/mobile/pubspec.yaml apps/mobile/pubspec.lock` is empty (`0` new packages); `0` backend, DB, or `@azync/contracts` edits; `paidProviderCalls: 0`.
- **Android Predictive Back & edge-to-edge system bars:**
  - `apps/mobile/android/app/src/main/AndroidManifest.xml`: `android:enableOnBackInvokedCallback="true"` declared on `<application>` alongside `MainActivity : FlutterActivity()` (`compileSdk = flutter.compileSdkVersion`).
  - `apps/mobile/lib/main.dart`: `WidgetsFlutterBinding.ensureInitialized()` + `SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge)` scoped strictly to `main()`, keeping `MainApp` side-effect-free for widget tests.
  - `apps/mobile/lib/app.dart`: `MaterialApp.router` `builder` wraps `RootTaskOverlay` in `AnnotatedRegion<SystemUiOverlayStyle>` switching dynamically on `Theme.of(context).brightness` (`Light`: `statusBarColor: Colors.transparent`, `statusBarIconBrightness: Brightness.dark`, `statusBarBrightness: Brightness.light`, `systemNavigationBarColor: #FFFFFF`, `systemNavigationBarIconBrightness: Brightness.dark`; `AMOLED Dark`: `statusBarColor: Colors.transparent`, `statusBarIconBrightness: Brightness.light`, `statusBarBrightness: Brightness.dark`, `systemNavigationBarColor: #000000`, `systemNavigationBarIconBrightness: Brightness.light`).
- **Native Cupertino font separation:** `apps/mobile/lib/core/theme/app_theme.dart` removes `fontFamily: 'BeVietnamPro'` from `cupertinoOverrideTheme.textTheme.textStyle` (`fontFamily == null`) while keeping `BeVietnamPro` on app `TextTheme`.
- **Adaptive controls (`apps/mobile/lib/core/widgets/azync_adaptive_controls.dart`):**
  - `showAzyncAdaptiveOptionPicker<T>`: `_CupertinoOptionPickerSheet<T>` (`StatefulWidget` owning & disposing `FixedExtentScrollController` on widget unmount) inside `showAzyncAdaptiveBottomSheet` on iOS/macOS vs `>= 48dp` Material bottom sheet list on Android.
  - `showAzyncAdaptiveDatePicker`: `DateUtils.dateOnly`-normalized range & clamping, `CupertinoDatePicker` in `showAzyncAdaptiveBottomSheet` on iOS/macOS vs Material `showDatePicker` on Android.
  - `AzyncAdaptiveRefresh`: `CustomScrollView` + `BouncingScrollPhysics` + `CupertinoSliverRefreshControl` on iOS/macOS vs `RefreshIndicator` + `CustomScrollView` on Android.
  - `AzyncSkeletonPulse`: `1200ms` `0.65 <-> 1.0` `Tween.chain(CurveTween(curve: Curves.easeInOut)).animate(_controller)` (`_controller.dispose()` on unmount), collapsing cleanly to static `Opacity(opacity: 0.82)` when `MediaQuery.maybeDisableAnimationsOf(context) == true`.
- **Adaptive form controls (`apps/mobile/lib/features/forms/form_registry.dart` + `apps/mobile/lib/core/l10n/{app_vi.arb,azync_localizations.dart}`):**
  - `boolean`/`confirm`: `SwitchListTile` completely removed; bordered `minTouchTargetFor(platform)` container wrapping `AzyncAdaptiveSwitch` (`GestureDetector` without `InkWell` on Apple vs `InkWell` on Android).
  - `select`/`single_choice`: Apple `Semantics(button: true)` + `Key('form_select_<fieldId>')` trigger opening `showAzyncAdaptiveOptionPicker` (`CupertinoPicker`) vs Android `DropdownButtonFormField<String>(isExpanded: true)`.
  - `date` & `date_range`: direct ISO `YYYY-MM-DD` typing preserved alongside `>= 44pt/48dp` trailing `IconButton`s (`form_date_picker_btn_<id>`, `form_date_range_start_picker_btn_<id>`, `form_date_range_end_picker_btn_<id>`) synced with `TextEditingController` & `_answers`, strict `_isValidIsoCalendarDate` guard in `_parseIsoDate`, and `didUpdateWidget` + `dispose()` controller/state cleanup.
- **Responsive 5-tab bottom navigation fallback (`apps/mobile/lib/features/shell/azync_shell_scaffold.dart`):**
  - `LayoutBuilder` measures all 5 tab labels with `TextPainter` (`labelSmall` `FontWeight.w700` at active `MediaQuery.textScalerOf(context)`, disposed in `try/finally`) against exact inner slot width `((maxWidth - 2*space12 - 2*space4 - 2*hairlineBorderWidth) / 5)` (`71.2dp` at `390dp` >= `70.24px` bundled `BeVietnamPro-Bold.ttf` `'Workspace'` at `1.0x`), switching automatically to horizontal-scroll `Key('nav_pill_scroll_fallback')` preserving all 5 `nav_item_*` full labels without `TextOverflow.ellipsis` and `>= 44pt/48dp` touch targets under narrow/high-scale constraints (`320dp x 2.0x`).
- **Connected callers & goldens inspected:** `apps/mobile/lib/core/router/app_router.dart`, `tests/unit/s00-16-observability-acceptance.spec.ts`, `apps/mobile/test/goldens/p10_7_golden_test.dart`, `apps/mobile/test/goldens/today_shell_{light,dark}_{windows,linux}.png`, `apps/mobile/test/f04_p10_4_contracts_forms_test.dart`, `apps/mobile/test/s01_02_design_system_brand_shell_test.dart`, `apps/mobile/test/f09_f10_p08_7_p10_13_platform_test.dart`, `apps/mobile/test/s01_05_space_adaptive_parity_test.dart`, and `poc-results/S01-05/{agy-review,report,pr-summary}.md`.

## 2. Findings & Remediation Log (`ponytail-review`: correctness -> safety -> scale -> risky-code tests -> speed -> lean)

| ID | Severity | File / Line | Finding & Concrete Failure Case | Resolution (Verified in Round 2) | Status |
|---|---|---|---|---|---|
| `IR-1-1` | Must fix (Correctness / Scale) | `apps/mobile/lib/features/shell/azync_shell_scaffold.dart:54-100, 407-411` | `LayoutBuilder` measured `labelSmall` (`w400`, `67.30px` for `'Workspace'`) against `71.6dp` while `_ShellNavItem` rendered selected labels at `w700` (`70.24px` in `BeVietnamPro-Bold.ttf`) inside `63.2dp` (`390dp`), truncating `"Workspace"` to `"Workspa…"` without triggering `nav_pill_scroll_fallback`. | `_ShellNavItem` non-overflow horizontal padding set to `space0`, `maxLabelWidth` accounts for `2 * hairlineBorderWidth` (`71.2dp` at `390dp` >= `70.24px`), and `TextPainter` measures `FontWeight.w700`. | `RESOLVED` |
| `IR-1-2` | Must fix (Correctness) | `apps/mobile/lib/features/forms/form_registry.dart:241-252`, `apps/mobile/lib/core/widgets/azync_adaptive_controls.dart:407-412, 452-469` | `_parseIsoDate` called `DateTime.tryParse` without `_isValidIsoCalendarDate` (`'2026-02-30'` overflowed to `'2026-03-02'`), and `showAzyncAdaptiveDatePicker` did not strip time-of-day via `DateUtils.dateOnly`. | `_parseIsoDate` validates `AdaptiveFormController._isValidIsoCalendarDate(trimmed)` before constructing `DateTime(y, m, d)`, and `showAzyncAdaptiveDatePicker` normalizes `effectiveFirst`, `effectiveLast`, `rawInitial`, and `selectedDate` with `DateUtils.dateOnly`. | `RESOLVED` |
| `IR-1-3` | Must fix (Safety / Lifecycle Leaks) | `apps/mobile/lib/core/widgets/azync_adaptive_controls.dart:323-337, 568-571, 620-721`, `apps/mobile/lib/features/shell/azync_shell_scaffold.dart:67-80, 223-310`, `apps/mobile/lib/features/forms/form_registry.dart:195-231` | (1) `FixedExtentScrollController` disposed in `finally` before `CupertinoModalPopupRoute` exit animation finished; (2) `TextPainter`s undisposed and `pillContainer`/`pillSurface` built unconditionally; (3) undisposed `CurvedAnimation`; (4) missing `didUpdateWidget` controller/state cleanup on `AdaptiveFormView`. | (1) `_CupertinoOptionPickerSheet` owns/disposes `FixedExtentScrollController` in `State.dispose()`; (2) `measureWidth` disposes `TextPainter` in `try/finally` and builds `pillContainer`/`pillSurface` only when needed; (3) replaced `CurvedAnimation` with `Tween.chain(CurveTween(...)).animate(_controller)`; (4) added `didUpdateWidget` disposing/resetting controllers & state on `formId`/`revision`/removed-field changes. | `RESOLVED` |
| `IR-1-4` | Must fix (Risky-Code Tests) | `apps/mobile/test/s01_05_space_adaptive_parity_test.dart:580-618, 699-956` | Android `showAzyncAdaptiveOptionPicker` sheet branch had 0 tests; date picker test pre-populated text before confirming without scrolling and skipped `date_range` picker buttons & Android `DatePickerDialog` confirmation; switch test lacked tap-toggle assertion. | Added Android `showAzyncAdaptiveOptionPicker` test, empty-field iOS/Android `date` & `date_range` (`start` + `end`) picker confirmation tests (plus `'2026-02-30'` invalid-text guard), `didUpdateWidget` revision-reset test, and `form_switch_ready` `false -> true -> false` toggle test (`69/69` tests). | `RESOLVED` |
| `IR-1-5` | Should fix (Workspace Hygiene) | `apps/mobile/.dart_tool/package_config.json` | Bind-mounted Linux Docker `flutter pub get` overwrote `.dart_tool/package_config.json` with `/root/.pub-cache` paths when run after Windows checks. | Linux Docker verification (`69/69`) executed before Windows `flutter pub get --offline`, `flutter analyze`, and Windows `flutter test` (`69/69`), leaving host Windows package config clean. | `RESOLVED` |

## 3. Round 2 Independent Verification Commands & Observed Results

- `git -C D:\azync diff apps/mobile/pubspec.yaml apps/mobile/pubspec.lock`: **PASS** (empty diff, `0` new dependencies, exit `0`).
- `cd D:\azync\apps\mobile; flutter analyze`: **PASS** (`No issues found! (ran in 98.7s)`, exit `0`).
- `cd D:\azync\apps\mobile; flutter test --concurrency=2` (Windows, no `--update-goldens`): **PASS** (`69/69` — `All tests passed!`, including `p10_7_golden_test.dart` `2/2`, exit `0`).
- `pnpm exec vitest run tests/unit/s00-16-observability-acceptance.spec.ts`: **PASS** (`6/6` passed in `7.38s`, exit `0`).
- `python tools/validate_handoff.py`: **PASS** (`22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows`, exit `0`).
- `pnpm poc:validate`: **PASS** (`validated 19 PoC bundle(s) (95 results files) with 0 schema/link/secret errors`, exit `0`).
- `git -C D:\azync diff --check`: **PASS** (`0` whitespace/EOF issues across all modified files, exit `0`).
- `docker ps -a`: **PASS** (`0` leftover `flutter-android` / Testcontainers containers).

## 4. Unchecked / Skipped Items & Residual Risks (`Ponytail full`)

- **Device & accessibility runtime (`PAUSED` by owner `2026-12-25`):** BlueStacks 5 `Pie64` Android runtime smoke, manual Android TalkBack walkthrough, Android 13+ (`API 33+`) live Predictive Back gesture animation, and physical iOS/macOS VoiceOver/Cupertino device testing were not executed in this pass (`TargetPlatform.iOS` & `TargetPlatform.android` verified via headless widget + Windows/Linux golden tests; device checks carry forward to `S01-04` / `REL-01`).
- **Placeholder screen replacement (`S01-03` scope):** `apps/mobile/lib/core/router/app_router.dart` retains the Sprint 00 `_HomeBranchScreen` demo harness until `S01-03` mounts `LS-E01..E04` and `LS-P06`.
