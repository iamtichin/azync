# Space Sync Audit 01 — Design System, Brand, Adaptive Components & Mobile (`apps/mobile`)

- **Audit Date:** `2026-12-25` (Asia/Saigon)
- **Branch / HEAD:** `chore/space-rd-import` at `5b429ae` (covering `S00-12`, `S00-13`, `S01-02`)
- **Author:** `space-design` (`Ponytail full`)
- **Scope:** All implemented files in `apps/mobile/` (`pubspec.yaml`, `android/app/src/main/**`, `lib/**`, `test/**`) audited against Space Pages `12–17`, `22–24`, `38–39`, `wireframe-v2.1.html`, and latest explicit owner approvals (`Option C Logo System v1.2` `2026-12-17`, `O-01` Candidate A `2026-12-07`, `S00-21` `2026-12-15`).

---

## 1. Executive Summary

- **Overall Alignment:** Strong foundational alignment on 3-layer token structure (`primitive -> semantic -> component`), Pure White `#FFFFFF` / True AMOLED `#000000` bases, `0` drop shadow (`elevation: 0`), `Be Vietnam Pro` offline bundling (`400/500/600/700`), `Option C` pure-vector AZ monogram (`371.33×242.0`), Page 22 Robot Mascot separation, and `5`-destination `StatefulShellRoute.indexedStack` (`Home`, `Jobs`, elevated center `Agent`, `Workspace`, `Profile`).
- **Key `DRIFT / MUST FIX IN S01-05` Items Identified:**
  1. **Floating Agent Orb Fill & Size:** `AzyncShellScaffold` (`azync_shell_scaffold.dart:264-268`) uses `54×54dp` with `visorGraphite` (`#222330`) fill, whereas Space Page `14`/`15` specifies `64` logical units with solid `brand.primary` (`#6F2FE2` Light / `#B065FB` Dark) fill (`agentNav.size = 64`, `agentNav.background = brand.primary`).
  2. **Navigation Pill Material (Frosted Glass + Solid Fallback):** `AzyncShellScaffold` (`azync_shell_scaffold.dart:56-66`) uses opaque `navPillBackground` (`#E9EAED` / `#14151C`) without frosted glass (`88%` opacity, `blur 16`, `5%` brand tint) or automatic solid fallback on Reduce Transparency / Increase Contrast (`A11Y-08`).
  3. **iOS vs Android Tab Selection Indicator:** `AzyncShellScaffold` (`azync_shell_scaffold.dart:185-190`) uses a single `navActiveBackground` (`#D2D3D7` / `#232533`) rounded box on both OSes instead of iOS soft-violet capsule (`brand.container` / `brand.onContainer`) vs Android Material 3 active indicator, and uses `InkWell` on iOS instead of highlight/opacity (`Page 15`).
  4. **Typography Scale (`Body 15` & Explicit Scale):** `AzyncTheme` (`app_theme.dart:88-128`) leaves Material 3 default `bodyMedium` (`14sp`) and `bodyLarge` (`16sp`) instead of locking Page `14` `Body = 15 / 22 / w400`, `Display = 32 / 40 / w600`, `Title = 18 / 26 / w600`, `Label = 14 / 20 / w500`, `Caption = 12 / 18 / w400`. Also `AzyncHorizontalLockup` / `AzyncStackedHeroLockup` (`azync_lockup.dart:45-115`) and `_ShellNavItem` (`azync_shell_scaffold.dart:209`) hardcode `fontSize` instead of referencing typography tokens (`UI-04`).
  5. **Input Radius & External Labels:** `component_tokens.dart:7` sets `inputRadius = 12` (matching `wireframe-v2.1.html` / `DESIGN_HANDOFF.md`), while Page `14`/`15` specifies `radius.lg = 16` for inputs and **external persistent labels** above fields (`form_registry.dart:207-234` uses `InputDecoration.labelText` floating label + hardcoded `const OutlineInputBorder()`).
  6. **Missing Functional & Surface Tokens:** `semantic_tokens.dart` omits `warning`, `info`, `*.container` tokens, `border.control` (`>= 3:1` interactive border — current `#DEDFE2` on `#FFFFFF` is `1.34:1`, acceptable only for decorative `border.subtle`, NOT `border.control`), `text.muted`, `surface.grouped`, `surface.elevated`, and `scrim.opacity` (`Page 14`).
  7. **Android `<monochrome>` Adaptive Icon Layer:** `mipmap-anydpi-v26/ic_launcher.xml:1-5` has `<background>` and `<foreground>` (`48dp` white AZ mark inside `108dp` `#6F2FE2`), but lacks `<monochrome>` for Android 13+ themed icons (`Page 23` / `BRAND-09`).
  8. **Wordmark `Text` Widget Shortcut (`BRAND-03`):** `azync_lockup.dart:39-50, 95-104` renders the `Azync` wordmark via `Text` rather than outlined vector paths (tracked for `REL-01` once outlined wordmark SVG is exported).
  9. **Hardcoded UI Strings & Tokens in Legacy `S00-12` Screens:** `app_router.dart:62,79,96,113,130,195,204,215,223,226,257-258,293,317,341,372,393`, `root_task_overlay.dart:70-72,85`, and `form_registry.dart:69,78,136,193,256-259` contain hardcoded Vietnamese strings or spacing constants (`UI-04`, `UI-05`).
  10. **Adaptive Coverage (`Page 15`):** `azync_adaptive_controls.dart` covers `Switch`, `Spinner`, and `ConfirmDialog`, but does not yet provide `AzyncAdaptiveBottomSheet`, `AzyncAdaptiveAppBar`, `AzyncAdaptiveRefresh`, or `CupertinoSlider`/`Picker` wrappers (needed as `S01-03`+ screens are built).

---

## 2. File-by-File Compliance & Gap Matrix

### 2.1 Build, Assets & Android Manifest (`apps/mobile/pubspec.yaml`, `android/app/src/main/**`)

| File / Line | Implemented Behavior | Space / Owner Spec | Status | Action / Target |
|---|---|---|---|---|
| `apps/mobile/pubspec.yaml:7-20` | Flutter `3.47.7`, Dart `^3.13.5`, `riverpod 2.6.1`, `go_router 14.8.1`, `dio 5.8.0+1`, `freezed_annotation 3.1.0`, `flutter_secure_storage 9.2.4`; `0` SVG/unapproved pkgs | `O-01` Candidate A (`2026-12-07`), `O-02` (`2026-12-15`) | `MATCH` | None |
| `apps/mobile/pubspec.yaml:34-46` | Bundles `assets/brand/agent_robot_mascot.png` and offline `BeVietnamPro` (`400`, `500`, `600`, `700`) | Page `14` (`400/500/600`), Page `22` Robot PNG, `DESIGN_HANDOFF.md` | `MATCH` | None |
| `android/.../res/drawable/ic_launcher_background.xml:7-9` | Solid `#6F2FE2` `108×108dp` vector | `Option C v1.2` (`azync-adaptive-bg.svg`, supersedes Page `23` `#6945B5`) | `SUPERSEDED BY OWNER APPROVAL` (`MATCH` Option C) | None |
| `android/.../res/drawable/ic_launcher_foreground.xml:7-15` | White `#FFFFFF` 3-path Option C AZ monogram centered inside `66dp` safe zone (`x: 30.00..78.00`, `48dp` wide) | `Option C v1.2` (`azync-adaptive-fg.svg`), Page `23` (`48–66dp` safe zone) | `MATCH` | None |
| `android/.../res/mipmap-anydpi-v26/ic_launcher.xml:1-5` | `<background>` + `<foreground>` only | Page `23` / `BRAND-09` (Android 13+ `<monochrome>` layer) | `DRIFT / MUST FIX IN S01-05` | Add `<monochrome android:drawable="@drawable/ic_launcher_foreground"/>` in `S01-05` |
| `android/.../AndroidManifest.xml:3,6,9-11` | `android:label="Azync"`, `POST_NOTIFICATIONS`, `allowBackup="false"` | Page `22` Brand Name, `S00-13` | `MATCH` | None |

### 2.2 Theme & Design Tokens (`apps/mobile/lib/core/theme/**`)

| File / Line | Implemented Behavior | Space / Owner Spec | Status | Action / Target |
|---|---|---|---|---|
| `primitive_tokens.dart:6-10` | `brandViolet=#6F2FE2`, `darkSoftViolet=#B065FB`, `visorGraphite=#222330`, `ctaGraphite=#292A2E`, `robotShellWhite=#FCFCFC` | `Option C v1.2` (`2026-12-17`) supersedes Page `14` `v0.1` (`#6945B5`/`#C4B5FD`) | `SUPERSEDED BY OWNER APPROVAL` (`MATCH` Option C) | None |
| `primitive_tokens.dart:13-29` | Light `#FFFFFF` / `#FAFAFA` / `#DEDFE2` / `#222330` / `#595A63`; Dark `#000000` / `#14151C` / `#2D2D3B` / `#F4F5F8` / `#AEB1BE` | `Option C v1.2` + `wireframe-v2.1.html` (supersedes Page `14` `#F3F4F6`/`#E4E6EA`/`#14151A`) | `SUPERSEDED BY OWNER APPROVAL` (`MATCH` Option C) | None |
| `primitive_tokens.dart:31-35` | `errorLight=#B3261E`, `errorDark=#F2B8B5`, `successLight=#146C2E`, `successDark=#7AD896`; missing `warning`, `info`, `*.container`, `border.control`, `text.muted` | Page `14` (`warning`, `info`, `*.container`, `border.control`, `text.muted`) | `DRIFT / MUST FIX IN S01-05` | Add missing semantic/functional tokens & contrast-checked `border.control` (`>= 3:1`) in `S01-05` |
| `primitive_tokens.dart:37-43` | `space4..space32` (`4pt` base / `8pt` rhythm); missing `space0`, `space40`, `space48`, `space64`, layout breakpoints (`<360: 16`, `360-399: 20`, `400-599: 24`, `>=600: 32`) | Page `14` Spacing & Layout Tokens | `DRIFT / MUST FIX IN S01-05` | Complete spacing & width-breakpoint helpers in `S01-05` |
| `semantic_tokens.dart:37-67` | `AzyncSemanticColors.light` & `.darkAmoled` with `ThemeExtension` lerp | Page `14` Semantic layer, `UI-06` | `MATCH` (partial token set) | Extend with `warning`, `info`, `brandContainer`, `borderControl`, `surfaceElevated`, `glassTint` in `S01-05` |
| `component_tokens.dart:5-11` | `cardRadius=16`, `ctaRadius=16`, `inputRadius=12`, `navPillRadius=22`, `hairlineBorderWidth=1`, `elevation=0` | `DESIGN_HANDOFF.md` / `wireframe-v2.1.html` (`12dp` input, `22dp` pill); Page `14` proposed `16dp` input & `24dp` glass radius | `MATCH` (`DESIGN_HANDOFF.md`) / Minor `Page 14` variance | Document `inputRadius=12` & `navPillRadius=22` as `wireframe-v2.1` alignment or reconcile in `S01-05` |
| `component_tokens.dart:13-28` | `minTouchTargetFor`: `44pt` iOS/macOS, `48dp` Android | Page `14` / `A11Y-03` (`44pt` iOS / `48dp` Android) | `MATCH` | None |
| `component_tokens.dart:30-33` | `agentCenterFabSize=54`, `agentCenterFabOffset=-24`, `motionStandard=180ms` | Page `14`/`15` (`agentNav.size=64`, `motion.normal=200ms`, `fast=150ms`, `slow=350ms`); `wireframe-v2.1` (`54px`) | `DRIFT / MUST FIX IN S01-05` | Reconcile `54` vs `64` orb size and add full `motion.*` duration scale in `S01-05` |
| `app_theme.dart:88-128` | Uses `BeVietnamPro` across `textTheme`, but does not set Page `14` `Body = 15 / 22`, `Display = 32 / 40`, `Title = 18 / 26`, `Label = 14 / 20`, `Caption = 12 / 18` | Page `14` Typography Tokens (`Body 15` locked) | `DRIFT / MUST FIX IN S01-05` | Map explicit Page `14` typography scale onto `AzyncTheme` in `S01-05` |
| `app_theme.dart:147-168` | `cupertinoOverrideTheme` + `FadeForwardsPageTransitionsBuilder` (Android) / `CupertinoPageTransitionsBuilder` (iOS) | Page `12`, `13`, `15` (`One Brand, Two Native Experiences`) | `MATCH` | Ensure `CupertinoTextThemeData` does not force SF Pro on Android (currently inherits `BeVietnamPro` via `ThemeData`, `OK`) |
| `app_theme.dart:170-252` | `elevation: 0` on `AppBar`, `Card`, `FilledButton`, `ElevatedButton`, `OutlinedButton`; `16dp` CTA/Card shape; `12dp` input border; `minCtaSize` | Page `13–15` (`Tonal before Shadow`, `UI-04`) | `MATCH` | Set `InputDecorationTheme.enabledBorder` to `borderControl` (`>= 3:1`) in `S01-05` |
| `theme_mode_controller.dart:15-71` | `ThemeMode.system` default, persisted per-device in `FlutterSecureStorage` (`azync.ui.theme_mode`), immediate state update | Page `16` Theme Guidelines (`System/Light/Dark`, per-device, immediate) | `MATCH` | None |

### 2.3 Brand Widgets (`apps/mobile/lib/core/brand/**`)

| File / Line | Implemented Behavior | Space / Owner Spec | Status | Action / Target |
|---|---|---|---|---|
| `azync_brand_mark.dart:8-108` | Pure-vector `CustomPainter` (`371.33×242.0` 3-path Option C geometry), `Semantics(image: true)` | `Option C v1.2` (`azync-mark-tight`), `BRAND-01, 02, 04, 06, 10` | `MATCH` | None |
| `azync_brand_mark.dart:118-167` | `AzyncSquircleBadge` (`rx = 112/512`, `violet/light/amoled/monoDark`) | `Option C v1.2` (`azync-squircle-*`), `BRAND-05` | `MATCH` | None |
| `azync_lockup.dart:8-119` | `AzyncHorizontalLockup` & `AzyncStackedHeroLockup` render `Text('Azync')` with hardcoded `fontSize: 18/22/28`, `fontWeight: FontWeight.w700` | `BRAND-03` (never build wordmark from `Text`), `UI-04` (no hardcoded font sizes) | `DRIFT / MUST FIX IN S01-05` (typography token) + `DEFERRED TO REL-01` (outlined SVG wordmark) | Replace hardcoded `fontSize` with tokens in `S01-05`; convert wordmark to outlined vector at `REL-01` |
| `azync_lockup.dart:123-159` | `AzyncAgentMascotAvatar` renders `assets/brand/agent_robot_mascot.png` with `Semantics` (`Trợ lý AI Azync`) | Page `22` Robot Mascot, `BRAND-07, 10` | `MATCH` | None |

### 2.4 Adaptive Controls, Localization & Shell (`apps/mobile/lib/core/{widgets,l10n,router}/`, `apps/mobile/lib/features/shell/`)

| File / Line | Implemented Behavior | Space / Owner Spec | Status | Action / Target |
|---|---|---|---|---|
| `azync_adaptive_controls.dart:1-145` | `AzyncAdaptiveSwitch` (`48dp`/`44pt`), `AzyncAdaptiveSpinner` (`CupertinoActivityIndicator` on Apple), `showAzyncAdaptiveConfirmDialog` (`CupertinoAlertDialog` on Apple) | Page `15` Adaptive controls, `A11Y-03`, `UI-07` | `MATCH` (marked `shortcut:` for `S01-05`) | Add `AzyncAdaptiveBottomSheet`, `AzyncAdaptiveAppBar`, `AzyncAdaptiveRefresh` in `S01-05` / `S01-03` |
| `app_vi.arb:1-55` & `azync_localizations.dart:1-134` | Centralized UTF-8 NFC `vi` strings; `supportedLocales` includes `Locale('en')` falling back to `vi` | Page `16` Localization, `Page 17 v2.1` (Lean `vi` only), `UI-05` | `MATCH` | Remove unused `Locale('en')` or document `vi`-only fallback cleanly |
| `azync_shell_scaffold.dart:36-142` | 5-tab `Home / Jobs / Agent / Workspace / Profile`, protruding center `Agent`, `MediaQuery.maybeDisableAnimationsOf` (`0ms`), `SafeArea`, `>= 48dp` targets | Page `15`, `16`, `38`, `wireframe-v2.1.html` | `DRIFT / MUST FIX IN S01-05` | 1) Reconcile `54` vs `64` orb & `#222330` vs `brand.primary` fill; 2) Add frosted glass (`88%`, `blur 16`) + solid fallback (`A11Y-08`); 3) Separate iOS capsule vs Android active indicator; 4) Add `320dp × max scale` accessible nav fallback (`Page 16`) |
| `azync_shell_scaffold.dart:209,287` | Hardcoded `fontSize: 10` on nav labels | `UI-04`, `Page 14` (never below `Caption 12` unless validated; no hardcoded sizes) | `DRIFT / MUST FIX IN S01-05` | Move nav label style to component/typography token in `S01-05` |
| `root_task_overlay.dart:68-129` | `elevation: 0`, `cardRadius`, `borderHairline`; hardcoded `left: 12, right: 12, bottom: 84` and `horizontal: 12, vertical: 10` | `UI-04` (no hardcoded spacing), `F02` | `DRIFT / MUST FIX IN S01-05` | Replace hardcoded offsets/paddings with `AzyncPrimitiveTokens` / `AzyncComponentTokens` |
| `app_router.dart:48-139` | 5-branch `StatefulShellRoute.indexedStack` preserving per-tab history & scroll state (`F02`); placeholder `_HomeBranchScreen`..`_ProfileBranchScreen` with hardcoded Vietnamese strings | Page `38` Shell, `S01-03` (`LS-E01..E04`, `LS-P06`), `S02+` (`H01..W07`) | `DEFERRED TO S01-03..S07` | `S01-03` replaces auth/onboarding/settings placeholders; `S02+` replaces domain placeholders; move strings to `app_vi.arb` |
| `form_registry.dart:69,78,136,187-281` | Stale-revision & unknown-field fail-safe (`F04`) work; uses internal `labelText`, `const OutlineInputBorder()`, hardcoded strings (`69,78,136`), and hardcoded `EdgeInsets.all(12)` (`193`) | Page `15` (external persistent label above field), `UI-04`, `UI-05` | `DRIFT / MUST FIX IN S01-05` | Refactor to external persistent labels + `app_vi.arb` keys + `AzyncPrimitiveTokens` in `S01-05` |

### 2.5 Test Coverage & Goldens (`apps/mobile/test/**`)

| File | Coverage | Space / Owner Spec | Status | Action / Target |
|---|---|---|---|---|
| `s01_02_design_system_brand_shell_test.dart` | Tests Light/AMOLED Dark tokens, `ThemeModeController`, Android `48dp` vs iOS `44pt` + Cupertino dialog/spinner, WCAG `>=4.5:1` / `>=3.0:1`, Option C widgets, `320dp × 1.6x` zero-overflow, `disableAnimations` | `UI-06..09`, `A11Y-01,03,04,09`, `LV-20` | `MATCH` | Expand in `S01-04`/`S01-05` for `360`/`393`/`430` widths, `max` text scale, glass fallback, and `Body 15` typography |
| `test/goldens/p10_7_golden_test.dart` | OS-keyed (`_windows.png`, `_linux.png`) Light & AMOLED Dark goldens at `390×844 @ 1.0x`, Flutter `3.47.7` | `P10.7`, `Page 17` (SDK/fonts/DPR/OS pinned) | `MATCH` | Refresh goldens after `S01-03` & `S01-05` visual updates |

---

## 3. Recommended Sequencing (`S01-03` -> `S01-05` -> `REL-01`)

1. **Immediate (`S01-03`, unblocked):** Proceed with Auth (`LS-E01/E02/E04`), 6-step Onboarding (`LS-E03`), and Settings (`LS-P06`) using `AzyncSemanticColors`, `AzyncLocalizationsVi`, and `azync_adaptive_controls.dart` (with external persistent input labels so `S01-05` requires zero screen rewrites).
2. **Next (`S01-05`, now unblocked by Space Pages `12–17` sync):** Fix all `DRIFT / MUST FIX IN S01-05` items in `apps/mobile/lib/core/{theme,widgets,brand}/`, `azync_shell_scaffold.dart`, `form_registry.dart`, `root_task_overlay.dart`, and `ic_launcher.xml`, then re-run `TargetPlatform.android`/`iOS` tests and refresh goldens.
3. **Downstream (`REL-01`):** Outlined SVG wordmark, `Be Vietnam Pro` font attribution, CV PDF templates (`O-08`), Play Store `512×512` PNG, notification small icon, real `API 33+` `POST_NOTIFICATIONS`, and manual Android TalkBack audit.

---

## 4. `SELF_REVIEW` (`ponytail-review` order)

- **Correctness:** Every file path, line number, HEX value, and token name in this audit and the 6 `docs/design/*.md` files was directly read from `HEAD` (`5b429ae`), `docs/sources/ai-career-agent-research-development/pages/{12..17,22..24,38..39}.md`, `wireframe-v2.1.html`, `docs/design/logo-system/README.md`, and `docs/decisions/OPEN_DECISIONS.md`.
- **Safety:** Zero secrets, zero PII, zero external ChatGPT Space URLs published; all archive links use local relative paths (`../sources/...`).
- **Scope & Ownership:** Edited/created ONLY the 7 assigned files (`docs/design/{UI_FOUNDATION_AND_GUIDELINES,DESIGN_TOKENS,ADAPTIVE_COMPONENTS,ACCESSIBILITY_AND_LOCALIZATION,BRAND_GUIDELINES,DESIGN_HANDOFF}.md` and `poc-results/SPACE-SYNC-AUDIT/audit-01-design-mobile.md`). Zero edits to `docs/sources/**`, `docs/design/logo-system/**`, `apps/**`, `packages/**`, or `docs/execution/**`.
- **Unchecked / Risks:** Did not run `flutter test` in this doc-sync/audit turn (no code in `apps/mobile/` was modified); `S01-05` fixes remain unimplemented until `S01-05` executes.
