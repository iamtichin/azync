# Dependency graph

Topological waves (not dates or automatic authorization). A gate can be blocked by owner decision, real credentials/rights, native device or benchmark budget even when graph prerequisites pass. Optional S00-14 and S00-20 do not block S00-21. REL-01 is release / real-data gate. No two agents write shared contracts/migrations/lockfiles without coordination.

| Wave | Tasks eligible after prior dependencies |
|---|---|
| 1 | S00-01 |
| 2 | S00-02 |
| 3 | S00-03 |
| 4 | S00-04, S00-09 |
| 5 | S00-05, S00-06, S00-07, S00-11 |
| 6 | S00-08, S00-10, S00-12 |
| 7 | S00-13, S00-15 |
| 8 | S00-14, S00-16, S00-17 |
| 9 | S00-18, S00-19, S00-20 |
| 10 | S00-21 |
| 11 | REL-01 |

```mermaid
graph TD
  S00_01[S00-01 Monorepo and toolchain bootstrap]
  S00_02[S00-02 PostgreSQL and isolated test harness]
  S00_01 --> S00_02
  S00_03[S00-03 CI, agent workflow and evidence baseline]
  S00_01 --> S00_03
  S00_02 --> S00_03
  S00_04[S00-04 Safe telemetry and policy harness]
  S00_02 --> S00_04
  S00_03 --> S00_04
  S00_05[S00-05 Durable jobs and scheduler]
  S00_02 --> S00_05
  S00_03 --> S00_05
  S00_04 --> S00_05
  S00_06[S00-06 Gateway compatibility synthetic]
  S00_03 --> S00_06
  S00_04 --> S00_06
  S00_07[S00-07 Source rights and discovery extraction]
  S00_03 --> S00_07
  S00_04 --> S00_07
  S00_09 --> S00_07
  S00_08[S00-08 Agent and adaptive form orchestration]
  S00_04 --> S00_08
  S00_05 --> S00_08
  S00_09[S00-09 Browser sandbox and network boundary]
  S00_02 --> S00_09
  S00_03 --> S00_09
  S00_10[S00-10 PDF artifact and document feasibility]
  S00_05 --> S00_10
  S00_09 --> S00_10
  S00_11[S00-11 Authentication integration]
  S00_02 --> S00_11
  S00_03 --> S00_11
  S00_04 --> S00_11
  S00_12[S00-12 Mobile architecture and native lifecycle]
  S00_01 --> S00_12
  S00_03 --> S00_12
  S00_11 --> S00_12
  S00_13[S00-13 Notification and REST recovery]
  S00_05 --> S00_13
  S00_11 --> S00_13
  S00_12 --> S00_13
  S00_14[S00-14 Optional SSE enhancement]
  S00_13 --> S00_14
  S00_15[S00-15 Data security and deletion integration]
  S00_05 --> S00_15
  S00_10 --> S00_15
  S00_11 --> S00_15
  S00_16[S00-16 Observability, integrated acceptance and quality]
  S00_04 --> S00_16
  S00_05 --> S00_16
  S00_08 --> S00_16
  S00_10 --> S00_16
  S00_13 --> S00_16
  S00_15 --> S00_16
  S00_17[S00-17 Staging proxy and immutable build proof]
  S00_03 --> S00_17
  S00_09 --> S00_17
  S00_15 --> S00_17
  S00_18[S00-18 Mixed workload and budget benchmark]
  S00_07 --> S00_18
  S00_08 --> S00_18
  S00_10 --> S00_18
  S00_13 --> S00_18
  S00_16 --> S00_18
  S00_17 --> S00_18
  S00_19[S00-19 Backup restore and recovery drill]
  S00_15 --> S00_19
  S00_17 --> S00_19
  S00_20[S00-20 Optional tooling comparison]
  S00_16 --> S00_20
  S00_21[S00-21 Feasibility review and architecture finalization]
  S00_05 --> S00_21
  S00_06 --> S00_21
  S00_07 --> S00_21
  S00_08 --> S00_21
  S00_10 --> S00_21
  S00_11 --> S00_21
  S00_12 --> S00_21
  S00_13 --> S00_21
  S00_15 --> S00_21
  S00_16 --> S00_21
  S00_17 --> S00_21
  S00_18 --> S00_21
  S00_19 --> S00_21
  REL_01[REL-01 Production data and release readiness]
  S00_21 --> REL_01
```

Cross-gate evidence reuse: P04 → P06.4/P07.4/5/P09.3/11; P03 → P07.7/P08.8/9/P10.5; P05 → P10.8/P08.11; mobile Auth/F/P06.2/3/5/6 and P08.7; P06.8/P07.9/P09.12/P10.9 one mixed workload; P08.12/P09.9 one deletion/restore drill. Do not declare entire gate accepted just because a subset ran.

S00-21 may approve a limited Sprint01 slice with accepted relevant dependencies and explicitly blocked unrelated slices. Any graph exception requires owner decision and updated affected task prerequisites.
