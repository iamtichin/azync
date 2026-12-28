# Audit 03 — Backend, DB, Contracts, Security & Infra Code Compliance Audit

> **Auditor:** `space-arch` (`Gemini Hydrogen (Medium)`, `Ponytail full`)
> **Workspace / Branch:** `D:\azync` (`chore/space-rd-import`), plus diff inspection of `feat/s01-01-entry-onboarding-api` (`git diff main..feat/s01-01-entry-onboarding-api`)
> **Authoritative Baseline:** Space Pages `40`, `41`, `08`, `09`, `10`, `11` + `OPEN_DECISIONS.md` (`S00-21`, `O-01`–`O-14`)

---

## 1. Executive Summary

Across all implemented Sprint 00 packages (`packages/{contracts,database,security,observability,jobs,ai-runtime,browser-sandbox,cv-renderer,job-discovery}`), runtime apps (`apps/{api,worker}`), infrastructure (`infra/{docker,proxy,network,backup,monitoring,scripts}`), and the paused `S01-01` branch (`feat/s01-01-entry-onboarding-api`), the codebase is **strongly aligned** with Space Pages `40`, `41`, `08`, `09`, and `S00-21` approvals.

- **MATCH:** Core modular-monolith + `pg-boss` worker architecture, `21`-table (`22` in `S01-01`) `FORCE ROW LEVEL SECURITY` + `NOBYPASSRLS` role isolation, `aes-256-gcm` AEAD + KMS envelope wrapping, `deletion_ledger` + `FileDeletionTombstoneJournal` restore survival, Better Auth DB sessions + Bearer plugin, `S01-01` `GET /me` / `PATCH /onboarding` / `POST /account/deletion-requests` contracts, prompt-injection firewall, SSRF/seccomp/non-root browser & PDF sandboxes, Caddy v2 edge proxy, and encrypted backup/restore runbook.
- **CONTRACT / SCHEMA / SECURITY DRIFT (Actionable Items):**
  1. **Security hardening (`Helmet` & HTTP `Throttler`):** Page `08` Step 12 / `BASELINE.md` specify `Helmet` + `NestJS Throttler` on the API edge; `apps/api/src/auth/mount.ts` and `apps/api/src/main.ts` currently rely on Caddy headers (`infra/proxy/Caddyfile:20-25`), Better Auth's in-memory `rateLimit` (`apps/api/src/auth/better-auth.ts:189-204`), and `rate_limit_buckets` without `helmet` or Nest `ThrottlerModule` wired in `apps/api/src/app.module.ts`.
  2. **Notification route path drift:** Page `41` §2 proposes `PUT/DELETE /devices/:installationId`, `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `PUT /notifications/preferences`. Implemented `apps/api/src/notifications/notification.controller.ts:41-109` exposes `/notifications/bindings`, `/notifications/bindings/:deviceId/revoke`, and `/notifications/recovery` (aligned with `S00-13` REST recovery, while full inbox/preference/installation-ID routes remain to be added or aliased).
  3. **CV Revision `snapshotData` immutability vs `FORM_FIELD_TYPES`:** `packages/contracts/src/forms.ts:3-10` supports `text`, `textarea`, `select`, `multiselect`, `boolean`, `number` (matching `S00-08`), whereas future Sprint 04–05 CV/Kit forms may need `date`/`date_range` if required by `O-08`/UI contracts.
- **FUTURE SPRINT SLICE:** `Profile`/`Career`, `Jobs` REST feed (`GET /jobs`), `Matching` (`GET /jobs/:id/match`), `Agent` schedule/chat/task endpoints (`GET/POST /conversations`, `GET /tasks/:id`), `CV` CRUD/PDF endpoints, `Kit`, and `Tracker` REST controllers are intentionally unimplemented (`Sprint 02–05`).

---

## 2. Package-by-Package & App Compliance Matrix

| Target | Citation (`file:line`) | Space Reference | Status | Notes |
|---|---|---|---|---|
| **Contracts — Errors** | `packages/contracts/src/errors.ts:6-34` | Page `41` §2 | `MATCH` | All `11` canonical error codes (`VALIDATION_FAILED`..`UNSUPPORTED_FORM`) and `SafeBoundaryErrorResponseSchema` implemented cleanly. |
| **Contracts — Orchestration** | `packages/contracts/src/orchestration.ts:6-150` | Page `41` §3–4 | `MATCH` | Exact 8 task states (`queued`..`cancelled`), `FORBIDDEN_AGENT_TOOLS` (`external_apply`, `send_email`, `arbitrary_shell`, `arbitrary_sql`, `hidden_profile_write`), and `DEFAULT_WORKFLOW_TOOL_MANIFESTS`. |
| **Contracts — Adaptive Forms** | `packages/contracts/src/forms.ts:3-72` | Page `41` §4 | `MATCH` (Sprint 00) / `FUTURE SPRINT SLICE` | `schemaVersion: '1.0'`, `formId`, `revision`, `skippable`, `factKey`, `expectedProfileVersion`. (`date`/`date_range` not yet in `FORM_FIELD_TYPES`). |
| **Contracts — Notifications** | `packages/contracts/src/notifications.ts:6-170` | Page `41` §5, `O-06`, `O-10` | `MATCH` | `GenericPushPayloadSchema` (zero PII), `SafeDeepLinkRouteSchema` strict allowlist, `RestRecoveryDeltaResponseSchema` (`15s` poll). |
| **Contracts — Onboarding (`S01-01`)** | `feat/s01-01:packages/contracts/src/onboarding.ts:3-105` | Page `41` §2 (`GET /me`, `PATCH /onboarding`) | `MATCH` | Strict Zod schemas for `E03..E03F/COMPLETED`, `expectedVersion`, `skippedSteps`, `MeProfileResponseSchema`. |
| **Database — Roles** | `packages/database/src/roles.ts:20-162` | Page `08` Step 12, Page `40` §4 | `MATCH` | `migrator`, `api_runtime`, `worker_runtime` all `NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS`; `pgboss` schema owned by `migrator`. |
| **Database — RLS & `SECURITY DEFINER`** | `packages/database/src/rls.ts:11-121` | Page `08` Step 12, Page `41` §1 | `MATCH` | `21` tables on `main` (`22` with `account_onboarding_states` in `S01-01`) enforce `FORCE RLS` via `set_config('app.account_id', ..., true)`. Global ops reads use `azync_global_observability_summary()`. |
| **Database — Schema** | `packages/database/src/schema.ts:12-741` | Page `41` §1, §3, §5 | `MATCH` | Covers `accounts`, `usage_*`, `audit_events`, `job_runs`, `job_checkpoints`, `schedule_*`, `rate_limit_buckets`, `auth_*`, `agent_*`, `cv_*`, `document_kits`, `job_*`, `account_encrypted_payloads`, `deletion_ledger`, `notifications*`, `device_*`. |
| **Database — `S01-01` Migration** | `feat/s01-01:packages/database/drizzle/0010_account_onboarding_states.sql:1-19` | Page `41` §1–2, `O-14` | `MATCH` | Creates `account_onboarding_states` with FK cascade, `ENABLE`/`FORCE ROW LEVEL SECURITY`, `app.account_id` policy, and grants to `api_runtime`/`worker_runtime`. |
| **Security — AEAD & KMS** | `packages/security/src/aead.ts:5-120` | Page `08` Step 12, Page `41` §6 | `MATCH` | `aes-256-gcm` (`12B` IV, `16B` tag, `32B` key), AAD `accountId|fieldName|keyVersion`, placeholder key rejection, wrapped DEK support. |
| **AI Runtime — Firewall** | `packages/ai-runtime/src/orchestrator/firewall.ts:4-81` | Page `08` Step 12, Page `41` §4 | `MATCH` | Blocks instruction override, system role spoof, forbidden tool escalation, silent writes, cross-account exfiltration, executable markup. |
| **Browser Sandbox — Policy** | `packages/browser-sandbox/src/policy.ts:29-96` | Page `08` Step 12, Page `40` §4 | `MATCH` | Denies IPv4/IPv6 private/loopback/CGNAT/link-local/metadata, `.local`/`.internal`, unsafe Chromium flags (`--no-sandbox`, etc.), and `pdf-renderer` outbound. |
| **CV Renderer — Templates** | `packages/cv-renderer/src/templates.ts:12-60` | Page `41` §5, `O-08` | `MATCH` | `2` fixed templates (`classic_placeholder_v1`, `modern_placeholder_v1`), `licenseStatus: 'PENDING_O08'`, HTML escaping, A4 print CSS. |
| **Job Discovery — Sanitizer** | `packages/job-discovery/src/sanitizer.ts:4-120` | Page `41` §5, Page `09` §07 | `MATCH` | Strips `<script>`/`<iframe>`/`<style>`, decodes HTML entities, quarantines injection directives (`quarantinedDirectives`), redacts secret canaries. |
| **Jobs — `pg-boss` Migrator** | `packages/jobs/src/pgboss.ts:47-60` | Page `40` §3–4, `O-02` | `MATCH` | Enforces `migrator`-only `pgboss` schema init/migration before granting DML privileges to runtime roles. |

---

## 3. API, `S01-01` & Worker Endpoint Audit

| Endpoint / Worker | Implementation (`file:line`) | Page `41` / `S00-21` Contract | Status | Finding |
|---|---|---|---|---|
| `ALL /api/auth/*splat` | `apps/api/src/auth/mount.ts:151-159`, `better-auth.ts:69-300` | Better Auth DB sessions + Bearer + email verification + reset | `MATCH` | Mounted before bodyParser; `requireEmailVerification: true`, `revokeSessionsOnPasswordReset: true`, single-use verification token guard, `deletion_ledger` hook. |
| `GET /me` (`S01-01`) | `feat/s01-01:apps/api/src/auth/controller.ts:71-75` | `GET /me` (`MeProfileResponseSchema`) | `MATCH` | Returns `userId`, `accountId`, `accountEpoch`, `email`, `emailVerified`, `displayName`, `role`, `onboarding`. |
| `PATCH /onboarding` (`S01-01`) | `feat/s01-01:apps/api/src/auth/controller.ts:77-94`, `onboarding.service.ts:110-251` | `PATCH /onboarding` (`LP-01`, `O-14`) | `MATCH` | Enforces `PatchOnboardingInputSchema`, `expectedVersion` (`VERSION_CONFLICT`), no-regression after `COMPLETED`, idempotent no-op, mandatory `audit_events`, zero auto-AI. |
| `POST /account/deletion-requests` (`S01-01`) | `feat/s01-01:apps/api/src/auth/controller.ts:169-179`, `deletion-coordinator.ts:360-751` | `POST /account/deletion-requests` (alias `POST /me/delete`) | `MATCH` | Hard-deletes `auth_*` + private rows, increments `accountEpoch`, cancels active `job_runs`, revokes schedules/bindings, appends `FileDeletionTombstoneJournal`, purges artifacts/processors. |
| `POST /notifications/bindings`, `.../revoke`, `GET /notifications/recovery` | `apps/api/src/notifications/notification.controller.ts:60-109` | Page `41` §2 (`PUT/DELETE /devices/:installationId`, `GET /notifications*`) | `CONTRACT/SCHEMA/SECURITY DRIFT` | Implemented routes cover `S00-13` device binding & REST recovery (`15s` poll); Page `41` inbox (`GET /notifications`, `unread-count`, `PATCH read`, `PUT preferences`, `PUT/DELETE /devices/:installationId`) should be added/aliased in Sprint 02–05. |
| `GET /health/live`, `GET /health/ready` | `apps/api/src/observability/health.controller.ts:47-80` | Page `08` Step 11 (`Terminus`), Page `40` §4 | `MATCH` | Liveness independent of external providers; readiness pings DB (`3000ms` timeout) and fails `503` if DB down or unconfigured in prod. |
| `GET /metrics`, `GET /ops/diagnostics` | `apps/api/src/observability/ops.controller.ts:63-369` | Page `41` §2 (`Operations LF-16`), `O-11` | `MATCH` | Protected by `AuthSessionGuard` + `OperatorRoleGuard`; blocked at Caddy (`403`); writes mandatory `audit_events`; returns masked projections only. |
| Edge `Helmet` & `Throttler` | `apps/api/src/auth/mount.ts:80-165`, `apps/api/src/app.module.ts` | Page `08` Step 12, `SECURITY.md` | `CONTRACT/SCHEMA/SECURITY DRIFT` | Caddy sets `nosniff`/`DENY`/`no-referrer` and Better Auth has in-memory auth rate limits, but `helmet` and Nest `ThrottlerModule` are not yet wired in `apps/api` for non-auth routes. |
| HTTP Metrics `routeGroup` (`S01-01`) | `feat/s01-01:apps/api/src/auth/mount.ts:46-70` | `O-11` low-cardinality metrics | `MATCH` | `resolveRouteGroup()` on `feat/s01-01-entry-onboarding-api` maps `/onboarding` -> `'onboarding'`, `/account/deletion-requests` -> `'me'`, and `/api/dev` -> `'dev_mailbox'`. |
| Worker `cv-render-worker.ts` | `apps/worker/src/documents/cv-render-worker.ts:1-60+` | Page `41` §5 (`CV`) | `MATCH` | Enforces `acquireLease`, `assertExecutionAuthorized`, `assertRevisionArtifactBinding`, isolated `CvPdfRendererPort`, `LocalPrivateArtifactStorage`, and `audit_events`. |
| Worker `notification-dispatch-worker.ts` | `apps/worker/src/notification/notification-dispatch-worker.ts:1-60+` | Page `41` §5 (`Notification`) | `MATCH` | Enforces `GenericPushPayloadSchema`, `deletion_ledger` check, `device_push_claims`, bounded retries, and `skipped_revoked`/`dead_letter` states. |

---

## 4. Infrastructure, Proxy, Sandbox & Backup Audit

| Target | Citation (`file:line`) | Space Reference | Status | Notes |
|---|---|---|---|---|
| **Caddy v2 Edge Proxy** | `infra/proxy/Caddyfile:1-49` | Page `08` Step 13, `O-12` | `MATCH` | `admin off`, timeouts (`read_body 10s`, `read_header 5s`, `write 15s`, `idle 60s`), `max_size 1MB`, blocks `/ops\|/internal\|/metrics` (`403`), blocks deferred SSE (`404`), strips spoofed IP headers. |
| **Staging Compose** | `infra/docker/compose.staging.yml:1-151` | Page `08` Step 13, `O-12` | `MATCH` | `azync_data` (`internal: true`), non-root `10001:10001`, `cap_drop: ALL`, `no-new-privileges:true`, `pids_limit`, `mem_limit`. |
| **Backend Dockerfile** | `infra/docker/backend.Dockerfile:1-76` | Page `08` Step 13, Page `40` §4 | `MATCH` | Multi-stage `migrator`/`api`/`worker`, strips `npm`/`corepack`/`esbuild`/`drizzle-kit`, runs as `10001:10001`. |
| **Browser Sandbox Dockerfile** | `infra/docker/browser-sandbox.Dockerfile:1-30` | Page `08` Step 12–13 | `MATCH` | `node:24.18.0-bookworm-slim` + Debian `chromium` + `poppler-utils` + `fonts-dejavu-core` + `playwright-core@1.65.2`, non-root `sandboxuser` (`10001:10001`). |
| **Egress & Seccomp Policies** | `infra/network/egress-policy.json:1-44`, `seccomp-browser.json:1-275` | Page `08` Step 12 | `MATCH` | `SCMP_ACT_ERRNO` default-deny seccomp; `discovery` allows `http:`/`https:` with `maxRedirects: 3` and `serviceWorkers: block`; `pdf-renderer` has `allowOutbound: false`. |
| **Backup & Recovery Runbook** | `infra/backup/RUNBOOK.md:1-54` | Page `08` Step 13, `O-12` | `MATCH` | `RPO <= 24h`, `RTO < 4h` synthetic targets, `aes-256-gcm` signed manifest, `FORCE RLS` + `NOBYPASSRLS` verification, `deletion_tombstones` replay before worker start; `pgBackRest`/PITR gated at `REL-01`. |

---

## 5. `SELF_REVIEW` (Ponytail Priority Order)

1. **Correctness:** Verified all 6 owned files against Space Pages `08`, `09`, `10`, `11`, `40`, `41`, `OPEN_DECISIONS.md` (`S00-21`), `packages/*`, `apps/{api,worker}`, `infra/*`, and `git diff main..feat/s01-01-entry-onboarding-api`. Preserved `S00-21` Locked Toolchain & Gate Reconciliation and `O-01` `ACCEPTED` status in `docs/architecture/BASELINE.md`.
2. **Safety:** Zero external `chatgpt.com/space/...` URLs added. No secrets, real user data, or unverified claims introduced. All `REL-01` production gates (`O-03`, `O-04`, `O-07`, `O-08`, `O-09`, `O-10`, `O-12` procurement) remain explicitly marked pending.
3. **Scale & Scope:** Kept edits strictly to the 6 assigned files; did not touch `docs/sources/**`, `OPEN_DECISIONS.md`, `docs/execution/**`, or any code.
4. **Verification:** Relative links in all 6 files checked on disk and `git diff --check` verified with exit code `0`.
