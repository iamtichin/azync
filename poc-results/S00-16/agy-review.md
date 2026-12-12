# S00-16 Self-Review (`SELF_REVIEW` — Ponytail Full)

- **Reviewer:** `s00-16-worker` (self-review only; independent review by `@verifier-2` required)
- **Branch:** `feat/s00-16-observability-acceptance`
- **Scope Compliance (`B-22` Option A):**
  - `0` new external npm dependencies (`package.json` and `pnpm-lock.yaml` untouched).
  - `paidProviderCalls: 0`.
  - Strict ownership honored: edited only `packages/observability/`, `apps/api/src/`, `apps/worker/src/`, `tests/{unit,security,integration}/s00-16*.spec.ts`, and `poc-results/S00-16/`.

## Round 1 Remediation (`IR-S16-01`..`IR-S16-04`)

- `IR-S16-01`: Added fixed `ruleSeverity` on `AlertEvaluation` so `azync_alerts_active` overwrites `1 -> 0` on the same label set; triggered `worker_heartbeat_stale` when `heartbeatAgeSec === null` with pending/running work and exported `-1` gauge; wired shared `METRICS_REGISTRY` singleton in `AppModule` / `AppModule.forRoot` / `apps/api/src/main.ts` (plus optional `OTEL_EXPORTER_OTLP_ENDPOINT` telemetry shutdown); bounded `HealthController.ready()` `SELECT 1` to `3000ms` and failed closed (`503`) in production when DB is unconfigured.
- `IR-S16-02`: Checked `accounts` existence before `executeWithMandatoryAudit` on `/ops/diagnostics?accountId=...` (`accountId: null` when target is deleted/unknown); validated `x-request-id` (`/^[a-zA-Z0-9._:-]{1,128}$/`); made `OperatorRoleGuard` async to persist mandatory `ops.access_denied` audit events on `403`.
- `IR-S16-03`: Consolidated `OpsController` tenant queries into a single `withAccountRls` transaction, added cross-map counter/gauge vs histogram name collision checks, and removed `_total` suffix from gauges (`azync_telemetry_dropped_entries`, `azync_telemetry_sink_failures`, `azync_outbox_dead_letters`).
- `IR-S16-04`: Expanded `P10.4` drift tests (`validFormSchema` alias drift detection, `ADAPTIVE_FORM_ACTIONS`, `notification_recovery_service.dart` route/delta parity) and added tests for `/health/ready -> 503`, `1 -> 0` alert recovery, deleted-account `/ops/diagnostics`, and `403` `ops.access_denied` audit persistence.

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
