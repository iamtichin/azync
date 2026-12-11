# S00-17 Self-Review (`SELF_REVIEW`)

- **Reviewer Role:** Implementer (`s00-17-worker`) — classified strictly as `SELF_REVIEW` (never `INDEPENDENT_REVIEW`).
- **Branch:** `feat/s00-17-staging-proxy-immutable`
- **Base Commit:** `bee1c026feafe10c6bc7e772379d691d83d8f3a0`
- **Ponytail Mode:** `full`

## Scope & Ownership Audit
- **Owned paths modified:** `infra/docker/{backend.Dockerfile,backend.Dockerfile.dockerignore,proxy.Dockerfile,proxy.Dockerfile.dockerignore,compose.staging.yml}`, `infra/proxy/Caddyfile`, `infra/scripts/{staging-api-entrypoint.mjs,staging-build-scan.mjs,staging-migrator-entrypoint.mjs,staging-smoke-rollback.mjs,staging-worker-entrypoint.mjs}`, `.github/workflows/security.yml`, `tests/{unit,security,integration}/s00-17-*.spec.ts`, `poc-results/S00-17/*`.
- **Forbidden paths untouched:** `packages/observability/`, `apps/api/src/`, `apps/worker/src/`, `package.json`, `pnpm-lock.yaml`, `docs/poc/gate-register.json`, `docs/sprints/sprint-00/`, `docs/execution/`, `apps/mobile/build/`, `poc-results/S00-16/`.

## Priority Audit (`correctness -> safety -> scale -> risky tests -> speed -> lean`)
1. **Correctness:**
   - `staging-api-entrypoint.mjs` bridges `0.0.0.0:3000 -> 127.0.0.1:3001` cleanly with `SIGTERM` forwarding so `apps/api/src/main.ts` (`127.0.0.1` bind) works behind Caddy without modifying `apps/api/src/`. `shortcut: TCP bridge in staging-api-entrypoint.mjs; remove once apps/api/src/main.ts supports HOST env var.`
   - `backend.Dockerfile` symlinks `./.pnpm/node_modules/drizzle-orm` into `/out/api/node_modules/drizzle-orm` because `apps/api/package.json` omits direct `drizzle-orm` dependency. `shortcut: relative symlink in backend.Dockerfile; remove once drizzle-orm is declared in apps/api/package.json.`
   - `staging-migrator-entrypoint.mjs` provisions scoped roles (`migrator`, `api_runtime`, `worker_runtime`), runs Drizzle + `pg-boss` migrations, and exits `0` before `api`/`worker` start.
2. **Safety:**
   - `proxy.Dockerfile` removes `/data/caddy` and `/config/caddy` after `caddy validate` so local CA private keys are never baked into the image (caught and verified by Trivy secret scan).
   - `backend.Dockerfile` runs `apt-get upgrade -y`, removes `npm`/`corepack` from `runtime-base`, and strips `esbuild`/`drizzle-kit` from `/out/*`, achieving `0` `CRITICAL`/`HIGH` CVEs and `0` secrets across `migrator`, `api`, and `worker`.
   - `Caddyfile` enforces `admin off`, `tls internal { on_demand }`, `1MB` body limit, `10s/5s/15s/60s` timeouts, `403` on `/ops*`, `/internal*`, `/metrics*`, and `404` on `/events*`, `/api/events*`, `/sse*`.
   - `compose.staging.yml` isolates `postgres`, `migrator`, and `worker` on `azync_data` (`internal: true`) with `cap_drop: [ALL]` and `no-new-privileges:true`.
3. **Scale & Resilience:**
   - `v2 -> v1` compatible rollback drill verified `api` + `worker` digest rollback without stale DB auto-restore and `pg-boss` pending job recovery (`completed`).
4. **Remaining Risks / Unchecked:**
   - `O-12` live GHCR publish and remote VPS deployment remain `PENDING` (`pushExecuted: false`).
   - Upstream `caddy:2-alpine` (`v2.11.9`) has 1 unpatched `HIGH` CVE (`CVE-2026-78661` in `golang.org/x/net/html`); `CRITICAL: 0`, `secrets: 0`.
