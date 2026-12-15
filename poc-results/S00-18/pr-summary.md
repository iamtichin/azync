# PR Summary — `S00-18` Mixed Workload & Budget Benchmark

- **Branch:** `feat/s00-18-benchmark` (base `main` @ `4a0a39a`)
- **Gates:** `P06.8`, `P07.9`, `P09.12`, `P09.13`, `P10.9` (`Execution: COMPLETE`, `Decision: PENDING`)
- **Dependencies:** `0` new external npm packages; `paidProviderCalls: 0`; `vpsProcurementExecuted: false`

## Changes
- `infra/monitoring/{workload-envelope.json,alerts-s00-18.yml,grafana-dashboard-s00-18.json}`: Frozen synthetic workload corpus, `PROPOSED_PENDING_HUMAN_REVIEW` latency/resource thresholds, alert rules, and comparator envelopes (`2vCPU/4GiB`, `4vCPU/8GiB`, `8vCPU/16GiB`).
- `infra/scripts/benchmark-{fake-providers,ab-server,helpers,s00-18}.mjs` & `tests/performance/{k6-scenarios,k6-negative-threshold}.js`: Isolated Docker Compose staging + PostgreSQL 18.7 + concurrent Chromium sandbox + local fake AI/OTLP servers + pinned `grafana/k6:0.55.0` (`@sha256:b24f418fc99a26dd57904c952c03bfaf79462be18508acc45aafa07ff68e7df2`) running `smoke`, `baseline`, `burst`, `mixed`, `soak`, `recovery`, PG-backed telemetry A/B overhead test, and fail-closed negative threshold probe (`exit 99`).
- `tests/{unit/s00-18-benchmark-config,security/s00-18-benchmark-boundary,integration/s00-18-benchmark-harness}.spec.ts` & `poc-results/S00-18/*`: Test coverage, sanitized logs (`*-redacted.txt`), review logs (`agy-review.md`, `agent-review.md`), and PoC bundle reports.

## Key Results & Owner Decision Note
- `6/6` k6 scenarios passed (`errorRate: 0`, `droppedIterations: 0`; mixed p95 `57.92ms`, p99 `112.59ms`, `completedJobs: 5`).
- `4vCPU/8GiB` measured total isolated container RSS `449.57 MiB` (Chromium `230.2 MiB`), `94.51%` RAM headroom.
- **`P07.9` honest result (`FAIL`, `decision: PENDING`):** Single-SELECT PG A/B probe measured `4.33ms` (OFF) vs `6.23ms` (ON) (`+1.90ms`, `43.88%` > `5%` proposed relative cap; `~3.3%` relative to `57.92ms` mixed p95). No thresholds were relaxed.
- **Follow-up Update (`fix/s00-18-p07-9-observability-hardening`):** Fixed `BoundedSanitizingSpanProcessor` background auto-drain & sampling, cached low-cardinality metric series keys, wired HTTP metrics/tracing middleware in `apps/api`, removed `benchmark-ab-server.mjs`, and re-measured directly on `azync-staging-api:v1` (`off p95=61.49ms` vs `on p95=60.59ms`, `-1.46%` overhead, `otlpBatches=47`, `P07.9` now `PASS`, `decision: PENDING`).
- Rollback: Revert PR branch cleanly (new monitoring/benchmark/test/evidence files only).
