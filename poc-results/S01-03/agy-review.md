# S01-03 Self-Review (`SELF_REVIEW`)

- **Reviewer:** `s01-03-mobile` (implementer self-audit; NOT independent review — `verifier-8` owns `poc-results/S01-03/agent-review.md`)
- **Discipline:** Ponytail `full` (`correctness -> safety -> scale -> risky-code tests -> speed -> lean`)

## Audit Findings & Resolutions During Implementation

1. **Correctness & Safety — Bottom Sheet `TextEditingController` Disposal Race (`LS-P06`):**
   - **Found:** Initial `_showTypedDeleteConfirmation()` disposed a local `TextEditingController` immediately after `showAzyncAdaptiveBottomSheet` resolved, causing `TextEditingController was used after being disposed` during the closing animation, plus a `RenderFlex` overflow without `SingleChildScrollView`.
   - **Resolved:** Extracted `_DeleteAccountConfirmSheet` (`StatefulWidget`) owning `_controller.dispose()` in `State.dispose()` and wrapped content in `SingleChildScrollView` with `MediaQuery.viewInsetsOf(ctx).bottom` padding.

2. **Correctness — Freezed Wire Values vs Dart Enum Names (`OnboardingStep`):**
   - **Found:** `packages/contracts/src/onboarding.ts` uses `'E03'`, `'E03B'`, `'E03C'`, `'E03D'`, `'A04'`, `'E03E'`, `'E03F'`, `'COMPLETED'`.
   - **Resolved:** Mapped each Dart `OnboardingStep` enum value (`welcome`, `careerGoal`, `careerContext`, `agentSetupPrompt`, `agentSetup`, `notificationPermission`, `ready`, `completed`) with exact `@JsonValue(...)` annotations and `wireValue` helper.

3. **Backwards Compatibility — Existing Shell & Golden Tests:**
   - **Verified:** `createAppRouter({String initialLocation = '/home', bool enableAuthGuard = false, ...})` keeps `enableAuthGuard = false` as default so all existing `S01-02`, `S01-05`, and `P10.7` golden tests pass unchanged (`77/77`).

4. **Round 1 Remediation (`IR-S01-03-01`..`05`):**
   - `IR-S01-03-01`: Stripped trailing whitespace in `mobile_contracts.freezed.dart`; `git diff --check` now exits `0`.
   - `IR-S01-03-02`: Added `@JsonSerializable(explicitToJson: true)`, `@JsonKey(includeIfNull: false)` on `PatchOnboardingInput`, `CareerLevelWireX.wireValue`, `OnboardingStepWireX.isSkippable`, and `120`/`60`/`500`/`20` max-length bounds + `fromJson(dto.toJson())` round-trip tests.
   - `IR-S01-03-03`: Cold-start at `A04` routes directly to `/onboarding/agent-setup`, `OnboardingFlowScreen`/`OnboardingAgentSetupScreen` hydrate persisted `careerGoal`/`careerContext`/`agentDraft`, `PopScope` `"Rời khỏi"` resets unsaved edits, and unauthenticated deep links are preserved in `pendingDeepLinkProvider`.
   - `IR-S01-03-04`: `bootSession()` clears `accountEpochProvider` + `SecureTokenStore` on `401`/`403`/network failures and surfaces localized errors; added fail-closed `GET /api/dev/synthetic-auth-outbox` helper on `LS-E02` and moved remaining literals in `sign_up_screen.dart` & `app_router.dart` to `AzyncLocalizationsVi` (keeping `_HomeBranchScreen` identical for `0%` `p10_7` golden drift).
   - `IR-S01-03-05`: `AccountSettingsScreen` calls `syncOsPermission()` on mount, best-effort syncs `PUT /notifications/preferences`, renders signed-in `displayName`/`email` and `authState.errorMessage`, and fixed `ListTile` trailing overflow at `320dp x 1.6x`.

5. **Remaining Risks / Skipped Checks:**
   - Linux Docker headless `flutter test` and BlueStacks/physical device runtime were not executed (paused per task instructions).
   - Real PostgreSQL + NestJS end-to-end integration against `S01-03` mobile screens is staged for `S01-04`.
