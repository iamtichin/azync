# S00-17 — Staging Proxy and Immutable Build Proof

- **Task:** `S00-17`
- **Branch:** `feat/s00-17-staging-proxy-immutable`
- **Base Commit (Round 1):** `56099f4f1810f7c297ac75fc6112bcafa9bda08e`
- **Date:** `2026-12-11` (Asia/Saigon)
- **Scope:** `B-23` Option A (Caddy v2 `caddy:2-alpine` non-root `10001:10001` edge proxy with `tls internal { on_demand }`, IP-spoofing header stripping, local immutable `@sha256` builds + Trivy `vuln,secret` `CRITICAL,HIGH` scan, SHA-pinned CI build/scan proof in `.github/workflows/security.yml`, single `migrator` job, and DB-backed `v2 -> v1` compatible rollback & queue recovery; `0` live GHCR/VPS push, `paidProviderCalls: 0`, `decision: "PENDING"`).

## Local Verification Results

1. **Immutable Build, Provenance & Trivy Scan (`P09.7`):**
   - Command: `node infra/scripts/staging-build-scan.mjs --version v1 --out poc-results/S00-17/provenance.json` -> exit `0`
   - Built 4 non-root (`USER 10001:10001`) local images (`pushExecuted: false`):
     - `azync-staging-migrator:v1` (`sha256:f44c3a623b4e64b03fe523a0cff778930c94e68b42e53fb759cda430c8358b66`, `NODE_ENV=production`) — Trivy `vuln,secret` `CRITICAL,HIGH`: `PASS`.
     - `azync-staging-api:v1` (`sha256:f8e09ab13cc4df490022aa3f0da763289d50ac1eeebbc4bc8a70794a17bce0f8`, `NODE_ENV=production`) — Trivy `vuln,secret` `CRITICAL,HIGH`: `PASS`.
     - `azync-staging-worker:v1` (`sha256:42023677bec33b6b38bdc880a5376c86ef84f5a2c346dd82d0210affddbdffaf`, `NODE_ENV=production`) — Trivy `vuln,secret` `CRITICAL,HIGH`: `PASS`.
     - `azync-staging-proxy:v1` (`sha256:2a0e4da976f02474abb5b886c2ff3d6e1423698799ede96e857777d50dcc29d9`, `caddy:2-alpine` v2.11.9) — Trivy `vuln,secret` `CRITICAL,HIGH` with scoped `infra/docker/.trivyignore` (`CVE-2026-78661`, `CVE-2026-116591` only): `PASS`.
2. **Staging Proxy TLS, Network Isolation, Controlled Migration & Compatible Rollback (`P09.8`, `P09.10`, `P09.11`):**
   - Command: `node infra/scripts/staging-smoke-rollback.mjs --out poc-results/S00-17/logs/staging-smoke-rollback-redacted.txt` (UTF-8, no BOM: [staging-smoke-rollback-redacted.txt](logs/staging-smoke-rollback-redacted.txt)) -> exit `0`
   - `migrator` provisioned roles via `@azync/database` `provisionDatabaseRoles` and completed Drizzle + `pg-boss` migrations (`EXITED 0`) before `api` and `worker` started.
   - Edge proxy HTTPS (`tls internal` on `127.0.0.1:22811`): `/` -> `200` (`x-content-type-options: nosniff`, `x-frame-options: DENY`), `/api/auth/ok` -> `200`, `/me` (unauth) -> `401`, DB-backed `POST /api/auth/sign-up/email` (`Origin: https://127.0.0.1:22811`) -> `200`, `/ops/health` -> `403`, `/OPS/health` -> `403`, `/%6fps/health` -> `403`, `/internal/debug` -> `403`, `/metrics` -> `403`, `/api/events` (SSE excluded) -> `404`, `>1MB` body -> `413`.
   - Rollback rehearsal: simulated expand-compatible `v2` column (`job_runs.staging_v2_note`), paused `worker`, enqueued `pg-boss` job `11111111-1111-4111-8111-111111111111`, rolled back `api` + `worker` to `v1` `@sha256` digests without DB restore, and verified `v1` `/` -> `200`, `GET /me` invalid bearer -> `401`, DB-backed `POST /api/auth/sign-in/email` (`v2`-created user -> `403` `EMAIL_NOT_VERIFIED` vs missing user -> `401`), `recoveredJobState: "completed"`, `expandColumnPreserved: true`, and `0` leftover containers/volumes (`docker ps -a` clean).
3. **Workspace & Evidence Validators:**
   - `pnpm lint`, `pnpm check:ts`, `pnpm test:unit`, `pnpm test:security`, `pnpm exec vitest run tests/integration/s00-17-staging-proxy.spec.ts`, `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check`.

## Limitations & Pending Decisions

- `O-12` live GHCR publish and remote VPS deployment remain `PENDING` owner authorization (`pushExecuted: false`).
- Upstream `caddy:2-alpine` (`v2.11.9`) reports 2 unpatched upstream `HIGH` CVEs in `usr/bin/caddy` (`golang.org/x/net` `CVE-2026-78661` HTML parser, `github.com/klauspost/compress` `CVE-2026-116591` zstd), scoped in `infra/docker/.trivyignore` for `proxy` only.
- `S00-14` SSE routes (`/events*`, `/api/events*`, `/sse*`) are explicitly excluded (`404`) while deferred.
