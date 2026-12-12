# Independent Review — `S00-17` (`Staging proxy and immutable build proof`)

- **Classification:** `INDEPENDENT_REVIEW` (Rounds 1–3 — cold-context `verifier-2` on `Gemini 4 Carbon (High)`, `ponytail-review` order: **correctness -> safety -> scale -> risky-code tests -> speed -> lean**)
- **Timestamp:** `2026-12-12T14:53+07:00` (Asia/Saigon)
- **Reviewer Session / Worktree:** Antigravity `/swarm` `verifier-2` (`88518eec-5aa0-4129-8d72-d62cdd5047f1`, `swarm-verifier-2-c5d0d2ca`)
- **Feature Branch / Commits Reviewed:**
  - Base commit: `bee1c026feafe10c6bc7e772379d691d83d8f3a0` (`chore/s00-16-17-intake`)
  - Round 1 commit (`#109`): `56099f4f1810f7c297ac75fc6112bcafa9bda08e` -> `CHANGES_REQUESTED` (`#112`: `IR-S17-01`..`IR-S17-05`)
  - Round 2 commit (`#123`): `e76af34b7aa2579326c75d7f50a89f56587f7e9d` -> `CHANGES_REQUESTED` (`#130`: `IR-S17-01`..`IR-S17-05` resolved; `IR-S17-06` newly published `CVE-2026-116591` + builder cache)
  - Round 3 final commit (`#133`): `1e2d504a4ea04a735ec3ce5b438ad3ca8aa036f2` -> **`APPROVED FOR EVIDENCE PACKAGING & PHASE 8 LOCAL CHECKPOINT`**
- **Board References:** `#72` (`s00-17-worker` brief), `#73` (`verifier-2` brief), `#109` (Round 1 `[done]`), `#112` (Round 1 `CHANGES_REQUESTED`), `#123` (Round 2 `[done]`), `#124` (post-restart resume), `#130` (Round 2 `CHANGES_REQUESTED` `IR-S17-06`), `#133` (Round 3 `[done]`)
- **Reviewed Paths & Connected Callers:**
  - Changed / added `S00-17` files (`27` files vs `bee1c02`): `.github/workflows/security.yml`, `infra/docker/{.trivyignore,backend.Dockerfile,backend.Dockerfile.dockerignore,proxy.Dockerfile,proxy.Dockerfile.dockerignore,compose.staging.yml}`, `infra/proxy/Caddyfile`, `infra/scripts/{staging-api-entrypoint.mjs,staging-build-scan.mjs,staging-migrator-entrypoint.mjs,staging-smoke-rollback.mjs,staging-worker-entrypoint.mjs}`, `tests/{unit/s00-17-staging-config.spec.ts,security/s00-17-proxy-hardening.spec.ts,integration/s00-17-staging-proxy.spec.ts}`, `poc-results/S00-17/{agy-review.md,report.md,pr-summary.md,provenance.json,environment.json,metrics.json,results-P09.7.json,results-P09.8.json,results-P09.10.json,results-P09.11.json,logs/staging-smoke-rollback-redacted.txt}`.
  - Connected callers & contracts audited beyond diff: `apps/api/{package.json,src/main.ts,src/auth/mount.ts,src/auth/better-auth.ts,src/auth/guard.ts}`, `apps/worker/{package.json,src/main.ts}`, `packages/database/src/{env.ts,client.ts,roles.ts,migrate.ts,rls.ts}`, `packages/jobs/{package.json,src/pgboss.ts}`, `infra/docker/{compose.sandbox.yml,browser-sandbox.Dockerfile}`, `infra/scripts/worktree-env.mjs`, `.github/workflows/{ci.yml,integration.yml,mobile.yml}`, `.gitleaks.toml`, `eslint.config.mjs`, `scripts/check-affected.mjs`, `tools/{validate_evidence.mjs,validate_handoff.py}`.
- **Overall Verdict:** **`APPROVED FOR EVIDENCE PACKAGING & PHASE 8 LOCAL CHECKPOINT (Round 3)`** — All 6 findings (`IR-S17-01`..`IR-S17-06`) are **`RESOLVED`** (`0` unresolved blocking issues), strict parallel file ownership and `B-23` Option A constraints (`caddy:2-alpine` non-root `10001:10001` TLS edge, local `@sha256` immutable builds + Trivy `vuln,secret` `CRITICAL,HIGH`, SHA-pinned CI build/scan proof without `deploy-*`/`release.*` or `pull_request_target`, single `migrator` job, DB-backed `v2 -> v1` compatible rollback without stale DB restore, `0` live GHCR/VPS push, `paidProviderCalls: 0`, `decision: "PENDING"`) are honored, and the full post-edit verification suite (`task-333`) exited `0` with `0` leftover Docker containers or volumes.

---

## Findings & Resolution Ledger (`ponytail-review` order)

### `IR-S17-01` — `HIGH` — Correctness (`P09.10` / `P09.11`: `AUTH_BASE_URL` Origin Mismatch & Zero DB-Backed `api -> postgres` Query in Smoke / Rollback)
- **Round 1 reproduction & impact:** In `56099f4`, `staging-smoke-rollback.mjs` set `AUTH_BASE_URL=https://localhost:<port>` while testing `https://127.0.0.1:<port>` (causing Better Auth `trustedOrigins` in `better-auth.ts:87` to reject valid `<1MB` `POST /api/auth/*` requests from `Origin: https://127.0.0.1:<port>` with `403`). Moreover, `/`, `/api/auth/ok`, and headerless `/me` never queried PostgreSQL (`pg.Pool` connects lazily), so `api_runtime -> postgres:18.7` was unverified both before and after `v2 -> v1` rollback.
- **Smallest requested fix:** Align `AUTH_BASE_URL` to `https://127.0.0.1:${httpsPort}` (`compose.staging.yml` default `https://127.0.0.1:18443`), send a DB-backed `POST /api/auth/sign-up/email -> 200` (`Origin: baseUrl`) before rollback, and verify DB-backed `auth_sessions` / `auth_users` queries after `v2 -> v1` rollback.
- **Round 2–3 verification (`e76af34`, `1e2d504`):** **`RESOLVED`** — Verified in [compose.staging.yml](../../infra/docker/compose.staging.yml#L70) and [staging-smoke-rollback.mjs](../../infra/scripts/staging-smoke-rollback.mjs#L96-L338) (`signUpV2Status: 200`, `v1ProbeBearerStatus: 401`, `v1SignInExistingUnverifiedStatus: 403` on the `v2`-persisted user vs `v1SignInMissingStatus: 401`).

### `IR-S17-02` — `HIGH` — Safety (`P09.7` / `P09.8`: Root `proxy` Container, Spoofable Client-IP Rate-Limit Headers, & Trivy `vuln,secret` / `CRITICAL,HIGH` Enforcement)
- **Round 1 reproduction & impact:**
  1. `azync-staging-proxy` ran as `root` (`user: ""` in `provenance.json`) with `cap_add: [NET_BIND_SERVICE]` (`compose.staging.yml`), contradicting `results-P09.7.json`.
  2. `Caddyfile` did not strip spoofable client-IP headers (`X-Client-IP`, `CF-Connecting-IP`, `True-Client-IP`, `Fastly-Client-Ip`, `Forwarded`) checked by Better Auth's rate limiter.
  3. `staging-build-scan.mjs` omitted `--scanners vuln,secret`, and `--severity CRITICAL` on `proxy` suppressed all `HIGH`-severity secrets and Alpine OS CVEs.
- **Smallest requested fix:** Add `auto_https disable_redirects` + `skip_install_trust` + case-insensitive `path_regexp` private/SSE blocks + client-IP header stripping in `Caddyfile`; run `proxy` as `10001:10001` (`azync`) with `cap_drop: [ALL]` and `0` `cap_add`; assert `Config.User === "10001:10001"` on all 4 images in `staging-build-scan.mjs` and `.github/workflows/security.yml`; enforce `--scanners vuln,secret --severity CRITICAL,HIGH` on all 4 images with a scoped `infra/docker/.trivyignore` for upstream Caddy binary advisories only.
- **Round 2–3 verification (`e76af34`, `1e2d504`):** **`RESOLVED`** — Verified in [proxy.Dockerfile](../../infra/docker/proxy.Dockerfile#L6-L18), [Caddyfile](../../infra/proxy/Caddyfile#L2-L47), [compose.staging.yml](../../infra/docker/compose.staging.yml#L118-L125), [staging-build-scan.mjs](../../infra/scripts/staging-build-scan.mjs#L61-L162), and [security.yml](../../.github/workflows/security.yml#L121-L168).

### `IR-S17-03` — `HIGH` — Safety & Lean (`staging-migrator-entrypoint.mjs` Unvalidated `BOOTSTRAP_DATABASE_URL`, Secret Redaction, & 65-Line Duplicated Role DDL)
- **Round 1 reproduction & impact:** `staging-migrator-entrypoint.mjs` duplicated 65 lines of `@azync/database` `provisionDatabaseRoles` (omitting `pgboss` schema grants), did not validate superuser `BOOTSTRAP_DATABASE_URL` against placeholders / `syn_` / `sslmode=disable` in `production`, and called `sanitizeErrorMessage(err)` without passing runtime password secrets.
- **Smallest requested fix:** Delete `provisionStagingRoles`, reuse `createPoolFromUrl` + `provisionDatabaseRoles` from `@azync/database`, add `assertBootstrapDbUrl`, and pass `[BOOTSTRAP_DATABASE_URL, API_RUNTIME_PASSWORD, WORKER_RUNTIME_PASSWORD]` to `sanitizeErrorMessage`.
- **Round 2–3 verification (`e76af34`, `1e2d504`):** **`RESOLVED`** — Verified in [staging-migrator-entrypoint.mjs](../../infra/scripts/staging-migrator-entrypoint.mjs#L3-L126) and [s00-17-proxy-hardening.spec.ts](../../tests/security/s00-17-proxy-hardening.spec.ts#L39-L64).

### `IR-S17-04` — `MEDIUM` — Scale & Graceful Shutdown (`createTcpBridge` Keep-Alive Close Deadlock & Compose Resource Caps)
- **Round 1 reproduction & impact:** `createTcpBridge` (`staging-api-entrypoint.mjs`) lacked `'close'`/`'timeout'` socket cleanup and active-socket tracking, hanging `3131ms` on Undici keep-alive sockets in `s00-17-staging-proxy.spec.ts` and blocking `child.kill('SIGTERM')` behind `await bridge.close()` on Caddy keep-alive connections; `compose.staging.yml` also lacked `mem_limit`/`pids_limit`.
- **Smallest requested fix:** Track active sockets, clean up on `'error'`/`'close'`/`'timeout'`, signal `child.kill('SIGTERM')` immediately while destroying idle bridge sockets on close (`<200ms`), and set `pids_limit`/`mem_limit` in `compose.staging.yml`.
- **Round 2–3 verification (`e76af34`, `1e2d504`):** **`RESOLVED`** — Verified in [staging-api-entrypoint.mjs](../../infra/scripts/staging-api-entrypoint.mjs#L14-L119) (`s00-17-staging-proxy.spec.ts` `2/2` completed in `105ms`, `<200ms` close assertion green) and [compose.staging.yml](../../infra/docker/compose.staging.yml#L7-L124).

### `IR-S17-05` — `MEDIUM` — Evidence Integrity & Risky-Code Tests (UTF-16LE Binary Smoke Log & Regression Assertions)
- **Round 1 reproduction & impact:** `poc-results/S00-17/logs/staging-smoke-rollback-redacted.txt` was committed as UTF-16LE (`0xFF 0xFE`, `Bin 0 -> 2116 bytes`), and `provenance.json` held pre-fix digests; private-route case/encoding checks (`/OPS/health`, `/%6fps/health`) and response security header assertions were absent.
- **Smallest requested fix:** Write clean UTF-8 (no BOM) via `--out` in `staging-smoke-rollback.mjs`, re-run post-edit checks, and assert case/encoded private-route blocks (`403`) + `nosniff`/`DENY` headers + `<200ms` bridge close.
- **Round 2–3 verification (`e76af34`, `1e2d504`):** **`RESOLVED`** — Verified `0` null bytes (`37 +++` UTF-8 text diff) in [staging-smoke-rollback-redacted.txt](logs/staging-smoke-rollback-redacted.txt) and `19/19` live HTTPS/DB/rollback assertions in [staging-smoke-rollback.mjs](../../infra/scripts/staging-smoke-rollback.mjs#L173-L338).

### `IR-S17-06` — `HIGH` — CI / `P09.7` Trivy Update (`CVE-2026-116591` in Upstream `caddy:2-alpine` `gobinary`) & Builder Stage Cache Reuse
- **Round 2 reproduction & impact (`task-302`, `2026-12-12T07:19:22Z`):** Overnight Trivy DB updates published `CVE-2026-116591` (`HIGH`, `github.com/klauspost/compress` `v1.20.1 -> 1.20.2`, zstd DoS — unused by `Caddyfile`) inside upstream `caddy:2-alpine` (`v2.11.9`)'s prebuilt `/usr/bin/caddy`, causing `staging-build-scan.mjs` (and CI `security.yml`) to exit `1` on `proxy`. Additionally, unused `ARG AZYNC_IMAGE_VERSION` / `ARG GIT_SHA` in `backend.Dockerfile`'s `builder` stage invalidated `pnpm install` + `pnpm build:ts` cache when building `:v2`.
- **Smallest requested fix:** Scope `CVE-2026-116591` alongside `CVE-2026-78661` in `infra/docker/.trivyignore` (`proxy` only, keeping `CRITICAL,HIGH` `vuln,secret` active across all OS packages, secrets, and other advisories), document both CVEs in `poc-results/S00-17/*`, and remove unused `ARG` declarations from `backend.Dockerfile` `builder`.
- **Round 3 verification (`1e2d504`, `task-333`):** **`RESOLVED`** — Verified in [.trivyignore](../../infra/docker/.trivyignore#L1-L6), [backend.Dockerfile](../../infra/docker/backend.Dockerfile#L1-L26) (`builder` 100% `CACHED` across `:v1` and `:v2`), and `staging-build-scan.mjs` (`PASS (CRITICAL,HIGH; scoped .trivyignore: CVE-2026-78661, CVE-2026-116591)`).

---

## Independent Verification Commands Executed on Final Commit `1e2d504` (`task-333`)

| Command (in `swarm-verifier-2-c5d0d2ca`, detached at `1e2d504a4ea04a735ec3ce5b438ad3ca8aa036f2`) | Exit Code | Observed Result |
|---|---|---|
| `node infra/scripts/staging-build-scan.mjs --version v1 --out <scratch>/s00-17-provenance-r3.json` | `0` | Built all `4/4` non-root `10001:10001` images (`migrator` `sha256:0324a016...`, `api` `sha256:49482e68...`, `worker` `sha256:f806680b...`, `proxy` `sha256:3842c690...`, `pushExecuted: false`); Trivy `vuln,secret` `CRITICAL,HIGH` **`PASS`** on all `4/4` (`0` CVEs/`0` secrets on backend; `0` OS CVEs/`0` secrets on `proxy` with scoped `.trivyignore`) |
| `node infra/scripts/staging-smoke-rollback.mjs --out <scratch>/s00-17-smoke-rollback-r3.json` | `0` | Isolated project `azync_stg_dc07b2fa` (`https://127.0.0.1:20533`): `migrator` `EXITED 0`; `/` -> `200` (`nosniff`, `DENY`), `/api/auth/ok` -> `200`, `/me` -> `401`, DB-backed `POST /api/auth/sign-up/email` -> `200`, `/ops/health` & `/OPS/health` & `/%6fps/health` -> `403`, `/internal/debug` -> `403`, `/metrics` -> `403`, `/api/events` -> `404`, `>1MB` -> `413`; `v2 -> v1` digest rollback without DB restore: `v1` `/` -> `200`, invalid Bearer `/me` -> `401`, `v2` unverified user sign-in -> `403` vs missing user -> `401`, `pg-boss` job `completed`, `staging_v2_note` preserved, stack torn down cleanly |
| `pnpm check:ts` | `0` | 9 workspace package builds + 11/11 `tsc --noEmit` + `tests/tsconfig.json` clean |
| `pnpm lint` | `0` | `eslint .` (`0` errors, `0` warnings across TS and `infra/scripts/*.mjs`) |
| `pnpm -r --workspace-concurrency=1 test:unit` | `0` | `11/11` workspace projects passed |
| `pnpm exec vitest run tests/unit --fileParallelism=false` | `0` | **`13/13` files, `49/49` tests passed** in `42.79s` (`s00-17-staging-config.spec.ts` `4/4`) |
| `pnpm exec vitest run tests/security` | `0` | **`12/12` files, `49/49` tests passed** in `15.10s` (`s00-17-proxy-hardening.spec.ts` `3/3`) |
| `pnpm exec vitest run tests/integration/s00-17-staging-proxy.spec.ts` | `0` | **`1/1` file, `2/2` tests passed** in `105ms` (`<200ms` keep-alive bridge close + `127.0.0.1` `AUTH_BASE_URL` env isolation) |
| `pnpm poc:validate` | `0` | `PASS: validated 16 PoC bundle(s) (82 results files) with 0 schema/link/secret errors.` |
| `python tools/validate_handoff.py` | `0` | `PASS: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows.` |
| `git diff --check bee1c02 1e2d504a4ea04a735ec3ce5b438ad3ca8aa036f2` | `0` | Clean whitespace & UTF-8 text across all `27` changed files (`0` null bytes in `logs/staging-smoke-rollback-redacted.txt`) |
| `docker ps -a` | `0` | `0` leftover test containers (`buildx_buildkit_default` only) |

---

## Lean, Bounded `shortcut:` Notes & Downstream Limits
- **Lean & Boundary Check (`B-23` Option A):** `0` new external npm dependencies (`package.json` and `pnpm-lock.yaml` untouched), `paidProviderCalls = 0`, `pushExecuted = false` (`0` live GHCR/VPS calls), all `poc-results/S00-17/results-*.json` keep `decision: "PENDING"`, `.github/workflows/security.yml` uses only existing 40-hex SHA-pinned actions (`0` `deploy-*`/`release.*`, `0` `pull_request_target`), and forbidden parallel paths (`packages/observability/`, `apps/api/src/`, `apps/worker/src/`, `docs/poc/gate-register.json`, `docs/sprints/sprint-00/`, `docs/execution/`) remain untouched.
- **Bounded `shortcut:` trade-offs verified:**
  1. `shortcut: TCP bridge in staging-api-entrypoint.mjs; remove once apps/api/src/main.ts supports HOST env var` — bridges container `0.0.0.0:3000 -> 127.0.0.1:3001` cleanly without touching `apps/api/src/` during parallel `S00-16` work.
  2. `shortcut: relative drizzle-orm symlink in backend.Dockerfile; remove once drizzle-orm is declared in apps/api/package.json` — resolves `pnpm --legacy deploy` transitive peer path without editing shared `apps/api/package.json` / `pnpm-lock.yaml`.
  3. Non-blocking note: local `docker build` invocations without `SOURCE_DATE_EPOCH` produce distinct BuildKit manifest timestamps across separate rebuilds while each run pins and verifies exact `@sha256:...` digests.
- **Not checked / Explicitly Downstream:**
  1. `O-12` live GHCR container registry publish, public ACME DNS/TLS certificate issuance, VPS firewall provisioning, and remote staging/prod deployment remain `PENDING` owner authorization.
  2. `S00-19` encrypted off-host `pgBackRest`/`pg_dump` backup & PITR restore drill (`P09.9`, `P09.11` restore slice) remains a separate downstream task.
  3. Optional `S00-14` SSE routes (`/events*`, `/api/events*`, `/sse*`) are intentionally blocked (`404`) at Caddy edge while `S00-14` is deferred.

## Exact Next Action
Merge/cherry-pick `poc-results/S00-17/agent-review.md` (`review/s00-17`) onto `feat/s00-17-staging-proxy-immutable` (alongside `review/s00-16` onto `feat/s00-16-observability-acceptance`), trigger `@docs-sync-2` to synchronize `gate-register.json`, `docs/sprints/sprint-00/*`, and `docs/execution/*` (`Status: REVIEW`, `decision: "PENDING"`), and present both PR-ready branches to the human owner for Phase 9 acceptance.
