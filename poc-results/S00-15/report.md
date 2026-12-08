# S00-15 Data Security and Deletion Integration — PoC Report

- **Task:** `S00-15` (`Data security and deletion integration`)
- **Branch:** `feat/s00-15-security-deletion` (atop `main` `ca212f1`)
- **Gates:** `P08.4`, `P08.5`, `P08.12`, `P08.10` (integration re-verification)
- **Execution:** `COMPLETE` (`paidProviderCalls: 0`, `costUsd: 0`, `0` new external npm dependencies)
- **Decision:** `PENDING` owner acceptance (`O-09` production legal retention, encrypted field list, and KMS lifecycle remain `PENDING` downstream)

## Summary of Implementation

1. **AEAD Encryption, Key Rotation & Synthetic Recovery (`@azync/security`):**
   - Added [aead.ts](../../packages/security/src/aead.ts) using Node `24.18.0` `node:crypto` (`aes-256-gcm`) with 96-bit random IV (`12` bytes), 128-bit auth tag (`16` bytes), explicit AAD binding (`accountId|fieldName|keyVersion`), and versioned envelope (`AeadEnvelope`).
   - Added `AeadKeyring` supporting multi-key decryption across historical versions, zero-downtime `reencryptField` rotation, and `verifySyntheticBackupRecovery` (`P08.5`).
   - Fails closed on missing/unknown `keyVersion`, wrong key, tampered IV/tag/ciphertext, placeholder/short keys, AAD delimiter injection, or mismatched AAD without leaking secret material.

2. **Selective PostgreSQL RLS, Encrypted Payload Store & Deletion Ledger (`@azync/database`):**
   - Added [rls.ts](../../packages/database/src/rls.ts) exporting `RLS_ENABLED_TABLES`, `setAccountRlsInTx`, and `withAccountRls` (`withTenantTransaction`), setting transaction-scoped `set_config('app.account_id', accountId, true)`.
   - Updated [schema.ts](../../packages/database/src/schema.ts) and generated Drizzle migration [0007_gorgeous_sumo.sql](../../packages/database/drizzle/0007_gorgeous_sumo.sql) adding `accounts.account_epoch`, `account_encrypted_payloads`, and immutable `deletion_ledger` (deliberately without FK cascade to `accounts` so tombstones survive synthetic snapshot restore).
   - Enabled `ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY` with fail-closed `NULLIF(current_setting('app.account_id', true), '')` policies on all 18 account-scoped private tables (`usage_reservations`, `usage_events`, `audit_events`, `job_runs`, `schedule_definitions`, `cv_drafts`, `cv_revisions`, `cv_artifacts`, `document_kits`, `job_observations`, `synthetic_items`, `account_encrypted_payloads`, `agent_form_checkpoints`, `agent_tool_executions`, `job_checkpoints`, `schedule_occurrences`, `rate_limit_buckets`, `discovery_runs`), with `audit_events` `WITH CHECK` also allowing system/unauthenticated `account_id IS NULL` inserts while keeping `SELECT` strictly tenant-isolated.
   - Wired `withAccountRls` / `setAccountRlsInTx` across `@azync/security`, `@azync/jobs`, `@azync/ai-runtime`, `@azync/job-discovery`, `apps/api`, `apps/worker`, and all integration test suites under non-owner `api_runtime` and `worker_runtime` (`NOBYPASSRLS`) roles.

3. **Account Deletion, Fencing & Reconciliation Coordinator (`apps/api`):**
   - Added [deletion-coordinator.ts](../../apps/api/src/security/deletion-coordinator.ts) (`AccountDeletionService`, `FakeProcessorDeletionSink`, `assertAccountActiveAndNotDeleted`) and wired `POST /me/delete` into [controller.ts](../../apps/api/src/auth/controller.ts) and [guard.ts](../../apps/api/src/auth/guard.ts).
   - Immediately sets `accounts.status = 'deleted'`, increments `accountEpoch`, revokes `auth_session`, fences pending `job_runs` (`consentRevokedAt`, `status = 'cancelled'`) and `schedule_definitions` (`status = 'revoked'`), purges private DB rows and local CV artifacts, invokes `FakeProcessorDeletionSink` (`paidProviderCalls: 0`), emits redacted `audit_events`, and records `reconcile_required` on partial failure without false completion.

## P08.4 Selective PostgreSQL RLS

- Verified `pg_class.relrowsecurity = true` and `relforcerowsecurity = true` on all 18 `RLS_ENABLED_TABLES`.
- Verified with a single-connection pool (`max: 1`) under `api_runtime` and `worker_runtime` (`NOBYPASSRLS`) that missing `app.account_id` returns `0` rows and rejects `INSERT` (`42501`), rolled-back transactions do not leak `app.account_id` into subsequent pooled checkouts, and cross-tenant reads/writes fail closed.
- Verified all 10 integration test suites pass under `api_runtime` and `worker_runtime` with RLS enforced.

## P08.5 AEAD Encryption, Rotation, and Recovery

- Verified AES-256-GCM 96-bit IV, 128-bit auth tag, AAD binding, unknown `keyVersion`, wrong key, tampered IV/tag/ciphertext, mismatched AAD, and zero secret canary leaks in unit, security, and PostgreSQL integration tests.
- Verified `v1` -> `v2` key rotation and `verifySyntheticBackupRecovery` (`2/2` verified, `1` rotated, `0` failed) alongside RLS-protected `account_encrypted_payloads` persistence.

## P08.12 and P08.10 Account Deletion, Reconciliation, and Restore Fencing

- Verified `POST /me/delete` immediately revokes Better Auth sessions, fences `job_runs` (`consentRevokedAt`) and `schedule_definitions`, and blocks subsequent `GET /me` (`401`).
- Verified simulated processor failure returns `503`, sets `deletion_ledger.status = 'reconcile_required'`, and supports idempotent retry to `'completed'`.
- Verified synthetic DB snapshot restore (`accounts.status = 'active'` while `deletion_ledger` persists) remains blocked by `assertAccountActiveAndNotDeleted`, `AuthSessionGuard`, `better-auth.ts` `databaseHooks.session.create.before`, and `@azync/jobs` worker fences (`acquireLease`, `checkpointStep`, `completeJobRun`, `assertExecutionAuthorized`, `reclaimExpiredLeases`), and remains re-purgeable via `AccountDeletionService.requestAccountDeletion`.

## Limitations & Downstream Scope

- Synthetic data only (`paidProviderCalls: 0`, zero live KMS/SMTP/processor calls, zero real PII).
- `O-09` (production legal retention, encrypted field list, KMS/key lifecycle) remains `PENDING` downstream; production VPS `pgBackRest`/PITR restore drill belongs to `S00-19`.
- `apps/mobile/`, `poc-results/S00-01/bluestacks-check.png`, and `Azync_Final_Handoff/` were left untouched.
