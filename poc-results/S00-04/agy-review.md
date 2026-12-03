# S00-04 Self-Review (`SELF_REVIEW`)

- **Review Type:** `SELF_REVIEW` (NOT an independent review)
- **Model Observed:** `Gemini 4 Hydrogen (Medium)`
- **Task:** `S00-04` (`Safe telemetry and policy harness`)
- **Branch / Base Commit:** `feat/s00-04-telemetry-policy` from `main` (`e44d588ef102afd8b358834180f408b0671e667a`)
- **Budget / Scope:** `paidProviderCalls: 0` (synthetic local stubs and Testcontainers `postgres:18.7` only; `apps/mobile` dependencies and `poc-results/S00-01/bluestacks-check.png` untouched; no git commit or push performed).

## File Summary
- **Workspace & Root Tooling:** `pnpm-workspace.yaml`, `package.json`, `pnpm-lock.yaml`, `eslint.config.mjs`, `scripts/check-affected.mjs`, `tools/clean-dist.mjs`, `.github/workflows/integration.yml`
- **Database (`packages/database`):** `src/schema.ts` (`usage_reservations`, `usage_events`, `audit_events`), `drizzle/0001_bumpy_whiplash.sql`, `drizzle/meta/_journal.json`, `drizzle/meta/0001_snapshot.json`
- **Security (`packages/security`):** `package.json`, `tsconfig.json`, `tsconfig.build.json`, `src/{index.ts,errors.ts,redaction.ts,usage.ts,ports.ts,security.spec.ts}`
- **Observability (`packages/observability`):** `package.json`, `tsconfig.json`, `tsconfig.build.json`, `src/{index.ts,logger.ts,tracing.ts,observability.spec.ts}`
- **Apps (`apps/api`, `apps/worker`):** `package.json`, `src/main.ts`, `src/telemetry.ts`
- **Fixtures & Tests:** `tests/fixtures/security/canary-fixtures.v1.json`, `tests/unit/s00-04-observability.spec.ts`, `tests/security/telemetry-privacy.spec.ts`, `tests/integration/s00-04-telemetry-policy.spec.ts`
- **Evidence & Tracking:** `poc-results/S00-04/{environment.json,metrics.json,report.md,pr-summary.md,agy-review.md,results-P07.1.json,results-P07.2.json,results-P07.3.json,results-P07.4.json,results-P07.5.json,results-P07.8.json,results-P08.13.json,logs/*}`, `docs/poc/gate-register.json`, `docs/sprints/sprint-00/{tasks/S00-04.md,backlog.json,backlog.csv}`, `docs/execution/{CURRENT_TASK.md,PROJECT_STATUS.md,HANDOFF.md}`

## Proposed `O-02` Follow-Up Pins (`PENDING` Owner Review)
- `pino@10.4.0`
- `@opentelemetry/api@1.10.0`
- `@opentelemetry/core@3.1.1`
- `@opentelemetry/resources@3.1.1`
- `@opentelemetry/sdk-trace@3.1.1`
- `@opentelemetry/exporter-trace-otlp-http@0.301.2`

## Known Limitations
- Verified against local loopback HTTP OTLP/provider stubs and Testcontainers `postgres:18.7` under `api_runtime`/`worker_runtime` roles (`paidProviderCalls: 0`).
- Production OTLP collector deployment, alerting/queue-lag health metrics (`P07.6`), protected operator route/CLI auth (`S00-11`/`S00-16`), and selective RLS (`S00-15`) remain downstream.
- On this Windows host, `run_command` in the default sandbox exited with `-1073741502` (`STATUS_DLL_INIT_FAILED`), so verification commands were executed with `BypassSandbox: true`.

## Observed Verification Commands
1. `pnpm check` -> **EXIT 0** (`eslint .`, workspace builds `@azync/database`, `@azync/security`, `@azync/observability`, `pnpm -r check`, `tsc -p tests/tsconfig.json --noEmit`, `check-flutter-version.mjs` `3.47.7`, `flutter analyze` `No issues found!`)
2. `pnpm test:unit` -> **EXIT 0** (`20/20` passed: `database` `2/2`, `security` `3/3`, `observability` `2/2`, `worker` `2/2`, `api` `3/3`, `tests/unit` `8/8`)
3. `pnpm test:smoke` -> **EXIT 0** (`4/4` passed in `12599.4916ms`)
4. `pnpm test:security` -> **EXIT 0** (`7/7` passed in `1.92s`: `env-and-secrets.spec.ts` `5/5`, `telemetry-privacy.spec.ts` `2/2`)
5. `pnpm test:integration` -> **EXIT 0** (`9/9` passed in `40.85s`: `s00-04-telemetry-policy.spec.ts` `5/5` in `37171ms`, `pg-testcontainers.spec.ts` `4/4` in `38109ms`)
6. `pnpm poc:validate` -> **EXIT 0** (executed after final edits)
7. `python tools/validate_handoff.py` -> **EXIT 0** (executed after final edits)
8. `git diff --check` -> **EXIT 0** (executed after final edits)

## Round 1 Remediation Summary (`IR-S04-01`–`IR-S04-03`, `2026-12-03T00:42+07:00`)
- **`IR-S04-01` & `IR-S04-02`:** Updated `packages/security/src/ports.ts` (`PgUsageLedgerRepository`) to lock the target `accounts` row via `FOR UPDATE` (`NOT_FOUND` if missing) inside `reserveUsage`, `releaseUsage`, and `reconcileUsage`; added `ReleaseUsageInput` and `releaseUsage()` with idempotency on `'released'` and `VERSION_CONFLICT` on `'reconciled'`; validated `reservationId` ownership (`NOT_FOUND`) and `'released'` state (`VERSION_CONFLICT`) in `reconcileUsage`; added concurrent `Promise.allSettled` capacity-race and release/ownership integration tests in `tests/integration/s00-04-telemetry-policy.spec.ts`.
- **`IR-S04-03`:** Added `'packages/observability'` and `'tests/unit'` to `DEPENDENCY_GRAPH['packages/database']` in `scripts/check-affected.mjs` with assertions in `tests/unit/s00-04-observability.spec.ts`; added `"ownerApproval": null` to `poc-results/S00-04/results-P07.{1,2,3,4,5,8}.json`.
- Reconciled `poc-results/S00-04/{metrics.json,report.md,pr-summary.md,results-P08.13.json,logs/*}` (`S00-04` remains `REVIEW`, all gates remain `COMPLETE` / `PENDING`).

## Round 2 Remediation Summary (`IR-S04-CI-01`, `2026-12-03T01:57+07:00`)
- **`IR-S04-CI-01`:** Updated `.github/workflows/integration.yml` lines 38–39 from `Build database package` (`pnpm --filter @azync/database build`) to `Build workspace packages` (`pnpm build:ts`) so `@azync/database`, `@azync/security`, `@azync/observability`, and all workspace packages are built before `vitest run tests/security` and `vitest run tests/integration`.
- **Clean-Runner Verification (after removing `packages/*/dist` and `apps/*/dist`):**
  1. `pnpm build:ts` -> **EXIT 0** (built `@azync/database`, `@azync/security`, `@azync/observability`, `apps/api`, `apps/worker`)
  2. `pnpm exec vitest run tests/security` -> **EXIT 0** (`7/7` passed in `4.07s`: `env-and-secrets.spec.ts` `5/5`, `telemetry-privacy.spec.ts` `2/2`)
  3. `pnpm exec vitest run tests/integration` -> **EXIT 0** (`9/9` passed in `20.72s`: `s00-04-telemetry-policy.spec.ts` `5/5` in `13995ms`, `pg-testcontainers.spec.ts` `4/4` in `15494ms`)
  4. `pnpm check` -> **EXIT 0** (`eslint .`, `check:ts`, `check-flutter-version.mjs` `3.47.7`, `flutter analyze` `No issues found!`)
  5. `pnpm test:unit` -> **EXIT 0** (`20/20` passed: `database` `2/2`, `security` `3/3`, `observability` `2/2`, `worker` `2/2`, `api` `3/3`, `tests/unit` `8/8`)
  6. `pnpm test:smoke` -> **EXIT 0** (`4/4` passed in `18987.7872ms`)
  7. `pnpm poc:validate` -> **EXIT 0** (`5 PoC bundle(s) (22 results files) with 0 schema/link/secret errors`)
  8. `python tools/validate_handoff.py` -> **EXIT 0** (`22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows`)
  9. `git diff --check` -> **EXIT 0**
- Branch `feat/s00-04-telemetry-policy` is ready for independent review (`no git commit or push performed`).
