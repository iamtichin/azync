# Platform-Independent Agent Prompts

Use these templates with any active coding-agent platform. No platform has a permanent implementation or review assignment. Always follow [AGENT_WORKFLOW.md](AGENT_WORKFLOW.md) and [HANDOFF_PROTOCOL.md](HANDOFF_PROTOCOL.md).

## Active Implementation / Resume Agent
Read `AGENTS.md`, `README.md`, `SETUP.md`, `docs/architecture/BASELINE.md`, `docs/decisions/OPEN_DECISIONS.md`, `docs/engineering/AGENT_WORKFLOW.md`, `docs/engineering/HANDOFF_PROTOCOL.md`, `docs/execution/*`, and the assigned task card `docs/sprints/sprint-00/tasks/S00-XX.md`.

1. Recover context from `git status`, `git log`, `docs/execution/*`, and `poc-results/S00-XX/`. Preserve existing commits and uncommitted evidence.
2. Verify prerequisites are owner-accepted in `docs/sprints/sprint-00/backlog.json` and `docs/poc/gate-register.json`; if blocked, record in `docs/execution/BLOCKERS.md` and stop.
3. State your scoped plan and negative test cases in `docs/execution/CURRENT_TASK.md`. Ask the owner before resolving material `O-XX` decisions, making live/paid calls, or modifying shared schemas/lockfiles.
4. Implement within task scope, run actual checks, perform a `SELF_REVIEW` (never classify it as independent review), remediate findings, validate `poc-results/S00-XX/` per `docs/poc/EVIDENCE.md`, and run `python tools/validate_handoff.py`.
5. Update `docs/execution/*` at each milestone and prepare a local Git checkpoint and handoff summary. Keep `decision: PENDING`; do not self-approve, merge, push without authorization, or start dependent tasks.

## Independent Review Agent (Optional Separate Read-Only Pass)
Read `AGENTS.md`, `docs/engineering/AGENT_WORKFLOW.md`, `docs/engineering/HANDOFF_PROTOCOL.md`, `docs/execution/*`, the assigned task card `docs/sprints/sprint-00/tasks/S00-XX.md`, `docs/architecture/BASELINE.md`, required gates, and the implementation diff and evidence under `poc-results/S00-XX/`.

Review only—do not modify code, run network/destructive operations, self-approve, or merge. Identify requirements drift, architecture/security risks, missing negative tests, toolchain/dependency hazards, evidence schema gaps, and unverified assumptions with file/line references. Distinguish confirmed failures from unverified concerns. Report actionable findings so the active implementation agent or owner can resolve them.

## Rules Across Platforms
- One active coding agent operates at a time; platform switches rely solely on repository files in `docs/execution/`, `poc-results/`, and Git history.
- Independent worktrees may be used only after `S00-01`–`S00-03` foundations are owner-accepted and shared contract/migration/lockfile edits are serialized.
- Owner decides task assignment, gate acceptance, pushes, and merges.
