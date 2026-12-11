# S00-17 — Staging Proxy and Immutable Build Proof

- **Task:** `S00-17`
- **Branch:** `feat/s00-17-staging-proxy-immutable`
- **Base Commit:** `bee1c026feafe10c6bc7e772379d691d83d8f3a0`
- **Date:** `2026-12-11` (Asia/Saigon)
- **Scope:** `B-23` Option A (Caddy v2 `caddy:2-alpine` edge proxy with `tls internal`, local immutable `@sha256` builds + Trivy scan, SHA-pinned CI build/scan proof in `.github/workflows/security.yml`, single `migrator` job, and `v2 -> v1` compatible rollback & queue recovery; `0` live GHCR/VPS push, `paidProviderCalls: 0`, `decision: "PENDING"`).

## Local Verification Results

1. **Immutable Build, Provenance & Trivy Scan (`P09.7`):**
   - Command: `node infra/scripts/staging-build-scan.mjs --version v1 --out poc-results/S00-17/provenance.json` -> exit `0`
   - Built 4 local non-dev-secret images (`pushExecuted: false`):
     - `azync-staging-migrator:v1` (`sha256:f8fe4e52a6b4d36ada66af6a49f52685f4868cd956789041b481296b1faa4955`, `USER 10001:10001`, `NODE_ENV=production`) — Trivy `CRITICAL,HIGH`: `0` CVEs, `0` secrets.
     - `azync-staging-api:v1` (`sha256:9961841fe0a936e66718cd818329713a45d65a9d45de362a3f8c4b04d2ebf606`, `USER 10001:10001`, `NODE_ENV=production`) — Trivy `CRITICAL,HIGH`: `0` CVEs, `0` secrets.
     - `azync-staging-worker:v1` (`sha256:9b0bc0260b1ce172b60a893a892b96c020668f4bec6e485f967ab9852e356a45`, `USER 10001:10001`, `NODE_ENV=production`) — Trivy `CRITICAL,HIGH`: `0` CVEs, `0` secrets.
     - `azync-staging-proxy:v1` (`sha256:daa2672d4f20ff11d538c3b6d4cd5473c042b6bd2db0e25573ffb1015e89c516`, `caddy:2-alpine` v2.11.9) — Trivy `CRITICAL`: `0`, secrets: `0` (after `apk upgrade --no-cache` and removing `/data/caddy` PKI keys generated during `caddy validate`).
2. **Staging Proxy TLS, Network Isolation, Controlled Migration & Compatible Rollback (`P09.8`, `P09.10`, `P09.11`):**
   - Command: `node infra/scripts/staging-smoke-rollback.mjs` (log: [staging-smoke-rollback-redacted.txt](logs/staging-smoke-rollback-redacted.txt)) -> exit `0`
   - `migrator` completed Drizzle + `pg-boss` migrations (`EXITED 0`) before `api` and `worker` started.
   - Edge proxy HTTPS (`tls internal` on `127.0.0.1:22811`): `/` -> `200`, `/api/auth/ok` -> `200`, `/me` (unauth) -> `401`, `/ops/health` -> `403`, `/internal/debug` -> `403`, `/metrics` -> `403`, `/api/events` (SSE excluded) -> `404`, `>1MB` body -> `413`.
   - Rollback rehearsal: simulated expand-compatible `v2` column (`job_runs.staging_v2_note`), paused `worker`, enqueued `pg-boss` job `11111111-1111-4111-8111-111111111111`, rolled back `api` + `worker` to `v1` `@sha256` digests without DB restore, and verified `v1` `/` -> `200`, `recoveredJobState: "completed"`, `expandColumnPreserved: true`, and `0` leftover containers/volumes (`docker ps -a` clean).
3. **Workspace & Evidence Validators:**
   - `pnpm check:ts`, `pnpm lint`, `pnpm test:unit`, `pnpm test:security`, `node --test --test-concurrency=1 tools/smoke-built.mjs`, `pnpm exec vitest run tests/integration/s00-17-staging-proxy.spec.ts`, `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check`.

## Limitations & Pending Decisions

- `O-12` live GHCR publish and remote VPS deployment remain `PENDING` owner authorization (`pushExecuted: false`).
- Upstream `caddy:2-alpine` (`v2.11.9`) reports 1 unpatched upstream `HIGH` CVE in `usr/bin/caddy` (`golang.org/x/net` `CVE-2026-78661`, HTML parser); `CRITICAL: 0`, `secrets: 0`.
- `S00-14` SSE routes (`/events*`, `/api/events*`, `/sse*`) are explicitly excluded (`404`) while deferred.
