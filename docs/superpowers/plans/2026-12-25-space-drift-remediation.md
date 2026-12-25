# Space Drift & Gap Remediation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (or Azync's parallel `/swarm` playbook in [SWARM_PLAYBOOK.md](../../engineering/SWARM_PLAYBOOK.md) / `agy --model gemini-4-hydrogen-medium` per [AGENTS.md](../../../AGENTS.md)) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Resolve all actionable UI, adaptive component, token, contract, security-header, rate-limit, notification-route, deep-link, and Windows build-smoke drifts/gaps surfaced by `SPACE-SYNC-AUDIT` (`audit-01`..`04`) so Sprint 01 resumes (`S01-03` -> `S01-04`) in full compliance with the 44-page Space archive and newer owner approvals.

**Architecture:** After checkpointing the verified Space archive + 18 synchronized docs (`Task 0`) and merging the zero-overlap `feat/s01-01-entry-onboarding-api` (`ef101da`) branch onto a unified integration branch `feat/s01-space-remediation`, **Wave 1** executes two strictly disjoint tracks in parallel (`0` shared files): **Task 1 (`S01-05`)** reconciles `apps/mobile/` 3-layer tokens, Page `14` `Body 15` typography scale, `64dp` `brandAccent` floating Agent orb, frosted glass pill + `A11Y-08` solid fallback, dual-platform iOS capsule vs Android active indicator, external persistent field labels (`AzyncLabeledField`), and Android 13+ `<monochrome>` launcher icon; **Task 2** hardens `apps/api` with dependency-free HTTP security headers + bounded burst rate limiting in `mount.ts`, adds Page `41` notification & `/devices/:installationId` REST endpoints alongside `S00-13` routes, and fixes `tools/smoke-built.mjs` cold-start timeout diagnostics on Windows. **Wave 2 (`Task 3`)** closes cross-stack `date` / `date_range` dynamic form contract parity (`@azync/contracts` <-> `@azync/ai-runtime` <-> Flutter `mobile_contracts.dart` & `form_registry.dart`), and **Wave 3 (`Task 4` = `S01-03`)** switches unauthenticated deep links from `'/profile'` to `'/auth/sign-in'` while mounting `LS-E01..E04` and `LS-P06`.

**Tech Stack:** Locked `S00-21` matrix — Node `24.18.0`, `pnpm@11.7.0`, TypeScript `6.0.3`, Vitest `5.1.2`, NestJS `12.6.3`, `better-auth@1.7.29`, `zod@4.6.7`, PostgreSQL `18.7`, `drizzle-orm@0.45.4`, Flutter `3.47.7` / Dart `^3.13.5` (`flutter_riverpod@2.6.1`, `go_router@14.8.1`, `dio@5.8.0+1`, `freezed@4.0.3`, `flutter_secure_storage@9.2.4`), Windows BlueStacks 5 `Pie64` + Linux AMD64 Docker golden runner.

**Spec:** [audit-01-design-mobile.md](../../../poc-results/SPACE-SYNC-AUDIT/audit-01-design-mobile.md), [audit-02-product-flows.md](../../../poc-results/SPACE-SYNC-AUDIT/audit-02-product-flows.md), [audit-03-arch-contracts-security.md](../../../poc-results/SPACE-SYNC-AUDIT/audit-03-arch-contracts-security.md), [audit-04-poc-testing-gates.md](../../../poc-results/SPACE-SYNC-AUDIT/audit-04-poc-testing-gates.md), [DESIGN_TOKENS.md](../../design/DESIGN_TOKENS.md), [ADAPTIVE_COMPONENTS.md](../../design/ADAPTIVE_COMPONENTS.md), [ACCESSIBILITY_AND_LOCALIZATION.md](../../design/ACCESSIBILITY_AND_LOCALIZATION.md), [BRAND_GUIDELINES.md](../../design/BRAND_GUIDELINES.md), [DOMAIN_API.md](../../contracts/DOMAIN_API.md), [SECURITY.md](../../security/SECURITY.md), and [2026-12-17-sprint-01-entry-session-onboarding.md](2026-12-17-sprint-01-entry-session-onboarding.md).

## Global Constraints

- **Zero new external dependencies (`Ponytail full` & `O-02`):** `0` new npm packages in `package.json`/`apps/*/package.json` (do NOT install `helmet` or `@nestjs/throttler`; implement standard security headers and bounded sliding-window rate limiting directly in `apps/api/src/auth/mount.ts` and reuse `@azync/jobs` `enforceRateLimit` where DB-backed) and `0` new Dart packages in `apps/mobile/pubspec.yaml`.
- **Authority precedence:** Owner-approved `Option C Logo System v1.2` (`#6F2FE2` Light / `#B065FB` Dark, `#222330` Visor Graphite, `#FFFFFF` Pure White Light / `#000000` True AMOLED Dark, `#FAFAFA` / `#14151C` cards), `S00-21` `OPEN_DECISIONS.md`, and Windows/BlueStacks + Linux CI target matrix supersede historical `v0.1` HEX/macOS proposals in Space Pages `14`/`23`.
- **Exact Page `14–16` locked design values:** `Body` font size **`15` / line-height `22` / `w400`** (`Display 32/40/w600`, `Heading 1 28/36/w600`, `Heading 2 24/32/w600`, `Heading 3 20/28/w600`, `Title 18/26/w600`, `Body Small 14/20/w400`, `Label 14/20/w500`, `Caption 12/18/w400`); interactive `border.control` contrast **`>= 3.0:1`** (`#858994` Light / `#777C87` Dark); center Agent orb **`64×64`** with solid `brandAccent` fill + Page `22` Robot Mascot (`BRAND-07`); frosted glass nav pill (`88%` opacity, `blur 16`, `5%` `brandAccent` tint) with automatic solid `surfaceElevated` fallback (`A11Y-08`); external persistent labels above inputs (`minHeight: 56`); platform touch targets `>= 48dp` Android / `>= 44pt` iOS (`A11Y-03`).
- **Backwards-compatible notification & RLS invariants:** Keep `S00-13` `/notifications/bindings*` and `/notifications/recovery` intact while adding Page `41` endpoints under `withAccountRls` (`22` `FORCE ROW LEVEL SECURITY` tables, `0` new DB migrations required).
- **Synthetic-only & git hygiene:** `paidProviderCalls: 0`; never stage or touch `Azync_Final_Handoff/` or `poc-results/S00-01/bluestacks-check.png`; never self-merge or push without explicit owner authorization.

## Review Focus

1. **Frosted glass readability & Reduce-Transparency / High-Contrast fallback (`A11Y-08`, Page `15` §3):** Rendering `BackdropFilter` blur when `MediaQuery.highContrast` or `accessibleNavigation` or `disableAnimations` is active violates `A11Y-08`; the nav pill must automatically switch to `0` blur and opaque `semantic.surfaceElevated` + `semantic.borderControl` border — pinned in **Task 1 (`s01_05_space_adaptive_parity_test.dart`)**.
2. **Soft-keyboard obscuring bottom navigation & `320dp × 1.6x` 5-tab overflow (`LV-20`, Page `15` §3):** Opening an input (`MediaQueryData.viewInsets.bottom = 300`) must hide the floating bottom nav bar so CTAs/fields are unobstructed, and `320dp` width at `TextScaler.linear(1.6)` with the `64dp` center Agent orb must produce `0` `RenderFlex` overflows — pinned in **Task 1 (`s01_05_space_adaptive_parity_test.dart`)**.
3. **Spoofed-IP memory exhaustion or health-probe lockout in API HTTP rate limiter (Page `08` Step 12):** Flooding `X-Forwarded-For` with random values or polling `/health/live` and `/health/ready` must never grow the in-memory bucket map past `maxTrackedKeys` (`4096`) nor rate-limit liveness/readiness probes, while burst abuse from one client returns canonical `429` `SafeBoundaryErrorResponse` (`RATE_LIMITED`) + `Retry-After` — pinned in **Task 2 (`s01-space-backend-hardening.spec.ts`)**.
4. **Cross-account BOLA on Page `41` `/devices/:installationId` & `/notifications/:id/read` (Page `08` Step 12, Page `41` §2):** Account B attempting `PATCH /notifications/<acctA_notif_id>/read` or `DELETE /devices/<acctA_install_id>` must never mutate Account A's rows under `api_runtime` `FORCE RLS` (returning `404 NOT_FOUND` / `0` rows affected for Account A) — pinned in **Task 2 (`s01-space-notifications-routes.spec.ts`)**.
5. **Invalid calendar dates & inverted `date_range` bypassing dynamic form validation (`LP-06`, `L-01`):** Submitting `"2026-02-30"` for a `date` field or `{ start: "2026-06-10", end: "2026-05-01" }` for a `date_range` field must fail closed with `VALIDATION_FAILED` on both server (`validateDynamicFormAnswers`) and mobile (`AdaptiveFormController.buildSubmission`) while keeping TS <-> Dart enum parity green in `s00-16-observability-acceptance.spec.ts` — pinned in **Task 3 (`s01-space-form-dates.spec.ts` & `f04_adaptive_forms_test.dart`)**.

---

### Task 0: Git Checkpoint & Zero-Overlap Branch Unification

**Files:**
- Commit existing verified tree on `chore/space-rd-import`: `docs/**`, `poc-results/SPACE-RD-IMPORT/**`, `poc-results/SPACE-SYNC-AUDIT/**`, `docs/superpowers/plans/2026-12-25-space-drift-remediation.md` (explicitly excluding untracked `poc-results/S00-01/bluestacks-check.png` and gitignored `Azync_Final_Handoff/`)
- Merge: `feat/s01-01-entry-onboarding-api` (`ef101da`) + `chore/space-rd-import` into `feat/s01-space-remediation`

**Interfaces:**
- Consumes: `chore/space-rd-import` (atop `feat/s01-02-design-system-shell` @ `5b429ae`) and `feat/s01-01-entry-onboarding-api` (`ef101da`, verified `0` overlapping files).
- Produces: Clean local branch `feat/s01-space-remediation` containing `S01-01`, `S01-02`, the 44-page Space archive, and all 18 synced canonical docs, ready for parallel `/swarm` execution of Tasks 1 & 2.

- [ ] **Step 1: Commit `chore/space-rd-import` preserving untracked host files**
  - Stage `docs/` and `poc-results/SPACE-RD-IMPORT/` + `poc-results/SPACE-SYNC-AUDIT/`, verify `git status --short` shows ONLY `?? poc-results/S00-01/bluestacks-check.png`, and commit `docs(space): import 44-page Space archive, sync canonical docs, and record gap audit`.

- [ ] **Step 2: Create `feat/s01-space-remediation` and merge `feat/s01-01-entry-onboarding-api`**
  - Run: `git checkout -b feat/s01-space-remediation && git merge --no-edit feat/s01-01-entry-onboarding-api`
  - Run: `python docs/sources/ai-career-agent-research-development/verify_archive.py && python tools/validate_handoff.py && pnpm poc:validate`
  - Expected: Clean merge (`0` conflicts) and all 3 validators exit `0`.

---

### Task 1 (`S01-05` — Wave 1 Parallel Track A): Mobile Design System, Tokens, Adaptive Shell & External Field Labels

**Files:**
- Modify: `apps/mobile/android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml`, `apps/mobile/android/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml`
- Modify: `apps/mobile/lib/core/theme/primitive_tokens.dart`, `apps/mobile/lib/core/theme/semantic_tokens.dart`, `apps/mobile/lib/core/theme/component_tokens.dart`, `apps/mobile/lib/core/theme/app_theme.dart`
- Modify: `apps/mobile/lib/core/widgets/azync_adaptive_controls.dart`
- Modify: `apps/mobile/lib/core/brand/azync_lockup.dart`
- Modify: `apps/mobile/lib/core/l10n/app_vi.arb`, `apps/mobile/lib/core/l10n/azync_localizations.dart`
- Modify: `apps/mobile/lib/features/shell/azync_shell_scaffold.dart`, `apps/mobile/lib/features/shell/root_task_overlay.dart`, `apps/mobile/lib/features/forms/form_registry.dart`
- Modify: `apps/mobile/test/s01_02_design_system_brand_shell_test.dart`, `apps/mobile/test/goldens/today_shell_{light,dark}_{windows,linux}.png`, `docs/design/DESIGN_HANDOFF.md` (reconcile `16dp` input & `64dp` orb addendum notes), `docs/sprints/sprint-01/{BACKLOG.md,tasks/S01-05.md}`
- Test: `apps/mobile/test/s01_05_space_adaptive_parity_test.dart`
- Create: `poc-results/S01-05/{report.md,agy-review.md,agent-review.md,pr-summary.md}`

**Interfaces:**
- Consumes: [DESIGN_TOKENS.md](../../design/DESIGN_TOKENS.md), [ADAPTIVE_COMPONENTS.md](../../design/ADAPTIVE_COMPONENTS.md), [ACCESSIBILITY_AND_LOCALIZATION.md](../../design/ACCESSIBILITY_AND_LOCALIZATION.md), [BRAND_GUIDELINES.md](../../design/BRAND_GUIDELINES.md). *(Do NOT edit `apps/mobile/lib/core/contracts/mobile_contracts.dart` in Task 1 — reserved for Task 3.)*
- Produces:
  - `AzyncPrimitiveTokens`: adds `space0 = 0`, `space40 = 40`, `space48 = 48`, `space64 = 64`; `surfaceLightSubtle = 0xFFF3F4F6`, `surfaceDarkSubtle = 0xFF1C1E24`, `surfaceDarkElevated = 0xFF22252B`, `borderControlLight = 0xFF858994`, `borderControlDark = 0xFF777C87`, `textMutedLight = 0xFF666B75`, `textMutedDark = 0xFF9CA1AD`, `brandOnPrimaryDark = 0xFF161126`, `brandContainerLight = 0xFFF5F3FF`, `brandContainerDark = 0xFF302642`, `brandOnContainerLight = 0xFF55349C`, `brandOnContainerDark = 0xFFDDD6FE`, `warningLight = 0xFF92400E`, `warningDark = 0xFFFCD34D`, `warningContainerLight = 0xFFFEF3C7`, `warningContainerDark = 0xFF3E3018`, `infoLight = 0xFF1D4ED8`, `infoDark = 0xFF93C5FD`, `infoContainerLight = 0xFFDBEAFE`, `infoContainerDark = 0xFF203651`, `successContainerLight = 0xFFDCFCE7`, `successContainerDark = 0xFF183B28`, `errorContainerLight = 0xFFFEE2E2`, `errorContainerDark = 0xFF472326`.
  - `AzyncSemanticColors`: adds `surfaceSubtle`, `surfaceElevated`, `borderControl`, `textMuted`, `brandOnPrimary`, `brandContainer`, `brandOnContainer`, `statusSuccessContainer`, `statusWarning`, `statusWarningContainer`, `statusErrorContainer`, `statusInfo`, `statusInfoContainer`, `navGlassFill` (`88%` base + `5%` `brandAccent` alpha-blended).
  - `AzyncComponentTokens`: `inputRadius = 16`, `inputMinHeight = 56`, `agentCenterFabSize = 64`, `navGlassBlur = 16`, `motionFast = 150ms`, `motionNormal = 200ms`, `motionStandard = 200ms`, `motionSlow = 350ms`, `horizontalMarginForWidth(double width)` (`<360 -> 16`, `<400 -> 20`, `<600 -> 24`, `>=600 -> 32`).
  - `AzyncLabeledField({Key? key, required String label, required Widget child, String? helperText, String? errorText, bool requiredField = false})`, `showAzyncAdaptiveBottomSheet<T>({required BuildContext context, required WidgetBuilder builder})`, and `AzyncAdaptiveAppBar({Key? key, required Widget title, List<Widget>? actions, Widget? leading})` in `azync_adaptive_controls.dart`.

- [ ] **Step 1: Write failing `S01-05` token, typography, frosted-glass & dual-platform adaptive widget tests**
  - Create `apps/mobile/test/s01_05_space_adaptive_parity_test.dart` asserting:
    1. `AzyncTheme.light().textTheme.bodyMedium!.fontSize == 15` (`height == 22 / 15`), `displayLarge!.fontSize == 32`, `titleMedium!.fontSize == 18`, `labelLarge!.fontSize == 14` (`FontWeight.w500`), `labelSmall!.fontSize == 12`, and WCAG contrast of `semantic.borderControl` against `semantic.surfaceElevated` is `>= 3.0` in both Light and AMOLED Dark.
    2. `AzyncShellScaffold` center `Key('nav_agent_orb')` has size `64×64` and `BoxDecoration.color == semantic.brandAccent` (`#6F2FE2` Light / `#B065FB` Dark).
    3. `AzyncShellScaffold` renders `BackdropFilter` by default, switches to `0` `BackdropFilter` widgets + opaque `semantic.surfaceElevated` when `MediaQueryData(highContrast: true)` or `accessibleNavigation: true` is active (`A11Y-08`), and hides the bottom nav bar when `MediaQueryData(viewInsets: EdgeInsets.only(bottom: 300))` is active.
    4. Under `TargetPlatform.iOS`, the selected regular tab renders `semantic.brandContainer` capsule fill + `semantic.brandOnContainer` foreground without Material `InkRipple`; under `TargetPlatform.android`, it renders Material active indicator + `InkWell`.
    5. `AzyncLabeledField` & `AdaptiveFormView` render field labels as external persistent `Text` above `TextFormField`/`DropdownButtonFormField` (`decoration.labelText == null`), and `320dp × TextScaler.linear(1.6)` produces `0` layout exceptions.

- [ ] **Step 2: Run Flutter test to verify failure before implementation**
  - Run: `cd apps/mobile && flutter test test/s01_05_space_adaptive_parity_test.dart`
  - Expected: FAIL (`bodyMedium.fontSize` is `14`, `agentCenterFabSize` is `54`, missing semantic tokens & `AzyncLabeledField`).

- [ ] **Step 3: Implement reconciled 3-layer tokens, Page `14` typography scale, adaptive controls, shell & XML monochrome layer**
  - Update `primitive_tokens.dart`, `semantic_tokens.dart`, `component_tokens.dart`, and `app_theme.dart` (`inputDecorationTheme.enabledBorder` and `outlinedButtonTheme.side` bound to `semantic.borderControl`; explicit Page `14` `TextTheme`).
  - Remove the `shortcut: ... (S01-05)` header in `azync_adaptive_controls.dart` and add `AzyncLabeledField`, `showAzyncAdaptiveBottomSheet`, and `AzyncAdaptiveAppBar`.
  - Update `azync_shell_scaffold.dart` (`64dp` `brandAccent` orb, frosted glass + `A11Y-08` solid fallback, keyboard-open hide, iOS capsule vs Android active indicator, tokenized `labelSmall` nav labels), `form_registry.dart` (`AzyncLabeledField` + localized validation templates in `app_vi.arb` / `azync_localizations.dart`), `azync_lockup.dart` (theme typography + `REL-01` wordmark shortcut comment), `root_task_overlay.dart` (tokenized spacing + `semantic.surfaceElevated`), and `ic_launcher{,_round}.xml` (`<monochrome android:drawable="@drawable/ic_launcher_foreground" />`).

- [ ] **Step 4: Refresh dual-OS (`Windows` + `Linux Docker`) goldens & verify all mobile suites**
  - Update `s01_02_design_system_brand_shell_test.dart` orb expectation (`54` -> `64`), regenerate `_windows.png` (`flutter test --update-goldens test/goldens/p10_7_golden_test.dart`) and `_linux.png` (inside disposable `ghcr.io/gmeligio/flutter-android:3.47.7` container), then run `flutter analyze` and `flutter test` **without** `--update-goldens` on both Windows and Linux Docker.
  - Expected: `0` analyzer issues, all Flutter tests pass with `0%` golden drift, `0` leftover Docker containers; record `poc-results/S01-05/{report.md,agy-review.md}`.

---

### Task 2 (Wave 1 Parallel Track B): Backend Edge Security Headers, Burst Rate Limiting, Page `41` Notification Routes & Windows Build-Smoke Fix

**Files:**
- Modify: `packages/contracts/src/notifications.ts`, `packages/contracts/src/contracts.spec.ts`
- Modify: `apps/api/src/auth/mount.ts`
- Modify: `apps/api/src/notifications/notification.service.ts`, `apps/api/src/notifications/notification.controller.ts`, `apps/api/src/notifications/index.ts`, `apps/api/src/app.module.ts`
- Create: `apps/api/src/notifications/devices.controller.ts`
- Modify: `tools/smoke-built.mjs`
- Test: `tests/security/s01-space-backend-hardening.spec.ts`, `tests/integration/s01-space-notifications-routes.spec.ts`

**Interfaces:**
- Consumes: `SafeAppError` (`@azync/security`), `withAccountRls`, `notifications`, `deviceBindings` (`@azync/database`), `NotificationService` (`apps/api/src/notifications/notification.service.ts`). *(Do NOT edit `packages/contracts/src/forms.ts` or `apps/mobile/**` in Task 2.)*
- Produces:
  - `ConfigureApiAppOptions.rateLimit?: { windowMs?: number; maxRequests?: number; maxTrackedKeys?: number; enabled?: boolean }` in `apps/api/src/auth/mount.ts` (default `windowMs: 60_000`, `maxRequests: 120`, `maxTrackedKeys: 4096`; exempts `/health/live` and `/health/ready`; keys by Bearer token hash or socket `remoteAddress` — never trusting raw spoofed `X-Forwarded-For` directly; responds `429` `SafeBoundaryErrorResponse` + `Retry-After` seconds) and standard API security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `X-Powered-By` stripped).
  - `@azync/contracts` schemas in `packages/contracts/src/notifications.ts`: `UpsertInstallationDeviceInputSchema`, `NotificationInboxItemSchema`, `NotificationInboxListQuerySchema`, `NotificationInboxListResponseSchema`, `NotificationUnreadCountResponseSchema`, `UpdateNotificationPreferencesInputSchema`, `NotificationPreferencesViewSchema`.
  - Page `41` §2 REST routes (preserving all existing `/notifications/bindings*` & `/notifications/recovery` routes):
    - `PUT /devices/:installationId` -> upserts device binding for `installationId` (`deviceId` defaults to `installationId` if omitted) under `AuthSessionGuard` + `withAccountRls`.
    - `DELETE /devices/:installationId` -> revokes active bindings matching `installationId` for the authenticated account (`reason: 'device_unregistered'`).
    - `GET /notifications?limit=20&cursor=<revision>` -> returns `{ items: NotificationInboxItem[], nextCursor: number | null }` ordered by `revision DESC`.
    - `GET /notifications/unread-count` -> returns `{ unreadCount: number }` (`WHERE read_at IS NULL AND account_epoch = account.accountEpoch`).
    - `PATCH /notifications/:id/read` -> sets `readAt = COALESCE(read_at, now)` for `(accountId, id)` (throws `NOT_FOUND` if missing or owned by another account) and returns `{ notification: NotificationInboxItem }`.
    - `PUT /notifications/preferences` -> updates `pushConsentEnabled` across active `deviceBindings` for `accountId` and returns `{ pushConsentEnabled: boolean, updatedBindings: number }`.
  - `resolveRouteGroup()` in `apps/api/src/auth/mount.ts` maps `/devices` and `/devices/*` -> `'devices'`.
  - `tools/smoke-built.mjs`: default `exitWithin` / startup deadline `30_000ms` (overridable via `AZYNC_SMOKE_TIMEOUT_MS`) + buffered `stderr` diagnostic output on non-zero/timeout failure.

- [ ] **Step 1: Write failing security-header, rate-limiter & Page `41` notification integration tests**
  - Create `tests/security/s01-space-backend-hardening.spec.ts` asserting: (1) `GET /health/live` and `GET /me` include all 7 security headers and omit `x-powered-by`; (2) with `rateLimit: { windowMs: 60_000, maxRequests: 3, maxTrackedKeys: 8 }`, request #4 to `/me` returns `429` with `errorCode: 'RATE_LIMITED'`, `retryable: true`, and `Retry-After` header while `/health/live` and `/health/ready` remain `200`; (3) sending `50` requests with distinct spoofed `X-Forwarded-For` headers neither bypasses socket rate limiting nor grows tracked keys beyond `maxTrackedKeys`.
  - Create `tests/integration/s01-space-notifications-routes.spec.ts` (Testcontainers `postgres:18.7`) asserting: `PUT /devices/inst_01` -> create `2` notifications -> `GET /notifications/unread-count` (`2`) -> `GET /notifications?limit=1` pagination -> `PATCH /notifications/:id/read` (`unreadCount` becomes `1`, idempotent on retry) -> Account B `PATCH /notifications/<acctA_id>/read` and `DELETE /devices/inst_01` fail closed (`404` / `0` Account A rows touched) -> Account A `PUT /notifications/preferences` (`{ pushConsentEnabled: false }`) disables push consent -> `DELETE /devices/inst_01` revokes binding.

- [ ] **Step 2: Run tests to verify failure before implementation**
  - Run: `pnpm exec vitest run tests/security/s01-space-backend-hardening.spec.ts`
  - Expected: FAIL (missing security headers, no `429` rate limit, missing `/devices/:installationId` & inbox endpoints).

- [ ] **Step 3: Implement `mount.ts` edge middleware, Page `41` notification/device controllers & `tools/smoke-built.mjs` timeout/diagnostics**
  - Implement security headers + bounded sliding-window rate limiter + `/devices` route group in `apps/api/src/auth/mount.ts`.
  - Add inbox/unread/mark-read/preferences/installation-ID methods to `NotificationService`, expose routes in `NotificationController` and `DevicesController` (registered in `AppModule`), and export new Zod schemas from `@azync/contracts`.
  - Update `tools/smoke-built.mjs` to buffer up to `8 KiB` of child `stderr`, use `Number(process.env.AZYNC_SMOKE_TIMEOUT_MS ?? 30_000)`, and attach `stderr` to assertion messages on failure.

- [ ] **Step 4: Run backend build, smoke, security & integration checks**
  - Run: `pnpm check:ts && pnpm exec eslint scripts tools packages apps tests && pnpm test:smoke && pnpm exec vitest run tests/security/s01-space-backend-hardening.spec.ts tests/integration/s01-space-notifications-routes.spec.ts tests/integration/s00-13-notification-recovery.spec.ts --fileParallelism=false`
  - Expected: All exit `0` (including `tools/smoke-built.mjs` `4/4` on Windows), `0` leftover Docker containers.

---

### Task 3 (Wave 2): Cross-Stack `date` & `date_range` Dynamic Form Contract Parity (`LP-06`, `L-01`)

**Files:**
- Modify: `packages/contracts/src/forms.ts`, `packages/contracts/src/contracts.spec.ts`
- Modify: `packages/ai-runtime/src/forms.ts`
- Modify: `apps/mobile/lib/core/contracts/mobile_contracts.dart` (+ regenerate `mobile_contracts.freezed.dart`, `mobile_contracts.g.dart` via `build_runner`)
- Modify: `apps/mobile/lib/features/forms/form_registry.dart`, `apps/mobile/lib/core/l10n/app_vi.arb`, `apps/mobile/lib/core/l10n/azync_localizations.dart`
- Test: `tests/unit/s01-space-form-dates.spec.ts`, `apps/mobile/test/f04_adaptive_forms_test.dart`, `tests/unit/s00-16-observability-acceptance.spec.ts`

**Interfaces:**
- Consumes: Task 1 `AzyncLabeledField` (`azync_adaptive_controls.dart`) and `@azync/contracts` `FORM_FIELD_TYPES`.
- Produces:
  - `FORM_FIELD_TYPES = ['text', 'textarea', 'select', 'multiselect', 'boolean', 'number', 'date', 'date_range'] as const` in `packages/contracts/src/forms.ts` (reused directly by `packages/ai-runtime/src/forms.ts` instead of duplicating `REGISTERED_FORM_FIELD_TYPES`).
  - `DateRangeAnswerSchema = z.object({ start: IsoCalendarDateSchema, end: IsoCalendarDateSchema.nullable().optional() }).strict()` (enforcing real Gregorian calendar date `YYYY-MM-DD` and `end == null || end >= start`).
  - Dart `AdaptiveFormFieldType.date` (`@JsonValue('date')`) and `AdaptiveFormFieldType.dateRange` (`@JsonValue('date_range')`) + `AzyncLabeledField` ISO date / date-range inputs & client validation in `AdaptiveFormController` / `AdaptiveFormView`.

- [ ] **Step 1: Write failing TS & Flutter tests for `date` and `date_range` dynamic form fields**
  - Create `tests/unit/s01-space-form-dates.spec.ts`: assert `validateDynamicFormSchema` & `validateDynamicFormAnswers` accept valid `'date'` (`"2026-09-15"`) and `'date_range'` (`{ start: "2024-01-01", end: "2025-06-30" }` or `{ start: "2025-01-01", end: null }`), and reject `"2026-02-30"`, `"15/09/2026"`, `<script>` strings, and `{ start: "2026-06-10", end: "2026-05-01" }` with `VALIDATION_FAILED`.
  - Add test cases in `apps/mobile/test/f04_adaptive_forms_test.dart`: assert `AdaptiveFormSchema.fromJson` decodes `'date'` and `'date_range'`, renders `AzyncLabeledField` controls (`Key('form_date_<id>')`, `Key('form_date_range_start_<id>')`, `Key('form_date_range_end_<id>')`), rejects inverted ranges, and builds valid `AdaptiveFormSubmission`.

- [ ] **Step 2: Run Vitest & Flutter tests to verify failure**
  - Run: `pnpm exec vitest run tests/unit/s01-space-form-dates.spec.ts`
  - Expected: FAIL (`UnsupportedFormError` on `'date'` / `'date_range'`).

- [ ] **Step 3: Implement `date` & `date_range` across `@azync/contracts`, `@azync/ai-runtime`, `mobile_contracts.dart` & `form_registry.dart`**
  - Update `packages/contracts/src/forms.ts` and `packages/ai-runtime/src/forms.ts` (importing `FORM_FIELD_TYPES` from `@azync/contracts`).
  - Add `@JsonValue('date') date` and `@JsonValue('date_range') dateRange` to `mobile_contracts.dart`, run `cd apps/mobile && dart run build_runner build --delete-conflicting-outputs`, and add `date` / `dateRange` validation + `AzyncLabeledField` widgets in `form_registry.dart`.

- [ ] **Step 4: Verify cross-stack parity, unit suites & cold-context `INDEPENDENT_REVIEW` for Waves 1–2**
  - Run: `pnpm check && pnpm test:unit && pnpm test:security && pnpm mobile:test` (confirming `tests/unit/s00-16-observability-acceptance.spec.ts` `P10.4` TS <-> Dart parity passes `6/6`).
  - Run cold-context `INDEPENDENT_REVIEW` over Tasks 1–3 before starting Wave 3 (`S01-03`).

---

### Task 4 (`S01-03` Resume — Wave 3): Auth Screens (`LS-E01..E04`), Unauthenticated Deep-Link Redirect Fix, 6-Step Onboarding & `LS-P06` Settings

**Files:**
- Modify: `apps/mobile/lib/core/notifications/notification_recovery_service.dart` (lines `57–61`: change unauthenticated redirect from `'/profile'` to `'/auth/sign-in'`), `apps/mobile/test/p06_notification_recovery_test.dart`
- Execute Task 3 (`S01-03`) of [2026-12-17-sprint-01-entry-session-onboarding.md](2026-12-17-sprint-01-entry-session-onboarding.md#L134-L177) (`mobile_contracts.dart` onboarding DTOs, `EpochHttpClient.patchIdempotent`, `/auth/sign-in` `LS-E01`, `/auth/sign-up` `LS-E02`, `/auth/recovery` `LS-E04`, `/onboarding` `LS-E03` `E03..E03F` + `/onboarding/agent-setup` `A04` draft, `/profile/settings` `LS-P06`) using Task 1's `AzyncLabeledField`, `AzyncAdaptiveSwitch`, `showAzyncAdaptiveConfirmDialog`, and Page `14` typography tokens.

**Interfaces:**
- Consumes: Task 1 reconciled `Modern Intelligence` tokens & `AzyncLabeledField`, `S01-01` `/api/auth/*`, `GET /me`, `PATCH /onboarding`, `POST /account/deletion-requests`, and Task 2 `/devices/:installationId` / `/notifications/bindings/:deviceId/revoke`.
- Produces: Complete `S01-03` mobile entry, onboarding, settings, and post-auth deep-link restoration flow ready for `S01-04` (`LV-01`, `LV-20`, `LV-21`, dual-OS goldens, and BlueStacks 5 `Pie64` verification).

- [ ] **Step 1: Pin unauthenticated deep-link `/auth/sign-in` redirect in tests alongside `s01_03_auth_onboarding_settings_test.dart`**
  - Update `apps/mobile/test/p06_notification_recovery_test.dart` and `apps/mobile/test/s01_03_auth_onboarding_settings_test.dart` to assert `resolveIncomingDeepLink('/workspace/preview/doc_1', authState: unauthenticated)` returns `'/auth/sign-in'`, stores `'/workspace/preview/doc_1'` in `pendingDeepLinkProvider`, and restores `'/workspace/preview/doc_1'` upon verified sign-in for the matching `expectedAccountId` without auto-triggering any mutation.

- [ ] **Step 2: Run Flutter tests to verify failure**
  - Run: `cd apps/mobile && flutter test test/p06_notification_recovery_test.dart`
  - Expected: FAIL (`actual: '/profile'`, `expected: '/auth/sign-in'`).

- [ ] **Step 3: Update `notification_recovery_service.dart` & implement `S01-03` screens using `AzyncLabeledField` + adaptive controls**
  - Change `notification_recovery_service.dart:60` return value from `'/profile'` to `'/auth/sign-in'`, replace all remaining legacy hardcoded strings in `app_router.dart` route shells with `AzyncLocalizationsVi` keys, and complete `S01-03` Steps 3–5 from the Sprint 01 master plan.

- [ ] **Step 4: Run `S01-03` verification & proceed to `S01-04` Sprint 01 Exit Gate**
  - Run: `pnpm check && pnpm mobile:test && pnpm exec vitest run tests/unit/s00-16-observability-acceptance.spec.ts`
  - Expected: All exit `0`; complete `poc-results/S01-03/{agy-review.md,agent-review.md,report.md,pr-summary.md}`, then execute `S01-04` (`E2E-01/02/10`, `LV-01/20/21`, dual-OS goldens, BlueStacks 5 `Pie64`).

---

## Explicitly Staged Carry-Forwards (Out of Scope for This Remediation Plan — `Ponytail full`)

To avoid premature bloat, the following audit items remain strictly in their designated future vertical slices / `REL-01` release gate:

| Audit Item | Target Milestone | Reason Not Pulled Into Sprint 01 |
|---|---|---|
| Domain APIs & UI (`Jobs`, `Matching`, `Agent Chat/Schedules`, `CV CRUD/PDF`, `5-item Kit`, `Tracker`) | **Sprints `02`–`06`** (`PRODUCT_SEQUENCE.md`) | Planned vertical slices; schema & Sprint 00 packages already verified. |
| Product E2E suites `E2E-03`..`E2E-09` (`LF-03`..`LF-14`) | **Sprints `02`–`06`** (`ACCEPTANCE.md`) | Built incrementally as each vertical feature slice lands (`E2E-01`, `E2E-02`, `E2E-10` ship in `S01-04`). |
| Outlined vector SVG paths for `Azync` wordmark (`BRAND-03`) | **`REL-01`** (`azync_lockup.dart` shortcut) | Monogram is already pure-vector `CustomPainter`; outlined wordmark paths land with final brand release check. |
| `P05.android_viewer_share` & `O-08` commercial CV templates/fonts | **Sprint `05`** + **`REL-01`** | Requires CV mobile UI (`Sprint 05`) and owner template/font licensing decision (`O-08`). |
| Android `API 33+` runtime `POST_NOTIFICATIONS` OS dialog & `O-10` live FCM | **Pre-`REL-01`** | Active Windows host target is BlueStacks 5 `Pie64` (`API 28`); live Firebase credentials gated on `O-10`. |
| Production `pgBackRest` PITR drill (`P08.16`) & live VPS/provider gates (`O-03`, `O-04`, `O-07`, `O-09`, `O-11`, `O-12`) | **`REL-01`** | Require owner-authorized external infrastructure, credentials, and legal/commercial sign-offs. |
