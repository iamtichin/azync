# Independent Review — `S02-04` (`INDEPENDENT_REVIEW`)

- **Task ID:** `S02-04` — Sprint 02 integrated acceptance (`LV-02`, `LV-05`, `LV-16` seam), dual-OS goldens and live MuMu `adb reverse` verification
- **Review Classification:** `INDEPENDENT_REVIEW` (cold-context read-only audit + independent command re-execution)
- **Reviewer Platform / Session:** Antigravity `/swarm` cold-context `verifier-11` (`Gemini 4 Carbon (High)`)
- **Discipline:** Ponytail `full` (`correctness -> safety -> holds under real load -> risky-code tests -> speed -> lean`)
- **Branch Audited:** `feat/sprint-02-profile-jobs-live-wiring` in `D:\azync`
- **Round 1 Commit Audited:** `84e6769d71891071006ae7befd093e8614dbb64d` (`git diff 60b1ab1..84e6769`) — `2026-12-30T11:13+07:00` -> **`CHANGES_REQUESTED`** (`3` findings: `IR-S02-04-01`..`03`)
- **Round 2 Commit Audited:** `441da6ca68cff5358c0c603fcb56a87e81535335` (`git diff 84e6769..441da6c` / full task range `60b1ab1..441da6c`) — `2026-12-30T15:09+07:00` (Asia/Saigon)
- **Final Verdict:** **`PASS`** (`3/3` Round 1 findings `RESOLVED`; `0` unresolved `CRITICAL`/`HIGH`/`MEDIUM` findings; `0` forbidden-path, dependency, secret-leak, or golden-drift violations; ready for human owner review; **not** owner acceptance)

---

## Round 2 — Cold-Context Re-Audit & Full Independent Re-Execution (`2026-12-30T15:09+07:00`)

### 1. Forbidden-Path, Hygiene & Container Cleanup Verification (`60b1ab1..441da6c`)
- **Forbidden Paths (`PASS`):**
  - `git diff --name-status 60b1ab1..441da6c` touches **only** the `17` authorized `S02-04` test, golden, and `poc-results/S02-04/*` files (`tests/integration/s02-04-e2e-profile-and-jobs-db.spec.ts`, `apps/mobile/test/s02_04_lv20_profile_jobs_a11y_test.dart`, `apps/mobile/test/goldens/s02_04_profile_jobs_golden_test.dart` + `8` `_windows.png`/`_linux.png` baselines, `apps/mobile/integration_test/{app_test,live_api_smoke_test}.dart`, and `poc-results/S02-04/{agy-review.md,report.md,pr-summary.md,logs/mumu-s02-live-api-redacted.txt}`).
  - `0` edits to `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `apps/mobile/pubspec.{yaml,lock}`, `packages/*`, `apps/api/*`, `apps/mobile/lib/*`, `apps/mobile/android/app/src/main/AndroidManifest.xml`, `poc-results/S00-01/bluestacks-check.png`, `docs/execution/*`, or `docs/sprints/sprint-02/EXIT_GATE.md`.
- **Whitespace & Handoff Hygiene (`PASS`):**
  - `git diff --check 60b1ab1..441da6c` -> **EXIT `0`** (`0` trailing whitespace or EOF newline defects).
  - `python tools/validate_handoff.py` -> **EXIT `0`** (`PASS: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows`).
- **Host Port & Docker Cleanup (`PASS`):**
  - `Get-NetTCPConnection -LocalPort 3100` -> `0` leftover host NestJS API processes.
  - `docker ps -a` -> `0` leftover Testcontainers/Ryuk/Postgres/Flutter test containers; pre-existing unrelated `media-review-hub-{web,api,postgres}-1` and `buildx_buildkit_default` containers untouched and healthy.

### 2. Finding-by-Finding Resolution Audit (`84e6769..441da6c`)
1. **`IR-S02-04-01` (`HIGH` / `Must fix`) -> `RESOLVED` (`441da6c`):**
   - `apps/mobile/test/s02_04_lv20_profile_jobs_a11y_test.dart:170-175, 197-286, 311-468` now maps all `7` wired `createAppRouter(..., useLiveProfileAndJobs: true)` routes — including **`'/jobs/detail/job_syn_001'`** (`Key('job_detail_screen_root')`, matching `app_router.dart:178` and `contracts_fixtures.json` `jobDetailSample.id`) — to their exact screen root `Key`s (`profile_hub_screen_root`, `profile_basics_screen_root`, `profile_skills_screen_root`, `profile_projects_screen_root`, `profile_experiences_screen_root`, `jobs_feed_screen_root`, `job_detail_screen_root`), registers `AzyncLocalizations.delegate`, and asserts `expect(find.byKey(rootKey), findsOneWidget)` + `expect(errors, isEmpty)` across all `7` routes × `4` widths (`[320, 360, 393, 430]`) × `3` text scales (`[1.0, 1.3, 1.6]`) + `300dp` keyboard inset (`84` checks) AND across all `4` `(TargetPlatform.android/iOS × ThemeMode.light/dark)` pairs at worst-case `320dp × 1.6x` (`28` checks = `112` matrix states total).
   - Verifies touch targets `>= AzyncComponentTokens.minTouchTargetFor(platform)` (`48dp` Android / `44pt` iOS), AMOLED dark contrast (`>= 4.5:1`), Vietnamese localization strings, `409 VERSION_CONFLICT` `profile_conflict_banner` -> `profile_retry_btn` reload recovery (`findsNothing` after reload), and `PopScope` dirty-back Cancel (`profileDiscardCancel` stays on `LS-P02`) + Confirm (`profileDiscardConfirm` pops `LS-P02` to `LS-P01`).
2. **`IR-S02-04-02` (`MEDIUM` / `Should fix`) -> `RESOLVED` (`441da6c`):**
   - `apps/mobile/integration_test/live_api_smoke_test.dart:183-208, 274-300` waits for `PATCH /profile` completion (`profileSaveCta`), asserts `profile_error_banner` and `profile_conflict_banner` are absent, pops `LS-P02` (`expect(find.byKey(const Key('profile_basics_screen_root')), findsNothing)`), and asserts `expect(find.text('Nguyen Van MuMu'), findsOneWidget)` on `LS-P01`. After bookmarking `job_vn_dev_01` on `LS-J02` and navigating back to `/jobs` (`LS-J01`), it taps `jobs_filter_saved` and asserts `expect(find.byKey(const Key('jobs_card_job_vn_dev_01')), findsOneWidget)` before signing out.
   - Re-executed live on MuMu Player 12 (`127.0.0.1:16384`) against built `apps/api/dist/main.js` (`127.0.0.1:3100` via `adb -s 127.0.0.1:16384 reverse tcp:3000 tcp:3100`) + ephemeral PostgreSQL `18.7` (`poc-results/S02-04/logs/mumu-s02-live-api-redacted.txt`: `app_test.dart` `1/1` in `19s`, `live_api_smoke_test.dart` `1/1` in `42s`, `mobile:bs:smoke` `0` crashes, `0` secrets/tokens/passwords/DB URLs/PII).
3. **`IR-S02-04-03` (`MEDIUM` / `Should fix`) -> `RESOLVED` (`441da6c`):**
   - `poc-results/S02-04/logs/mumu-s02-live-api-redacted.txt` trimmed trailing line spaces and normalized single trailing `\n`; `git diff --check 60b1ab1..441da6c` exits **`0`**.

### 3. Independently Re-Executed Commands & Observed Results on `441da6c` (Round 2)
All suites re-run sequentially on `441da6ca68cff5358c0c603fcb56a87e81535335` (`15.4 GiB` RAM serialization rule enforced — `0` concurrent Docker containers, **`0` `--update-goldens`**):
1. `git diff --check 60b1ab1..441da6c` -> **EXIT `0`**
2. `pnpm check:ts` (`@azync/*` builds + `pnpm -r check` across `11/12` TS projects + `tsc -p tests/tsconfig.json --noEmit`) -> **EXIT `0`**
3. `pnpm exec eslint scripts tools packages apps tests` -> **EXIT `0`** (`0` errors)
4. `python tools/validate_handoff.py` -> **EXIT `0`** (`PASS: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows`)
5. Linux Docker (`--rm`, **without** `--update-goldens`):
   `docker run --rm -v "D:/azync:/workspace" -w /workspace/apps/mobile ghcr.io/gmeligio/flutter-android:3.47.7 bash -c "git config --global --add safe.directory /workspace && flutter pub get && flutter test --concurrency=2"` -> **EXIT `0`** (`02:27 +116: All tests passed!`; `docker ps -a` = `0` leftover Flutter containers)
6. Windows Host (`flutter pub get --offline` restored immediately after Linux Docker, **without** `--update-goldens`):
   - `pnpm mobile:analyze` -> **EXIT `0`** (`No issues found! (ran in 13.0s)`)
   - `cd apps/mobile; flutter test --concurrency=2` -> **EXIT `0`** (`02:11 +116: All tests passed!`)
7. Vitest Unit, Security & PostgreSQL `18.7` (`27`-table `FORCE RLS`) E2E (`--fileParallelism=false`):
   - `pnpm exec vitest run tests/unit/s00-16-observability-acceptance.spec.ts tests/unit/s02-01-profile-jobs-contracts.spec.ts --fileParallelism=false` -> **EXIT `0`** (`9/9` passed)
   - `pnpm exec vitest run tests/security/rls-aead-deletion-boundary.spec.ts tests/security/s02-01-profile-jobs-rls-boundary.spec.ts --fileParallelism=false` -> **EXIT `0`** (`8/8` passed)
   - `pnpm exec vitest run tests/integration/s02-04-e2e-profile-and-jobs-db.spec.ts --fileParallelism=false` -> **EXIT `0`** (`2/2` passed against real Testcontainers `postgres:18.7`: `E2E-03`/`LV-02`/`LV-05` + `E2E-02`/`LV-16` + `27`-table `POST /me/delete` purge)

---

## Round 1 — Cold-Context Audit & Independent Verification (`2026-12-30T11:13+07:00`)

### 1. Scope, Security, Goldens & Live MuMu Trace Invariants Verified
- **Forbidden Path & Dependency Invariants (`PASS`):**
  - `git diff --name-only 60b1ab1..84e6769 -- package.json pnpm-lock.yaml pnpm-workspace.yaml apps/mobile/pubspec.yaml apps/mobile/pubspec.lock packages apps/api/src apps/mobile/lib apps/mobile/android/app/src/main/AndroidManifest.xml poc-results/S00-01/bluestacks-check.png docs/execution docs/sprints/sprint-02/EXIT_GATE.md` returned **`0` files**.
  - Pre-existing untracked `poc-results/S00-01/bluestacks-check.png`, `docs/execution/*`, `docs/sprints/sprint-02/EXIT_GATE.md`, and unrelated user Docker containers (`media-review-hub-*`) preserved untouched.
- **PostgreSQL `18.7` (`27`-Table `FORCE RLS`) E2E (`tests/integration/s02-04-e2e-profile-and-jobs-db.spec.ts` — `PASS`):**
  - `E2E-03` / `LV-02` / `LV-05`: Verifies `GET /jobs` pagination (`limit=2` + `nextCursor`), `q`/`location`/`workMode`/`savedOnly` filters, `GET /jobs/:id`, honest `'active'` vs `'expired'` (`job_vn_dev_04`) projection, idempotent `PUT/DELETE /saved-jobs/:jobId`, **`0` external HTTP calls** (`globalThis.fetch` guard), `0` `discovery_runs`, and `0` `usage_events`.
  - `E2E-02` / `LV-16`: Verifies `FakeAuthMailer` sign-up/verify/sign-in, `E03B`/`E03C` onboarding -> first `GET /profile` hydration, Basics/Goal/Skills/Projects/Experiences CRUD, `409 VERSION_CONFLICT` on stale `expectedVersion`, `DELETE /profile/projects/:id` unlinking `evidenceIds` & bumping `profile_version` (`LV-16` seam), `Alpha`/`Beta` BOLA isolation, and `POST /me/delete` hard-purging all 25 mutable tenant RLS tables (with `schedule_definitions` revoked, `audit_events` masked immutable trail, `deletion_ledger` = `1`, `auth_session` deleted across all `27` `RLS_ENABLED_TABLES`) while `Beta` survives.
- **Dual-OS Goldens & Self-Contained `app_test.dart` (`PASS`):**
  - `apps/mobile/test/goldens/s02_04_profile_jobs_golden_test.dart` (`FontLoader('BeVietnamPro')`, `393x852`, `dpr: 1.0`) and all `8` PNG baselines (`p01_profile_hub_{light,dark}_{windows,linux}.png`, `j01_jobs_feed_{light,dark}_{windows,linux}.png`) pass with `0%` pixel drift on both Linux Docker (`ghcr.io/gmeligio/flutter-android:3.47.7`) and Windows host **without** `--update-goldens` (`116/116` tests passing on both OSes).
  - `apps/mobile/integration_test/app_test.dart` remains completely self-contained with `_SyntheticS01Backend` and updated `jobs_feed_screen_root` / `profile_hub_screen_root` tab keys.
- **Live MuMu Player 12 (`127.0.0.1:16384`) <-> Real Host NestJS API + PG `18.7` Log Security (`PASS`):**
  - `poc-results/S02-04/logs/mumu-s02-live-api-redacted.txt` confirms ephemeral PG `18.7` + built `apps/api/dist/main.js` (`127.0.0.1:3100` bridged via `adb -s 127.0.0.1:16384 reverse tcp:3000 tcp:3100`), `app_test.dart` (`1/1`), `live_api_smoke_test.dart` (`1/1`), `mobile:bs:smoke` (`0` crashes), and full teardown with **`0` tokens, passwords, DB URLs, or PII** in the log.

### 2. Independently Executed Commands & Observed Results (Round 1)
Executed sequentially under the `15.4 GiB` RAM rule (`0` overlapping PG Testcontainers vs Linux `flutter-android` Docker runs, **`0` `--update-goldens`**):
1. `git diff --check 60b1ab1..84e6769` -> **EXIT `2`** (`poc-results/S02-04/logs/mumu-s02-live-api-redacted.txt:10` trailing whitespace + missing EOF newline; see `IR-S02-04-03`)
2. `pnpm build:ts` -> **EXIT `0`** (`11/12` workspace TS projects built)
3. `pnpm check:ts` -> **EXIT `0`** (`pnpm -r check` + `tsc -p tests/tsconfig.json --noEmit` `0` errors)
4. `pnpm exec eslint scripts tools packages apps tests` -> **EXIT `0`** (`0` errors)
5. `pnpm exec vitest run tests/unit/s00-16-observability-acceptance.spec.ts tests/unit/s02-01-profile-jobs-contracts.spec.ts --fileParallelism=false` -> **EXIT `0`** (`9/9` passed)
6. `pnpm exec vitest run tests/security/rls-aead-deletion-boundary.spec.ts tests/security/s02-01-profile-jobs-rls-boundary.spec.ts --fileParallelism=false` -> **EXIT `0`** (`8/8` passed)
7. `pnpm exec vitest run tests/integration/s02-04-e2e-profile-and-jobs-db.spec.ts --fileParallelism=false` -> **EXIT `0`** (`2/2` passed against real Testcontainers `postgres:18.7`; `docker ps -a` confirmed `0` leftover PG/Ryuk containers before starting Flutter Docker)
8. Linux Docker (`--rm`, **without** `--update-goldens`):
   `docker run --rm -v "D:/azync:/workspace" -w /workspace/apps/mobile ghcr.io/gmeligio/flutter-android:3.47.7 bash -c "git config --global --add safe.directory /workspace && flutter pub get && flutter test --concurrency=2"` -> **EXIT `0`** (`116/116` passed; `docker ps -a` = `0` leftover Azync/Flutter test containers)
9. Windows Host (`flutter pub get --offline` restored immediately after Linux Docker, **without** `--update-goldens`):
   - `pnpm mobile:analyze` -> **EXIT `0`** (`No issues found!`)
   - `cd apps/mobile; flutter test --concurrency=2` -> **EXIT `0`** (`02:00 +116: All tests passed!`)

---

### 3. Actionable Findings Log (`ponytail-review` Order: Correctness -> Safety -> Scale -> Risky-Code Tests -> Speed -> Lean)

#### `IR-S02-04-01` — `HIGH` (`Must fix`) — `s02_04_lv20_profile_jobs_a11y_test.dart` Passes Non-Existent Route `'/jobs/job_vn_01'` (Never Rendering `LS-J02` `JobDetailScreen` in the `LV-20` Matrix!) and Omits `AzyncLocalizations.delegate` + Explicit Screen-Root Assertions
- **Owner:** `@s02-04-worker`
- **Status:** **`RESOLVED` (`441da6c`)**
- **Files & Lines:**
  - `apps/mobile/test/s02_04_lv20_profile_jobs_a11y_test.dart:164-175, 198-206, 225-242`
  - Connected router definition: `apps/mobile/lib/core/router/app_router.dart:171-189`
- **Round 1 Failure Summary:** Passed `'/jobs/job_vn_01'` instead of `'/jobs/detail/job_syn_001'` (`GoRouter` 404 screen rendered instead of `LS-J02`), omitted `AzyncLocalizations.delegate` and root-key assertions, coupled `platform`/`themeMode` to single widths, and omitted `PopScope` Cancel + Confirm and `409` `profile_retry_btn` reload assertions.
- **Round 2 Verification:** Fixed in `441da6c`; all `7` routes assert `expect(find.byKey(rootKey), findsOneWidget)` across `[320, 360, 393, 430]` × `[1.0, 1.3, 1.6]` + `300dp` keyboard and all `4` `(TargetPlatform, ThemeMode)` combinations at `320dp × 1.6x`, plus touch targets, contrast, `409` reload recovery, and `PopScope` Cancel/Confirm (`116/116` tests pass on Linux Docker and Windows).

#### `IR-S02-04-02` — `MEDIUM` (`Should fix`) — `live_api_smoke_test.dart` Does Not Verify `PATCH /profile` Server Persistence After Saving `LS-P02` (Fixed `2s` Sleep Instead of Asserting Updated Name on `LS-P01` & Saved Filter on `LS-J01`)
- **Owner:** `@s02-04-worker`
- **Status:** **`RESOLVED` (`441da6c`)**
- **File & Lines:** `apps/mobile/integration_test/live_api_smoke_test.dart:182-197, 264-276`
- **Round 1 Failure Summary:** Used fixed `2s` sleep before `maybePop()` without asserting banner absence, `LS-P02` pop, `'Nguyen Van MuMu'` on `LS-P01`, or `jobs_filter_saved` round-trip on `LS-J01`.
- **Round 2 Verification:** Fixed in `441da6c` and re-verified live on MuMu Player 12 (`127.0.0.1:16384`) against host NestJS API (`127.0.0.1:3100` via `adb reverse tcp:3000 tcp:3100`) + ephemeral PG `18.7` (`1/1` pass, `0` crashes).

#### `IR-S02-04-03` — `MEDIUM` (`Should fix`) — `git diff --check` Fails (`EXIT 2`) on `poc-results/S02-04/logs/mumu-s02-live-api-redacted.txt` Trailing Whitespace & Missing EOF Newline
- **Owner:** `@s02-04-worker`
- **Status:** **`RESOLVED` (`441da6c`)**
- **File & Lines:** `poc-results/S02-04/logs/mumu-s02-live-api-redacted.txt:10, 57`
- **Round 1 Failure Summary:** `git diff --check 60b1ab1..84e6769` exited with code `2`.
- **Round 2 Verification:** Normalized in `441da6c`; `git diff --check 60b1ab1..441da6c` exits `0`.

---

## Ponytail `full` — Skipped / Unchecked & Residual Risks

- **Live MuMu Emulator Re-Execution by Reviewer:** `verifier-11` audited `apps/mobile/integration_test/{app_test,live_api_smoke_test}.dart` line-by-line, verified static analysis (`pnpm mobile:analyze` `0` issues), inspected the refreshed redacted trace (`poc-results/S02-04/logs/mumu-s02-live-api-redacted.txt`), and confirmed clean host port `3100` / Docker teardown, without starting a duplicate concurrent MuMu ADB session over the single `127.0.0.1:16384` device handle.
- **Pre-`REL-01` Carried-Forward Items (per `OPEN_DECISIONS.md` & `EXIT_GATE.md`):**
  - Non-mocked Android 13+ (`API 33+`) OS `POST_NOTIFICATIONS` runtime dialog and manual physical-device TalkBack walkthrough remain staged pre-`REL-01` (`_DeniedPermissionBridge` injected in `app_test.dart` / `live_api_smoke_test.dart`).
  - As noted in `poc-results/S02-03/agent-review.md`, `LS-P02` sequential `PATCH /profile` + `PATCH /profile/goal` partial-save recovery UX (`profileVersion` sync + conflict banner) is covered by `S02-03`/`S02-04` tests; a combined atomic endpoint remains optional if cross-section atomic rollback is desired later.
- **Governance Boundary:** `docs/execution/{CURRENT_TASK,HANDOFF,PROJECT_STATUS}.md` and `docs/sprints/sprint-02/EXIT_GATE.md` remain untouched by `verifier-11` for `@coordinator` checkpointing and human owner acceptance.
