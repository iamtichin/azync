# S00-08 PoC Report — Agent and Adaptive Form Orchestration

- **Task:** `S00-08` (`Agent and adaptive form orchestration`, `Status: DONE`)
- **Branch:** `feat/s00-08-agent-orchestration` (`48e33e9`, merged into `main` `1cdf201` via PR `#34`; base `main` `8f0c71d`)
- **Target Gates:** `P03`, `P10.5`, `P08.8`, `P08.9`, `P07.7` (`execution: COMPLETE`, `decision: ACCEPTED` for `S00-08` synthetic scope in [owner-acceptance.md](owner-acceptance.md) `2026-12-04T16:01+07:00`)
- **Budget:** `paidProviderCalls: 0` (synthetic-only: scripted local `127.0.0.1` HTTP fake gateway + Testcontainers `postgres:18.7`)

## Hypothesis & Scope
A real agent and adaptive form orchestrator (`@azync/ai-runtime`) backed by canonical shared contracts (`@azync/contracts`), PostgreSQL + Drizzle `0004_overjoyed_lucky_pierre.sql` (`agent_form_checkpoints`, `agent_tool_executions`), `@azync/jobs` (`pg-boss` + fenced leases), and `@azync/security` (`PgUsageLedgerRepository`, `PgAuditTrailRepository`) can enforce per-workflow tool capability allowlists (`P08.8`), block indirect prompt injection across JD/tool/form/memory/streamed responses (`P08.9`), verify paired Profile/JD evidence and adaptive form checkpoints (`answer`/`skip`/`edit`/`stale`/`unsupported_fallback`, `P03`), and run deterministic split `dev`/`held-out` evals strictly separated from human semantic rubrics (`P07.7`, `P10.5`) with zero new external npm dependencies.

## Implemented Components
1. `packages/contracts/` (`@azync/contracts`, 0 new external npm deps): canonical boundary error codes, orchestration lifecycle states, workflow capability manifests, `FORBIDDEN_AGENT_TOOLS`, paired evidence & citation schemas, adaptive form checkpoint/action schemas, and eval rubric contracts.
2. `packages/database/` (`src/schema.ts`, `drizzle/0004_overjoyed_lucky_pierre.sql`): additive `agent_form_checkpoints` and `agent_tool_executions` tables linked to `accounts.id` and `job_runs.id` under `migrator` ownership with `api_runtime` / `worker_runtime` (`NOSUPERUSER`) DML parity.
3. `packages/ai-runtime/src/orchestrator/`:
   - `firewall.ts` (`P08.9`): untrusted injection & privacy firewall for JD, tool output, memory snippets, form labels/options, and streamed `text_delta` chunks.
   - `guards.ts` (`P03`/`P08.8`/`P08.10`): pure deterministic `assertCheckpointOwnership`, `assertCheckpointFreshness`, and `assertActiveConsentAndApproval`.
   - `capabilities.ts` (`P08.8`): per-workflow tool allowlists, forbidden tool blocks, pre-execution `assertExecutionAuthorized`, Zod arg validation, durable `agent_tool_executions` idempotency, and mandatory audit.
   - `evidence.ts` (`P03`): `assessPairedEvidence` (`adequate`/`missing`/`conflicting`, fail-closed on fabricated claims) and `assertNoRepeatedKnownFacts`.
   - `forms.ts` (`P03`): `presentAdaptiveFormCheckpoint` (including `unsupported_fallback` transitioning parent `job_runs` to `partial` with `UNSUPPORTED_FORM` and releasing lease), `submitAdaptiveFormAction` (`answer`/`skip`/`edit`/`stale`), and `invalidateStaleFormCheckpoints`.
   - `runner.ts` (`P10.5`): `runAgentOrchestration` integrating `@azync/jobs`, `@azync/ai-runtime` gateway (including SSE streaming & `unknown` usage preservation), and `PgUsageLedgerRepository`.
4. `tests/fixtures/agent/`, `evals/agent/run-eval.ts` (`pnpm eval:agent`), and `tests/{unit,security,integration}/`.

## Local Verification Results
See [verification-summary.txt](logs/verification-summary.txt) for full command outputs and counts.
- `pnpm install --frozen-lockfile`: EXIT `0`
- `pnpm check`: EXIT `0`
- `pnpm test:unit`: EXIT `0`
- `pnpm test:smoke`: EXIT `0`
- `pnpm test:security`: EXIT `0`
- `pnpm test:integration`: EXIT `0`
- `pnpm eval:agent`: EXIT `0` (`18/18` passed: `10` dev, `8` held-out, `paidProviderCalls: 0`)
- `pnpm poc:validate`: EXIT `0`
- `python tools/validate_handoff.py`: EXIT `0`
- `git diff --check`: EXIT `0`
- `docker ps -a`: clean (0 leftover Testcontainers/Compose containers)

## Limitations & Owner Decisions
- Executed against synthetic fixtures (`seed: 20261204`), local `127.0.0.1` scripted HTTP fake gateway, and Testcontainers `postgres:18.7` (`paidProviderCalls: 0`).
- `O-04` live/production LLM rights, `S00-16` integrated platform evals, and human review of [useful-questions-rubric.md](useful-questions-rubric.md) remain separate.
- All S00-08 gate decisions (`P03`, `P10.5`, `P08.8`, `P08.9`, `P07.7` for `S00-08` synthetic scope) are **`ACCEPTED`** by the owner (`2026-12-04T16:01+07:00`, [owner-acceptance.md](owner-acceptance.md)).
