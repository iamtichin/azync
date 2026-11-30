# Prompts for Codex and Antigravity
## First task — Codex or implementation agent
Read AGENTS.md, README.md, SETUP.md, docs/architecture/BASELINE.md, docs/decisions/OPEN_DECISIONS.md and docs/sprints/sprint-00/tasks/S00-01.md. Inspect working tree and local prerequisite versions. Work only on S00-01 and its specified files. First propose plan, compatibility candidates and acceptance tests; request review for unresolved decisions. Then implement reproducible minimal monorepo foundation (not features), run actual tests, record outputs and blockers. No live provider calls, production secrets or automatic merge/deploy. Do not assume Step07 accepted. Return diff summary, commands/results, task/gate status, limitations and suggested PR. Stop after S00-01; wait for owner acceptance.

## Review agent — Antigravity or Codex
Read AGENTS.md, assigned task, baseline, required gates, and implementation diff/evidence. Review only, do not modify code or run network/destructive operations. Find requirements drift, missing tests, unsafe secrets/permissions, race/recovery gaps, build failures, dependencies and fixture assumptions. Prioritize actionable findings with file/line/evidence. Distinguish observed failure from suspected risk. Do not self-approve or merge. If relevant checks can be safely run locally, request permission and report actual outcomes.

## Later task (replace ID)
Read AGENTS.md and task S00-XX; verify accepted prerequisites in backlog/decision evidence before editing. If blocked stop and report. Implement only this task, record actual PoC evidence using docs/poc/EVIDENCE.md, propose PR, no unapproved changes. Do not mark PASS based on mock or docs alone.

Agents may alternate roles. Owner decides task assignment, approval and merge. Start one agent on foundation; independent worktrees only after harness and shared contracts reviewed. Never assign two agents to same migrations/lockfiles simultaneously.
