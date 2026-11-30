# Platform-Independent Agent Workflow

## 1. Operating Model
- **Single active agent at a time:** The owner runs one coding-agent platform at a time and may switch platforms between milestones or sessions based on quota, availability, or tooling constraints.
- **No fixed platform roles:** No tool/platform (Codex, Antigravity, or any other agent) is permanently assigned to implementation or review across tasks or sprints.
- **Repository as single source of truth:** All durable task state, decisions, evidence, blockers, and handoffs live in Git-tracked files (`docs/execution/`, `docs/poc/`, `poc-results/`, `docs/sprints/`). An incoming agent must recover state solely from the repository and never assume access to any prior agent's conversation history.
- **Preservation of prior work:** When resuming an interrupted task or remediation, verify and build upon existing commits and uncommitted evidence; never discard, reset, or clean prior evidence without explicit owner approval.
- **Human authority:** Only the human owner approves `OPEN_DECISIONS.md` gates, accepts PoC gates in `docs/poc/gate-register.json`, authorizes pushes/deployments, and merges to `main`.

---

## 2. Standardized 9-Phase Lifecycle

Every task executes through the following sequential lifecycle. Phases may loop back (for example, `Self-review` or `Independent review` -> `Remediation` -> `Testing` -> `Evidence validation`), and every milestone updates `docs/execution/`.

### Phase 1 — Context Recovery
- **Actions:** Read `AGENTS.md`, `README.md`, `docs/architecture/BASELINE.md`, `docs/decisions/OPEN_DECISIONS.md`, `docs/engineering/AGENT_WORKFLOW.md`, `docs/engineering/HANDOFF_PROTOCOL.md`, and all files in `docs/execution/`. Inspect `git status`, `git log`, `git diff`, the assigned task card in `docs/sprints/sprint-00/tasks/`, and any existing artifacts under `poc-results/<task-id>/`.
- **Rules:** Verify prerequisite tasks are owner-accepted in `docs/sprints/sprint-00/backlog.json` and `docs/poc/gate-register.json`. Do not discard uncommitted files. Record recovered state before making edits.
- **Exit criterion:** Active task, phase, branch, commit SHA, dirty files, and unresolved items are verified against disk and recorded in `docs/execution/CURRENT_TASK.md`.

### Phase 2 — Planning
- **Actions:** Confirm narrow task scope, target files, positive/negative test cases, required PoC gates, synthetic fixtures, and budget limits. Identify any unresolved `O-XX` owner decisions or conflicting specs.
- **Rules:** If a prerequisite is unaccepted or a material architectural/dependency/budget decision is unresolved, record a blocker in `docs/execution/BLOCKERS.md` and stop for owner decision. Update `docs/execution/CURRENT_TASK.md` before implementation begins.
- **Exit criterion:** Explicit, scoped implementation and verification plan recorded in `docs/execution/CURRENT_TASK.md`.

### Phase 3 — Implementation
- **Actions:** Implement only the approved task scope on the dedicated task branch/worktree using pinned dependencies and existing conventions (`docs/engineering/CONVENTIONS.md`).
- **Rules:** Keep Step 07 mobile architecture blocked until `O-01` is approved. Never introduce secrets, real user data, unapproved external services, or unrelated refactors. Update `docs/execution/CURRENT_TASK.md` and `docs/execution/BLOCKERS.md` incrementally as milestones complete or blockers emerge.
- **Exit criterion:** Scoped code/config changes are complete and ready for verification.

### Phase 4 — Testing
- **Actions:** Execute unit, integration, typecheck, production build, smoke, and mobile/device checks applicable to the task using synthetic fixtures. Capture exact commands, exit codes, counts, environment details, and first failures.
- **Rules:** Never claim a command passed without running it after the final relevant edit. Never weaken assertions or fixtures to turn a failure green. Record environment-blocked checks (`NOT_RUN` / `BLOCKED`) honestly.
- **Exit criterion:** All runnable task checks executed and raw outputs/summaries captured for sanitization.

### Phase 5 — Self-Review
- **Actions:** Perform a structured audit of the diff, negative tests, security boundaries, architecture rules, acceptance criteria, and limitations.
- **Rules:** Always classify this step as `SELF_REVIEW`. **Never classify self-review as independent review.** Explicitly record any unverified conditions or edge cases.
- **Exit criterion:** Self-review findings logged; proceed to `Remediation` if issues exist, or `Evidence validation` if clean.

### Phase 6 — Remediation
- **Actions:** Resolve findings raised by `SELF_REVIEW` or an `INDEPENDENT_REVIEW` without restarting the task from scratch. Track each finding as `RESOLVED`, `PARTIALLY_RESOLVED`, `UNRESOLVED`, or `NOT_VERIFIED` with supporting files and commands.
- **Rules:** Re-run affected verification after remediation edits. Update `docs/execution/CURRENT_TASK.md`, `docs/execution/HANDOFF.md`, and `docs/execution/BLOCKERS.md`.
- **Exit criterion:** All actionable findings addressed or explicitly documented as blockers/limitations.

### Phase 7 — Evidence Validation
- **Actions:** Populate and validate `poc-results/<task-or-gate>/` deliverables per `docs/poc/EVIDENCE.md` and templates (`report.md`, `environment.json`, `results*.json`, `metrics.json`, `pr-summary.md`, machine-readable test summaries, redacted logs). Reconcile `docs/poc/gate-register.json`, `docs/sprints/sprint-00/backlog.json`, `backlog.csv`, and task card status (`REVIEW` / `PENDING`). Run `python tools/validate_handoff.py` and verify JSON validity and anchor links.
- **Rules:** Keep `decision: "PENDING"` on all gates until the human owner acts. Do not fabricate metrics or alter `execution` beyond actual coverage (`NOT_RUN` / `PARTIAL` / `COMPLETE`).
- **Exit criterion:** `validate_handoff.py` passes, all evidence files and links match the final tested commit, and `docs/execution/` reflects the validated state.

### Phase 8 — Git Checkpoint
- **Actions:** Inspect `git status` and `git diff`, update `docs/execution/{CURRENT_TASK.md, PROJECT_STATUS.md, HANDOFF.md, BLOCKERS.md}` with exact commit SHAs and next actions, and create a scoped local commit on the task branch (`chore(<task>): ...`, `feat(<task>): ...`, `fix(<task>): ...`, `docs(<task>): ...`).
- **Rules:** Do not push, merge to `main`, force-push, or deploy without explicit owner authorization. If network/push is unauthorized, stop cleanly at the local commit.
- **Exit criterion:** Clean local Git checkpoint (or explicit dirty-tree record if interrupted) and complete handoff in `docs/execution/HANDOFF.md`.

### Phase 9 — Owner Acceptance
- **Actions:** Human owner reviews the diff, PR summary, `poc-results/`, `docs/execution/HANDOFF.md`, and any independent review record, then updates gate `decision` (`ACCEPTED`, `CONDITIONAL`, `REJECTED`, `DEFERRED`), `OPEN_DECISIONS.md`, and task status (`DONE` or back to `Remediation`).
- **Rules:** Agents must stop at the review/acceptance gate. Dependent Sprint 00 tasks remain blocked until prerequisites are accepted by the owner.

---

## 3. Self-Review vs. Independent Review

| Aspect | `SELF_REVIEW` | `INDEPENDENT_REVIEW` |
|---|---|---|
| **Who performs it** | The implementing agent (or a continuation within the same agent session/context) auditing its own work. | A separate review pass performed independently from the implementer—either by the human owner or by a distinct read-only review agent session evaluating only repository artifacts, diffs, and freshly run checks. |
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
