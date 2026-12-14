# Pre-S00-18 Hardening Delegation Prompt (`fix/s00-16-17-pre-s18-hardening`)

Apply **Ponytail (`full`)** discipline across implementation, testing, and `SELF_REVIEW`: deliver the smallest complete change solving all 4 Step 3 items on branch `fix/s00-16-17-pre-s18-hardening` without adding any new external npm dependencies (`drizzle-orm@0.45.4` is already in workspace). Do NOT modify `poc-results/S00-16/`, `poc-results/S00-17/`, `poc-results/S00-01/bluestacks-check.png`, `apps/mobile/`, or `docs/poc/gate-register.json`. Leave all changes uncommitted so the receiving agent can run `INDEPENDENT_REVIEW`.

## Required Changes (4 Items)

1. **`FORCE RLS`-Safe Global Aggregate Summary (`@azync/database`, `apps/worker`, `apps/api`):**
   - Generate an additive Drizzle SQL migration `0009_*` in `packages/database/drizzle/` (e.g. `pnpm --filter @azync/database db:generate --custom --name global_observability_summary` so `meta/_journal.json` stays valid; keep `0000`..`0008` intact).
   - Keep `FORCE ROW LEVEL SECURITY` and `NOBYPASSRLS` on `migrator`, `api_runtime`, and `worker_runtime`, and keep existing `*_tenant_isolation` policies untouched.
   - Add additive `PERMISSIVE` `FOR SELECT` policies on `job_runs` (`job_runs_ops_summary_read`) and `notification_deliveries` (`notification_deliveries_ops_summary_read`) checking `current_user = 'migrator' AND NULLIF(current_setting('app.ops_aggregate_scope', true), '') = 'summary_only'`.
   - Create function `public.azync_global_observability_summary(p_now timestamptz DEFAULT now())` (`LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp`, owned by `migrator`) that sets local `app.ops_aggregate_scope = 'summary_only'`, returns ONE aggregate row (`queued_jobs`, `running_jobs`, `failed_jobs`, `stale_leases`, `oldest_queue_lag_sec`, `latest_heartbeat_at`, `outbox_pending`, `outbox_failed`, `outbox_dead_letters`, `oldest_outbox_lag_sec` — zero PII, zero `account_id`, zero row IDs), resets `app.ops_aggregate_scope`, `REVOKE ALL FROM PUBLIC`, and `GRANT EXECUTE ... TO api_runtime, worker_runtime`.
   - Export a shared `readGlobalObservabilitySummary(db, now)` helper from `@azync/database` (`packages/database/src/rls.ts`).
   - Update both `WorkerObservabilityProbe.collectSnapshot` (`apps/worker/src/observability-probe.ts`) and `OpsController.getDiagnostics` (`apps/api/src/observability/ops.controller.ts`): when `accountId` IS provided, keep `withAccountRls`; when `accountId` IS omitted, call `readGlobalObservabilitySummary(this.db, now)` instead of querying raw RLS-blocked tables directly.
   - Verify in `tests/integration/s00-16-observability-acceptance.spec.ts` (multi-tenant `acct_alpha` + `acct_beta` case) that: (a) unscoped `probe.collectSnapshot()` & `GET /ops/diagnostics` accurately sum across tenants without leaking `acct_alpha`/`acct_beta` or row IDs/payloads, (b) `FORCE RLS` still returns `0` rows if `api_runtime` queries `job_runs` directly even after `SET LOCAL app.ops_aggregate_scope = 'summary_only'` (spoof guard).

2. **`HOST` Env Support & Remove `staging-api-entrypoint.mjs` TCP Bridge (`apps/api`, `infra/`):**
   - In `apps/api/src/main.ts`, support `HOST` env var defaulting to `'127.0.0.1'` and strictly allowlist `['127.0.0.1', '0.0.0.0', '::1']` (throw non-zero on invalid `HOST`; log `{ port, host }`). Export `resolveApiHost` (or validate in a pure helper) for unit testing if helpful.
   - Update `infra/docker/compose.staging.yml` (`HOST: "0.0.0.0"`, remove `INTERNAL_PORT: "3001"`).
   - Update `infra/docker/backend.Dockerfile` (`api` stage runs `CMD ["node", "/app/dist/main.js"]` directly without copying `staging-api-entrypoint.mjs`).
   - Delete `infra/scripts/staging-api-entrypoint.mjs`.
   - Update `tests/unit/s00-17-staging-config.spec.ts`, `tests/security/s00-17-proxy-hardening.spec.ts`, and `tests/integration/s00-17-staging-proxy.spec.ts` (remove `createTcpBridge` import/test; add tests for `HOST` allowlist rejection + compiled `HOST=0.0.0.0` / default `127.0.0.1` + `compose.staging.yml` `HOST` / no `INTERNAL_PORT`).

3. **Direct `drizzle-orm` Dependency in `apps/api/package.json` & Remove Dockerfile Symlink:**
   - Add `"drizzle-orm": "0.45.4"` to `apps/api/package.json` `dependencies`.
   - Run `pnpm install` to update `pnpm-lock.yaml`, then verify `pnpm install --frozen-lockfile`.
   - Remove `&& ln -sf ./.pnpm/node_modules/drizzle-orm /out/api/node_modules/drizzle-orm` from `infra/docker/backend.Dockerfile`.

4. **Pinned Caddy Digest & Trivy `.trivyignore` Expiry (`infra/docker/`):**
   - In `infra/docker/proxy.Dockerfile`, pin `FROM caddy:2-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0` (verified `caddy:2.11.9-alpine` multi-arch manifest index digest).
   - In `infra/docker/.trivyignore`, add `exp:2027-01-15` to both entries (`CVE-2026-78661 exp:2027-01-15` and `CVE-2026-116591 exp:2027-01-15`).
   - Update `tests/unit/s00-17-staging-config.spec.ts` / `tests/security/s00-17-proxy-hardening.spec.ts` to assert pinned `@sha256:` in `proxy.Dockerfile` and `exp:` expiry dates in `infra/docker/.trivyignore`.

## Verification & Self-Review Required
1. Run sequentially (one heavy Docker command at a time on 15.4 GB RAM):
   - `pnpm install --frozen-lockfile`
   - `pnpm check:ts`
   - `pnpm lint`
   - `pnpm -r --workspace-concurrency=1 test:unit`
   - `pnpm exec vitest run tests/unit --fileParallelism=false`
   - `pnpm test:smoke`
   - `pnpm test:security`
   - `pnpm exec vitest run tests/integration --fileParallelism=false`
   - `node infra/scripts/staging-build-scan.mjs --version v1 --out "C:/Users/tuanl/.gemini/antigravity/brain/6dd437e2-2a0a-417c-8946-05e6bb7be47c/scratch/pre-s18-provenance.json"`
   - `node infra/scripts/staging-smoke-rollback.mjs --out "C:/Users/tuanl/.gemini/antigravity/brain/6dd437e2-2a0a-417c-8946-05e6bb7be47c/scratch/pre-s18-smoke.json"`
   - `pnpm eval:agent`
   - `pnpm poc:validate`
   - `python tools/validate_handoff.py`
   - `git diff --check`
   - `docker ps -a --format "{{.Names}} {{.Status}}"` (verify `0` leftover test containers)
2. Write `poc-results/PRE-S18-HARDENING/agy-review.md` classified as `SELF_REVIEW` with exact changed files, commands, outputs, and any remaining limitations.
