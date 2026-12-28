# Independent Review — `S01-04` (`INDEPENDENT_REVIEW`)

- **Task ID:** `S01-04` — Sprint 01 Integrated Acceptance (`LV-01`, `LV-20`, `LV-21`), Dual-OS Goldens & MEmu Android Verification
- **Review Classification:** `INDEPENDENT_REVIEW` (cold-context read-only audit + independent command re-execution)
- **Reviewer Platform / Session:** Antigravity `/swarm` cold-context `verifier-9` (`Gemini 4 Carbon (High)`)
- **Discipline:** Ponytail `full` (`correctness -> safety -> scale -> risky-code tests -> speed -> lean`)
- **Branch & Base Commit:** `feat/s01-space-remediation` atop `336deba` (uncommitted `S01-04` working tree)
- **Round 1 Timestamp:** `2026-12-26T16:53+07:00` (Asia/Saigon)
- **Round 1 Verdict:** **`CHANGES_REQUESTED`** (`3` actionable findings: `1` `HIGH` / `Must fix`, `2` `MEDIUM` / `Should fix`; `0` safety/dependency/isolation violations)
- **Round 2 Timestamp:** `2026-12-26T17:29+07:00` (Asia/Saigon)
- **Round 2 Verdict:** **`CHANGES_REQUESTED`** (`IR-S01-04-01` & `IR-S01-04-03` `RESOLVED`, `IR-S01-04-02` `PARTIALLY_RESOLVED`; loading real `BeVietnamPro` in `IR-S01-04-01` exposed real product bug **`IR-S01-04-04`** `HIGH` in `azync_shell_scaffold.dart` where `LS-H01` at `360–393dp @ 1.0x` drops the elevated center `Agent` orb + Page 22 Robot Mascot into `nav_pill_scroll_fallback`)
- **Round 3 Timestamp:** `2026-12-27T15:34+07:00` (Asia/Saigon)
- **Final Verdict:** **`PASS`** (`4/4` findings `IR-S01-04-01`..`IR-S01-04-04` `RESOLVED`, `0` unresolved findings; ready for Phase 8 local checkpoint & Phase 9 owner acceptance)

---

## Round 1 — Cold-Context Audit & Independent Verification (`2026-12-26T16:53+07:00`)

### 1. Scope & Boundary Invariants Verified
- **Dependency & Restricted Path Invariants (`PASS`):**
  - `git diff --stat package.json pnpm-lock.yaml apps/mobile/pubspec.yaml apps/mobile/pubspec.lock apps/api packages` -> **`0` changes** (`0` new npm/Dart dependencies, `0` unapproved API/schema edits).
  - Pre-existing untracked `poc-results/S00-01/bluestacks-check.png` and gitignored `Azync_Final_Handoff/` preserved untouched.
  - User's running MEmu Player (`127.0.0.1:21503`) kept open and untouched (`stopBlueStacks()` only targets `HD-Player.exe`).
- **Loopback Security & Anchor Integrity (`PASS`):**
  - `tools/bluestacks-dev.mjs` enforces `assertLoopbackDevice` and `validateListeningAddresses` (`127.0.0.1` / `::1` / `[::1]` only; fails closed on `0.0.0.0` or LAN listeners) on both BlueStacks (`127.0.0.1:5555`) and MEmu fallback/explicit (`127.0.0.1:21503`).
  - `SETUP.md` retains `#selected-windows-android-device-bluestacks-5` (`line 22`) and `#selected-windows-android-device-ldplayer-9` (`line 64`).

### 2. Independently Executed Commands & Observed Results (Round 1)
1. `git diff --check` -> **EXIT `0`**
2. `pnpm build:ts` -> **EXIT `0`** (all workspace packages + `apps/api` + `apps/worker`)
3. `pnpm check:ts` (`pnpm -r check && tsc -p tests/tsconfig.json --noEmit`) -> **EXIT `0`**
4. `pnpm exec eslint scripts tools packages apps tests` -> **EXIT `0`**
5. `pnpm exec vitest run tests/unit/bluestacks-dev.spec.ts tests/unit/s00-16-observability-acceptance.spec.ts` -> **EXIT `0`** (`2/2` files, `12/12` tests passed in `3.58s`)
6. `node tools/check-flutter-version.mjs` -> **EXIT `0`** (`Flutter SDK check PASS: 3.47.7`)
7. `python tools/validate_handoff.py` -> **EXIT `0`** (`22` task cards, `92` gate records, `22` `LV` mappings, `4` SHA-pinned workflows)
8. `pnpm poc:validate` -> **EXIT `0`** (`19` PoC bundles / `95` results files, `0` schema/link/secret errors)
9. `pnpm exec vitest run tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts` -> **EXIT `0`** (`3/3` tests passed in `29.89s` against real Testcontainers `postgres:18.7` under `api_runtime` `NOBYPASSRLS` & `withAccountRls`)
10. Linux Docker (`--rm`, run **before** Windows `flutter pub get --offline` per `IR-1-5`):
    `docker run --rm -v "D:/azync:/workspace" -w /workspace/apps/mobile ghcr.io/gmeligio/flutter-android:3.47.7 bash -c "git config --global --add safe.directory /workspace && flutter pub get && flutter test --concurrency=2"` (without `--update-goldens`) -> **EXIT `0`** (`+89: All tests passed!`)
11. Windows Host (restored `.dart_tool/package_config.json` immediately via `flutter pub get --offline`):
    `cd apps/mobile && flutter pub get --offline && flutter analyze && flutter test --concurrency=2` (without `--update-goldens`) -> **EXIT `0`** (`flutter analyze`: `No issues found!`; `flutter test --concurrency=2`: `+89: All tests passed!`)
12. `docker ps -a` -> **EXIT `0`** (`0` leftover `postgres:18.7`, `testcontainers/ryuk`, or `flutter-android:3.47.7` containers)
13. Live MEmu Player (`127.0.0.1:21503`, `G011A`, Android 9 / API 28 `x86_64`):
    - `pnpm mobile:bs:ensure` -> **EXIT `0`** (`MEmu Player ready (127.0.0.1:21503, loopback-verified, warm session reused).`)
    - `pnpm mobile:bs:test -- --timeout-ms 300000` -> **EXIT `0`** (`00:19 +1: All tests passed!`)
    - `pnpm mobile:bs:smoke -- --timeout-ms 300000` -> **EXIT `0`** (`BlueStacks smoke PASS (com.azync.mobile/.MainActivity relaunched cleanly after force-stop; 0 crashes).`)

---

### 3. Actionable Findings (`ponytail-review` Order: Correctness -> Safety -> Scale -> Risky-Code Tests -> Speed -> Lean)

#### `IR-S01-04-01` — `MEDIUM` (`Should fix`) — `s01_04` Visual Goldens & `LV-20` Harness Omit Bundled `BeVietnamPro` Font Loader (Rendering `Ahem` Tofu Blocks for Vietnamese Diacritics)
- **Owner:** `@s01-04-mobile`
- **Status:** `RESOLVED` (Round 2 — loading real `BeVietnamPro` directly exposed `IR-S01-04-04` below)
- **File & Lines:**
  - `apps/mobile/test/goldens/s01_04_entry_brand_golden_test.dart:16-51` (+ 12 PNGs `e01_sign_in_{light,dark}_{windows,linux}.png`, `e03_welcome_{light,dark}_{windows,linux}.png`, `h01_shell_{light,dark}_{windows,linux}.png`)
  - `apps/mobile/test/s01_04_lv20_a11y_responsive_test.dart:244`
  - `poc-results/S01-04/report.md:16`
- **Concrete Reproduction / Visual Evidence:**
  - Direct visual inspection of all 12 generated `s01_04` golden PNG files shows that every text run (`Azync`, `Đăng nhập`, `Mật khẩu`, `Bắt đầu`, `Trang chủ`, `Việc làm`, etc.) rendered as solid `Ahem` blocks with hollow `□` tofu squares on Vietnamese diacritics (`A11Y-11`), because `flutter_test` blocks bundled `pubspec.yaml` asset fonts unless loaded via `FontLoader('BeVietnamPro')`.
  - Task 4 Step 2 (`docs/superpowers/plans/2026-12-17-sprint-01-entry-session-onboarding.md:198`), `S01-04` mobile brief (`#318` Work Package 3: `Surface 393x852 @ 1.0x, bundled Be Vietnam Pro font`), and `poc-results/S01-04/report.md:16` explicitly specify and claim `Be Vietnam Pro` in `s01_04_entry_brand_golden_test.dart`.
  - In addition, `s01_04_lv20_a11y_responsive_test.dart` measures `LV-20` / `A11Y-11` overflow using `Ahem` square glyphs rather than real `BeVietnamPro` Vietnamese glyph metrics.
- **Smallest Requested Change:**
  1. Add a `setUpAll` helper in `s01_04_entry_brand_golden_test.dart` and `s01_04_lv20_a11y_responsive_test.dart` using `FontLoader('BeVietnamPro')` + `rootBundle.load(...)` (`package:flutter/services.dart`) to load the 4 bundled font weights declared in `apps/mobile/pubspec.yaml:37-46` (`assets/fonts/BeVietnamPro-{Regular,Medium,SemiBold,Bold}.ttf`). *(Keep `p10_7_golden_test.dart` untouched in its own test isolate so historical `today_shell_*` baselines retain `0%` drift.)*
  2. Regenerate the 12 `s01_04` `_linux.png` baselines in Linux Docker FIRST (`--rm`), restore Windows `.dart_tool/package_config.json` via `flutter pub get --offline`, regenerate the 6 `_windows.png` baselines on Windows, and re-verify `flutter test --concurrency=2` passes **without** `--update-goldens` on BOTH Linux Docker and Windows.
- **Impact if Skipped:**
  - All 12 Sprint 01 brand/entry goldens fail to verify real `Be Vietnam Pro` typography or Vietnamese diacritic clipping (`A11Y-11`), and `poc-results/S01-04/report.md:16` overstates rendered golden coverage.

#### `IR-S01-04-02` — `HIGH` (`Must fix`) — `s01_04_lv20_a11y_responsive_test.dart` Skips Required `LV-20` Onboarding Widths/Scales/Android `1.6x` Targets, Couples Platform to Theme, and Omits `E03B` + Discard-Confirm `PopScope` Checks
- **Owner:** `@s01-04-mobile`
- **Status:** `RESOLVED` (Round 3 — full `[320, 360, 393, 430]` × `[1.0, 1.3, 1.6]` × `TargetPlatform.{android,iOS}` × Light/Dark matrix, authenticated `LS-P06`, `AzyncAdaptiveSwitch`/`nav_item_*` targets, `E03B`/`E03C`/`A04` `PopScope` Cancel+Confirm, `SETUP.md` nesting, and `360dp`/`393dp` `@ 1.0x` `/home` `nav_agent_orb` + Mascot assertions verified)
- **File & Lines:**
  - `apps/mobile/test/s01_04_lv20_a11y_responsive_test.dart:81-125, 215-242, 297-379, 439-489`
  - `poc-results/S01-04/{report.md:15, agy-review.md:11}`
  - `SETUP.md:50-60` (minor Markdown list nesting)
- **Concrete Reproduction / Gap Cases:**
  1. **Onboarding matrix omits `360`/`430` widths, `1.3x` scale, `E03C` keyboard inset, and `TargetPlatform.android` (`>= 48dp`) at `1.6x` (`lines 350-366`):**
     - `lines 350-355` only iterate `<double>[320, 393]` × `<double>[1.0, 1.6]` and hardcode `platform = scale == 1.6 ? TargetPlatform.iOS : TargetPlatform.android`. Consequently, **`TargetPlatform.android` (`>= 48dp`, stricter than iOS `44pt`) is never tested at `1.6x` text scale on any of `E03..E03F` or `A04`**, widths `360` and `430` and scale `1.3` are skipped on all 7 onboarding screens, and `keyboardBottom: 300` is skipped on `E03C` (`maxLines: 3` summary note + skills inputs).
  2. **Auth/Shell/Settings matrix couples `platform` and `themeMode` to `width` and mounts `LS-P06` unauthenticated (`lines 81-125, 306-320`):**
     - `320`/`393` only ever run `TargetPlatform.android` + `ThemeMode.dark` (never Light, never iOS at `320dp + 300dp` keyboard), while `360`/`430` only ever run `TargetPlatform.iOS` + `ThemeMode.light` (never AMOLED Dark, never Android).
     - `_buildRouteHarness('/profile/settings')` (`line 96`) uses an empty `InMemorySecureTokenStore()`, leaving `authState.profile == null` so `settings_account_summary_tile` (`account_settings_screen.dart:287-294`) is never rendered during `LV-20`.
  3. **Touch-target helper omits `AzyncAdaptiveSwitch`, iOS shell `nav_item_*`, and non-empty guard (`lines 215-242`):**
     - `_assertInteractiveTargetsMeetMinimum` checks only `FilledButton`/`OutlinedButton`/`ElevatedButton`/`TextButton` without asserting `checkedCount > 0`, missing `AzyncAdaptiveSwitch` (`LS-P06`, `A04`, `/home`) and `nav_item_home..profile` on `TargetPlatform.iOS` (`>= 44pt`).
  4. **`PopScope` dirty-form guard omits `E03B` and discard-confirmation reset/navigation (`lines 439-489`):**
     - Brief `#318` explicitly requires `PopScope dirty-form discard confirm on Android Back (E03B, E03C, A04)`. `lines 439-489` omit **`E03B`** (`onboarding_goal_role_field`) completely and never verify tapping `onboardingDiscardConfirm` (discarding dirty input on `E03B`/`E03C` and returning `A04` to `/onboarding`).
     - Also note `poc-results/S01-04/report.md:15` states `5/5 groups` when the file currently has `3` groups / `5` tests (and in `SETUP.md:50-60`, `#### Alternative Windows Android device: MEmu Player` was inserted mid-list inside item `4.` before `- **Build cache & speed hygiene:**`).
- **Smallest Requested Change:**
  1. Cover `[320, 360, 393, 430]` × `[1.0, 1.3, 1.6]` across both route and onboarding (`E03..E03F`, `A04`) suites, decoupling `platform` and `themeMode` from `width` so BOTH `TargetPlatform.android` (`>= 48dp`) and `TargetPlatform.iOS` (`>= 44pt`) and BOTH Light & AMOLED Dark are verified (including `320dp × 1.6x + 300dp` keyboard inset on `E01`, `E02`, `E04`, `E03B`, `E03C`, `A04`, and authenticated `P06`).
  2. Extend `_assertInteractiveTargetsMeetMinimum` to verify `AzyncAdaptiveSwitch` (and `nav_item_*` when bottom nav is visible) and assert `checkedCount > 0`.
  3. Add `E03B` to the `PopScope` dirty-back test alongside `E03C` and `A04`, asserting both `Cancel` (preserves dirty input) and `Confirm` (`onboardingDiscardConfirm` resets dirty input on `E03B`/`E03C` and returns `A04` to `/onboarding`).
  4. Update `poc-results/S01-04/{report.md,agy-review.md}` test counts accurately and move `SETUP.md`'s `#### Alternative Windows Android device: MEmu Player` subheading immediately after `- **Build cache & speed hygiene:**` (keeping all anchors intact).
- **Impact if Skipped:**
  - `TargetPlatform.android` (`>= 48dp`) at `1.6x` scale on onboarding, `E03C` keyboard-open layout, authenticated `LS-P06` summary tile, and `E03B` `PopScope` back protection remain unverified while `report.md` claims full matrix coverage.

#### `IR-S01-04-03` — `MEDIUM` (`Should fix`) — `E2E-10` Account Deletion Comment Claims `Beta` Session Isolation Without Asserting `Beta` Survival Post-Purge
- **Owner:** `@s01-04-e2e`
- **Status:** `RESOLVED` (Round 2 — `s01-04-e2e-entry-onboarding-lifecycle.spec.ts:581-586` asserts `GET /me` with `Bearer ${betaBearer}` returns `200` and `accountId === 'acct_beta'`)
- **File & Lines:**
  - `tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts:574-580`
- **Concrete Reproduction / Failure Case:**
  - `Beta` registers, verifies, and signs in (`betaBearer`, `line 406`) before `Alpha` executes `POST /me/delete` (`line 525`). At `line 574`, the test comments `// Verify Alpha's auth sessions were purged while Beta's session remains isolated`, but `lines 575-579` only assert `auth_sessions WHERE token = alphaBearer2` has `length === 0`.
  - If `AccountDeletionService` had an unscoped `DELETE` bug on `auth_sessions`, `auth_users`, or `accounts` that collaterally deleted or invalidated `Beta`, `lines 575-579` would still pass!
- **Smallest Requested Change:**
  - Immediately after `line 579` in `tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts`, assert that `GET ${baseUrl}/me` with `Authorization: Bearer ${betaBearer}` still returns HTTP `200` with `accountId === 'acct_beta'`, proving `Alpha`'s hard purge had zero cross-account collateral impact on `Beta`. Re-run `pnpm check:ts` and `pnpm exec vitest run tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts` (`0` leftover containers).
- **Impact if Skipped:**
  - Leaves cross-tenant survival during hard `POST /me/delete` execution unasserted despite the inline claim at `line 574`.

---

### 4. Not Checked / Explicit Boundaries
- Physical iOS / macOS hardware runtime (`TargetPlatform.iOS` verified at Flutter widget/adaptive level only; macOS permanently out of project target matrix per `O-02`).
- Android 13+ (`API 33+`) live OS `POST_NOTIFICATIONS` system dialog and manual TalkBack/VoiceOver screen-reader pass (MEmu runs Android 9 / API 28; `API 33+` & live TalkBack remain gated pre-`REL-01`).
- Zero live external LLM/search/email/push calls (`paidProviderCalls: 0`).

---

## Round 2 — Visual Golden & Remediation Audit (`2026-12-26T17:29+07:00`)

### 1. Remediation Status of Round 1 Findings
- **`IR-S01-04-03` (`RESOLVED`):** `tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts:581-586` now asserts `GET ${baseUrl}/me` with `Authorization: Bearer ${betaBearer}` returns HTTP `200` (`accountId === 'acct_beta'`) immediately after `Alpha`'s hard purge.
- **`IR-S01-04-01` (`RESOLVED` — and exposed `IR-S01-04-04`):** `FontLoader('BeVietnamPro')` (`Regular, Medium, SemiBold, Bold`) is loaded in `setUpAll` in both `s01_04_entry_brand_golden_test.dart` and `s01_04_lv20_a11y_responsive_test.dart`. Visual inspection of `e01_sign_in_{light,dark}_*.png` and `e03_welcome_{light,dark}_*.png` confirms crisp `Be Vietnam Pro` typography and UTF-8 NFC Vietnamese diacritics (`0` tofu boxes).
- **`IR-S01-04-02` (`PARTIALLY_RESOLVED`):** `[320, 360, 393, 430]` × `[1.0, 1.3, 1.6]` × `TargetPlatform.{android,iOS}` × Light/Dark + `300dp` keyboard inset, authenticated `LS-P06` (`settings_account_summary_tile`), `AzyncAdaptiveSwitch`/`nav_item_*` target sizes (`checkedCount > 0`), `E03B`/`E03C`/`A04` `PopScope` Cancel+Confirm, and `SETUP.md:49-61` list nesting are resolved. However, `s01_04_lv20_a11y_responsive_test.dart:546` changed `/home` `BRAND-07` viewport from `Size(393, 852)` to `Size(430, 852)`, masking `IR-S01-04-04`.

### 2. New Finding Exposed by Real `BeVietnamPro` Metrics

#### `IR-S01-04-04` — `HIGH` (`Must fix`) — Real `BeVietnamPro` Metrics Cause `AzyncShellScaffold` to Lose the Elevated Center `Agent` Orb & Robot Mascot on `360–393dp @ 1.0x` Phones (Including `h01_shell_*.png` Goldens)
- **Owner:** `@coordinator` (1-file scope authorization on `apps/mobile/lib/features/shell/azync_shell_scaffold.dart`) -> `@s01-04-mobile`
- **Status:** `RESOLVED` (Round 3 — `azync_shell_scaffold.dart:61-66, 436-441, 530-535` sets `fontSize: 11, fontWeight: w600/w500, letterSpacing: 0` on nav labels while keeping `AzyncTheme.textTheme.labelSmall` untouched; visual inspection of `h01_shell_{light,dark}_{windows,linux}.png` and widget assertions at `360dp` & `393dp` `@ 1.0x` confirm the elevated `64×64dp` center `Agent` orb + Page 22 Robot Mascot render crisply while `320dp × 2.0x` retains `nav_pill_scroll_fallback`)
- **File & Lines:**
  - `apps/mobile/lib/features/shell/azync_shell_scaffold.dart:61-100, 434-438, 526-530`
  - `apps/mobile/test/goldens/h01_shell_{light,dark}_{windows,linux}.png` (`393x852 @ 1.0x`)
  - `apps/mobile/test/s01_04_lv20_a11y_responsive_test.dart:545-558`
- **Concrete Reproduction / Visual Evidence:**
  - Visual inspection of regenerated `apps/mobile/test/goldens/h01_shell_light_windows.png`, `h01_shell_dark_windows.png`, and `h01_shell_light_linux.png` (`393×852 @ 1.0x`) shows that **the elevated `64×64dp` circular purple center `Agent` orb and Page 22 Robot Mascot (`agent_robot_mascot.png`) completely disappeared from `LS-H01`**, replaced by the flat horizontal-scroll `nav_pill_scroll_fallback` bar!
  - **Root cause in `azync_shell_scaffold.dart:61-65, 96`:** Material 3's default `baseTextTheme.labelSmall` carries `letterSpacing: 0.5` (not cleared in `app_theme.dart:157-162`), and `azync_shell_scaffold.dart:63, 435` measures/renders nav labels at `12sp` + `FontWeight.w700` (exceeding `DESIGN_TOKENS.md:99-102` locked `400/500/600` weights). With real `BeVietnamPro` loaded (`widthFactor = 1.0`), `'Workspace'` measures `~74dp`, exceeding `maxLabelWidth = (393 - 24 - 8 - 2) / 5 = 71.8dp` at `393dp @ 1.0x` (and `65.2dp` at `360dp @ 1.0x`). Prior `Ahem` tests hid this bug because `azync_shell_scaffold.dart:87` multiplied `Ahem` width by `0.55` (`9 * 12 * 0.55 = 59.4dp`).
  - Violates `S01-04.md:15` (`LS-H01 5-Tab Shell (elevated center Agent button)`), `EXIT_GATE.md:6`, `ACCEPTANCE.md` (`LV-20` & `BRAND-07`), and `ADAPTIVE_COMPONENTS.md:44-48` (center floating Agent control with Page 22 Robot Mascot is mandatory on standard `360–430dp @ 1.0x` viewports; accessible fallback activates only under narrow `320dp` or high OS text scaling).
- **Smallest Requested Change:**
  1. Authorize `@s01-04-mobile` to update `apps/mobile/lib/features/shell/azync_shell_scaffold.dart` nav label style (`measureWidth`, `_ShellNavItem`, `_CenterAgentNavItem`) to `letterSpacing: 0` and `fontWeight: selected ? FontWeight.w600 : FontWeight.w500` (and `fontSize: 11` if needed so `'Workspace'` <= `65.2dp`, guaranteeing BOTH `360dp @ 1.0x` and `393dp @ 1.0x` render the elevated `64×64dp` center `Agent` orb + Page 22 Robot Mascot while `320dp × 2.0x` still switches cleanly to `nav_pill_scroll_fallback`).
  2. In `apps/mobile/test/s01_04_lv20_a11y_responsive_test.dart:545-558`, assert `find.byType(AzyncAgentMascotAvatar)` and `find.byKey(const Key('nav_agent_orb'))` at `Size(360, 852)` / `Size(393, 852)` (`1.0x`) rather than bumping to `430`.
  3. Regenerate `h01_shell_{light,dark}_{windows,linux}.png` (and `today_shell_{light,dark}_{windows,linux}.png` if `p10_7` nav label pixels change) on Linux Docker FIRST (`--rm`) then Windows (`flutter pub get --offline`), visually confirm the elevated center `Agent` orb + Robot Mascot appears in `h01_shell_*`, and pass `flutter test --concurrency=2` without `--update-goldens` on both OSes + MEmu `mobile:bs:test` / `mobile:bs:smoke`.
- **Impact if Skipped:**
  - Every real Android and iOS phone with `<= 393dp` logical width (`360dp`, `375dp`, `390dp`, `393dp`) at default `1.0x` OS text scale loses the signature elevated center `Agent` orb and Page 22 Robot Mascot in production, and the committed `h01_shell_*.png` goldens lock in the broken fallback state.

---

## Round 3 — Final Post-Remediation Verification & Sign-Off (`2026-12-27T15:34+07:00`)

### 1. Final Finding Disposition (`4/4` `RESOLVED`, `0` Unresolved)
| Finding ID | Severity | Owner | Summary | Final Status |
|---|---|---|---|---|
| `IR-S01-04-01` | `MEDIUM` (`Should fix`) | `@s01-04-mobile` | `FontLoader('BeVietnamPro')` (`Regular, Medium, SemiBold, Bold`) loaded in `s01_04_entry_brand_golden_test.dart` & `s01_04_lv20_a11y_responsive_test.dart`; crisp Vietnamese diacritics visually verified across all 12 `s01_04` golden PNGs (`0` tofu boxes). | **`RESOLVED`** |
| `IR-S01-04-02` | `HIGH` (`Must fix`) | `@s01-04-mobile` | Full `[320, 360, 393, 430]` × `[1.0, 1.3, 1.6]` × `TargetPlatform.{android,iOS}` × Light/Dark + `300dp` keyboard matrix, authenticated `LS-P06` (`settings_account_summary_tile`), `AzyncAdaptiveSwitch`/`nav_item_*` targets (`checkedCount > 0`), `E03B`/`E03C`/`A04` `PopScope` Cancel+Confirm, `360dp`/`393dp` `@ 1.0x` `nav_agent_orb` + Mascot assertions, and `SETUP.md` nesting verified. | **`RESOLVED`** |
| `IR-S01-04-03` | `MEDIUM` (`Should fix`) | `@s01-04-e2e` | `s01-04-e2e-entry-onboarding-lifecycle.spec.ts:581-586` asserts `GET /me` with `Bearer ${betaBearer}` returns `200` (`accountId === 'acct_beta'`) after `Alpha`'s `POST /me/delete` hard purge. | **`RESOLVED`** |
| `IR-S01-04-04` | `HIGH` (`Must fix`) | `@coordinator` / `@s01-04-mobile` | Coordinator-approved minimal fix in `azync_shell_scaffold.dart:61-66, 436-441, 530-535` (`fontSize: 11, fontWeight: w600/w500, letterSpacing: 0` on bottom-nav labels; `AzyncTheme.textTheme.labelSmall` untouched). Regenerated `h01_shell_*` & `today_shell_*` (`_linux.png` & `_windows.png`) visually inspected: elevated `64×64dp` circular purple center `Agent` orb + Page 22 Robot Mascot render crisply at `360dp` & `393dp` `@ 1.0x` while `320dp × 2.0x` still activates `nav_pill_scroll_fallback`. | **`RESOLVED`** |

### 2. Independently Re-Executed Commands & Observed Results (Round 3 Post-Final-Edit)
1. `git diff --stat package.json pnpm-lock.yaml apps/mobile/pubspec.yaml apps/mobile/pubspec.lock apps/api packages` -> **EXIT `0`** (`0` changes; `poc-results/S00-01/bluestacks-check.png` & `Azync_Final_Handoff/` preserved untouched)
2. `git diff --check` -> **EXIT `0`**
3. `pnpm build:ts` -> **EXIT `0`**
4. `pnpm check:ts` (`pnpm -r check && tsc -p tests/tsconfig.json --noEmit`) -> **EXIT `0`**
5. `pnpm exec eslint scripts tools packages apps tests` -> **EXIT `0`**
6. `pnpm exec vitest run tests/unit/bluestacks-dev.spec.ts tests/unit/s00-16-observability-acceptance.spec.ts` -> **EXIT `0`** (`2/2` files, `12/12` tests passed in `3.71s`)
7. `pnpm exec vitest run tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts` -> **EXIT `0`** (`1/1` file, `3/3` tests passed in `25.32s`, suite `9791ms`: `E2E-01` `870ms`, `E2E-02 / LV-01` `367ms`, `E2E-10 / LV-21` `714ms`)
8. `python tools/validate_handoff.py` -> **EXIT `0`** (`PASS: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows`)
9. `pnpm poc:validate` -> **EXIT `0`** (`PASS: validated 19 PoC bundle(s) (95 results files) with 0 schema/link/secret errors`)
10. Linux Docker (`--rm`, **without** `--update-goldens`, executed **before** Windows `flutter pub get --offline`):
    `docker run --rm -v "D:/azync:/workspace" -w /workspace/apps/mobile ghcr.io/gmeligio/flutter-android:3.47.7 bash -c "git config --global --add safe.directory /workspace && flutter pub get && flutter test --concurrency=2"` -> **EXIT `0`** (`+90: All tests passed!`)
11. Windows Host (`flutter pub get --offline` restored immediately, **without** `--update-goldens`):
    `cd apps/mobile && flutter pub get --offline && flutter analyze && flutter test --concurrency=2` -> **EXIT `0`** (`flutter analyze`: `0` issues; `flutter test --concurrency=2`: `00:36 +90: All tests passed!`)
12. Live MEmu Player (`127.0.0.1:21503`, `G011A`, Android 9 / API 28 `x86_64`, kept running):
    - `pnpm mobile:bs:ensure` -> **EXIT `0`** (`MEmu Player ready (127.0.0.1:21503, loopback-verified, warm session reused).`)
    - `pnpm mobile:bs:test -- --timeout-ms 300000` -> **EXIT `0`** (`00:12 +1: All tests passed!`)
    - `pnpm mobile:bs:smoke -- --timeout-ms 300000` -> **EXIT `0`** (`BlueStacks smoke PASS (com.azync.mobile/.MainActivity relaunched cleanly after force-stop; 0 crashes).`)
13. `docker ps -a` -> **EXIT `0`** (`0` leftover `postgres:18.7`, `testcontainers/ryuk`, or `flutter-android:3.47.7` containers)

### 3. Ponytail Summary — Skipped / Unchecked Items & Remaining Risks
- **Unchecked / Out of Local Windows & MEmu Scope:** Physical iOS/macOS device runtime (`TargetPlatform.iOS` verified via Flutter widget/adaptive tests only; macOS permanently removed per `O-02`); Android 13+ (`API 33+`) runtime `POST_NOTIFICATIONS` system dialog and manual TalkBack/VoiceOver screen-reader pass (MEmu runs Android 9 / API 28; `API 33+` & TalkBack remain gated pre-`REL-01`); live external auth email/push/LLM/discovery providers (`paidProviderCalls: 0`, gated at `REL-01`).
- **Residual Risk (Low, Non-Blocking):** On MEmu Android 9 (`API 28`), running `mobile:bs:smoke` (`adb install -r`) in the exact sub-second after `mobile:bs:test` instrumentation exits can hit a transient package-manager teardown lock unless `am force-stop com.azync.mobile` completes first (`smoke` itself passes cleanly with `0` crashes).
- **Verdict:** **`PASS`** — approved for Phase 8 local checkpoint and Phase 9 human owner acceptance.

