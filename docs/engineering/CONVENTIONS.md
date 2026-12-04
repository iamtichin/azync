# Repository and coding conventions (proposed)
```
azync/
  apps/{api,worker,mobile}/
  packages/{contracts,database,ai-runtime,jobs,job-discovery,cv-renderer,observability,security}/
  infra/{docker,proxy,monitoring,backup,scripts}/
  tests/{fixtures,contracts,integration,e2e,performance,resilience}/
  evals/
  docs/
  poc-results/
  .github/{workflows,ISSUE_TEMPLATE}/
```
S00-01 validates names/toolchain; do not generate empty product modules or dependencies just for folder count. Apply Ponytail (`full` default) across code/review changes: smallest complete diff, reuse existing repo helpers and stdlib/pinned dependencies, no unasked abstractions or bloat, and tag bounded trade-offs with `shortcut: <limit>, <when to upgrade>` without weakening trust-boundary validation, error handling, security, accessibility, or tests. TypeScript strict mode, feature/domain modules expose typed ports, no cross-module writes, explicit DI, stable error codes, schema validate untrusted input. Mobile candidate pending: feature-first presentation/data and selective domain, no second DI, server source of truth, native declarative form registry, no private restoration; if approved use Riverpod/GoRouter/Dio/Freezed selective. Source files English, UI VI ARB, design tokens centralized. Validate generated files and lockfiles in CI. Unit tests near code, integration shared fixtures. Commit names `feat(scope): ...`, `fix`, `test`, `docs`, `chore`; branch `feat/<task>-...`, `poc/<task>-...`, `chore/<task>-...`. No direct main/force push or auto merge. Owner checks PR scope, contract/migration changes and evidence. Shared contract/migration/lockfile writes coordinated serially. Worktrees use separate DB/ports, no shared volumes. No destructive command unless verified dev/test and explicit permission.

Root command contract for S00-01–03: S00-01 implements `pnpm setup`, `check`, `test:unit`, `test:smoke`, `test:mobile`, `build:ts`, and `mobile:build:debug`. Remaining proposals: `doctor`, `infra:up`, `infra:down`, `dev:api`, `dev:worker`, `db:migrate`, `db:seed:synthetic`, `test:integration`, `test:contract`, `test:security`, `test:golden`, `test:pdf`, `test:performance`, `test:resilience`, `eval:agent`, `poc:run --id`, `poc:report --id`. Scripts must fail honestly if not implemented; never placeholder success. Windows/Linux portability, fail-closed env guard. Prefer exact official APIs after checking pinned versions. No hidden generated dependency or new provider purchase.
