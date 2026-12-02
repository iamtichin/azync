# S00-02 Independent Review (`INDEPENDENT_REVIEW`)

- **Review Classification:** `INDEPENDENT_REVIEW`
- **Task:** `S00-02` (`PostgreSQL and isolated test harness`)
- **Reviewer Session:** Antigravity receiving/reviewing session (`Gemini 4 Hydrogen (High)`, separate from `agy` `Gemini 4 Hydrogen (Medium)`)
- **Reviewed Target:** Uncommitted diff and untracked files on branch `feat/s00-02-pg-harness` (base `72785cebd4ed6a882c9310813e81b10b34cb797b`)
- **Reviewed At:** `2026-12-02T03:33+07:00` (Asia/Saigon)

## Independent Verification Commands & Results (Round 1)
All runtime tests passed, while standalone `tsc --noEmit` on `tests/` failed:
1. `pnpm check` — **EXIT 0** (`apps/api`, `apps/worker`, `packages/database` `tsc --noEmit`; `check-flutter-version.mjs` `3.47.7`; `flutter analyze` `No issues found!`).
2. `pnpm test:unit` — **EXIT 0** (`apps/api` `3/3`, `apps/worker` `2/2`, `packages/database` `2/2`).
3. `pnpm test:smoke` — **EXIT 0** (`4/4` compiled ESM TAP checks).
4. `pnpm test:security` — **EXIT 0** (`5/5` in `tests/security/env-and-secrets.spec.ts`).
5. `pnpm test:integration` — **EXIT 0** (`4/4` in `tests/integration/pg-testcontainers.spec.ts` against live Testcontainers `postgres:18.7`, `70.08s`).
6. `node tools/verify-compose-isolation.mjs` — **EXIT 0** (`P09.3` Compose lifecycle/persistence/shutdown and `P09.5` concurrent detached worktrees passed; `docker ps -a` showed zero stray containers afterward).
7. `python tools/validate_handoff.py` — **EXIT 0** (`PASS: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings`).
8. `git diff --check` — **EXIT 0** (no whitespace errors).
9. `pnpm exec tsc --noEmit --target ES2022 --module NodeNext --moduleResolution NodeNext --strict --noUncheckedIndexedAccess --esModuleInterop --skipLibCheck --types node tests/fixtures/index.ts tests/support/clock.ts tests/support/seed.ts tests/support/pg-testcontainer.ts tests/integration/pg-testcontainers.spec.ts tests/security/env-and-secrets.spec.ts` — **EXIT 1** (`TS1470` `import.meta` not allowed in CommonJS output; `TS2345`/`TS2769` `drizzle-orm` resolution-mode mismatch because `tests/` has no `tsconfig.json` / ESM package setting and is excluded from `pnpm check:ts`).
10. SHA-256 verification against `poc-results/S00-02/metrics.json` — **MATCH** (`pnpm-lock.yaml`, `tests/fixtures/synthetic-accounts.v1.json`, `packages/database/drizzle/0000_parched_the_call.sql`, `packages/database/src/schema.ts`).
11. Hard boundaries verified: `git diff apps/mobile` empty; `.github/workflows/` contains only `README.md`; `poc-results/S00-01/bluestacks-check.png` and `Azync_Final_Handoff/` preserved untouched; all 6 `S00-02` gate decisions remain `PENDING`.

## Round 1 Findings (Actionable — Remediation Required)

| Finding ID | Severity | File / Line | Issue & Reproduction | Requested Change | Status |
|---|---|---|---|---|---|
| `IR-S02-01` | `HIGH` | `infra/scripts/compose-ctl.mjs:72-73`, `infra/docker/compose.base.yml:1-30`, `package.json:18-23`, `.env.example:21-23` | `pnpm infra:up` (`compose-ctl.mjs up`) starts `postgres:18.7` with only `azync_bootstrap` (`POSTGRES_USER`) and does **not** provision `migrator`, `api_runtime`, `worker_runtime`, or the `drizzle` schema. Running `pnpm infra:up` followed by `pnpm db:migrate` fails because `migrator` does not exist; role provisioning was only wired inside `tools/verify-compose-isolation.mjs` and `tests/support/pg-testcontainer.ts`. | Idempotently provision the scoped roles and `drizzle` schema during `compose-ctl.mjs up` (or via a dedicated `compose-ctl.mjs` bootstrap step invoked by `infra:up` and/or `db:bootstrap-roles` script) using the derived/configured passwords, and verify the actual `infra:up` -> `db:migrate` -> `infra:down` workflow against live Compose. | `UNRESOLVED` |
| `IR-S02-02` | `MEDIUM` | `tests/integration/pg-testcontainers.spec.ts:61-184`, `package.json:24-25` | Missing negative/invariant assertions and clean-clone prerequisite in root scripts: (1) `pg-testcontainers.spec.ts` never tests that `api_runtime`/`worker_runtime` are denied `SELECT`/`INSERT`/`DELETE` on `drizzle.__drizzle_migrations` or `USAGE` on schema `drizzle`, nor that `runMigrations()` rejects a non-`migrator` URL; (2) `ControlledClock` timestamps (`createdAt`/`updatedAt`) persisted in DB rows and negative clock inputs (`advanceByMs(-1)`, invalid ISO) are not asserted; (3) `pnpm test:integration` and `pnpm test:security` import `@azync/database` (`dist/index.js`) without running `pnpm build:ts` first, so they fail on a clean clone before `build:ts`. | Add the negative `drizzle` schema access denial, `runMigrations` non-migrator rejection, DB timestamp persistence & negative `ControlledClock`/fixture checks, and ensure `test:integration` / `test:security` build `@azync/database` first (or run `pnpm --filter @azync/database build && vitest run ...`). | `UNRESOLVED` |
| `IR-S02-03` | `MEDIUM` | `package.json:9`, `tests/` (missing `tsconfig.json`), `tests/fixtures/index.ts:7`, `tests/integration/pg-testcontainers.spec.ts:104,168,172`, `tests/security/env-and-secrets.spec.ts:12` | `tests/**/*.ts` are excluded from `pnpm check:ts` and fail `tsc --noEmit` under `tsconfig.base.json` (`TS1470` on `import.meta` and `TS2345`/`TS2769` `drizzle-orm` resolution-mode mismatch). | Add `tests/package.json` (`{"private":true,"type":"module"}`) and `tests/tsconfig.json` (extending `../tsconfig.base.json`, `noEmit: true`, `types: ["node"]`), include `tsc -p tests/tsconfig.json --noEmit` in `pnpm check:ts`, and verify `pnpm check` passes cleanly. | `UNRESOLVED` |
| `IR-S02-04` | `MEDIUM` | `poc-results/S00-02/results-P10.2.json:15`, `poc-results/S00-02/report.md`, `poc-results/S00-02/agy-review.md:34-35` | Evidence contract gaps (`docs/poc/EVIDENCE.md`, `docs/poc/report-template.md`): (1) `results-P10.2.json:15` links to broken anchor `report.md#p102-testcontainers-and-migrations` (`report.md:36` heading is `### P10.2 Testcontainers and Migrations & P10.6 & P08.3`); (2) `report.md` lacks the per-criterion `Criterion ID \| Expected \| Actual \| Result \| Evidence path` table and fixture SHA-256 reference; (3) `poc-results/S00-02/logs/` has no redacted logs for Compose/Testcontainers/security/check runs; (4) `agy-review.md:34-35` writes `verified in final step below` without an actual below section or exit codes. | Fix headings/anchors so every link in `results-*.json` resolves to an exact heading in `report.md`; add the per-criterion table and fixture/migration SHA-256 digests to `report.md`; save redacted run logs under `poc-results/S00-02/logs/*.txt`; record exact `validate_handoff.py` and `git diff --check` exit codes/output in `agy-review.md`. | `UNRESOLVED` |
| `IR-S02-05` | `LOW` | `docs/execution/CURRENT_TASK.md:8`, `docs/poc/gate-register.json:13,31,365` | (1) `CURRENT_TASK.md:8` still says `— all NOT_RUN / PENDING.` instead of `COMPLETE` / `PENDING`; (2) `gate-register.json` replaced `≥`, `–`, `→` on unrelated gates (`P02`, `P04`, `P07.3`) with `\u2265`, `\u2013`, `\u2192`. | Update `CURRENT_TASK.md:8` to reflect `COMPLETE` / `PENDING` (decisions still `PENDING`) and restore UTF-8 characters (`ensure_ascii=False`) on unrelated lines in `docs/poc/gate-register.json`. | `UNRESOLVED` |

## Round 1 Outcome
- **Decision / Recommendation:** **CHANGES REQUESTED** — send `IR-S02-01` through `IR-S02-05` to `agy` (`--model gemini-4-hydrogen-medium`) on `feat/s00-02-pg-harness` for remediation and re-review. Keep `S00-02` in `REVIEW` and all 6 gate decisions `PENDING`.

---

## Round 2 Independent Re-Review (Partial Remediation Verification) — 2026-12-02T03:53+07:00 (Asia/Saigon)

- **Context:** `agy` (`Gemini 4 Hydrogen (Medium)`) applied code, test, script, and report remediations across `task-205`–`task-242` (`infra/scripts/compose-ctl.mjs`, `package.json`, `tests/package.json`, `tests/tsconfig.json`, `tests/integration/pg-testcontainers.spec.ts`, `tools/verify-compose-isolation.mjs`, `poc-results/S00-02/report.md`, `poc-results/S00-02/metrics.json`, `poc-results/S00-02/logs/{check-and-unit,integration-and-security}-redacted.txt`, `docs/execution/CURRENT_TASK.md`, `docs/poc/gate-register.json`), then hit an interactive command-permission denial in headless `-p` mode (`task-252`/`task-260`/`task-268`: `a tool required the "command" permission that headless mode cannot prompt for`).
- **Independent Verification Commands & Results (`2026-12-02T03:49–03:53+07:00`, ALL EXIT `0`):**
  1. `pnpm check` (`pnpm -r check && pnpm exec tsc -p tests/tsconfig.json --noEmit`, `check-flutter-version.mjs` `3.47.7`, `flutter analyze` `No issues found!`) — **EXIT 0** (`tests/` now strictly typechecked).
  2. `pnpm test:unit` (`apps/api` `3/3`, `apps/worker` `2/2`, `packages/database` `2/2`) — **EXIT 0**.
  3. `pnpm test:smoke` (`4/4` compiled ESM TAP tests) — **EXIT 0**.
  4. `pnpm test:security` (`pnpm --filter @azync/database build && vitest run tests/security` `5/5`) — **EXIT 0**.
  5. `pnpm test:integration` (`pnpm --filter @azync/database build && vitest run tests/integration` `4/4` on live Testcontainers `postgres:18.7`, `63.46s`) — **EXIT 0**.
  6. `node tools/verify-compose-isolation.mjs` (`infra:up -> db:migrate` x2 `-> infra:down`, `P09.3` lifecycle/persistence/shutdown, `P09.5` concurrent detached worktrees) — **EXIT 0** (non-blocking Node 24 `DEP0190` warning on `verify-compose-isolation.mjs:259` `shell: true` with args; zero stray Docker containers).
  7. `python tools/validate_handoff.py` — **EXIT 0** (`22 task cards, acyclic graph, 92 gate records, 22 LV mappings`).
  8. `git diff --check` — **EXIT 0**.
  9. Link/anchor verification across `poc-results/S00-02/results-P*.json` and `report.md` headings — **20/20 OK**.

### Round 2 Finding Status
| Finding ID | Round 2 Status | Verification Notes |
|---|---|---|
| `IR-S02-01` | `RESOLVED` (code & independent verification pass; `agy` self-run blocked by headless permission) | `infra/scripts/compose-ctl.mjs` (`up` & `bootstrap-roles`) provisions roles + `drizzle` schema; `tools/verify-compose-isolation.mjs` verified `infra:up -> db:migrate` (2x idempotent) `-> infra:down` in `compose-isolation-summary.json`. |
| `IR-S02-02` | `RESOLVED` | `tests/integration/pg-testcontainers.spec.ts` asserts `drizzle` schema/table denial for `api_runtime`/`worker_runtime`, `runMigrations` non-migrator rejection, DB `createdAt`/`updatedAt` persistence with `ControlledClock`, and negative clock rejections; `package.json` `test:integration`/`test:security` build `@azync/database` first. |
| `IR-S02-03` | `RESOLVED` | `tests/package.json`, `tests/tsconfig.json`, and `package.json` `check:ts` added; `pnpm check` passes across all 4 TypeScript projects. |
| `IR-S02-04` | `RESOLVED` (closed in Round 2 final check at `2026-12-02T03:58+07:00`) | `report.md` headings/anchors (`#p102-testcontainers-and-migrations`, 20/20 `results-P*.json` links OK), per-criterion matrix, SHA-256 digests, and `logs/{check-and-unit,integration-and-security}-redacted.txt` verified. In `task-313`, `agy` added `logs/compose-lifecycle-and-isolation-redacted.txt` and `logs/infra-up-migrate-down-redacted.txt` (from `task-279` `compose-isolation-summary.json`, redacted and honestly attributed) and updated `agy-review.md` (`SELF_REVIEW`, `Gemini 4 Hydrogen (Medium)`, `IR-S02-01`..`05` `RESOLVED`, `B-08` headless limitation disclosed). |
| `IR-S02-05` | `RESOLVED` | `CURRENT_TASK.md:8` updated to `COMPLETE / PENDING` (decisions still `PENDING`), and `docs/poc/gate-register.json` UTF-8 diff restored cleanly. |

- **Round 2 Final Outcome (`2026-12-02T03:58+07:00`):** All Round 1 findings (`IR-S02-01`..`IR-S02-05`) are `RESOLVED`. Every code, migration, role-isolation, secret-guard, Compose lifecycle, worktree-isolation, Testcontainers, and evidence-validation check passed independently (`task-279` + final Phase 7 checks). Ready for Phase 8 local commit on `feat/s00-02-pg-harness` and Phase 9 owner acceptance (`S00-02` remains `REVIEW`, all 6 gate decisions remain `PENDING`).
