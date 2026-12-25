**Handoff AH v0.1 · 29/11/2026.** Input: Technology Stack v0.13, Lean MVP v2.0, DC v0.1. The curated repository documentation package `Azync_Agent_Handoff_AH_v0.1.zip` has 56 files, 21 Sprint 00 task cards plus REL-01, 92 gate register entries (some are families), and LV-01–22 mapped. Delivered in the handoff conversation; not an attached file on this Page. ZIP and documentation structure/dependencies checked; no runtime tests, repository, CI, cloud or PoCs executed. All tasks NOT_STARTED and gates NOT_RUN.

# 1. Authority and scope

Use [40 Engineering Baseline](40-azync-consolidated-engineering-baseline.md), [41 Domain Data and API Contracts](41-azync-domain-data-and-api-contracts.md), [42 Master PoC Register](42-azync-master-poc-and-acceptance-register.md), [36 Lean MVP](36-azync-lean-mvp-scope-and-product-requirements.md), [37 Lean IA](37-azync-lean-ia-user-flows-and-screen-inventory.md), [17 Design Handoff](17-azync-design-handoff-for-coding-agents.md), [08 Technical Research](08-technical-research.md). Handoff files are curated derivatives, not full exports. Exact source passages and original design/brand assets must be supplied by owner when needed; no new scope or approvals. O-01 Step07 still pending; do not implement dependent mobile architecture until owner choice. Other O-01–14 remain open until applicable decision/evidence.

# 2. Sprint 00 backlog

| Task | Work package | Prerequisites |
|---|---|---|
| S00-01 | Monorepo/toolchain | Owner setup |
| S00-02 | PG/isolated test harness | 01 |
| S00-03 | CI/agent/evidence | 01,02 |
| S00-04 | Safe telemetry/policy harness | 02,03 |
| S00-05 | Durable jobs/scheduler | 02,03,04 |
| S00-06 | Gateway synthetic | 03,04; approved live budget |
| S00-07 | Discovery/source rights | 03,04,09; rights |
| S00-08 | Agent/forms | 04,05; live only after 06 |
| S00-09 | Browser isolation | 02,03 |
| S00-10 | PDF | 05,09; device evidence later |
| S00-11 | Auth | 02,03,04 |
| S00-12 | Mobile architecture/device | 01,03,11; O-01 |
| S00-13 | FCM/REST | 05,11,12 |
| S00-14 | Optional SSE | 13 |
| S00-15 | Security/deletion | 05,10,11 |
| S00-16 | Observability/integrated quality | 04,05,08,10,13,15 |
| S00-17 | Staging proxy/immutable builds | 03,09,15 |
| S00-18 | Mixed workload/cost | 07,08,10,13,16,17 |
| S00-19 | Backup/restore | 15,17 |
| S00-20 | Optional tooling | 16 |
| S00-21 | Owner feasibility review | Applicable accepted core evidence |
| REL-01 | Production rights/release | 21 and release evidence |

Dependency order is not numeric order. Start S00-01 only. Optional SSE/tooling nonblocking if deferred. Owner may approve only dependency-ready Sprint01 slices; release and real-data gates separate. Proposed implementation Codex, Antigravity reviewer initially; independent worktrees only when shared interfaces and prerequisites reviewed. No estimated delivery dates; review actual capacity after foundation.

# 3. Repository handoff and setup

Extract package into empty `azync/` folder; root AGENTS.md, README.md, SETUP.md and .github templates. `docs/sprints/sprint-00/BACKLOG.md`, DEPENDENCIES.md, EXIT_GATE.md, backlog.json/csv and tasks contain task specs. `docs/poc/GATES.md`, EVIDENCE.md, report/results templates define experiment records. `docs/engineering/CI_SPEC.md` defines workflow implementation; no active YAML or fake green checks. `tools/validate_handoff.py` checks documentation integrity only. Initialize private GitHub repo, review Git settings and permissions, initial docs commit/push by owner. Install native Flutter/Android, Git, Docker Compose, Node24 candidate, pnpm candidate, verify versions and doctor; pin through S00-01. No VPS/API keys needed now.

First prompt: Read AGENTS.md, README.md, SETUP.md, docs/architecture/BASELINE.md, docs/decisions/OPEN_DECISIONS.md and docs/sprints/sprint-00/tasks/S00-01.md. Inspect tool versions and working tree. Propose plan and test criteria, implement only minimal foundation and record actual evidence. No feature development, live providers, unapproved decisions, production credentials, self-merge or deployment. Stop after S00-01 for review.

# 4. Handoff readiness

AH-01–13 planning/specification and package prepared; owner setup and outstanding decisions still pending. Documentation validation: ZIP integrity, 22 task cards, acyclic dependencies, 92 gate records mapped to tasks, 22 LV rows, local links. No actual GitHub issues or workflows activated, no code generated for app, no PoC PASS, no production approval. User owns GitHub project and permission setup, provider budget, source rights and final approval. Repository package is the working copy after handoff; updates require reviewed ADR/PR and sync relevant Space decisions.
