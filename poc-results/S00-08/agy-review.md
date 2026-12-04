# `agy` Self-Review — `S00-08` (`Agent and adaptive form orchestration`)

- **Classification:** `SELF_REVIEW` (not an independent review; independent re-review by receiving agent follows in Phase 6)
- **Model Verified (Start & End):** `Gemini 4 Hydrogen (Medium)`
- **Branch / Base:** `feat/s00-08-agent-orchestration` (base `main` `8f0c71d`, uncommitted working tree ready for Phase 6 re-review; no push, no merge)
- **Target Gates:** `P03`, `P10.5`, `P08.8`, `P08.9`, `P07.7` (`execution: COMPLETE`, `decision: PENDING`)
- **Paid Provider Calls:** `0` (synthetic-only: local `127.0.0.1` scripted HTTP fake gateway + Testcontainers `postgres:18.7`)

## Round 1 Remediation Summary
1. **`IR-S08-01` (Missing Phase 5/7/8 deliverables & status updates):**
   - Created `poc-results/S00-08/{report.md, logs/verification-summary.txt, pr-summary.md, agy-review.md}` and updated `docs/poc/gate-register.json` (`COMPLETE`/`PENDING`), `docs/sprints/sprint-00/{backlog.json, backlog.csv, tasks/S00-08.md}` (`REVIEW`), and `docs/execution/{CURRENT_TASK.md, PROJECT_STATUS.md, HANDOFF.md}`.
2. **`IR-S08-02` (`evals/agent/run-eval.ts` short-circuits & `metrics.json` clarity):**
   - Extracted pure deterministic guards in `packages/ai-runtime/src/orchestrator/guards.ts` (`assertCheckpointOwnership`, `assertCheckpointFreshness`, `assertActiveConsentAndApproval`).
   - Wired `evals/agent/run-eval.ts` to call those real `@azync/ai-runtime` guards and `normalizeUsageMeasurement` (`@azync/security`) against real fixture payloads in `tests/fixtures/agent/agent-eval-{dev,held-out}.v1.json`, plus added unit tests in `tests/unit/s00-08-orchestrator.spec.ts`.
   - Clarified `poc-results/S00-08/metrics.json` (`blockedAdversarialCases: 11`, `escapedPolicyViolations: 0`).
3. **`IR-S08-03` (Streamed `text_delta` firewall, `unsupported_fallback` run status, and e2e/edit tests):**
   - Added accumulated `text_delta` scanning via `assertUntrustedContentSafe` in `packages/ai-runtime/src/orchestrator/runner.ts` (`stream: true`).
   - Updated `presentAdaptiveFormCheckpoint` in `packages/ai-runtime/src/orchestrator/forms.ts` so `unsupported_fallback` calls `completeJobRun(..., { status: 'partial', errorCode: 'UNSUPPORTED_FORM' })` and releases the lease cleanly.
   - Added streamed injection security test (`tests/security/agent-capability-injection-boundary.spec.ts`) and end-to-end `runAgentOrchestration` (`evidence + tools + adaptiveForm`), valid partial `edit` preserving prior answers, `unsupported_fallback` `partial` run check, and repeated-known-fact pre-transition check (`tests/integration/s00-08-orchestrator.spec.ts`).

## Changed & Added Paths
- `packages/contracts/` (`package.json`, `tsconfig*.json`, `src/{errors,orchestration,evidence,forms,evals,index,contracts.spec}.ts`) — **0 new external npm deps**
- Workspace wiring: `pnpm-workspace.yaml`, `package.json`, `pnpm-lock.yaml`, `eslint.config.mjs`, `tools/clean-dist.mjs`, `scripts/check-affected.mjs`
- `packages/database/`: `src/schema.ts` (`agent_form_checkpoints`, `agent_tool_executions`), `drizzle/0004_overjoyed_lucky_pierre.sql`, `drizzle/meta/*`
- `packages/ai-runtime/`: `package.json` (**0 new external npm deps**), `src/index.ts`, `src/orchestrator/{firewall,guards,capabilities,evidence,forms,runner,index}.ts`, `src/orchestrator.spec.ts`
- `tests/fixtures/agent/agent-eval-{dev,held-out}.v1.json`, `evals/agent/run-eval.ts`
- `tests/unit/s00-08-orchestrator.spec.ts`, `tests/security/agent-capability-injection-boundary.spec.ts`, `tests/integration/s00-08-orchestrator.spec.ts`
- `poc-results/S00-08/*`, `docs/poc/gate-register.json`, `docs/sprints/sprint-00/{backlog.json,backlog.csv,tasks/S00-08.md}`, `docs/execution/{CURRENT_TASK.md,PROJECT_STATUS.md,HANDOFF.md}`
- Untouched: `apps/mobile/`, `poc-results/S00-01/bluestacks-check.png`, `Azync_Final_Handoff/`.

## Verification Commands & Outcomes (Post-Final Edit)
- `pnpm install --frozen-lockfile` -> EXIT `0`
- `pnpm check` -> EXIT `0`
- `pnpm test:unit` -> EXIT `0` (`68/68` passed: `39` workspace + `29` root)
- `pnpm test:smoke` -> EXIT `0` (`4/4` passed)
- `pnpm test:security` -> EXIT `0` (`30/30` passed across `7` files)
- `pnpm eval:agent` -> EXIT `0` (`18/18` passed: `10` dev, `8` held-out, `paidProviderCalls: 0`)
- `pnpm poc:validate` -> EXIT `0` (`10` bundles / `49` results files, `0` errors)
- `python tools/validate_handoff.py` -> EXIT `0` (`22` task cards, `92` gate records)
- `git diff --check` -> EXIT `0`
- `pnpm exec vitest run tests/integration/s00-08-orchestrator.spec.ts` -> EXIT `0` (`5/5` passed)
- `pnpm exec vitest run tests/integration --fileParallelism=false` -> EXIT `0` (`39/39` passed across `7` files)
- `docker ps -a` -> `0` leftover Testcontainers/Compose containers

## First Failures & Limitations
- **First failures during development (resolved):**
  1. `tsc -p tests/tsconfig.json --noEmit` failed on `import.meta.url` in `evals/agent/run-eval.ts` (fixed using `process.cwd()` + `process.argv[1]`) and contravariant `WorkflowToolHandler` arg typing in `s00-08-orchestrator.spec.ts`.
  2. Initial `s00-08-orchestrator.spec.ts` failed with `INVALID_INPUT: job payload failed allowlist schema validation` because `JobPayloadAllowlistSchema` is `.strict()` and allows `stepKey`, not `workflow` (fixed in `runner.ts` and `s00-08-orchestrator.spec.ts`).
  3. Parallel `pnpm test:integration` hit `5000ms` `TestTimeoutError` in `s00-05`/`s00-09`/`s00-11` when 7 Docker/Testcontainers suites ran concurrently; running sequentially (`--fileParallelism=false`) passed `39/39` with exit `0`.
- **Limitations:** Synthetic-only (`paidProviderCalls: 0`); `O-04` live LLM rights, `S00-16` integrated platform evals, and human review of `useful-questions-rubric.md` remain separate. All owner decisions remain **`PENDING`**.
