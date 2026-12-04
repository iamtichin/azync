# Task Delegation and Review Prompts

Use these prompts from any receiving-agent platform. The implementation CLI is `agy`; the receiving/review platform may change between phases. Follow [AGENT_WORKFLOW.md](AGENT_WORKFLOW.md), [HANDOFF_PROTOCOL.md](HANDOFF_PROTOCOL.md), and the **Ponytail** discipline (`full` default, `ponytail-review` in Phases 5–6). Never put secrets or private data in prompts.

## Receiving Agent: Start or Resume a Task

Read `AGENTS.md`, `README.md`, baseline, open decisions, workflow, handoff protocol, `docs/execution/*`, the assigned task card, relevant domain docs, and existing task evidence. Apply Ponytail (`full` default): inspect touched callers, tests, fixtures, config, and exports, reuse existing packages/helpers, and take the smallest complete change without cutting validation or security. Check Git state and accepted prerequisites. Copy the nine-phase checklist from `AGENT_WORKFLOW.md` into `CURRENT_TASK.md`; record scope, negative cases, gates, budget, branch/worktree, blockers, and the exact next action. If a prerequisite or material decision is unresolved, record the blocker and stop before implementation.

Verify `agy` is available and `agy models` lists `gemini-4-hydrogen-medium`. In the assigned worktree, open a visible terminal (Windows: `cmd`) and run:

```text
agy --model gemini-4-hydrogen-medium
```

On Windows, run `cmd /c where agy` from the task worktree if another shell cannot find the executable. Keep the separate `cmd` window open for the interactive session. The receiving agent may exit only after verifying that `agy` keeps running independently and the repository handoff is written; otherwise it stays until delegation completes. Confirm `/model` shows Gemini 4 Hydrogen (Medium) at the start and after resume.

Give `agy` the implementation prompt below with the actual task ID and paths. Record the CLI/model and delegation in `CURRENT_TASK.md` and `HANDOFF.md`. The receiving agent may then exit; it need not poll the CLI. On return, use Git and the review files to recover state. Do not use an unverified model, a different implementer, or `--dangerously-skip-permissions` as a fallback.

## Prompt to Give `agy`

```text
Implement task <TASK-ID> on the assigned branch/worktree. Read AGENTS.md, the task card, docs/execution/*, relevant domain docs, AGENT_WORKFLOW.md, HANDOFF_PROTOCOL.md, and the current phase checklist. Apply the Ponytail discipline (full default): list impacted callers/tests/fixtures/exports before editing, reuse existing repo helpers and pinned dependencies, make the smallest complete change with zero bloat or unasked abstractions, mark bounded shortcuts with `shortcut: <limit>, <when to upgrade>`, and never cut trust-boundary validation, error handling, security, accessibility, or required checks. Keep Gemini 4 Hydrogen (Medium) active throughout this task and every remediation round. Do not push, merge, deploy, self-approve, or start dependent tasks.

Update the checklist and docs/execution/* at milestones. Run task-specific positive and negative checks; preserve first failures and record exact commands, exit codes, and limitations. After implementation, write poc-results/<TASK-ID>/agy-review.md with SELF_REVIEW (audited via ponytail-review order: correctness -> safety -> scale -> risky-code tests -> speed -> lean), the model observed at start/end, changed paths, tested commit/diff, findings and their status, skipped checks/risks, evidence paths, and the exact next action. Prepare the evidence for independent review; after findings are closed, finalize the evidence and local checkpoint. Leave owner decisions PENDING. If blocked, record the blocker and stop; never report completion without the review file.
```

## Receiving Agent: Review and Return Findings

After `agy` finishes, read the task card, `agy-review.md`, Git diff/commit, connected callers/tests/fixtures beyond the diff, and evidence. Apply `ponytail-review` (order: correctness -> safety -> scale -> risky-code tests -> speed -> lean), independently run applicable tests, and inspect acceptance, security, data loss, bloat/duplication, and negative cases. Write `poc-results/<TASK-ID>/agent-review.md` using the review contract in `HANDOFF_PROTOCOL.md`, requiring a concrete failure/input case and smallest working fix for every finding (and noting `Lean: -<N> lines possible` or `Not checked` / risks cleanly). If findings remain, start or resume `agy` with `--model gemini-4-hydrogen-medium` and send the exact finding IDs, concrete reproduction, requested minimal fix, and checks to rerun. Repeat review after each remediation; preserve earlier findings and evidence. When no actionable findings remain, validate evidence/handoff and leave owner acceptance pending.

## Rules Across Platforms

- One implementer works in the task worktree at a time; the receiving agent may stop between delegation and review.
- Repo files and Git history are the handoff. A chat transcript or a live CLI session is never the only progress record.
- `agy` review is `SELF_REVIEW`; an independently performed review is `INDEPENDENT_REVIEW`; only the owner accepts gates and merges.
