# Platform-Independent Task Intake and Review Workflow

## 1. Operating Model
- **Two authorized execution modes (separated implementer vs. independent reviewer):**
  - **CLI mode (`agy`):** Any coding-agent platform can receive and review a task. Implementation and remediation go to Antigravity CLI (`agy`) with `gemini-4-hydrogen-medium`; do not run competing implementers in the same task/worktree.
  - **Parallel `/swarm` mode:** When the owner explicitly starts a message with `/swarm`, the active session becomes **Swarm Coordinator** and executes [SWARM_PLAYBOOK.md](SWARM_PLAYBOOK.md) (delegating edits/builds/tests to workers, using cold-context `Gemini 4 Carbon (High)` `verifier` for `INDEPENDENT_REVIEW`, strictly avoiding Claude models, and merging `share`/`branch` workspaces before `kill`).
- **Asynchronous handoff:** The receiving agent records task scope and the exact next action, launches or hands off to `agy` (or orchestrates workers in `/swarm`), and may stop its own process. A later receiving agent reconstructs progress from Git and repository files, not from a live session or transcript.
- **Repository as single source of truth:** All durable task state, decisions, evidence, blockers, and handoffs live in Git-tracked files (`docs/execution/`, `docs/poc/`, `poc-results/`, `docs/sprints/`). An incoming agent must recover state solely from the repository and never assume access to any prior agent's conversation history.
- **Preservation of prior work:** When resuming an interrupted task or remediation, verify and build upon existing commits and uncommitted evidence; never discard, reset, or clean prior evidence without explicit owner approval.
- **Human authority:** Only the human owner approves `OPEN_DECISIONS.md` gates, accepts PoC gates in `docs/poc/gate-register.json`, authorizes pushes/deployments, and merges to `main`.
- **Mandatory Ponytail discipline (`full` default):** All agents (receiving, `agy`, reviewer) apply Ponytail (`full` unless owner specifies `lite`/`ultra`/`off`):
  - **Before writing:** read the task and touched code, list every caller, test, fixture, config, and export impacted, and identify breakage/exposure risks.
  - **Smallest complete change:** reuse existing repo helpers/packages, platform/stdlib features, or already-pinned dependencies before adding code or packages; reject unasked features, speculative abstractions, duplicate logic, or wrapper layers; record intentional bounded trade-offs with `shortcut: <limit>, <when to upgrade>`; never cut trust-boundary validation, error handling against data loss, security, accessibility, or required checks.
  - **Concluding summaries:** state any skipped/unchecked items and material risks concisely so a busy human gets the decision in one read.

---

## 2. Standardized 9-Phase Lifecycle

Every task executes through the following sequential lifecycle. Phases may loop back (for example, `Self-review` or `Independent review` -> `Remediation` -> `Testing` -> `Evidence validation`), and every milestone updates `docs/execution/`.

**Role boundary:** The receiving agent owns phases 1–2 and the independent review in phase 6. `agy` owns phases 3–5, remediation edits, and the first evidence/checkpoint pass in phases 7–8. The receiving agent validates the result and may be a different platform/session when it returns. Phase 9 belongs to the owner. Copy the checklist in section 5 into `CURRENT_TASK.md` at task start; mark a box only after its evidence exists.

### Phase 1 — Context Recovery
- **Actions:** Read `AGENTS.md`, `README.md`, `docs/architecture/BASELINE.md`, `docs/decisions/OPEN_DECISIONS.md`, `docs/engineering/AGENT_WORKFLOW.md`, `docs/engineering/HANDOFF_PROTOCOL.md`, and all files in `docs/execution/`. Inspect `git status`, `git log`, `git diff`, the assigned task card in `docs/sprints/sprint-00/tasks/`, and any existing artifacts under `poc-results/<task-id>/`.
- **Rules:** Verify prerequisite tasks are owner-accepted in `docs/sprints/sprint-00/backlog.json` and `docs/poc/gate-register.json`. Do not discard uncommitted files. Record recovered state before making edits.
- **Exit criterion:** Active task, phase, branch, commit SHA, dirty files, and unresolved items are verified against disk and recorded in `docs/execution/CURRENT_TASK.md`.

### Phase 2 — Planning
- **Actions:** Confirm narrow task scope, target files, positive/negative test cases, required PoC gates, synthetic fixtures, and budget limits. Identify any unresolved `O-XX` owner decisions or conflicting specs.
- **Rules:** If a prerequisite is unaccepted or a material architectural/dependency/budget decision is unresolved, record a blocker in `docs/execution/BLOCKERS.md` and stop for owner decision. Update `docs/execution/CURRENT_TASK.md` before implementation begins.
- **Exit criterion:** Explicit, scoped implementation and verification plan recorded in `docs/execution/CURRENT_TASK.md`.

**Delegation:** From the task worktree, first confirm `agy` is on PATH and `agy models` lists `gemini-4-hydrogen-medium`. Open a terminal with `agy --model gemini-4-hydrogen-medium`, verify the active model with `/model`, and give it the task prompt in [AGENT_PROMPTS.md](AGENT_PROMPTS.md), including task ID, phase checklist, gates, limits, and review-file path. Reuse the same model flag and verify `/model` for every resumed or remediation session. On Windows, use a separate visible `cmd` in the task worktree. The receiving agent may exit only after the handoff is recorded and the `agy` process is confirmed independent of its own tool session; otherwise it remains until delegation completes. If the CLI/model is unavailable, record `BLOCKED` and the actual command failure; do not silently substitute a model or platform.

### Phase 3 — Implementation
- **Actions:** Implement only the approved task scope on the dedicated task branch/worktree using pinned dependencies and existing conventions (`docs/engineering/CONVENTIONS.md`).
- **Rules:** Keep Step 07 mobile architecture blocked until `O-01` is approved. Never introduce secrets, real user data, unapproved external services, or unrelated refactors. Update `docs/execution/CURRENT_TASK.md` and `docs/execution/BLOCKERS.md` incrementally as milestones complete or blockers emerge.
- **Exit criterion:** Scoped code/config changes are complete and ready for verification.

### Phase 4 — Testing
- **Actions:** Execute unit, integration, typecheck, production build, smoke, and mobile/device checks applicable to the task using synthetic fixtures. Capture exact commands, exit codes, counts, environment details, and first failures.
- **Rules:** Never claim a command passed without running it after the final relevant edit. Never weaken assertions or fixtures to turn a failure green. Record environment-blocked checks (`NOT_RUN` / `BLOCKED`) honestly.
- **Exit criterion:** All runnable task checks executed and raw outputs/summaries captured for sanitization.

### Phase 5 — Self-Review
- **Actions:** `agy` audits its diff, connected callers, negative tests, security boundaries, architecture rules, acceptance criteria, `shortcut:` limits, and lean opportunities (`ponytail-review` order: **correctness → safety → scale → risky-code tests → speed → lean**). Before declaring its work ready for review, it writes `poc-results/<task-id>/agy-review.md` using the contract in [HANDOFF_PROTOCOL.md](HANDOFF_PROTOCOL.md), with findings, lean/skipped notes, actual checks, and remaining limits.
- **Rules:** Always classify this step as `SELF_REVIEW`. **Never classify self-review as independent review.** A different platform that merely repeats the prior agent's claims without independent verification also does not qualify as `INDEPENDENT_REVIEW`.
- **Exit criterion:** `agy-review.md` exists with self-review findings and actual test evidence; the receiving agent performs phase 6 even if `agy` reports no findings.

### Phase 6 — Remediation & Iterative Re-Review Loop
- **Mandatory loop:** Throughout review, follow the iterative cycle:
  `Independent review of agy-review.md, diff, connected code, and fresh checks -> send actionable findings to agy -> agy remediates and updates evidence -> independent re-review`
  Repeat until all actionable findings are resolved or explicitly recorded as accepted limitations/blockers.
- **Actions:** The receiving agent (or a fresh agent on any platform) reads `agy-review.md`, inspects the actual diff plus connected callers/tests/fixtures (applying `ponytail-review`: **correct -> safe -> holds under load -> tested -> fast -> lean**), runs task-specific checks, and writes `poc-results/<task-id>/agent-review.md` with finding IDs, severity (`Must fix` / `Should fix` / `Nice to have` or `HIGH`/`MEDIUM`/`LOW`), concrete reproduction case, file/line, smallest working fix, impact if skipped, lean line-reduction count when applicable, and status. Wait-for-remediation sends unresolved findings to `agy` on the same task branch. `agy` fixes them using the smallest complete change, reruns affected checks, and updates `agy-review.md` and the phase checklist. The reviewer rechecks the updated diff/evidence without restarting the task.
- **Rules:** The reviewer does not treat `agy` self-review as independent evidence and does not approve its own implementation. Track each finding as `RESOLVED`, `PARTIALLY_RESOLVED`, `UNRESOLVED`, or `NOT_VERIFIED`; record blockers honestly. Update `docs/execution/CURRENT_TASK.md`, `docs/execution/HANDOFF.md`, and `docs/execution/BLOCKERS.md` after each round. No arbitrary retry limit replaces the review gate.
- **Exit criterion:** A clean re-review confirms all actionable findings are addressed or explicitly documented as blockers/limitations.

### Phase 7 — Evidence Validation
- **Actions:** `agy` prepares `poc-results/<task-or-gate>/` deliverables per `docs/poc/EVIDENCE.md` and templates (`report.md`, `environment.json`, `results*.json`, `metrics.json`, `pr-summary.md`, machine-readable test summaries, redacted logs). The receiving agent validates them, reconciles `docs/poc/gate-register.json`, `docs/sprints/sprint-00/backlog.json`, `backlog.csv`, and task card status (`REVIEW` / `PENDING`), runs `python tools/validate_handoff.py`, and verifies JSON validity and anchor links.
- **Rules:** Keep `decision: "PENDING"` on all gates until the human owner acts. Do not fabricate metrics or alter `execution` beyond actual coverage (`NOT_RUN` / `PARTIAL` / `COMPLETE`).
- **Exit criterion:** The receiving agent confirms `validate_handoff.py` passes, all evidence files and links match the final tested commit, and `docs/execution/` reflects the validated state. Any gap returns to phase 6.

### Phase 8 — Git Checkpoint
- **Actions:** Inspect `git status` and `git diff`, update `docs/execution/{CURRENT_TASK.md, PROJECT_STATUS.md, HANDOFF.md, BLOCKERS.md}` with exact commit SHAs and next actions, and create a scoped local commit on the task branch (`chore(<task>): ...`, `feat(<task>): ...`, `fix(<task>): ...`, `docs(<task>): ...`).
- **Rules:** Do not push, merge to `main`, force-push, or deploy without explicit owner authorization. If network/push is unauthorized, stop cleanly at the local commit.
- **Exit criterion:** The receiving agent verifies the local checkpoint (or an explicit dirty-tree record if interrupted), `agy-review.md`, `agent-review.md`, and the complete handoff in `docs/execution/HANDOFF.md`.

### Phase 9 — Owner Acceptance
- **Actions:** Human owner reviews the diff, PR summary, `poc-results/`, `docs/execution/HANDOFF.md`, and any independent review record, then updates gate `decision` (`ACCEPTED`, `CONDITIONAL`, `REJECTED`, `DEFERRED`), `OPEN_DECISIONS.md`, and task status (`DONE` or back to `Remediation`).
- **Rules:** Agents must stop at the review/acceptance gate. Dependent Sprint 00 tasks remain blocked until prerequisites are accepted by the owner.

---

## 3. Self-Review vs. Independent Review

| Aspect | `SELF_REVIEW` | `INDEPENDENT_REVIEW` |
|---|---|---|
| **Who performs it** | `agy` audits its own implementation. | The receiving agent or another agent on any platform performs a separate read-only review from repository artifacts, diffs, and freshly run checks; the human owner may also review. |
| **Authority** | Mandatory quality gate before handoff; catches bugs, missing tests, and evidence drift early. | Evaluates requirements compliance, architecture/security risks, and evidence integrity without trusting implementer claims. |
| **Classification rule** | Must always be labeled `SELF_REVIEW`. Never satisfies an independent review requirement. | Labeled `INDEPENDENT_REVIEW` only when performed in a separate read-only review pass (or by the human owner) with cited file/command evidence. |
| **Approval rule** | Neither `SELF_REVIEW` nor `INDEPENDENT_REVIEW` replaces owner acceptance. | Only the human owner merges PRs and accepts gates (`ACCEPTED`). |

---

## 4. Incremental Checkpoint Cadence

Agents must update `docs/execution/` (`CURRENT_TASK.md`, `PROJECT_STATUS.md`, `HANDOFF.md`, `BLOCKERS.md`) **incrementally during execution**, not only at the end of a session:
1. **After Phase 1 (Context Recovery):** Confirm active task, branch, base commit, and any recovered uncommitted artifacts.
2. **After Phase 2 (Planning) or Blocker Discovery:** Record scoped plan or immediate blocker before writing code.
3. **After Meaningful Code/Test Milestones:** Record partial implementation progress, passing/failing test runs, and updated evidence paths.
4. **After Remediation Rounds & Phase 7 (Evidence Validation):** Record finding resolutions and validated gate statuses.
5. **Before Pausing, Quota Switch, or Phase 8 (Git Checkpoint):** Record exact commit SHA, any remaining dirty files, and the single exact next action so a different agent platform can resume immediately.

## 5. Per-Task Phase Checklist

Copy this block into `docs/execution/CURRENT_TASK.md` when a new task starts. Keep incomplete boxes and evidence links across agent/process restarts; never tick a box based only on a prior agent's claim.

- [ ] **1. Context recovery:** task card, prerequisites, branch, Git state, existing evidence and blockers checked.
- [ ] **2. Planning and delegation:** scope, negative cases, gates and budget recorded; `agy` and requested model verified; handoff recorded before the receiving agent stops.
- [ ] **3. Implementation:** `agy` completes scoped changes on the assigned branch/worktree.
- [ ] **4. Testing:** `agy` records exact commands, exit codes, first failures and blocked checks.
- [ ] **5. Self-review:** `agy` writes `poc-results/<task-id>/agy-review.md` with `SELF_REVIEW` and a commit/diff reference.
- [ ] **6. Independent review/remediation:** receiving agent writes `agent-review.md`, reruns relevant checks, sends findings to `agy`, and closes or records every finding after re-review.
- [ ] **7. Evidence validation:** final evidence and status records reconciled; `python tools/validate_handoff.py` run successfully.
- [ ] **8. Git checkpoint:** local commit or explicit dirty-tree handoff recorded; no unauthorized push/merge.
- [ ] **9. Owner acceptance:** owner records task/gate decision; dependent work starts only after prerequisite acceptance.
