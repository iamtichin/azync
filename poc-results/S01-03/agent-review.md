# S01-03 Independent Review (`INDEPENDENT_REVIEW` — `Ponytail full`)

- **Task ID:** `S01-03` — Mobile Auth (`LS-E01`–`LS-E04`), 6-Step Onboarding (`E03..E03F` + `A04` Draft), Deep-Link Redirect Fix & Account Settings (`LS-P06`)
- **Branch / Workspace:** `feat/s01-space-remediation` (`D:\azync`, uncommitted working tree atop `b3d2ad1`)
- **Reviewer:** `verifier-8` (`Gemini 4 Carbon (High)`, cold-context read-only reviewer; `SELF_REVIEW` by `s01-03-mobile` in `agy-review.md` NOT treated as independent review)
- **Date:** `2026-12-26T14:52+07:00` (Round 1) / `2026-12-26T15:03+07:00` (Round 2, Asia/Saigon)
- **Verdict:** **PASS** (`0` unresolved findings; `5/5` Round 1 blocking findings `IR-S01-03-01`..`IR-S01-03-05` `RESOLVED` and verified against freshly executed checks; ready for Phase 8 local checkpoint & Phase 9 owner review)

---

## 1. Diff & Connected-Caller Scope Inspected

- **Dependency & boundary lock:**
  - `git diff --stat apps/mobile/pubspec.yaml apps/mobile/pubspec.lock package.json pnpm-lock.yaml apps/api packages`: empty (`0` new Dart/npm dependencies, `0` backend API or shared package edits).
  - Pre-existing untracked `poc-results/S00-01/bluestacks-check.png` and gitignored `Azync_Final_Handoff/` preserved untouched; `paidProviderCalls: 0`; `0` device/BlueStacks executions (paused per owner instruction `2026-12-25`).
- **Contracts, fixtures & HTTP epoch/idempotency fencing:**
  - `apps/mobile/lib/core/contracts/mobile_contracts.{dart,freezed.dart,g.dart}`: `CareerLevel` (+ `CareerLevelWireX.wireValue` returning `null` for `unknown`), `OnboardingStep` (`E03`, `E03B`, `E03C`, `E03D`, `A04`, `E03E`, `E03F`, `COMPLETED` + `isSkippable` & `wireValue`), `NotificationOnboardingChoice` (`unset`, `granted`, `skipped`), `OnboardingCareerGoal`, `OnboardingCareerContext`, `OnboardingAgentDraft`, `OnboardingStateView`, `PatchOnboardingInput` (`@JsonSerializable(explicitToJson: true)` + `@JsonKey(includeIfNull: false)` on optional fields), and `MeProfileResponse` (`@JsonSerializable(explicitToJson: true)`), matching `packages/contracts/src/onboarding.ts` 1:1.
  - `tests/fixtures/mobile/contracts_fixtures.json`: added `meProfileSample` and `patchOnboardingSample` while keeping all existing `S00-12` / `P10.4` fixture keys intact.
  - `apps/mobile/lib/core/network/epoch_http_client.dart`: `patchIdempotent` shares `_mutateIdempotent` in-flight mutex (`F08`), attaches `Authorization: Bearer ...` + `Idempotency-Key`, fences stale `AccountEpochState` responses (`F03`), and exposes `parseBoundaryError`.
- **Deep-link unauthenticated redirect & router guard compatibility seam:**
  - `apps/mobile/lib/core/notifications/notification_recovery_service.dart` & `apps/mobile/test/p06_notifications_recovery_test.dart`: `resolveIncomingDeepLink` returns `'/auth/sign-in'` when unauthenticated while storing `rawRoute` in `pendingDeepLinkProvider` and keeping all `s00-16-observability-acceptance.spec.ts` route/key invariants intact.
  - `apps/mobile/lib/core/router/app_router.dart`, `apps/mobile/lib/{main,app}.dart`, `apps/mobile/test/main_test.dart`, `apps/mobile/integration_test/app_test.dart`: `createAppRouter(enableAuthGuard: false)` default keeps all existing shell & `p10_7` golden suites passing unchanged (`0%` pixel drift), while `appRouterProvider` enables `enableAuthGuard: true` with `authRouterRefreshProvider`, routing unauthenticated users to `/auth/sign-in` (preserving allowed incoming deep links), incomplete onboarding users to `/onboarding/agent-setup` (when `currentStep == 'A04'`) or `/onboarding`, and completed users to consumed `pendingDeepLinkProvider` or `/home`.
- **Auth (`LS-E01`, `LS-E02`, `LS-E04`), 6-step onboarding (`LS-E03` + `A04`) & settings (`LS-P06`):**
  - `apps/mobile/lib/features/auth/data/auth_repository.dart`, `apps/mobile/lib/features/auth/state/auth_controller.dart`, `apps/mobile/lib/features/onboarding/state/onboarding_controller.dart`.
  - `apps/mobile/lib/features/auth/presentation/{sign_in_screen,sign_up_screen,recovery_screen}.dart`, `apps/mobile/lib/features/onboarding/presentation/{onboarding_flow_screen,onboarding_agent_setup_screen}.dart`, `apps/mobile/lib/features/profile/presentation/account_settings_screen.dart`.
  - `apps/mobile/lib/core/l10n/{app_vi.arb,azync_localizations.dart}`: `151` UTF-8 NFC keys covering all auth, verification, dev mailbox, onboarding, settings, router shell, and error/offline states.
  - Brand & adaptive compliance verified against `docs/design/*.md`: `AzyncLabeledField` external persistent labels on every input (`UI-05`), strict separation of Option C lockups (`AzyncStackedHeroLockup` / `AzyncHorizontalLockup`) vs `AzyncAgentMascotAvatar` (`E03D`, `A04`, `/agent` only — `BRAND-07`), adaptive dialogs/sheets/pickers/switches/spinners, `minTouchTargetFor(platform)` (`>= 48dp` Android / `>= 44pt` iOS), `PopScope` dirty-form discard guard, `0` automatic AI calls on onboarding (`LV-01`), Sign Out (device binding revoke + session clear, preserving server schedules) vs two-step typed `XOA TAI KHOAN` Account Deletion (`POST /me/delete` + local purge — `LV-21`).

---

## 2. Independent Verification Commands Executed (Round 1 & Round 2)

| Round | Command | Exit Code | Observed Result |
|---|---|---|---|
| R1 | `git diff --check` | `2` (FAIL) | Trailing whitespace in `apps/mobile/lib/core/contracts/mobile_contracts.freezed.dart:3427,3652` |
| **R2** | `git diff --check` | **`0` (PASS)** | `0` whitespace or conflict-marker issues across all modified files |
| **R2** | `node tools/check-flutter-version.mjs` | **`0` (PASS)** | `Flutter SDK check PASS: 3.47.7 (matches apps/mobile/pubspec.yaml)` |
| **R2** | `pnpm exec vitest run tests/unit/s00-16-observability-acceptance.spec.ts` | **`0` (PASS)** | `6/6` tests passed (`52ms`, `P10.4` contract parity & `P10.7` golden integrity green) |
| **R2** | `pnpm mobile:analyze` | **`0` (PASS)** | `No issues found! (ran in 8.8s)` |
| **R2** | `cd apps/mobile && flutter test --concurrency=2` *(without `--update-goldens`)* | **`0` (PASS)** | **`78/78` tests passed** (including `s01_03_auth_onboarding_settings_test.dart`, `p10_7_golden_test.dart` `2/2` with `0%` drift, `s01_02`, `s01_05`, `main_test`, `p06_notifications_recovery_test`) |
| **R2** | `node -e "... NFC & JSON check on app_vi.arb & azync_localizations.dart"` | **`0` (PASS)** | `NFC PASS, arb keys: 151` |
| **R2** | `python tools/validate_handoff.py` & `pnpm poc:validate` | **`0` (PASS)** | `22` task cards, `92` gate records, `19` PoC bundles (`95` results files) valid with `0` errors |

---

## 3. Findings & Remediation Log (`ponytail-review`: correctness -> safety -> scale -> risky-code tests -> speed -> lean)

| ID | Severity | File / Line | Round 1 Concrete Failure Case | Round 2 Verified Resolution | Status |
|---|---|---|---|---|---|
| `IR-S01-03-01` | Blocking (Gate Hygiene) | `apps/mobile/lib/core/contracts/mobile_contracts.freezed.dart:3427,3652` | `git diff --check` failed with exit code `2` on trailing whitespace emitted by `build_runner`. | Trailing whitespace stripped in `mobile_contracts.freezed.dart`; `git diff --check` verified exit `0`. | `RESOLVED` |
| `IR-S01-03-02` | Blocking (Correctness / Contract Parity) | `apps/mobile/lib/core/contracts/mobile_contracts.dart:198-250,337-399`, `auth_repository.dart:38-42,131-171`, `onboarding_controller.dart:40-44,69-176` | Nested DTO `toJson()` lacked `explicitToJson: true` (`fromJson(me.toJson())` threw `TypeError`), `PatchOnboardingInput.toJson()` emitted `null` for omitted `.optional()` keys, `CareerLevel.unknown` `.name` sent `'unknown'`, and `120`/`60`/`500`/`20` bounds were unguarded. | Enabled `@JsonSerializable(explicitToJson: true)` on `OnboardingStateView`/`PatchOnboardingInput`/`MeProfileResponse` + `@JsonKey(includeIfNull: false)` on `PatchOnboardingInput` optional fields, added `CareerLevelWireX.wireValue` (`unknown -> null`), `OnboardingStepWireX.isSkippable`, `_boundText` + `TextFormField.maxLength` (`120`/`60`/`500`/`20`), and `fromJson(me.toJson())` round-trip assertions. | `RESOLVED` |
| `IR-S01-03-03` | Blocking (Correctness / State Machine) | `apps/mobile/lib/core/router/app_router.dart:54-74`, `onboarding_flow_screen.dart:36-61,78-96`, `onboarding_agent_setup_screen.dart:36-60` | Cold start at persisted `currentStep: 'A04'` routed to `/onboarding` (`E03D`) instead of `/onboarding/agent-setup`; controllers did not hydrate persisted drafts; confirming `PopScope` `"Rời khỏi"` kept unsaved text in fields. | `app_router.dart` routes `!isOnboardingRoute` with `OnboardingStep.agentSetup` directly to `'/onboarding/agent-setup'` (and captures unauthenticated allowed deep links); both onboarding screens hydrate from `flow.view` (`agentDraft ?? careerGoal` fallback on `A04`); `"Rời khỏi"` resets fields via `_hydrateFromView(view, force: true)`. | `RESOLVED` |
| `IR-S01-03-04` | Blocking (Safety & Correctness) | `apps/mobile/lib/features/auth/state/auth_controller.dart:120-128,200-216,311-355`, `auth_repository.dart:72-89`, `sign_up_screen.dart:155,238,243-259`, `app_router.dart:148-204,350-499`, `app_vi.arb:135-152` | `bootSession()` left `accountEpochProvider` authenticated on `403`/network errors (split-brain & dead token residue); offline/timeout/`VALIDATION_FAILED`/`FORBIDDEN`/sign-in `403` boundary/Better Auth `400` mapped untruthfully; `LS-E02` lacked fail-closed dev mailbox helper; literals remained in `sign_up_screen.dart` & `app_router.dart`. | `bootSession()` always clears `accountEpochProvider.signOut()` on failure and surfaces `_mapAuthError(error)`; added offline/timeout/`400`/`401`/`403`/`429` & canonical boundary mappings in `app_vi.arb`; wired fail-closed `GET /api/dev/synthetic-auth-outbox` (`sign_up_fetch_dev_token_btn`); localized remaining literals while keeping `_HomeBranchScreen` pixel-identical (`0%` `p10_7` golden drift). | `RESOLVED` |
| `IR-S01-03-05` | Blocking (Correctness & Risky-Code Tests) | `apps/mobile/lib/features/profile/presentation/account_settings_screen.dart:25-32,174-305`, `s01_03_auth_onboarding_settings_test.dart:280-288,734-930` | `AccountSettingsScreen` missed `syncOsPermission()` on mount, `PUT /notifications/preferences` sync, account summary (`displayName`/`email`), and `deleteAccount()` error banner; `320dp x 1.6x` test only checked `/auth/sign-in` (hiding a `ListTile` trailing overflow on `/profile/settings`). | `AccountSettingsScreen` syncs OS permission on mount, best-effort syncs `PUT /notifications/preferences`, renders `settings_account_summary_tile` + `settings_error_banner`, and uses a vertical responsive push-permission layout; `s01_03_auth_onboarding_settings_test.dart` verifies all 6 `S01-03` routes at `320dp x 1.6x + 300dp keyboard` (`Android` & `iOS`) plus `A04` cold-start, `PopScope` discard reset, dev mailbox `404`/`200`, and `403` boot wipe (`78/78` green). | `RESOLVED` |

---

## 4. Unchecked / Skipped Items & Residual Risks (`Ponytail full`)

- **Paused device & Linux container runtime (`PAUSED` per owner instruction `2026-12-25`):** BlueStacks 5 `Pie64` Android runtime execution, manual Android TalkBack screen-reader verification, physical iOS/macOS Cupertino runtime testing, and headless Linux Docker `flutter test` were not executed in `S01-03` (`TargetPlatform.android` and `TargetPlatform.iOS` verified in Windows Flutter widget & golden tests; full E2E PostgreSQL + dual-OS golden expansion + device kill/resume staged for `S01-04`).
- **Cold-start non-default `initialLocation` before `bootSession()` microtask:** In `app_router.dart:49-52`, when `authState.status == AuthStatus.initial` (frame 0 before `bootSession()` resolves), `redirect` routes non-auth paths to `'/auth/sign-in'` before reaching the `status == AuthStatus.unauthenticated` deep-link capture block (`lines 55-64`). Standard app startup uses `initialLocation: '/home'` and incoming deep links resolve via `PendingDeepLinkNotifier.resolveIncomingDeepLink(...)` (verified end-to-end in `s01_03_auth_onboarding_settings_test.dart`); if OS platform-intent cold-launch URI routing is wired directly into `initialLocation` in `S01-04`/pre-`REL-01`, route it through `resolveIncomingDeepLink` before constructing `GoRouter`.
- **Paid provider calls:** `0`. **Owner acceptance:** `PENDING` (Phase 9).
