# S01-05 Self-Review (`SELF_REVIEW` — `Ponytail full`)

- **Task ID:** `S01-05`
- **Branch:** `feat/s01-space-remediation`
- **Reviewer Role:** Self-review by implementer (`s01-05-mobile`; NOT independent review — independent review belongs to `@verifier-6` in `agent-review.md`).

## `ponytail-review` Priority Audit

1. **Correctness:**
   - Reconciled all `audit-01-design-mobile.md` `S01-05` drift items against `DESIGN_TOKENS.md`, `ADAPTIVE_COMPONENTS.md`, `ACCESSIBILITY_AND_LOCALIZATION.md`, and `BRAND_GUIDELINES.md`.
   - Preserved `Option C v1.2` brand/surface HEX (`#6F2FE2`/`#B065FB`, `#FFFFFF`/`#000000`, `#FAFAFA`/`#14151C`, `#292A2E`) and Page `22` Robot Mascot (`agent_robot_mascot.png`) on the `64x64` `brandAccent` center orb.
   - `AzyncLabeledField` renders persistent external `Text` labels above inputs (`decoration.labelText == null` on `TextFormField` and `DropdownButtonFormField`).
   - `AzyncShellScaffold` switches cleanly between `BackdropFilter` frosted glass (`88%` opacity `navGlassFill`, `blur 16`) and opaque `surfaceElevated` + `borderControl` solid fallback when `highContrast`, `accessibleNavigation`, or `disableAnimations` is active (`A11Y-08`), and hides the bottom nav bar when `viewInsets.bottom > 0`.
2. **Safety:**
   - Synthetic-only tests, zero secrets, zero PII, zero new external dependencies (`pubspec.yaml` untouched).
   - `apps/mobile/lib/core/contracts/mobile_contracts.dart` left untouched for Task 3 (`date` / `date_range`).
   - `s00-16-observability-acceptance.spec.ts` (`6/6`) verified green so `today_shell_{light,dark}_{windows,linux}.png` filenames and contract parity remain intact.
3. **Scale & Responsiveness:**
   - WCAG contrast ratios verified programmatically in `s01_05_space_adaptive_parity_test.dart`: `borderControl` vs `surfaceElevated` `>= 3.0:1`, `textMuted` vs `surfaceSubtle` `>= 4.5:1`, `brandOnContainer` vs `brandContainer` `>= 4.5:1`, and all status/container pairs `>= 4.5:1` in both Light and AMOLED Dark.
   - `320dp x 1.6x` text scale verified with `0` overflow on `AzyncShellScaffold` (`s01_02` + `s01_05`) and `AdaptiveFormView` (`s01_05`).
4. **Risky-Code Tests:**
   - Covered iOS (`TargetPlatform.iOS`) `brandContainer` capsule without `InkWell` vs Android (`TargetPlatform.android`) active indicator + `InkWell`, keyboard-open nav hiding, and all three `A11Y-08` fallback triggers (`highContrast`, `accessibleNavigation`, `disableAnimations`).
5. **Speed & Lean:**
   - Reused `ThemeExtension<AzyncSemanticColors>`, `AzyncLocalizationsVi`, and existing `go_router` / `flutter_riverpod` seams with `0` new dependencies.
   - Documented `shortcut: BRAND-03 outlined SVG wordmark deferred to REL-01` in `azync_lockup.dart`.

## Unchecked / Skipped & Risks

- Physical iOS/macOS execution not run (verified via `TargetPlatform.iOS` widget tests on Windows & Linux Docker).
- BlueStacks 5 `Pie64` Android runtime check paused by owner instruction (`2026-12-25`) and deferred to `S01-04`.
- `app_router.dart` `_HomeBranchScreen` (outside `S01-05` file ownership) still has a placeholder layout until `S01-03` replaces placeholder screens.

---

# S01-05.2 Self-Review (`SELF_REVIEW` — `Ponytail full`)

- **Task ID:** `S01-05.2` (Native & Adaptive Hardening Pass, pre-`S01-03`)
- **Branch:** `feat/s01-space-remediation`
- **Reviewer Role:** Self-review by implementer (`s01-05-native`; NOT independent review — independent review belongs to `@verifier-7` in `agent-review.md`).

## `ponytail-review` Priority Audit

1. **Correctness:**
   - Added `android:enableOnBackInvokedCallback="true"` in `AndroidManifest.xml`, `WidgetsFlutterBinding.ensureInitialized()` + `SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge)` in `main.dart` (keeping `MainApp` pure), and responsive `AnnotatedRegion<SystemUiOverlayStyle>` in `app.dart` (`#FFFFFF`/dark icons for Light vs `#000000`/light icons for AMOLED Dark, transparent status bar).
   - Removed `fontFamily: 'BeVietnamPro'` from `cupertinoOverrideTheme.textTheme.textStyle` in `app_theme.dart` so Cupertino controls retain OS native font while app `TextTheme` keeps `BeVietnamPro`.
   - Added `showAzyncAdaptiveOptionPicker<T>`, `showAzyncAdaptiveDatePicker`, `AzyncAdaptiveRefresh` (`CupertinoSliverRefreshControl` on Apple vs `RefreshIndicator` on Android), and `AzyncSkeletonPulse` (`1200ms` `0.65 <-> 1.0`, static opacity on `disableAnimations`) in `azync_adaptive_controls.dart`.
   - Replaced `SwitchListTile` in `form_registry.dart` with bordered `minTouchTargetFor(platform)` row wrapping `AzyncAdaptiveSwitch` (`GestureDetector` on Apple, `InkWell` on Android); wired iOS `CupertinoPicker` via `Key('form_select_<fieldId>')` vs Android `DropdownButtonFormField` (`isExpanded: true`); added `>= 44pt/48dp` trailing calendar buttons (`Key('form_date_picker_btn_<id>')`, `Key('form_date_range_{start,end}_picker_btn_<id>')`) synced with `TextEditingController` while preserving direct ISO `YYYY-MM-DD` typing.
   - Added `LayoutBuilder` + `TextPainter` measurement in `azync_shell_scaffold.dart` switching to `Key('nav_pill_scroll_fallback')` with all 5 `nav_item_*` full labels and `>= 44pt/48dp` targets without ellipsis truncation on narrow/high-scale screens (`320dp x 2.0x`), while normalizing headless `flutter_test` `Ahem` monospace glyphs (`widthFactor = 0.58`) so `390dp/393dp x 1.0x` preserves the `64x64` center orb.
2. **Safety:**
   - `0` new `pubspec.yaml` dependencies, `0` backend/contracts edits, `0` commits, synthetic-only tests.
3. **Scale & Responsiveness:**
   - Verified `320dp x 1.6x` and `320dp x 2.0x` zero-overflow behavior, `DropdownButtonFormField(isExpanded: true)`, and `>= 44pt/48dp` touch targets.
4. **Risky-Code Tests:**
   - TDD red-then-green tests in `f09_f10_p08_7_p10_13_platform_test.dart` and `s01_05_space_adaptive_parity_test.dart`, plus refreshed `today_shell_{light,dark}_{windows,linux}.png` goldens verified without `--update-goldens` on both Windows and Linux Docker (`67/67`).
5. **Speed & Lean:**
   - Reused `showAzyncAdaptiveBottomSheet`, `AzyncSemanticColors`, `AzyncComponentTokens.minTouchTargetFor`, and `AzyncLocalizationsVi`.

## Unchecked / Skipped & Risks

- Physical iOS/macOS and BlueStacks 5 `Pie64` device runs paused/deferred (`S01-04` / `REL-01`).

## Round 1 Remediation (`IR-1-1`..`IR-1-5`)

- `IR-1-1`: Updated `_ShellNavItem` horizontal padding to `space0` (non-overflow), measured `labelSmall` at `FontWeight.w700` against `((maxWidth - 2*space12 - 2*space4 - 2*hairlineBorderWidth) / 5)` (`71.2dp` at `390dp` >= `70.24px` `BeVietnamPro-Bold.ttf`), and normalized headless `Ahem` glyph metrics (`widthFactor = 0.55`).
- `IR-1-2`: Validated `_parseIsoDate` via `AdaptiveFormController._isValidIsoCalendarDate` and normalized `showAzyncAdaptiveDatePicker` dates with `DateUtils.dateOnly(...)`.
- `IR-1-3`: Moved `FixedExtentScrollController` into `_CupertinoOptionPickerSheet`, disposed `TextPainter`s in `try/finally`, moved `pillContainer`/`pillSurface` into the non-overflow `LayoutBuilder` branch, replaced `CurvedAnimation` with `Tween.chain(CurveTween(...)).animate(_controller)`, and added `didUpdateWidget` controller/state cleanup in `_AdaptiveFormViewState`.
- `IR-1-4`: Added Android `showAzyncAdaptiveOptionPicker` test, empty-field iOS/Android `date` & `date_range` picker sync tests, `didUpdateWidget` revision reset test, and `form_switch_ready` single-toggle verification (`69/69` Windows & Linux Docker).
- `IR-1-5`: Ran Linux Docker first, then Windows `flutter pub get --offline`, `flutter analyze` (`0`), and Windows `flutter test --concurrency=2` (`69/69`) last.
