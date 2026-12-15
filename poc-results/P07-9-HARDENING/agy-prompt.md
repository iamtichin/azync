# Task Prompt for `agy` (`Gemini 4 Hydrogen (Medium)`) — `fix/s00-18-p07-9-observability-hardening`

Read first:
- `AGENTS.md`, `docs/engineering/CONVENTIONS.md`, `docs/poc/GATES.md`, `docs/poc/EVIDENCE.md`
- `packages/observability/src/{tracing,logger,metrics,observability.spec}.ts`
- `apps/api/src/{main,app.module}.ts`, `apps/api/src/auth/mount.ts`, `apps/api/src/observability/{health.controller,ops.controller}.ts`
- `infra/docker/compose.staging.yml`, `infra/monitoring/{alerts-s00-18.yml,workload-envelope.json}`
- `infra/scripts/{benchmark-s00-18,benchmark-ab-server,benchmark-helpers}.mjs`, `tests/performance/k6-scenarios.js`
- `tests/{unit/s00-04-observability,unit/s00-16-observability-acceptance,unit/s00-18-benchmark-config,security/s00-16-ops-boundary,security/s00-18-benchmark-boundary,security/telemetry-privacy,integration/s00-04-telemetry-policy,integration/s00-16-observability-acceptance,integration/s00-18-benchmark-harness}.spec.ts`

Branch: `fix/s00-18-p07-9-observability-hardening` (based on `main` `86a6f0e`). Keep **Ponytail `full`**, `0` new external npm dependencies, `paidProviderCalls: 0`, `vpsProcurementExecuted: false`.

## Root Causes to Fix Cleanly
1. **`packages/observability/src/tracing.ts` (Auto-drain + single-pass sanitization + sampling + default queue headroom):**
   - `BoundedSanitizingSpanProcessor` currently only pushes to `this.queue` on `onEnd` and never drains in the background unless `forceFlush()` is manually called, silently dropping spans after `maxQueueSize` (default `64`) and triggering `azync_telemetry_dropped_entries > 0`.
   - Fix:
     - Support `scheduledDelayMillis?: number` in `TelemetryRuntimeOptions` (default `250`; pass `0` to disable background timer) using a lightweight `.unref()` timer (`setTimeout`, cleared in `shutdown()`) that drains batches via `forceFlush()` without breaking deterministic tight-loop unit tests (`packages/observability/src/observability.spec.ts` checks synchronous `maxQueueSize: 2` overflow -> `dropped === 1` before calling `forceFlush()`).
     - Remove redundant `redactSensitiveValue(spanOpts.attributes)` on `startSpan` in `withTraceSpan`; keep `sanitizeSpanAttributes(span)` on `onEnd` so every finished/mutated attribute is sanitized once cleanly before queueing/export.
     - Support `sampleRate?: number` (`0..1`, default `1`, validated finite range) in `TelemetryRuntimeOptions`. When `sampleRate < 1`: always honor an already-sampled parent context (`TraceFlags.SAMPLED`), otherwise sample deterministically/probabilistically (`Math.random() < sampleRate`). Unsampled `withTraceSpan` runs `fn` directly under `trace.wrapSpanContext(INVALID_SPAN_CONTEXT)` without allocating/queuing/exporting spans.
2. **`packages/observability/src/metrics.ts` (Fast-path series lookup without redundant regex per hit):**
   - Extract one shared helper for `incCounter`, `setGauge`, `observeHistogram` label resolution/series capping (eliminating duplicate code).
   - Add a bounded `Map` cache (e.g. max `512` entries) for sanitized `{ labelKey, disallowedCount }` on repeated short low-cardinality label combinations while still accurately incrementing `droppedHighCardinalityLabels` on every call with disallowed keys (`metrics-alerts.spec.ts` parity) and sanitizing any novel/long values.
3. **`apps/api/src/` (`main.ts`, `auth/mount.ts`, `observability/{health,ops}.controller.ts`):**
   - In `main.ts`: read `OTEL_TRACES_SAMPLER_ARG` (default `1` if unset; validate `0..1`), pass `maxQueueSize: 2048`, `maxExportBatchSize: 64`, `scheduledDelayMillis: 250`, `sampleRate` to `createTelemetryRuntime`; ensure `SIGTERM`/`SIGINT` graceful shutdown actually awaits `app.close()`, `dbClose?.()`, and `telemetry?.shutdown()` (`forceFlush` before process exit).
   - In `auth/mount.ts` (`configureApiApp`): unless `process.env.AZYNC_OBSERVABILITY_HTTP === 'off'`, register a lightweight Express HTTP instrumentation middleware when `options.metricsRegistry` or `options.telemetry` is present:
     - Map paths to bounded low-cardinality `route_group` allowlist (`health_live`, `health_ready`, `metrics`, `ops`, `auth`, `me`, `synthetic_items`, `notifications`, `root`, `other` — never raw URLs/IDs).
     - Wrap handling with `options.telemetry?.withTraceSpan('api.http_request', ...)` (propagating incoming W3C `traceparent` via `extractTraceContext`) and record BOTH `azync_http_requests_total` AND `azync_http_request_duration_ms` (matching `infra/monitoring/alerts-s00-18.yml`!) in `res.once('finish')`.
     - Remove duplicate `incCounter('azync_http_requests_total', ...)` from `HealthController` & `OpsController` so requests aren't double-counted when routed through Express (verify all `s00-16` tests still pass!).
     - Keep `SafeLogger` quiet on normal `2xx` reads (`SafeErrorExceptionFilter` continues logging errors safely).
4. **`infra/docker/compose.staging.yml` & `infra/scripts/benchmark-s00-18.mjs` (Measure `P07.9` on REAL `azync-staging-api` container!):**
   - Allow optional `OTEL_EXPORTER_OTLP_ENDPOINT: ${OTEL_EXPORTER_OTLP_ENDPOINT:-}` and `OTEL_TRACES_SAMPLER_ARG: ${OTEL_TRACES_SAMPLER_ARG:-0.1}` in `compose.staging.yml` `api.environment` (keeping default staging smoke unchanged when unset).
   - Delete `infra/scripts/benchmark-ab-server.mjs` and test Arm A vs Arm B directly against **`azync-staging-api:v1`** (`node /app/dist/main.js`, connected to `AZYNC_DATA_NETWORK` + Postgres + authenticated Better Auth Bearer `/me`, `/synthetic-items`, `/health/ready`, `/`):
     - Arm A: `AZYNC_OBSERVABILITY_HTTP=off`, `OTEL_EXPORTER_OTLP_ENDPOINT=`
     - Arm B: HTTP instrumentation ON (`100%` metrics) + `OTEL_EXPORTER_OTLP_ENDPOINT=http://fake-providers:4000/v1/traces` + `OTEL_TRACES_SAMPLER_ARG=0.1`
     - Verify `otlpBatches > 0`, `otlpBytes > 0`, `errorRate === 0`, `/metrics` contains `azync_http_request_duration_ms_bucket` and `azync_telemetry_dropped_entries 0` (via operator token or unit/integration check + metric scrape), graceful `docker stop` flushes cleanly, and measure real `P07.9` overhead against the `< 5%` proposed target!
   - Keep `poc-results/S00-18/*` (`report.md`, `metrics.json`, `results-P06.8.json`, `results-P07.9.json`, `results-P09.12.json`, `results-P09.13.json`, `results-P10.9.json`, `logs/*-redacted.txt`, `agy-review.md`) and `tests/` updated accurately with post-edit runs (also note in `S00-18/report.md` & `workload-envelope.json` the concurrent CPU utilization `~2.68` cores supporting `4vCPU/8GiB` vs `2vCPU/4GiB`).
5. **Rebuild & Full Sequential Verification (Docker Desktop is running; keep `0` leftover containers):**
   - Run `pnpm check:ts`
   - Run `pnpm lint`
   - Run `pnpm -r --workspace-concurrency=1 test:unit` & `pnpm exec vitest run tests/unit --fileParallelism=false`
   - Run `pnpm test:smoke`
   - Run `pnpm test:security`
   - Run `node infra/scripts/staging-build-scan.mjs --version v1 --out "C:/Users/tuanl/.gemini/antigravity/brain/6dd437e2-2a0a-417c-8946-05e6bb7be47c/scratch/p07-9-provenance.json"` (to rebuild `azync-staging-{migrator,api,worker,proxy}:v1` with the updated API & `@azync/observability`!)
   - Run `node infra/scripts/benchmark-s00-18.mjs`
   - Run `pnpm exec vitest run tests/integration/s00-04-telemetry-policy.spec.ts tests/integration/s00-16-observability-acceptance.spec.ts tests/integration/s00-17-staging-proxy.spec.ts tests/integration/s00-18-benchmark-harness.spec.ts --fileParallelism=false`
   - Run `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check main...HEAD`, `docker ps -a`.
   - Write `poc-results/P07-9-HARDENING/agy-review.md` (`SELF_REVIEW` with exact commands, outputs, commit/head SHA, limits). Leave changes ready for `INDEPENDENT_REVIEW` (or commit cleanly on `fix/s00-18-p07-9-observability-hardening`, NOT touching `main` and NOT pushing).
