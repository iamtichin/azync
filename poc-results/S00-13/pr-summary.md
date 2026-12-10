# PR Summary — S00-13 Notification and REST recovery

- **Task:** `S00-13` (`Notification and REST recovery`)
- **Branch:** `feat/s00-13-notifications-recovery` (atop `ee0570c`)
- **Gates:** `P06.1`, `P06.2`, `P06.3`, `P06.4`, `P06.5`, `P06.6` — all `COMPLETE` / `PENDING` owner acceptance (`O-10` live Firebase downstream)
- **New external dependencies:** `0` npm, `0` pubspec

## Changes
- `packages/contracts/src/{notifications.ts,index.ts}`: notification, binding, and paginated `RestRecoveryDeltaResponseSchema` (`hasMore`) contracts.
- `packages/database/src/{schema.ts,rls.ts}` + `packages/database/drizzle/0008_dark_toad_men.sql`: `device_bindings`, `notifications`, `notification_deliveries` (21 total `RLS_ENABLED_TABLES`), and non-PII SHA-256 `device_push_claims`.
- `apps/api/src/{notifications/*,auth/mount.ts,app.module.ts,security/deletion-coordinator.ts}`: `NotificationService` (multi-device fan-out, reinstall/cross-account claim fencing, `deletion_ledger` guards, paginated `getRecoveryDelta`) and `device_push_claims` deletion purge.
- `apps/worker/src/notification/*`: `NotificationDispatchWorker` (`30_000ms` `dispatchLeaseMs`, `nextRetryAt` backoff, `dead_letter` exhaustion, `sweepAccountOutbox`) with `FakeCapturingPushSink` (`paidProviderCalls: 0`).
- `apps/mobile/lib/core/{notifications/*,auth/account_epoch.dart,lifecycle/task_state_store.dart}`: `FlutterSecureTaskStateStore` (`F05` encrypted persistence), `AccountEpochNotifier` cold-start cross-account wipe vs same-account draft survival, `PendingDeepLinkNotifier` `expectedAccountId` fencing, and `NotificationRecoveryCoordinator` (`hasMore` pagination, `_inFlight` lock, `draftAnswers` preservation).
- `tests/{unit,security,integration}/` + `apps/mobile/test/p06_notifications_recovery_test.dart`: unit, security, Testcontainers `postgres:18.7` integration, and Flutter tests.
- `poc-results/S00-13/*`, `docs/poc/gate-register.json`, `docs/sprints/sprint-00/*`, `docs/execution/*`: PoC evidence bundle and `REVIEW` status updates.

## Rollback Notes
- Revert branch commits or drop migration `0008_dark_toad_men.sql` tables/policies in a forward migration.
