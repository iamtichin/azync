# `agy` Round 5 Remediation Prompt — `S00-15` (`IR-S15-09` + `agy-review.md`)

Read `poc-results/S00-15/agent-review.md` (Round 5 section) and remediate `IR-S15-09` cleanly on `feat/s00-15-security-deletion` (`D:\azync`) using **Ponytail (`full` mode)** and **Gemini 4 Hydrogen (Medium)** (`0` new npm deps, `0` DB migrations, `apps/mobile/` untouched, no git commit/push):

1. **Fix `IR-S15-09` (`HIGH` — Monotonic `accountEpoch` Regression) in `apps/api/src/security/deletion-coordinator.ts`:**
   - Around lines `392-393`, replace:
     ```ts
     const nextEpoch =
       account.status === 'deleted' ? account.accountEpoch : account.accountEpoch + 1;
     ```
     with:
     ```ts
     const nextEpoch = Math.max(
       account.status === 'deleted' ? account.accountEpoch : account.accountEpoch + 1,
       existingLedger?.accountEpoch ?? 0,
     );
     ```
   - Why: When `reconcileFromTombstoneJournal()` restores `deletion_ledger.accountEpoch` from an off-DB tombstone journal after a PG snapshot rollback (e.g. journal `epoch = 3`, restored `accounts.accountEpoch = 1`), `requestAccountDeletion` MUST preserve monotonic `accountEpoch >= existingLedger.accountEpoch` instead of regressing `deletion_ledger.accountEpoch` back down to `2`.

2. **Verify Monotonic Epoch in `tests/integration/s00-15-security-deletion.spec.ts`:**
   - In Scenario B (`~L862-889`), keep all existing `IR-S15-07` & `IR-S15-08` assertions and also assert `expect(rehydratedLedger?.accountEpoch).toBeGreaterThanOrEqual(3)` and `expect(rePurgedAccount?.accountEpoch).toBeGreaterThanOrEqual(3)` (selecting `accountEpoch: accounts.accountEpoch` on `rePurgedAccount`).

3. **Targeted Checks & `agy-review.md` Sync (must complete all commands BEFORE exiting!):**
   - Run sequentially (PowerShell `; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }`):
     1. `pnpm check`
     2. `pnpm test:unit`
     3. `pnpm test:security`
     4. `pnpm exec vitest run tests/integration/s00-15-security-deletion.spec.ts`
   - Update `poc-results/S00-15/agy-review.md` (`IR-S15-07`, `IR-S15-08`, `IR-S15-09` + latest observed check outputs) and run `pnpm poc:validate` + `git diff --check`.
   - Do NOT commit or push; the receiving agent will run the full 10-suite sequential verification after you finish.
