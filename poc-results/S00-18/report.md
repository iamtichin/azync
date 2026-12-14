# S00-18 Mixed Workload & Budget Benchmark Report
- Execution: COMPLETE
- Decision: PENDING
- Hypothesis / scope: Benchmark isolated synthetic staging stack (Caddy proxy + NestJS API + Worker + PostgreSQL 18.7 + Chromium sandbox + local 127.0.0.1 fake providers) using pinned `grafana/k6:0.55.0` (`grafana/k6@sha256:b24f418fc99a26dd57904c952c03bfaf79462be18508acc45aafa07ff68e7df2`) across gates P06.8, P07.9, P09.12, P09.13, and P10.9.
- Prerequisite evidence: S00-07, S00-08, S00-10, S00-13, S00-16, S00-17.
- Commit SHA / artifact digest: `4a0a39a` / `grafana/k6@sha256:b24f418fc99a26dd57904c952c03bfaf79462be18508acc45aafa07ff68e7df2`
- Environment / versions / architecture: See `environment.json` (Windows 11 x64 host, Docker Desktop, Node 24.18.0, PostgreSQL 18.7).
- Fixture version/hash/seed and rights: Synthetic only, seed `20261214`, `paidProviderCalls: 0`.
- Approved budget / workload / thresholds: `paidProviderCalls: 0`, `vpsProcurementExecuted: false`. All latency/overhead thresholds are **PROPOSED_PENDING_HUMAN_REVIEW**.
- Commands and actual output references: `node infra/scripts/benchmark-s00-18.mjs` (logs in `logs/`).

## Harness Pass vs Capacity Result
- **Harness Pass:** k6 (`grafana/k6:0.55.0`) executed all 6 scenarios + negative threshold fail-closed test (exit `99`) and captured full denominator metrics.
- **Capacity Result:** Measured total isolated container RSS = `399.4 MiB` (including Chromium `197.8 MiB`), leaving `95.12%` memory headroom on the `4vCPU/8GiB` candidate.

## k6 Scenario Results
| Scenario | Requests | RPS | p50 | p95 | p99 | Error Rate | Dropped Iterations | Thresholds |
|---|---|---|---|---|---|---|---|---|
| `smoke` | 184 | 36.72 | 3.34 ms | 5.48 ms | 7.93 ms | 0 | 0 | PASS |
| `baseline` | 1658 | 110.24 | 3.31 ms | 5.78 ms | 14.2 ms | 0 | 0 | PASS |
| `burst` | 2852 | 279.8 | 3.1 ms | 5.42 ms | 44.44 ms | 0 | 0 | PASS |
| `mixed` | 3580 | 177.55 | 3.07 ms | 5.49 ms | 11.66 ms | 0 | 0 | PASS |
| `soak` | 2769 | 110.53 | 3.22 ms | 5.14 ms | 24.45 ms | 0 | 0 | PASS |
| `recovery` | 1288 | 106.1 | 3.18 ms | 4.64 ms | 15.14 ms | 0 | 0 | PASS |

## Telemetry A/B Comparison
- Telemetry OFF p95: `5.67 ms` (p50: `3.21 ms`, reqs: `1655`)
- Telemetry ON (OTLP -> 127.0.0.1) p95: `5.78 ms` (p50: `3.23 ms`, reqs: `1661`, OTLP batches: `0`)
- Measured p95 Overhead: `1.94%` (proposed target: `< 5%`)

## Capacity and Comparators
| Envelope | Role | vCPU | RAM | Measured RSS | Headroom |
|---|---|---|---|---|---|
| `2vCPU-4GiB` | analytical_comparator | 2 | 4096 MiB | 399.4 MiB | 3696.6 MiB (90.25%) |
| `4vCPU-8GiB` | candidate | 4 | 8192 MiB | 399.4 MiB | 7792.6 MiB (95.12%) |
| `8vCPU-16GiB` | analytical_comparator | 8 | 16384 MiB | 399.4 MiB | 15984.6 MiB (97.56%) |

- DB / WAL / Pool / I/O: activeConnections=`2`, xactCommit=`4530`, blksRead=`513`, blksHit=`84346`, walBytes=`32217960`
- Worker Queue: queuedJobs=`0`, oldestQueueLagSec=`0`
- Chromium Sandbox: cpuPct=`101.71%`, rssMiB=`197.8 MiB`, renderDurationMs=`10523 ms`

## Per-Criterion Matrix
| Criterion ID | Expected | Actual | Result | Evidence path |
|---|---|---|---|---|
| `P06.8.mixed_workload_api_queue_db_chromium` | Mixed workload maintains API p95 < 250ms, p99 < 600ms, errorRate < 0.02, queueLag <= 10s, with DB/WAL and Chromium RSS measured. | PASS: mixed p95=5.49ms, p99=11.66ms, errorRate=0, queueLagSec=0, pgActiveConns=2, chromiumRssMiB=197.8. | `PASS` | report.md#per-criterion-matrix, metrics.json |
| `P07.9.telemetry_instrumentation_overhead` | API telemetry enabled (OTLP + SafeLogger + LowCardinalityMetrics) vs telemetry off adds < 5% p95 latency overhead. | Measured baselineOff p95=5.67ms vs telemetryOn p95=5.78ms -> overheadPct=1.94% (otlpBatches=0). | `PASS` | report.md#telemetry-ab-comparison, metrics.json |
| `P09.12.resource_caps_and_headroom` | Isolated container RSS fits within 4vCPU/8GiB candidate with >= 20% headroom. | Measured total container RSS=399.4MiB; 4vCPU/8GiB headroom=7792.6MiB (95.12%). | `PASS` | report.md#capacity-and-comparators, metrics.json |
| `P09.13.synthetic_budget_and_cost_validation` | paidProviderCalls === 0, vpsProcurementExecuted === false, and 4vCPU/8GiB candidate compared analytically against 2vCPU/4GiB and 8vCPU/16GiB before procurement. | paidProviderCalls=0, vpsProcurementExecuted=false, fakeAiRequests=1914, comparators=2vCPU-4GiB:90.25%, 4vCPU-8GiB:95.12%, 8vCPU-16GiB:97.56%. | `PASS` | report.md#capacity-and-comparators, metrics.json |
| `P10.9.k6_scenarios_and_dropped_iterations` | All 6 k6 scenarios (smoke, baseline, burst, mixed, soak, recovery) execute on pinned grafana/k6:0.55.0 with 0 dropped iterations. | PASS: 6/6 scenarios executed, totalDroppedIterations=0. | `PASS` | report.md#k6-scenario-results, metrics.json |
| `P10.9.k6_negative_threshold_fail_closed` | k6 exits non-zero (exit code 99) when a threshold is breached. | Negative threshold test exited with code 99 (non-zero=true). | `PASS` | report.md#k6-scenario-results, logs/k6-negative.log |

First failure / retries: Intentional negative threshold test exited `99` as expected.
Metrics / denominators / cost: See `metrics.json` (`paidProviderCalls: 0`).
Limitations and untested conditions: Windows 11 host containers used; 2vCPU/4GiB and 8vCPU/16GiB are analytical comparators; thresholds remain proposed pending human review.
Failure analysis and fallback: None.
Recommendation: Review proposed thresholds and 4vCPU/8GiB capacity headroom for Phase 9 acceptance.
Human acceptance / date: PENDING
