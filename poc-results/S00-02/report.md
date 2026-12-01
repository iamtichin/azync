# S00-02 PoC Report — PostgreSQL and Isolated Test Harness

- **Task:** `S00-02` (`PostgreSQL and isolated test harness`)
- **Branch:** `feat/s00-02-pg-harness` (branched from `72785cebd4ed6a882c9310813e81b10b34cb797b`)
- **Date:** `2026-12-02` (Asia/Saigon)
- **Model:** Gemini 4 Hydrogen (Medium)
- **Target Gates:** `P09.3`, `P09.5`, `P10.2`, `P10.6`, `P08.3`, `P08.6` (all `COMPLETE` / `ACCEPTED` on `2026-12-02T04:00+07:00`; see [owner acceptance](owner-acceptance.md))
- **Paid Provider Calls:** `0`

## Summary of Implemented Scope
1. **Compose Lifecycle & Persistence (`P09.3`):** Added `infra/docker/compose.{base,dev,test}.yml` pinned to `postgres:18.7` (`postgres@sha256:64c8b0d31e4ab6ea665e8426ea406a94bf52de3c05b3a4a8bf713704eefa9328`), `PGDATA=/var/lib/postgresql/18/docker`, `SIGTERM` graceful stop (`stop_grace_period: 30s`), loopback binding (`127.0.0.1`), and `infra/scripts/compose-ctl.mjs`.
2. **Worktree Isolation (`P09.5`):** Added `infra/scripts/worktree-env.mjs` to deterministically derive per-worktree `COMPOSE_PROJECT_NAME`, `AZYNC_PG_PORT`, `AZYNC_PG_DB`, `AZYNC_PG_VOLUME`, and `AZYNC_NETWORK_NAME` from the normalized worktree path and mode (`dev`/`test`).
3. **Database Package, Drizzle Kit & Testcontainers (`P10.2`):** Added `packages/database/` (`@azync/database`) to `pnpm-workspace.yaml` with `pg@8.23.1`, `drizzle-orm@0.45.4`, `drizzle-kit@0.31.11`, `@types/pg@8.23.1`, `zod@4.6.7`, and Testcontainers (`testcontainers@12.2.2`, `@testcontainers/postgresql@12.2.2`). Generated initial SQL migration `packages/database/drizzle/0000_parched_the_call.sql` and created `tests/support/pg-testcontainer.ts`.
4. **Versioned Synthetic Fixtures, Seed & Controlled Clock (`P10.6`):** Added `tests/fixtures/synthetic-accounts.v1.json` (`version: 1.0.0`, `seed: 20261202`, `acct_alpha` & `acct_beta`), `tests/fixtures/index.ts` (Zod + SHA-256 verification), `tests/support/clock.ts` (`ControlledClock`), and `tests/support/seed.ts` (`seedSyntheticAccounts`).
5. **Database Role Isolation (`P08.3`):** `packages/database/src/roles.ts` provisions `migrator` (schema owner), `api_runtime`, and `worker_runtime` with `NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS`. Runtime roles have DML-only privileges on `public` tables and are denied DDL and privilege escalation.
6. **Secrets Scope & Env Guards (`P08.6`):** Added `.env.example` (placeholders only) and `packages/database/src/env.ts` (`parseRuntimeDbEnv`, `parseMigratorDbEnv`, `redactDatabaseUrl`, `sanitizeErrorMessage`).

## First Failures & Resolutions (Preserved)
1. **pnpm 11 build script policy:** Initial `pnpm install` failed with `ERR_PNPM_IGNORED_BUILDS` for `esbuild`, `cpu-features`, `protobufjs`, `ssh2`. Resolved via explicit `allowBuilds` in `pnpm-workspace.yaml` (`esbuild: true`, optional native deps `false`).
2. **`tools/clean-dist.mjs` allowlist:** Initial `pnpm build:ts` failed on `packages/database` (`Refusing to clean outside a known app`). Resolved by adding `'packages/database'` to the allowlist in `tools/clean-dist.mjs`.
3. **PostgreSQL 18.7 reserved role prefix:** Initial Testcontainers run failed with `initdb: error: superuser name "pg_bootstrap" is disallowed; role names cannot begin with "pg_"`. Resolved by renaming the bootstrap role to `azync_bootstrap`.
4. **Drizzle `drizzle` schema permission:** Second Testcontainers run failed with `permission denied for database azync_tc_test` on `CREATE SCHEMA IF NOT EXISTS "drizzle"`. Resolved by granting `CREATE ON DATABASE` to `migrator` and pre-creating `SCHEMA drizzle AUTHORIZATION migrator` in `provisionDatabaseRoles`, and querying `drizzle.__drizzle_migrations` via `migrator` in tests.
5. **`packages/database` unit test runner:** Initial `pnpm test:unit` exited `1` on `packages/database` (`No test files found`). Resolved by adding `packages/database/src/env.spec.ts`.

## Commands and Results
### P09.3 Compose Lifecycle
- `node tools/verify-compose-isolation.mjs`: **PASS** (`compose-isolation-summary.json`)
  - Graceful shutdown: `ffcc1259085c`, `State.ExitCode=0`, `State.Status=exited`.
  - Restart persistence: `1` persisted account (`acct_alpha`) after `stop` -> `up`.
  - Safe teardown: `down -v --remove-orphans` scoped to `azync_dev_e2d896c8`.

### P09.5 Worktree Isolation
- `node tools/verify-compose-isolation.mjs`: **PASS** (`compose-isolation-summary.json`)
  - Two detached temporary git worktrees (`wt-alpha` on port `15560` / `azync_test_4ec938d0`, `wt-beta` on port `18081` / `azync_test_9e8c1d39`) ran Compose `up`, Drizzle migrations, and writes concurrently with zero cross-state leakage, and tearing down `wt-alpha` left `wt-beta` intact.

### P10.2 Testcontainers and Migrations
- `pnpm test:integration` (`pnpm --filter @azync/database build && vitest run tests/integration`): **PASS** (`integration-test-summary.xml`, `logs/integration-and-security-redacted.txt`).
  - Verified `postgres:18.7`, idempotent `runMigrations(migratorUrl)` on `0000_parched_the_call.sql`, negative `runMigrations(apiRuntime|workerRuntime)` rejection, and `tx.rollback()` persisting zero rows under `api_runtime`.

### P10.6 Versioned Synthetic Fixtures, Seed, and Controlled Clock
- `pnpm test:integration`: **PASS** (`integration-test-summary.xml`).
  - Verified `tests/fixtures/synthetic-accounts.v1.json` (`version: 1.0.0`, `seed: 20261202`, `acct_alpha` & `acct_beta`), idempotent `seedSyntheticAccounts`, persisted DB `createdAt`/`updatedAt` timestamps, deterministic `ControlledClock.advanceByMs(60_000)` + re-seed `updatedAt` update, and negative clock input rejection (`advanceByMs(-1)`, `NaN`, invalid ISO).

### P08.3 Database Role Isolation
- `pnpm test:integration` & `pnpm infra:up` -> `db:migrate` -> `infra:down`: **PASS** (`integration-test-summary.xml`, `logs/infra-up-migrate-down-redacted.txt`).
  - Verified `migrator` owns `public.accounts` and `public.synthetic_items`; `api_runtime` and `worker_runtime` are `NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS`, can perform DML, are denied `USAGE` on schema `drizzle` and `SELECT`/`INSERT`/`DELETE` on `drizzle.__drizzle_migrations`, and are denied all 5 DDL/privilege-escalation statements.

### P08.6 Secrets and Env Guards
- `pnpm test:security` (`pnpm --filter @azync/database build && vitest run tests/security`): **PASS** (`5/5` tests, `security-test-summary.xml`, `logs/integration-and-security-redacted.txt`).

### Workspace Checks
- `pnpm check`: **PASS** (`apps/api`, `apps/worker`, `packages/database`, and `tests/tsconfig.json` `tsc --noEmit`; Flutter `3.47.7` version check & `flutter analyze` `No issues found!`, `logs/check-and-unit-redacted.txt`)
- `pnpm test:unit`: **PASS** (`apps/api` `3/3`, `apps/worker` `2/2`, `packages/database` `2/2`, `logs/check-and-unit-redacted.txt`)
- `pnpm test:smoke`: **PASS** (`4/4` compiled ESM TAP tests, `logs/check-and-unit-redacted.txt`)

## Per-Criterion Verification Matrix
| Criterion ID | Expected | Actual | Result | Evidence path |
|---|---|---|---|---|
| `P09.3.compose_graceful_shutdown` | Compose `postgres:18.7` stops gracefully on `SIGTERM` with exit code `0`. | `docker compose stop -t 30` exited `0` with `State.Status=exited`. | `PASS` | `compose-isolation-summary.json`, `logs/compose-lifecycle-and-isolation-redacted.txt` |
| `P09.3.restart_persistence` | Data written before stop persists in the scoped volume across container restart. | `api_runtime` queried `1` persisted synthetic account (`acct_alpha`) after `stop` -> `up`. | `PASS` | `compose-isolation-summary.json`, `logs/compose-lifecycle-and-isolation-redacted.txt` |
| `P09.3.safe_teardown` | Compose `down -v` removes only the active worktree project resources. | `docker compose -p <project> down -v --remove-orphans` exited `0` and left peer projects untouched. | `PASS` | `compose-isolation-summary.json`, `logs/compose-lifecycle-and-isolation-redacted.txt` |
| `P09.5.deterministic_isolation` | Two worktrees derive distinct Compose project names, ports, DB names, volumes, and networks. | `wt-alpha` and `wt-beta` derived non-colliding identifiers and ports. | `PASS` | `compose-isolation-summary.json`, `logs/compose-lifecycle-and-isolation-redacted.txt` |
| `P09.5.concurrent_migration_and_zero_leakage` | Concurrent `up`, Drizzle migration, and synthetic writes show zero cross-state leakage and isolated teardown. | `wt-alpha` observed only `item_wt_alpha_only`; `wt-beta` observed only `item_wt_beta_only`; tearing down `wt-alpha` left `wt-beta` intact. | `PASS` | `compose-isolation-summary.json`, `logs/compose-lifecycle-and-isolation-redacted.txt` |
| `P10.2.testcontainers_migration_smoke` | Testcontainers `postgres:18.7` runs Drizzle Kit SQL migrations idempotently as `migrator`. | Applied `0000_parched_the_call.sql` via `migrator`, verified idempotent re-run, and verified `runMigrations` rejects `api_runtime`/`worker_runtime`. | `PASS` | `integration-test-summary.xml`, `logs/integration-and-security-redacted.txt` |
| `P10.2.transaction_rollback_non_owner` | Rolled-back transaction under non-owner `api_runtime` role persists zero rows. | Inserted `acct_rollback_only` inside `db.transaction`, called `tx.rollback()`, and verified `0` rows persisted. | `PASS` | `integration-test-summary.xml`, `logs/integration-and-security-redacted.txt` |
| `P10.6.versioned_fixture_and_hash` | Versioned two-account synthetic fixture (`acct_alpha`, `acct_beta`) validates schema, seed, and SHA-256. | Loaded `tests/fixtures/synthetic-accounts.v1.json` (`version: 1.0.0`, `seed: 20261202`, 2 accounts, 4 items) with verified SHA-256. | `PASS` | `integration-test-summary.xml`, `metrics.json` |
| `P10.6.idempotent_seed_and_clock` | Seed is idempotent across repeated runs, persists `ControlledClock` timestamps, and rejects negative clock inputs. | Repeated `seedSyntheticAccounts` produced 2 accounts / 4 items; DB `createdAt`/`updatedAt` matched clock; `advanceByMs(-1)`/`NaN`/invalid ISO threw. | `PASS` | `integration-test-summary.xml`, `logs/integration-and-security-redacted.txt` |
| `P08.3.non_superuser_roles_and_ownership` | `migrator` owns app tables; `api_runtime` and `worker_runtime` are `NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS`. | `pg_roles` confirmed all flags `false`; `pg_tables` confirmed `accounts` and `synthetic_items` owned by `migrator`; `infra:up` -> `db:migrate` verified end-to-end. | `PASS` | `integration-test-summary.xml`, `logs/infra-up-migrate-down-redacted.txt` |
| `P08.3.dml_allowed_ddl_and_escalation_denied` | Runtime roles allow DML on app tables but are denied `drizzle` schema/table access, DDL, and privilege escalation. | `worker_runtime` DML passed; `api_runtime`/`worker_runtime` denied `drizzle` `USAGE`/`SELECT`/`INSERT`/`DELETE` and all 5 DDL/escalation statements. | `PASS` | `integration-test-summary.xml`, `logs/integration-and-security-redacted.txt` |
| `P08.6.fail_closed_env_guards` | Runtime env guard rejects missing, placeholder, prod-like (in dev/test), and superuser/migrator URLs. | `5/5` security tests and `2/2` database unit tests passed, verifying fail-closed rejection and role matching. | `PASS` | `security-test-summary.xml`, `logs/integration-and-security-redacted.txt` |
| `P08.6.secret_canary_zero_leak` | Synthetic canary secret never appears in redacted URLs, sanitized errors, or `.env.example`. | `redactDatabaseUrl`, `sanitizeErrorMessage`, and `.env.example` checks passed with zero canary leaks. | `PASS` | `security-test-summary.xml`, `logs/integration-and-security-redacted.txt` |

## Artifact & Fixture SHA-256 Digests
- `tests/fixtures/synthetic-accounts.v1.json`: `771E37A802EAE8461506DCF8CF8BBF4D9DE97114438AC7EBCE672FECA5FFE3E0`
- `packages/database/drizzle/0000_parched_the_call.sql`: `1EE87193ED474B251D6D3868E1044F526FE03B5BAB82DC721222BABFA84545CF`
- `packages/database/src/schema.ts`: `C07A1B60C7A591EEB7E6B44E1665C0A0689A1771BFAD5FDD3D11D6D793C98AD8`
- `pnpm-lock.yaml`: `455D7157197E74BC032B5A46A9A14C9BDF81DEC058BF965AB832571EC3CF7A6A`

## O-02 Follow-Up Acceptance (Dev / Synthetic Scope)
`O-02` already covered `postgres:18.7`, `pg@8.23.1`, and `drizzle-orm@0.45.4`. With owner acceptance of `S00-02` on `2026-12-02T04:00+07:00`, the following exact-pinned packages verified in `S00-02` are accepted under `O-02` (dev/synthetic scope):
- `drizzle-kit@0.31.11`
- `@types/pg@8.23.1`
- `zod@4.6.7`
- `testcontainers@12.2.2`
- `@testcontainers/postgresql@12.2.2`

## Limitations & Owner Acceptance
- Executed on Windows 11 x64 with Docker Desktop `29.9.3` / Compose `v5.7.0`. GitHub Linux CI execution remains `S00-03` (`P09.6`, `P10.11`, `P08.14`).
- Selective RLS (`P08.4`) belongs to `S00-15`.
- **Human acceptance / date:** `ACCEPTED` (`S00-02` `DONE`; `P09.3`, `P09.5`, `P10.2`, `P10.6`, `P08.3`, `P08.6` `ACCEPTED`), `2026-12-02T04:00+07:00` (Asia/Saigon), [owner decision](owner-acceptance.md). `S00-03` is unblocked (`NOT_STARTED`).
