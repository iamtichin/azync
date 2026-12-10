# Delegation Brief — `S00-17` (`Staging proxy and immutable build proof`)

> **STATUS: ACTIVE (`B-23` CLOSED `2026-12-10T20:41+07:00`, Option A)** — Execute `S00-17` on branch `feat/s00-17-staging-proxy-immutable` in `s00-17-worker`'s isolated `share` workspace (Caddy v2 + local immutable digest & CI scan, `0` live GHCR/VPS push).

## Parallel Boundary (STRICT — Zero Overlap with `S00-16`)
- **Owned paths:** `infra/docker/` (staging `api`/`worker`/`migrator` Dockerfiles + `compose.staging.yml`), `infra/proxy/` (Caddy v2 TLS/edge limits/route filter or Nginx fallback), `infra/scripts/` (controlled migration, digest pinning, Trivy/provenance, rollback script), `.github/workflows/` (only SHA-pinned build/scan proof inside allowed workflows, no `deploy-*`/`release.*`), `tests/integration/s00-17-*.spec.ts`, `poc-results/S00-17/`.
- **Forbidden paths (owned by `S00-16` or merged at closure):** `packages/observability/`, `apps/api/src/`, `apps/worker/src/`, `pnpm-lock.yaml`, `poc-results/S00-16/`.

## Planned Scope (`P09.7`, `P09.8`, `P09.10`, `P09.11`)
1. **Immutable Image Build, Digest Pinning & Scan (`P09.7`):**
   - Multi-stage reproducible production images for `api`, `worker`, and `migrator` running non-root (`NODE_ENV=production`), `0` source dev-secrets baked in, verified by immutable OCI digest (`@sha256:...`), provenance metadata, and local/CI Trivy vulnerability + misconfig scan (`0` remote VPS deploy, live GHCR push gated on `B-23`).
2. **Staging Reverse Proxy & Network Isolation (`P09.8`):**
   - Edge proxy (`Caddyfile` candidate pinned to `caddy:2-alpine` or Nginx fallback per `B-23`) as the **only** public ingress; backend `api`, `worker`, `migrator`, and `postgres:18.7` sit on private `internal`/isolated Docker networks (`azync_edge`, `azync_data`).
   - Enforce TLS (`tls internal` in synthetic local staging), request body size limit, read/write timeouts, private route denial (`/ops/*`, `/internal/*`, `/metrics` blocked at edge -> `403`/`404`), and explicit SSE route exclusion (since `S00-14` is deferred/optional).
3. **Controlled Migration, Smoke & Compatible Rollback (`P09.10`, `P09.11`):**
   - Single `migrator` one-shot service completing Drizzle/Better Auth/`pg-boss` migrations (`EXITED 0`) before `api`/`worker` start; staging smoke verifying proxy TLS ingress, API `/` response (`200`), private route block (`403`/`404`), and worker queue round-trip.
   - Rehearsal of compatible rollback: simulate forward expand-compatible schema `v2` -> pause/drain -> deploy previous immutable image digest `v1` without stale DB auto-restore -> confirm `v1` API + worker + pending queue recovery pass cleanly.
4. **Verification Gates:**
   - Run staging Compose lifecycle + isolated rollback smoke (`infra/scripts/worktree-env.mjs` unique Compose project name/ports, serialized Docker usage vs `S00-16`), `pnpm check`, `pnpm test:security`, `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check`, and verify `docker ps -a` / `docker volume ls` clean (`0` leftover test containers).
   - Keep all `poc-results/S00-17/results-*.json` at `decision: "PENDING"` and `O-12` VPS/GHCR live promotion explicitly noted in limitations.
