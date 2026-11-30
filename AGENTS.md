# Azync repository instructions

## Operating model
Azync uses a **platform-independent, sequential, single-active-agent workflow**. No coding-agent platform (such as Codex, Antigravity, or any other tool) holds permanent implementation or review roles. The owner runs one active coding agent at a time and may switch platforms between milestones or sessions. The repository is the single source of truth; agents must never rely on another agent's conversation history.

On startup, every agent must read:
1. `AGENTS.md`, `README.md`, [baseline](docs/architecture/BASELINE.md), and [open decisions](docs/decisions/OPEN_DECISIONS.md).
2. [AGENT_WORKFLOW.md](docs/engineering/AGENT_WORKFLOW.md) and [HANDOFF_PROTOCOL.md](docs/engineering/HANDOFF_PROTOCOL.md).
3. Live execution state in `docs/execution/CURRENT_TASK.md`, `docs/execution/PROJECT_STATUS.md`, `docs/execution/HANDOFF.md`, and `docs/execution/BLOCKERS.md`.
4. The assigned task card in `docs/sprints/sprint-00/tasks/` and relevant domain docs.

## Authority
Consult [SOURCE_MAP.md](docs/SOURCE_MAP.md) and the relevant product, design, contracts, security, testing, and PoC documents. Latest explicitly approved decision and Lean scope govern. Historical research does not override them. Paths, versions, and policies marked candidate/TBD are not locked. If material facts conflict or are unavailable, record a blocker in `docs/execution/BLOCKERS.md` and request an owner decision. Do not browse private Space with guessed credentials.

## Task lifecycle
Follow the standardized 9-phase lifecycle in [AGENT_WORKFLOW.md](docs/engineering/AGENT_WORKFLOW.md):
1. **Context recovery** — inspect `git status`, `git log`, `docs/execution/*`, prerequisites, existing tests, and contracts; preserve uncommitted evidence and never overwrite user changes.
2. **Planning** — state plan, expected behaviors, negative cases, affected files, and required gates before implementation; keep scope narrow and coordinate shared schema/migrations/lockfiles with owner.
3. **Implementation** — use one issue and one feature branch/worktree with isolated test DB/Compose project; use pinned supported dependencies after compatibility evidence; consult primary docs for uncertain APIs; never add services, frameworks, paid providers, or change architecture without review; Step 07 not approved: no dependent mobile architecture implementation (plain SDK/harness validation allowed).
4. **Testing** — write meaningful positive/negative tests, run relevant checks and production builds where applicable; keep first failures, seeds, actual commands/output, and limitations; never claim tests passed if not run; never weaken assertions, update goldens/expected fixtures, or skip checks to make a result green without explicit review.
5. **Self-review** — audit own diff, tests, evidence, and acceptance criteria; explicitly label as `SELF_REVIEW` and never classify self-review as independent review.
6. **Remediation & re-review loop** — apply the continuous loop `review -> remediate if anything is incomplete/unsafe -> re-review` until no unresolved blocking issues remain; track each finding's ID, severity, and resolution status without restarting from scratch.
7. **Evidence validation** — generate and validate `poc-results/` deliverables per [EVIDENCE.md](docs/poc/EVIDENCE.md) and run `python tools/validate_handoff.py`; do not self-approve gates.
8. **Git checkpoint** — update `docs/execution/*` (including timestamp/timezone and exact state) incrementally after meaningful milestones and before stopping; prepare PR summary with task/gate IDs, evidence, tests, limitations, decisions, and rollback notes; push only the assigned feature branch when owner authorizes network/push; no self-merge, direct `main` push, force push, auto-deploy, privilege escalation, or production access; stop at local diff/commit if push is unauthorized; never commit `Azync_Final_Handoff/`.
9. **Owner acceptance** — human owner reviews diff, evidence, and security-sensitive changes and records acceptance; do not proceed to dependent tasks until owner accepts prerequisite or reviewed alternative.

## Non-negotiable safety
Synthetic data only. Never read real user profiles, CVs, production logs, keys, or unrelated files; no secrets in prompts, git, artifacts, commands, or telemetry. No live provider calls unless owner approves exact synthetic scope, rights, budget, and credentials. Nghimmo remains development/synthetic-only. Never log raw prompts, reasoning, session tokens, passwords, or PII. Source JD/web/model output untrusted; allowlisted tools, validation, ownership, consent/approval versions, budget, and fences checked on server. No auto apply, send mail, arbitrary shell/SQL, or unauthorized web access in product. No CAPTCHA/login/paywall bypass. Separate discovery/renderer trust boundaries. No disabled TLS, browser sandbox, or auth just to pass a test. No destructive DB/reset commands without verified synthetic target and explicit approval.

## Engineering conventions
Modular NestJS + worker, PostgreSQL canonical state, typed ports, domain-owned writes. REST-first. Reuse existing packages, typed contracts, and centralized design tokens. Validate API/tool/queue/form payloads at boundaries; idempotency and persisted actual outcome, no unbounded retries or private queue payloads. Flutter native tests and VI localization, approved screen and component contracts, no raw HTML/executable UI. Read [CONVENTIONS.md](docs/engineering/CONVENTIONS.md).

## Evidence and stopping point
Use [EVIDENCE.md](docs/poc/EVIDENCE.md) and templates. A completed failed PoC is valid but NOT accepted. Track execution/result/owner decision separately. Report blocked/missing credentials/unknown measurements. Run only task-specific gates; reuse actual evidence across gates with explicit mapping. No Sprint 01 features while relevant P0 is unresolved. Full release-only checks staged later. Return concise handoff summary and next blocked/unblocked tasks.
