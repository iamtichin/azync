# S00-17 Self-Review (`SELF_REVIEW`)

- **Reviewer Role:** Implementer (`s00-17-worker`) — classified strictly as `SELF_REVIEW` (never `INDEPENDENT_REVIEW`).
- **Branch:** `feat/s00-17-staging-proxy-immutable`
- **Round 1 Base Commit:** `56099f4f1810f7c297ac75fc6112bcafa9bda08e`
- **Ponytail Mode:** `full`

## Round 1 Remediation Summary (`IR-S17-01`..`IR-S17-05`)
- **`IR-S17-01` (Resolved):** Aligned `AUTH_BASE_URL` to `https://127.0.0.1:${httpsPort}` (`compose.staging.yml` default `https://127.0.0.1:18443`) and added DB-backed `POST /api/auth/sign-up/email -> 200` before rollback plus `GET /me` (`401` invalid bearer) and `POST /api/auth/sign-in/email` (`403` unverified `v2` user vs `401` nonexistent user) after `v2 -> v1` rollback.
- **`IR-S17-02` (Resolved):** Configured non-root `10001:10001` (`azync`) on `proxy.Dockerfile` + `compose.staging.yml` (removed `cap_add`), added `auto_https disable_redirects` + `skip_install_trust` + case-insensitive `path_regexp` private/SSE rules + spoofable IP header stripping (`-X-Client-IP`, `-CF-Connecting-IP`, `-True-Client-IP`, `-Fastly-Client-Ip`, `-Forwarded`) in `Caddyfile`, and enforced `--scanners vuln,secret` + `CRITICAL,HIGH` across all 4 images with 1-entry `infra/docker/.trivyignore` (`CVE-2026-78661`) scoped to `proxy`.
- **`IR-S17-03` (Resolved):** Replaced duplicated role SQL in `staging-migrator-entrypoint.mjs` with `@azync/database` `createPoolFromUrl` + `provisionDatabaseRoles` (including `pgboss` schema grants), added `assertBootstrapDbUrl`, and passed runtime passwords to `sanitizeErrorMessage`.
- **`IR-S17-04` (Resolved):** Added active socket tracking + `'close'`/`'timeout'` cleanup to `createTcpBridge` in `staging-api-entrypoint.mjs` (`<200ms` keep-alive close verified in `s00-17-staging-proxy.spec.ts`), immediate `child.kill('SIGTERM')` on shutdown, and `mem_limit`/`pids_limit` caps in `compose.staging.yml`.
- **`IR-S17-05` (Resolved):** Wrote UTF-8 (no BOM) `staging-smoke-rollback-redacted.txt` directly via `--out`, re-ran both `staging-build-scan.mjs` and `staging-smoke-rollback.mjs` after final edits, and expanded unit/security/integration tests.

- **`IR-S17-06` (Resolved):** Added `CVE-2026-116591` (`github.com/klauspost/compress` zstd DoS in upstream `caddy:2-alpine` `usr/bin/caddy`) alongside `CVE-2026-78661` in `infra/docker/.trivyignore` (scoped to `proxy`), updated `staging-build-scan.mjs` + `S00-17` limitation notes, and removed unused `ARG AZYNC_IMAGE_VERSION` / `ARG GIT_SHA` from `backend.Dockerfile` `builder` stage so `:v2` builds reuse cached `builder`.

## Remaining Risks / Unchecked
- `O-12` live GHCR publish and remote VPS deployment remain `PENDING` (`pushExecuted: false`).
- `shortcut: TCP bridge in staging-api-entrypoint.mjs; remove once apps/api/src/main.ts supports HOST env var.`
- `shortcut: relative drizzle-orm symlink in backend.Dockerfile; remove once drizzle-orm is declared in apps/api/package.json.`
