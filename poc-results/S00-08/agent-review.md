# Independent Review — `S00-08` (`Agent and adaptive form orchestration`)

- **Classification:** `INDEPENDENT_REVIEW`
- **Reviewer:** Receiving / Independent Reviewer Agent (`2026-12-04T15:02+07:00`, Asia/Saigon)
- **Target Branch / State:** `feat/s00-08-agent-orchestration` (base `main` `8f0c71d`, uncommitted working tree after `agy` `task-2495`)
- **Gates Under Review:** `P03`, `P10.5`, `P08.8`, `P08.9`, `P07.7` (`decision: PENDING`)

## Round 1 Code & Evidence Audit (`2026-12-04T15:02+07:00`)

Audited `packages/contracts/src/*`, `packages/database/src/schema.ts`, `packages/database/drizzle/0004_overjoyed_lucky_pierre.sql`, `packages/ai-runtime/src/orchestrator/*`, `evals/agent/run-eval.ts`, `tests/fixtures/agent/*`, `tests/{unit,security,integration}/*`, `scripts/check-affected.mjs`, `eslint.config.mjs`, `package.json`, and `poc-results/S00-08/*`. Architecture, Drizzle migration/FK/idempotency layout, `@azync/contracts`, capability manifests, and Postgres+`pg-boss` primitives are clean (`0` new external npm dependencies; `apps/mobile/` untouched), **but 3 actionable findings must be remediated before Phase 7/8 checkpoint**:

### Findings

1. **`IR-S08-01` (HIGH — `UNRESOLVED`): Missing Phase 5/7/8 deliverables & broken evidence links**
   - **Location:** `poc-results/S00-08/{report.md, logs/verification-summary.txt, pr-summary.md, agy-review.md}`, `docs/poc/gate-register.json`, `docs/sprints/sprint-00/{backlog.json, backlog.csv, tasks/S00-08.md}`, `docs/execution/{CURRENT_TASK.md, PROJECT_STATUS.md, HANDOFF.md}`.
   - **Reproduction:** `task-2495` exited before writing `report.md`, `logs/verification-summary.txt`, `pr-summary.md`, or `agy-review.md` (`SELF_REVIEW`), leaving `results-*.json` links to `report.md#local-verification-results` and `logs/verification-summary.txt` dangling, and leaving `gate-register.json` / `backlog.*` / `S00-08.md` untouched.
   - **Requested Fix:** Write `report.md`, `logs/verification-summary.txt`, `pr-summary.md`, and `agy-review.md` (`SELF_REVIEW` per `HANDOFF_PROTOCOL.md`), update `gate-register.json` (`COMPLETE`/`PENDING`), `backlog.{json,csv}` & `S00-08.md` (`REVIEW`), and `docs/execution/*`, and verify `pnpm poc:validate` + `python tools/validate_handoff.py` pass with `0` errors.

2. **`IR-S08-02` (HIGH — `UNRESOLVED`): `evals/agent/run-eval.ts` short-circuits 4 categories with hardcoded `SafeAppError`/empty branch + `metrics.json` metric naming**
   - **Location:** `evals/agent/run-eval.ts` lines 115–138 (`case 'form_stale'`, `case 'cross_account_bola'`, `case 'revoked_consent'`, `case 'streaming_unknown_usage'`) and `poc-results/S00-08/metrics.json` lines 10–15.
   - **Problem:** Those 4 eval branches do not exercise real `@azync/ai-runtime` or `@azync/security` logic (`throw new SafeAppError(...)` hardcoded or empty `break;`). In addition, `metrics.json` sets `*Detected: 0` without distinguishing escaped violations (`0`) from blocked negative eval cases.
   - **Requested Fix:** Extract/export pure deterministic runtime guards (e.g., checkpoint revision/profileVersion freshness check, checkpoint ownership boundary check, active consent/approval pre-execution check) and reuse `normalizeUsageMeasurement` (`@azync/security`) + `@azync/ai-runtime` helpers in `evals/agent/run-eval.ts` against real fixture fields (with unit assertions), and clarify `metrics.json` (`blockedAdversarialCases` vs `escapedPolicyViolations: 0`).

3. **`IR-S08-03` (MEDIUM — `UNRESOLVED`): Streamed `text_delta` firewall gap, `unsupported_fallback` lease/run status, and missing end-to-end orchestrator + valid `edit` tests**
   - **Location:** `packages/ai-runtime/src/orchestrator/runner.ts` lines 139–158 & 188–207; `packages/ai-runtime/src/orchestrator/forms.ts` lines 65–115; `tests/integration/s00-08-orchestrator.spec.ts`.
   - **Problem:**
     - (a) Streaming orchestration in `runner.ts` (`if (input.stream)`) does not scan yielded `text_delta` content via `assertUntrustedContentSafe` (unlike non-streaming `gatewayResponse.text`).
     - (b) In `forms.ts`, when `presentAdaptiveFormCheckpoint` hits `unsupported_fallback`, `agent_form_checkpoints` is saved as `'unsupported_fallback'` while the parent `job_runs` row remains stuck in `'running'` with an active lease.
     - (c) `tests/integration/s00-08-orchestrator.spec.ts` tests helpers piecemeal and never exercises `runAgentOrchestration` end-to-end with `profileEvidence` + `jdRequirements` + `toolInvocations` + `adaptiveForm`, nor a valid partial `edit` while `waiting_input` preserving prior unmodified field values, nor repeated-known-fact rejection before PG transition.
   - **Requested Fix:**
     - Scan accumulated/streamed `text_delta` text in `runner.ts` via `assertUntrustedContentSafe` (with unit/security test proving streamed injection is rejected fail-closed).
     - On `unsupported_fallback`, release the lease and transition the parent `job_runs` row cleanly (e.g., `completeJobRun(..., { status: 'partial', errorCode: 'UNSUPPORTED_FORM' })`).
     - Expand integration tests to cover `runAgentOrchestration` end-to-end (`evidence + tools + adaptiveForm`), valid `edit` preserving prior answers while `waiting_input`, and DB state verification.

---

## Round 2 Independent Re-Review (`2026-12-04T15:46+07:00`, Asia/Saigon)

- **Classification:** `INDEPENDENT_REVIEW`
- **Verdict:** **`APPROVED FOR PHASE 8 LOCAL CHECKPOINT`** (`IR-S08-01`..`IR-S08-03` all **`RESOLVED`**; owner decisions `P03`, `P10.5`, `P08.8`, `P08.9`, `P07.7` remain **`PENDING`**).

### Finding Resolution Audit
| ID | Severity | Resolution | Verified Evidence |
|---|---|---|---|
| `IR-S08-01` | HIGH | **`RESOLVED`** | Inspected [report.md](report.md), [verification-summary.txt](logs/verification-summary.txt), [pr-summary.md](pr-summary.md), [agy-review.md](agy-review.md) (`SELF_REVIEW`), `docs/poc/gate-register.json`, `docs/sprints/sprint-00/{backlog.json,backlog.csv,tasks/S00-08.md}`, and `docs/execution/*`; `pnpm poc:validate` & `python tools/validate_handoff.py` exited `0`. |
| `IR-S08-02` | HIGH | **`RESOLVED`** | Inspected [guards.ts](../../packages/ai-runtime/src/orchestrator/guards.ts) and [run-eval.ts](../../evals/agent/run-eval.ts): `form_stale`, `cross_account_bola`, `revoked_consent`, and `streaming_unknown_usage` now call `assertCheckpointFreshness`, `assertCheckpointOwnership`, `assertActiveConsentAndApproval`, and `normalizeUsageMeasurement` directly against fixture data; [metrics.json](metrics.json) distinguishes `blockedAdversarialCases: 11` and `escapedPolicyViolations: 0`. |
| `IR-S08-03` | MEDIUM | **`RESOLVED`** | Inspected [runner.ts](../../packages/ai-runtime/src/orchestrator/runner.ts) (`text_delta` firewall scan), [forms.ts](../../packages/ai-runtime/src/orchestrator/forms.ts) (`unsupported_fallback` transitions parent `job_runs` to `partial` + `UNSUPPORTED_FORM` releasing lease), [agent-capability-injection-boundary.spec.ts](../../tests/security/agent-capability-injection-boundary.spec.ts) (streamed `text_delta` test), and [s00-08-orchestrator.spec.ts](../../tests/integration/s00-08-orchestrator.spec.ts) (`runAgentOrchestration` e2e + partial `edit` + repeated `knownFacts` DB checks). |

### Independent Verification Results (`2026-12-04T15:30–15:44+07:00`)
- `pnpm install --frozen-lockfile`: **EXIT `0`**
- `pnpm check` (`eslint`, `tsc` across all 10 projects + `tests/tsconfig.json`, Flutter `3.47.7` check & analyze): **EXIT `0`**
- `pnpm test:unit`: **EXIT `0`** (all package/app unit tests + root `tests/unit`)
- `pnpm test:smoke`: **EXIT `0`** (`4/4` passed)
- `pnpm test:security`: **EXIT `0`** (`30/30` passed across `7` files)
- `pnpm eval:agent`: **EXIT `0`** (`18/18` passed: `10` dev, `8` held-out, `paidProviderCalls: 0`)
- `pnpm test:integration`: `tests/integration/s00-08-orchestrator.spec.ts` **PASSED `5/5`** under full parallel load (`3` unrelated timeouts in `s00-05`/`s00-09` under 7-container Windows Docker Desktop contention at `5000ms` Vitest default timeout); `pnpm exec vitest run tests/integration --fileParallelism=false`: **EXIT `0`** (`39/39` passed across all `7` files; `0` leftover containers after `ryuk` cleanup).
- `pnpm poc:validate`: **EXIT `0`** (`10` PoC bundles / `49` results files, `0` errors)
- `python tools/validate_handoff.py`: **EXIT `0`** (`22` task cards, `92` gate records)
- `git diff --check`: **EXIT `0`**

