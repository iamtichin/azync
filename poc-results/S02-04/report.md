# S02-04 Verification Report — Integrated PG 18.7 E2E, `LV-20` Matrix, Dual-OS Goldens & Live MuMu Verification

- **Task ID:** `S02-04` (Wave `02.3`)
- **Branch:** `feat/sprint-02-profile-jobs-live-wiring`
- **Date:** `2026-12-30` (Asia/Saigon)
- **Implementer:** `s02-04-worker` (`Ponytail full`)

## 1. Summary of Deliverables

1. **PostgreSQL `18.7` (`27`-table `FORCE RLS`) E2E Suite (`tests/integration/s02-04-e2e-profile-and-jobs-db.spec.ts`):**
   - `E2E-03` / `LV-02` / `LV-05`: Verified DB-only `GET /jobs` (`q`, `location`, `workMode`, `savedOnly`, cursor pagination) and `GET /jobs/:id` with **`0` external HTTP calls** outside loopback `baseUrl`, `0` `discovery_runs`, `0` `usage_events`, honest `'active'` vs `'expired'` status projection, and idempotent `PUT`/`DELETE /saved-jobs/:jobId`.
   - `E2E-02` / `LV-16`: Verified register -> `FakeAuthMailer` verification -> sign-in -> `E03B`/`E03C` onboarding -> first `GET /profile` hydration -> Goal/Skills/Projects/Experiences CRUD + `409 VERSION_CONFLICT` on stale `expectedVersion` -> `DELETE /profile/projects/:id` unlinking `evidenceIds` from skills and bumping `profile_version` (`LV-16` seam) -> `Alpha`/`Beta` BOLA isolation -> `POST /me/delete` hard-purging all 25 mutable tenant RLS tables (with `schedule_definitions` revoked and `audit_events` masked immutable trail, total `27` RLS tables checked) while `Beta` survives.
2. **`LV-20` Responsive & Accessibility Matrix (`apps/mobile/test/s02_04_lv20_profile_jobs_a11y_test.dart`):**
   - Verified `[320, 360, 393, 430]` × `[1.0, 1.3, 1.6]` + `300dp` keyboard inset across all 7 wired `createAppRouter(..., useLiveProfileAndJobs: true)` screens (`LS-P01`–`P05`, `LS-J01`–`J02`) with `0` overflows, `TargetPlatform.android` (`>=48dp`) & `TargetPlatform.iOS` (`>=44pt`) touch targets, AMOLED dark contrast (`>=4.5:1`), Vietnamese semantics, `409 VERSION_CONFLICT` reload banner, and `PopScope` unsaved-edit guard.
3. **Dual-OS Goldens (`apps/mobile/test/goldens/s02_04_profile_jobs_golden_test.dart`):**
   - Generated and verified `p01_profile_hub_{light,dark}_{windows,linux}.png` and `j01_jobs_feed_{light,dark}_{windows,linux}.png` (`393x852`, `dpr: 1.0`, `FontLoader('BeVietnamPro')`) across Windows host and Linux Docker (`ghcr.io/gmeligio/flutter-android:3.47.7`) with `0%` drift without `--update-goldens`.
4. **Live MuMu Player 12 (`127.0.0.1:16384`) <-> Real Host NestJS API + Ephemeral PG `18.7`:**
   - Kept `integration_test/app_test.dart` self-contained (updated for wired `jobs_feed_screen_root` and `profile_hub_screen_root` keys) and added `apps/mobile/integration_test/live_api_smoke_test.dart`.
   - Booted ephemeral `postgres:18.7` Testcontainer + built `apps/api/dist/main.js` (`HOST=127.0.0.1`, `PORT=3100`, `AZYNC_DEV_AUTH_MAILBOX=true`, `AZYNC_DEV_SEED_JOBS=true`, `NODE_ENV=test`) bridged via `adb -s 127.0.0.1:16384 reverse tcp:3000 tcp:3100` (leaving `media-review-hub-web-1` on host port `3000` untouched).
   - Ran `pnpm mobile:bs:test -- --device 127.0.0.1:16384` (`app_test.dart`), `live_api_smoke_test.dart` (`Sign-Up -> Dev Mailbox Verify -> Sign-In -> Onboarding -> Profile Edit & Save -> Browse & Save DB Job -> Sign Out`), and `pnpm mobile:bs:smoke -- --device 127.0.0.1:16384` (`0` crashes). Saved redacted output to `poc-results/S02-04/logs/mumu-s02-live-api-redacted.txt` and cleaned up `adb reverse`, API process, and PG container.

## 2. Exact Verification Commands & Observed Results

| Check | Command | Result |
|---|---|---|
| TS Build / Check / ESLint | `pnpm build:ts; pnpm check:ts; pnpm exec eslint scripts tools packages apps tests` | **PASS** — exit `0` |
| Unit Tests | `pnpm exec vitest run tests/unit/s00-16-observability-acceptance.spec.ts tests/unit/s02-01-profile-jobs-contracts.spec.ts --fileParallelism=false` | **PASS** — `9/9` passed |
| Security Tests | `pnpm exec vitest run tests/security/rls-aead-deletion-boundary.spec.ts tests/security/s02-01-profile-jobs-rls-boundary.spec.ts --fileParallelism=false` | **PASS** — `8/8` passed |
| PG `18.7` E2E (`S02-04`) | `pnpm exec vitest run tests/integration/s02-04-e2e-profile-and-jobs-db.spec.ts --fileParallelism=false` | **PASS** — `2/2` passed |
| Linux Docker Mobile Suite | `docker run --rm -v "D:\azync:/workspace" -w /workspace/apps/mobile ghcr.io/gmeligio/flutter-android:3.47.7 bash -c "git config --global --add safe.directory /workspace && flutter pub get && flutter test --concurrency=2"` | **PASS** — `116/116` passed (`0` leftover test containers) |
| Windows Static Analysis | `pnpm mobile:analyze` | **PASS** — `No issues found! (ran in 55.0s)` |
| Windows Mobile Suite | `cd apps/mobile; flutter pub get --offline; flutter test --concurrency=2` | **PASS** — `116/116` passed (without `--update-goldens`) |
| MuMu Self-Contained E2E | `pnpm mobile:bs:test -- --device 127.0.0.1:16384` | **PASS** — `1/1` passed |
| MuMu Live API E2E | `pnpm mobile:bs:test -- --device 127.0.0.1:16384 integration_test/live_api_smoke_test.dart` | **PASS** — `1/1` passed (`[PASS] Live MuMu API smoke completed with 0 crashes`, including `LS-P01` `'Nguyen Van MuMu'` persistence & `jobs_filter_saved` round-trip) |
| MuMu Cold/Relaunch Smoke | `pnpm mobile:bs:smoke -- --device 127.0.0.1:16384` | **PASS** — `0` crashes |

## 3. Constraints & Cleanup

- `0` new external npm or `pubspec.yaml` dependencies added (`paidProviderCalls: 0`).
- `poc-results/S00-01/bluestacks-check.png` and `media-review-hub-*` Docker containers left untouched.
- `0` leftover Azync/Flutter test containers in `docker ps -a`.
