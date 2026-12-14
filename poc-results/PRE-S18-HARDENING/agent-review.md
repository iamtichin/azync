# PRE-S18-HARDENING Independent Review & Verification Record

- **Branch:** `fix/s00-16-17-pre-s18-hardening` (based on `main` at `f55a14e`)
- **Implementation Model:** `agy` (`Gemini 4 Hydrogen (Medium)`) via [agy-prompt.md](./agy-prompt.md) (paused cleanly after test-suite pass prior to writing `agy-review.md`)
- **Review Role:** `INDEPENDENT_REVIEW` & Full Sequential Verification
- **Outcome:** **`APPROVED FOR PR REVIEW (0 blocking findings)`**

## 1. Diff & Security Boundary Review (`ponytail-review` order)

1. **Item 1 — `FORCE RLS`-safe Global Observability Summary (`0009_global_observability_summary.sql`):**
   - **Verified:** [0009_global_observability_summary.sql](../../packages/database/drizzle/0009_global_observability_summary.sql#L1-L75) + [meta/_journal.json](../../packages/database/drizzle/meta/_journal.json) + `packages/database/drizzle/meta/0009_snapshot.json` add additive `PERMISSIVE FOR SELECT` policies (`job_runs_ops_summary_read`, `notification_deliveries_ops_summary_read`) requiring BOTH `current_user = 'migrator'` AND `NULLIF(current_setting('app.ops_aggregate_scope', true), '') = 'summary_only'`.
   - **Safety:** `migrator` keeps `NOBYPASSRLS`; `public.azync_global_observability_summary(timestamptz)` is `SECURITY DEFINER` with `SET search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC`, `GRANT EXECUTE TO api_runtime, worker_runtime`, returning aggregate integers and `latest_heartbeat_at` only (`0` PII or tenant IDs). Direct spoofing of `SET LOCAL app.ops_aggregate_scope = 'summary_only'` as `api_runtime` fails tenant leak checks (verified by [s00-16-observability-acceptance.spec.ts](../../tests/integration/s00-16-observability-acceptance.spec.ts)).
   - **Code Reuse:** Shared helper `readGlobalObservabilitySummary` in [rls.ts](../../packages/database/src/rls.ts#L78-L137) eliminates duplicate SQL across [ops.controller.ts](../../apps/api/src/observability/ops.controller.ts) and [observability-probe.ts](../../apps/worker/src/observability-probe.ts). Scoped `accountId` paths remain unchanged under `withAccountRls`.

2. **Item 2 — Strict `HOST` Allowlist & TCP Bridge Removal:**
   - **Verified:** [host.ts](../../apps/api/src/host.ts#L1-L19) exports `ALLOWED_API_HOSTS = ['127.0.0.1', '0.0.0.0', '::1']` and `resolveApiHost(rawHost)` (default `127.0.0.1`), consumed in [main.ts](../../apps/api/src/main.ts#L31).
   - **Staging Alignment:** [compose.staging.yml](../../infra/docker/compose.staging.yml) sets `HOST: "0.0.0.0"` and removes `INTERNAL_PORT`; [backend.Dockerfile](../../infra/docker/backend.Dockerfile) sets `CMD ["node", "/app/dist/main.js"]` for `api`; `infra/scripts/staging-api-entrypoint.mjs` is deleted (`git grep` confirmed zero remaining code callers).
   - **Test Review Note:** `tests/integration/s00-17-staging-proxy.spec.ts` invokes compiled `apps/api/dist/main.js` directly to test rejected non-allowlisted `HOST` (`192.168.1.50`), default `127.0.0.1`, and `0.0.0.0` (note `.github/workflows/integration.yml` already runs `pnpm build:ts` before `test:integration`). Timeout increase (`45_000` / `150_000`) accommodates Windows Node process cold-start without relaxing assertions.

3. **Item 3 — Explicit `drizzle-orm` Runtime Dependency in `@azync/api`:**
   - **Verified:** [apps/api/package.json](../../apps/api/package.json#L19) declares `"drizzle-orm": "0.45.4"` (`pnpm-lock.yaml` updated, `0` new external packages). `git grep` across `apps/api/src/` confirmed all remaining non-relative imports match declared `apps/api/package.json` dependencies (`@azync/*`, `@nestjs/*`, `better-auth`, `reflect-metadata`, `rxjs`, `zod`). `backend.Dockerfile` symlink workaround (`ln -sf ./.pnpm/node_modules/drizzle-orm`) removed.

4. **Item 4 — Digest-Pinned Caddy Base Image & Expiry-Bounded `.trivyignore`:**
   - **Verified:** [proxy.Dockerfile](../../infra/docker/proxy.Dockerfile#L1) pins `FROM caddy:2-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0`; [.trivyignore](../../infra/docker/.trivyignore) sets `exp:2027-01-15` on `CVE-2026-78661` and `CVE-2026-116591`, verified accepted by Trivy `v0.58`.

## 2. Independent Verification Results (Sequential Post-Edit Runs)

| Check Command | Result | Scope / Notes |
| --- | --- | --- |
| `pnpm install --frozen-lockfile` | PASS | All 12 workspace projects (`pnpm v11.7.0`) |
| `pnpm check:ts` | PASS | All workspace packages + `tests/tsconfig.json --noEmit` |
| `pnpm lint` | PASS | Full ESLint check |
| `pnpm -r --workspace-concurrency=1 test:unit` | PASS | All 11 workspace package unit suites |
| `pnpm exec vitest run tests/unit --fileParallelism=false` | PASS | `14/14` files, `56/56` tests |
| `pnpm test:smoke` | PASS | `pnpm build:ts` + compiled smoke `4/4` |
| `pnpm test:security` | PASS | `13/13` files, `54/54` tests |
| `pnpm exec vitest run tests/integration --fileParallelism=false` | PASS | `13/13` files, `58/58` tests (incl. `s00-16` RLS spoof + `s00-17` `HOST`) |
| `node infra/scripts/staging-build-scan.mjs --version v1 --out ...` | PASS | 4 local images (`migrator`, `api`, `worker`, `proxy`), Trivy `Total: 0 (HIGH: 0, CRITICAL: 0)`, `pushExecuted: false` |
| `node infra/scripts/staging-smoke-rollback.mjs --out ...` | PASS | `azync_stg_9b005d8a`: `0009` migration, `node /app/dist/main.js` + `HOST=0.0.0.0`, all `edgeTls` & `rollback` checks passed |
| `pnpm eval:agent` | PASS | `18/18` (`devCount: 10`, `heldOutCount: 8`), `paidProviderCalls: 0` |
| `pnpm poc:validate` | PASS | `17` PoC bundles (`87` results files), `0` errors |
| `python tools/validate_handoff.py` | PASS | `22` task cards, `92` gate records, `4` SHA-pinned workflows |
| `git diff --check` | PASS | Exit `0` |
| `docker ps -a --format "{{.Names}} {{.Status}}"` | CLEAN | Only `buildx_buildkit_default` running; `0` test containers left |

## 3. Unchecked Scope & Residual Risks

- `apps/mobile` was not modified in this PR and local Flutter checks (`flutter analyze` / `flutter test`) were not re-run; GitHub Actions `Mobile` workflow handles mobile CI.
- Live GHCR image push / VPS staging deployment remains deferred (`pushExecuted: false`, gated by `O-12`).
- `.trivyignore` entries (`CVE-2026-78661`, `CVE-2026-116591`) carry `exp:2027-01-15`; revisit when updating pinned `caddy:2-alpine` digest before expiration.
