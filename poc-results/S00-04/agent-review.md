# S00-04 Independent Review (`INDEPENDENT_REVIEW`)

- **Review Classification:** `INDEPENDENT_REVIEW`
- **Task:** `S00-04` (`Safe telemetry and policy harness`)
- **Reviewer Session:** Antigravity receiving/reviewing session (`Gemini 4 Hydrogen (High)`, separate from `agy` `Gemini 4 Hydrogen (Medium)`)
- **Reviewed Target:** Uncommitted working tree on branch `feat/s00-04-telemetry-policy` (base `main` `e44d588ef102afd8b358834180f408b0671e667a`)
- **Reviewed At:** `2026-12-03T00:34+07:00` (Asia/Saigon)

## Round 1 Code & Evidence Review Findings (Remediation Required)

| Finding ID | Severity | File / Line | Issue & Reproduction | Requested Change | Status |
|---|---|---|---|---|---|
| `IR-S04-01` | `HIGH` | `packages/security/src/ports.ts:100-163`, `tests/integration/s00-04-telemetry-policy.spec.ts` | Under PostgreSQL default `READ COMMITTED`, `PgUsageLedgerRepository.reserveUsage` reads `reservedAgg` + `usedAgg` without locking the account row (`SELECT ... FOR UPDATE`), so two concurrent `reserveUsage` calls for the same `accountId` both observe `0` committed units and both succeed even when their sum exceeds `quotaLimit` (`QUALITY.md` capacity-race requirement). | Inside `this.db.transaction` in `reserveUsage` (and `reconcileUsage` / `releaseUsage` when updating reservation state), serialize per-account ledger checks with `await tx.execute(sql\`SELECT id FROM accounts WHERE id = ${input.accountId} FOR UPDATE\`)` (throwing `SafeAppError('NOT_FOUND', ...)` if no account row exists), and add a concurrent `Promise.all` capacity-race test in `tests/integration/s00-04-telemetry-policy.spec.ts` proving that with `quotaLimit: 120`, two concurrent `reserveUsage(80)` calls produce exactly 1 success and 1 `QUOTA_EXCEEDED` failure. | `RESOLVED` (`lockAccount` `.for('update')` added in `ports.ts:96-105`, tested with concurrent `Promise.allSettled` race test in `s00-04-telemetry-policy.spec.ts` passing `5/5`) |
| `IR-S04-02` | `MEDIUM` | `packages/security/src/ports.ts:166-219`, `tests/integration/s00-04-telemetry-policy.spec.ts` | (1) `PgUsageLedgerRepository` lacks an explicit `releaseUsage` method to transition an unused `'reserved'` reservation to `'released'` when a downstream operation fails/aborts before usage commit. (2) When `reconcileUsage` receives `reservationId`, it executes an unchecked `UPDATE` without verifying the reservation exists for `accountId`. | Add `releaseUsage(input: { accountId: string; reservationId: string; now?: Date })` checking ownership (`NOT_FOUND` if missing) and state (`VERSION_CONFLICT` if already `'reconciled'`, idempotent if already `'released'`), and validate `reservationId` ownership in `reconcileUsage`; cover release + capacity reuse in `tests/integration/s00-04-telemetry-policy.spec.ts`. | `RESOLVED` (`releaseUsage` & `reconcileUsage` ownership/state checks added in `ports.ts:186-271`, verified in `s00-04-telemetry-policy.spec.ts`) |
| `IR-S04-03` | `MEDIUM` | `scripts/check-affected.mjs:4-13`, `tests/unit/s00-04-observability.spec.ts`, `poc-results/S00-04/results-P07.{1,2,3,4,5,8}.json` | (1) `scripts/check-affected.mjs` maps `packages/database -> packages/security`, but omits transitive `'packages/observability'` and `'tests/unit'` (which depends on `@azync/security` / `@azync/observability` unit tests). (2) `poc-results/S00-04/results-P07.{1,2,3,4,5,8}.json` omit `"ownerApproval": null` (present in `results-P08.13.json` and `S00-02`/`S00-03` evidence contracts). | Add `'packages/observability'` and `'tests/unit'` to `'packages/database'` dependents in `scripts/check-affected.mjs` with an explicit assertion in `tests/unit/s00-04-observability.spec.ts`, and include `"ownerApproval": null` uniformly across `poc-results/S00-04/results-P07.{1,2,3,4,5,8}.json`. | `RESOLVED` (`scripts/check-affected.mjs`, `s00-04-observability.spec.ts`, and all 7 `results-*.json` updated & validated) |

## Round 2 Independent Final Verification (`2026-12-03T00:46+07:00`, ALL EXIT `0`)
1. `pnpm check` (`eslint .`, workspace package builds, `tsc --noEmit` across `apps/*`, `packages/*`, `tests/tsconfig.json`, `check-flutter-version.mjs` `3.47.7`, `flutter analyze` `No issues found!`) — **EXIT 0**.
2. `pnpm test:unit` (`20/20`: `packages/database` `2/2`, `packages/security` `3/3`, `packages/observability` `2/2`, `apps/worker` `2/2`, `apps/api` `3/3`, `tests/unit` `8/8`) — **EXIT 0**.
3. `pnpm test:smoke` (`4/4` compiled ESM TAP tests in `11887.2176ms`) — **EXIT 0**.
4. `pnpm test:security` (`7/7`: `env-and-secrets.spec.ts` `5/5`, `telemetry-privacy.spec.ts` `2/2`) — **EXIT 0**.
5. `pnpm test:integration` (`9/9` on Testcontainers `postgres:18.7` in `10.27s`: `pg-testcontainers.spec.ts` `4/4`, `s00-04-telemetry-policy.spec.ts` `5/5`) — **EXIT 0**.
6. `pnpm poc:validate` (`5` bundles / `22` results files, `0` errors) — **EXIT 0**.
7. `python tools/validate_handoff.py` (`22` task cards, acyclic graph, `92` gate records, `22` LV mappings, `4` SHA-pinned workflows) — **EXIT 0**.
8. `git diff --check` — **EXIT 0**.

## Round 2 Outcome
- **Decision:** `IR-S04-01`..`IR-S04-03` all **`RESOLVED`**. No actionable issues remain. `S00-04` is ready for Phase 8 local git checkpoint on `feat/s00-04-telemetry-policy`, optional owner-authorized PR push directly into `main` (per `O-12` workflow), and Phase 9 **Owner Acceptance** (`P07.1`, `P07.2`, `P07.3`, `P07.4`, `P07.5`, `P07.8`, `P08.13`, plus proposed `O-02` follow-up pins).

## Round 3 CI Workflow Remediation (`IR-S04-CI-01`, `2026-12-03T02:01+07:00`)
- **Finding `IR-S04-CI-01` (`HIGH`):** On PR `#25` (`3f78d59`), GitHub Actions run `46938351611` (`PostgreSQL Integration, Compose Isolation & Security`) failed in `49s` because `.github/workflows/integration.yml` ran `pnpm --filter @azync/database build` instead of `pnpm build:ts`, leaving `@azync/observability/dist/index.js` unbuilt when `tests/security/telemetry-privacy.spec.ts` executed on a clean runner.
- **Remediation & Independent Verification:** `agy` (`Gemini 4 Hydrogen (Medium)`, `task-1238`) updated `.github/workflows/integration.yml` lines 38–39 to `Build workspace packages` (`pnpm build:ts`) and verified from clean deleted `dist/` directories. Independent verification (`task-1250`, `2026-12-03T01:58–02:00+07:00`): `pnpm check` EXIT `0`, `pnpm test:security` (`7/7`) EXIT `0`, `pnpm test:integration` (`9/9` in `16.44s`) EXIT `0`.
- **Decision:** `IR-S04-CI-01` **`RESOLVED`**. Ready to commit and push to PR `#25` per owner authorization (`2026-12-03T01:49+07:00`).
