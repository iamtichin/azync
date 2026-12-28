# Sprint 02 backlog — Career Profile, DB-first Jobs read foundation and live Mobile-to-API wiring

- **Target window:** `2026-12-28` – `2027-01-05` (Milestone 1 of 2 ahead of the `2027-01-18` assignment demo).
- **Sprint goal (`LP-02`, `LP-03` DB read slice, `LP-08` `SavedJob` toggle; `LF-03`, `LF-04`):** Deliver canonical PostgreSQL persistence and mobile editing for the user's Career Profile (`LS-P01`–`LS-P05`: contact basics separate from login email, one active Career Goal, Skills & linked Evidence with `'unknown'` proficiency allowed, Projects, Experiences with zero forced work history for interns/freshers, Education/Links, and a deterministic completeness checklist), DB-first Jobs Feed & Detail (`LS-J01`–`LS-J02` + `PUT/DELETE /saved-jobs/:jobId` with **`0` external network/AI calls on pull-to-refresh** — `LV-02`), `profile_version` staleness invalidation seam (`LV-16`), and live loopback networking between **MuMu Player 12** (`127.0.0.1:16384`) and the host NestJS API (`127.0.0.1:3000` via `adb reverse tcp:3000 tcp:3000`).
- **Sprint 01 prerequisite:** `S01-01`–`S01-05` **DONE / ACCEPTED** (`PR #60`, `e3a9853`, [owner-acceptance.md](../../../poc-results/S01-04/owner-acceptance.md)).
- **Architecture & implementation plans:**
  - Architecture spec: [2026-12-28-local-ai-layer-and-jan18-roadmap-design.md](../../superpowers/specs/2026-12-28-local-ai-layer-and-jan18-roadmap-design.md)
  - Master TDD plan: [2026-12-28-sprint-02-profile-jobs-live-wiring.md](../../superpowers/plans/2026-12-28-sprint-02-profile-jobs-live-wiring.md)
- **Strict boundaries:** `0` new external npm dependencies, `0` new external `pubspec.yaml` dependencies (`O-01`/`O-02` locked stack), `paidProviderCalls: 0`, all new private tables under `FORCE ROW LEVEL SECURITY` + `AccountDeletionService` hard-purge parity, and debug-only Android cleartext allowance strictly limited to `127.0.0.1` / `localhost`.

| ID | Wave | Work package | Prerequisites | Priority | Status |
|---|---|---|---|---|---|
| [S02-01](tasks/S02-01.md) | 02.1 | Backend Career Profile CRUD, completeness/staleness seams and DB-first Jobs Read + SavedJob API | S01-04, S01-05 | P0 | NOT_STARTED |
| [S02-02](tasks/S02-02.md) | 02.1 | Mobile live loopback networking config and adaptive Career Profile (`LS-P01`–`P05`) & Jobs Read (`LS-J01`–`J02`) UI shells | S01-04, S01-05 | P0 | NOT_STARTED |
| [S02-03](tasks/S02-03.md) | 02.2 | Mobile-Backend Freezed contract sync and Profile (`LS-P01`–`P05`) + DB Jobs (`LS-J01`–`J02`) repository integration | S02-01, S02-02 | P0 | NOT_STARTED |
| [S02-04](tasks/S02-04.md) | 02.3 | Sprint 02 integrated acceptance (`LV-02`, `LV-05`, `LV-16` seam), dual-OS goldens and live MuMu `adb reverse` verification | S02-03 | P0 | NOT_STARTED |

Parallel execution policy:
- **Wave `02.1` (`S02-01` and `S02-02`) has `0` overlapping files** (`packages/` + `apps/api/` + `tests/{unit,security,integration}/` vs `apps/mobile/`) and is designed to run in parallel via `/swarm` (`Gemini 4 Hydrogen (Medium)` workers + cold-context `Gemini 4 Carbon (High)` verifier) per [SWARM_PLAYBOOK.md](../../engineering/SWARM_PLAYBOOK.md).
