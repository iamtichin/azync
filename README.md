# Azync — Engineering Handoff AH v0.1

Date: 2026-11-29 | Input: Technology v0.13 / DC v0.1 / Lean MVP v2.0.

**Engineering handoff with accepted Wave 00.1–00.2 & S00-05 foundations (S00-01–S00-05, S00-09).** The branch includes minimal Nest API/worker and Android Flutter harnesses, PostgreSQL `18.7` Docker Compose, scoped DB roles (`migrator`/`api_runtime`/`worker_runtime`), Drizzle Kit migrations, Testcontainers harness, synthetic two-account fixtures, fail-closed env guards, SHA-pinned least-privilege GitHub Actions PR workflows (`ci`, `integration`, `mobile`, `security`), ESLint, affected-dependency checks, safe telemetry/policy packages (`@azync/security`, `@azync/observability`), isolated browser/renderer sandbox (`@azync/browser-sandbox`, seccomp, internal Compose networks), durable `pg-boss` jobs & scheduler (`@azync/jobs`), and the PoC evidence validator; there are no product features, live credentials, provider calls, VPS, or active deployments. S00-01 (`2026-12-01`, [decision](poc-results/S00-01/owner-acceptance.md)), S00-02 (`2026-12-02`, [decision](poc-results/S00-02/owner-acceptance.md)), S00-03 (`2026-12-02`, [decision](poc-results/S00-03/owner-acceptance.md)), S00-04 (`2026-12-03`, [decision](poc-results/S00-04/owner-acceptance.md)), S00-09 (`2026-12-03`, [decision](poc-results/S00-09/owner-acceptance.md)), and S00-05 (`2026-12-03`, [decision](poc-results/S00-05/owner-acceptance.md)) are `DONE` with accepted gates for their tested scopes; Step 07 is unresolved. Proposed interfaces, tasks and durations are not approved production decisions.

## Start here
1. Read [AGENTS.md](AGENTS.md), [SETUP.md](SETUP.md), [baseline](docs/architecture/BASELINE.md) and [open decisions](docs/decisions/OPEN_DECISIONS.md).
   Windows developers using BlueStacks 5 should follow the [BlueStacks 5 device setup](SETUP.md#selected-windows-android-device-bluestacks-5) before running Android integration tests.
2. Read the platform-independent intake/review workflow in [AGENT_WORKFLOW.md](docs/engineering/AGENT_WORKFLOW.md), [HANDOFF_PROTOCOL.md](docs/engineering/HANDOFF_PROTOCOL.md), and live state under `docs/execution/`. The receiving agent delegates implementation to Antigravity CLI (`agy`, Gemini 4 Hydrogen Medium), may exit while it works, then independently reviews its task review file, diff, and tests. Each task tracks the nine-phase checklist in `CURRENT_TASK.md`.
3. Owner initializes a private GitHub repository and chooses agent permission boundaries (`O-12` Private GitHub Free fallback accepted; zero production secrets).
4. Wave 00.1–00.2 tasks ([S00-01](docs/sprints/sprint-00/tasks/S00-01.md)–[S00-04](docs/sprints/sprint-00/tasks/S00-04.md), [S00-09](docs/sprints/sprint-00/tasks/S00-09.md)) and [S00-05](docs/sprints/sprint-00/tasks/S00-05.md) are `DONE`. Unblocked Wave 00.3 tasks are [S00-06](docs/sprints/sprint-00/tasks/S00-06.md), [S00-07](docs/sprints/sprint-00/tasks/S00-07.md), [S00-08](docs/sprints/sprint-00/tasks/S00-08.md), [S00-10](docs/sprints/sprint-00/tasks/S00-10.md), and [S00-11](docs/sprints/sprint-00/tasks/S00-11.md) (`NOT_STARTED`). Read [backlog](docs/sprints/sprint-00/BACKLOG.md) and [dependencies](docs/sprints/sprint-00/DEPENDENCIES.md).
5. Read only the task's required domain files and original Space sources; [SOURCE_MAP](docs/SOURCE_MAP.md) explains precedence. Local files are curated handoff specifications, not byte-for-byte exports of the Space. If exact requirements are absent, ask owner for the relevant source excerpt or open a decision issue. No invented defaults.
6. Review `poc-results/<task-id>/agy-review.md`, the separate agent review, PR, and actual evidence before accepting tasks. Findings return to `agy` for remediation and re-review. Sprint 01 starts only for slices whose dependencies pass or have an approved fallback. Production/release gates remain separate.

## Contents
- Product and design: `docs/product/`, `docs/design/`.
- Engineering baseline, contracts and ADRs: `docs/architecture/`, `docs/contracts/`, `docs/decisions/`.
- Security, testing, operations: `docs/security/`, `docs/testing/`, `docs/operations/`.
- Experiment specs and evidence: `docs/poc/`.
- Sprint 00 task cards, machine-readable backlog, feature sequence: `docs/sprints/`.
- GitHub issue/PR templates and workflow specifications; **no active deployment workflow**. S00-03 creates executable CI after tools and exact action SHAs are validated.
- Live readiness summary: [HANDOFF_STATUS.md](HANDOFF_STATUS.md).
- **Local ignored archive (`Azync_Final_Handoff/`, optional, dated 2026-11-30):** If present in the workspace root, treat it strictly as a read-only historical transfer snapshot predating `S00-01` acceptance and `O-02` approval. Never overwrite live files from it or treat its old `REVIEW`/`PENDING`/`NOT_RUN` status, fixed platform assignments, macOS target, provider screenshots, or reference images/wireframes as current requirements or production assets; see [SOURCE_MAP](docs/SOURCE_MAP.md) for folder limits.

Use English for code/identifiers/contracts; Vietnamese user-facing strings. Report in Vietnamese or English. Do not expose private sources in a public repo.
