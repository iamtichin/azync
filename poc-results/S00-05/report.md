# S00-05 Durable Jobs and Scheduler — PoC Report

- **Task:** `S00-05` (`Durable jobs and scheduler`, `Status: DONE`)
- **Branch / Base:** `feat/s00-05-durable-jobs` (base `main` `76e0f49`, HEAD `92a4f60`, PR `#28` 10/10 PASS merged `7e7b84a`)
- **Gates:** `P04` (`Q01`–`Q10`), `P10.10`, `P08.2`, `P08.10` (`S00-05` scope) — all `execution: COMPLETE`, `decision: ACCEPTED` on `2026-12-03T16:22+07:00` ([owner-acceptance.md](owner-acceptance.md))
- **Budget & Data:** `paidProviderCalls: 0`, synthetic Testcontainers `postgres:18.7` (`seed: 20261202`), zero live providers or real user data.
- **Accepted `O-02` Follow-Up Pin:** `pg-boss@12.40.1` (Node `24.18.0`, `pg@8.23.1`, `@opentelemetry/api@1.10.0`; `ACCEPTED` `2026-12-03T16:22+07:00`).

## Architecture & Implementation Summary

1. **PostgreSQL Schema, Non-Owner Roles & Migration (`packages/database/`):**
   - Added `job_runs`, `job_checkpoints`, `schedule_definitions`, `schedule_occurrences`, and `rate_limit_buckets` in [schema.ts](../../packages/database/src/schema.ts) and generated Drizzle migration [0002_amusing_colossus.sql](../../packages/database/drizzle/0002_amusing_colossus.sql).
   - Updated [roles.ts](../../packages/database/src/roles.ts) with `pgboss` schema creation under `migrator`, `grantPgbossRuntimePrivileges`, and `migratePgbossSchema` enforcing `migrator`-only DDL (`api_runtime` and `worker_runtime` remain `NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS`).

2. **`@azync/jobs` (`packages/jobs/`):**
   - **Q01 (`fromDrizzle` + `pg-boss@12.40.1`):** `enqueueJobRun` and `sendJobRunInTransaction` pass `fromDrizzle(tx, sql)` to `boss.send(...)` inside `db.transaction`, committing or rolling back `job_runs` + `pgboss.job` atomically with zero orphaned queue messages.
   - **Q02 / Q03 (Daily IANA Scheduler):** `computeNextDailyRunUtc` handles IANA timezones (including `America/New_York` DST spring-forward/fall-back and `Asia/Ho_Chi_Minh`) stored in UTC; `evaluateDueSchedules` coalesces missed intervals to the single latest eligible candidate (`coalescedFromCount`), deduplicates via unique `(scheduleId, occurrenceKey)`, and `triggerManualScheduleRun` blocks concurrent active schedule overlap with `VERSION_CONFLICT`.
   - **Q04 / Q06 / P10.10 (Fenced Leases & Crash Recovery):** `acquireLease`, `renewLease`, `checkpointStep`, `completeJobRun`, and `reclaimExpiredLeases` enforce `leaseToken` + `version` fencing (`SafeAppError('VERSION_CONFLICT', ...)` on zombie workers) and idempotent `job_checkpoints`.
   - **Q05 / P08.10 (Wait/Resume & Consent/Approval Fencing):** `transitionToWaiting`, `approveJobRun`, `resumeJobRun`, `revokeAccountConsent`, and `assertExecutionAuthorized` enforce cross-account `NOT_FOUND`, stale `approvalVersion` `VERSION_CONFLICT`, consent revocation `FORBIDDEN`, and pause-future-only semantics.
   - **Q07 / P08.2 (Rate/Body Limits & Durable Budget Abuse):** `validateJobPayloadAllowlist` enforces byte-size limits (`413 VALIDATION_FAILED`), strict ID/version allowlist, forbidden raw key rejection, and secret-canary/PII rejection; `enforceRateLimit` uses atomic `rate_limit_buckets`; `PgUsageLedgerRepository` enforces durable quota.
   - **Q08 / Q09 / Q10:** `BoundedConcurrencyPool` enforces semaphore limits; `JobTempWorkspace` isolates `<tempRoot>/<accountId>/<jobRunId>/` rejecting traversal and cross-account access (`FORBIDDEN`); `collectJobMetrics` reports queue stats, PG pool counts, active leases, and process RSS/CPU.

## Local Verification Results

- `pnpm check` -> EXIT `0` (`eslint .`, `tsc --noEmit` across all 7 TS packages + `tests/`, `flutter 3.47.7 analyze`).
- `pnpm test:unit` -> EXIT `0` (`40/40` total: `packages/jobs` `4/4`, `packages/browser-sandbox` `3/3`, `packages/database` `2/2`, `packages/security` `3/3`, `packages/observability` `2/2`, `apps/api` `3/3`, `apps/worker` `2/2`, root `tests/unit` `21/21` including `s00-05-durable-jobs.spec.ts` `4/4`).
- `pnpm test:smoke` -> EXIT `0` (`4/4` compiled ESM smoke tests).
- `pnpm test:security` -> EXIT `0` (`14/14` across 4 files including `jobs-budget-consent-boundary.spec.ts` `4/4`).
- `pnpm test:integration` -> EXIT `0` (`22/22` across 4 files on Testcontainers `postgres:18.7`, including `s00-05-durable-jobs.spec.ts` `10/10`).
- `git diff --check` -> EXIT `0`; `docker ps -a` -> clean.

## Limitations & Next Steps

- Executed against local Testcontainers `postgres:18.7` with synthetic accounts and controlled clock (`paidProviderCalls: 0`).
- Selective RLS (`S00-15`), HTTP-layer `Throttler` wiring, and `O-02` follow-up acceptance for `pg-boss@12.40.1` remain downstream / pending owner decision.
