# PR Summary — S00-15 Data Security and Deletion Integration

- **Task:** `S00-15` (`Data security and deletion integration`)
- **Branch:** `feat/s00-15-security-deletion` (atop `main` `ca212f1`)
- **Gates:** `P08.4`, `P08.5`, `P08.12`, `P08.10` (integration re-verification) — all `COMPLETE` / `PENDING` owner acceptance (`O-09` remains `PENDING` downstream)
- **New external npm dependencies:** `0` (`Ponytail full` mode)

## Changes
- `packages/security/src/{aead.ts,index.ts,ports.ts}`: AES-256-GCM `AeadKeyring` (96-bit IV, 128-bit tag, `accountId|fieldName|keyVersion` AAD, multi-key rotation, `verifySyntheticBackupRecovery`), `KmsKeyWrapPort` / `LocalSyntheticKmsAdapter` / `AeadKeyring.fromWrappedKeys`, and transaction-scoped RLS wiring in `PgUsageLedgerRepository`, `PgAuditTrailRepository`, and `PgOperatorMaskedQueryRepository`.
- `packages/database/src/{schema.ts,rls.ts,index.ts}` + `packages/database/drizzle/0007_gorgeous_sumo.sql`: `accounts.account_epoch`, `account_encrypted_payloads`, immutable `deletion_ledger`, `withAccountRls` / `setAccountRlsInTx`, and `ENABLE`/`FORCE ROW LEVEL SECURITY` on all 18 account-scoped private tables.
- `apps/api/src/{security/deletion-coordinator.ts,security/index.ts,auth/guard.ts,auth/controller.ts,auth/index.ts,auth/mount.ts,app.module.ts}`: `AccountDeletionService` (hard PII/credential/CV purge, `sanitizeDeletionReason`, `reconcilePendingDeletions`, `reconcileFromTombstoneJournal`), `FileDeletionTombstoneJournal` / `InMemoryDeletionTombstoneJournal`, `FakeProcessorDeletionSink` (`paidProviderCalls: 0`), `assertAccountActiveAndNotDeleted`, `POST /me/delete`, and `AuthSessionGuard` deletion-ledger/account-status enforcement.
- `packages/jobs/src/{runs.ts,scheduler.ts}`, `packages/job-discovery/src/repository.ts`, `apps/worker/src/documents/cv-render-worker.ts`: `withAccountRls` / `setAccountRlsInTx` wiring under non-owner runtime roles and in-place PII column scrubbing in `CvRenderWorker.purgeAccountCvData`.
- `tests/{unit,security,integration,support}/`: `S00-15` unit, security, and Testcontainers `postgres:18.7` integration tests plus RLS updates to existing integration suites.
- `tools/verify-compose-isolation.mjs`: `IR-S15-10` — wrapped `syntheticItems` inserts/selects in `verifyP095ConcurrentWorktrees` with `withAccountRls` (`acct_alpha` / `acct_beta`) and added cross-account isolation assertion (`connA` + `acct_beta` returns `[]`).
- `poc-results/S00-15/*`, `docs/poc/gate-register.json`, `docs/sprints/sprint-00/*`, `docs/execution/*`: PoC evidence bundle and `REVIEW` status updates.

## Rollback Notes
- Revert branch commits or drop migration `0007_gorgeous_sumo.sql` policies/tables in a forward migration; `apps/mobile/` is untouched.
