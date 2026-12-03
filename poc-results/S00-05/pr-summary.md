# PR Summary — `S00-05` (`Durable jobs and scheduler`)

- **Task:** `S00-05` (`Status: DONE` — Phase 9 owner acceptance recorded `2026-12-03T16:22+07:00`, [owner-acceptance.md](owner-acceptance.md); PR `#28` 10/10 PASS on `92a4f60`: `CI` `47073611913`, `Integration` `47073611914`, `Security` `47073611904`, `Mobile` `47073611237`, merged `7e7b84a`)
- **Branch:** `feat/s00-05-durable-jobs` (base `main` `76e0f49`, merged at `7e7b84a`)
- **Gates:** `P04` (`Q01`–`Q10`), `P10.10`, `P08.2`, `P08.10` (`S00-05` scope) — all `COMPLETE` / `ACCEPTED`
- **Accepted `O-02` Follow-Up Pin:** `pg-boss@12.40.1` (`2026-12-03T16:22+07:00`)

## Summary of Changes
- `packages/database/`: Added `job_runs`, `job_checkpoints`, `schedule_definitions`, `schedule_occurrences`, `rate_limit_buckets` + Drizzle migration `0002_amusing_colossus.sql`, and `migrator`-only `pgboss` schema migration/grant helpers in `roles.ts`.
- `packages/jobs/` (`@azync/jobs`): Implemented `pg-boss@12.40.1` transactional `fromDrizzle` enqueue (`Q01`), IANA DST daily scheduler with coalescing & manual overlap prevention (`Q02`–`Q03`), fenced leases/heartbeats/checkpoints/zombie rejection (`Q04`, `Q06`, `P10.10`), wait/resume & approval/consent fencing (`Q05`, `P08.10`), payload allowlist/rate-limit/budget enforcement (`Q07`, `P08.2`), bounded concurrency (`Q08`), isolated job temp workspace (`Q09`), and pool/lag/RSS/CPU metrics (`Q10`).
- `apps/worker/`: Re-exported worker job runtime helpers in `apps/worker/src/jobs.ts`.
- `tests/`: Added unit, security, and Testcontainers `postgres:18.7` integration tests (`s00-05-durable-jobs.spec.ts`, `jobs-budget-consent-boundary.spec.ts`).

## Verification & Rollback
- Verified: `pnpm check`, `pnpm test:unit` (`40/40`), `pnpm test:smoke` (`4/4`), `pnpm test:security` (`14/14`), `pnpm test:integration` (`22/22`), `pnpm poc:validate` (`7` bundles / `28` files), `python tools/validate_handoff.py` (`22` cards / `92` gates), `git diff --check`.
- Rollback: Revert `feat/s00-05-durable-jobs` changes (drop `packages/jobs/`, revert `packages/database/drizzle/0002_amusing_colossus.sql`, `schema.ts`, `roles.ts`, and workspace wiring).
