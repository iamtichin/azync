# Delegation Prompt — `S00-13` (`Notification and REST recovery`)

> **STATUS: ACTIVE (`B-21` CLOSED `2026-12-09T04:39+07:00`)** — Execute Phases 3–5 on `feat/s00-13-notifications-recovery` in `D:\azync`.

Run inside `D:\azync` (`feat/s00-13-notifications-recovery`, keeping `apps/mobile/build/` warm for BlueStacks `pnpm mobile:bs:*`) using `cmd`:

```cmd
agy --model gemini-4-hydrogen-medium
```

Confirm `/model` shows **Gemini 4 Hydrogen (Medium)** at start and after any resume.

---

```text
Implement task S00-13 ("Notification and REST recovery") on branch feat/s00-13-notifications-recovery atop main.

First, read AGENTS.md, README.md, docs/architecture/BASELINE.md, docs/decisions/OPEN_DECISIONS.md (O-01, O-02, O-07, O-10), docs/engineering/AGENT_WORKFLOW.md, docs/engineering/HANDOFF_PROTOCOL.md, docs/engineering/CONVENTIONS.md, docs/poc/GATES.md (P06.1-P06.6), docs/execution/*, and docs/sprints/sprint-00/tasks/S00-13.md.

Apply the Ponytail discipline (full default):
- Inspect existing callers, Drizzle tables (packages/database/src/schema.ts, migrations 0001..0007, roles & 18-table FORCE ROW LEVEL SECURITY), @azync/jobs (pg-boss outbox), @azync/contracts, apps/api (AuthSessionGuard, better-auth, AccountDeletionService), apps/worker, and apps/mobile (EpochHttpClient, AccountEpochNotifier, SecureTokenStore, PersistedTaskUiState, ForegroundPollingCoordinator) BEFORE editing.
- Reuse existing workspace packages and already-pinned dependencies (Node 24.18.0, Zod, pg-boss, Better Auth, Riverpod, GoRouter, Dio, Freezed, flutter_secure_storage@9.2.4). Add 0 unapproved external dependencies and make 0 paid/live external calls (`paidProviderCalls: 0`, synthetic-only scope per B-21 owner decision).
- Tag any bounded synthetic trade-off cleanly with `shortcut: <limit>, <when to upgrade>`, and never weaken RLS/epoch/ownership fences, validation, fail-closed deletion fencing, error handling, or tests.

Approved S00-13 Scope, Synthetic Constants (`B-21` CLOSED) & Negative Cases:
- Fixed synthetic PoC parameters (`shortcut: synthetic defaults per S00-13.md pending O-10`): `bindingStaleTtlDays=30`, `deliveryDedupWindowHours=24`, `restRecoveryPollIntervalSec=15`, `outboxMaxAttempts=5`.
- Push provider scope: synthetic-first (`paidProviderCalls: 0`, `PushTransportPort` + `FakeCapturingPushSink`, no live Firebase project / `google-services.json`, keeping `O-10` & Android 13+ `API 33+` runtime permission dialog noted in limitations if Pie64 API 28 is tested).
1. Database & Contracts (packages/database + packages/contracts):
   - Additive Drizzle migration `0008_*.sql` under `migrator` ownership with `ENABLE` + `FORCE ROW LEVEL SECURITY` (`app.account_id` session-scoped) and `api_runtime`/`worker_runtime` (`NOBYPASSRLS`) DML parity for:
     - `device_bindings` (provider-neutral push token / FID / device metadata, binding status `active|revoked|stale`, `accountEpoch` / `deletedAt` / `lastSeenAt` / stale TTL boundary),
     - `notifications` & `notification_deliveries` / transactional outbox state (`dedupKey`, `revision`/epoch, generic notification type/target route allowlist with ZERO private PII/CV/prompt content in push payload).
   - Register any new account-scoped private tables in `RLS_ENABLED_TABLES` and `AccountDeletionService` purge/revocation path (`S00-15` deletion + `P06.3` known-revoked binding fence!).
2. Backend API & Worker (apps/api/src/notifications/ + apps/worker/src/notification/):
   - `FakeCapturingPushSink` (`paidProviderCalls: 0`) behind a clean `PushTransportPort` interface (`P06.1`: register/unregister/reinstall; provider acceptance != task delivery; zero dual send per notification).
   - Canonical notification + transactional outbox dispatch (`P06.4`: single atomic transaction with domain event + outbox row, `@azync/jobs` worker delivery, crash/retry dedup via `dedupKey`, bounded retries).
   - Strict binding ownership/revocation fences (`P06.3`: logout/account-switch/stale/invalid-token/deleted-account bindings marked revoked and skipped fail-closed before send; cross-account binding hijack or read returns 404/403).
   - Generic payload + authorized deep-link route contract (`P06.5`: no private CV/profile/user copy in push payload; unauthenticated or expired session holds deep-link target safely across auth without leaking private data or bypassing `AccountEpochNotifier`).
   - REST durable recovery & reconciliation endpoints (`P06.6`: cursor/revision delta fetch + task recovery endpoint ensuring zero duplicate task creation/reconnect across missed pushes, force-stop, or reconnect).
3. Mobile (`apps/mobile/` + BlueStacks 5 Pie64 via `pnpm mobile:bs:*`):
   - Upgrade `TaskStateStore` (`F05` `shortcut:` from `S00-12`) to encrypted persistent storage backed by pinned `flutter_secure_storage@9.2.4` so `PersistedTaskUiState` survives real Android OS `am force-stop` + relaunch without leaking across `AccountEpoch` switches!
   - Separate OS `POST_NOTIFICATIONS` permission state from server account consent preference (`P06.2`), wire REST durable recovery + deep-link redirect guard + `ForegroundPollingCoordinator` reconciliation (`P06.5`, `P06.6`).
   - Run `flutter test` (unit/widget negative & positive cases), `pnpm mobile:bs:test`, and `pnpm mobile:bs:smoke` (cold start, `am force-stop`, relaunch, 0 crashes on BlueStacks 5 Pie64 `127.0.0.1:5555`). Keep API 33+ live FCM SDK hardware gaps honestly documented in limitations/evidence if `FakeCapturingPushSink` / API 28 Pie64 is used.

Checks & Evidence:
- Re-run `pnpm check`, `pnpm test:unit`, `pnpm test:smoke`, `pnpm test:security`, `vitest run tests/integration --fileParallelism=false` (with Docker `postgres:18.7`), `pnpm mobile:test`, `pnpm mobile:bs:test`, `pnpm mobile:bs:smoke -- --stop`, `pnpm poc:validate`, `python tools/validate_handoff.py`, and `git diff --check` after final edit.
- Write `poc-results/S00-13/{report.md, environment.json, metrics.json, results-P06.{1..6}.json, pr-summary.md, agy-review.md, logs/*}` with `decision: "PENDING"` on all gates, keeping Gemini 4 Hydrogen (Medium) recorded in `agy-review.md`.
- Do NOT push, merge, deploy, or self-approve gates.
```
