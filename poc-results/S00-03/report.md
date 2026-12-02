# S00-03 PoC Report — CI, Agent Workflow, and Evidence Baseline

- **Task:** `S00-03` (`CI, agent workflow and evidence baseline`)
- **Branch:** `feat/s00-03-ci-evidence` (branched from `feat/s00-02-pg-harness` `bff626c7ac947bdfed33a08f2ecec09ce7f3381f`)
- **Date:** `2026-12-02` (Asia/Saigon)
- **Model:** Gemini 4 Hydrogen (Medium)
- **Target Gates:** `P09.6` (`PARTIAL` / `PENDING`), `P10.11` (`PARTIAL` / `PENDING`), `P10.12` (`COMPLETE` / `PENDING`), `P08.14` (`PARTIAL` / `PENDING`)
- **Paid Provider Calls:** `0`

## Summary of Implemented Scope
1. **GitHub Actions Workflows (`.github/workflows/`, `P09.6`, `P10.11`, `P08.14`):**
   - Created `ci.yml`, `integration.yml`, `mobile.yml`, and `security.yml` and updated `.github/workflows/README.md`.
   - All workflows enforce top-level `permissions: contents: read`, `concurrency` cancel-in-progress per PR/ref, `actions/checkout` with `persist-credentials: false`, zero `pull_request_target`, zero `deploy-*.yml` / `release.yml`, zero production secrets, and full 40-character commit SHA pinning for all 8 verified actions.
   - `ci.yml` includes `affected-check`, `lint-and-typecheck`, `unit-and-smoke`, and a stable aggregate required status job `ci-required` (`if: always()`).
2. **Lint & Affected-Dependency Checks (`P09.6`, `P10.11`):**
   - Added exact-pinned ESLint packages (`eslint@10.16.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.74.0`, `globals@17.14.0`) and `eslint.config.mjs` covering `apps/{api,worker}/src`, `packages/database/src`, `tests`, `infra/scripts`, `tools`, and `scripts`.
   - Added `scripts/check-affected.mjs` mapping workspace dependency edges (`packages/database` -> `apps/api`, `apps/worker`, `tests/integration`, `tests/security`, `tools/verify-compose-isolation.mjs`) with Vitest unit tests in `tests/unit/ci-and-evidence.spec.ts`.
3. **Evidence Schema Validator, `poc:*` Scripts, & Sample `NOT_RUN` Bundle (`P10.12`):**
   - Added `tools/validate_evidence.mjs` (`pnpm poc:validate`) and `tools/poc-cli.mjs` (`pnpm poc:run`, `pnpm poc:report`), failing honestly on unknown/unimplemented IDs and never returning placeholder green.
   - Added `poc-results/_template-not-run/` (`report.md`, `results.json`, `environment.json`, `metrics.json`) and positive/negative Vitest tests proving acceptance of valid bundles (`S00-01`, `S00-02`, `_template-not-run`) and rejection of fabricated `PASS` on `NOT_RUN`, missing criteria, broken evidence links/anchors, and secret leaks.
   - Updated `tools/validate_handoff.py` to enforce the 4 required workflows, 40-hex SHA pinning, `permissions: contents: read`, and absence of `pull_request_target` / `deploy-*` / `release.*`.

## Local Verification Results
- `pnpm lint`: **PASS** (`eslint .`, exit `0`).
- `pnpm check:ts`: **PASS** (`apps/api`, `apps/worker`, `packages/database`, `tests/tsconfig.json`, exit `0`).
- `pnpm test:unit`: **PASS** (`12/12`: `apps/api` `3/3`, `apps/worker` `2/2`, `packages/database` `2/2`, `tests/unit/ci-and-evidence.spec.ts` `5/5`, exit `0`).
- `pnpm test:smoke`: **PASS** (`4/4` compiled ESM TAP tests, exit `0`).
- `pnpm test:security`: **PASS** (`5/5` env & secret canary tests, exit `0`).
- `pnpm poc:validate`: **PASS** (validates `S00-01`, `S00-02`, `S00-03`, and `_template-not-run` with 0 errors, exit `0`).
- `pnpm poc:report --id S00-02`: **PASS** (exit `0`).
- `pnpm poc:run --id INVALID-99`: **FAIL as expected** (`ERROR: Unknown PoC gate or task ID "INVALID-99"`, exit `1`).
- `python tools/validate_handoff.py`: **PASS** (`22` task cards, acyclic graph, `92` gate records, `22` LV mappings, `4` SHA-pinned workflows, exit `0`).

## First Failures & Resolutions (Preserved)
1. **`.tmp/**` scanned by `eslint .`:** Initial `pnpm lint` scanned untracked `.tmp/s00-01-*` directories (`12 errors`, exit `1`). Fixed by adding `'**/.tmp/**'` and `'ci-artifacts/**'` to `ignores` in `eslint.config.mjs`.
2. **`tests/tsconfig.json` `.mjs` imports:** Initial `pnpm check:ts` failed (`TS7016` / `TS7006`, exit `2`) on `tests/unit/ci-and-evidence.spec.ts` importing `.mjs` helpers. Fixed by enabling `"allowJs": true` in `tests/tsconfig.json` and adding explicit parameter types in `tests/unit/ci-and-evidence.spec.ts`.

## Per-Criterion Matrix
| Criterion ID | Expected | Actual | Result | Evidence path |
|---|---|---|---|---|
| `P09.6.local_ci_checks` | Local `pnpm lint`, `pnpm check:ts`, `pnpm test:unit`, and `pnpm test:smoke` pass with zero lint/type/test errors. | All 4 commands exited `0` locally (`12/12` unit, `4/4` smoke). | `PASS` | `report.md#local-verification-results` |
| `P09.6.remote_pr_pass_fail` | Live GitHub Actions PR on `iamtichin/azync` demonstrates meaningful pass and fail CI runs. | Not yet pushed/run remotely; deferred to Phase 6 authorized PR push. | `NOT_RUN` | `report.md#limitations-and-remote-verification` |
| `P10.11.affected_dependency_and_aggregate` | Shared package changes flag all dependents deterministically and `ci-required` enforces aggregate status. | `scripts/check-affected.mjs` unit tests (`3/3`) and `ci-required` (`if: always()`) implemented; remote PR check pending Phase 6. | `NOT_RUN` | `report.md#local-verification-results` |
| `P10.12.evidence_validator_and_not_run` | Evidence validator accepts valid bundles (`S00-01`, `S00-02`, `_template-not-run`) and rejects fabricated/broken/leaked fixtures. | `pnpm poc:validate` exited `0`; negative Vitest cases (`5/5`) verified rejection of fabricated `PASS`, missing criteria, broken links, and secret leaks. | `PASS` | `report.md#local-verification-results` |
| `P08.14.workflow_pinning_and_least_privilege` | Workflows declare `permissions: contents: read`, 40-char SHA pins, `persist-credentials: false`, zero `pull_request_target`/deploy/prod secrets. | `python tools/validate_handoff.py` verified all 4 workflows locally (exit `0`). | `PASS` | `report.md#local-verification-results` |
| `P08.14.remote_security_scanners` | Live GitHub Actions Gitleaks, OSV-Scanner, and Trivy scans run cleanly on PR. | Deferred to Phase 6 authorized PR push on `iamtichin/azync`. | `NOT_RUN` | `report.md#limitations-and-remote-verification` |

## Limitations and Remote Verification
- Live GitHub Actions PR execution (`P09.6`, `P10.11`, `P08.14` remote runs, including deliberate failing check and sanitized artifact upload) is deferred to Phase 6 authorized PR push on `iamtichin/azync`.
- `iamtichin/azync` is a Private GitHub Free repository (`O-12`): server-side branch protection on `main` is unavailable (`HTTP 403`), so PR review, merge, and promotion remain strictly manual for the human owner.
- Proposed `O-02` follow-up lint pins (`eslint@10.16.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.74.0`, `globals@17.14.0`) await owner review.
- **Human acceptance / date:** `PENDING`.
