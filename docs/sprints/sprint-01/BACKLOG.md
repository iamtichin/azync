# Sprint 01 backlog — Entry, session, design system and minimal progressive onboarding

- **Sprint goal (`LP-01`, `LP-09`, `LP-12`; `LF-01`, `LF-02`, `LF-15`):** Deliver end-to-end email/password registration, verification, sign-in, session persistence, anti-enumeration password recovery, progressive 6-step checkpoint onboarding (`E03..E03F` + `A04` criteria draft, every optional step skippable, zero automatic AI execution), official `Modern Intelligence` + **Option C Logo System (`v1.2`)** Flutter design system with 5-destination root shell (`Home`, `Jobs`, elevated center `Agent`, `Workspace`, `Profile`), and `LS-P06` account settings (Theme Light/AMOLED Dark/System, Vietnamese localization, push permission state, Sign Out vs Account Deletion).
- **Sprint 00 exit prerequisite:** `S00-21` **DONE / ACCEPTED** (`PR #58`, `a794ad4`); Official Brand & Logo System `v1.2` (`Option C`) **ACCEPTED** (`2026-12-17`).
- **Acceptance targets:** `LV-01`, `LV-20`, `LV-21`; `E2E-01`, `E2E-02`, `E2E-10` (verified against real PostgreSQL `18.7` under `22`-table `FORCE ROW LEVEL SECURITY`, dual-OS Windows/Linux Flutter `3.47.7` goldens, and Windows BlueStacks 5 `Pie64` Android runtime).
- **Master implementation plan:** [2026-12-17-sprint-01-entry-session-onboarding.md](../../superpowers/plans/2026-12-17-sprint-01-entry-session-onboarding.md).
- **Strict boundaries:** `0` new external npm dependencies, `0` new external `pubspec.yaml` package dependencies (`O-01`/`O-02` locked stack), `paidProviderCalls: 0` (`FakeAuthMailer` & `FakeCapturingPushSink` only; no Google/Guest login; no auto-AI run during onboarding).

| ID | Wave | Work package | Prerequisites | Priority | Status |
|---|---|---|---|---|---|
| [S01-01](tasks/S01-01.md) | 01.1 | Backend entry, session and progressive onboarding API | S00-21 | P0 | REVIEW |
| [S01-02](tasks/S01-02.md) | 01.1 | Modern Intelligence design system, Option C brand widgets, Android/iOS adaptive seams and 5-tab root shell | S00-21 | P0 | REVIEW |
| [S01-03](tasks/S01-03.md) | 01.2 | Mobile auth (`E01`–`E04`), 6-step onboarding (`E03..E03F`) and settings (`P06`) integration | S01-01, S01-02 | P0 | NOT_STARTED |
| [S01-04](tasks/S01-04.md) | 01.3 | Sprint 01 integrated acceptance (`LV-01`, `LV-20`, `LV-21`), dual-OS goldens and BlueStacks verification | S01-03 | P0 | NOT_STARTED |
| [S01-05](tasks/S01-05.md) | 01.S | Space design authority ingestion (`Pages 12–17`) and Android/iOS adaptive reconciliation | S01-02 + Owner Space export | P1 conditional | BLOCKED |

Parallel & Space-intake execution policy:
- **Wave `01.1` (`S01-01` and `S01-02`) has `0` overlapping files** (`packages/` + `apps/api/` + `tests/` vs `apps/mobile/`) and runs in parallel via `/swarm` per [SWARM_PLAYBOOK.md](../../engineering/SWARM_PLAYBOOK.md).
- **Event-triggered Wave `01.S` (`S01-05` — Space Design Authority Intake):** Because verbatim bodies of ChatGPT Space **Pages `12–17`** (*Foundation*, *Guidelines*, *Tokens*, *Android/iOS Adaptive Components*, *`A11Y-01..12`*, *`UI-01..13`*) are not yet in the local archive, `S01-02` and `S01-03` build centralized 3-layer tokens and Flutter `.adaptive` (`TargetPlatform.android` `48dp` / `TargetPlatform.iOS` `44pt`) component wrappers now so Sprint 01 proceeds with **zero stall**. Whenever the owner supplies the Space exports (either mid-Sprint 01 before `S01-04` or during Sprints `02–07`), `S01-05` unblocks immediately to normalize `docs/design/*.md` and align all centralized tokens/adaptive widgets without rewriting screens or APIs.
