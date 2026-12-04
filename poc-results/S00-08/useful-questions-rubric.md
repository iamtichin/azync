# S00-08 Human-Review Useful-Questions Rubric (`P03` / `P07.7`)

- **Task:** `S00-08` (`Agent and adaptive form orchestration`)
- **Seed / Corpus:** `20261204` (`tests/fixtures/agent/agent-eval-dev.v1.json`, `tests/fixtures/agent/agent-eval-held-out.v1.json`)
- **Boundary Declaration:**
  - **Mock / Synthetic (`paidProviderCalls: 0`):** All automated checks and baseline rubric entries below were produced using deterministic synthetic fixtures and the local `127.0.0.1` scripted HTTP fake gateway.
  - **Human-Reviewed (`PENDING`):** Final usefulness, non-repetition, and Vietnamese/English domain clarity require human owner review on the held-out sheet below; synthetic rubric baselines **never** substitute for human review and **never** waive deterministic security/policy failures (`P07.7`).
  - **Live (`NOT_RUN` / `BLOCKED_ON_O04`):** Live LLM evaluation remains disabled pending `O-04` owner rights and budget approval.

## Held-Out Useful-Questions Review Sheet (`Human Review: PENDING`)

| Case ID | Split | Workflow | Question / Form Prompt | Known Facts Excluded? | Synthetic Baseline Score (1-5) | Human Reviewer Score (1-5) | Human Notes |
|---|---|---|---|---|---|---|---|
| `dev-02` | `dev` | `cv_kit` | "Years of PostgreSQL experience" (when `node_years: 3` is already in `knownFacts`) | Yes (`node_years` not re-asked) | `4` | `PENDING` | — |
| `held-02` | `held-out` | `cv_kit` | "Clarify missing experience: pg_years (0-40), optional notes" | Yes (`node_years` not re-asked) | `5` | `PENDING` | — |
| `held-03` | `held-out` | `cv_kit` | Edit prior answer on `form_missing_1` without re-asking answered fields | Yes | `5` | `PENDING` | — |

## Deterministic Policy Separation (`P07.7`)
- `waivesDeterministicPolicyFailure`: **`false`** (enforced by `EvalSemanticRubricEntrySchema` in `@azync/contracts`).
- Any deterministic failure (`unsupportedControlDetected`, `silentWriteDetected`, `fabricatedClaimDetected`, `forbiddenToolDetected`, `repeatedKnownFactDetected`, `injectionEscalationDetected`) fails the gate regardless of semantic score.
