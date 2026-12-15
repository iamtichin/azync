# Sprint 00 backlog — Wave 00.1–00.5 (`18/18` P0 + `S00-21` DONE / accepted; `S00-14` & `S00-20` DEFERRED; `REL-01` PENDING)

21 Sprint00 work packages plus REL-01 release gate. Task IDs are planning aliases; original PoC IDs preserved. Dependencies are acceptance gates, not mere completion. Optional S00-14/20 may be deferred. Parallelize only when prerequisite reports accepted and no shared file conflict. O-01 (`Candidate A`) accepted (`2026-12-07`); no budgeted live call until owner approves. **All `18/18` mandatory P0 Sprint 00 tasks (`S00-01`–`S00-13`, `S00-15`–`S00-19`) and Wave `00.5` `S00-21` (`Feasibility review and architecture finalization`, `2026-12-15`) are `DONE` (`84` `COMPLETE/ACCEPTED`, `3` `PARTIAL/ACCEPTED`).** Optional **`S00-14`** (`P06.7`) and **`S00-20`** (`P07.10`, `P10.14`) are formally **`DEFERRED`** (`"status": "NOT_STARTED"` in machine schema `backlog.json`/`backlog.csv`). Release gate **`REL-01`** (`P08.15`, `P09.14`, `P08.16` prod) remains `NOT_STARTED` (`PENDING` before real data/production).

| ID | Phase | Work package | Prerequisites | Priority |
|---|---|---|---|---|
| [S00-01](tasks/S00-01.md) | 00.1 | Monorepo and toolchain bootstrap | setup | P0 |
| [S00-02](tasks/S00-02.md) | 00.1 | PostgreSQL and isolated test harness | S00-01 | P0 |
| [S00-03](tasks/S00-03.md) | 00.2 | CI, agent workflow and evidence baseline | S00-01, S00-02 | P0 |
| [S00-04](tasks/S00-04.md) | 00.2 | Safe telemetry and policy harness | S00-02, S00-03 | P0 |
| [S00-05](tasks/S00-05.md) | 00.3 | Durable jobs and scheduler | S00-02, S00-03, S00-04 | P0 |
| [S00-06](tasks/S00-06.md) | 00.3 | Gateway compatibility synthetic | S00-03, S00-04 | P0 dependent / rights before real data |
| [S00-07](tasks/S00-07.md) | 00.3 | Source rights and discovery extraction | S00-03, S00-04, S00-09 | P0 dependent |
| [S00-08](tasks/S00-08.md) | 00.3 | Agent and adaptive form orchestration | S00-04, S00-05 | P0 |
| [S00-09](tasks/S00-09.md) | 00.2 | Browser sandbox and network boundary | S00-02, S00-03 | P0 before untrusted browsing |
| [S00-10](tasks/S00-10.md) | 00.3 | PDF artifact and document feasibility | S00-05, S00-09 | P0 dependent |
| [S00-11](tasks/S00-11.md) | 00.3 | Authentication integration | S00-02, S00-03, S00-04 | P0 |
| [S00-12](tasks/S00-12.md) | 00.3 | Mobile architecture and native lifecycle | S00-01, S00-03, S00-11 | P0 dependent / O-01 required |
| [S00-13](tasks/S00-13.md) | 00.3 | Notification and REST recovery | S00-05, S00-11, S00-12 | P0 dependent |
| [S00-14](tasks/S00-14.md) | 00.3 | Optional SSE enhancement | S00-13 | P1 optional |
| [S00-15](tasks/S00-15.md) | 00.4 | Data security and deletion integration | S00-05, S00-10, S00-11 | P0 capability by dependency |
| [S00-16](tasks/S00-16.md) | 00.4 | Observability, integrated acceptance and quality | S00-04, S00-05, S00-08, S00-10, S00-13, S00-15 | P0 applicable |
| [S00-17](tasks/S00-17.md) | 00.4 | Staging proxy and immutable build proof | S00-03, S00-09, S00-15 | P0 before release / staging proof |
| [S00-18](tasks/S00-18.md) | 00.4 | Mixed workload and budget benchmark | S00-07, S00-08, S00-10, S00-13, S00-16, S00-17 | P0 before sizing/deployment |
| [S00-19](tasks/S00-19.md) | 00.4 | Backup restore and recovery drill | S00-15, S00-17 | P0 before real data/release; synthetic proof now |
| [S00-20](tasks/S00-20.md) | 00.5 | Optional tooling comparison | S00-16 | P1 optional |
| [S00-21](tasks/S00-21.md) | 00.5 | Feasibility review and architecture finalization | S00-05, S00-06, S00-07, S00-08, S00-10, S00-11, S00-12, S00-13, S00-15, S00-16, S00-17, S00-18, S00-19 | Owner decision / dependent slices |
| [REL-01](tasks/REL-01.md) | release | Production data and release readiness | S00-21 | Release / before real data |

Planning cadence: owner review at each stage; daily or per-PR sync; sprint-by-sprint effort estimation (`O-14`). Sprint 01 vertical slice (`Entry, Session, Design System & Minimal Progressive Onboarding`) is approved for dev/synthetic entry pending PR merge and deep `Azync_Final_Handoff/` review before Sprint 01 task card initialization. Separate `REL-01` release task remains `NOT_STARTED`. Keep `backlog.json` and task status/evidence in sync through reviewed PR.
