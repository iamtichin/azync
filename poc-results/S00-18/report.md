# S00-18 Mixed Workload & Budget Benchmark Report
- Execution: COMPLETE
- Decision: PENDING
- Hypothesis / scope: Benchmark isolated synthetic staging stack (Caddy proxy + NestJS API + Worker + PostgreSQL 18.7 + Chromium sandbox + local 127.0.0.1 fake providers) using pinned `grafana/k6:0.55.0` (`grafana/k6@sha256:b24f418fc99a26dd57904c952c03bfaf79462be18508acc45aafa07ff68e7df2`) across gates P06.8, P07.9, P09.12, P09.13, and P10.9.
- Prerequisite evidence: S00-07, S00-08, S00-10, S00-13, S00-16, S00-17.
- Commit SHA / artifact digest: `725bb888d9004d1bd228d578ca0bc6ebd9448719` / `grafana/k6@sha256:b24f418fc99a26dd57904c952c03bfaf79462be18508acc45aafa07ff68e7df2`
- Environment / versions / architecture: See `environment.json` (Windows 11 x64 host, Docker Desktop, Node 24.18.0, PostgreSQL 18.7).
- Fixture version/hash/seed and rights: Synthetic only, seed `20261214`, `paidProviderCalls: 0`.
- Approved budget / workload / thresholds: `paidProviderCalls: 0`, `vpsProcurementExecuted: false`. All latency/overhead thresholds are **PROPOSED_PENDING_HUMAN_REVIEW**.
- Commands and actual output references: `node infra/scripts/benchmark-s00-18.mjs` (logs in `logs/`).

## Harness Pass vs Capacity Result
- **Harness Pass:** k6 (`grafana/k6:0.55.0`) executed all 6 scenarios + negative threshold fail-closed test (exit `99`) and captured full denominator metrics.
- **Capacity Result:** Measured total isolated container RSS = `461.99 MiB` (including Chromium `235.8 MiB`), leaving `94.36%` memory headroom on the `4vCPU/8GiB` candidate.

## k6 Scenario Results
| Scenario | Requests | RPS | p50 | p95 | p99 | Error Rate | Dropped Iterations | Thresholds |
|---|---|---|---|---|---|---|---|---|
| `smoke` | 140 | 27.87 | 15.4 ms | 39.86 ms | 195.9 ms | 0 | 0 | PASS |
| `baseline` | 1304 | 86.55 | 13.81 ms | 47.76 ms | 111.91 ms | 0 | 0 | PASS |
| `burst` | 2278 | 224.45 | 19.71 ms | 109.98 ms | 162.86 ms | 0 | 0 | PASS |
| `mixed` | 3158 | 156.56 | 13.53 ms | 47.56 ms | 116.68 ms | 0 | 0 | PASS |
| `soak` | 2284 | 91.13 | 12.11 ms | 33.08 ms | 86.59 ms | 0 | 0 | PASS |
| `recovery` | 1176 | 97.08 | 11.91 ms | 28.11 ms | 48.79 ms | 0 | 0 | PASS |

## Telemetry A/B Comparison
- Telemetry OFF p95: `2.23 ms` (p50: `1.15 ms`, reqs: `4068`)
- Telemetry ON (OTLP -> 127.0.0.1) p95: `3.12 ms` (p50: `1.63 ms`, reqs: `3938`, OTLP batches: `153`)
- Measured p95 Overhead: `39.91%` (proposed target: `< 5%`)

## Capacity and Comparators
| Envelope | Role | vCPU | RAM | Measured RSS | Headroom |
|---|---|---|---|---|---|
| `2vCPU-4GiB` | analytical_comparator | 2 | 4096 MiB | 461.99 MiB | 3634.01 MiB (88.72%) |
| `4vCPU-8GiB` | candidate | 4 | 8192 MiB | 461.99 MiB | 7730.01 MiB (94.36%) |
| `8vCPU-16GiB` | analytical_comparator | 8 | 16384 MiB | 461.99 MiB | 15922.01 MiB (97.18%) |

- DB / WAL / Pool / I/O: activeConnections=`6`, xactCommit=`19438`, blksRead=`515`, blksHit=`136022`, walBytes=`32816840`, dbSizeBytes=`10942143`
- Worker Queue: queuedJobs=`0`, oldestQueueLagSec=`0`
- Chromium Sandbox: cpuPct=`98.18%`, rssMiB=`235.8 MiB`, renderDurationMs=`9176 ms`

## Per-Criterion Matrix
| Criterion ID | Expected | Actual | Result | Evidence path |
|---|---|---|---|---|
| `P06.8.mixed_workload_api_queue_db_chromium` | Mixed workload maintains API p95 < 250ms, p99 < 600ms, errorRate < 0.02, queueLag <= 10s, with DB/WAL and Chromium RSS measured. | PASS: mixed p95=47.56ms, p99=116.68ms, errorRate=0, queueLagSec=0, pgActiveConns=6, dbSizeBytes=10942143, chromiumRssMiB=235.8. | `PASS` | report.md#per-criterion-matrix, metrics.json |
| `P07.9.telemetry_instrumentation_overhead` | API telemetry enabled (OTLP + SafeLogger + LowCardinalityMetrics) vs telemetry off adds < 5% p95 latency overhead with OTLP batches exported. | Measured baselineOff p95=2.23ms vs telemetryOn p95=3.12ms -> overheadPct=39.91% (otlpBatches=153, otlpBytes=1641528). | `FAIL` | report.md#telemetry-ab-comparison, metrics.json |
| `P09.12.resource_caps_and_headroom` | Isolated container RSS fits within 4vCPU/8GiB candidate with >= 20% headroom. | Measured total container RSS=461.99MiB; 4vCPU/8GiB headroom=7730.01MiB (94.36%). | `PASS` | report.md#capacity-and-comparators, metrics.json |
| `P09.13.synthetic_budget_and_cost_validation` | paidProviderCalls === 0, vpsProcurementExecuted === false, and 4vCPU/8GiB candidate compared analytically against 2vCPU/4GiB and 8vCPU/16GiB before procurement. | paidProviderCalls=0, vpsProcurementExecuted=false, fakeAiRequests=1642, comparators=2vCPU-4GiB:88.72%, 4vCPU-8GiB:94.36%, 8vCPU-16GiB:97.18%. | `PASS` | report.md#capacity-and-comparators, metrics.json |
| `P10.9.k6_scenarios_and_dropped_iterations` | All 6 k6 scenarios (smoke, baseline, burst, mixed, soak, recovery) execute on pinned grafana/k6:0.55.0 with 0 dropped iterations. | PASS: 6/6 scenarios executed, totalDroppedIterations=0. | `PASS` | report.md#k6-scenario-results, metrics.json |
| `P10.9.k6_negative_threshold_fail_closed` | k6 exits non-zero (exit code 99) when a threshold is breached. | Negative threshold test exited with code 99 (non-zero=true). | `PASS` | report.md#k6-scenario-results, logs/k6-negative-redacted.txt |

First failure / retries: Intentional negative threshold test exited `99` as expected.
Metrics / denominators / cost: See `metrics.json` (`paidProviderCalls: 0`).
Limitations and untested conditions: Windows 11 host containers used; 2vCPU/4GiB and 8vCPU/16GiB are analytical comparators; thresholds remain proposed pending human review.
Failure analysis and fallback: None.
Recommendation: Review proposed thresholds and 4vCPU/8GiB capacity headroom for Phase 9 acceptance.
Human acceptance / date: PENDING
