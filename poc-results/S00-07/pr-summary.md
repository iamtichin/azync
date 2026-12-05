# PR Summary — `S00-07` Source Rights and Discovery Extraction

- **Task / Gates:** `S00-07` (`P01`, `P02` — `execution: COMPLETE`, `decision: PENDING`)
- **Branch:** `feat/s00-07-job-discovery` (atop `origin/main` `082e6a3`)
- **Mode:** Ponytail `full` (`0` new external npm deps; `paidProviderCalls: 0`; zero live external calls; `apps/mobile/` untouched)

## Summary of Changes

- Added `@azync/job-discovery` (`packages/job-discovery/`): frozen 5-role/location Vietnamese IT query matrix, allowlisted `SourceRightsRegistry`, JSON-LD `JobPosting` + deterministic semantic HTML + `discovery-sandbox` browser extraction adapters, canonical URL/content-hash deduplication with provenance, separate `expired`/`blocked`/`missing` reporting, untrusted JD prompt-injection quarantine + `@azync/security` canary redaction, `PgJobDiscoveryRepository`, and `P01`/`P02` evaluators.
- Added Drizzle schema tables (`job_sources`, `discovery_runs`, `job_postings`, `job_observations`) and migration `packages/database/drizzle/0006_perpetual_princess_powerful.sql`.
- Wired `@azync/job-discovery` into `pnpm-workspace.yaml`, `package.json`, `pnpm-lock.yaml`, `eslint.config.mjs`, `tools/clean-dist.mjs`, and `scripts/check-affected.mjs`.
- Added 100-URL synthetic fixtures (`tests/fixtures/jobs/`), unit tests (`packages/job-discovery/src/job-discovery.spec.ts`, `tests/unit/s00-07-job-discovery.spec.ts`), security boundary tests (`tests/security/discovery-rights-ssrf-boundary.spec.ts`), and real Docker Chromium + Testcontainers `postgres:18.7` integration test (`tests/integration/s00-07-job-discovery.spec.ts`).
- Recorded PoC evidence under `poc-results/S00-07/` and updated `docs/poc/gate-register.json`, `docs/sprints/sprint-00/{backlog.json,backlog.csv,tasks/S00-07.md}` (`Status: REVIEW`), and `docs/execution/{CURRENT_TASK.md,PROJECT_STATUS.md,HANDOFF.md}`.

## Rollback Notes

- Revert `feat/s00-07-job-discovery` commit(s) and drop additive tables `job_observations`, `job_postings`, `discovery_runs`, `job_sources` if rolling back migration `0006_perpetual_princess_powerful.sql`.
