# PR Summary — S00-03 CI, Agent Workflow, and Evidence Baseline

- **Task:** `S00-03` (`REVIEW`)
- **Branch:** `feat/s00-03-ci-evidence` (base: `feat/s00-02-pg-harness` `bff626c7ac947bdfed33a08f2ecec09ce7f3381f`)
- **Target Gates:**
  - `P09.6` (`PARTIAL` / `PENDING` — local checks passed; remote PR pass/fail run pending Phase 6)
  - `P10.11` (`PARTIAL` / `PENDING` — `scripts/check-affected.mjs` + `ci-required` aggregate job; remote PR run pending Phase 6)
  - `P10.12` (`COMPLETE` / `PENDING` — evidence validator, `poc:*` CLI, `_template-not-run`, and positive/negative tests passed)
  - `P08.14` (`PARTIAL` / `PENDING` — 4 SHA-pinned least-privilege workflows validated locally; remote scanners pending Phase 6)
- **Paid Provider Calls:** `0`

## Summary of Changes
1. **GitHub Actions Workflows (`.github/workflows/`):**
   - `ci.yml`: `affected-check`, `lint-and-typecheck`, `unit-and-smoke`, and stable aggregate status job `ci-required` (`if: always()`).
   - `integration.yml`: `tests/security`, `tests/integration` (Testcontainers `postgres:18.7`), `tools/verify-compose-isolation.mjs`, and sanitized artifact upload (`retention-days: 7`).
   - `mobile.yml`: pinned Flutter `3.47.7`, `tools/check-flutter-version.mjs`, `pub get`, `analyze`, `test`, `build apk --debug` (no signing credentials).
   - `security.yml`: Gitleaks (`fetch-depth: 0`), OSV-Scanner (`pnpm-lock.yaml`), Trivy fs/misconfig/secret scan, and workflow/evidence supply-chain linter.
   - All workflows use top-level `permissions: contents: read`, `persist-credentials: false`, verified 40-char commit SHAs, zero `pull_request_target`, zero `deploy-*.yml` / `release.yml`, and zero prod secrets (`O-12` Private GitHub Free fallback).
2. **Lint & Affected Dependency Check:**
   - Added `eslint.config.mjs` with exact-pinned `eslint@10.16.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.74.0`, `globals@17.14.0` (proposed `O-02` follow-up).
   - Added `scripts/check-affected.mjs` and Vitest unit tests in `tests/unit/ci-and-evidence.spec.ts`.
3. **Evidence Validator & `NOT_RUN` Template:**
   - Added `tools/validate_evidence.mjs` (`pnpm poc:validate`), `tools/poc-cli.mjs` (`pnpm poc:run`, `pnpm poc:report`), and `poc-results/_template-not-run/`.
   - Updated `tools/validate_handoff.py` with strict workflow SHA/permission/trigger validation.

## Verification Evidence
- `pnpm lint` (exit `0`), `pnpm check:ts` (exit `0`), `pnpm test:unit` (`12/12`, exit `0`), `pnpm test:smoke` (`4/4`, exit `0`), `pnpm test:security` (`5/5`, exit `0`), `pnpm poc:validate` (exit `0`), `pnpm poc:report --id S00-02` (exit `0`), `pnpm poc:run --id INVALID-99` (expected exit `1`), `python tools/validate_handoff.py` (exit `0`).

## Limitations & Rollback
- Remote GitHub Actions PR pass/fail verification (`P09.6`, `P10.11`, `P08.14`) awaits Phase 6 authorized PR push on `iamtichin/azync`.
- **Rollback:** Revert `feat/s00-03-ci-evidence` commits or remove `.github/workflows/*.yml`, `eslint.config.mjs`, `scripts/check-affected.mjs`, `tools/validate_evidence.mjs`, `tools/poc-cli.mjs`, and `poc-results/_template-not-run/`.
