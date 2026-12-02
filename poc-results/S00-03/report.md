# S00-03 PoC Report — CI, Agent Workflow, and Evidence Baseline

- **Task:** `S00-03` (`CI, agent workflow and evidence baseline`)
- **Branch:** `feat/s00-03-ci-evidence` (branched from `feat/s00-02-pg-harness` `bff626c7ac947bdfed33a08f2ecec09ce7f3381f`)
- **Date:** `2026-12-02` (Asia/Saigon)
- **Model:** Gemini 4 Hydrogen (Medium)
- **Target Gates:** `P09.6` (`COMPLETE` / `ACCEPTED`), `P10.11` (`COMPLETE` / `ACCEPTED`), `P10.12` (`COMPLETE` / `ACCEPTED`), `P08.14` (`COMPLETE` / `ACCEPTED`)
- **Paid Provider Calls:** `0`

## Summary of Implemented Scope
1. **GitHub Actions Workflows (`.github/workflows/`, `P09.6`, `P10.11`, `P08.14`):**
   - Created `ci.yml`, `integration.yml`, `mobile.yml`, and `security.yml` and updated `.github/workflows/README.md`.
   - All workflows enforce top-level `permissions: contents: read`, `concurrency` cancel-in-progress per PR/ref, `actions/checkout` with `persist-credentials: false`, zero `pull_request_target`, zero `deploy-*.yml` / `release.yml`, zero production secrets, and full 40-character commit SHA pinning for all 8 verified actions.
   - `ci.yml` includes `affected-check`, `lint-and-typecheck`, `unit-and-smoke`, and a stable aggregate required status job `ci-required` (`if: always()`).
2. **Lint & Affected-Dependency Checks (`P09.6`, `P10.11`):**
   - Added exact-pinned ESLint packages (`eslint@10.16.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.74.0`, `globals@17.14.0`) and `eslint.config.mjs` covering `apps/{api,worker}/src`, `packages/database/src`, `tests`, `infra/scripts`, `tools`, and `scripts`.
   - Added scoped `pnpm-workspace.yaml` overrides (`@esbuild-kit/core-utils>esbuild: 0.25.12`, `archiver-utils>glob: >=13.0.7` resolving `15.0.0`, `glob>minimatch: >=11.0.10` resolving `11.0.10`) in Round 3 (`IR-S03-06`, commit `0235938`) to eliminate all 4 Medium OSV CVEs from `pnpm-lock.yaml`.
   - Added `scripts/check-affected.mjs` mapping workspace dependency edges (`packages/database` -> `apps/api`, `apps/worker`, `tests/integration`, `tests/security`, `tools/verify-compose-isolation.mjs`) with Vitest unit tests in `tests/unit/ci-and-evidence.spec.ts`.
3. **Evidence Schema Validator, `poc:*` Scripts, & Sample `NOT_RUN` Bundle (`P10.12`):**
   - Added `tools/validate_evidence.mjs` (`pnpm poc:validate`) and `tools/poc-cli.mjs` (`pnpm poc:run`, `pnpm poc:report`), failing honestly on unknown/unimplemented IDs and never returning placeholder green.
   - Added `poc-results/_template-not-run/` (`report.md`, `results.json`, `environment.json`, `metrics.json`) and positive/negative Vitest tests proving acceptance of valid bundles (`S00-01`, `S00-02`, `_template-not-run`) and rejection of fabricated `PASS` on `NOT_RUN`, missing criteria, broken evidence links/anchors, and secret leaks.
   - Updated `tools/validate_handoff.py` to enforce the 4 required workflows, 40-hex SHA pinning, `permissions: contents: read`, and absence of `pull_request_target` / `deploy-*` / `release.*`.

## Local Verification Results
- Post-Round 3 (`IR-S03-06`, commit `0235938`) local checks:
  - `pnpm lint`: **PASS** (`eslint .`, exit `0`).
  - `pnpm check:ts`: **PASS** (`apps/api`, `apps/worker`, `packages/database`, `tests/tsconfig.json`, exit `0`, rebuilding `@azync/database` before `tests/tsconfig.json`).
  - `pnpm test:unit`: **PASS** (`12/12`: `apps/api` `3/3`, `apps/worker` `2/2`, `packages/database` `2/2`, `tests/unit/ci-and-evidence.spec.ts` `5/5`, exit `0`).
  - `pnpm test:smoke`: **PASS** (`4/4` compiled ESM TAP tests, exit `0`).
  - `pnpm test:security`: **PASS** (`5/5` env & secret canary tests, exit `0`).
  - `pnpm test:integration`: **PASS** (`4/4` via Testcontainers `postgres:18.7`, exit `0`).
  - `drizzle-kit --help`: **PASS** (exit `0`).
  - `pnpm poc:validate`: **PASS** (validates `S00-01`, `S00-02`, `S00-03`, and `_template-not-run` with 0 errors, exit `0`).
  - `pnpm poc:report --id S00-02`: **PASS** (exit `0`).
  - `pnpm poc:run --id INVALID-99`: **FAIL as expected** (`ERROR: Unknown PoC gate or task ID "INVALID-99"`, exit `1`).
  - `python tools/validate_handoff.py`: **PASS** (`22` task cards, acyclic graph, `92` gate records, `22` LV mappings, `4` SHA-pinned workflows, exit `0`).

## Remote PR #23 Verification Results
- **Pull Request:** [`iamtichin/azync#23`](https://github.com/iamtichin/azync/pull/23) (`feat/s00-03-ci-evidence` -> `feat/s00-02-pg-harness`)
- **Green Runs on Commit `023593872f39a2f1504f1be11e140b8c8f599a66`** ([sanitized green log](logs/pr23-green-0235938.txt)):
  - **CI Run `46836019230` (SUCCESS):** `Affected Dependency Check` (`12s`), `Lint, Typecheck & Evidence Schema` (`37s`), `Unit & Built ESM Smoke` (`40s`), `ci-required` (`3s`).
  - **Security Run `46836019291` (SUCCESS):** `Workflow Supply-Chain & Evidence Linter` (`13s`), `Gitleaks Secret Scan` (`8s`), `OSV Dependency Vulnerability Scan` (`17s`, `0` CVEs), `Trivy Filesystem & Config Scan` (`25s`); artifact `gitleaks-results.sarif`.
  - **Integration Run `46836019305` (SUCCESS):** `PostgreSQL Integration, Compose Isolation & Security` (`1m25s`); artifact `integration-artifacts`.
  - **Mobile Run `46836019426` (SUCCESS):** `Flutter 3.47.7 Analyze, Test & Debug APK` (`5m20s`).
- **Deliberate Fail Probe (`P09.6`) on Temporary Commit `edfac6e771ae46f1173c5d7a22484e85e03dfca2`** ([sanitized fail log](logs/pr23-negative-probe-fail-46836957710.txt)):
  - Introduced unused variable `intentionalUnusedProbe` in `scripts/ci-negative-probe.mjs`.
  - **CI Run `46836957710` (FAILED cleanly):** `Lint, Typecheck & Evidence Schema` (`25s`, exit `1` on `no-unused-vars` / `@typescript-eslint/no-unused-vars`) and `ci-required` (`3s`, exit `1`, `lint-and-typecheck=failure`).
  - Immediately reverted in commit `b2e2a08`.

## First Failures & Resolutions (Preserved)
1. **`.tmp/**` scanned by `eslint .`:** Initial `pnpm lint` scanned untracked `.tmp/s00-01-*` directories (`12 errors`, exit `1`). Fixed by adding `'**/.tmp/**'` and `'ci-artifacts/**'` to `ignores` in `eslint.config.mjs`.
2. **`tests/tsconfig.json` `.mjs` imports:** Initial `pnpm check:ts` failed (`TS7016` / `TS7006`, exit `2`) on `tests/unit/ci-and-evidence.spec.ts` importing `.mjs` helpers. Fixed by enabling `"allowJs": true` in `tests/tsconfig.json` and adding explicit parameter types in `tests/unit/ci-and-evidence.spec.ts`.

## Per-Criterion Matrix
| Criterion ID | Expected | Actual | Result | Evidence path |
|---|---|---|---|---|
| `P09.6.local_ci_checks` | Local `pnpm lint`, `pnpm check:ts`, `pnpm test:unit`, and `pnpm test:smoke` pass with zero lint/type/test errors. | After Round 3 (`0235938`), all local checks (`lint`, `check:ts`, `test:unit` `12/12`, `test:smoke` `4/4`, `test:security` `5/5`, `test:integration` `4/4`, `drizzle-kit --help`, `poc:validate`, `validate_handoff.py`) exited `0`. | `PASS` | `report.md#local-verification-results` |
| `P09.6.remote_pr_pass_fail` | Live GitHub Actions PR on `iamtichin/azync` demonstrates meaningful pass and fail CI runs. | PR `#23` green on `023593872f39a2f1504f1be11e140b8c8f599a66` (CI `46836019230`, Security `46836019291`, Integration `46836019305`, Mobile `46836019426`); deliberate FAIL probe on `edfac6e771ae46f1173c5d7a22484e85e03dfca2` failed cleanly in CI `46836957710` (exit `1`), reverted in `b2e2a08`. | `PASS` | `report.md#remote-pr-23-verification-results` |
| `P10.11.affected_dependency_and_aggregate` | Shared package changes flag all dependents deterministically and `ci-required` enforces aggregate status. | `scripts/check-affected.mjs` unit tests (`3/3`) passed; PR `#23` `ci-required` passed (`3s`) on `0235938` and failed cleanly (`exit 1`) on `edfac6e`. | `PASS` | `report.md#remote-pr-23-verification-results` |
| `P10.12.evidence_validator_and_not_run` | Evidence validator accepts valid bundles (`S00-01`, `S00-02`, `_template-not-run`) and rejects fabricated/broken/leaked fixtures. | `pnpm poc:validate` exited `0` locally and in PR `#23` CI `46836019230`; negative Vitest cases (`5/5`) verified; sanitized artifacts uploaded. | `PASS` | `report.md#local-verification-results` |
| `P08.14.workflow_pinning_and_least_privilege` | Workflows declare `permissions: contents: read`, 40-char SHA pins, `persist-credentials: false`, zero `pull_request_target`/deploy/prod secrets. | `python tools/validate_handoff.py` (exit `0`) and PR `#23` Security `Workflow Supply-Chain & Evidence Linter` (`13s`) passed. | `PASS` | `report.md#local-verification-results` |
| `P08.14.remote_security_scanners` | Live GitHub Actions Gitleaks, OSV-Scanner, and Trivy scans run cleanly on PR. | PR `#23` Security run `46836019291` passed: Gitleaks (`8s`, `gitleaks-results.sarif`), OSV-Scanner (`17s`, `0` CVEs after `IR-S03-06`), Trivy (`25s`). | `PASS` | `report.md#remote-pr-23-verification-results` |

## Limitations and Remote Verification
- `iamtichin/azync` is a Private GitHub Free repository (`O-12`): server-side branch protection and required status check enforcement on `main` are unavailable (`HTTP 403`), so PR review, merge (including manual merge of PR `#23`), and promotion remain strictly manual for the human owner, and zero production credentials are stored in CI or agents.
- `O-02` follow-up lint pins (`eslint@10.16.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.74.0`, `globals@17.14.0`) and scoped `pnpm-workspace.yaml` overrides (`@esbuild-kit/core-utils>esbuild: 0.25.12`, `archiver-utils>glob: >=13.0.7` -> `15.0.0`, `glob>minimatch: >=11.0.10` -> `11.0.10`) are **ACCEPTED** for dev/CI scope (`OPEN_DECISIONS.md` addendum `2026-12-02T15:39+07:00`).
- **Human acceptance / date:** `ACCEPTED` (`S00-03` -> `DONE`; gates `P09.6`, `P10.11`, `P10.12`, `P08.14` -> `ACCEPTED` on `2026-12-02T15:39+07:00`, [owner-acceptance.md](owner-acceptance.md)).
