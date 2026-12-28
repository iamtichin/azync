# Sprint 01 (`S01-01`–`S01-05`) Owner Acceptance

- **Owner decision:** `ACCEPTED` — Sprint 01 (**Entry, Session, Design System, Space Design Authority Reconciliation & Minimal Progressive Onboarding**: `S01-01`, `S01-02`, `S01-03`, `S01-04`, `S01-05` + `S01-05.2` + `DEV-MUMU`) is **`DONE`** for dev, GitHub Linux CI, and synthetic staging scope (**no production approval**; `REL-01` remains `NOT_STARTED` / `PENDING`).
- **Merged PR & Commit:** [`iamtichin/azync#60`](https://github.com/iamtichin/azync/pull/60) merged into `main` at commit `e3a98538d5ceacb53524aef712dad86a7a18cd38` (`2026-12-28T01:43:56Z` / `2026-12-28T08:43:56+07:00` Asia/Saigon) after **`11/11` GitHub Actions CI checks passed**.
- **Owner confirmation in session (`2026-12-28`):**
  - `"đã merge, trước khi qua srpint 2 cho tôi hỏi là khi nào mình đến AI Layer nhỉ"`
  - `"tôi chốt dùng mumu player nhé, bạn tiến hành đồng bộ lại tài liệu để những phiên sau vẫn đảm bảo nhé"`

## Accepted Sprint 01 Deliverables
1. **`S01-01` — Backend Entry, Session & Progressive Onboarding API (`DONE`):**
   - `@azync/contracts` onboarding & `/me` schemas, Drizzle migration `0010_account_onboarding_states.sql` (`22`-table `FORCE ROW LEVEL SECURITY` + `AccountDeletionService` purge parity), `OnboardingService` (`GET /me`, idempotent `PATCH /onboarding` with `expectedVersion` -> `VERSION_CONFLICT`, masked audit, and **`0` automatic AI / `job_runs` / `discovery_runs` / `usage_events`**), `POST /account/deletion-requests`, fail-closed `GET /api/dev/synthetic-auth-outbox`, 7 HTTP security headers + bounded sliding-window rate limiter, and Space Page `41` §2 notification/device routes (`PUT/DELETE /devices/:installationId`, `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `PUT /notifications/preferences`).
2. **`S01-02` & `S01-05` (`+ S01-05.2`) — Official `Modern Intelligence` Design System, Option C Brand Widgets, Space Pages `12–17` Reconciliation & 5-Tab Root Shell (`DONE`):**
   - Synchronized 44-page Space archive (`docs/sources/ai-career-agent-research-development/`) into canonical `docs/design/*.md`; reconciled 3-layer tokens (`#FFFFFF` Pure White Light / `#000000` AMOLED Dark, `#6F2FE2` / `#B065FB` Violet, `#222330` Graphite, `0` drop shadows), `Be Vietnam Pro` offline typography (`Body 15/22`), Option C pure-vector brand widgets + `<monochrome>` Android 13+ launcher XML + Page `22` Robot Mascot separation, dual-platform Android/iOS adaptive controls (`AzyncLabeledField`, `AzyncAdaptiveSwitch`, `showAzyncAdaptiveOptionPicker`, `showAzyncAdaptiveDatePicker`, `AzyncAdaptiveRefresh`, `AzyncSkeletonPulse`, `date`/`date_range` form parity), Android Predictive Back + `edgeToEdge`, and 5-tab root shell (`Home`, `Jobs`, elevated `64x64dp` `brandAccent` `Agent` orb + `BackdropFilter` glass pill with `A11Y-08` solid fallback + `nav_pill_scroll_fallback`, `Workspace`, `Profile`).
3. **`S01-03` — Mobile Auth (`LS-E01`–`LS-E04`), 6-Step Progressive Onboarding (`E03..E03F` + `A04`) & Account Settings (`LS-P06`) (`DONE`):**
   - Full mobile Better Auth registration/verification/sign-in/anti-enumeration recovery, 6-step skippable progressive onboarding (`0` auto-AI calls — `LV-01`), cold-start checkpoint resume, `AccountEpoch` request fencing, and `LS-P06` Account Settings (Theme, VI locale, notification preferences, Sign Out preserving schedules vs two-step Account Deletion — `LV-21`).
4. **`S01-04` & `DEV-MUMU` — Integrated E2E Acceptance (`LV-01`, `LV-20`, `LV-21`), Dual-OS Goldens & Windows Android Emulator Verification (`DONE`):**
   - PostgreSQL `18.7` (`22`-table `FORCE RLS`) E2E acceptance (`tests/integration/s01-04-e2e-entry-onboarding-lifecycle.spec.ts` `3/3`), `LV-20` responsive/accessibility matrix (`[320,360,393,430]` × `[1.0,1.3,1.6]` + `300dp` keyboard), dual-OS `_windows.png`/`_linux.png` `0%`-drift goldens (`90/90` tests), historical MEmu `127.0.0.1:21503` verification, and owner-selected **MuMu Player 12** (`6.8.24.0`, Android 15 / API 35, `127.0.0.1:16384`) `mobile:bs:ensure` / `mobile:bs:smoke` (`0` crashes) / `mobile:bs:test` (`1/1` PASS).

## Explicit Carried-Forward Boundaries
- Physical iOS/macOS hardware execution remains excluded (`O-02`; iOS adaptive parity verified via `TargetPlatform.iOS` widget/golden tests).
- Non-mocked Android 13+ (`API 33+`) OS `POST_NOTIFICATIONS` permission dialog and manual TalkBack walkthrough remain tracked pre-`REL-01` (`integration_test/app_test.dart` injects `_DeniedPermissionBridge`).
- Production gates `O-03`, `O-04`, `O-07`, `O-08` (CV PDF templates/store signoff), `O-09`, `O-10`, `O-12` (paid VPS procurement), `P08.15`, `P08.16` (prod PITR), and `P09.14` remain `PENDING` at `REL-01`.

## Evidence Links
- [Sprint 01 Exit Gate](../../docs/sprints/sprint-01/EXIT_GATE.md)
- [S01-01 Agent Review](../S01-01/agent-review.md) · [S01-02 Agent Review](../S01-02/agent-review.md) · [S01-03 Agent Review](../S01-03/agent-review.md) · [S01-04 Agent Review](agent-review.md) · [S01-05 Agent Review](../S01-05/agent-review.md)
- [S01-04 Report](report.md) · [MEmu Redacted Log](logs/memu-s01-verification-redacted.txt) · [OPEN_DECISIONS.md](../../docs/decisions/OPEN_DECISIONS.md)
