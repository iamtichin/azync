# `SELF_REVIEW` — `S00-05` (`Durable jobs and scheduler`)

- **Reviewer Role:** `SELF_REVIEW` (implementing agent `agy`, **Gemini 4 Hydrogen (Medium)**)
- **Branch / Base:** `feat/s00-05-durable-jobs` (base `main` `76e0f49`)
- **Date:** `2026-12-03T15:02+07:00` (Asia/Saigon)
- **Independent Review Status:** `ROUND_1_REMEDIATED` (Round 1 findings `IR-S05-01`..`IR-S05-04` fixed and re-verified; awaiting Round 2 independent re-review and Phase 9 owner acceptance)

## Scope & Safety Checklist
- [x] `paidProviderCalls: 0`; zero external API calls, zero real user data, synthetic accounts (`acct_alpha`, `acct_beta`) and Testcontainers `postgres:18.7` only.
- [x] `apps/mobile` untouched (`O-01` `PENDING`); `poc-results/S00-01/bluestacks-check.png` and `Azync_Final_Handoff/` untouched.
- [x] Non-owner `api_runtime` and `worker_runtime` roles verified `NOSUPERUSER` and denied DDL on `pgboss` schema (`CREATE TABLE`, `DROP TABLE`); only `migrator` creates/migrates `pgboss` schema and queues.
- [x] `pg-boss@12.40.1` `fromDrizzle(tx, sql)` adapter verified cleanly against `drizzle-orm@0.45.4` + `pg@8.23.1` + `postgres:18.7` (both atomic commit and rollback with 0 orphaned queue messages).
- [x] `O-02` follow-up pin proposal recorded for `pg-boss@12.40.1` (`PENDING` owner acceptance).

## First Failures Preserved
1. `packages/jobs/src/pgboss.ts`: Initial `tsc` failed with `TS2769` because `pollingIntervalSeconds` is a `WorkOptions` field rather than `ConstructorOptions` in `pg-boss@12.40.1`. Removed from `ConstructorOptions`.
2. `tests/integration/s00-05-durable-jobs.spec.ts`: Initial `tsc` failed with `TS2307` importing `PgBoss` directly from `'pg-boss'` in root `tests/`. Re-exported `type PgBoss` from `@azync/jobs`.
3. `tests/security/jobs-budget-consent-boundary.spec.ts`: Initial run failed on `canaries.canaries` (actual fixture key is `canaries.cases`) and then revealed `canary-email-pii` was not rejected by `assertNoSecretCanaries` alone; added `redactSensitiveString(serialized) !== serialized` guard in `packages/jobs/src/payload.ts` so PII/emails are also rejected.

## Round 1 Remediation (`IR-S05-01` through `IR-S05-04`)
- `IR-S05-01`: Moved `enforceRateLimit(tx, ...)` and `PgUsageLedgerRepository.reserveUsageInTx(tx, ...)` inside `enqueueJobRun`'s `db.transaction` after the idempotent `existing` lookup (`packages/jobs/src/runs.ts`, `packages/jobs/src/rate-limit.ts`, `packages/security/src/ports.ts`). Added integration test verifying rolled-back `enqueueJobRun` commits 0 rows to `rate_limit_buckets`, `usage_reservations`, and `job_runs`.
- `IR-S05-02`: Fixed `BoundedConcurrencyPool.release()` (`packages/jobs/src/concurrency.ts`) to transfer the active slot atomically to the woken waiter without decrementing `activeCount`, preventing newcomer slot theft. Added deterministic unit test in `tests/unit/s00-05-durable-jobs.spec.ts` (`maxObservedConcurrency === 1`).
- `IR-S05-03`: Fixed `pauseSchedule` to increment `version` (`sql`${scheduleDefinitions.version} + 1``), updated `evaluateDueSchedules` to jump near `input.now` for multi-day/multi-year gaps while preserving exact DST/local-time coalescing, and replaced the historical `inArray` lookup in `triggerManualScheduleRun` with an `innerJoin` on active `job_runs` statuses (`packages/jobs/src/scheduler.ts`). Added integration test verifying >400-day gap coalescing and `pauseSchedule` version increment.
- `IR-S05-04`: Added integration test in `tests/integration/s00-05-durable-jobs.spec.ts` proving real `pg-boss` delivery -> `acquireLease` + `completeJobRun` -> simulated crash before `workerBoss.complete` -> queue redelivery triggers `SafeAppError('TASK_TERMINAL', ...)` with 0 duplicate logical commits.

## CI Remediation (`IR-S05-CI-01`)
- `IR-S05-CI-01`: Updated `.gitleaks.toml` (gitleaks v8.24.3) to use singular `[allowlist]` (`condition = "AND"`, `regexTarget = "secret"`; top-level `[[allowlists]]` is ignored by v8.24.3 for `generic-api-key`) covering both:
  1. Existing S00-01 OpenAPI SHA-256 checksum in `^poc-results/S00-01/metrics\.json$` (`^B134328D04DE911B987296984FF1A8C184369E0DEC873587E89A2A1F082379E5$`).
  2. Synthetic test `idempotencyKey` literals in `^tests/integration/s00-05-durable-jobs\.spec\.ts$` (`^(p10_fault_key|q05_approval_key)$`) falsely flagged by `generic-api-key` in commit `990745f` (PR #28).

## Commands Executed After Final Edit
- `pnpm check` -> EXIT `0`
- `pnpm test:unit` -> EXIT `0` (`40/40` total: `packages/browser-sandbox` `3/3`, `packages/database` `2/2`, `packages/security` `3/3`, `packages/observability` `2/2`, `packages/jobs` `4/4`, `apps/api` `3/3`, `apps/worker` `2/2`, root `tests/unit` `21/21` including `s00-05-durable-jobs.spec.ts` `4/4`)
- `pnpm test:smoke` -> EXIT `0` (`4/4`)
- `pnpm test:security` -> EXIT `0` (`14/14`)
- `pnpm test:integration` -> EXIT `0` (`22/22` across 4 files on Testcontainers `postgres:18.7`, including `s00-05-durable-jobs.spec.ts` `10/10`)
- `pnpm poc:validate` -> EXIT `0` (`PASS: validated 7 PoC bundle(s) (28 results files) with 0 schema/link/secret errors.`)
- `python tools/validate_handoff.py` -> EXIT `0` (`PASS: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows. Documentation integrity only; gate outcomes require owner review.`)
- `git diff --check` -> EXIT `0`; `docker ps -a` -> clean (0 test/sandbox containers remaining)
