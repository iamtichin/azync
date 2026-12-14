# S00-18 Mixed Workload & Budget Benchmark Report
- Execution: COMPLETE
- Decision: PENDING
- Hypothesis / scope: Benchmark isolated synthetic staging stack (Caddy proxy + NestJS API + Worker + PostgreSQL 18.7 + Chromium sandbox + local 127.0.0.1 fake providers) using pinned `grafana/k6:0.55.0` (`grafana/k6@sha256:b24f418fc99a26dd57904c952c03bfaf79462be18508acc45aafa07ff68e7df2`) across gates P06.8, P07.9, P09.12, P09.13, and P10.9.
- Prerequisite evidence: S00-07, S00-08, S00-10, S00-13, S00-16, S00-17.
- Commit SHA / artifact digest: `4a0a39a14b78b37bc443d2b7be497e5453a01351` / `grafana/k6@sha256:b24f418fc99a26dd57904c952c03bfaf79462be18508acc45aafa07ff68e7df2`
- Environment / versions / architecture: See `environment.json` (Windows 11 x64 host, Docker Desktop, Node 24.18.0, PostgreSQL 18.7).
- Fixture version/hash/seed and rights: Synthetic only, seed `20261214`, `paidProviderCalls: 0`.
- Approved budget / workload / thresholds: `paidProviderCalls: 0`, `vpsProcurementExecuted: false`. All latency/overhead thresholds are **PROPOSED_PENDING_HUMAN_REVIEW**.
- Commands and actual output references: `node infra/scripts/benchmark-s00-18.mjs` (logs in `logs/`).

## Harness Pass vs Capacity Result
- **Harness Pass:** k6 (`grafana/k6:0.55.0`) executed all 6 scenarios + negative threshold fail-closed test (exit `99`) and captured full denominator metrics.
- **Capacity Result:** Measured total isolated container RSS = `449.57 MiB` (including Chromium `230.2 MiB`), leaving `94.51%` memory headroom on the `4vCPU/8GiB` candidate.

## k6 Scenario Results
| Scenario | Requests | RPS | p50 | p95 | p99 | Error Rate | Dropped Iterations | Thresholds |
|---|---|---|---|---|---|---|---|---|
| `smoke` | 142 | 28.16 | 18.32 ms | 40.77 ms | 78.89 ms | 0 | 0 | PASS |
| `baseline` | 1206 | 79.86 | 18.51 ms | 72.95 ms | 122.05 ms | 0 | 0 | PASS |
| `burst` | 2232 | 219.03 | 19.9 ms | 107.87 ms | 228.86 ms | 0 | 0 | PASS |
| `mixed` | 3076 | 152.75 | 15.86 ms | 57.92 ms | 112.59 ms | 0 | 0 | PASS |
| `soak` | 2179 | 86.97 | 14.31 ms | 46.88 ms | 82.97 ms | 0 | 0 | PASS |
| `recovery` | 1178 | 97.57 | 11.52 ms | 30.59 ms | 47.76 ms | 0 | 0 | PASS |

## Telemetry A/B Comparison
- Telemetry OFF p95: `4.33 ms` (p50: `2.63 ms`, reqs: `3756`)
- Telemetry ON (OTLP -> 127.0.0.1) p95: `6.23 ms` (p50: `3.21 ms`, reqs: `3586`, OTLP batches: `57`)
- Measured p95 Overhead: `43.88%` (proposed target: `< 5%`)

## Capacity and Comparators
| Envelope | Role | vCPU | RAM | Measured RSS | Headroom |
|---|---|---|---|---|---|
| `2vCPU-4GiB` | analytical_comparator | 2 | 4096 MiB | 449.57 MiB | 3646.43 MiB (89.02%) |
| `4vCPU-8GiB` | candidate | 4 | 8192 MiB | 449.57 MiB | 7742.43 MiB (94.51%) |
| `8vCPU-16GiB` | analytical_comparator | 8 | 16384 MiB | 449.57 MiB | 15934.43 MiB (97.26%) |

- DB / WAL / Pool / I/O: activeConnections=`5`, xactCommit=`25658`, blksRead=`516`, blksHit=`154785`, walBytes=`32775832`, dbSizeBytes=`10958527`
- Worker Queue: completedJobs=`5`, queuedJobs=`0`, oldestQueueLagSec=`0`
- Chromium Sandbox: cpuPct=`100.88%`, rssMiB=`230.2 MiB`, renderDurationMs=`9077 ms`

## Per-Criterion Matrix
| Criterion ID | Expected | Actual | Result | Evidence path |
|---|---|---|---|---|
| `P06.8.mixed_workload_api_queue_db_chromium` | Mixed workload maintains API p95 < 250ms, p99 < 600ms, errorRate < 0.02, queueLag <= 10s, with DB/WAL and Chromium RSS measured. | PASS: mixed p95=57.92ms, p99=112.59ms, errorRate=0, completedJobs=5, queuedJobs=0, queueLagSec=0, pgActiveConns=5, dbSizeBytes=10958527, chromiumRssMiB=230.2. | `PASS` | report.md#per-criterion-matrix, metrics.json |
| `P07.9.telemetry_instrumentation_overhead` | API telemetry enabled (OTLP + SafeLogger + LowCardinalityMetrics) vs telemetry off adds < 5% p95 latency overhead with OTLP batches exported. | Measured baselineOff p95=4.33ms vs telemetryOn p95=6.23ms -> overheadPct=43.88% (otlpBatches=57, otlpBytes=1613934). | `FAIL` | report.md#telemetry-ab-comparison, metrics.json |
| `P09.12.resource_caps_and_headroom` | Isolated container RSS fits within 4vCPU/8GiB candidate with >= 20% headroom. | Measured total container RSS=449.57MiB; 4vCPU/8GiB headroom=7742.43MiB (94.51%). | `PASS` | report.md#capacity-and-comparators, metrics.json |
| `P09.13.synthetic_budget_and_cost_validation` | paidProviderCalls === 0, vpsProcurementExecuted === false, and 4vCPU/8GiB candidate compared analytically against 2vCPU/4GiB and 8vCPU/16GiB before procurement. | paidProviderCalls=0, vpsProcurementExecuted=false, fakeAiRequests=1657, comparators=2vCPU-4GiB:89.02%, 4vCPU-8GiB:94.51%, 8vCPU-16GiB:97.26%. | `PASS` | report.md#capacity-and-comparators, metrics.json |
| `P10.9.k6_scenarios_and_dropped_iterations` | All 6 k6 scenarios (smoke, baseline, burst, mixed, soak, recovery) execute on pinned grafana/k6:0.55.0 with 0 dropped iterations. | PASS: 6/6 scenarios executed, totalDroppedIterations=0. | `PASS` | report.md#k6-scenario-results, metrics.json |
| `P10.9.k6_negative_threshold_fail_closed` | k6 exits non-zero (exit code 99) when a threshold is breached. | Negative threshold test exited with code 99 (non-zero=true). | `PASS` | report.md#k6-scenario-results, logs/k6-negative-redacted.txt |

First failure / retries: Intentional negative threshold test exited `99` as expected.
Metrics / denominators / cost: See `metrics.json` (`paidProviderCalls: 0`).
Limitations and untested conditions: Windows 11 host containers used; 2vCPU/4GiB and 8vCPU/16GiB are analytical comparators; thresholds remain proposed pending human review.
Failure analysis and fallback: None.
Recommendation: Review proposed thresholds and 4vCPU/8GiB capacity headroom for Phase 9 acceptance.
Human acceptance / date: PENDING
