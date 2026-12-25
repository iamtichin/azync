# Post-PoC Product Delivery Plan (Sprints 01–07)

- **Authority:** Synchronized with Space [Page 36 — Lean MVP Scope](../sources/ai-career-agent-research-development/pages/36-azync-lean-mvp-scope-and-product-requirements.md), [Page 37 — Lean IA, User Flows & Screen Inventory](../sources/ai-career-agent-research-development/pages/37-azync-lean-ia-user-flows-and-screen-inventory.md), [Page 43 — Sprint Planning & Agent Handoff](../sources/ai-career-agent-research-development/pages/43-azync-sprint-planning-and-agent-handoff.md), and [`S00-21`](../decisions/OPEN_DECISIONS.md#s00-21--sprint-00-feasibility-review-architecture-finalization--o-03o-14-disposition) (`O-01`–`O-14`).
- **Specs:** [LEAN_MVP.md](../product/LEAN_MVP.md) · [FLOWS_AND_SCREENS.md](../product/FLOWS_AND_SCREENS.md) · [DOMAIN_API.md](../contracts/DOMAIN_API.md) · [DESIGN_HANDOFF.md](../design/DESIGN_HANDOFF.md) · [Logo System v1.2](../design/logo-system/README.md).
- **Governance:** Do not start a slice until its prerequisites and API/UX contracts are reviewed. Effort is estimated sprint-by-sprint (`O-14`); no fixed 3–4 month completion promise.

---

## Vertical Slice Sequence (Sprints 01–07)

| Sprint | Vertical Slice | Product & Flow Scope (`LP` / `LF` / `LS`) | Acceptance Targets (`LV`) & Prerequisites |
|---|---|---|---|
| **[01](sprint-01/BACKLOG.md)** | **Entry, Session, Design System & Minimal Progressive Onboarding** | `LP-01`, `LP-09`, `LP-12`; `LF-01`, `LF-02`, `LF-15`; `LS-E01`–`LS-E04`, `LS-P06`, 5-tab root shell (`H01/J01/A01/W01/P01`), `E03..E03F` + `A04` draft | `LV-01`, `LV-20`, `LV-21`; `E2E-01`, `E2E-02`, `E2E-10`; Prereq: `S00-21` (`DONE`), Official `Option C` Logo System (`ACCEPTED`) |
| **02** | **Career Profile & Jobs DB-First Feed** | `LP-02`, `LP-03`; `LF-03`, `LF-04`; `LS-P01`–`LS-P05`, `LS-J01`, `LS-J02` (DB view/save/source) | `LV-02`, `LV-05`, `LV-16`; DB-only pull-to-refresh (`O-05`), explicit Profile saves & completeness checklist; Prereq: Sprint 01 |
| **03** | **Autonomous Job Discovery, Daily Schedule, Worker & Notifications** | `LP-03`, `LP-05`, `LP-09`, `LP-10`; `LF-05`, `LF-07`, `LF-14`; `LS-A03`–`LS-A06`, `LS-N01` | `LV-03`, `LV-04`, `LV-07`, `LV-17`, `LV-18`; `1` daily + `3` manual runs/day (`O-06`), `120s` timeout, `12h` grace, aggregate run notifications; Prereq: Sprint 02 |
| **04** | **Evidence-Based Matching & Agent Conversation** | `LP-04`, `LP-05`; `LF-06`, `LF-08`, `LF-09`; `LS-A01`, `LS-A02`, `LS-J02` (match/gap expansion) | `LV-06`, `LV-18`, `LV-19`; `High/Medium/Low` or `unknown` (`O-05`), stale invalidation, task-oriented chat & approval revalidation; Prereq: Sprint 03 |
| **05** | **Adaptive AI CV Builder, Shared Manual Editor & PDF Export** | `LP-06`, `LP-10`; `LF-10`, `LF-11`; `LS-W01`–`LS-W03` | `LV-08`–`LV-12`, `LV-16`, `LV-19`; 2 fixed templates (`O-08`), `5` shared CV slots (`O-06`), registered dynamic form controls (`date`/`date_range` parity), `P05.android_viewer_share`; Prereq: Sprint 04 |
| **06** | **Application Kit, Saved/Applied Tracker & Simplified Home** | `LP-07`, `LP-08`, `LP-09`; `LF-12`, `LF-13`, `LF-14`; `LS-W04`–`LS-W07`, `LS-H01` | `LV-13`–`LV-15`, `LV-17`; 5 Kit deliverables, human-only apply boundary, explicit Applied confirmation; Prereq: Sprint 05 |
| **07** | **Integrated Quality, Internal Observability, Security/Deletion & Android Release Prep (`REL-01`)** | `LP-11`, `LP-12`; `LF-15`, `LF-16`; full `LS-*` regression & `API 33+` runtime permissions | `LV-20`–`LV-22`, all `LV-01`–`LV-22`; `REL-01` gates (`O-03`, `O-04`, `O-07`, `O-08` docs/store signoff, `O-09` KMS/retention, `O-10` live FCM, `O-12` VPS/ACME, `P08.16` PITR); Prereq: Sprint 06 |

Incremental vertical slices, not hard waterfall: observability (`LP-11`), RLS/security (`LP-12`), and automated tests are integrated from Sprint 01 onward. Conditional `LF-17` (Manual Job URL) and optional SSE (`S00-14`) remain deferred until after core slices and explicit owner decision. Deferred items (`Guest`, `Google Sign-in`, `Kanban`, `Offline Viewing`, `Payment/Tiers`, `Web Admin UI`, `iOS release`, `English`) remain out of scope.

---

## Space Design Authority Ingestion Hook (`S01-05` — Unblocked by `SPACE-RD-IMPORT`)

Verbatim exports of ChatGPT Space **Pages `12–17`** (*UI Foundation*, *Design Guidelines*, *Design Tokens*, *Android/iOS Adaptive Component Specification*, *`A11Y-01..12`*, *`UI-01..13`*) are now imported into `docs/sources/ai-career-agent-research-development/pages/` and normalized in `docs/design/*.md`. **[`S01-05`](sprint-01/tasks/S01-05.md)** is unblocked to reconcile `apps/mobile/` centralized 3-layer tokens, `64dp` brand-primary center Agent button/frosted glass shell, typography scale, and Android/iOS adaptive components (`TargetPlatform.android` `48dp` / `TargetPlatform.iOS` `44pt`) prior to `S01-04` / `Sprint 07` / `REL-01`.
