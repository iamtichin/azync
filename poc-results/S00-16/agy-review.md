# S00-16 Self-Review (`SELF_REVIEW` — Ponytail Full)

- **Reviewer:** `s00-16-worker` (self-review only; independent review by `@verifier-2` required)
- **Branch:** `feat/s00-16-observability-acceptance`
- **Scope Compliance (`B-22` Option A):**
  - `0` new external npm dependencies (`package.json` and `pnpm-lock.yaml` untouched).
  - `paidProviderCalls: 0`.
  - Strict ownership honored: edited only `packages/observability/`, `apps/api/src/`, `apps/worker/src/`, `tests/{unit,security,integration}/s00-16*.spec.ts`, and `poc-results/S00-16/`.

## Ponytail Audit Checklist

1. **Correctness:**
   - `/health/live` vs `/health/ready` cleanly separated; `/health/ready` fails (`503`) only on DB failure and remains `200 ready` with `telemetrySink: 'degraded'` on log/span sink outage.
   - `WorkerObservabilityProbe` and `OpsController` respect `FORCE ROW LEVEL SECURITY` via `withAccountRls` when `accountId` is supplied (caught and fixed after first integration run failed with PG `42501`).
2. **Safety:**
   - `/metrics` and `/ops/diagnostics` require `AuthSessionGuard` + `OperatorRoleGuard` (`401` unauthenticated, `403` non-operator).
   - `OpsController.getDiagnostics` writes a mandatory `ops.diagnostics_queried` audit event and never exposes `payloadAllowlist`, `pushToken`, `email`, or secrets.
   - `LowCardinalityMetricsRegistry` strips high-cardinality labels (`accountId`, `userId`, `jobId`, `traceId`, `email`).
3. **Risks & Limitations:**
   - Global (cross-tenant) `job_runs`/`notification_deliveries` queries without `accountId` under `api_runtime`/`worker_runtime` (`NOBYPASSRLS`) return 0 rows due to `FORCE ROW LEVEL SECURITY`; tenant-scoped diagnostics pass `accountId` via `withAccountRls`.
   - `O-11` external Prometheus/Grafana deployment remains `PENDING`.
