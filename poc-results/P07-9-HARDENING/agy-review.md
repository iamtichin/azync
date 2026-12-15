# `SELF_REVIEW` — P07.9 Observability Hardening (`fix/s00-18-p07-9-observability-hardening`)

- **Role:** Implementer self-review (`SELF_REVIEW`, not independent review)
- **Branch / Base HEAD:** `fix/s00-18-p07-9-observability-hardening` (based on `main` `86a6f0e`)
- **Timestamp:** `2026-12-14T10:49:00+07:00`
- **Discipline:** Ponytail `full`, `0` new external npm dependencies, `paidProviderCalls: 0`, `vpsProcurementExecuted: false`

## Changes Implemented
1. **`packages/observability/src/tracing.ts`:**
   - Added background auto-drain to `BoundedSanitizingSpanProcessor` via `scheduledDelayMillis` (default `250`, `0` disables) using `.unref()` `setTimeout` cleared in `shutdown()`, with serialized `forceFlush()` so concurrent timer/manual flushes do not race.
   - Removed redundant `redactSensitiveValue(spanOpts.attributes)` on `startSpan` in `withTraceSpan`; attributes are sanitized once on `onEnd` via `sanitizeSpanAttributes(span)`.
   - Added `sampleRate` (`0..1`, default `1`, finite range validated) to `TelemetryRuntimeOptions`. When `sampleRate < 1`, already-sampled parent contexts (`TraceFlags.SAMPLED`) are always honored; unsampled calls execute directly under `trace.wrapSpanContext(INVALID_SPAN_CONTEXT)` without allocating/queueing/exporting spans.
2. **`packages/observability/src/metrics.ts`:**
   - Extracted shared `resolveSeriesKey` and `canWriteSeries` helpers for `incCounter`, `setGauge`, and `observeHistogram`.
   - Added a bounded `Map` cache (`MAX_LABEL_CACHE_SIZE = 512`) for short low-cardinality label combinations (`{ labelKey, disallowedCount }`) while still incrementing `droppedHighCardinalityLabels` on every call with disallowed keys and sanitizing novel/long values.
3. **`apps/api/src/` (`main.ts`, `auth/mount.ts`, `observability/health.controller.ts`, `observability/ops.controller.ts`):**
   - `main.ts`: reads and validates `OTEL_TRACES_SAMPLER_ARG` (`0..1`, default `1`), configures `createTelemetryRuntime` with `maxQueueSize: 2048`, `maxExportBatchSize: 64`, `scheduledDelayMillis: 250`, `sampleRate`, passes `metricsRegistry` and `telemetry` to `configureApiApp`, and awaits `app.close()`, `dbClose?.()`, and `telemetry?.shutdown()` on `SIGTERM`/`SIGINT`.
   - `auth/mount.ts`: registers Express HTTP instrumentation middleware unless `AZYNC_OBSERVABILITY_HTTP === 'off'`, mapping paths to the bounded `route_group` allowlist (`health_live`, `health_ready`, `metrics`, `ops`, `auth`, `me`, `synthetic_items`, `notifications`, `root`, `other`), propagating W3C `traceparent` via `withTraceSpan('api.http_request', ...)`, and recording `azync_http_requests_total` and `azync_http_request_duration_ms` on `res.once('finish')`.
   - `health.controller.ts` & `ops.controller.ts`: removed duplicate `azync_http_requests_total` increments.
4. **`infra/docker/compose.staging.yml`, `infra/monitoring/workload-envelope.json`, `infra/scripts/benchmark-s00-18.mjs`, `infra/scripts/benchmark-helpers.mjs`, `tests/performance/k6-scenarios.js`:**
   - Added optional `OTEL_EXPORTER_OTLP_ENDPOINT` and `OTEL_TRACES_SAMPLER_ARG` (`0.1` default) to `compose.staging.yml` `api.environment`.
   - Deleted `infra/scripts/benchmark-ab-server.mjs` and updated `benchmark-s00-18.mjs` + `k6-scenarios.js` to run Arm A (`AZYNC_OBSERVABILITY_HTTP=off`, `OTEL_EXPORTER_OTLP_ENDPOINT=`) vs Arm B (`OTEL_EXPORTER_OTLP_ENDPOINT=http://fake-providers:4000/v1/traces`, `OTEL_TRACES_SAMPLER_ARG=0.1`) directly against `azync-staging-api:v1` (`node /app/dist/main.js`) with Postgres and authenticated Better Auth Bearer requests (`/me`, `/synthetic-items`, `/health/ready`, `/`), scraping `/metrics` via operator token and verifying graceful `docker stop -t 10`.
   - Documented concurrent mixed-load CPU utilization (`228.85%` / `~2.29` cores in this run, `~2.68` cores in baseline run) supporting `4vCPU/8GiB` over `2vCPU/4GiB` in `workload-envelope.json` and `benchmark-helpers.mjs`.

## Verification Results (Post-Edit Sequential Runs)
- `pnpm check:ts` -> **PASS** (exit `0`, all 12 workspace projects + `tests/tsconfig.json`)
- `pnpm lint` -> **PASS** (exit `0`)
- `pnpm -r --workspace-concurrency=1 test:unit` -> **PASS** (exit `0`, all 11 workspace test suites passed; `@azync/observability` 7/7, `apps/api` 10/10)
- `pnpm exec vitest run tests/unit --fileParallelism=false` -> **PASS** (16 files, 63 tests)
- `pnpm test:smoke` -> **PASS** (exit `0`, 4/4 smoke tests including `SIGINT` shutdown)
- `pnpm test:security` -> **PASS** (15 files, 62 tests)
- `node infra/scripts/staging-build-scan.mjs --version v1 --out "C:/Users/tuanl/.gemini/antigravity/brain/6dd437e2-2a0a-417c-8946-05e6bb7be47c/scratch/p07-9-provenance.json"` -> **PASS** (all 4 images `migrator`, `api`, `worker`, `proxy` built and passed Trivy `CRITICAL,HIGH` = 0)
- `node infra/scripts/benchmark-s00-18.mjs` -> **PASS** (exit `0`):
  - `P07.9`: **PASS** — `off p95=61.49ms` (2043 reqs, `errorRate=0`) vs `on p95=60.59ms` (2011 reqs, `errorRate=0`, `overheadPct=-1.46%` < `5%` proposed target, `otlpBatches=47`, `otlpBytes=109284`), `/metrics` verified `azync_http_request_duration_ms_bucket` and `azync_telemetry_dropped_entries{service="api"} 0`, graceful `docker stop` exited `0`.
  - All 6 k6 scenarios (`smoke`, `baseline`, `burst`, `mixed`, `soak`, `recovery`): `0` errors, `0` dropped iterations, `P06.8`/`P09.12`/`P09.13`/`P10.9` `PASS` (`decision: PENDING`), negative threshold exit `99`.
- `pnpm exec vitest run tests/integration/s00-04-telemetry-policy.spec.ts tests/integration/s00-16-observability-acceptance.spec.ts tests/integration/s00-17-staging-proxy.spec.ts tests/integration/s00-18-benchmark-harness.spec.ts --fileParallelism=false` -> **PASS** (4 files, 13 tests)
- `pnpm poc:validate` -> **PASS** (`19 PoC bundle(s)`, `95 results files`, `0` errors)
- `python tools/validate_handoff.py` -> **PASS** (`22 task cards`, `92 gate records`, `22 LV mappings`)
- `git diff --check main...HEAD` -> **PASS** (exit `0`)
- `docker ps -a` -> `0` leftover `azync` / `testcontainers` containers (only standing `buildx_buildkit_default`).

## Limitations / Notes
- Uncommitted working tree changes on `fix/s00-18-p07-9-observability-hardening` (ready for `INDEPENDENT_REVIEW`; not committed/pushed, `main` untouched).
- Docker-backed commands (`staging-build-scan.mjs`, `benchmark-s00-18.mjs`, and `testcontainers`-based integration suites `s00-04` / `s00-16`) required `BypassSandbox: true` to access the Windows Docker Desktop daemon/config.
- All `S00-18` gate `decision` fields remain `PENDING` for owner acceptance.
