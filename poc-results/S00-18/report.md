# S00-18 Mixed Workload & Budget Benchmark Report
- Execution: COMPLETE
- Decision: ACCEPTED (recorded `2026-12-15T14:36+07:00` in [owner-acceptance.md](owner-acceptance.md))
- Hypothesis / scope: Benchmark isolated synthetic staging stack (Caddy proxy + NestJS API + Worker + PostgreSQL 18.7 + Chromium sandbox + local 127.0.0.1 fake providers) using pinned `grafana/k6:0.55.0` (`grafana/k6@sha256:b24f418fc99a26dd57904c952c03bfaf79462be18508acc45aafa07ff68e7df2`) across gates P06.8, P07.9, P09.12, P09.13, and P10.9.
- Prerequisite evidence: S00-07, S00-08, S00-10, S00-13, S00-16, S00-17.
- Commit SHA / artifact digest: `86a6f0ec66e41b2b7d01ed0aa79e2b06d64875e0` / `grafana/k6@sha256:b24f418fc99a26dd57904c952c03bfaf79462be18508acc45aafa07ff68e7df2`
- Environment / versions / architecture: See `environment.json` (Windows 11 x64 host, Docker Desktop, Node 24.18.0, PostgreSQL 18.7).
- Fixture version/hash/seed and rights: Synthetic only, seed `20261214`, `paidProviderCalls: 0`.
- Approved budget / workload / thresholds: `paidProviderCalls: 0`, `vpsProcurementExecuted: false`. All latency/overhead thresholds are **PROPOSED_PENDING_HUMAN_REVIEW**.
- Commands and actual output references: `node infra/scripts/benchmark-s00-18.mjs` (logs in `logs/`).

## Harness Pass vs Capacity Result
- **Harness Pass:** k6 (`grafana/k6:0.55.0`) executed all 6 scenarios + negative threshold fail-closed test (exit `99`) and captured full denominator metrics.
- **Capacity Result:** Measured total isolated container RSS = `510.98 MiB` (including Chromium `257.1 MiB`), leaving `93.76%` memory headroom on the `4vCPU/8GiB` candidate.

## k6 Scenario Results
| Scenario | Requests | RPS | p50 | p95 | p99 | Error Rate | Dropped Iterations | Thresholds |
|---|---|---|---|---|---|---|---|---|
| `smoke` | 151 | 29.81 | 13.16 ms | 32.17 ms | 61.92 ms | 0 | 0 | PASS |
| `baseline` | 1369 | 90.92 | 13.28 ms | 36.74 ms | 57.89 ms | 0 | 0 | PASS |
| `burst` | 2478 | 242.91 | 14.55 ms | 61.14 ms | 125.78 ms | 0 | 0 | PASS |
| `mixed` | 3144 | 156.19 | 13.69 ms | 55.3 ms | 87.05 ms | 0 | 0 | PASS |
| `soak` | 2328 | 92.93 | 12.08 ms | 31.14 ms | 54.63 ms | 0 | 0 | PASS |
| `recovery` | 1192 | 97.67 | 10.84 ms | 25.24 ms | 51.95 ms | 0 | 0 | PASS |

## Telemetry A/B Comparison
- Telemetry OFF p95: `61.49 ms` (p50: `17.14 ms`, reqs: `2043`)
- Telemetry ON (OTLP `sampleRate=0.1` -> 127.0.0.1, HTTP metrics 100%) p95: `60.59 ms` (p50: `18.66 ms`, reqs: `2011`, OTLP batches: `47`, OTLP bytes: `109284`)
- Measured p95 Overhead: `-1.46%` (proposed target: `< 5%`)

## Capacity and Comparators
| Envelope | Role | vCPU | RAM | Measured RSS | Headroom |
|---|---|---|---|---|---|
| `2vCPU-4GiB` | analytical_comparator | 2 | 4096 MiB | 510.98 MiB | 3585.02 MiB (87.52%) |
| `4vCPU-8GiB` | candidate | 4 | 8192 MiB | 510.98 MiB | 7681.02 MiB (93.76%) |
| `8vCPU-16GiB` | analytical_comparator | 8 | 16384 MiB | 510.98 MiB | 15873.02 MiB (96.88%) |

- Concurrent CPU utilization (mixed load): `228.85%` (`~2.29` cores across API + Postgres + Proxy + Chromium), supporting `4vCPU/8GiB` over `2vCPU/4GiB`.

- DB / WAL / Pool / I/O: activeConnections=`5`, xactCommit=`32112`, blksRead=`516`, blksHit=`169379`, walBytes=`32782936`, dbSizeBytes=`10933951`
- Worker Queue: completedJobs=`3`, queuedJobs=`0`, oldestQueueLagSec=`0`
- Chromium Sandbox: cpuPct=`99.7%`, rssMiB=`257.1 MiB`, renderDurationMs=`9020 ms`

## Per-Criterion Matrix
| Criterion ID | Expected | Actual | Result | Evidence path |
|---|---|---|---|---|
| `P06.8.mixed_workload_api_queue_db_chromium` | Mixed workload maintains API p95 < 250ms, p99 < 600ms, errorRate < 0.02, queueLag <= 10s, with DB/WAL and Chromium RSS measured. | PASS: mixed p95=55.3ms, p99=87.05ms, errorRate=0, completedJobs=3, queuedJobs=0, queueLagSec=0, pgActiveConns=5, dbSizeBytes=10933951, chromiumRssMiB=257.1. | `PASS` | report.md#per-criterion-matrix, metrics.json |
| `P07.9.telemetry_instrumentation_overhead` | API telemetry enabled (OTLP + SafeLogger + LowCardinalityMetrics) vs telemetry off adds < 5% p95 latency overhead with OTLP batches exported. | Measured baselineOff p95=61.49ms vs telemetryOn p95=60.59ms -> overheadPct=-1.46% (otlpBatches=47, otlpBytes=109284). | `PASS` | report.md#telemetry-ab-comparison, metrics.json |
| `P09.12.resource_caps_and_headroom` | Isolated container RSS fits within 4vCPU/8GiB candidate with >= 20% headroom. | Measured total container RSS=510.98MiB; 4vCPU/8GiB headroom=7681.02MiB (93.76%). | `PASS` | report.md#capacity-and-comparators, metrics.json |
| `P09.13.synthetic_budget_and_cost_validation` | paidProviderCalls === 0, vpsProcurementExecuted === false, and 4vCPU/8GiB candidate compared analytically against 2vCPU/4GiB and 8vCPU/16GiB before procurement. | paidProviderCalls=0, vpsProcurementExecuted=false, fakeAiRequests=1705, comparators=2vCPU-4GiB:87.52%, 4vCPU-8GiB:93.76%, 8vCPU-16GiB:96.88%. | `PASS` | report.md#capacity-and-comparators, metrics.json |
| `P10.9.k6_scenarios_and_dropped_iterations` | All 6 k6 scenarios (smoke, baseline, burst, mixed, soak, recovery) execute on pinned grafana/k6:0.55.0 with 0 dropped iterations. | PASS: 6/6 scenarios executed, totalDroppedIterations=0. | `PASS` | report.md#k6-scenario-results, metrics.json |
| `P10.9.k6_negative_threshold_fail_closed` | k6 exits non-zero (exit code 99) when a threshold is breached. | Negative threshold test exited with code 99 (non-zero=true). | `PASS` | report.md#k6-scenario-results, logs/k6-negative-redacted.txt |

First failure / retries: Intentional negative threshold test exited `99` as expected.
Metrics / denominators / cost: See `metrics.json` (`paidProviderCalls: 0`).
Limitations and untested conditions: Windows 11 host containers used; 2vCPU/4GiB and 8vCPU/16GiB are analytical comparators; thresholds remain proposed pending human review.
Failure analysis and fallback: None.
Recommendation: Review proposed thresholds and 4vCPU/8GiB capacity headroom for Phase 9 acceptance.
Human acceptance / date: ACCEPTED / 2026-12-15T14:36+07:00 ([owner-acceptance.md](owner-acceptance.md))
