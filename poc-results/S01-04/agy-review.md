# S01-04 Self-Review (`SELF_REVIEW` — Mobile / Tooling / Goldens / MEmu Track)

- **Reviewer Role:** `s01-04-mobile` (`SELF_REVIEW` — NOT independent review; `verifier-9` performs `INDEPENDENT_REVIEW` in `poc-results/S01-04/agent-review.md`)
- **Discipline:** Ponytail `full` (`correctness -> safety -> scale -> risky-code tests -> speed -> lean`)
- **Branch:** `feat/s01-space-remediation` (base `336deba`)

## 1. Changed Files Audit
- `tools/bluestacks-dev.mjs`: Added `--device <host:port>`, `AZYNC_ANDROID_DEVICE || AZYNC_BLUESTACKS_DEVICE` env override, and automatic loopback-verified `127.0.0.1:21503` (MEmu Player) warm-session probe when `127.0.0.1:5555` is not listening; `stopBlueStacks()` logs cleanly without touching MEmu processes.
- `tests/unit/bluestacks-dev.spec.ts`: Preserved all existing exports/tests and added tests for `--device`, non-loopback rejection, missing `--device` value, and port `21503` `netstat` loopback validation (`6/6` passed).
- `SETUP.md`: Documented MEmu Player (`127.0.0.1:21503`, Android 9 / API 28, `x86_64`) and `--device` / `AZYNC_ANDROID_DEVICE` support after `- **Build cache & speed hygiene:**` while preserving `#selected-windows-android-device-bluestacks-5` and `#selected-windows-android-device-ldplayer-9` anchors intact.
- `apps/mobile/lib/features/shell/azync_shell_scaffold.dart` (coordinator-approved `IR-S01-04-04` fix): Set `fontSize: 11, fontWeight: w600/w500, letterSpacing: 0` on bottom-nav labels so the elevated `64x64dp` circular purple center `Agent` orb (`nav_agent_orb`) + Page 22 Robot Mascot render cleanly at both `360dp @ 1.0x` and `393dp @ 1.0x` with real `BeVietnamPro` while `320dp x 2.0x` still activates `nav_pill_scroll_fallback`.
- `apps/mobile/test/s01_04_lv20_a11y_responsive_test.dart`: Loaded `BeVietnamPro` via `FontLoader`, verified WCAG `>= 4.5:1` / `>= 3.0:1` contrast, `[320, 360, 393, 430]` × `[1.0, 1.3, 1.6]` × `TargetPlatform.{android,iOS}` × Light/Dark + `300dp` keyboard inset across `LS-E01`, `LS-E02`, `LS-E04`, `E03..E03F`, `A04`, `LS-H01`, and authenticated `LS-P06` (`settings_account_summary_tile`), `>= 48dp` Android / `>= 44pt` iOS including `AzyncAdaptiveSwitch` & `nav_item_*`, `nav_agent_orb` + Mascot at `360dp` and `393dp` @ `1.0x`, `BRAND-07`, `Semantics`, and `PopScope` Cancel+Confirm on `E03B, E03C, A04`.
- `apps/mobile/test/goldens/s01_04_entry_brand_golden_test.dart` + 12 PNG baselines (`e01_sign_in_{light,dark}_{windows,linux}.png`, `e03_welcome_{light,dark}_{windows,linux}.png`, `h01_shell_{light,dark}_{windows,linux}.png`): Loaded `BeVietnamPro` via `FontLoader` (`setUpAll`), visually verified crisp Vietnamese diacritics, and passed `90/90` on both Linux Docker `3.47.7` and Windows `3.47.7` without `--update-goldens` (`p10_7_golden_test.dart` also passing).
- `apps/mobile/integration_test/app_test.dart`: Upgraded to test real `FlutterSecureStorageTokenStore` + `SyntheticDioAdapter` flow (`LS-E01` sign-in -> `E03..E03C` -> cold-restart resume at `E03D` -> `E03F` -> `LS-H01` 5-tab -> `LS-P06` Light/Dark toggle -> sign out) on live MEmu (`127.0.0.1:21503`, `1/1` passed).
- `poc-results/S01-04/{logs/memu-s01-verification-redacted.txt,report.md,agy-review.md,pr-summary.md}`: Evidence artifacts recorded.

## 2. Ponytail Priority Checklist
- **Correctness:** Caught and fixed `ProviderScope` state reuse in `s01_04_lv20_a11y_responsive_test.dart` (`UniqueKey()` + `SizedBox.shrink()`), 3 unused imports flagged by `flutter analyze`, and real Android `EncryptedSharedPreferences` async timing in `app_test.dart` (`_pumpUntilFound`).
- **Safety:** Loopback-only (`127.0.0.1` / `::1`) ADB listener enforcement preserved on both `5555` and `21503`; `0` new dependencies; `paidProviderCalls: 0`; `0` edits to `apps/api/`, `packages/`, `tests/integration/`, `docs/execution/`, `pubspec.*`, `package.json`.
- **Scale & Risky-Code Tests:** Tested `320dp` × `1.6x` + `300dp` keyboard inset and real `FlutterSecureStorageTokenStore` cold-restart resume on Android 9 `x86_64` MEmu.
- **Skipped / Unchecked & Risks:** Physical iOS/macOS runtime and `API 33+` runtime `POST_NOTIFICATIONS` / TalkBack manual pass remain out of local Windows/MEmu scope (documented in `report.md`).
