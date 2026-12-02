# PR Summary — S00-03 CI, Agent Workflow, and Evidence Baseline

- **Task:** `S00-03` (`DONE` — owner acceptance recorded `2026-12-02T15:39+07:00`, [owner-acceptance.md](owner-acceptance.md))
- **Branch:** `feat/s00-03-ci-evidence` (base: `feat/s00-02-pg-harness` `bff626c7ac947bdfed33a08f2ecec09ce7f3381f`)
- **Target Gates:**
  - `P09.6` (`COMPLETE` / `ACCEPTED` — local checks + live PR `#23` green runs and deliberate FAIL probe `46836957710` on `edfac6e`, reverted in `b2e2a08`)
  - `P10.11` (`COMPLETE` / `ACCEPTED` — `scripts/check-affected.mjs` + live PR `#23` `ci-required` aggregate job pass & fail)
  - `P10.12` (`COMPLETE` / `ACCEPTED` — evidence validator, `poc:*` CLI, `_template-not-run`, positive/negative tests, and sanitized PR `#23` artifacts)
  - `P08.14` (`COMPLETE` / `ACCEPTED` — 4 SHA-pinned least-privilege workflows + live PR `#23` Security runs: Workflow Linter, Gitleaks, OSV-Scanner `0` CVEs, Trivy)
- **Paid Provider Calls:** `0`

## Summary of Changes
1. **GitHub Actions Workflows (`.github/workflows/`):**
   - `ci.yml`: `affected-check`, `lint-and-typecheck`, `unit-and-smoke`, and stable aggregate status job `ci-required` (`if: always()`).
   - `integration.yml`: `tests/security`, `tests/integration` (Testcontainers `postgres:18.7`), `tools/verify-compose-isolation.mjs`, and sanitized artifact upload (`retention-days: 7`).
   - `mobile.yml`: pinned Flutter `3.47.7`, `tools/check-flutter-version.mjs`, `pub get`, `analyze`, `test`, `build apk --debug` (no signing credentials).
   - `security.yml`: Gitleaks (`fetch-depth: 0`), OSV-Scanner (`pnpm-lock.yaml`), Trivy fs/misconfig/secret scan, and workflow/evidence supply-chain linter.
   - All workflows use top-level `permissions: contents: read`, `persist-credentials: false`, verified 40-char commit SHAs, zero `pull_request_target`, zero `deploy-*.yml` / `release.yml`, and zero prod secrets (`O-12` Private GitHub Free fallback).
2. **Lint, Affected Dependency Check & Scoped Overrides (`O-02` Proposal):**
   - Added `eslint.config.mjs` with exact-pinned `eslint@10.16.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.74.0`, `globals@17.14.0`.
   - Added `pnpm-workspace.yaml` scoped overrides (`@esbuild-kit/core-utils>esbuild: 0.25.12`, `archiver-utils>glob: >=13.0.7` -> `15.0.0`, `glob>minimatch: >=11.0.10` -> `11.0.10`) in Round 3 (`IR-S03-06`, commit `0235938`) to clear all 4 Medium OSV CVEs.
   - Added `scripts/check-affected.mjs` and Vitest unit tests in `tests/unit/ci-and-evidence.spec.ts`.
3. **Evidence Validator & `NOT_RUN` Template:**
   - Added `tools/validate_evidence.mjs` (`pnpm poc:validate`), `tools/poc-cli.mjs` (`pnpm poc:run`, `pnpm poc:report`), and `poc-results/_template-not-run/`.
   - Updated `tools/validate_handoff.py` with strict workflow SHA/permission/trigger validation.

## Verification Evidence
- **Local (post-Round 3 `0235938`):** `pnpm lint` (exit `0`), `pnpm check:ts` (exit `0`), `pnpm test:unit` (`12/12`, exit `0`), `pnpm test:smoke` (`4/4`, exit `0`), `pnpm test:security` (`5/5`, exit `0`), `pnpm test:integration` (`4/4` via Testcontainers, exit `0`), `drizzle-kit --help` (exit `0`), `pnpm poc:validate` (exit `0`), `pnpm poc:report --id S00-02` (exit `0`), `pnpm poc:run --id INVALID-99` (expected exit `1`), `python tools/validate_handoff.py` (exit `0`).
- **Live PR `#23` (`https://github.com/iamtichin/azync/pull/23`, `feat/s00-03-ci-evidence -> feat/s00-02-pg-harness`):**
  - Green runs on `023593872f39a2f1504f1be11e140b8c8f599a66`: CI `46836019230` (Affected `12s`, Lint/TS/Evidence `37s`, Unit/Smoke `40s`, `ci-required` `3s`), Security `46836019291` (Workflow Linter `13s`, Gitleaks `8s`, OSV-Scanner `17s`, Trivy `25s`, artifact `gitleaks-results.sarif`), Integration `46836019305` (`1m25s`, artifact `integration-artifacts`), Mobile `46836019426` (`5m20s`).
  - Deliberate FAIL probe (`P09.6`) on temporary commit `edfac6e771ae46f1173c5d7a22484e85e03dfca2` (`scripts/ci-negative-probe.mjs`): CI `46836957710` FAILED cleanly (`Lint, Typecheck & Evidence Schema` `25s` exit `1`, `ci-required` exit `1`), reverted in `b2e2a08`.

## Limitations & Rollback
- `iamtichin/azync` is Private GitHub Free (`O-12`): server-side branch protection on `main` is unavailable (`HTTP 403`), so PR review, merge (including manual merge of PR `#23`), and promotion remain strictly manual for the human owner. Owner acceptance (`DONE` / `ACCEPTED` for all 4 gates and `O-02` follow-up pins/overrides) is recorded in [owner-acceptance.md](owner-acceptance.md) (`2026-12-02T15:39+07:00`).
- **Rollback:** Revert `feat/s00-03-ci-evidence` commits or remove `.github/workflows/*.yml`, `eslint.config.mjs`, `scripts/check-affected.mjs`, `tools/validate_evidence.mjs`, `tools/poc-cli.mjs`, `poc-results/_template-not-run/`, and the scoped `pnpm-workspace.yaml` overrides.
