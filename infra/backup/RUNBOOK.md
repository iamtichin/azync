# Azync Incident Containment & Backup Recovery Runbook (`P08.16`, `P09.9`, `P09.11`)

> **Scope:** Synthetic PoC (`S00-19`) and operational recovery sequence.  
> **Production Note:** Real-data production backup/PITR (`pgBackRest` WAL archiving + off-host staging restore) remains a `REL-01` release gate and requires human owner approval + production credentials.

## 1. Recovery Objectives & Boundaries
| Metric | Proposed Target (Test / Daily) | Synthetic PoC (`S00-19`) | Production (`REL-01`) |
|---|---|---|---|
| **RPO** | `<= 24h` (daily encrypted snapshot) | Measured synthetic snapshot-to-capture lag | `pgBackRest` WAL archiving + PITR |
| **RTO** | `< 4h` (isolated restore + verify + drain) | Measured synthetic container restore-to-ready | Staging/prod host recovery drill |
| **Workers** | **DISABLED** until all post-restore gates pass | Enforced by `assertWorkerRecoveryGatePassed()` | Enforced by entrypoint gate |

## 2. Phase 1 — Incident Containment (Before Restore)
1. **Freeze background execution immediately:** Stop/disable `worker` processes (`AZYNC_WORKER_ENABLED=false` / `docker compose stop worker`) so no queued `pg-boss` jobs, schedules, or notifications execute against a degraded or partially restored DB.
2. **Preserve forensic state without secrets:** Capture container logs, `pg_stat_activity`, and current `deletion_ledger` / tombstone journal checksums. Never log raw secrets, session tokens, passwords, or PII.
3. **Contain compromised credentials (if key/host compromise suspected):**
   - Revoke compromised KMS KEK IDs (`revokedKekIds` in `LocalSyntheticKmsAdapter` / KMS policy) and rotate active backup encryption key (`keyVersion`).
   - Rotate DB runtime passwords (`migrator`, `api_runtime`, `worker_runtime`) and Better Auth signing secrets.
   - Verify no unauthorized egress occurred (see `infra/network/egress-policy.json`).

## 3. Phase 2 — Backup Verification (Fail-Closed)
1. Retrieve the signed backup manifest and encrypted bundle from the off-host store (`SyntheticOffHostObjectStore.getVerifiedObject()`).
2. Run `verifyAndDecryptBackupBundle()` (`infra/scripts/backup-crypto.mjs`):
   - Validates `SignedBackupManifestSchema` (`formatVersion: 1`, `alg: aes-256-gcm`).
   - Decrypts manifest using the backup key + AAD (`azync-backup-manifest|v1|<backupId>|<keyVersion>`).
   - Verifies `manifestSha256` with `timingSafeEqual`.
   - Decrypts each compressed entry (`pg_dump`, `roles_snapshot`, `config_snapshot`, `wrapped_keyring`, `cv_artifact`, `deletion_tombstones`) with per-entry AAD, decompresses, and verifies byte length + `sha256`.
   - **Abort immediately** on wrong key, tampered ciphertext, invalid GCM auth tag, or checksum mismatch.

## 4. Phase 3 — Isolated Restore & Reconciliation
Keep workers **DISABLED** (`RecoveryGateState.status = 'PENDING'`) throughout this phase:
1. **Provision clean target PostgreSQL (`postgres:18.7`) & least-privilege roles:**
   - Run `provisionDatabaseRoles()` so `migrator`, `api_runtime`, and `worker_runtime` exist with `NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS`.
2. **Restore database & privileges:**
   - Run `restorePostgresInContainer()` (`pg_restore --no-owner --role=migrator --exit-on-error`).
   - Run `grantPgbossRuntimePrivileges()` as `migrator`.
   - Run `verifyRestoredRolesAndRls()` to confirm all 3 roles have `rolbypassrls = false` and all `RLS_ENABLED_TABLES` have `relrowsecurity = true` and `relforcerowsecurity = true`.
3. **Restore wrapped AEAD keyring & CV artifacts:**
   - Unwrap restored DEKs via `LocalSyntheticKmsAdapter` -> `AeadKeyring.fromWrappedKeys()`.
   - Verify older `keyVersion` records decrypt cleanly and match expected SHA-256.
   - Restore `cv_artifacts` files to isolated artifact storage and verify SHA-256 digests.
4. **Reconcile deleted accounts & revoked sessions:**
   - Replay the off-host `deletion_tombstones` journal through `AccountDeletionService.reconcileFromTombstoneJournal()` and `reconcilePendingDeletions()`.
   - Verify deleted accounts remain blocked (`assertAccountActiveAndNotDeleted` throws `FORBIDDEN`) with **0** restored sessions, artifacts, or encrypted payloads.
   - Verify revoked Better Auth sessions remain revoked/expired.

## 5. Phase 4 — Recovery Gate & Controlled Worker Re-Enablement
1. Mark recovery gate `VERIFIED` (`markVerifiedRecoveryGate()`) only after all 5 checks in `REQUIRED_RECOVERY_CHECKS` are `true`.
2. Start worker (`assertWorkerRecoveryGatePassed()` must succeed).
3. Drain/recover pending `pg-boss` jobs, due `schedule_definitions`, `usage_reservations`, and `notification_deliveries` and verify **zero duplicate canonical effects** via idempotency keys and unique occurrence constraints.

## 6. Abort / Rollback Criteria
- **Abort restore** if any manifest/checksum/GCM check fails, if `NOBYPASSRLS` or `FORCE ROW LEVEL SECURITY` is missing on any table, or if deletion tombstone reconciliation fails.
- Do not start workers until the root cause is resolved and all 5 recovery gate checks pass.
