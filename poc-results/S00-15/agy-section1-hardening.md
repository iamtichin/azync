# `agy` Section-1 Security & Deletion Hardening Spec — `S00-15` (Round 4)

Read `AGENTS.md`, `docs/sprints/sprint-00/tasks/S00-15.md`, `docs/security/SECURITY.md`, `docs/decisions/OPEN_DECISIONS.md` (`O-09`), `docs/engineering/AGENT_WORKFLOW.md`, `docs/engineering/HANDOFF_PROTOCOL.md`, and `poc-results/S00-15/{agy-review.md,agent-review.md}`.

Apply **Ponytail (`full` mode)** and keep **Gemini 4 Hydrogen (Medium)** active throughout.
Hard boundaries:
- **0 new external npm dependencies** (`package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` MUST remain completely untouched vs `origin/main` `ca212f1`).
- **0 DB schema migration changes** (`packages/database/src/schema.ts` and `packages/database/drizzle/*` remain untouched).
- **Synthetic data only (`paidProviderCalls: 0`, zero live KMS/cloud/network calls, zero real PII).**
- Do **NOT** touch `apps/mobile/`, `tests/fixtures/mobile/`, `poc-results/S00-12/`, `poc-results/S00-01/bluestacks-check.png`, or `Azync_Final_Handoff/`. Keep `O-09` and all `S00-15` gate `decision` values `"PENDING"`. Do **NOT** commit or push.

---

## Required Section-1 Hardening Changes

### 1. Gap 1.1 — Complete PII, Credential & Private Content Purge (`apps/api/src/security/deletion-coordinator.ts` & `apps/worker/src/documents/cv-render-worker.ts`)

Currently `POST /me/delete` (`AccountDeletionService.requestAccountDeletion`) leaves residual PII and credentials in PostgreSQL:
- Soft-deletes `cv_artifacts`, `cv_revisions`, `cv_drafts`, `document_kits` (`deletedAt = now`), leaving full user CV JSONB (`profileData`, `snapshotData`, `verifiedEvidence`, `claims`, `title`, `targetRole`, `targetCompany`, `storageKey`).
- Deletes `auth_session`, but leaves `auth_account` (`password` hash, OAuth `accessToken`/`refreshToken`/`idToken`), `auth_verification` (email/reset verification rows), `auth_user` (`name`, `email`, `image`), and `accounts` (`displayName`, `email`, `slug`).
- Leaves `job_runs.resultSummary` / `job_runs.payloadAllowlist` on historical/cancelled runs and `schedule_definitions.name` on revoked schedules.
- Writes raw user-supplied `reason` verbatim into `deletion_ledger.reason` and `audit_events` (risking immutable tombstone PII contamination if a client passes free-text PII in `reason`).

**Implement the smallest complete fix:**
1. In `apps/api/src/security/deletion-coordinator.ts`:
   - Export `sanitizeDeletionReason(raw: string | undefined): string`: trim input; if non-empty, matches `/^[a-z0-9_-]{1,64}$/i`, and `redactSensitiveValue(trimmed) === trimmed`, return `trimmed.toLowerCase()` (preserving machine codes like `'user_requested'`, `'user_requested_synthetic'`, `'reconcile_retry'`, `'post_restore_repurge'`, `'tombstone_journal_reconcile'`); otherwise normalize to `'user_requested'`. Use this sanitized `reason` everywhere (`deletion_ledger`, `audit_events`, `processorSink`, `tombstoneJournal`).
   - Export deterministic tombstoned account scrub helpers using `createHash('sha256').update(accountId, 'utf8').digest('hex').slice(0, 16)`:
     - `buildDeletedAccountEmail(accountId)` -> `` `deleted+${digest16}@deleted.invalid` ``
     - `buildDeletedAccountSlug(accountId)` -> `` `deleted-${digest16}` ``
     - Scrub `accounts` row inside `phase1` (`status: 'deleted'`, `displayName: '[DELETED]'`, `email: buildDeletedAccountEmail(input.accountId)`, `slug: buildDeletedAccountSlug(input.accountId)`, `accountEpoch: nextEpoch`, `updatedAt: now`).
     - Support optional `forceRepurge?: boolean` on `RequestAccountDeletionInput`. Only short-circuit `alreadyCompleted: true` when `!input.forceRepurge && existingLedger?.status === 'completed' && account.status === 'deleted' && account.displayName === '[DELETED]'`.
   - Before deleting `authUsers`, query `linkedUsers = await tx.select({ id: authUsers.id, email: authUsers.email }).from(authUsers).where(eq(authUsers.accountId, input.accountId))`.
     - Collect candidate emails (`linkedUsers.map(u => u.email)` + `linkedUsers.map(u => u.email.trim().toLowerCase())` + pre-scrub `account.email` if not ending with `@deleted.invalid`).
     - Delete matching `authVerifications` (`or(inArray(authVerifications.identifier, candidateEmails), inArray(authVerifications.value, userIds))` guarded when arrays are non-empty).
     - Hard-`DELETE` `authSessions` (`inArray(authSessions.userId, userIds)`), `authAccounts` (`inArray(authAccounts.userId, userIds)`), and `authUsers` (`eq(authUsers.accountId, input.accountId)`).
   - Fence active `jobRuns` (`queued`, `running`, `waiting_input`, `waiting_approval`) by setting `status: 'cancelled'`, `consentRevokedAt: now`, `errorCode: 'ACCOUNT_DELETED'`, `leaseOwner: null`, `leaseToken: null`, `leaseExpiresAt: null`, `payloadAllowlist: {}`, `resultSummary: null`, `updatedAt: now`, `completedAt: now`; AND scrub all remaining historical `jobRuns` for `input.accountId` (`payloadAllowlist: {}`, `resultSummary: null`, `leaseOwner: null`, `leaseToken: null`, `leaseExpiresAt: null`).
   - When revoking `scheduleDefinitions` for `input.accountId`, set `{ status: 'revoked', name: '[DELETED]', lastOccurrenceKey: null, updatedAt: now }`.
   - Hard-`DELETE` `cvArtifacts`, `cvRevisions`, `cvDrafts`, and `documentKits` for `input.accountId` (in FK-safe order: `cvArtifacts` -> `cvRevisions` -> `cvDrafts` -> `documentKits`).
2. In `apps/worker/src/documents/cv-render-worker.ts` (`purgeAccountCvData`):
   - Keep `update` semantics so `tests/integration/s00-10-pdf-artifact.spec.ts` remains 100% compatible, AND scrub all PII columns in-place:
     - `cvArtifacts`: `{ status: 'purged', storageKey: '[PURGED]', deletedAt: now, updatedAt: now }`
     - `cvRevisions`: `{ snapshotData: {}, deletedAt: now }`
     - `cvDrafts`: `{ title: '[PURGED]', profileData: {}, deletedAt: now, updatedAt: now }`
     - `documentKits`: `{ targetRole: '[PURGED]', targetCompany: '[PURGED]', verifiedEvidence: [], claims: [], deletedAt: now, updatedAt: now }`

---

### 2. Gap 1.2 — Off-Database Tombstone Journal & Pre-Deletion Snapshot Restore Reconciler (`apps/api/src/security/deletion-coordinator.ts`)

If PostgreSQL is restored from a snapshot taken *before* `POST /me/delete` (`P08.12` -> `S00-19` disaster recovery), PostgreSQL's `deletion_ledger` would not have the post-snapshot deletion row unless tombstones are also journaled outside PostgreSQL and reconciled before resuming traffic/workers.

**Implement the smallest complete fix in `apps/api/src/security/deletion-coordinator.ts` (`0` new deps):**
1. Define Zod-validated `DeletionTombstoneRecordSchema` (`.strict()`):
   - `{ v: 1, accountId: string, accountEpoch: number (int >= 1), status: 'in_progress' | 'reconcile_required' | 'completed', reason: string, requestedAt: string, updatedAt: string, digest: string }`
   - Compute deterministic SHA-256 hex `digest` over `` `v1|${accountId}|${accountEpoch}|${status}|${reason}|${requestedAt}|${updatedAt}` `` (`0` PII stored in record).
2. Define `DeletionTombstoneJournalPort`:
   - `append(entry: Omit<DeletionTombstoneRecord, 'v' | 'digest'>): Promise<DeletionTombstoneRecord>`
   - `readAllLatest(): Promise<DeletionTombstoneRecord[]>` — parses every entry, verifies `DeletionTombstoneRecordSchema` AND constant-time/exact SHA-256 `digest` match (throwing `SafeAppError('VALIDATION_FAILED', 'Corrupted deletion tombstone journal entry')` fail-closed on malformed JSON, invalid schema, or tampered `digest`), and deduplicates by `accountId` keeping the latest record (highest `accountEpoch`, tie-breaking by status progression / latest order in journal).
3. Implement:
   - `InMemoryDeletionTombstoneJournal` (default 4th constructor parameter on `AccountDeletionService` so all existing 3-arg callsites stay 100% compatible).
   - `FileDeletionTombstoneJournal(filePath: string)` using `node:fs/promises` (`mkdir(dirname(filePath), { recursive: true })`, `open(filePath, 'a')` -> `write(JSON.stringify(record) + '\n')` -> `sync()` -> `close()`; `readAllLatest()` returns `[]` if `ENOENT`, otherwise verifies every non-empty NDJSON line fail-closed). Also support `simulateWriteFailure = false` for deterministic fault-injection testing.
4. Wire into `AccountDeletionService`:
   - In `requestAccountDeletion` (after `phase1` commits in PG, inside the `try { ... } catch` block so journal write failures mark `deletion_ledger.status = 'reconcile_required'` and throw `SafeAppError('PROVIDER_UNAVAILABLE', ...)` — never returning false `completed`!):
     1. Append `'in_progress'` tombstone to `this.tombstoneJournal`.
     2. Purge artifact storage and processor sink (as before).
     3. Append `'completed'` tombstone to `this.tombstoneJournal` BEFORE updating `deletion_ledger.status = 'completed'`.
   - Add `reconcileFromTombstoneJournal(options?: { now?: Date }): Promise<TombstoneJournalReconcileReport>`:
     - Reads verified entries via `await this.tombstoneJournal.readAllLatest()`.
     - For each `entry`:
       - Checks if `accounts` row exists in PostgreSQL.
       - Upserts `deletion_ledger` tombstone in PostgreSQL so even accounts absent from an older snapshot (created & deleted after snapshot!) have their `deletion_ledger` row restored (`accountEpoch = Math.max((existingAccount?.accountEpoch ?? 0) + (existingAccount && existingAccount.status !== 'deleted' ? 1 : 0), existingLedger?.accountEpoch ?? 0, entry.accountEpoch)`).
       - If `accounts` row exists, runs `await this.requestAccountDeletion({ accountId: entry.accountId, actorRole: 'system', reason: 'tombstone_journal_reconcile', forceRepurge: true, now })` to wipe all resurrected DB PII/auth/CV/sessions/jobs/schedules + storage + processor sink!
       - If `accounts` row does NOT exist in the snapshot, still runs `this.storage.purgeAccountArtifacts(entry.accountId)`, `await this.processorSink.purgeAccount(...)`, appends `'completed'` to `this.tombstoneJournal`, and updates `deletion_ledger.status = 'completed'`.
       - Catches per-account `SafeAppError` so one sink failure marks `reconcile_required` and records `{ accountIdMasked: maskAccountId(entry.accountId), errorCode }` without aborting remaining accounts.
     - Returns `{ journalEntries, rehydratedLedgers, repurgedAccounts, failed, errors, paidProviderCalls: 0 }`.

---

### 3. Gap 1.3 — KMS Envelope Key-Wrapping Port (`packages/security/src/aead.ts`) & Bounded Reconciliation Sweep (`apps/api/src/security/deletion-coordinator.ts`)

1. **KMS Envelope Wrapping (`packages/security/src/aead.ts`, exported via `@azync/security`):**
   - Add `WrappedDekRecordSchema` (`.strict()`): `{ v: 1, alg: 'aes-256-gcm', kekId: string, keyVersion: string, iv: string, tag: string, wrappedKey: string }` and `WrappedDekRecord`.
   - Add `KmsKeyWrapPort`:
     - `readonly paidProviderCalls: 0`
     - `wrapDek(input: { keyVersion: string; plaintextDek: Buffer | string; kekId?: string }): Promise<WrappedDekRecord>`
     - `unwrapDek(input: { keyVersion: string; record: unknown }): Promise<Buffer>`
   - Implement `LocalSyntheticKmsAdapter` (`paidProviderCalls = 0 as const`):
     - Constructor config: `{ activeKekId: string; keks: Record<string, Buffer | string>; revokedKekIds?: readonly string[] }`.
     - Validate `kekId` / `keyVersion` with `assertAadSegment` and KEK key material with `parseAeadKeyMaterial` (`32` bytes, rejects placeholders/short keys).
     - Bind domain-separated AAD `Buffer.from(\`azync-dek-wrap|\${safeKeyVersion}|\${safeKekId}\`, 'utf8')` using `aes-256-gcm` (`12`-byte IV, `16`-byte auth tag).
     - Fail closed (`SafeAppError` `'FORBIDDEN'` or `'VALIDATION_FAILED'`, never leaking raw key material) on unknown `kekId`, revoked `kekId`, mismatched `input.keyVersion !== parsed.data.keyVersion`, invalid schema/nonce/tag length, or tampered `wrappedKey`/`tag`.
   - Add `static async fromWrappedKeys(kms: KmsKeyWrapPort, config: { activeKeyVersion: string; wrappedKeys: Record<string, unknown> }): Promise<AeadKeyring>` on `AeadKeyring`:
     - Unwraps every configured `keyVersion` via `kms.unwrapDek`, constructs `new AeadKeyring(...)`, and zero-fills temporary unwrapped buffers (`dekBuf.fill(0)`) in a `finally` block after `AeadKeyring` copies them.
2. **Bounded Reconciliation Sweep (`AccountDeletionService.reconcilePendingDeletions` in `apps/api/src/security/deletion-coordinator.ts`):**
   - `async reconcilePendingDeletions(options?: { limit?: number; now?: Date }): Promise<DeletionReconcileSweepReport>`:
     - Validate `limit = options?.limit ?? 25`: must be an integer between `1` and `100` inclusive (throw `SafeAppError('VALIDATION_FAILED', 'Reconciliation limit must be an integer between 1 and 100')` otherwise).
     - Query `deletion_ledger` where `inArray(deletionLedger.status, ['in_progress', 'reconcile_required'])`, ordered by `asc(deletionLedger.updatedAt)`, `.limit(limit)`.
     - Retry deletion per row (supporting both existing `accounts` rows and ledger-only tombstones), catching per-account failures without aborting the batch, and returning `{ scanned, completed, failed, errors: Array<{ accountIdMasked: string; errorCode: string }>, paidProviderCalls: 0 }`.

---

## 4. Required Unit, Security & Integration Tests

1. **`tests/security/rls-aead-deletion-boundary.spec.ts` (and/or `packages/security/src/security.spec.ts`):**
   - Test `LocalSyntheticKmsAdapter` + `AeadKeyring.fromWrappedKeys`:
     - Positive wrap -> unwrap -> `AeadKeyring.fromWrappedKeys` field encrypt/decrypt/rotate (`paidProviderCalls === 0`, `assertNoSecretCanaries` on `WrappedDekRecord`).
     - Negative fail-closed cases: placeholder/short KEK rejected; tampered `wrappedKey` or `tag` rejected (`FORBIDDEN`); `keyVersion` swap attack (`v1` record passed as `v2`) rejected via AAD mismatch (`FORBIDDEN`); revoked `kekId` rejected (`FORBIDDEN`).
   - Test `sanitizeDeletionReason` & `FileDeletionTombstoneJournal`:
     - Free-text PII / canary in `reason` (e.g. `"Delete user alice@example.com SYNTH_CANARY_TOKEN_REASON"`) normalizes to `'user_requested'` with `0` canary leaks.
     - Tampered line / digest mismatch in `FileDeletionTombstoneJournal` fails closed with `SafeAppError('VALIDATION_FAILED', ...)`.
2. **`tests/integration/s00-15-security-deletion.spec.ts`:**
   - Wire `FileDeletionTombstoneJournal` (in a temp dir cleaned up in `finally`) into `AccountDeletionService`.
   - Seed `cvDrafts`, `cvRevisions`, `cvArtifacts`, `documentKits`, and a verification row in `authVerifications` for `targetAccountId` before `POST /me/delete` (and pass free-text PII + canary in `reason` or verify `sanitizeDeletionReason` + zero canary leak in `deletion_ledger` & journal file!).
   - After processor failure (`503`, `reconcile_required`), test `reconcilePendingDeletions({ limit: 10 })`:
     - While `processorSink.simulateFailure = true`, `reconcilePendingDeletions` reports `failed: 1` and keeps `reconcile_required`.
     - When `processorSink.simulateFailure = false`, `reconcilePendingDeletions({ limit: 10 })` completes reconciliation (`completed: 1`, `status === 'completed'`).
   - Assert **complete DB PII & credential erasure** after deletion:
     - `authSessions`, `authAccounts`, `authUsers`, matching `authVerifications`, `cvArtifacts`, `cvRevisions`, `cvDrafts`, `documentKits` all have **`0` rows** for `targetAccountId` / user!
     - `accounts` row has `status === 'deleted'`, `displayName === '[DELETED]'`, `email` ending with `@deleted.invalid`, `slug` starting with `'deleted-'`.
     - `scheduleDefinitions` row has `status === 'revoked'` and `name === '[DELETED]'`.
     - `jobRuns` row has `status === 'cancelled'`, `resultSummary === null`, `payloadAllowlist` equal to `{}`.
   - Test **BOTH** snapshot-restore scenarios:
     - **Scenario A (Post-deletion ledger present, `accounts` + `auth_user` + `auth_account` + `job_runs` + `schedule_definitions` resurrected):** Re-insert pre-deletion `authUsers` & `authAccounts` rows (captured before `POST /me/delete`), set `accounts.status = 'active'`, insert `run_restored_1` and `sched_restored_1` -> verify `assertAccountActiveAndNotDeleted`, `acquireLease`, `assertExecutionAuthorized`, `reclaimExpiredLeases`, `evaluateDueSchedules`, `enqueueJobRun`, AND `/api/auth/sign-in/email` (`session.create.before` blocking valid password match!) all reject fail-closed with `0` sessions minted!
     - **Scenario B (True pre-deletion DB snapshot restore where `deletion_ledger` row itself is MISSING in PostgreSQL!):** `DELETE FROM deletion_ledger WHERE account_id = targetAccountId`, restore `accounts` (`status: 'active'`, original PII), re-insert `auth_user`, `auth_account`, `cv_drafts` (with PII), a PDF artifact file on disk, and a queued `job_run` -> run `await deletionService.reconcileFromTombstoneJournal()` -> assert `rehydratedLedgers >= 1`, `repurgedAccounts >= 1`, `deletion_ledger` row is restored (`status === 'completed'`), resurrected `auth_user`/`auth_account`/`cv_drafts`/artifact file are wiped (`0` rows / `0` files), resurrected `job_run` is cancelled, `accounts` PII is re-scrubbed (`status === 'deleted'`, `displayName === '[DELETED]'`), and worker/auth fences reject with `FORBIDDEN`!

---

## 5. Evidence, `SELF_REVIEW` & Full Sequential Verification

1. Run the full verification suite **sequentially** (never parallel in the same worktree; PowerShell 5.1 syntax `; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }`):
   1. `pnpm check`
   2. `pnpm test:unit`
   3. `pnpm test:smoke`
   4. `pnpm test:security`
   5. `pnpm exec vitest run tests/integration --fileParallelism=false`
   6. `pnpm poc:validate`
   7. `python tools/validate_handoff.py`
   8. `git diff --check`
   9. `docker ps -a` (confirm `0` leftover test containers)
2. Update `poc-results/S00-15/{report.md,pr-summary.md,metrics.json,results-P08.5.json,results-P08.12.json,agy-review.md,logs/verification-summary.txt}` with accurate descriptions of the Section-1 hardening (hard PII/credential purge, `FileDeletionTombstoneJournal` + `reconcileFromTombstoneJournal`, `LocalSyntheticKmsAdapter` + `AeadKeyring.fromWrappedKeys`, `reconcilePendingDeletions`) and the **actual** observed test counts/timings from the sequential run above, then re-run `pnpm poc:validate`, `python tools/validate_handoff.py`, and `git diff --check` to confirm `EXIT 0`.
3. Stop without committing or pushing so the receiving agent can perform Round 4 `INDEPENDENT_REVIEW`.
