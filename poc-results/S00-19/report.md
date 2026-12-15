# S00-19 Report — Backup Restore and Recovery Drill (`P08.16`, `P09.9`, `P09.11`)

- Execution: `COMPLETE` (synthetic PoC scope; `P08.16` `PARTIAL` pending `REL-01` production drill)
- Decision: `ACCEPTED` (recorded `2026-12-15T14:36+07:00` in [owner-acceptance.md](owner-acceptance.md))
- Hypothesis / scope: Encrypted off-host backup bundle (`AES-256-GCM` + `gzip` + `SHA-256` manifest) stored in `SyntheticOffHostObjectStore` (`paidProviderCalls: 0`), fail-closed negative boundary checks, lost-host simulation & isolated `postgres:18.7` restore with `NOBYPASSRLS` + `FORCE ROW LEVEL SECURITY`, wrapped AEAD keyring unwrap, deletion tombstone & post-RPO revoked session reconciliation, worker startup gate, and zero-duplicate `job_runs` / `schedule_definitions` / `usage_reservations` / `notification_deliveries` recovery.
- Prerequisite evidence: `S00-15` (accepted), `S00-17` (accepted)
- Base commit SHA: `4a0a39a14b78b37bc443d2b7be497e5453a01351`
- Environment / versions / architecture: See `environment.json` (`Windows 11 x64`, `Node v24.18.0`, `Docker 29.9.3`, `postgres:18.7`).
- Fixture version/hash/seed and rights: `tests/fixtures/synthetic-accounts.v1.json` (`seed: 20261201`), synthetic only (`paidProviderCalls: 0`).
- Approved budget / workload / thresholds: `paidProviderCalls: 0`; synthetic RPO `<= 24h` (`86400s`), RTO `< 4h` (`14400s`).
- Commands and actual output references:
  - `pnpm lint` -> exit 0
  - `pnpm check:ts` -> exit 0
  - `pnpm exec vitest run tests/unit/s00-19-backup-crypto.spec.ts tests/security/s00-19-backup-boundaries.spec.ts` -> `2 passed (2)`, `8 passed (8)`
  - `pnpm exec vitest run tests/resilience/s00-19-backup-recovery.spec.ts` -> `1 passed (1)`, `1 passed (1)` (`20.7s`)
  - `pnpm exec vitest run tests/integration/s00-19-backup-recovery.spec.ts` -> `1 passed (1)`, `1 passed (1)` (`21.7s`)
  - See `logs/s00-19-drill-redacted.txt`

## Per-Criterion Matrix
| Criterion ID | Expected | Actual | Result | Evidence path |
|---|---|---|---|---|
| `P08.16.incident_containment_runbook` | Documented containment, key/session revocation, verification, restore, gate, abort criteria | `infra/backup/RUNBOOK.md` authored | `PASS` | `report.md#per-criterion-matrix` |
| `P08.16.worker_disabled_until_gate_verified` | Worker startup fails closed when gate missing/PENDING/FAILED/tampered | All negative gate checks threw `FORBIDDEN` | `PASS` | `report.md#per-criterion-matrix` |
| `P09.9.encrypted_offhost_backup_and_negative_boundaries` | AES-256-GCM + SHA-256 + immutable store; wrong key, outer/inner tamper, corrupt checksum fail closed | `3/3` unit + `5/5` security negative checks passed | `PASS` | `report.md#per-criterion-matrix` |
| `P09.9.lost_host_restore_roles_rls_keyring_artifacts` | Isolated `postgres:18.7` restore preserves `NOBYPASSRLS`, `FORCE RLS` (unscoped=0), v1 AEAD decrypt, CV artifact | `verifiedRoles=3`, `verifiedRlsTables=21`, unscoped=0, v1 plaintext & PDF SHA-256 matched | `PASS` | `logs/s00-19-drill-redacted.txt` |
| `P09.9.deletion_tombstone_and_revoked_session_reconcile` | Deleted account `acct_beta` blocked; post-RPO revoked session purged | `repurgedAccounts=1`, `failed=0`, `acct_beta` blocked, `revokedSessionsPurged=1` | `PASS` | `logs/s00-19-drill-redacted.txt` |
| `P09.9.synthetic_rpo_rto_targets` | Synthetic RPO `<= 86400s`, RTO `< 14400s` | `rpoSeconds=0.96`, `rtoSeconds=9.428` (resilience) / `1.224`, `9.656` (integration) | `PASS` | `metrics.json` |
| `P09.11.zero_duplicate_worker_recovery_after_restore` | `acquireLease`/`checkpointStep`/`completeJobRun`, `evaluateDueSchedules`, `PgUsageLedgerRepository`, `NotificationDispatchWorker` recover with 0 duplicates | `processedJobs=1` (`TASK_TERMINAL` on dup), `scheduleOccurrences=1`, `usageReservations=1` (`reconciled`), `usageEvents=1`, `notificationDeliveries=1` (`delivered_to_provider`), `pushSends=1` | `PASS` | `logs/s00-19-drill-redacted.txt` |

- First failure / retries: Round 1 review identified post-RPO session resurrection (`IR-S19-01`), incomplete worker recovery checks (`IR-S19-02`), inner manifest entry tamper + unscoped RLS + `tests/integration` wiring (`IR-S19-03`), and trailing whitespace / SHA / `agy-review.md` (`IR-S19-04`). All 4 resolved and re-verified post-edit.
- Metrics / denominators / cost: See `metrics.json` (`paidProviderCalls: 0`).
- Limitations and untested conditions: Uses synthetic local object store and isolated `postgres:18.7` Testcontainers rather than production `pgBackRest`/WAL PITR (`REL-01` release gate).
- Recommendation: Approve `S00-19` synthetic PoC scope (`P09.9`, `P09.11` S00-19 slice, `P08.16` synthetic containment/recovery slice); keep `REL-01` production `pgBackRest`/PITR drill gated on production credentials.
- Human acceptance / date: `ACCEPTED / 2026-12-15T14:36+07:00` ([owner-acceptance.md](owner-acceptance.md))
