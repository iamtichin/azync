# `agy` Self-Review — `S00-15` (`Data security and deletion integration`)

- **Classification:** `SELF_REVIEW`
- **Task ID:** `S00-15`
- **Branch / Base:** `feat/s00-15-security-deletion` atop `main` (`ca212f1`, PR `#41` merged), uncommitted working tree
- **Timestamp:** `2026-12-08T16:14+07:00` (Asia/Saigon)
- **Model:** `Gemini 4 Hydrogen (Medium)`
- **Phase Checklist:** Phases 1–6 `[x]`, Phases 7–9 `[ ]`

## Changed Paths
- `packages/security/src/{aead.ts,index.ts,ports.ts}`
- `packages/database/src/{schema.ts,rls.ts,index.ts}` and `packages/database/drizzle/0007_gorgeous_sumo.sql` (+ `drizzle/meta/*`)
- `packages/jobs/src/{runs.ts,scheduler.ts}`
- `packages/ai-runtime/src/orchestrator/{capabilities.ts,forms.ts}`
- `packages/job-discovery/src/repository.ts`
- `apps/api/src/{security/deletion-coordinator.ts,security/index.ts,auth/better-auth.ts,auth/guard.ts,auth/controller.ts,auth/index.ts,auth/mount.ts,app.module.ts}`
- `apps/worker/src/documents/cv-render-worker.ts`
- `tests/unit/s00-15-security-deletion.spec.ts`
- `tests/security/{rls-aead-deletion-boundary.spec.ts,auth-bola-session-boundary.spec.ts}`
- `tests/support/seed.ts`
- `tests/integration/{s00-15-security-deletion.spec.ts,pg-testcontainers.spec.ts,s00-04-telemetry-policy.spec.ts,s00-05-durable-jobs.spec.ts,s00-07-job-discovery.spec.ts,s00-08-orchestrator.spec.ts,s00-10-pdf-artifact.spec.ts,s00-11-auth.spec.ts}`
- `tools/verify-compose-isolation.mjs`
- `poc-results/S00-15/*`, `docs/poc/gate-register.json`, `docs/sprints/sprint-00/{backlog.json,backlog.csv,tasks/S00-15.md}`, `docs/execution/{CURRENT_TASK.md,PROJECT_STATUS.md,HANDOFF.md,BLOCKERS.md}`

## `ponytail-review` Self-Audit (correctness → safety → scale → risky-code tests → speed → lean)
1. **Correctness:**
   - Selective PostgreSQL RLS (`ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY`) is enforced on all 18 account-scoped private tables (`RLS_ENABLED_TABLES`), with `NULLIF(current_setting('app.account_id', true), '')` failing closed when `app.account_id` is absent or empty; `audit_events` `WITH CHECK` allows `account_id IS NULL` system writes while `USING` keeps tenant `SELECT` isolated.
   - `withAccountRls` / `setAccountRlsInTx` use transaction-scoped `set_config('app.account_id', accountId, true)` so pooled connections (`max: 1`) and `ROLLBACK` transactions never leak tenant context.
   - `AccountDeletionService` transitions `accounts.status = 'deleted'`, increments `accountEpoch`, revokes `auth_session`, fences pending `job_runs` (`consentRevokedAt`) and `schedule_definitions` (`revoked`), purges private DB rows and local CV artifacts, invokes `FakeProcessorDeletionSink`, and records `reconcile_required` on partial failure without false success.
   - `deletion_ledger` has no FK cascade to `accounts`, surviving synthetic snapshot restores so `assertAccountActiveAndNotDeleted`, `AuthSessionGuard`, `better-auth.ts` (`databaseHooks.session.create.before`), and `@azync/jobs` (`runs.ts`, `scheduler.ts`) keep resurrected deleted accounts blocked.
2. **Safety:**
   - `AeadKeyring` (`aes-256-gcm`, 96-bit random IV, 128-bit auth tag, explicit AAD `accountId|fieldName|keyVersion`) rejects placeholder/short keys, AAD delimiter injection, unknown `keyVersion`, wrong keys, tampered IV/tag/ciphertext, and mismatched AAD without leaking keys/plaintexts (`assertNoSecretCanaries` verified).
   - `paidProviderCalls: 0`, zero live KMS/SMTP/processor calls, zero real PII.
3. **Scale & Concurrency:**
   - `AccountDeletionService` locks `accounts` and `deletion_ledger` rows `FOR UPDATE` inside `withAccountRls`, making repeated or concurrent deletion/reconciliation requests idempotent (`alreadyCompleted` only when both `existingLedger.status === 'completed'` and `account.status === 'deleted'`).
   - `evaluateDueSchedules` and `reclaimExpiredLeases` iterate active non-deleted `accounts` per-tenant with `withAccountRls` when no `accountId` filter is passed (`shortcut: sequential per-account loop in worker sweep, upgrade to batched/cursor sweep if active account count grows large`).
4. **Risky-Code Tests:**
   - Unit (`tests/unit/s00-15-security-deletion.spec.ts`), security (`tests/security/rls-aead-deletion-boundary.spec.ts`), and Testcontainers `postgres:18.7` integration (`tests/integration/s00-15-security-deletion.spec.ts`) cover all positive and negative paths for `P08.4`, `P08.5`, `P08.12`, and `P08.10`, plus full regression across all 10 integration suites under `api_runtime` / `worker_runtime` (`NOBYPASSRLS`).
5. **Speed & Lean:**
   - `0` new external npm dependencies; reused `node:crypto`, `zod@4.6.7`, `drizzle-orm@0.45.4`, `better-auth@1.7.29`, and `AccountArtifactPurgePort` structural interface (avoiding a new package dependency in `apps/api/package.json`).

## Round 1, Round 2, Round 4 Section-1 Hardening & Round 5–6 Remediation Summary
- **Round 1 (`IR-S15-01`..`IR-S15-04`):**
  - `IR-S15-01`: Updated `audit_events` `WITH CHECK` in `0007_gorgeous_sumo.sql` to permit `account_id IS NULL` system inserts while keeping `USING` strictly tenant-isolated; removed `.returning()` from `PgAuditTrailRepository` insert and added integration coverage under `api_runtime`.
  - `IR-S15-02`: Added `assertAccountActiveAndNotDeletedInTx` across `acquireLease`, `checkpointStep`, `completeJobRun`, `assertExecutionAuthorized`, and `deletion_ledger` exclusion in `reclaimExpiredLeases` (`packages/jobs/src/runs.ts`), plus `account.status === 'deleted'` guard on `alreadyCompleted` in `deletion-coordinator.ts`.
  - `IR-S15-03`: Expanded `RLS_ENABLED_TABLES` and `0007_gorgeous_sumo.sql` + `AccountDeletionService` purge to cover `agent_form_checkpoints`, `agent_tool_executions`, `job_checkpoints`, `schedule_occurrences`, and `rate_limit_buckets` (`12` -> `17` tables), and wired `withAccountRls` in `packages/ai-runtime` and `s00-08`.
  - `IR-S15-04`: Added `deletion_ledger` and `accounts.status !== 'active'` check in `apps/api/src/auth/better-auth.ts` (`databaseHooks.session.create.before`) and asserted sign-in rejection in `s00-15-security-deletion.spec.ts`.
- **Round 2 (`IR-S15-05`, `IR-S15-06`):**
  - `IR-S15-05`: Added `discovery_runs` to `RLS_ENABLED_TABLES` (`17` -> `18` tables) and `0007_gorgeous_sumo.sql`, wrapped `discovery_runs` read in `tests/integration/s00-07-job-discovery.spec.ts` with `withAccountRls`, added `isNull(deletionLedger.accountId)` filter to `evaluateDueSchedules` (`packages/jobs/src/scheduler.ts`), and enforced `assertAccountActiveAndNotDeletedInTx` on `enqueueJobRun`, `approveJobRun`, `resumeJobRun` (`runs.ts`) and `triggerManualScheduleRun` (`scheduler.ts`) with negative tests in `rls-aead-deletion-boundary.spec.ts` and `s00-15-security-deletion.spec.ts`.
  - `IR-S15-06`: Synced `18`-table counts and `ca212f1` base commit metadata across `poc-results/S00-15/{environment.json,report.md,pr-summary.md,results-P08.4.json,results-P08.5.json,results-P08.12.json,results-P08.10.json,agy-review.md,logs/verification-summary.txt}` and executed full clean sequential post-edit verification without reverting `S00-12` metadata.

- **Round 4 (Section-1 Hardening):**
  - **Gap 1.1 (Complete PII, Credential & Private Content Purge):** Added `sanitizeDeletionReason`, deterministic tombstoned `accounts` scrub (`[DELETED]`, `buildDeletedAccountEmail`, `buildDeletedAccountSlug`), `forceRepurge` support, hard-delete of `auth_verification`, `auth_session`, `auth_account`, `auth_user`, `cv_artifacts`, `cv_revisions`, `cv_drafts`, and `document_kits`, full `job_runs` & `schedule_definitions` scrubbing (`deletion-coordinator.ts`), and in-place PII column scrubbing in `CvRenderWorker.purgeAccountCvData` (`cv-render-worker.ts`).
  - **Gap 1.2 (Off-DB Tombstone Journal & Pre-Deletion Snapshot Restore Reconciler):** Added `DeletionTombstoneRecordSchema`, `DeletionTombstoneJournalPort`, `InMemoryDeletionTombstoneJournal`, `FileDeletionTombstoneJournal` (NDJSON + fsync + fail-closed SHA-256 verification), and `AccountDeletionService.reconcileFromTombstoneJournal()` (`deletion-coordinator.ts`).
  - **Gap 1.3 (KMS Envelope Key-Wrapping Port & Bounded Reconciliation Sweep):** Added `WrappedDekRecordSchema`, `KmsKeyWrapPort`, `LocalSyntheticKmsAdapter` (`paidProviderCalls: 0`), and `AeadKeyring.fromWrappedKeys` (`packages/security/src/aead.ts`), plus `AccountDeletionService.reconcilePendingDeletions({ limit })` (`deletion-coordinator.ts`).
  - **Tests:** Added KMS wrapping, `sanitizeDeletionReason`, and `FileDeletionTombstoneJournal` tamper tests in `tests/security/rls-aead-deletion-boundary.spec.ts`, and complete DB/credential purge, `reconcilePendingDeletions`, and Scenario A + Scenario B snapshot-restore tests in `tests/integration/s00-15-security-deletion.spec.ts`.
- **Round 5–6 (`IR-S15-07`..`IR-S15-09`):**
  - `IR-S15-07`: In `AccountDeletionService.reconcileFromTombstoneJournal` (`apps/api/src/security/deletion-coordinator.ts`), added `accountAlreadyScrubbed` check and skipped accounts where `!options?.forceRepurgeAll && existingLedger?.status === 'completed' && existingLedger.accountEpoch >= entry.accountEpoch && accountAlreadyScrubbed`, incrementing `alreadyReconciled` in `TombstoneJournalReconcileReport` to avoid redundant re-purge calls and NDJSON/audit growth on repeat runs.
  - `IR-S15-08`: In `AccountDeletionService.requestAccountDeletion` (`apps/api/src/security/deletion-coordinator.ts`), reset `preservedStoragePurgedAt` and `preservedProcessorPurgedAt` to `null` when `input.forceRepurge` is true so storage and processor purge steps re-run on `forceRepurge`, while `reconcilePendingDeletions` omits `forceRepurge` so failed-sink retries preserve completed steps.
  - `IR-S15-09`: In `AccountDeletionService.requestAccountDeletion` (`apps/api/src/security/deletion-coordinator.ts`), enforced monotonic `accountEpoch` via `Math.max(account.status === 'deleted' ? account.accountEpoch : account.accountEpoch + 1, existingLedger?.accountEpoch ?? 0)` so snapshot rollbacks cannot downgrade `accountEpoch` below `existingLedger.accountEpoch` (preserving `accountEpoch >= 3` and `alreadyReconciled >= 1` on subsequent journal reconciliation).
- **Round 7 Post-CI (`IR-S15-10`, `2026-12-09T02:09+07:00`):**
  - `IR-S15-10`: In `tools/verify-compose-isolation.mjs` (`verifyP095ConcurrentWorktrees`), imported `withAccountRls` from `../packages/database/dist/index.js`, wrapped `syntheticItems` inserts and selects for `acct_alpha` (`connA`) and `acct_beta` (`connB`, `connBCheck`) in `withAccountRls(..., (tx) => ...)`, and added a cross-account isolation assertion (`withAccountRls(connA.db, 'acct_beta', (tx) => tx.select().from(syntheticItems))` returns `[]`), without modifying `poc-results/S00-02/compose-isolation-summary.json`.

## Skipped / Unchecked & Risks
- Round 7 (`IR-S15-10`) edits in `tools/verify-compose-isolation.mjs` were applied without running shell/terminal commands per remediation instructions; `pnpm check`, `pnpm build:ts`, and `node tools/verify-compose-isolation.mjs` remain to be executed by the receiving agent.
- `O-09` (production legal retention, encrypted field list, KMS/key lifecycle) and `S00-19` (production `pgBackRest`/PITR restore drill) remain downstream and untested against live infrastructure.
- `apps/mobile/`, `poc-results/S00-01/bluestacks-check.png`, and `Azync_Final_Handoff/` were not touched.
- Round 6 independent review (`agent-review.md`) approved for Phase 8 local checkpoint; `docs/execution/*` sync, Phase 8 local commit, and Phase 9 owner acceptance remain.

## Final Verification Results (Sequential Round 6 Post-Section-1-Hardening & `IR-S15-07`..`09` Run)
- `pnpm check` -> `EXIT 0` (`eslint .`, `pnpm check:ts`, `mobile:check-version` `3.47.7`, `flutter analyze` `0` issues in `9.9s`)
- `pnpm test:unit` -> `EXIT 0` (all workspace packages + `tests/unit` `10/10` files, `35/35` tests in `10.34s`)
- `pnpm test:smoke` -> `EXIT 0` (`4/4` in `29104.9411ms`)
- `pnpm test:security` -> `EXIT 0` (`10/10` files, `43/43` tests in `15.46s`)
- `pnpm exec vitest run tests/integration --fileParallelism=false` -> `EXIT 0` (`10/10` files, `45/45` tests in `468.91s`; `s00-15-security-deletion.spec.ts` `3/3` in `19814ms`)
- `pnpm poc:validate` -> `EXIT 0` (`14` PoC bundles / `72` results files, `0` schema/link/secret errors)
- `python tools/validate_handoff.py` -> `EXIT 0` (`22` task cards, acyclic graph, `92` gate records, `22` LV mappings, `4` SHA-pinned workflows)
- `git diff --check` -> `EXIT 0`
- `docker ps -a` -> `0` leftover test containers (only `buildx_buildkit_default`)

## Exact Next Action
- Update `docs/execution/{CURRENT_TASK.md,PROJECT_STATUS.md,HANDOFF.md}`, create a Phase 8 local checkpoint commit on `feat/s00-15-security-deletion` (no push/merge without owner authorization), and await Phase 9 owner acceptance.
