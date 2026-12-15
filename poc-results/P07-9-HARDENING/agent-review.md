# P07-9-HARDENING Independent Review (`INDEPENDENT_REVIEW`)

- **Branch:** `fix/s00-18-p07-9-observability-hardening` (based on `main` at `86a6f0e`)
- **Implementer:** `agy` (`Gemini 4 Hydrogen (Medium)`) via [agy-prompt.md](./agy-prompt.md) & [agy-review.md](./agy-review.md)
- **Reviewer:** Cold `INDEPENDENT_REVIEW` & Full Post-Edit Verification
- **Outcome:** **`APPROVED FOR PR REVIEW (0 blocking findings)`**

## 1. Diff & Technical Audit (`ponytail-review` order)

1. **OTel Auto-Drain, Single-Pass Redaction & Sampling ([tracing.ts](../../packages/observability/src/tracing.ts)):**
   - Verified `BoundedSanitizingSpanProcessor` adds `.unref()` `scheduledDelayMillis` (default `250`, `0` disables) + serialized `forceFlush()` (`flushPromise`) cleared in `shutdown()`, eliminating silent span drops past `maxQueueSize=64` while preserving deterministic tight-loop unit overflow assertions (`maxQueueSize: 2 -> dropped: 1`).
   - Verified duplicate `redactSensitiveValue` removal at `startSpan` while retaining `sanitizeSpanAttributes(span)` on `onEnd`.
   - Verified validated `sampleRate` (`0..1`, default `1`) honors `TraceFlags.SAMPLED` incoming parents and skips span allocation (`trace.wrapSpanContext(INVALID_SPAN_CONTEXT)`) when unsampled.
2. **Low-Cardinality Metrics Cache ([metrics.ts](../../packages/observability/src/metrics.ts)):**
   - Verified unified `resolveSeriesKey` / `canWriteSeries` helpers with `MAX_LABEL_CACHE_SIZE = 512` eviction and parity on `droppedHighCardinalityLabels` across repeated cached lookups (`metrics-alerts.spec.ts`).
3. **API Runtime Middleware & Graceful Flush ([mount.ts](../../apps/api/src/auth/mount.ts), [main.ts](../../apps/api/src/main.ts), [health.controller.ts](../../apps/api/src/observability/health.controller.ts), [ops.controller.ts](../../apps/api/src/observability/ops.controller.ts)):**
   - Verified Express HTTP instrumentation middleware maps bounded `route_group` allowlist tokens, propagates W3C `traceparent`, records `azync_http_requests_total` and `azync_http_request_duration_ms`, removes duplicate controller increments, respects `AZYNC_OBSERVABILITY_HTTP=off`, and awaits `app.close()`, `dbClose?.()`, and `telemetry?.shutdown()` on `SIGTERM`/`SIGINT`.
   - Non-blocking note: `mount.ts` registers both `res.once('finish', onDone)` and `res.once('close', onDone)`; cleanup of the peer listener is skipped on normal request completion (bounded by request/socket lifetime, `0` leaks observed).
4. **Staging Compose & Real-API `P07.9` Benchmark ([compose.staging.yml](../../infra/docker/compose.staging.yml), [benchmark-s00-18.mjs](../../infra/scripts/benchmark-s00-18.mjs), [k6-scenarios.js](../../tests/performance/k6-scenarios.js)):**
   - Deleted standalone echo `benchmark-ab-server.mjs` and verified Arm A (`AZYNC_OBSERVABILITY_HTTP=off`) vs Arm B (`OTEL_EXPORTER_OTLP_ENDPOINT=http://fake-providers:4000/v1/traces`, `OTEL_TRACES_SAMPLER_ARG=0.1`) runs directly against `azync-staging-api:v1` with Postgres, Better Auth Bearer traffic (`/me`, `/synthetic-items`, `/health/ready`, `/`), `/metrics` scrape (`azync_http_request_duration_ms_bucket` present, `azync_telemetry_dropped_entries{service="api"} 0`), and `docker stop -t 10` exit `0`.
   - `P07.9` measured `off p95=61.49ms` (2043 reqs, `errorRate=0`) vs `on p95=60.59ms` (2011 reqs, `errorRate=0`, `overheadPct=-1.46%` < `5%` proposed threshold, `otlpBatches=47`, `otlpBytes=109284`); concurrent mixed-load CPU utilization (`228.85%`, `~2.29` cores; prior baseline `~2.68` cores) documented in `workload-envelope.json` supporting `4vCPU/8GiB`.

## 2. Independent Verification Results (Current Working Tree)

- **Independently executed by Reviewer after `agy` edits:**
  - `pnpm check:ts` -> **PASS** (exit `0`, all 12 workspace projects + `tests/tsconfig.json`)
  - `pnpm lint` -> **PASS** (exit `0`)
  - `pnpm -r --workspace-concurrency=1 test:unit` -> **PASS** (all 11 workspace suites: `@azync/observability` `7/7`, `apps/api` `10/10`, etc.)
  - `pnpm exec vitest run tests/unit --fileParallelism=false` -> **PASS** (`16/16` files, `63/63` tests)
  - `pnpm test:smoke` -> **PASS** (`4/4` compiled API/worker checks)
  - `pnpm test:security` -> **PASS** (`15/15` files, `62/62` tests)
  - `pnpm exec vitest run tests/integration --fileParallelism=false` -> **PASS** (`15/15` files, `61/61` tests — including `s00-04`, `s00-16`, `s00-17`, `s00-18`, `s00-19`)
  - `node infra/scripts/staging-smoke-rollback.mjs --out ...` -> **PASS** (`azync_stg_9b005d8a`: rebuilt `v1`/`v2` images passed all `edgeTls` `13/13` and `rollback` `6/6` checks)
  - `pnpm eval:agent` -> **PASS** (`18/18` cases, `devCount: 10`, `heldOutCount: 8`, `paidProviderCalls: 0`)
- **Executed by `agy` on current code tree (evidence verified on disk in `poc-results/S00-18/*`):**
  - `node infra/scripts/staging-build-scan.mjs --version v1` -> **PASS** (`4/4` images Trivy `CRITICAL,HIGH = 0`, `pushExecuted: false`)
  - `node infra/scripts/benchmark-s00-18.mjs` -> **PASS** (`6/6` k6 scenarios `errorRate=0`, `droppedIterations=0`, negative threshold `exit 99`, `P07.9` `-1.46%`, `otlpBatches=47`)
- **Final post-doc validators (executed after writing review files):**
  - `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check main...HEAD`, `gitleaks` (`main..HEAD`), and `docker ps -a` clean.

## 3. Unchecked Scope & Decision Status

- `apps/mobile` unchanged and local Flutter checks not re-run (covered by CI `Mobile` workflow).
- All `S00-18` gates (`P06.8`, `P07.9`, `P09.12`, `P09.13`, `P10.9`) remain `decision: "PENDING"` for Phase 9 human owner acceptance.
