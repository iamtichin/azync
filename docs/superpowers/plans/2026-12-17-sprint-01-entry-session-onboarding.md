# Sprint 01: Entry, Session, Design System & Minimal Onboarding Implementation Plan

> **For agentic workers:** Follow Azync's repository workflow in [AGENTS.md](../../../AGENTS.md), [AGENT_WORKFLOW.md](../../engineering/AGENT_WORKFLOW.md), and [SWARM_PLAYBOOK.md](../../engineering/SWARM_PLAYBOOK.md) (`agy --model gemini-4-hydrogen-medium` + cold-context `INDEPENDENT_REVIEW`, or parallel `/swarm` for Wave `01.1`). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship Sprint 01's complete vertical slice — email/password registration, verification, persistent session, anti-enumeration recovery, 6-step progressive skippable onboarding (`E03..E03F` + `A04` criteria draft, zero automatic AI runs), official `Modern Intelligence` + **Option C Logo System (`v1.2`)** Flutter design system with the 5-destination root shell (`Home`, `Jobs`, elevated center `Agent`, `Workspace`, `Profile`), and `LS-P06` Account Settings (Theme, Sign Out vs Account Deletion).

**Architecture:** Wave `01.1` splits cleanly into two zero-overlap parallel tracks: `S01-01` extends `@azync/contracts`, `@azync/database` (`0010_*.sql` adding `account_onboarding_states` under `22`-table `FORCE ROW LEVEL SECURITY`), and `apps/api` (`GET /me`, `PATCH /onboarding`, `POST /account/deletion-requests`, fail-closed synthetic dev mailbox), while `S01-02` replaces `apps/mobile`'s PoC theme/tabs with the 3-layer `Modern Intelligence` token architecture, dual-platform Android/iOS `.adaptive` component seams (`48dp` Android / `44pt` iOS, `cupertinoOverrideTheme`, `azync_adaptive_controls.dart`), pure-vector **Option C** brand widgets, offline SIL OFL `Be Vietnam Pro` fonts, centralized `vi` `.arb` localization, and the 5-branch `StatefulShellRoute.indexedStack`. Wave `01.2` (`S01-03`) wires the mobile screens (`LS-E01`–`LS-E04`, `LS-P06`) to the real API through those adaptive wrappers with `AccountEpoch` fencing, and Wave `01.3` (`S01-04`) runs E2E acceptance (`LV-01`, `LV-20`, `LV-21`), dual-platform `TargetPlatform.{android,iOS}` widget checks, dual-OS Windows/Linux goldens, and BlueStacks 5 `Pie64` kill/resume verification. In addition, **Event-Triggered Wave `01.S` (`S01-05`)** provides a zero-rework plug-in milestone for **when the owner retrieves and sends ChatGPT Space Pages `12–17`** (executing either before `S01-04` or carrying forward cleanly into Sprints `02–07` without stalling Sprint 01).

**Tech Stack:** Locked `S00-21` matrix — Node `24.18.0`, `pnpm@11.7.0`, TypeScript `6.0.3`, Vitest `5.1.2`, NestJS `12.6.3`, `better-auth@1.7.29`, `zod@4.6.7`, PostgreSQL `18.7`, `drizzle-orm@0.45.4`, Flutter `3.47.7` / Dart `^3.13.5` (`flutter_riverpod@2.6.1`, `go_router@14.8.1`, `dio@5.8.0+1`, `freezed@4.0.3`, `flutter_secure_storage@9.2.4`), BlueStacks 5 `Pie64` (`127.0.0.1:5555`).

**Spec:** [Sprint 01 Backlog](../../sprints/sprint-01/BACKLOG.md), [LEAN_MVP.md](../../product/LEAN_MVP.md) (`LP-01`, `LP-09`, `LP-12`), [FLOWS_AND_SCREENS.md](../../product/FLOWS_AND_SCREENS.md) (`LF-01`, `LF-02`, `LF-15`), [DOMAIN_API.md](../../contracts/DOMAIN_API.md), [DESIGN_HANDOFF.md](../../design/DESIGN_HANDOFF.md), [Official Logo System v1.2](../../design/logo-system/README.md), [ACCEPTANCE.md](../../testing/ACCEPTANCE.md) (`LV-01`, `LV-20`, `LV-21`).

## Global Constraints

- **Zero new external packages (`Ponytail full`):** `0` new npm packages in `package.json`/`pnpm-lock.yaml` and `0` new Dart packages in `apps/mobile/pubspec.yaml` (`O-01`/`O-02` locked matrix). Render the **Option C** AZ Monogram via native Flutter `CustomPainter` (`3` closed paths) and Android `VectorDrawable` XML rather than adding `flutter_svg`.
- **Synthetic-only & zero spend:** `paidProviderCalls: 0`; use `FakeAuthMailer` and `FakeCapturingPushSink`; never read real user profiles/emails or commit `Azync_Final_Handoff/` or `poc-results/S00-01/bluestacks-check.png`.
- **Strict auth & RLS boundaries:** Keep `requireEmailVerification: true` enforced (`AuthSessionGuard` rejects unverified sessions with `401 UNAUTHENTICATED`); no Google or Guest login (`LP-01`); every private table (`22` total including `account_onboarding_states`) enforces `ENABLE` + `FORCE ROW LEVEL SECURITY` under `NOBYPASSRLS` runtime roles (`api_runtime`, `worker_runtime`) and is purged by `AccountDeletionService`.
- **Official brand, UI tokens & dual-platform (Android + iOS) adaptive seam:** Brand Violet `#6F2FE2`, Dark Soft Violet `#B065FB`, Visor Graphite `#222330`, Light Primary CTA `#292A2E`, Pure White `#FFFFFF` Light (`#FAFAFA` card + `1dp #DEDFE2` border), True AMOLED `#000000` Dark (`#14151C` card + `1dp #2D2D3B` border), `0` card/button drop shadow (`elevation: 0`), `16dp` card/CTA radius, `12dp` input radius, `22dp` bottom-nav pill radius, platform-aware touch targets (`>= 48dp` Android / `>= 44pt` iOS via `AzyncComponentTokens.minTouchTargetFor(TargetPlatform)`), `cupertinoOverrideTheme` + platform-native page transitions, centralized Flutter `.adaptive` control wrappers (`lib/core/widgets/azync_adaptive_controls.dart` tagged with `// shortcut: interim DESIGN_HANDOFF.md + Flutter .adaptive baseline; reconcile exact specs when Space Pages 12-17 arrive (S01-05)`), offline bundled SIL OFL `Be Vietnam Pro` `.ttf` fonts (system native fonts for native OS controls), and centralized Vietnamese (`vi`) `.arb` strings (`UTF-8 NFC`).
- **Brand vs Mascot separation:** Use **Option C AZ Logo System** on launcher icon, splash, `LS-E01`/`LS-E02`/`LS-E04`, `LS-E03` Welcome Hero, and top app bar; use the **Page 22 Robot Mascot** (`agent_robot_mascot.png`) exclusively on Agent surfaces (`LS-A01` elevated `54×54dp` center nav button and `E03D` *Meet your Agent*).

## Review Focus

1. **Unverified sign-up session block (`E2E-01`):** Registering via `/api/auth/sign-up/email` leaves `emailVerified: false`; calling `GET /me` or `PATCH /onboarding` before consuming the single-use verification token must fail with `401 UNAUTHENTICATED`, while local dev/E2E can retrieve the `FakeAuthMailer` token only when `AZYNC_DEV_AUTH_MAILBOX === 'true' && NODE_ENV !== 'production'` (`404` otherwise) — pinned in **Task 1 (`S01-01`)**.
2. **Onboarding `A04` criteria draft triggering accidental background AI/discovery (`LV-01`):** Submitting `E03D -> A04 -> E03E..E03F` (`PATCH /onboarding` with `agentDraft`) must persist the user's draft preferences without creating any row in `job_runs`, `discovery_runs`, or `usage_events` — pinned in **Task 1 (`S01-01`)** & **Task 4 (`S01-04`)**.
3. **Logout vs Account Deletion asymmetry (`LF-01`, `LV-21`):** Sign Out (`LS-P06`) must revoke the current device push binding (`reason: 'user_logout'`) and active Better Auth session while leaving `schedule_definitions` intact in PostgreSQL; Account Deletion (`POST /me/delete` / `POST /account/deletion-requests`) must revoke `schedule_definitions`, bindings, and sessions, purge `account_onboarding_states` + all private rows, and block re-login via `deletion_ledger` — pinned in **Task 1 (`S01-01`)**, **Task 3 (`S01-03`)**, and **Task 4 (`S01-04`)**.
4. **Stale/concurrent onboarding mutation across cold restart or account switch (`F03`, `F08`):** Double-tapping `Tiếp tục`/`Để sau` or receiving a delayed `PATCH /onboarding` response after `AccountEpochNotifier.signOut()`/`switchAccount()` must never overwrite the new account's UI state or regress a completed onboarding state — pinned in **Task 1 (`S01-01`)** & **Task 3 (`S01-03`)**.
5. **Vietnamese diacritic clipping & small-screen / `1.6x` text-scale overflow (`LV-20`):** Narrow `320dp` width + `1.6x` text scale + open soft keyboard (`viewInsets.bottom = 300`) or `5` Vietnamese bottom-nav labels around the elevated `54×54dp` center `Agent` button must render with `0` `RenderFlex` overflows and `>= 48dp` hit targets — pinned in **Task 2 (`S01-02`)** & **Task 4 (`S01-04`)**.

---

### Task 1 (`S01-01`): Backend Entry, Session & Progressive Onboarding API

**Files:**
- Create: `packages/contracts/src/onboarding.ts`
- Modify: `packages/contracts/src/index.ts`, `packages/contracts/src/contracts.spec.ts`
- Modify: `packages/database/src/schema.ts`, `packages/database/src/rls.ts`, `packages/database/src/index.ts`
- Create: `packages/database/drizzle/0010_account_onboarding_states.sql` (+ Drizzle `meta/` snapshot via `db:generate` + manual `FORCE RLS` & `NOBYPASSRLS` role `GRANT` footer matching `0008_dark_toad_men.sql`)
- Create: `apps/api/src/auth/onboarding.service.ts`, `apps/api/src/auth/dev-mailbox.controller.ts`
- Modify: `apps/api/src/auth/controller.ts`, `apps/api/src/auth/index.ts`, `apps/api/src/auth/mount.ts`, `apps/api/src/app.module.ts`, `apps/api/src/security/deletion-coordinator.ts`
- Modify: `tests/security/rls-aead-deletion-boundary.spec.ts` (update expected `RLS_ENABLED_TABLES` count from `21` to `22`)
- Test: `tests/unit/s01-01-onboarding-contracts.spec.ts`, `tests/security/s01-01-entry-onboarding-boundary.spec.ts`, `tests/integration/s01-01-entry-onboarding.spec.ts`

**Interfaces:**
- Consumes: `AuthSessionGuard`, `createAzyncAuth`, `FakeAuthMailer`, `withAccountRls`, `PgAuditTrailRepository.executeWithMandatoryAudit`, `AccountDeletionService.requestAccountDeletion`, `NotificationService.unregisterBinding`.
- Produces:
  - `@azync/contracts` exports:
    - `ONBOARDING_STEPS = ['E03', 'E03B', 'E03C', 'E03D', 'A04', 'E03E', 'E03F', 'COMPLETED'] as const` (`OnboardingStepSchema`)
    - `SKIPPABLE_ONBOARDING_STEPS = ['E03B', 'E03C', 'E03D', 'A04', 'E03E'] as const` (`SkippableOnboardingStepSchema`)
    - `CareerLevelSchema = z.enum(['intern', 'fresher', 'junior'])`
    - `OnboardingCareerGoalSchema = z.object({ targetRole: z.string().trim().min(1).max(120).nullable(), level: CareerLevelSchema.nullable(), location: z.string().trim().min(1).max(120).nullable() }).strict()`
    - `OnboardingCareerContextSchema = z.object({ skills: z.array(z.string().trim().min(1).max(60)).max(20), summaryNote: z.string().trim().max(500).nullable() }).strict()`
    - `OnboardingAgentDraftSchema = z.object({ targetRole: z.string().trim().min(1).max(120).nullable(), location: z.string().trim().min(1).max(120).nullable(), level: CareerLevelSchema.nullable(), preferredDailyTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).nullable(), scheduleConsentDraft: z.boolean() }).strict()`
    - `NotificationOnboardingChoiceSchema = z.enum(['unset', 'granted', 'skipped'])`
    - `OnboardingStateViewSchema = z.object({ currentStep: OnboardingStepSchema, isCompleted: z.boolean(), completedAt: z.string().datetime().nullable(), skippedSteps: z.array(SkippableOnboardingStepSchema), careerGoal: OnboardingCareerGoalSchema.nullable(), careerContext: OnboardingCareerContextSchema.nullable(), agentDraft: OnboardingAgentDraftSchema.nullable(), notificationChoice: NotificationOnboardingChoiceSchema, version: z.number().int().min(0), updatedAt: z.string().datetime().nullable() }).strict()`
    - `PatchOnboardingInputSchema = z.object({ nextStep: OnboardingStepSchema, markSkippedStep: SkippableOnboardingStepSchema.optional(), careerGoal: OnboardingCareerGoalSchema.optional(), careerContext: OnboardingCareerContextSchema.optional(), agentDraft: OnboardingAgentDraftSchema.optional(), notificationChoice: NotificationOnboardingChoiceSchema.optional(), expectedVersion: z.number().int().min(0).optional() }).strict()`
    - `MeProfileResponseSchema = z.object({ userId: z.string().min(1), accountId: z.string().min(1), accountEpoch: z.number().int().min(1), email: z.string().email(), emailVerified: z.boolean(), displayName: z.string(), role: z.string().min(1), onboarding: OnboardingStateViewSchema }).strict()`
  - HTTP routes in `apps/api`:
    - `GET /me` -> `200 MeProfileResponse` (when no row exists in `account_onboarding_states`, synthesizes default `{ currentStep: 'E03', isCompleted: false, completedAt: null, skippedSteps: [], careerGoal: null, careerContext: null, agentDraft: null, notificationChoice: 'unset', version: 0, updatedAt: null }` alongside `accounts.accountEpoch`).
    - `PATCH /onboarding` -> `200 OnboardingStateView` (sets `completedAt` when `nextStep === 'COMPLETED'`; refuses regressing `isCompleted: true` back to an earlier step unless idempotent same-payload retry; throws `SafeAppError('VERSION_CONFLICT', ...)` when `expectedVersion !== undefined && expectedVersion !== current.version`; writes mandatory masked `onboarding.checkpoint_saved` audit event; creates **`0` `job_runs`**).
    - `POST /account/deletion-requests` -> `200` alias calling `AccountDeletionService.requestAccountDeletion` identically to `POST /me/delete`.
    - `GET /api/dev/synthetic-auth-outbox?email=<email>&kind=verification|reset_password` -> `200 { kind, token, createdAt }` **ONLY** when `process.env.AZYNC_DEV_AUTH_MAILBOX === 'true' && process.env.NODE_ENV !== 'production'`; throws `SafeAppError('NOT_FOUND', 'Resource not found')` (`404`) in all other environments.

- [ ] **Step 1: Write failing contract, security boundary & integration tests**
  - In `tests/unit/s01-01-onboarding-contracts.spec.ts`: assert `PatchOnboardingInputSchema` accepts valid `E03..COMPLETED` payloads, rejects unknown keys (`strict()`), rejects invalid `preferredDailyTime` (`"25:99"`), and rejects `markSkippedStep: 'E03'` (non-skippable welcome step).
  - In `tests/security/s01-01-entry-onboarding-boundary.spec.ts`: assert (1) unauthenticated & unverified users receive `401 UNAUTHENTICATED` on `GET /me` and `PATCH /onboarding`; (2) `GET /api/dev/synthetic-auth-outbox` returns `404` by default and when `NODE_ENV === 'production'` even if `AZYNC_DEV_AUTH_MAILBOX === 'true'`; (3) `RLS_ENABLED_TABLES` has `22` tables including `account_onboarding_states`; (4) cross-account RLS isolation prevents `acct_beta` from reading/mutating `acct_alpha`'s `account_onboarding_states`.
  - In `tests/integration/s01-01-entry-onboarding.spec.ts` (Testcontainers `postgres:18.7`): assert full flow — sign-up -> unverified `GET /me` (`401`) -> verify via token -> sign-in -> `GET /me` (`currentStep: 'E03', version: 0`) -> `PATCH /onboarding` (`E03B` skip -> `E03C` save skills -> `A04` save `agentDraft` -> `COMPLETED`) -> assert `0` rows in `job_runs`, `discovery_runs`, `usage_events` -> stale `expectedVersion: 0` fails with `VERSION_CONFLICT` -> Sign Out revokes device binding + current session while leaving a seeded `schedule_definitions` row active -> re-login -> `POST /account/deletion-requests` purges `account_onboarding_states`, revokes `schedule_definitions`, and writes `deletion_ledger`.

- [ ] **Step 2: Run tests to verify failure before implementation**
  - Run: `pnpm exec vitest run tests/unit/s01-01-onboarding-contracts.spec.ts`
  - Expected: FAIL (`Cannot find module './onboarding.js'` / missing exports in `@azync/contracts`).

- [ ] **Step 3: Implement `@azync/contracts` & `@azync/database` migration `0010_account_onboarding_states.sql`**
  - Implement `packages/contracts/src/onboarding.ts` and export from `packages/contracts/src/index.ts`.
  - Add `accountOnboardingStates` table to `packages/database/src/schema.ts` (`account_id` text PK FK -> `accounts.id` `ON DELETE CASCADE`, `current_step`, `completed_at`, `skipped_steps`, `career_goal`, `career_context`, `agent_draft`, `notification_choice`, `version`, `created_at`, `updated_at`), append `'account_onboarding_states'` to `RLS_ENABLED_TABLES` in `packages/database/src/rls.ts`, author `0010_account_onboarding_states.sql` with `ENABLE` + `FORCE ROW LEVEL SECURITY`, `account_isolation_policy` (`account_id = current_setting('app.account_id', true)`), and `GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "account_onboarding_states" TO "api_runtime", "worker_runtime"`.
  - Add `accountOnboardingStates` deletion inside `AccountDeletionService` (`apps/api/src/security/deletion-coordinator.ts`) and update `tests/security/rls-aead-deletion-boundary.spec.ts` table count to `22`.

- [ ] **Step 4: Implement `OnboardingService`, `AuthProtectedController` extensions, `DevSyntheticMailboxController` & `mount.ts` route groups**
  - Implement `OnboardingService` (`getForAccount`, `patchForAccount`) in `apps/api/src/auth/onboarding.service.ts` using `withAccountRls` and `PgAuditTrailRepository.executeWithMandatoryAudit` (logging only step IDs, `version`, and field names — zero PII/raw notes in logs or audit payloads).
  - Update `AuthProtectedController` (`GET /me`, `PATCH /onboarding`, `POST /account/deletion-requests`), register `DevSyntheticMailboxController` (`FAKE_AUTH_MAILER` optional token in `AppModule.forRoot`), and map `/onboarding` -> `'onboarding'` and `/account/deletion-requests` -> `'me'` in `apps/api/src/auth/mount.ts` `resolveRouteGroup`.

- [ ] **Step 5: Run backend verification suite & record `SELF_REVIEW` / `INDEPENDENT_REVIEW`**
  - Run: `pnpm build:ts`, `pnpm check:ts`, `pnpm exec eslint scripts tools packages apps tests`, `pnpm test:unit`, `pnpm test:smoke`, `pnpm test:security`, `pnpm exec vitest run tests/integration/s01-01-entry-onboarding.spec.ts tests/integration/s00-15-security-deletion.spec.ts --fileParallelism=false`.
  - Expected: All exit `0`, `docker ps -a` shows `0` leftover test containers; write `poc-results/S01-01/agy-review.md` (`SELF_REVIEW`) and complete independent review in `poc-results/S01-01/agent-review.md`.

---

### Task 2 (`S01-02`): `Modern Intelligence` Design System, Option C Brand Widgets & 5-Tab Root Shell

**Files:**
- Create: `apps/mobile/assets/fonts/BeVietnamPro-{Regular,Medium,SemiBold,Bold}.ttf`, `apps/mobile/assets/fonts/OFL.txt`
- Create: `apps/mobile/assets/brand/agent_robot_mascot.png` (`256×256` RGBA downsampled from approved Page 22 PNG without staging `Azync_Final_Handoff/`)
- Modify: `apps/mobile/pubspec.yaml` (asset & font family declarations ONLY — `0` new package dependencies)
- Create: `apps/mobile/android/app/src/main/res/drawable/ic_launcher_background.xml`, `apps/mobile/android/app/src/main/res/drawable/ic_launcher_foreground.xml`, `apps/mobile/android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml`, `apps/mobile/android/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml`
- Create: `apps/mobile/lib/core/theme/primitive_tokens.dart`, `apps/mobile/lib/core/theme/semantic_tokens.dart`, `apps/mobile/lib/core/theme/component_tokens.dart`, `apps/mobile/lib/core/theme/theme_mode_controller.dart`, `apps/mobile/lib/core/widgets/azync_adaptive_controls.dart`
- Modify: `apps/mobile/lib/core/theme/app_theme.dart`, `apps/mobile/lib/app.dart`
- Create: `apps/mobile/lib/core/brand/azync_brand_mark.dart`, `apps/mobile/lib/core/brand/azync_lockup.dart`
- Create: `apps/mobile/lib/core/l10n/app_vi.arb`, `apps/mobile/lib/core/l10n/azync_localizations.dart`
- Create: `apps/mobile/lib/features/shell/azync_shell_scaffold.dart`
- Modify: `apps/mobile/lib/core/router/app_router.dart`, `apps/mobile/lib/core/notifications/notification_recovery_service.dart` (allowlist `/home`, `/jobs`, `/agent`, `/workspace`, `/profile` alongside legacy alias compatibility)
- Modify: `apps/mobile/test/f02_navigation_shell_test.dart`, `apps/mobile/test/f09_f10_p08_7_p10_13_platform_test.dart`, `apps/mobile/test/main_test.dart`, `apps/mobile/test/goldens/p10_7_golden_test.dart`
- Test: `apps/mobile/test/s01_02_design_system_brand_shell_test.dart`

**Interfaces:**
- Consumes: Official Option C SVG coordinates from [docs/design/logo-system/01-monogram/azync-mark-tight-white.svg](../../design/logo-system/01-monogram/azync-mark-tight-white.svg) (`viewBox 0 0 371.33 242.0`) and `02-app-icons/azync-adaptive-fg.svg` (`108×108`), [DESIGN_HANDOFF.md](../../design/DESIGN_HANDOFF.md), and `wireframe-v2.1.html` bottom navigation layout.
- Produces:
  - `AzyncPrimitiveTokens`, `AzyncSemanticColors` (`ThemeExtension<AzyncSemanticColors>` for `light` `#FFFFFF`/`#FAFAFA`/`#DEDFE2`/`#222330`/`#292A2E`/`#6F2FE2` and `darkAmoled` `#000000`/`#14151C`/`#2D2D3B`/`#F4F5F8`/`#B065FB`), `AzyncComponentTokens` (`cardRadius: 16`, `ctaRadius: 16`, `inputRadius: 12`, `navPillRadius: 22`, `minTouchTargetAndroid: 48`, `minTouchTargetIos: 44`, `minTouchTargetFor(TargetPlatform)`, `agentCenterFabSize: 54`, `agentCenterFabOffset: -24`, `elevation: 0`), `cupertinoOverrideTheme` + platform `PageTransitionsTheme`, and `azync_adaptive_controls.dart` (`Switch.adaptive`, `AlertDialog.adaptive`, `CircularProgressIndicator.adaptive` with `shortcut: ... (S01-05)`).
  - `themeModeControllerProvider` (`NotifierProvider<ThemeModeController, ThemeMode>`) persisted via `FlutterSecureStorage` key `azync.ui.theme_mode` (non-sensitive UI preference surviving cold restarts).
  - `AzyncBrandMark({double width, Color? color})`, `AzyncSquircleBadge({double size, AzyncBadgeVariant variant})`, `AzyncHorizontalLockup({bool compact, bool showTagline})`, `AzyncStackedHeroLockup()`, `AzyncAgentMascotAvatar({double size})`.
  - `AzyncLocalizations.of(context)` backed by `app_vi.arb` covering all Sprint 01 titles, CTAs, field labels, helper texts, and localized `SafeAppError` codes.
  - 5-branch `GoRouter` root paths: `/home` (`LS-H01`), `/jobs` (`LS-J01`), `/agent` (`LS-A01`), `/workspace` (`LS-W01`), `/profile` (`LS-P01`, nested `/profile/settings` -> `LS-P06`), rendered inside `AzyncShellScaffold` with the `22dp` tonal pill bottom bar and elevated `54×54dp` circular center `Agent` button.

- [ ] **Step 1: Write failing widget tests for `Modern Intelligence` tokens, Option C brand widgets & 5-tab shell**
  - In `apps/mobile/test/s01_02_design_system_brand_shell_test.dart`: assert (1) Light theme `scaffoldBackgroundColor == Color(0xFFFFFFFF)` and Dark theme `scaffoldBackgroundColor == Color(0xFF000000)` with `cardTheme.elevation == 0` and `16dp` `BorderRadius`; (2) `AzyncBrandMark`, `AzyncSquircleBadge`, `AzyncStackedHeroLockup` paint non-empty vector bounds without network/asset errors and expose Vietnamese `Semantics`; (3) `AzyncShellScaffold` renders the exact 5 root destinations in order (`Home`, `Jobs`, elevated `54×54dp` center `Agent`, `Workspace`, `Profile`), preserves independent branch navigation stacks, meets `>= 48×48` tap target size on all 5 items, and does not overflow at `320dp` width with `TextScaler.linear(1.6)`.

- [ ] **Step 2: Run Flutter test to verify failure before implementation**
  - Run: `pnpm --dir apps/mobile exec flutter test test/s01_02_design_system_brand_shell_test.dart`
  - Expected: FAIL (`Target of URI doesn't exist` for new token/brand/shell modules).

- [ ] **Step 3: Bundle offline `Be Vietnam Pro` OFL `.ttf` fonts, `agent_robot_mascot.png`, and Android Option C Adaptive Launcher XML**
  - Stage `BeVietnamPro-{Regular,Medium,SemiBold,Bold}.ttf` + `OFL.txt` in `apps/mobile/assets/fonts/` and `256×256` RGBA `agent_robot_mascot.png` in `apps/mobile/assets/brand/`; declare both in `apps/mobile/pubspec.yaml` without adding any Dart packages.
  - Author Android `VectorDrawable` `ic_launcher_background.xml` (`#6F2FE2`) and `ic_launcher_foreground.xml` (exact path `d` attributes from `docs/design/logo-system/02-app-icons/azync-adaptive-fg.svg`) wired via `mipmap-anydpi-v26/ic_launcher{,_round}.xml`.

- [ ] **Step 4: Implement 3-layer tokens, Option C `CustomPainter` brand widgets, `AzyncLocalizations`, and 5-tab `AzyncShellScaffold`**
  - Build `primitive_tokens.dart`, `semantic_tokens.dart`, `component_tokens.dart`, `theme_mode_controller.dart`, and updated `app_theme.dart` (`fontFamily: 'BeVietnamPro'`).
  - Build `azync_brand_mark.dart` & `azync_lockup.dart` translating the exact 3 Option C paths (`az-pillar-a`, `az-cap-z`, `az-body-z` on `371.33 × 242.0`) into scaled Flutter `Path` commands.
  - Build `app_vi.arb` + `azync_localizations.dart`, `azync_shell_scaffold.dart`, and update `app_router.dart` (`/home`, `/jobs`, `/agent`, `/workspace`, `/profile`) plus existing `S00-12` shell tests.

- [ ] **Step 5: Run Flutter verification & record `SELF_REVIEW` / `INDEPENDENT_REVIEW`**
  - Run: `node tools/check-flutter-version.mjs`, `pnpm --dir apps/mobile exec flutter analyze`, `pnpm mobile:test`.
  - Expected: `0` analyzer issues, all unit/widget tests pass (`0` new packages in `pubspec.lock`); write `poc-results/S01-02/agy-review.md` (`SELF_REVIEW`) and complete `poc-results/S01-02/agent-review.md`.

---

### Task 3 (`S01-03`): Mobile Auth (`E01`–`E04`), 6-Step Onboarding (`E03..E03F` + `A04` Draft) & Account Settings (`P06`)

**Files:**
- Modify: `apps/mobile/lib/core/contracts/mobile_contracts.dart` (+ regenerate `.freezed.dart`, `.g.dart` via `build_runner`), `apps/mobile/lib/core/network/epoch_http_client.dart`, `apps/mobile/lib/core/router/app_router.dart`
- Create: `apps/mobile/lib/features/auth/auth_repository.dart`, `apps/mobile/lib/features/auth/auth_controller.dart`, `apps/mobile/lib/features/auth/sign_in_screen.dart`, `apps/mobile/lib/features/auth/sign_up_verify_screen.dart`, `apps/mobile/lib/features/auth/recovery_screen.dart`
- Create: `apps/mobile/lib/features/onboarding/onboarding_controller.dart`, `apps/mobile/lib/features/onboarding/onboarding_flow_screen.dart`, `apps/mobile/lib/features/onboarding/agent_criteria_draft_screen.dart`
- Create: `apps/mobile/lib/features/settings/account_settings_screen.dart`
- Modify: `tests/fixtures/mobile/contracts_fixture.v1.json`, `tests/unit/s00-16-observability-quality.spec.ts` (if contract fixture keys checked)
- Test: `apps/mobile/test/s01_03_auth_onboarding_settings_test.dart`

**Interfaces:**
- Consumes: Task 1 HTTP endpoints (`/api/auth/*`, `GET /me`, `PATCH /onboarding`, `POST /notifications/bindings/:deviceId/revoke`, `POST /me/delete`, dev-only `GET /api/dev/synthetic-auth-outbox`) and Task 2 `Modern Intelligence` theme, `AzyncBrandMark` / `AzyncStackedHeroLockup` / `AzyncAgentMascotAvatar`, `AzyncLocalizations`, `themeModeControllerProvider`, and `AzyncShellScaffold`.
- Produces:
  - Dart Freezed models `OnboardingStateView`, `PatchOnboardingInput`, `MeProfileResponse` matching Task 1 JSON shapes 1:1.
  - `EpochHttpClient.patchIdempotent(String path, {required String idempotencyKey, required Map<String, dynamic> body})` with `AccountEpochState` response fencing (`F03`, `F08`).
  - `AuthController` (`bootSession`, `signUp`, `verifyEmail`, `signIn`, `requestPasswordReset`, `signOut`, `deleteAccount`) coordinating `AccountEpochNotifier`, `FlutterSecureStorage`, `NotificationRecoveryCoordinator`, and `GoRouter` redirect state (`unauthenticated` -> `/auth/sign-in`; `authenticated && !me.onboarding.isCompleted` -> `/onboarding`; `authenticated && me.onboarding.isCompleted` -> `/home`).
  - Exact screen & route map matching `wireframe-v2.1.html`:
    - `/auth/sign-in` (`LS-E01` — *"Chào mừng trở lại"*, Email, Mật khẩu, `Đăng nhập`, `Đăng ký`, `Quên mật khẩu`)
    - `/auth/sign-up` (`LS-E02` — *"Bắt đầu hành trình"*, Email, Mật khẩu, `Tạo tài khoản` -> inline/step Verification checkpoint)
    - `/auth/recovery` (`LS-E04` — *"Nhận hướng dẫn qua email"*, Email -> non-enumerating *"Nếu tài khoản tồn tại, hướng dẫn sẽ được gửi."*)
    - `/onboarding` (`LS-E03` driving `E03` -> `E03B` -> `E03C` -> `E03D` [optional `/onboarding/agent-setup` `A04` returning to `E03E`] -> `E03E` -> `E03F` -> `/home`, with `Để sau` on `E03B..E03E` & `A04`, unsaved-edit `PopScope` confirmation, and `0` AI calls)
    - `/profile/settings` (`LS-P06` — Theme `Theo hệ thống / Sáng / Tối`, Language `Tiếng Việt`, Notification permission card, Agent management link, `Đăng xuất`, and two-step confirmed `Xóa tài khoản`).

- [ ] **Step 1: Write failing Dart contract decoding, state-machine & screen widget tests**
  - In `apps/mobile/test/s01_03_auth_onboarding_settings_test.dart` using `SyntheticDioAdapter`:
    - Test `E01 -> E02 -> Verify -> E03`: unauthenticated start redirects to `/auth/sign-in`; sign-up transitions to verification checkpoint; after verify + sign-in, `GET /me` (`currentStep: 'E03'`) redirects to `/onboarding` showing `AzyncStackedHeroLockup` & *"Your career, in sync."*.
    - Test `LV-01` progressive skip & checkpoint resume: skipping `E03B` (`Để sau`), filling `E03C`, visiting `E03D -> A04` (`Thiết lập Agent` saving draft criteria and returning to `E03E`), simulating app restart (`bootSession` reading `GET /me` at `E03E`), denying OS notification permission on `E03E` (still advances cleanly to `E03F`), and tapping `Khám phá Azync` lands on `/home` (`LS-H01`) with `0` `/discovery/runs` or `/tasks` calls.
    - Test `LV-21` Sign Out vs Account Deletion on `LS-P06`: Sign Out calls `POST /notifications/bindings/:deviceId/revoke` + `/api/auth/sign-out`, increments `AccountEpoch`, clears `SecureTokenStore`, and routes to `/auth/sign-in`; Account Deletion requires confirmation dialog, calls `POST /me/delete`, clears `SecureTokenStore`, and routes to `/auth/sign-in`.
    - Test `F03`/`F08`: double-tapping `Tiếp tục` sends `1` `PATCH /onboarding` HTTP request; a delayed `PATCH /onboarding` resolving after `signOut()` is discarded cleanly.

- [ ] **Step 2: Run Flutter test to verify failure before implementation**
  - Run: `pnpm --dir apps/mobile exec flutter test test/s01_03_auth_onboarding_settings_test.dart`
  - Expected: FAIL (missing `features/auth`, `features/onboarding`, `features/settings` and Freezed DTOs).

- [ ] **Step 3: Generate Freezed contracts & extend `EpochHttpClient.patchIdempotent`**
  - Update `mobile_contracts.dart`, run `dart run build_runner build --delete-conflicting-outputs`, add `patchIdempotent` to `epoch_http_client.dart`, and add onboarding contract sample to `tests/fixtures/mobile/contracts_fixture.v1.json`.

- [ ] **Step 4: Implement Auth (`E01`, `E02`, `E04`), 6-Step Onboarding (`E03..E03F` + `A04` draft), `LS-P06` Settings & Router Guards**
  - Build `auth_repository.dart`, `auth_controller.dart`, `sign_in_screen.dart`, `sign_up_verify_screen.dart`, `recovery_screen.dart`, `onboarding_controller.dart`, `onboarding_flow_screen.dart`, `agent_criteria_draft_screen.dart`, `account_settings_screen.dart`, and wire `refreshListenable` / auth-onboarding redirects in `app_router.dart`.

- [ ] **Step 5: Run contract drift + Flutter verification & record `SELF_REVIEW` / `INDEPENDENT_REVIEW`**
  - Run: `pnpm --dir apps/mobile exec flutter analyze`, `pnpm mobile:test`, `pnpm exec vitest run tests/unit/s00-16-observability-quality.spec.ts`.
  - Expected: `0` analyzer issues, all Flutter & contract parity tests pass; write `poc-results/S01-03/agy-review.md` and `poc-results/S01-03/agent-review.md`.

---

### Task 4 (`S01-04`): Integrated Acceptance (`LV-01`, `LV-20`, `LV-21`), Dual-OS Goldens & BlueStacks Verification

**Files:**
- Create: `tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts`
- Create: `apps/mobile/test/s01_04_lv20_a11y_responsive_test.dart`
- Create: `apps/mobile/test/goldens/s01_04_entry_brand_golden_test.dart` (+ `_windows.png` and `_linux.png` golden pairs for `e01_sign_in_{light,dark}`, `e03_welcome_{light,dark}`, `h01_shell_{light,dark}`, and updated `p10_7_golden_test.dart` baselines)
- Modify: `apps/mobile/integration_test/app_test.dart`, `docs/sprints/sprint-01/EXIT_GATE.md`
- Create: `poc-results/S01-04/{report.md,agy-review.md,agent-review.md,pr-summary.md,logs/bluestacks-s01-verification-redacted.txt}`

**Interfaces:**
- Consumes: Completed `S01-01` API + `0010` RLS migration, `S01-02` `Modern Intelligence` + Option C Brand System + 5-tab shell, and `S01-03` Auth/Onboarding/Settings screens.
- Produces: Verified Sprint 01 acceptance proof across `LV-01`, `LV-20`, `LV-21`, `E2E-01`, `E2E-02`, `E2E-10`, dual-OS Windows/Linux goldens (`0%` diff tolerance), and BlueStacks 5 `Pie64` device kill/resume evidence closing [docs/sprints/sprint-01/EXIT_GATE.md](../../sprints/sprint-01/EXIT_GATE.md).

- [ ] **Step 1: Write `E2E-01`/`E2E-02`/`E2E-10` PostgreSQL integration suite & `LV-20` responsive/a11y matrix test**
  - In `tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts`: execute end-to-end HTTP journeys against mounted NestJS API + real Testcontainers `postgres:18.7` (`api_runtime` `NOBYPASSRLS`) proving `E2E-01`, `E2E-02`/`LV-01` (`0` `job_runs` / `usage_events`), and `E2E-10`/`LV-21` (Sign Out preserves `schedule_definitions`; Deletion purges all 22 RLS tables + blocks token & re-login).
  - In `apps/mobile/test/s01_04_lv20_a11y_responsive_test.dart`: iterate widths `[320, 360, 393, 430]` × text scales `[1.0, 1.3, 1.6]` + keyboard inset `300dp` across `LS-E01`, `LS-E03` (`E03..E03F`), `A04` draft, `LS-H01` 5-tab shell, and `LS-P06` in Light & AMOLED Dark, asserting `0` layout exceptions, `>= 48dp` interactive tap targets, `>= 4.5:1` body contrast, and `PopScope` unsaved-input back confirmation.

- [ ] **Step 2: Capture & verify dual-OS (`_windows.png` + `_linux.png`) `0%`-tolerance visual goldens**
  - Author `apps/mobile/test/goldens/s01_04_entry_brand_golden_test.dart` (`393×852` viewport, bundled `BeVietnamPro` font loaded) for `LS-E01`, `LS-E03` Welcome (Option C Stacked Lockup), and `LS-H01` 5-Tab Shell in Pure White Light & AMOLED Dark.
  - Generate `_windows.png` on Windows `Flutter 3.47.7` and `_linux.png` inside disposable Linux AMD64 Docker `Flutter 3.47.7`, then run `flutter test` without `--update-goldens` on both OSes to confirm `0%` pixel drift.

- [ ] **Step 3: Upgrade `integration_test/app_test.dart` & execute on BlueStacks 5 `Pie64`**
  - Update `apps/mobile/integration_test/app_test.dart` to exercise Sign In -> `E03 -> E03B (Skip) -> E03C` checkpoint -> `H01` 5-tab navigation (including center `Agent` button) -> `P06` Light/AMOLED Dark toggle -> Sign Out.
  - Run `pnpm mobile:bs:test -- --timeout-ms 300000` and `pnpm mobile:bs:smoke -- --stop --timeout-ms 300000` (`am force-stop` + relaunch), saving sanitized device logs to `poc-results/S01-04/logs/bluestacks-s01-verification-redacted.txt`.

- [ ] **Step 4: Run full repository regression & package Sprint 01 Exit Gate evidence**
  - Run: `pnpm check`, `pnpm test:unit`, `pnpm test:smoke`, `pnpm test:security`, `pnpm exec vitest run tests/integration --fileParallelism=false`, `pnpm mobile:test`, `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check`.
  - Check off verified items in `docs/sprints/sprint-01/EXIT_GATE.md` (explicitly recording whether `S01-05` ran during Sprint 01 or carries forward `BLOCKED` on Space export), write `poc-results/S01-04/{report.md,agy-review.md,pr-summary.md}`, and complete independent review in `poc-results/S01-04/agent-review.md` before owner acceptance.

---

### Task 5 (`S01-05` — Event-Triggered Wave `01.S`): Space Design Authority Intake & Android/iOS Adaptive Reconciliation

> **Trigger Rule:** Currently **`BLOCKED`** while the owner retrieves verbatim exports from ChatGPT Space (**Pages `12–17`**, plus optional `18–20`, `22–24`, `38–39`). Does **NOT** block `S01-01`–`S01-04` execution or Sprint 01 closure. Activates immediately whenever the owner supplies the Space documents — either **before `S01-04`** in Sprint 01, or **carried forward as an immediate pre-UI wave task** in whichever Sprint (`02–07`) is active when delivered (mandatory before `Sprint 07` / `REL-01`).

**Files:**
- Create: `docs/design/UI_FOUNDATION_AND_GUIDELINES.md` (Pages `12` & `13`)
- Create: `docs/design/DESIGN_TOKENS.md` (Page `14`)
- Create: `docs/design/ADAPTIVE_COMPONENTS.md` (Page `15` — Android Material 3 vs. iOS Cupertino specification)
- Create: `docs/design/ACCESSIBILITY_AND_LOCALIZATION.md` (Page `16` — full `A11Y-01..12`)
- Modify: `docs/design/DESIGN_HANDOFF.md` (Page `17` — full `UI-01..13`), `docs/SOURCE_MAP.md`
- Modify: `apps/mobile/lib/core/theme/{primitive_tokens,semantic_tokens,component_tokens,app_theme}.dart`, `apps/mobile/lib/core/widgets/azync_adaptive_controls.dart` (+ any affected screen tokens)
- Test: `apps/mobile/test/s01_05_space_adaptive_parity_test.dart` (+ affected goldens if visual tokens change)
- Create: `poc-results/S01-05/{report.md,agy-review.md,agent-review.md,pr-summary.md}`

**Interfaces:**
- Consumes: Owner-supplied ChatGPT Space exports (`12 UI Design Foundation and Native Experience`, `13 Azync Design Guidelines`, `14 Azync Design Tokens`, `15 Azync Adaptive Component Specification`, `16 Azync Accessibility and Localization Guidelines`, `17 Azync Design Handoff for Coding Agents`, and optional `22–24` / `38–39`).
- Produces: Permanent Git-tracked design authority under `docs/design/*.md`, zero remaining `shortcut: ... (S01-05)` placeholders, and verified `TargetPlatform.android` + `TargetPlatform.iOS` adaptive widget parity.

- [ ] **Step 1: Normalize raw Space exports into canonical `docs/design/*.md` specifications**
  - Convert owner-provided Space text/files into `UI_FOUNDATION_AND_GUIDELINES.md`, `DESIGN_TOKENS.md`, `ADAPTIVE_COMPONENTS.md`, `ACCESSIBILITY_AND_LOCALIZATION.md`, and expanded `DESIGN_HANDOFF.md` (preserving exact `UI-01..13`, `A11Y-01..12`, and `BRAND-01..12` IDs without exposing private Space URLs or credentials).
  - Update `docs/SOURCE_MAP.md` and future `/swarm` / `agy` UI brief templates to require reading these local `docs/design/*.md` files before any mobile UI task.

- [ ] **Step 2: Produce Space Gap Matrix & write failing dual-platform (`Android` + `iOS`) parity tests**
  - Diff implemented `apps/mobile/lib/core/{theme,widgets,brand,l10n}/` and existing screens against Pages `12–17`.
  - In `apps/mobile/test/s01_05_space_adaptive_parity_test.dart`: write failing assertions covering every identified token/adaptive delta across both `TargetPlatform.android` (`>= 48dp` hit targets, Material 3 affordances/back behavior) and `TargetPlatform.iOS` (`>= 44pt` hit targets, Cupertino dialogs/action sheets/switches/navigation transitions, safe-area & native system control typography).

- [ ] **Step 3: Reconcile centralized tokens & adaptive components and remove `S01-05` shortcuts**
  - Update `primitive_tokens.dart`, `semantic_tokens.dart`, `component_tokens.dart`, `app_theme.dart` (`cupertinoOverrideTheme`), and `azync_adaptive_controls.dart` so all connected screens inherit the exact Page `14–16` specifications without altering API contracts or `AccountEpoch` state machines.
  - Remove all resolved `shortcut: ... (S01-05)` comments.

- [ ] **Step 4: Verify dual-platform widget matrix, refresh goldens & record `INDEPENDENT_REVIEW`**
  - Run: `pnpm --dir apps/mobile exec flutter analyze`, `pnpm mobile:test` (verifying both `TargetPlatform.android` and `TargetPlatform.iOS` test groups + `0%`-drift Windows/Linux goldens), `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check`.
  - Maintain honest platform runtime reporting: Android verified on Windows BlueStacks 5 (`Pie64`); iOS verified at Flutter `TargetPlatform.iOS` widget/golden level (`physical iOS/macOS device runtime not claimed`). Write `poc-results/S01-05/{report.md,agy-review.md,agent-review.md,pr-summary.md}`.
