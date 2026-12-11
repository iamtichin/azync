# S00-16 — Observability, Integrated Acceptance & Quality Report

- **Task:** `S00-16` (`P07.6`, `P07.7`, `P07.8`, `P10.4`, `P10.7`)
- **Branch:** `feat/s00-16-observability-acceptance`
- **Base Commit:** `bee1c02`
- **Decision Status:** `PENDING` (owner review required; `B-22` Option A: `0` new external npm deps, `paidProviderCalls: 0`)

## Scope Implemented

1. **Low-cardinality Metrics, Alerts, & Health/Readiness (`packages/observability/`):**
   - `packages/observability/src/metrics.ts`: `LowCardinalityMetricsRegistry` enforcing strict allowlisted labels (`service`, `route_group`, `method`, `status_class`, `outcome`, `queue`, `alert_name`, `severity`), dropping high-cardinality labels (`accountId`, `userId`, `jobId`, `traceId`, `email`, etc.), and rendering Prometheus `text/plain; version=0.0.4`.
   - `packages/observability/src/alerts.ts`: `evaluateWorkerHealthAlerts` for worker heartbeat age, job queue lag, expired leases, notification outbox lag/dead-letters, and telemetry sink degradation.
   - `packages/observability/src/health.ts`: `buildLivenessReport` and `buildReadinessReport` ensuring optional telemetry sink outage (`telemetrySink: 'degraded'`) never fails service readiness (`status: 'ready'`).
2. **API Health, Metrics & Masked Ops Diagnostics (`apps/api/src/observability/`):**
   - `GET /health/live` (process liveness) vs `GET /health/ready` (`SELECT 1` DB check, `503 PROVIDER_UNAVAILABLE` if DB is down, `200 ready` even if telemetry sink is degraded).
   - `GET /metrics` and `GET /ops/diagnostics`: fail-closed `AuthSessionGuard` + `OperatorRoleGuard` (`401` unauthenticated, `403` non-operator), Zod-validated query, mandatory `audit_events` write (`ops.diagnostics_queried`), and masked `accountIdMasked` / `redactSensitiveValue` output (`PgOperatorMaskedQueryRepository` + RLS-scoped `job_runs`/`notification_deliveries`).
3. **Worker Heartbeat & Queue Lag Probe (`apps/worker/src/observability-probe.ts`):**
   - `WorkerObservabilityProbe` querying `job_runs` and `notification_deliveries` (with `withAccountRls` support under `FORCE ROW LEVEL SECURITY`) and updating low-cardinality Prometheus gauges.

## Local Verification Results

- `pnpm check:ts` -> exit `0`
- `pnpm lint` -> exit `0`
- `pnpm test:unit` -> exit `0`:
  - Workspace packages (`pnpm -r test:unit`): `14` files, `54` tests passed (including `packages/observability` `2` files, `5` tests)
  - Root `tests/unit`: `13` files, `51` tests passed (including `tests/unit/s00-16-observability-acceptance.spec.ts` `6/6`)
- `pnpm test:smoke` -> exit `0` (`4/4` passed)
- `pnpm test:security` -> exit `0` (`12` files, `49/49` tests passed, including `tests/security/s00-16-ops-boundary.spec.ts` `3/3`)
- `vitest run tests/integration --fileParallelism=false` -> `11/12` files (`53/54` tests) passed on combined run + `tests/integration/s00-10-pdf-artifact.spec.ts` (`2/2` passed on solo re-run; earlier `13595ms` vs `10000ms` cold-launch Chromium latency was caused by concurrent host load from `S00-17` checks); `tests/integration/s00-16-observability-acceptance.spec.ts` passed `2/2`
- `pnpm eval:agent` -> exit `0` (`18/18` passed, `deterministicGatePassed: true`, `paidProviderCalls: 0`, `seed: 20261204`)
- `docker ps -a --format "{{.Names}}"` -> `0` leftover test containers

## LV-01 through LV-22 Traceability

Mapping covers executed Sprint 00 PoCs only; full product E2E flows (`E2E-01`..`E2E-10`) remain `NOT_RUN` until Sprint 01+ product implementation.

| ID | Executed PoC Evidence | Status |
|---|---|---|
| LV-01 | `S00-12` (`F01`/`F02` shell navigation) | `PARTIAL_POC` (`E2E-01/02` later) |
| LV-02 | `S00-07` (`P01`/`P02` DB-backed discovery) | `PARTIAL_POC` (`E2E-03` later) |
| LV-03 | `S00-05`, `S00-07`, `S00-13` (`P01`/`P02`/`P04`/`P06`) | `PARTIAL_POC` (`E2E-05` later) |
| LV-04 | `S00-07`, `S00-09` (`P02`/`P08.11` no bypass/fabrication) | `VERIFIED_POC` |
| LV-05 | `S00-07` (`P01`/`P02` dedup & expired preserved) | `VERIFIED_POC` |
| LV-06 | `S00-08` (`P03`/`P07.7` unknown evidence, no fake %) | `VERIFIED_POC` |
| LV-07 | `S00-05`, `S00-15` (`P04`/`P08.10` pause/revoke) | `VERIFIED_POC` |
| LV-08 | `S00-08`, `S00-10` (`P03`/`P05` CV generation) | `PARTIAL_POC` (`E2E-07` later) |
| LV-09 | `S00-08`, `S00-12` (`P03`/`F04`/`P07.7`) | `VERIFIED_POC` |
| LV-10 | `S00-08` (`P03`/`GW06` context-driven forms) | `VERIFIED_POC` |
| LV-11 | `S00-08`, `S00-12`, `S00-16` (`P03`/`F04`/`P08.9`/`P10.4`) | `VERIFIED_POC` |
| LV-12 | `S00-05`, `S00-10` (`P04`/`P05`) | `VERIFIED_POC` |
| LV-13 | `S00-08`, `S00-10` (`P03`/`P05`/`P08.8`) | `PARTIAL_POC` (`E2E-08` later) |
| LV-14 | `S00-08` (`P08.8` forbidden `external_apply`/`send_email`) | `PARTIAL_POC` (`E2E-08` later) |
| LV-15 | Product tracker (`E2E-08`) | `NOT_RUN` (Sprint 01+) |
| LV-16 | `S00-10` (`P05` same-revision export) | `PARTIAL_POC` (`E2E-06/07` later) |
| LV-17 | `S00-13` (`P06` denied/zero/partial/fail outbox) | `PARTIAL_POC` (`E2E-05` later) |
| LV-18 | `S00-05`, `S00-15` (`P04`/`P08.2`/`P08.10`) | `VERIFIED_POC` |
| LV-19 | `S00-04`, `S00-08`, `S00-09`, `S00-16` (`P08.8`/`P08.9`/`P08.11`/`P08.13`) | `VERIFIED_POC` |
| LV-20 | `S00-12`, `S00-16` (`F09`/`P10.7`/`P10.13`) | `PARTIAL_POC` (`API 33+` / full `A11Y`/`UI`/`BRAND` later) |
| LV-21 | `S00-11`, `S00-12`, `S00-13`, `S00-15` (`AUTH`/`F03`/`P06.3`/`P08.7`/`P08.12`) | `VERIFIED_POC` |
| LV-22 | `S00-04`, `S00-16` (`P07.2`/`P07.4`/`P07.5`/`P07.6`/`P08.3`/`P08.13`) | `VERIFIED_POC` |

## Limitations & Rollback

- `O-11` external Prometheus/Grafana SaaS scraping and production alert routing remain `PENDING`.
- Rollback: revert branch `feat/s00-16-observability-acceptance` (no DB migrations or lockfile changes were introduced).
