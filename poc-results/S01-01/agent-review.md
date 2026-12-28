# Independent Review — `S01-01` (`Backend entry, session and progressive onboarding API`)

- **Classification:** `INDEPENDENT_REVIEW` (`verifier-4`, cold-context `Gemini 4 Carbon (High)`, read-only verification; `ponytail-review` order: **correctness -> safety -> scale -> risky-code tests -> speed -> lean**)
- **Timestamp:** `2026-12-23T11:48+07:00` (Asia/Saigon)
- **Worktree / Branch / Commit Reviewed:** `C:\Users\tuanl\.gemini\antigravity\worktrees\6dd437e2-2a0a-417c-8946-05e6bb7be47c\swarm-s01-01-worker-ffe183fe` — `feat/s01-01-entry-onboarding-api` @ `dcfd1163dd50de2f0e0fb4d5bb2eae454d00a171` (Round 1 reviewed @ `d10bbe8a2b615bb0e5956cafbcaf74cfc2b975bb`, diff against `main` @ `4b215c7`, `25` scoped files, `0` `apps/mobile/` edits, `0` `package.json`/`pnpm-lock.yaml` dependency additions)
- **Implementer Artifacts Reviewed:** [agy-review.md](agy-review.md), [report.md](report.md), [pr-summary.md](pr-summary.md), `packages/contracts/src/onboarding.ts`, `packages/database/{src/schema.ts,src/rls.ts,drizzle/0010_account_onboarding_states.sql}`, `apps/api/src/{main.ts,app.module.ts,auth/*,security/deletion-coordinator.ts}`, `tests/{unit,security,integration}/*s01-01*`
- **Final Verdict:** **`APPROVED FOR PHASE 8 LOCAL CHECKPOINT`** (`0` unresolved findings; `4/4` Round 1 findings `RESOLVED` and verified against freshly executed checks)

---

## Checks Independently Executed by `verifier-4`

| Round | Command (in `S01-01` worktree) | Exit Code | Observed Result |
|---|---|---|---|
| R1 & R2 | `git diff --stat pnpm-lock.yaml package.json` & `git diff --check main..feat/s01-01-entry-onboarding-api` | `0` | Empty lockfile/manifest diff (`0` new npm packages); clean whitespace |
| R1 & R2 | `pnpm check:ts` & `pnpm --filter @azync/api check` & `pnpm exec tsc -p tests/tsconfig.json --noEmit` | `0` | All 11 TS workspace packages + root test tsconfig built and typechecked cleanly |
| R1 & R2 | `pnpm exec eslint scripts tools packages apps tests` | `0` | `0` lint errors or warnings |
| R2 | `pnpm exec vitest run tests/unit tests/security` + `tests/unit/ci-and-evidence.spec.ts` | `0` | `17/17` root unit suites (`67/67` tests) + `16/16` security suites (`66/66` tests) PASS (`22` RLS tables verified) |
| R2 | `pnpm exec vitest run tests/integration/s01-01-entry-onboarding.spec.ts tests/integration/s00-15-security-deletion.spec.ts tests/integration/s00-11-auth.spec.ts --fileParallelism=false` | `0` | **`3/3` integration suites (`10/10` tests) PASS** without extra CLI `--testTimeout` flags (`s00-11` `5/5`, `s00-15` `3/3`, `s01-01` `2/2` on Testcontainers `postgres:18.7` under `NOBYPASSRLS` `api_runtime`) |
| R2 | `node tools/validate_evidence.mjs` & `docker ps -a --filter "ancestor=postgres:18.7" --filter "ancestor=testcontainers/ryuk:0.14.0"` | `0` | `19` PoC bundles (`95` results files) valid; **`0` leftover test containers** |

---

## Findings & Resolution Tracking (`ponytail-review` order)

### `IR-S01-01-01` — `HIGH` — Correctness / Connected Runtime Wiring (`apps/api/src/main.ts`)
- **Round 1 failure case:** `apps/api/src/main.ts` constructed `FakeAuthMailer` for `createAzyncAuth` without passing `mailer`, `notificationService`, or `deletionService` into `AppModule.forRoot(...)`, causing standalone API runs (`main.ts`) to return `404` on `GET /api/dev/synthetic-auth-outbox` even when enabled and `503 PROVIDER_UNAVAILABLE` on `POST /me/delete` & `POST /account/deletion-requests`.
- **Resolution in `dcfd116` (`apps/api/src/main.ts:72-98`):** Wired `mailer`, `notificationService: new NotificationService(conn.db)`, and `deletionService: new AccountDeletionService(conn.db, artifactPurge, new FakeProcessorDeletionSink(), new FileDeletionTombstoneJournal(...))` with `0` new dependencies. Note: `artifactPurge` validates `accountId` upstream via authenticated `principal.accountId` and `AZYNC_ARTIFACT_STORAGE_DIR` aligns local dev deletion purge (`S01-04` real-process E2E ready).
- **Status:** **`RESOLVED`**

### `IR-S01-01-02` — `MEDIUM` — Scale / Concurrency & Acceptance Coverage (`OnboardingService.patchForAccount` & `LF-01`)
- **Round 1 failure case:** Concurrent initial `PATCH /onboarding` requests (`expectedVersion: 0` when no row existed yet) raced on PK `INSERT` (`23505`), which `PgAuditTrailRepository.executeWithMandatoryAudit` wrapped as `500 AUDIT_FAILED` instead of `409 VERSION_CONFLICT`; integration suite also lacked explicit assertions for completed non-regression (`400 VALIDATION_FAILED`), idempotent retry (`version` unchanged), and `LF-01` password-reset uniform anti-enumeration + session revocation.
- **Resolution in `dcfd116` (`apps/api/src/auth/onboarding.service.ts:154`, `tests/integration/s01-01-entry-onboarding.spec.ts:276-304,408-479`):** Added `SELECT id FROM accounts WHERE id = ${params.accountId} FOR UPDATE` inside the `withAccountRls` audit transaction, deterministically serializing concurrent initial `PATCH /onboarding` (`[200, 409]`, never `500`), and added full `PostgreSQL 18.7` integration assertions for completed non-regression (`400`), idempotent retry (`version: 4`), and `LF-01` password-reset anti-enumeration + prior-session `401` revocation.
- **Status:** **`RESOLVED`**

### `IR-S01-01-03` — `MEDIUM` — CI Integration Timeout & Observability Route Grouping
- **Round 1 failure case:** `tests/integration/s00-15-security-deletion.spec.ts` 3rd `it(...)` lacked an explicit timeout and exceeded Vitest's `5000ms` default (`5025ms`) when run without `--testTimeout=30000` (matching `.github/workflows/integration.yml`); `resolveRouteGroup` in `apps/api/src/auth/mount.ts` grouped `/api/dev/*` under `'other'`.
- **Resolution in `dcfd116` (`tests/integration/s00-15-security-deletion.spec.ts:926`, `apps/api/src/auth/mount.ts:55`):** Added explicit `60_000` timeout on the 3rd `s00-15` integration test (independently verified `13.97s` suite pass without CLI flags) and mapped `/api/dev` -> `'dev_mailbox'` in `resolveRouteGroup`. (Edge `infra/proxy/Caddyfile` block for `/api/dev` left out of `S01-01` per owned-path boundaries; `DevSyntheticMailboxController` fails closed with `404` whenever `AZYNC_DEV_AUTH_MAILBOX !== 'true' || NODE_ENV === 'production'`).
- **Status:** **`RESOLVED`**

### `IR-S01-01-04` — `LOW` — API Contract Consistency (`PATCH /me` vs `GET /me`)
- **Round 1 failure case:** `PATCH /me` omitted `accountEpoch` and `onboarding` returned by `GET /me` (`MeProfileResponseSchema`).
- **Resolution in `dcfd116` (`apps/api/src/auth/controller.ts:156-185`):** Unified `GET /me` and `PATCH /me` via `buildMeProfileResponse(...)`; verified `s00-11-auth.spec.ts` (`5/5`) passes cleanly.
- **Status:** **`RESOLVED`**

---

## Ponytail Skipped / Unchecked Items & Remaining Risks
- **Not checked / known Windows cold-spawn caveat:** `tools/smoke-built.mjs` `15000ms` child timeout can flake on cold Windows `C:` worktree disk cache (`apps/worker/dist/main.js` exits `0` in `~21.9s` cold); Linux CI (`ubuntu-latest`) runs on fast SSD within threshold.
- **Edge proxy defense-in-depth note for `S01-04` / `REL-01`:** Consider adding a dedicated `@dev_routes` `404`/`403` block for `/api/dev/*` in `infra/proxy/Caddyfile` when staging/release proxy configs are next touched (defense-in-depth behind `DevSyntheticMailboxController`'s fail-closed env guard).
- **Paid provider calls:** `0`. **Owner acceptance:** `PENDING` (Phase 9).
