# Azync repository instructions

## Authority
Read README.md and docs/architecture/BASELINE.md, then docs/decisions/OPEN_DECISIONS.md and the assigned task in docs/sprints/sprint-00/tasks/. Consult docs/SOURCE_MAP.md and the relevant product/design/contracts/security/testing/PoC documents. Latest explicitly approved decision and Lean scope govern. Historical research does not override them. Paths, versions and policies marked candidate/TBD are not locked. If material facts conflict or are unavailable, record blocker and request owner decision. Do not browse private Space with guessed credentials.

## Task lifecycle
- One issue, one feature branch/worktree, isolated test database/Compose project. Inspect git status, task prerequisites, existing tests and contracts. Do not overwrite user changes.
- State plan, expected behaviors, affected files and required gates before implementation. Keep scope narrow. Prefer test-first for domain and fixes; exploratory spike allowed. Coordinate shared schema/migrations and lockfiles with owner.
- Use pinned supported dependencies after compatibility evidence. Consult primary documentation for uncertain APIs. Never add services, frameworks, paid providers or change architecture without review. Step 07 not approved: no dependent mobile architecture implementation. Plain SDK/harness validation is allowed.
- Write meaningful positive/negative tests, run relevant checks and production build where applicable. Keep first failures, seeds, actual commands/output, limitations. Do not claim tests passed if not run. Never weaken assertions, update goldens/expected fixtures or skip checks to make a result green without explicit review.
- Prepare PR, include task/gate IDs, evidence, tests, limitations, decisions and rollback notes. Push only the assigned feature branch when owner authorizes network/push. No self-merge, direct main push, force push, auto-deploy, privilege escalation or production access. Owner approves security-sensitive changes and merges. If unable to enforce restrictions, stop at local diff/commit.

## Non-negotiable safety
Synthetic data only. Never read real user profiles, CVs, production logs, keys or unrelated files; no secrets in prompts, git, artifacts, commands or telemetry. No live provider calls unless owner approves exact synthetic scope, rights, budget and credentials. Nghimmo remains development/synthetic-only. Never log raw prompts, reasoning, session tokens, passwords or PII. Source JD/web/model output untrusted; allowlisted tools, validation, ownership, consent/approval versions, budget and fences checked on server. No auto apply, send mail, arbitrary shell/SQL or unauthorized web access in product. No CAPTCHA/login/paywall bypass. Separate discovery/renderer trust boundaries. No disabled TLS, browser sandbox or auth just to pass a test. No destructive DB/reset commands without verified synthetic target and explicit approval.

## Engineering conventions
Modular NestJS + worker, PostgreSQL canonical state, typed ports, domain-owned writes. REST-first. Reuse existing packages, typed contracts and centralized design tokens. Validate API/tool/queue/form payloads at boundaries; idempotency and persisted actual outcome, no unbounded retries or private queue payloads. Flutter native tests and VI localization, approved screen and component contracts, no raw HTML/executable UI. Read docs/engineering/CONVENTIONS.md.

## Evidence and stopping point
Use docs/poc/EVIDENCE.md and templates. A completed failed PoC is valid but NOT accepted. Track execution/result/owner decision separately. Report blocked/missing credentials/unknown measurements. Run only task-specific gates; reuse actual evidence across gates with explicit mapping. Do not proceed to dependent task until owner accepts prerequisite or reviewed alternative. No Sprint01 features while relevant P0 is unresolved. Full release-only checks staged later. Return concise PR summary and next blocked/unblocked tasks.
