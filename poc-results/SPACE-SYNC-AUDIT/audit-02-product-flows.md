# Audit 02 — Product, IA, Flow & Screen Compliance Audit (`SPACE-SYNC-AUDIT`)

- **Auditor:** `space-product` (`Gemini Hydrogen (Medium)`, `Ponytail full`)
- **Branch:** `chore/space-rd-import`
- **Scope:** Compliance audit of implemented Sprint 00 foundations, paused `S01-01` (`feat/s01-01-entry-onboarding-api`), `S01-02` (`apps/mobile/`), and `S01-03..04` plans against Space Pages `36`, `37`, `18–21`, `25–35`, and `43`.
- **Legend:**
  - `MATCH`: Implemented code/plan aligns with Space Pages `36`–`37` and Lean-valid details.
  - `DRIFT / GAP`: Current implementation/plan diverges from Space requirements or has an actionable gap within its slice.
  - `FUTURE SPRINT SLICE`: Intentionally deferred to Sprints `02`–`07` per `PRODUCT_SEQUENCE.md`.

---

## 1. Paused `S01-01` Backend Entry, Session & Progressive Onboarding (`feat/s01-01-entry-onboarding-api`)

| Area | Status | Evidence (`file:line` & Space Ref) | Notes |
|---|---|---|---|
| **Onboarding Steps & Skip Rules** | `MATCH` | `feat/s01-01-entry-onboarding-api:packages/contracts/src/onboarding.ts:3-18`; Space Page `37` (`LF-02`, `LS-E03`), Page `25` (`ONB-01..06`) | `ONBOARDING_STEPS = ['E03', 'E03B', 'E03C', 'E03D', 'A04', 'E03E', 'E03F', 'COMPLETED']`; `SKIPPABLE_ONBOARDING_STEPS = ['E03B', 'E03C', 'E03D', 'A04', 'E03E']`. `E03` and `E03F` are non-skippable. |
| **Career Goal / Context / Agent Draft Fields** | `MATCH` | `feat/s01-01-entry-onboarding-api:packages/contracts/src/onboarding.ts:20-56`; Space Page `25` (`ONB-02`, `ONB-04`), Page `37` (`LS-E03`, `LS-A04`) | `CareerLevelSchema` (`intern \| fresher \| junior`), `OnboardingCareerGoalSchema`, `OnboardingCareerContextSchema` (up to `20` skills, no required work experience), `OnboardingAgentDraftSchema` (`preferredDailyTime` `HH:MM`, `scheduleConsentDraft`), `NotificationOnboardingChoiceSchema` (`unset \| granted \| skipped`). |
| **Checkpoint Idempotency & Version Conflict** | `MATCH` | `feat/s01-01-entry-onboarding-api:apps/api/src/auth/onboarding.service.ts:138-183`; Space Page `25` (`ONB-05`), Page `37` (`LF-02`) | Uses `FOR UPDATE` + `expectedVersion` (`VERSION_CONFLICT`), prevents regressing `COMPLETED` state, handles idempotent no-op retries, writes masked `onboarding.checkpoint_saved` audit event, and creates `0` `job_runs` / AI calls. |
| **Entry, `/me`, Deletion Alias & No Guest/Google** | `MATCH` | `feat/s01-01-entry-onboarding-api:apps/api/src/auth/controller.ts:62-186`; Space Page `36` (`LP-01`), Page `37` (`LF-01`, `LS-E01..E04`) | `GET /me` returns `accountEpoch` + `onboarding`; `PATCH /onboarding`; `POST /me/delete` and `POST /account/deletion-requests` alias share `AccountDeletionService`; zero Google or Guest endpoints. |

---

## 2. `S01-02` Mobile Design System, 5-Tab Shell & Localization (`apps/mobile/`)

| Area | Status | Evidence (`file:line` & Space Ref) | Notes |
|---|---|---|---|
| **5 Root Destinations & Order** | `MATCH` | `apps/mobile/lib/core/router/app_router.dart:48-138`, `apps/mobile/lib/features/shell/azync_shell_scaffold.dart:74-137`; Space Page `19`, Page `36` (`LP-09`), Page `37` (`LS-H01/J01/A01/W01/P01`) | Exact 5 branches in `StatefulShellRoute.indexedStack`: `/home`, `/jobs`, elevated `54×54dp` center `/agent` (with `AzyncAgentMascotAvatar`), `/workspace`, `/profile`. Independent stacks preserved. |
| **Vietnamese Localization (`app_vi.arb`)** | `MATCH` | `apps/mobile/lib/core/l10n/app_vi.arb:1-55`; Space Page `36` (`LP-09`, `M-44`), Page `37` (`LF-15`) | Centralized `vi` `.arb` covers auth (`LS-E01/E02/E04`), onboarding (`LS-E03`), settings (`LS-P06`), nav labels, and localized error messages (`errorUnauthenticated`, `errorVersionConflict`, `errorRateLimited`). |
| **Unauthenticated Deep-Link Redirect** | `DRIFT / GAP` | `apps/mobile/lib/core/notifications/notification_recovery_service.dart:57-61`; Space Page `19` (Deep linking), Page `37` (`LF-01`, `LS-E01`) | `resolveIncomingDeepLink` currently returns `'/profile'` when `!authState.isAuthenticated`. Once `S01-03` wires `LS-E01` (`/auth/sign-in`), unauthenticated deep links must route to `'/auth/sign-in'` (preserving `pendingDeepLinkProvider` for post-auth restoration without auto-executing writes). |
| **Legacy PoC Route Aliases & Placeholder Detail Screens** | `DRIFT / GAP` | `apps/mobile/lib/core/router/app_router.dart:21-47, 128-133`, `notification_recovery_service.dart:25-33` | `/profile/settings` currently renders placeholder `_DetailScreen(title: 'Cài đặt bảo mật')` and `/auth/sign-in`, `/auth/sign-up`, `/auth/recovery`, `/onboarding`, `/onboarding/agent-setup` are not yet mounted (expected: `S01-03` scope). Legacy PoC aliases (`/today`, `/documents`, `/activity`) remain for backwards compatibility. |

---

## 3. `S01-03` & `S01-04` Plan & Task Cards (`docs/sprints/sprint-01/`, `docs/superpowers/plans/`)

| Area | Status | Evidence (`file:line` & Space Ref) | Notes |
|---|---|---|---|
| **Auth & Onboarding Screens (`LS-E01..E04`, `LS-P06`)** | `MATCH` | `docs/superpowers/plans/2026-12-17-sprint-01-entry-session-onboarding.md:149-162`; `docs/sprints/sprint-01/tasks/S01-03.md:13-24`; Space Page `37` | Covers `/auth/sign-in` (`LS-E01`), `/auth/sign-up` + verification (`LS-E02`), `/auth/recovery` (`LS-E04` anti-enumeration), `/onboarding` (`LS-E03` `E03..E03F` + `A04` draft returning to `E03E`), and `/profile/settings` (`LS-P06` Theme, VI, Push, Sign Out vs Account Deletion). |
| **Integrated Acceptance (`LV-01`, `LV-20`, `LV-21`)** | `MATCH` | `docs/sprints/sprint-01/tasks/S01-04.md:13-22`; Space Page `37` (`LV-01`, `LV-20`, `LV-21`) | Covers `0` `job_runs`/`usage_events` on onboarding `A04` draft, Sign Out preserving `schedule_definitions` vs Deletion hard purge, `>= 48dp` touch targets, `1.0x–1.6x` text scale, Light/AMOLED Dark goldens, and BlueStacks kill/resume. |

---

## 4. Sprint 00 Foundations vs Space Pages `36`–`37`

| Domain | Status | Evidence (`file:line` & Space Ref) | Notes |
|---|---|---|---|
| **Discovery & Source Rights (`LP-03`, `LF-05`)** | `MATCH` | `packages/job-discovery/src/runner.ts:81-120`, `registry.ts:50-95`, `repository.ts:53-120`; Space Page `36` (`LP-03`) | Enforces fail-closed `SourceRightsRegistry`, SSRF-guarded `GuardedDiscoveryFetcher`, blocked-source recording without bypass, provenance (`job_observations`), and canonical URL/content-hash deduplication (`job_postings`). |
| **Forbidden Agent Tools (`LP-01`, `LP-07`, `LF-12`)** | `MATCH` | `packages/contracts/src/orchestration.ts:34-43`, `packages/ai-runtime/src/orchestrator/capabilities.ts:5, 117`; Space Page `36` (`Product definition`) | Permanently forbids `external_apply`, `send_email`, `arbitrary_shell`, `arbitrary_sql`, `hidden_profile_write` (`allowSilentProfileWrite: false`). |
| **Dynamic Form Control Types (`LP-06`, `LF-11`, `L-01`)** | `DRIFT / GAP` | `packages/contracts/src/forms.ts:3-13`, `packages/ai-runtime/src/forms.ts:10-20`; Space Page `36` (`Dynamic form product contract` line 26) | Space Page `36` requires `short text`, `multiline`, `single/multi select`, `checkbox/yes-no`, `number`, and **`date / date range`**. Current `FORM_FIELD_TYPES` (`text`, `textarea`, `select`, `multiselect`, `boolean`, `number`) omits `date` and `date_range`. Must be added in Sprint 05 (`S05`) before Adaptive CV dynamic interview UI. |
| **Dynamic Form Safety & Fallback (`L-01`, `LV-11`)** | `MATCH` | `packages/ai-runtime/src/orchestrator/forms.ts:52-120`; Space Page `36` (`L-01`), Page `37` (`LV-11`) | Rejects executable HTML/script patterns, validates declarative schema, and fails closed to `unsupported_fallback` while preserving sanitized `priorAnswers`. |
| **Fixed CV Templates (`LP-06`, `M-33`, `S-08`)** | `MATCH` *(placeholder pending `O-08`)* | `packages/cv-renderer/src/templates.ts:12-35`; Space Page `36` (`LP-06`, `S-08`) | Exposes 2 fixed templates (`classic_placeholder_v1`, `modern_placeholder_v1`) tagged `PENDING_O08` until Sprint 05 brand template/font signoff. |
| **Application Kit Deliverables (`LP-07`, `LF-12`)** | `FUTURE SPRINT SLICE` | `packages/cv-renderer/src/kit.ts:13-69`; Space Page `36` (`LP-07`), Page `37` (`LF-12`, `LS-W05`) | `assembleDocumentKit` enforces verified `evidenceId` grounding for claims; full 5-deliverable Kit generation (CV, Cover Letter, Application Email, Checklist, Skill Gap) is Sprint 06 scope. |
| **Notifications & Push/In-App Separation (`LP-09`, `LF-14`)** | `MATCH` | `apps/api/src/notifications/notification.service.ts:68-120`, `apps/mobile/lib/core/notifications/notification_recovery_service.dart:10-36`; Space Page `37` (`LF-14`, `LV-17`) | Separates OS permission from account push consent, supports canonical in-app records (`notifications`) + device bindings (`device_bindings`), and validates deep-link routes via strict allowlist. |

---

## 5. `SELF_REVIEW` (`Ponytail full`)

- **Priority Check (`correctness -> safety -> scale -> risky-code tests -> speed -> lean`):**
  1. *Correctness:* Verified all `12` `LP-*` packages, `17` `LF-*` flows, `27` `LS-*` screens, `22` `LV-*` checks, `84` traceability entries (`58 M / 1 S / 20 D / 5 W`), and `E03..E03F` + `A04` onboarding steps directly against Space Pages `36`, `37`, `18–21`, `25–35`, and `43` plus `OPEN_DECISIONS.md` (`S00-21`).
  2. *Safety:* Zero external ChatGPT Space URLs included; zero edits made outside the 4 owned files; no production secrets or real user data accessed.
  3. *Lean & Completeness:* Captured exact `DRIFT / GAP` items (`notification_recovery_service.dart` unauthenticated redirect to `/profile` instead of `/auth/sign-in` pending `S01-03`; `FORM_FIELD_TYPES` missing `date`/`date_range` pending Sprint 05) without inflating Sprint 01 scope.
- **Unchecked / Skipped:** Runtime test execution was not part of this documentation/audit slice (`git diff --check` and link resolution verified).
