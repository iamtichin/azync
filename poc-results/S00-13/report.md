# PoC Report — S00-13 Notification and REST recovery

- **Task:** `S00-13` (`Notification and REST recovery`)
- **Branch:** `feat/s00-13-notifications-recovery` (base `ee0570c`)
- **Date:** `2026-12-10` (UTC+7)
- **Gates:** `P06.1`, `P06.2`, `P06.3`, `P06.4`, `P06.5`, `P06.6` — all `COMPLETE` / `PENDING` owner acceptance
- **Paid Provider Calls:** `0` (`FakeCapturingPushSink`, `O-10` live Firebase downstream)
- **New External Dependencies:** `0` npm, `0` pubspec

## Summary of Implementation
1. **Contracts & Database (`packages/contracts`, `packages/database`):**
   - `packages/contracts/src/notifications.ts`: notification schemas, `RestRecoveryDeltaResponseSchema` with `hasMore`.
   - `packages/database/src/{schema.ts,rls.ts}` + `0008_dark_toad_men.sql`: `device_bindings`, `notifications`, `notification_deliveries` (21 total `RLS_ENABLED_TABLES` with `FORCE ROW LEVEL SECURITY`), plus non-PII SHA-256 `device_push_claims` (`claim_hash` PK) for cross-account shared-device claim fencing.
2. **API & Worker (`apps/api`, `apps/worker`):**
   - `apps/api/src/notifications/notification.service.ts`: provider-neutral binding registration, reinstall auto-revocation (`reinstall_superseded`), cross-account claim verification (`superseded_by_account_switch`), multi-device outbox fan-out, `deletion_ledger` fencing, and paginated `getRecoveryDelta` (`hasMore` + page watermark `latestRevision`).
   - `apps/worker/src/notification/notification-dispatch-worker.ts`: `30_000ms` `dispatchLeaseMs` in-flight lease, `nextRetryAt` backoff, `dead_letter` exhaustion (5 attempts), `device_push_claims` ownership check, and `sweepAccountOutbox`.
   - `apps/api/src/security/deletion-coordinator.ts`: purges `device_push_claims` on account deletion.
3. **Mobile (`apps/mobile`):**
   - `apps/mobile/lib/core/lifecycle/task_state_store.dart`: `FlutterSecureTaskStateStore` (`flutter_secure_storage@9.2.4`, `encryptedSharedPreferences: true`) with `clearIfNotAccount` (`F05` encrypted persistence).
   - `apps/mobile/lib/core/auth/account_epoch.dart`: purges mismatched-account disk residue on cold-start `signIn` while preserving same-account `F05` drafts; clears `pendingDeepLinkProvider` on `signOut`/cross-account `signIn`.
   - `apps/mobile/lib/core/notifications/notification_recovery_service.dart`: bounded `hasMore` pagination loop (`maxPagesPerReconcile = 10`), `PendingDeepLinkNotifier` `expectedAccountId` fencing, single-flight `_inFlight` lock, `(epoch, accountId)` re-verification, and `draftAnswers`/`activeRoute` preservation.

## Verification Evidence
All post-final-edit checks exited `0` (recorded in `poc-results/S00-13/agent-review.md` and `logs/verification-summary.txt`):
- `git diff --check` -> exit 0
- `pnpm check` -> exit 0 (`eslint .`, 11/11 workspace `tsc`, `tests/tsconfig.json`, `check-flutter-version` `3.47.7`, `flutter analyze` 0 issues)
- `cd apps/mobile; flutter test --no-pub` -> exit 0 (`37/37` passed: 28 `S00-12` + 9 `S00-13` `p06_notifications_recovery_test.dart`)
- `pnpm build:ts` + `node --test --test-concurrency=1 tools/smoke-built.mjs` -> exit 0 (`4/4` passed in `39.55s`)
- `pnpm -r --workspace-concurrency=1 test:unit` -> exit 0 (`11/11` workspace projects, `45/45` tests)
- `pnpm exec vitest run tests/unit --fileParallelism=false` -> exit 0 (`12/12` files, `45/45` tests)
- `pnpm exec vitest run tests/security` -> exit 0 (`11/11` files, `46/46` tests, incl. 21-table RLS & `s00-13-notifications-security` `3/3`)
- `pnpm exec vitest run tests/integration --fileParallelism=false` -> exit 0 (`11/11` files, `52/52` tests, incl. `s00-13-notifications.spec.ts` `7/7` & `s00-15-security-deletion.spec.ts` `3/3`)
- `docker ps -a` -> exit 0 (`0` leftover test containers)
- BlueStacks 5 Pie64 (`127.0.0.1:5555`, Android 9 / API 28): `mobile:bs:test` `1/1` (`6s`) & `mobile:bs:smoke -- --stop` (`adb install -r Success`, cold start `11663ms`, `am force-stop` + relaunch `11477ms`, `0` crashes, `HD-Player` stopped).

## Limitations
- `paidProviderCalls: 0` (`FakeCapturingPushSink`, `S00_13_SYNTHETIC_LIMITS`); live Firebase downstream (`O-10`) remains `PENDING`.
- BlueStacks 5 Pie64 runs Android 9 / API 28; Android 13+ (`API 33+`) runtime `POST_NOTIFICATIONS` permission dialog is unit-tested via `_FakePermissionBridge` rather than exercised on device.
