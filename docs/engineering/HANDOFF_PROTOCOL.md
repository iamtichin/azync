# Agent Handoff Protocol

## 1. Purpose
Any supported coding-agent platform must be able to take over an in-progress or interrupted task with zero access to another agent's chat history. All handoff state lives in `docs/execution/`:
- `docs/execution/CURRENT_TASK.md` — active task scope, phase, milestone log, test results, and next step.
- `docs/execution/PROJECT_STATUS.md` — Sprint 00 task/gate overview and open owner decisions.
- `docs/execution/HANDOFF.md` — structured checkpoint for incoming agents and owner review.
- `docs/execution/BLOCKERS.md` — active technical, environment, dependency, and decision blockers.

---

## 2. Mandatory Checkpoint & Handoff Fields

Every checkpoint in `docs/execution/HANDOFF.md` (and `CURRENT_TASK.md` where applicable) must include timestamp/timezone plus all 10 fields:

1. **Current task ID and lifecycle phase** (e.g., `S00-01` — `Owner acceptance`, plus backlog status `REVIEW` / `PENDING`).
2. **Branch and commit SHA** (current branch name, tested implementation commit SHA, and latest checkpoint/evidence commit SHA — never invent a self-referential commit SHA before a commit exists).
3. **Working tree and uncommitted changes** (`clean` or exact `git status --short` list and purpose of any uncommitted files; note local ignored reference directories like `Azync_Final_Handoff/` must never be committed).
4. **Completed work** (concise bullet list mapped to commits/files).
5. **Remaining work** (what is still unexecuted, deferred, or awaiting review/acceptance).
6. **Actual test results** (exact commands run, exit status, pass/fail counts, environment/sandbox notes, and date; never inferred or extrapolated).
7. **Evidence file paths** (paths under `poc-results/` and `docs/poc/`).
8. **Known blockers** (references to `docs/execution/BLOCKERS.md` IDs).
9. **Pending decisions** (open `O-XX` IDs in `docs/decisions/OPEN_DECISIONS.md`, gate acceptance, or doc/spec approvals).
10. **Exact next action** (one concrete, actionable next step for the next agent or human owner).

Additionally, `HANDOFF.md` must explicitly record **Review Status**, separating:
- `SELF_REVIEW` (performed by the active implementer/takeover agent, including each `Review -> Remediate -> Re-review` cycle)
- `INDEPENDENT_REVIEW` (if and when performed by a separate read-only review pass or human owner; `PENDING` or `NOT_RUN` otherwise)
- `OWNER_ACCEPTANCE` (`PENDING` / `ACCEPTED` / `REJECTED`)

---

## 3. Incoming Agent Startup Procedure (Context Recovery)

When starting or resuming on any platform:
1. Read `AGENTS.md`, `README.md`, `docs/architecture/BASELINE.md`, `docs/decisions/OPEN_DECISIONS.md`, `docs/engineering/AGENT_WORKFLOW.md`, and `docs/engineering/HANDOFF_PROTOCOL.md`.
2. Read `docs/execution/CURRENT_TASK.md`, `docs/execution/PROJECT_STATUS.md`, `docs/execution/HANDOFF.md`, and `docs/execution/BLOCKERS.md`.
3. Inspect live repository state with read-only checks (`git status --short --branch`, `git log -n 10 --oneline`, `git diff --stat`, `git diff --cached --stat`).
4. Read the assigned task card (`docs/sprints/sprint-00/tasks/<TASK-ID>.md`) and any existing evidence under `poc-results/<TASK-ID>/`.
5. **Handle interrupted sessions safely:**
   - If uncommitted changes or untracked evidence files exist, inspect them (`git diff`, read untracked files) and **preserve them** unless explicitly invalid/corrupt and documented.
   - If the prior agent stopped mid-command, inspect lingering background processes, open ports, and lockfiles on safe dev/test targets before retrying; never kill unrelated host processes.
   - Reconcile any gap between the last commit, uncommitted files, and `docs/execution/*` before starting new edits.
   - Update `docs/execution/CURRENT_TASK.md` to record context recovery and the planned next milestone.

---

## 4. Outgoing Agent Stop / Checkpoint Procedure

Before stopping (whether finishing a phase, hitting an unresolved blocker, or pausing for a platform/quota switch):
1. Verify all modified files and run relevant checks after the final edit (`validate_handoff.py`, typecheck/tests/builds as applicable to the changes made).
2. Never discard uncommitted evidence; either commit a clean checkpoint on the task branch (if within phase/scope) or explicitly document every uncommitted file in `docs/execution/HANDOFF.md`.
3. Update `docs/execution/CURRENT_TASK.md`, `docs/execution/PROJECT_STATUS.md`, `docs/execution/BLOCKERS.md`, and `docs/execution/HANDOFF.md` with all 10 mandatory fields.
4. Confirm task status (`NOT_STARTED`, `REVIEW`, `BLOCKED`, `DONE`) and gate statuses (`execution` and `decision: PENDING` unless owner acted) match `docs/sprints/sprint-00/backlog.json`, `backlog.csv`, and `docs/poc/gate-register.json`.
5. Never self-approve, merge to `main`, push without owner authorization, deploy, or start dependent tasks whose prerequisites are unaccepted.

---

## 5. Status Alignment Reference

| Artifact | Allowed values | Who sets final acceptance |
|---|---|---|
| `backlog.json` / `backlog.csv` / task card `status` | `NOT_STARTED`, `REVIEW`, `BLOCKED`, `DONE` | Agent may set `REVIEW` or `BLOCKED`; **Owner** approves `DONE`. |
| `gate-register.json` `execution` | `NOT_RUN`, `PARTIAL`, `COMPLETE` | Agent updates from actual executed evidence. |
| `gate-register.json` `decision` | `PENDING`, `CONDITIONAL`, `ACCEPTED`, `REJECTED`, `DEFERRED` | **Owner only** moves out of `PENDING`. |
| Review classification | `SELF_REVIEW`, `INDEPENDENT_REVIEW` | Never label `SELF_REVIEW` as `INDEPENDENT_REVIEW`. |
