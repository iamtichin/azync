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
S00-01 validates names/toolchain; do not generate empty product modules or dependencies just for folder count. TypeScript strict mode, feature/domain modules expose typed ports, no cross-module writes, explicit DI, stable error codes, schema validate untrusted input. Mobile candidate pending: feature-first presentation/data and selective domain, no second DI, server source of truth, native declarative form registry, no private restoration; if approved use Riverpod/GoRouter/Dio/Freezed selective. Source files English, UI VI ARB, design tokens centralized. Validate generated files and lockfiles in CI. Unit tests near code, integration shared fixtures. Commit names `feat(scope): ...`, `fix`, `test`, `docs`, `chore`; branch `feat/<task>-...`, `poc/<task>-...`, `chore/<task>-...`. No direct main/force push or auto merge. Owner checks PR scope, contract/migration changes and evidence. Shared contract/migration/lockfile writes coordinated serially. Worktrees use separate DB/ports, no shared volumes. No destructive command unless verified dev/test and explicit permission.

Root command contract to implement in S00-01–03, NOT commands that exist now: `pnpm setup`, `doctor`, `infra:up`, `infra:down`, `dev:api`, `dev:worker`, `db:migrate`, `db:seed:synthetic`, `check`, `test:unit`, `test:integration`, `test:contract`, `test:mobile`, `test:security`, `test:golden`, `test:pdf`, `test:performance`, `test:resilience`, `eval:agent`, `poc:run --id`, `poc:report --id`. Scripts must fail honestly if not implemented; never placeholder success. Windows/macOS/Linux portability, fail-closed env guard. Prefer exact official APIs after checking pinned versions. No hidden generated dependency or new provider purchase.
