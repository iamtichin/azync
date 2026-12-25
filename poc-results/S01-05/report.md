# S01-05 Verification Report — Space Design Authority Reconciliation & Adaptive Parity

- **Task ID:** `S01-05` (Task 1 of `docs/superpowers/plans/2026-12-25-space-drift-remediation.md`)
- **Branch:** `feat/s01-space-remediation`
- **Date:** `2026-12-25` (Asia/Saigon)
- **Implementer:** `s01-05-mobile` (`Ponytail full`, Flutter `3.47.7`)

## 1. Summary of Changes

1. **3-Layer Design Tokens & Page 14 Typography (`apps/mobile/lib/core/theme/`):**
   - `primitive_tokens.dart`: Added `space0`, `space40`, `space48`, `space64`, `surfaceLightSubtle`, `surfaceDarkSubtle`, `surfaceDarkElevated`, `borderControlLight` (`#858994`), `borderControlDark` (`#777C87`), `textMutedLight/Dark`, `brandOnPrimaryDark`, `brandContainerLight/Dark`, `brandOnContainerLight/Dark`, `warning*`, `info*`, `successContainer*`, and `errorContainer*`. Preserved `Option C v1.2` brand/surface HEX (`#6F2FE2`/`#B065FB`, `#FFFFFF`/`#000000`, `#FAFAFA`/`#14151C`, `#292A2E`).
   - `semantic_tokens.dart`: Added `surfaceSubtle`, `surfaceElevated`, `borderControl`, `textMuted`, `brandOnPrimary`, `brandContainer`, `brandOnContainer`, `statusSuccessContainer`, `statusWarning`, `statusWarningContainer`, `statusErrorContainer`, `statusInfo`, `statusInfoContainer`, and `navGlassFill` (`88%` opacity `0xE0` over `95%` base + `5%` `brandAccent`).
   - `component_tokens.dart`: Reconciled `inputRadius = 16`, `inputMinHeight = 56`, `agentCenterFabSize = 64`, `navGlassBlur = 16`, `motionFast = 150ms`, `motionNormal = 200ms`, `motionStandard = 200ms`, `motionSlow = 350ms`, and `horizontalMarginForWidth(double width)`.
   - `app_theme.dart`: Locked Page `14` `TextTheme` (`displayLarge 32/40 w600`, `headlineLarge 28/36 w600`, `headlineMedium 24/32 w600`, `headlineSmall 20/28 w600`, `titleMedium 18/26 w600`, `bodyLarge 15/22 w400`, `bodyMedium 15/22 w400`, `bodySmall 14/20 w400`, `labelLarge 14/20 w500`, `labelSmall 12/18 w400`), bound `inputDecorationTheme.enabledBorder` and `outlinedButtonTheme.side` to `semantic.borderControl`, and aligned `cupertinoOverrideTheme.textTheme.textStyle` (`fontSize: 15`).
2. **Adaptive Controls & External Labels (`azync_adaptive_controls.dart`, `form_registry.dart`, `l10n/`):**
   - Removed the `// shortcut: ... (S01-05)` header in `azync_adaptive_controls.dart`.
   - Added `AzyncLabeledField`, `AzyncAdaptiveAppBar`, and `showAzyncAdaptiveBottomSheet` (`surfaceElevated` solid fill, `elevation: 0`).
   - Refactored `form_registry.dart` to render external persistent labels via `AzyncLabeledField` (`decoration.labelText == null`) and localized validation/status templates in `app_vi.arb` / `azync_localizations.dart`.
3. **Adaptive 5-Tab Shell, Lockup, Overlay & Android Monochrome (`azync_shell_scaffold.dart`, `azync_lockup.dart`, `root_task_overlay.dart`, `ic_launcher*.xml`):**
   - `azync_shell_scaffold.dart`: Updated center Agent orb to `64x64` with `semantic.brandAccent` fill and Page `22` Robot Mascot; added `BackdropFilter` frosted glass (`blur 16`, `navGlassFill`) with automatic `A11Y-08` solid `surfaceElevated` + `borderControl` fallback when `highContrast`, `accessibleNavigation`, or `disableAnimations` is active; hid bottom nav bar when `viewInsets.bottom > 0`; separated iOS `brandContainer` capsule without `InkWell` from Android active indicator + `InkWell`; replaced hardcoded `fontSize: 10` with `textTheme.labelSmall`.
   - `azync_lockup.dart`: Replaced hardcoded font sizes/spacing with theme typography and `AzyncPrimitiveTokens`, preserving the `BRAND-03` outlined SVG wordmark `REL-01` shortcut comment.
   - `root_task_overlay.dart`: Bound positioning/padding to `AzyncPrimitiveTokens` and background to `semantic.surfaceElevated`.
   - `ic_launcher.xml` & `ic_launcher_round.xml`: Added `<monochrome android:drawable="@drawable/ic_launcher_foreground" />`.
4. **Docs & Goldens:**
   - Updated `docs/design/DESIGN_HANDOFF.md`, `docs/sprints/sprint-01/BACKLOG.md`, and `docs/sprints/sprint-01/tasks/S01-05.md`.
   - Updated `apps/mobile/test/s01_02_design_system_brand_shell_test.dart` (`54` -> `64` orb expectation) and added `apps/mobile/test/s01_05_space_adaptive_parity_test.dart`.
   - Refreshed `today_shell_{light,dark}_windows.png` and `today_shell_{light,dark}_linux.png`.

## 2. Exact Verification Commands & Observed Results

| Check | Command | Result |
|---|---|---|
| TDD Fail-First | `cd apps\mobile; flutter test test/s01_05_space_adaptive_parity_test.dart` | **PASS (expected fail)** — failed to compile due to missing `space0`/`space40`/`space48`/`space64`, `statusWarning`, `statusInfo`, `borderControl`, `navGlassFill`, etc. |
| Static Analysis | `cd apps\mobile; flutter analyze` | **PASS** — `No issues found! (ran in 17.9s)` |
| Windows Golden Refresh | `cd apps\mobile; flutter test --update-goldens test/goldens/p10_7_golden_test.dart` | **PASS** — `2/2` (`All tests passed!`) |
| Windows Full Suite (no `--update-goldens`) | `cd apps\mobile; flutter test` | **PASS** — `56/56` (`All tests passed!`) |
| Linux Docker Golden Refresh + Linux Suite | `docker run --rm -v "${PWD}:/workspace" -w /workspace/apps/mobile ghcr.io/gmeligio/flutter-android:3.47.7 bash -c "git config --global --add safe.directory /workspace && flutter pub get && flutter test --update-goldens test/goldens/p10_7_golden_test.dart && flutter test"` | **PASS** — `2/2` golden refresh + `56/56` Linux tests (`All tests passed!`) |
| Docker Cleanup | `docker ps -a` | **PASS** — `0` leftover `flutter-android` containers |
| Cross-Stack & Golden Integrity | `pnpm exec vitest run tests/unit/s00-16-observability-acceptance.spec.ts` | **PASS** — `6/6` passed |

## 3. Limitations & Carry-Forwards

- **Zero new dependencies:** `apps/mobile/pubspec.yaml` is untouched (`0` new packages).
- **Physical device matrix:** iOS adaptive fidelity is verified via `TargetPlatform.iOS` widget tests on Windows/Linux (no physical Apple hardware). BlueStacks 5 `Pie64` Android runtime verification is scheduled in `S01-04`.
- **Legacy placeholder screen note:** `apps/mobile/lib/core/router/app_router.dart` (outside `S01-05` file ownership) `_HomeBranchScreen` still has a placeholder layout that overflows at `320dp x 1.6x` (`S01-03` replaces placeholder screens).
