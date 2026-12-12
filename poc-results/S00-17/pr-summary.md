# PR Summary — `S00-17` (Staging Proxy and Immutable Build Proof)

- **Branch:** `feat/s00-17-staging-proxy-immutable`
- **Task / Gates:** `S00-17` / `P09.7`, `P09.8`, `P09.10`, `P09.11` (`decision: "PENDING"`)
- **Budget:** `paidProviderCalls: 0` (synthetic local Docker Compose + Trivy only; `0` live GHCR/VPS push)

## Summary of Changes
- **Dockerfiles & Compose (`infra/docker/`):**
  - `backend.Dockerfile` (+ `backend.Dockerfile.dockerignore`): multi-stage `node:24.18.0-bookworm-slim` production build (`migrator`, `api`, `worker` targets, `USER 10001:10001`, `NODE_ENV=production`, `apt-get upgrade`, `pnpm --prod --legacy deploy`, dev-only `esbuild`/`drizzle-kit`/`npm`/`corepack` stripped).
  - `proxy.Dockerfile` (+ `proxy.Dockerfile.dockerignore`): pinned `caddy:2-alpine` with `apk upgrade --no-cache`, `caddy validate`, and `/data/caddy` PKI key cleanup.
  - `compose.staging.yml`: `proxy` as sole public ingress (`127.0.0.1:${AZYNC_STAGING_HTTPS_PORT:-18443}:8443`), `azync_data` (`internal: true`), one-shot `migrator` gating `api` & `worker`, `cap_drop: [ALL]`, `no-new-privileges:true`.
- **Edge Proxy (`infra/proxy/Caddyfile`):** Caddy v2 with `admin off`, `tls internal { on_demand }`, `1MB` body cap, `read_body 10s`/`read_header 5s`/`write 15s`/`idle 60s` timeouts, `403` on `/ops*`, `/internal*`, `/metrics*`, `404` on SSE routes (`/events*`, `/api/events*`, `/sse*`).
- **Staging Scripts (`infra/scripts/`):** `staging-migrator-entrypoint.mjs`, `staging-api-entrypoint.mjs`, `staging-worker-entrypoint.mjs`, `staging-build-scan.mjs`, `staging-smoke-rollback.mjs`.
- **CI Proof (`.github/workflows/security.yml`):** Added SHA-pinned `staging-image-proof` job (`compose config --quiet`, local `docker build`, `aquasecurity/trivy-action` image scan, `0` GHCR push).
- **Tests:** `tests/unit/s00-17-staging-config.spec.ts`, `tests/security/s00-17-proxy-hardening.spec.ts`, `tests/integration/s00-17-staging-proxy.spec.ts`.

## Rollback & Limitations
- Rollback verified via `v2 -> v1` immutable image digest redeploy without stale DB auto-restore (`pg-boss` pending job recovered cleanly).
- `O-12` live GHCR publish / VPS deployment remain `PENDING`; `caddy:2-alpine` upstream `CVE-2026-78661` (`HIGH`, `golang.org/x/net/html`) and `CVE-2026-116591` (`HIGH`, `github.com/klauspost/compress`) documented and scoped in `infra/docker/.trivyignore` (`CRITICAL: 0`, `secrets: 0`).
