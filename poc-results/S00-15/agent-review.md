# Independent Review — `S00-15` (`Data security and deletion integration`)

- **Classification:** `INDEPENDENT_REVIEW` (Round 1 — `ponytail-review` order: **correctness -> safety -> scale -> risky-code tests -> speed -> lean**)
- **Timestamp:** `2026-12-07T08:58+07:00` (Asia/Saigon)
- **Branch / Base:** `feat/s00-15-security-deletion` atop `main` (`9c3c1a1`, uncommitted working tree)
- **Reviewer Evidence:** [agy-review.md](agy-review.md), `packages/security/src/aead.ts`, `packages/security/src/ports.ts`, `packages/database/src/{rls.ts,schema.ts}`, `packages/database/drizzle/0007_gorgeous_sumo.sql`, `packages/jobs/src/runs.ts`, `apps/api/src/{security/deletion-coordinator.ts,auth/guard.ts,auth/controller.ts,auth/mount.ts,auth/better-auth.ts}`, `tests/integration/s00-15-security-deletion.spec.ts`
- **Overall Round 1 Verdict:** `CHANGES_REQUESTED` — All independently executed tests passed (`35/35` unit, `41/41` security, `3/3` `s00-15` integration), but deep connected-code review identified **4 actionable security/correctness gaps** (`3` High, `1` Medium) beyond the diff.

---

## Checks Independently Executed in Round 1
| Command (in `d:\azync`) | Exit Code | Observed Result |
|---|---|---|
| `pnpm check` | `0` | `eslint .`, `tsc -b` + `tsc --noEmit` across all workspaces/tests, `check-flutter-version` (`3.47.7`), `flutter analyze` (`0` issues in `12.2s`) |
| `pnpm test:unit` | `0` | All workspace package unit tests + `tests/unit` `10/10` files (`35/35` tests in `16.21s`) |
| `pnpm test:security` | `0` | `10/10` files (`41/41` tests in `17.67s`) |
| `pnpm exec vitest run tests/integration/s00-15-security-deletion.spec.ts` | `0` | `1/1` file (`3/3` tests in `26.72s`) |

---

## Findings (`ponytail-review` order)

### `IR-S15-01` — `HIGH` — Correctness (`P08.4` & `P08.13`): `audit_events` RLS `WITH CHECK` breaks `accountId: null` mandatory system audits
- **Concrete failure case:** `MandatoryAuditInput` ([ports.ts:52](../../packages/security/src/ports.ts#L52), `:329-331`, `:371`) explicitly permits `accountId?: string | null` for system/unauthenticated audit events and skips `setAccountRlsInTx` when `accountId` is null/empty. However, [0007_gorgeous_sumo.sql:34-36](../../packages/database/drizzle/0007_gorgeous_sumo.sql#L34-L36) enforces `WITH CHECK ("account_id" = NULLIF(current_setting('app.account_id', true), ''))` on `audit_events`. Under PostgreSQL `api_runtime`/`worker_runtime` (`NOBYPASSRLS`), `NULL = NULL` evaluates to `UNKNOWN` (`FALSE`), causing `executeWithMandatoryAudit({ accountId: null, ... })` to fail with `AUDIT_FAILED` and roll back.
- **Smallest working fix:** Update the `audit_events` RLS policy in `0007_gorgeous_sumo.sql` so `WITH CHECK` permits system null-account writes (`"account_id" IS NULL OR "account_id" = NULLIF(current_setting('app.account_id', true), '')`) while `USING` keeps tenant `SELECT`/`UPDATE`/`DELETE` strictly scoped to `NULLIF(current_setting('app.account_id', true), '')` (`0` cross-tenant leaks), and add a Testcontainers test proving `executeWithMandatoryAudit({ accountId: null, ... })` succeeds under `api_runtime` while cross-tenant `SELECT` returns `0` rows.
- **Status:** `UNRESOLVED`

### `IR-S15-02` — `HIGH` — Safety (`P08.12` + `P08.10`): Snapshot-restored deleted account bypasses worker fences (`acquireLease`/`completeJobRun`/`assertExecutionAuthorized`) and short-circuits re-purge
- **Concrete failure cases:**
  1. In [runs.ts:201-257](../../packages/jobs/src/runs.ts#L201-L257), `:319-385`, `:403-459`, `:710-745`, and `:750-808`, `acquireLease`, `checkpointStep`, `completeJobRun`, `assertExecutionAuthorized`, and `reclaimExpiredLeases` only inspect `jobRuns.consentRevokedAt` and never check `deletion_ledger` or `accounts.status !== 'active'`. After a simulated snapshot restore where `accounts.status` reverts to `'active'` and pre-deletion `job_runs` (`status: 'queued'`, `consentRevokedAt: null`) return while `deletion_ledger` survives, queued or reclaimed worker jobs (`CvRenderWorker`, etc.) still acquire leases and commit positive results for a deleted account.
  2. In [deletion-coordinator.ts:147-153](../../apps/api/src/security/deletion-coordinator.ts#L147-L153), `if (existingLedger?.status === 'completed')` returns `alreadyCompleted: true` unconditionally—even if a snapshot restore reverted `accounts.status` back to `'active'` alongside resurrected private rows!
- **Smallest working fix:**
  1. Extract one shared helper in `packages/jobs/src/runs.ts` (e.g. `assertAccountActiveAndNotDeletedInTx(tx, accountId)`) checking `accounts.status === 'active'` and absence of any `deletion_ledger` row, call it inside `acquireLease`, `checkpointStep`, `completeJobRun`, and `assertExecutionAuthorized` (and exclude `deletion_ledger` accounts in `reclaimExpiredLeases`), failing closed with `SafeAppError('FORBIDDEN', ...)`.
  2. In `deletion-coordinator.ts:147`, only return `alreadyCompleted: true` early when **both** `existingLedger?.status === 'completed'` **and** `account.status === 'deleted'`.
  3. Add Testcontainers integration assertions in `tests/integration/s00-15-security-deletion.spec.ts` proving `acquireLease` / `assertExecutionAuthorized` on a snapshot-restored deleted account rejects with `FORBIDDEN` (`P08.12` + `P08.10`).
- **Status:** `UNRESOLVED`

### `IR-S15-03` — `HIGH` — Safety (`P08.4` + `P08.12`): `agent_form_checkpoints`, `agent_tool_executions`, `job_checkpoints`, and `schedule_occurrences`/`rate_limit_buckets` omitted from RLS and deletion DB purge
- **Concrete failure case:** [schema.ts:127-199](../../packages/database/src/schema.ts#L127-L199) and `:261-317` define `account_id`-scoped private user tables—notably `agent_form_checkpoints` (`knownFacts`, `answers`), `agent_tool_executions` (`toolName`, `maskedArgs`, `maskedOutput`), `job_checkpoints` (`artifactPath`), `schedule_occurrences`, and `rate_limit_buckets`—yet none appear in `RLS_ENABLED_TABLES` ([rls.ts:6-19](../../packages/database/src/rls.ts#L6-L19), [0007_gorgeous_sumo.sql](../../packages/database/drizzle/0007_gorgeous_sumo.sql)) or in `AccountDeletionService.requestAccountDeletion` DB purge ([deletion-coordinator.ts:231-254](../../apps/api/src/security/deletion-coordinator.ts#L231-L254)). Consequently a deleted account's form answers (`agent_form_checkpoints`), tool logs (`agent_tool_executions`), and checkpoint artifact paths (`job_checkpoints`) survive `POST /me/delete` AND remain readable without `app.account_id` RLS context!
- **Smallest working fix:**
  1. Add `agent_form_checkpoints`, `agent_tool_executions`, `job_checkpoints` (plus `schedule_occurrences`, `rate_limit_buckets` if all callers hold `withAccountRls`) to `RLS_ENABLED_TABLES` in `rls.ts` and `0007_gorgeous_sumo.sql` (`ENABLE` + `FORCE ROW LEVEL SECURITY` + tenant policy), verifying any `packages/ai-runtime` / `packages/jobs` / `s00-08` callers wrap writes/reads in `withAccountRls` / `setAccountRlsInTx`.
  2. Delete rows from `agentFormCheckpoints`, `agentToolExecutions`, `jobCheckpoints`, `scheduleOccurrences`, and `rateLimitBuckets` inside `AccountDeletionService.requestAccountDeletion` (`phase1`), and verify seeded rows in `agent_form_checkpoints` / `agent_tool_executions` / `job_checkpoints` are purged + blocked cross-tenant in `s00-15-security-deletion.spec.ts`.
- **Status:** `UNRESOLVED`

### `IR-S15-04` — `MEDIUM` — Security (`P08.12` Auth Session Minting Hook): Snapshot-restored deleted account can still create `auth_session` via `/api/auth/sign-in/email`
- **Concrete failure case:** In [s00-15-security-deletion.spec.ts:410-423](../../tests/integration/s00-15-security-deletion.spec.ts#L410-L423), after simulated snapshot restore (`accounts.status = 'active'` while `deletion_ledger` survives), the test guards `POST /api/auth/sign-in/email` with `if (signInRestored.status === 200)` because Better Auth (`apps/api/src/auth/better-auth.ts`) does not check `deletion_ledger` / `accounts.status` before minting a session row in `auth_session`.
- **Smallest working fix:** Check `assertAccountActiveAndNotDeleted` (or `deletionLedger` + `accounts.status`) in Better Auth's `databaseHooks.session.create.before` inside `apps/api/src/auth/better-auth.ts` (blocking session creation when the user's `accountId` is deleted or on `deletion_ledger`), and assert rejected sign-in (`!== 200` / zero new `auth_session` row) cleanly in `s00-15-security-deletion.spec.ts` (re-running `tests/integration/s00-11-auth.spec.ts` too).
- **Status:** `UNRESOLVED`

---

## Next Action
Send `IR-S15-01`..`IR-S15-04` back to `agy --model gemini-4-hydrogen-medium` on `feat/s00-15-security-deletion` (`d:\azync`) for remediation, re-verification across all unit/security/10-suite integration/PoC checks, and `agy-review.md` update; then execute Round 2 independent re-review.

---

## Round 2 Re-Review (`2026-12-07T10:43+07:00`, `INDEPENDENT_REVIEW`)
- **Overall Round 2 Verdict:** `CHANGES_REQUESTED` — All 4 Round 1 findings (`IR-S15-01`..`IR-S15-04`) are **`RESOLVED`** and verified passing in unit/security/integration checks; **2 remaining actionable findings (`IR-S15-05`, `IR-S15-06`)** were identified during deeper connected-code & doc-consistency audit after `agy` (`task-4036`) hit `RESOURCE_EXHAUSTED (code 429)` at `09:46:55+07:00` before completing doc/evidence sync.

### Checks Independently Executed in Round 2
| Command (in `d:\azync`) | Exit Code | Observed Result |
|---|---|---|
| `pnpm check` | `0` | `eslint .`, `tsc -b`, `tsc --noEmit` across all workspaces/tests, `check-flutter-version` `3.47.7`, `flutter analyze` `0` issues (`16.8s`) |
| `pnpm test:unit` | `0` | All workspace package unit tests + `tests/unit` `10/10` files (`35/35` tests in `21.11s`) |
| `pnpm test:smoke` | `0` | `4/4` built worker & API ESM smoke tests |
| `pnpm test:security` | `0` | `10/10` files (`41/41` tests in `17.32s`) |
| `pnpm poc:validate` | `0` | `13` PoC bundles (`57` results files), `0` errors |
| `python tools/validate_handoff.py` | `0` | `22` task cards, acyclic graph, `92` gate records, `22` LV mappings |
| `pnpm exec vitest run tests/integration --fileParallelism=false` (`task-4219`, ran concurrently with Docker golden build) | `1` | `9/10` files (`44/45` tests) passed including **`s00-15-security-deletion.spec.ts` (`3/3` in `18.48s`)**; `s00-10` Test 1 hit `sessionDurationMs: 12179 <= 10000` under concurrent Docker CPU/I/O contention |
| `pnpm exec vitest run tests/integration/s00-10-pdf-artifact.spec.ts` (`task-4262`, isolated idle Docker) | `0` | **`2/2` PASS (`141.58s`)** (`pdfRenderDurationMs` `704–1393ms`, `sessionDurationMs` `4320–7071ms`) |

### Status Tracking (`IR-S15-01`..`IR-S15-06`)
- **`IR-S15-01` (`HIGH`):** **`RESOLVED`** — [0007_gorgeous_sumo.sql:36](../../packages/database/drizzle/0007_gorgeous_sumo.sql#L36) permits `account_id IS NULL` in `audit_events` `WITH CHECK` with strict tenant `USING`, [ports.ts:381-384](../../packages/security/src/ports.ts#L381-L384) omits `.returning()` on insert, and [s00-15-security-deletion.spec.ts:158-184](../../tests/integration/s00-15-security-deletion.spec.ts#L158-L184) verifies `accountId: null` write + `0`-row cross-tenant read under `api_runtime`.
- **`IR-S15-02` (`HIGH`):** **`RESOLVED`** — [runs.ts:23-46](../../packages/jobs/src/runs.ts#L23-L46) (`assertAccountActiveAndNotDeletedInTx`) fences `acquireLease`, `checkpointStep`, `completeJobRun`, `assertExecutionAuthorized`, and `reclaimExpiredLeases`, [deletion-coordinator.ts:152](../../apps/api/src/security/deletion-coordinator.ts#L152) checks both `existingLedger?.status === 'completed' && account.status === 'deleted'`, and [s00-15-security-deletion.spec.ts:522-567](../../tests/integration/s00-15-security-deletion.spec.ts#L522-L567) verifies snapshot-restore rejection & re-purge.
- **`IR-S15-03` (`HIGH`):** **`RESOLVED`** — `RLS_ENABLED_TABLES` expanded from `12` to `17` tables ([rls.ts:6-24](../../packages/database/src/rls.ts#L6-L24), [0007_gorgeous_sumo.sql:64-78](../../packages/database/drizzle/0007_gorgeous_sumo.sql#L64-L78)), private rows purged in [deletion-coordinator.ts:242-251](../../apps/api/src/security/deletion-coordinator.ts#L242-L251), and verified in Testcontainers integration tests.
- **`IR-S15-04` (`MEDIUM`):** **`RESOLVED`** — [better-auth.ts:206-239](../../apps/api/src/auth/better-auth.ts#L206-L239) checks `deletion_ledger` and `accounts.status !== 'active'` in `databaseHooks.session.create.before`, rejecting restored deleted sign-in (`!== 200`, `0` sessions minted), while `s00-11-auth.spec.ts` passes `5/5`.

- **`IR-S15-05` — `MEDIUM` — Safety & Consistency (`P08.4` / `P08.10` / `P08.12`): `discovery_runs` omitted from `RLS_ENABLED_TABLES` & `scheduler.ts` omits `deletion_ledger` filter:**
  - **Concrete failure cases:**
    1. [schema.ts:472-490](../../packages/database/src/schema.ts#L472-L490) defines `discovery_runs` with `account_id NOT NULL` (`deletion-coordinator.ts:269` purges it during account deletion), yet it is the only operational account-scoped table omitted from `RLS_ENABLED_TABLES` ([rls.ts](../../packages/database/src/rls.ts)) and [0007_gorgeous_sumo.sql](../../packages/database/drizzle/0007_gorgeous_sumo.sql), and [s00-07-job-discovery.spec.ts:243-246](../../tests/integration/s00-07-job-discovery.spec.ts#L243-L246) reads `discoveryRuns` without `withAccountRls`.
    2. [scheduler.ts:280-283](../../packages/jobs/src/scheduler.ts#L280-L283) (`evaluateDueSchedules`) filters `accounts.status = 'active'` without excluding `deletion_ledger` (unlike `reclaimExpiredLeases` in `runs.ts:812-813`), and `enqueueJobRun` / `approveJobRun` / `resumeJobRun` (`runs.ts`) + `triggerManualScheduleRun` (`scheduler.ts`) do not call `assertAccountActiveAndNotDeletedInTx`, allowing snapshot-restored accounts to enqueue `queued` runs/schedules prior to `acquireLease` blocking.
  - **Smallest working fix:** Add `discovery_runs` to `RLS_ENABLED_TABLES` (`17 -> 18`), `0007_gorgeous_sumo.sql` (`ENABLE` + `FORCE ROW LEVEL SECURITY` + tenant policy), wrap `s00-07-job-discovery.spec.ts:243-246` in `withAccountRls`, filter `isNull(deletionLedger.accountId)` in `scheduler.ts:evaluateDueSchedules`, and add `assertAccountActiveAndNotDeletedInTx` to `enqueueJobRun` / `approveJobRun` / `resumeJobRun` / `triggerManualScheduleRun` with negative assertions in `s00-15-security-deletion.spec.ts` and `rls-aead-deletion-boundary.spec.ts`.
  - **Status:** `UNRESOLVED`

- **`IR-S15-06` — `MEDIUM` — Evidence Consistency & Clean Post-Remediation Sequential Verification:**
  - **Concrete failure case:** Interrupted `agy` (`task-4036`) hit `RESOURCE_EXHAUSTED (code 429)` before updating `poc-results/S00-15/environment.json:21` (`"rlsTablesCount": 12`), `poc-results/S00-15/agy-review.md:25` (`12 tables`), `poc-results/S00-15/pr-summary.md:10`, `s00-15-security-deletion.spec.ts:79` comment, and `docs/execution/{CURRENT_TASK.md,PROJECT_STATUS.md,HANDOFF.md}` (`12` vs `18` tables), and a single clean zero-contention full `pnpm exec vitest run tests/integration --fileParallelism=false` (`10/10`, `45/45`) must pass after final edits.
  - **Smallest working fix:** Sync all table counts (`18`), Round 1–2 changelog in `agy-review.md`, `logs/verification-summary.txt`, and `docs/execution/*`, then execute the full post-edit verification suite (`check`, `test:unit`, `test:smoke`, `test:security`, sequential `tests/integration`, `poc:validate`, `validate_handoff.py`, `git diff --check`, `docker ps -a`).
  - **Status:** `UNRESOLVED`

### Next Action
Send [agy-remediation-r2.md](agy-remediation-r2.md) (`IR-S15-05` + `IR-S15-06`) to `agy --model gemini-4-hydrogen-medium` in `d:\azync` once `agy` quota permits (previously hit 429 at `09:46:55+07:00`, `Resets in 2h44m55s`).

---

## Round 3 Final Validation (`2026-12-08T14:07+07:00`, `INDEPENDENT_REVIEW`)
- **Overall Round 3 Verdict:** **`APPROVED FOR PHASE 8 LOCAL CHECKPOINT`** — All 6 Round 1–2 findings (`IR-S15-01`..`IR-S15-06`) are **`RESOLVED`** after merging `origin/main` (`ca212f1`, PR `#41`) into `feat/s00-15-security-deletion` and independently verifying the entire workspace, build, security, unit, smoke, and 10-suite sequential Testcontainers/Docker integration run (`0` issues remaining).

### Scope & Integrity Verification
- `git diff --name-only origin/main -- apps/mobile tests/fixtures/mobile poc-results/S00-12` → **empty** (`S00-12` untouched).
- `git diff --name-only origin/main -- package.json pnpm-lock.yaml pnpm-workspace.yaml` → **empty** (`0` new external npm dependencies).
- Preserved untracked `poc-results/S00-01/bluestacks-check.png` and `Azync_Final_Handoff/` untouched; `O-09` and all `S00-15` gate `decision` values remain `"PENDING"` owner acceptance (`P08.10` `S00-05` slice `"ACCEPTED"`, `S00-15` slice `"PENDING"`).

### Checks Independently Executed in Round 3 (`task-4395`)
| Command (in `d:\azync`) | Exit Code | Observed Result |
|---|---|---|
| `pnpm check` | `0` | `eslint .`, `tsc -b` + `tsc --noEmit`, `check-flutter-version` (`3.47.7`), `flutter analyze` (`0` issues in `7.9s`) |
| `pnpm test:unit` | `0` | All 11 Node workspace test suites + `tests/unit` `10/10` files (`35/35` tests in `10.86s`) |
| `pnpm test:smoke` | `0` | Built workspace artifacts + `4/4` worker/API ESM smoke checks (`28614.85ms`) |
| `pnpm test:security` | `0` | `10/10` files (`41/41` tests in `11.37s`; `rls-aead-deletion-boundary` verifies all `18` `RLS_ENABLED_TABLES`) |
| `pnpm exec vitest run tests/integration --fileParallelism=false` | `0` | **`10/10` files, `45/45` tests in `362.10s`** (`s00-15-security-deletion.spec.ts` `3/3` in `11679ms`; `s00-10-pdf-artifact.spec.ts` `2/2` in `110743ms`; `s00-07` `1/1` in `86283ms`; `s00-09` `3/3` in `36562ms`; `s00-05` `10/10` in `13382ms`; `s00-11` `5/5` in `12096ms`; `s00-08` `5/5` in `8970ms`; `s00-04` `5/5` in `8227ms`; `s00-06` `7/7` in `8346ms`; `pg-testcontainers` `4/4` in `7951ms`) |
| `pnpm poc:validate` | `0` | `14` PoC bundles (`72` results files), `0` schema/link/secret errors |
| `python tools/validate_handoff.py` | `0` | `22` task cards, acyclic graph, `92` gate records, `22` LV mappings, `4` SHA-pinned workflows |
| `git diff --check` | `0` | Clean whitespace |
| `docker ps -a` | `0` | `0` leftover test containers (only `buildx_buildkit_default`) |

### Finding Resolution Ledger (`IR-S15-01`..`IR-S15-06`)
- **`IR-S15-01` (`HIGH`):** `RESOLVED` (`audit_events` `WITH CHECK` allows `account_id IS NULL`; `PgAuditTrailRepository` omits `.returning()`; verified under `api_runtime`).
- **`IR-S15-02` (`HIGH`):** `RESOLVED` (`assertAccountActiveAndNotDeletedInTx` across `@azync/jobs` lifecycle + `alreadyCompleted` guard in `deletion-coordinator.ts`).
- **`IR-S15-03` (`HIGH`):** `RESOLVED` (`RLS_ENABLED_TABLES` + `0007_gorgeous_sumo.sql` + deletion purge cover `agent_form_checkpoints`, `agent_tool_executions`, `job_checkpoints`, `schedule_occurrences`, `rate_limit_buckets`).
- **`IR-S15-04` (`MEDIUM`):** `RESOLVED` (`better-auth.ts` `databaseHooks.session.create.before` tombstone check blocks deleted/restored sign-in).
- **`IR-S15-05` (`MEDIUM`):** `RESOLVED` (`discovery_runs` added to `RLS_ENABLED_TABLES` -> `18` tables; `evaluateDueSchedules` excludes `deletion_ledger`; `enqueueJobRun`/`approveJobRun`/`resumeJobRun`/`triggerManualScheduleRun` call `assertAccountActiveAndNotDeletedInTx`; `s00-07` & `s00-15` tests updated and passing).
- **`IR-S15-06` (`MEDIUM`):** `RESOLVED` (`ca212f1` merge synced across `poc-results/S00-15/*`, `18`-table docs aligned, `S00-12` metadata preserved, and full `10/10` sequential integration suite passed cleanly).

### Next Action
Create clean Phase 8 local commit on `feat/s00-15-security-deletion` (`D:\azync`, no push or merge without owner authorization) and await Phase 9 owner review (`P08.4`, `P08.5`, `P08.12`, `P08.10` `S00-15` slice).

---

## Round 4 Section-1 Hardening Review (`2026-12-08T15:01+07:00`, `INDEPENDENT_REVIEW`)
- **Scope:** owner-requested deep hardening of Section 1 (residual PII/credentials, pre-deletion snapshot restore, KMS envelope wrapping, bounded reconciliation) per [agy-section1-hardening.md](agy-section1-hardening.md); `agy` (`gemini-4-hydrogen-medium`, `task-4487`) diff atop `cf808a8` (`12` files, `+1213/-96`).
- **Overall Round 4 Verdict:** `CHANGES_REQUESTED` — Gap 1.1/1.2/1.3 implemented and tests pass, but connected-code review found **2 actionable `MEDIUM` findings** (`IR-S15-07`, `IR-S15-08`).

### Scope & Integrity
- `git diff --name-only origin/main -- apps/mobile tests/fixtures/mobile poc-results/S00-12 package.json pnpm-lock.yaml pnpm-workspace.yaml` → **empty** (`0` new npm deps, `S00-12` untouched); `packages/database/{src/schema.ts,drizzle/*}` unchanged (`0` migrations).

### Checks Independently Executed (`task-4536`)
| Command | Exit | Result |
|---|---|---|
| `pnpm check` | `0` | `eslint`, `tsc` all workspaces/tests, Flutter `3.47.7`, `flutter analyze` `0` issues (`9.1s`) |
| `pnpm test:unit` | `0` | `tests/unit` `10/10` files, `35/35` tests (`10.88s`) |
| `pnpm test:security` | `0` | `10/10` files, `43/43` tests (`12.03s`; `rls-aead-deletion-boundary` `4/4`) |
| `pnpm exec vitest run tests/integration/s00-15-security-deletion.spec.ts` | `0` | `3/3` (`12972ms`) |

### Findings
- **`IR-S15-07` — `MEDIUM` — Scale/idempotency (`reconcileFromTombstoneJournal`):** [deletion-coordinator.ts:771-869](../../apps/api/src/security/deletion-coordinator.ts#L771-L869) re-runs `requestAccountDeletion({ forceRepurge: true })` for every journaled account on every call, even when PG ledger is already `completed` at `>=` epoch and the account row is scrubbed. Concrete case: a periodic/startup reconcile with N deleted accounts appends `2N` fsynced NDJSON lines and `2N` audit rows per run (unbounded journal growth). **Fix:** skip already-reconciled accounts unless `forceRepurgeAll`; report `alreadyReconciled`; test that a second call does not grow the journal. **Status:** `UNRESOLVED`
- **`IR-S15-08` — `MEDIUM` — Correctness (`forceRepurge` skips storage/processor tiers):** [deletion-coordinator.ts:406-432](../../apps/api/src/security/deletion-coordinator.ts#L406-L432) keeps `existingLedger.storagePurgedAt/processorPurgedAt` on upsert even when `forceRepurge: true`, so [`:595`/`:607`](../../apps/api/src/security/deletion-coordinator.ts#L595-L621) skip `purgeAccountArtifacts` and `processorSink.purgeAccount`. Concrete case: ledger survived restore (`completed`) but artifact files were restored from a file backup → `forceRepurge` (or journal reconcile) reports `completed` while PDFs remain on disk. **Fix:** reset both timestamps when `forceRepurge`; drop unnecessary `forceRepurge: true` in `reconcilePendingDeletions`; add Scenario A test with a resurrected artifact file. **Status:** `UNRESOLVED`

### Next Action
Send [agy-remediation-r4.md](agy-remediation-r4.md) (`IR-S15-07`, `IR-S15-08`) to `agy --model gemini-4-hydrogen-medium`, then run Round 5 full independent verification.

---

## Round 5 Independent Verification (`2026-12-08T15:36+07:00`, `INDEPENDENT_REVIEW`)
- **Overall Round 5 Verdict:** `CHANGES_REQUESTED` — `IR-S15-07` & `IR-S15-08` fixes were present in `deletion-coordinator.ts` and `s00-15-security-deletion.spec.ts`, and `pnpm check`, `test:unit` (`35/35`), `test:smoke` (`4/4`), `test:security` (`43/43`), and `9/10` integration suites (`44/45` tests) passed; however `s00-15-security-deletion.spec.ts` (`line 902`) **failed cleanly and caught a genuine epoch-regression bug (`IR-S15-09`)**, and `agy` (`task-4583`) had not updated `agy-review.md`.

### Checks Independently Executed (`task-4597`)
| Command | Exit | Result |
|---|---|---|
| `pnpm check` | `0` | `eslint`, `tsc`, Flutter `3.47.7`, `flutter analyze` `0` issues (`10.0s`) |
| `pnpm test:unit` | `0` | `tests/unit` `10/10` files, `35/35` tests (`12.44s`) |
| `pnpm test:smoke` | `0` | `4/4` built ESM checks (`32381.59ms`) |
| `pnpm test:security` | `0` | `10/10` files, `43/43` tests (`13.58s`) |
| `pnpm exec vitest run tests/integration --fileParallelism=false` | `1` | `9/10` files (`44/45` tests) passed (`s00-10`, `s00-07`, `s00-09`, `s00-05`, `s00-11`, `s00-08`, `s00-06`, `pg-testcontainers`, `s00-04`); `s00-15` Test 3 failed at `s00-15-security-deletion.spec.ts:902` (`expected 0 to be greater than or equal to 1`) |

### Finding `IR-S15-09` — `HIGH` — Correctness (Monotonic `accountEpoch` regression on `reconcileFromTombstoneJournal` / `requestAccountDeletion`)
- **Concrete failure case:** After Scenario A bumped `accountEpoch` to `3` in `tombstones.ndjson`, Scenario B rolled `accounts.accountEpoch` back to `1` (`active`) and deleted `deletion_ledger`. First `reconcileFromTombstoneJournal()` correctly seeded `deletionLedger.accountEpoch = 3`, but [deletion-coordinator.ts:392-393](../../apps/api/src/security/deletion-coordinator.ts#L392-L393) (`requestAccountDeletion`) computed `nextEpoch` solely from `account.accountEpoch` (`1 + 1 = 2`), **downgrading** `deletionLedger.accountEpoch` (`3 -> 2`) and `accounts.accountEpoch` (`3 -> 2`). Consequently `verifyAndDedupeTombstoneRecords` still kept `entry.accountEpoch = 3`, causing `existingLedger.accountEpoch >= entry.accountEpoch` (`2 >= 3`) to evaluate `false` forever (`alreadyReconciled === 0` at `s00-15-security-deletion.spec.ts:902`).
- **Smallest working fix:**
  1. In [deletion-coordinator.ts:392-393](../../apps/api/src/security/deletion-coordinator.ts#L392-L393), enforce monotonic epoch: `const nextEpoch = Math.max(account.status === 'deleted' ? account.accountEpoch : account.accountEpoch + 1, existingLedger?.accountEpoch ?? 0);`.
  2. Assert monotonic `accountEpoch` preservation (`>= 3`) in `tests/integration/s00-15-security-deletion.spec.ts` Scenario B.
  3. Update `poc-results/S00-15/agy-review.md` (`IR-S15-07`..`IR-S15-09`) and re-run verification.
- **Status:** `UNRESOLVED`

### Next Action
Send [agy-remediation-r5.md](agy-remediation-r5.md) (`IR-S15-09` + `agy-review.md` sync) to `agy --model gemini-4-hydrogen-medium`, then run Round 6 full sequential verification.

---

## Round 6 Final Section-1 Hardening Validation (`2026-12-08T16:14+07:00`, `INDEPENDENT_REVIEW`)
- **Overall Round 6 Verdict:** **`APPROVED FOR PHASE 8 LOCAL CHECKPOINT`** — `IR-S15-07`, `IR-S15-08`, and `IR-S15-09` are **`RESOLVED`** (`0` remaining issues), completing deep Section-1 hardening (`P08.5`, `P08.12`, `P08.10`) with **0** new external npm dependencies and **0** new DB migrations atop `cf808a8`.

### Scope & Integrity Verification
- `git diff --name-only origin/main -- apps/mobile tests/fixtures/mobile poc-results/S00-12` -> **empty** (`S00-12` untouched).
- `git diff --name-only origin/main -- package.json pnpm-lock.yaml pnpm-workspace.yaml` -> **empty** (`0` new external npm dependencies).
- `git diff --name-only cf808a8 -- packages/database` -> **empty** (`0` schema/migration changes since baseline checkpoint `cf808a8`).

### Checks Independently Executed in Round 6 (`task-4624`)
| Command (in `d:\azync`) | Exit Code | Observed Result |
|---|---|---|
| `pnpm check` | `0` | `eslint .`, `tsc` across 11 workspaces & tests, `check-flutter-version` (`3.47.7`), `flutter analyze` (`0` issues in `9.9s`) |
| `pnpm test:unit` | `0` | All workspace package unit tests + `tests/unit` `10/10` files (`35/35` tests in `10.34s`) |
| `pnpm test:smoke` | `0` | Built workspace artifacts + `4/4` worker/API ESM smoke checks (`29104.9411ms`) |
| `pnpm test:security` | `0` | `10/10` files (`43/43` tests in `15.46s`; `rls-aead-deletion-boundary` `4/4` covering KMS wrap/unwrap, fail-closed tamper/revoked/version-swap, `sanitizeDeletionReason`, and tampered NDJSON journal) |
| `pnpm exec vitest run tests/integration --fileParallelism=false` | `0` | **`10/10` files, `45/45` tests in `468.91s`** (`s00-10` `117884ms`, `s00-07` `105848ms`, `s00-09` `47138ms`, `s00-05` `22535ms`, **`s00-15` `3/3` in `19814ms`**, `s00-11` `17121ms`, `s00-08` `12412ms`, `s00-04` `15363ms`, `s00-06` `15375ms`, `pg-testcontainers` `12724ms`) |
| `pnpm poc:validate` | `0` | `14` PoC bundles / `72` results files, `0` errors |
| `python tools/validate_handoff.py` | `0` | `22` task cards, acyclic graph, `92` gate records, `22` LV mappings, `4` SHA-pinned workflows |
| `git diff --check` | `0` | Clean whitespace |
| `docker ps -a` | `0` | `0` leftover test containers (only `buildx_buildkit_default`) |

### Finding Resolution Ledger (`IR-S15-07`..`IR-S15-09`)
- **`IR-S15-07` (`MEDIUM`):** **`RESOLVED`** — [deletion-coordinator.ts:782-826](../../apps/api/src/security/deletion-coordinator.ts#L782-L826) skips already-reconciled accounts (`completed`, monotonic `accountEpoch >= entry.accountEpoch`, scrubbed `accounts` row) unless `forceRepurgeAll`, reporting `alreadyReconciled`; [s00-15-security-deletion.spec.ts:894-908](../../tests/integration/s00-15-security-deletion.spec.ts#L894-L908) verifies zero NDJSON growth on repeat calls.
- **`IR-S15-08` (`MEDIUM`):** **`RESOLVED`** — [deletion-coordinator.ts:407-443](../../apps/api/src/security/deletion-coordinator.ts#L407-L443) resets `storagePurgedAt` and `processorPurgedAt` to `null` when `forceRepurge: true` (and `reconcilePendingDeletions` omits `forceRepurge` so failed-sink retries preserve completed steps); Scenario A ([s00-15-security-deletion.spec.ts:785-803](../../tests/integration/s00-15-security-deletion.spec.ts#L785-L803)) verifies resurrected artifact files are purged on `forceRepurge`.
- **`IR-S15-09` (`HIGH`):** **`RESOLVED`** — [deletion-coordinator.ts:392-395](../../apps/api/src/security/deletion-coordinator.ts#L392-L395) computes `nextEpoch = Math.max(account.status === 'deleted' ? account.accountEpoch : account.accountEpoch + 1, existingLedger?.accountEpoch ?? 0)` so snapshot rollback cannot downgrade `accountEpoch`; [s00-15-security-deletion.spec.ts:864-889](../../tests/integration/s00-15-security-deletion.spec.ts#L864-L889) verifies `accountEpoch >= 3` preservation alongside `alreadyReconciled >= 1`.

### Next Action
Update `docs/execution/{CURRENT_TASK.md,PROJECT_STATUS.md,HANDOFF.md}`, create a local Phase 8 checkpoint commit on `feat/s00-15-security-deletion` (`D:\azync`, no push or merge without owner authorization), and await Phase 9 owner review.

---

## Round 7 Post-CI Review — PR `#42` Integration Workflow (`2026-12-09T02:08+07:00`, `INDEPENDENT_REVIEW`)
- **Context:** On PR `#42` (`2346979`), 9/10 GitHub Actions checks passed (`CI`, `Mobile`, `Security`), and inside `Integration` (`run 48032284157`), `tests/security` (`43/43`) and `tests/integration` (`10/10` files, `45/45` tests in `242.00s`) all **PASSED** on Ubuntu Linux; the job failed exclusively in the subsequent step `node tools/verify-compose-isolation.mjs` (`line 177`).

### Finding `IR-S15-10` — `HIGH` — Connected Caller (`P08.4` / `P09.5`): `tools/verify-compose-isolation.mjs` queries RLS-protected `synthetic_items` without `withAccountRls`
- **Concrete failure case:** Migration `0007_gorgeous_sumo.sql` enabled `FORCE ROW LEVEL SECURITY` on `synthetic_items` (`RLS_ENABLED_TABLES`). In [verify-compose-isolation.mjs:177-228](../../tools/verify-compose-isolation.mjs#L177-L228), `connA` and `connB` connect as `api_runtime` (`NOBYPASSRLS`) and execute `connA.db.insert(syntheticItems)...` (`:177`), `connB.db.insert(syntheticItems)...` (`:197`), and `.select().from(syntheticItems)` (`:208-209`, `:227`) without transaction-scoped `app.account_id`, failing closed with PostgreSQL error `42501: new row violates row-level security policy for table "synthetic_items"`. (`git grep` confirmed `tools/verify-compose-isolation.mjs` is the only script across `tools/`, `scripts/`, `infra/`, and `evals/` touching an RLS-enabled table without `withAccountRls`.)
- **Smallest working fix:** Import `withAccountRls` from `../packages/database/dist/index.js` in `tools/verify-compose-isolation.mjs` and wrap the `syntheticItems` inserts and selects for `acct_alpha` (`connA`) and `acct_beta` (`connB`, `connBCheck`) in `withAccountRls(..., 'acct_alpha' | 'acct_beta', (tx) => ...)` (plus assert `withAccountRls(connA.db, 'acct_beta', (tx) => tx.select().from(syntheticItems))` returns `[]`), without altering `poc-results/S00-02/compose-isolation-summary.json`.
- **Status:** `UNRESOLVED`

### Next Action
Delegate [agy-remediation-r6.md](agy-remediation-r6.md) (`IR-S15-10`) to `agy --model gemini-4-hydrogen-medium`, then independently run `pnpm check`, `pnpm build:ts`, and `node tools/verify-compose-isolation.mjs` locally.

---

## Round 8 Final Post-CI Validation (`2026-12-09T02:18+07:00`, `INDEPENDENT_REVIEW`)
- **Overall Round 8 Verdict:** **`APPROVED FOR PHASE 8 LOCAL CHECKPOINT`** — **`IR-S15-10` is `RESOLVED`** (`0` open findings across `IR-S15-01`..`IR-S15-10`).

### Checks Independently Executed (`task-4762`)
| Command (in `d:\azync`) | Exit Code | Observed Result |
|---|---|---|
| `pnpm check` | `0` | `eslint .`, `tsc` across all 11 workspaces & tests, `check-flutter-version` (`3.47.7`), `flutter analyze` (`0` issues in `106.5s`) |
| `pnpm build:ts` | `0` | Built all 11 TypeScript workspace packages cleanly |
| `node tools/verify-compose-isolation.mjs` | `0` | **`PASS: infra:up -> db:migrate -> infra:down, P09.3 Compose lifecycle/persistence/shutdown, and P09.5 concurrent worktree isolation`** under `api_runtime` (`NOBYPASSRLS`) with `withAccountRls` + cross-account `[]` check (`poc-results/S00-02/compose-isolation-summary.json` left unmodified) |
| `pnpm poc:validate` | `0` | `14` PoC bundles (`72` results files), `0` errors |
| `python tools/validate_handoff.py` | `0` | `22` task cards, acyclic graph, `92` gate records, `22` LV mappings, `4` SHA-pinned workflows |
| `git diff --check` & `docker ps -a` | `0` | Clean whitespace; `0` leftover test containers |

### Finding Resolution
- **`IR-S15-10` (`HIGH`):** **`RESOLVED`** — [verify-compose-isolation.mjs:178-243](../../tools/verify-compose-isolation.mjs#L178-L243) wraps `syntheticItems` inserts and selects in `withAccountRls` and verifies cross-account empty read (`[]`).

### Next Action
Commit `IR-S15-10` fix locally on `feat/s00-15-security-deletion` and push to PR `#42` upon owner authorization.
