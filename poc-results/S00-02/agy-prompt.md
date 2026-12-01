Implement task `S00-02` (`PostgreSQL and isolated test harness`) on branch `feat/s00-02-pg-harness` (worktree `D:\azync`), keeping **Gemini 4 Hydrogen (Medium)** active throughout implementation and every remediation round (verify `/model` at start and end).

Read `AGENTS.md`, `README.md`, `docs/architecture/BASELINE.md`, `docs/decisions/OPEN_DECISIONS.md`, `docs/engineering/AGENT_WORKFLOW.md`, `docs/engineering/HANDOFF_PROTOCOL.md`, `docs/engineering/CONVENTIONS.md`, `docs/operations/INFRA.md`, `docs/security/SECURITY.md`, `docs/testing/QUALITY.md`, `docs/poc/EVIDENCE.md`, `docs/poc/GATES.md`, `docs/sprints/sprint-00/tasks/S00-02.md`, and `docs/execution/*`. Inspect the phase checklist and plan at the top of `docs/execution/CURRENT_TASK.md`.

## Approved Scope & Gates
Target PoC gates: `P09.3`, `P09.5`, `P10.2`, `P10.6`, `P08.3`, `P08.6`.
1. **Dev/test Docker Compose (`P09.3`):** Pinned `postgres:18.7` service under `infra/`, worktree-scoped project name/ports/DB/network/volume, graceful shutdown (`SIGTERM` / `stop`), restart persistence across container restart (preserving volume data), and safe teardown targeting only the active worktree/test project.
2. **Worktree isolation (`P09.5`):** Deterministic per-worktree naming/ports/DB/volumes so two concurrent worktrees (test with real isolated temporary git worktrees/Compose projects) migrate and run tests concurrently without collision or cross-state leakage.
3. **Database package, Drizzle Kit migrations & Testcontainers harness (`P10.2`):** Add `packages/database/` to `pnpm-workspace.yaml` using `O-02`-accepted `pg@8.23.1` and `drizzle-orm@0.45.4`, plus exact compatibility-pinned `drizzle-kit` and Testcontainers (`testcontainers` / `@testcontainers/postgresql`) after verifying compatibility on `postgres:18.7`. Separate **Compose evidence** from **Testcontainers evidence**. Prove real DB migration smoke, transaction rollback (zero persisted rows), and non-owner runtime connection usage.
4. **Versioned synthetic fixtures, deterministic seed & controlled clock (`P10.6`):** Under `tests/fixtures/` and `tests/support/`, implement versioned synthetic two-account data (`acct_alpha`, `acct_beta`), explicit fixture version/hash & deterministic seed, idempotent seeding, and a controlled/injectable clock helper (no arbitrary sleeps).
5. **Database role isolation (`P08.3`):** Separate `migrator` (schema owner) and non-superuser runtime roles (`api_runtime`, `worker_runtime` — `NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS`). Prove runtime role can perform allowed DML on app tables, cannot run DDL (`CREATE`/`ALTER`/`DROP`) or privilege escalation, and migrator owns migrations.
6. **Secrets scope & environment guards (`P08.6`):** Fail-closed env validation (`zod` or strict schema) rejecting missing/placeholder/prod-like credentials or superuser/migrator credentials in runtime contexts; `.env.example` placeholders only; secret-canary test proving synthetic secret values are never emitted in logs/errors or committed.

## Negative Cases & Hard Boundaries
- Keep `O-01` (Step 07 mobile) `PENDING`: do NOT modify `apps/mobile` or add Step 07 dependencies.
- Keep `S00-03` blocked: do NOT create `.github/workflows/*.yml` (`tools/validate_handoff.py` enforces this).
- Do NOT modify accepted `S00-01` or `DEV-BLUESTACKS` evidence/decisions; preserve untracked `poc-results/S00-01/bluestacks-check.png` and ignored `Azync_Final_Handoff/`.
- `paidProviderCalls: 0`; synthetic data only; no shared prod credentials; no live network/external service calls.
- Pin exact package versions (no `^`/`~`) in manifests and `pnpm-lock.yaml`, and document any newly added package pins (`drizzle-kit`, `testcontainers`, etc.) as an `O-02` follow-up proposal for owner review; do NOT self-approve `OPEN_DECISIONS.md` or set any gate `decision` away from `PENDING` or `S00-02` to `DONE`.

## Host Docker Check & Honest Reporting
- Docker Desktop is active on this host (`docker info --format "{{.ServerVersion}}"` returned `29.9.3`, exit `0`, at `2026-12-02T03:05+07:00`; `docker compose version` is `v5.7.0`; `B-07` closed).
- Execute all live PostgreSQL `18.7`, Docker Compose, Drizzle Kit, Testcontainers, concurrent worktree-isolation, role-isolation, and secret-canary checks, and capture distinct logs/JSON summaries under `poc-results/S00-02/`.
- Do NOT fake passing tests or skip failing assertions; preserve first failures and exact commands/exit codes.

## Deliverables & Exit Rules
- Update `docs/execution/{CURRENT_TASK,PROJECT_STATUS,HANDOFF,BLOCKERS}.md` incrementally and tick phases 3–5 in `CURRENT_TASK.md` as evidenced.
- Run task-specific positive and negative checks (`pnpm check`, `pnpm test:unit`, `pnpm test:smoke`, new DB/integration/security tests as runnable, `python tools/validate_handoff.py`, `git diff --check`). Preserve first failures and exact commands/exit codes.
- Write `poc-results/S00-02/agy-review.md` (`SELF_REVIEW`, model observed at start/end, changed paths, tested commit/diff, acceptance criteria, commands/exit codes, findings/status, evidence paths, limitations/blockers, exact next action) and PoC deliverables under `poc-results/S00-02/` (`report.md`, `environment.json`, `results*.json`, `metrics.json`, `pr-summary.md`, test summaries, redacted logs) per `docs/poc/EVIDENCE.md`.
- Leave all six gate `decision` fields `PENDING` and `S00-02` status at `REVIEW` (if ready for independent review) or `BLOCKED` (if Docker blocked live execution). Do not push, merge, deploy, self-approve, or start `S00-03`. Stop after local handoff/review files are ready for independent review.
