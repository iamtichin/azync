# Independent Review — `S01-02` (`Modern Intelligence design system, Option C brand widgets and 5-tab root shell`)

- **Classification:** `INDEPENDENT_REVIEW` (`verifier-4`, cold-context `Gemini 4 Carbon (High)`, read-only verification; `ponytail-review` order: **correctness -> safety -> scale -> risky-code tests -> speed -> lean**)
- **Timestamp:** `2026-12-23T11:48+07:00` (Asia/Saigon)
- **Workspace / Branch Reviewed:** `D:\azync` — `feat/s01-02-design-system-shell` (working tree diff against `main` @ `4b215c7`; `0` backend/TS runtime edits, `0` new Dart packages in `apps/mobile/pubspec.yaml` / `pubspec.lock`)
- **Implementer Artifacts Reviewed:** [agy-review.md](agy-review.md), [report.md](report.md), [pr-summary.md](pr-summary.md), `apps/mobile/pubspec.yaml`, `apps/mobile/assets/**`, `apps/mobile/android/app/src/main/res/**`, `apps/mobile/lib/core/{theme,widgets,brand,l10n,router,notifications}/**`, `apps/mobile/lib/features/shell/**`, `apps/mobile/test/**`
- **Final Verdict:** **`APPROVED FOR PHASE 8 LOCAL CHECKPOINT`** (`0` unresolved findings; `6/6` Round 1 findings `RESOLVED` and verified on both Windows 11 x64 and Linux AMD64 Docker `Flutter 3.47.7` with `0%` golden pixel drift)

---

## Checks Independently Executed by `verifier-4`

| Round | Command (in `D:\azync`) | Exit Code | Observed Result |
|---|---|---|---|
| R1 & R2 | `node tools/check-flutter-version.mjs` & `git diff --stat apps/mobile/pubspec.lock` & `git diff --check` | `0` | `Flutter SDK check PASS: 3.47.7`; `pubspec.lock` diff empty (`0` new packages); clean whitespace |
| R1 -> R2 | `pnpm exec vitest run tests/unit/s00-16-observability-acceptance.spec.ts` | `1` -> **`0`** | R1 caught `IR-S01-02-01` regex drift; R2 **`6/6` passed** (`P10.4` TS <-> Dart route/contract parity + `P10.7` 4-file PNG header check) |
| R1 & R2 | `cd apps/mobile && flutter analyze` | `0` | `No issues found! (ran in 30.1s)` |
| R2 | `pnpm mobile:test` (Windows 11 x64, **without** `--update-goldens`) | `0` | **`47/47` tests passed** (including `today_shell_{light,dark}_windows.png` `0%`-tolerance golden match, WCAG contrast, reduced-motion, Android `>=48dp` & iOS `>=44pt` Cupertino adaptive controls, and top-of-orb hit test) |
| R2 | `docker run --rm --platform linux/amd64 ... ghcr.io/gmeligio/flutter-android:3.47.7 sh -c "... flutter pub get; flutter test"` (**without** `--update-goldens`) | `0` | **`47/47` tests passed** inside isolated Linux AMD64 container (`today_shell_{light,dark}_linux.png` `0%`-tolerance golden match, ready for `.github/workflows/mobile.yml` `ubuntu-latest`) |
| R2 | `node tools/validate_evidence.mjs` & `docker ps -a --filter "ancestor=ghcr.io/gmeligio/flutter-android:3.47.7"` | `0` | `19` PoC bundles (`95` results files) valid; **`0` leftover Docker containers** |

---

## Findings & Resolution Tracking (`ponytail-review` order)

### `IR-S01-02-01` — `HIGH` — Connected Caller Break (`P10.4` `s00-16-observability-acceptance.spec.ts`)
- **Round 1 failure case:** Inserting `agent/run|workspace/preview` into the middle of `paramRe` in `notification_recovery_service.dart` broke `tests/unit/s00-16-observability-acceptance.spec.ts:231-233` (`pnpm test:unit` exit `1`).
- **Resolution:** Ordered `paramRe` as `r'^/(?:home/task|agent/run|workspace/preview|today/task|jobs/detail|documents/preview|activity/run)/[a-zA-Z0-9_-]{1,64}$'`; `s00-16-observability-acceptance.spec.ts` (`6/6`) passes with `0` TS edits.
- **Status:** **`RESOLVED`**

### `IR-S01-02-02` — `HIGH` — Stale Linux Golden Baselines (`today_shell_{light,dark}_linux.png`)
- **Round 1 failure case:** `today_shell_{light,dark}_linux.png` remained on the `2026-12-10` `S00-12` Material `NavigationBar` baseline, which would fail `.github/workflows/mobile.yml` on `ubuntu-latest`.
- **Resolution:** Regenerated both `_linux.png` files inside `ghcr.io/gmeligio/flutter-android:3.47.7` (`Flutter 3.47.7` Linux AMD64) without polluting Windows `.dart_tool`; independently re-verified `flutter test` (`47/47`) passes without `--update-goldens` on BOTH Linux AMD64 Docker and Windows 11 x64.
- **Status:** **`RESOLVED`**

### `IR-S01-02-03` — `MEDIUM` — Light Golden Missing Mascot Asset Decode & Protruding Center Orb Hit-Box
- **Round 1 failure case:** `today_shell_light_windows.png` rendered an empty dark circle for `nav_agent_orb` because `Image.asset` had not finished async decode before the first golden capture, and `Transform.translate(offset: Offset(0, -24))` shifted the top `24dp` of the `54x54dp` orb outside `_CenterAgentNavItem`'s `InkWell` hit box.
- **Resolution:** Precached `AssetImage('assets/brand/agent_robot_mascot.png')` via `tester.runAsync` in `p10_7_golden_test.dart` (visually inspected all 4 Windows/Linux Light/Dark golden PNGs — crisp AZ Option C top-left squircle + Page 22 Robot Mascot in the elevated center orb!), and restructured `AzyncShellScaffold` (`Stack` top padding + `Positioned.fill`) so `tester.tapAt(topLeft + Offset(27, 6))` hits `InkWell` and navigates to `/agent` (`s01_02_design_system_brand_shell_test.dart:307-312`).
- **Status:** **`RESOLVED`**

### `IR-S01-02-04` — `MEDIUM` — Token & Platform Adaptive Parity (`AzyncBadgeVariant.amoled`, `RootTaskOverlay`, iOS `44pt` Theme)
- **Round 1 failure case:** `AzyncBadgeVariant.amoled` used `#000000` instead of `#14151C` (`azync-squircle-amoled.svg`), `RootTaskOverlay` had `elevation: 4`, and `AzyncTheme` hardcoded `48dp` button minimums even for `TargetPlatform.iOS`.
- **Resolution:** Aligned `AzyncBadgeVariant.amoled` background to `AzyncPrimitiveTokens.darkCard` (`#14151C`), set `RootTaskOverlay` `elevation: 0` with `1dp` `borderHairline`, and wired `TargetPlatform? platform` into `AzyncTheme.light`/`dark` via `AzyncComponentTokens.minTouchTargetFor` (`48dp` Android / `44pt` iOS) alongside `cupertinoOverrideTheme`, `pageTransitionsTheme`, and `azync_adaptive_controls.dart` (`shortcut:` tagged for `S01-05` Space Pages `12–17`).
- **Status:** **`RESOLVED`**

### `IR-S01-02-05` — `MEDIUM` — Missing `LV-20` WCAG Contrast & Reduced-Motion Assertions
- **Round 1 failure case:** `s01_02_design_system_brand_shell_test.dart` lacked explicit `>= 4.5:1` / `>= 3.0:1` contrast calculations and `MediaQuery.disableAnimations` verification.
- **Resolution:** Added deterministic WCAG relative-luminance contrast assertions across Light & AMOLED Dark tokens plus `MediaQueryData(disableAnimations: true)` `Duration.zero` test (`s01_02_design_system_brand_shell_test.dart:120-145,320-342`).
- **Status:** **`RESOLVED`**

### `IR-S01-02-06` — `LOW` — `AzyncLocalizations.delegate` Registration & Default Recovery Route
- **Round 1 failure case:** `AzyncLocalizations` lacked a `LocalizationsDelegate` in `AzyncApp.localizationsDelegates`, and `notification_recovery_service.dart` defaulted fallback task routes to `'/today/task/...'`.
- **Resolution:** Registered `AzyncLocalizations.delegate` in `AzyncApp` (preserving `?? vi` fallback for bare widget tests) and updated fallback route to `'/home/task/${primaryTask.taskId}'`.
- **Status:** **`RESOLVED`**

---

## Ponytail Skipped / Unchecked Items & Remaining Risks
- **Interim adaptive baseline (`shortcut:`):** `apps/mobile/lib/core/widgets/azync_adaptive_controls.dart` uses `DESIGN_HANDOFF.md` + Flutter `.adaptive` / Cupertino baselines pending `S01-05` reconciliation once owner exports Space Pages `12–17`.
- **Legacy PoC form widget at `320dp x 1.6x`:** `_HomeBranchScreen` embeds `S00-12`'s `AdaptiveFormView` (`lib/features/forms/form_registry.dart`, outside `S01-02` scope) whose `DropdownButtonFormField` overflows at `320dp x 1.6x`; `S01-03`/`S01-04` will replace/verify full product screens across `[320, 360, 393, 430] x [1.0, 1.3, 1.6]`.
- **BlueStacks 5 `Pie64` device run & APK build:** Scheduled for `S01-04` (`pnpm mobile:bs:test` & `mobile:bs:smoke`) and Linux CI (`mobile.yml` `flutter build apk --debug`).
- **Paid provider calls:** `0`. **Owner acceptance:** `PENDING` (Phase 9).
