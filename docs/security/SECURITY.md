# Security and Privacy Policy

> **Authority & Scope:** Synchronized with Space Pages `08` (Step 12), `09`, `40`, `41`, and `OPEN_DECISIONS.md` (`S00-15`, `S00-21`, `O-04`, `O-07`, `O-09`, `O-12`). OWASP ASVS, API Security Top 10, MASVS, and OWASP LLM/Agent Security guidance serve as verification references — not compliance certifications.

---

## 1. Threat Model & Trust Boundaries

Primary threats: cross-account object/property access (BOLA), excessive Agent agency, indirect prompt injection (JD/web/tool/form), SSRF, disclosure of private CV/profile/credentials, session compromise, quota/resource abuse, supply-chain/coding-agent compromise, deletion/restore resurrection, and telemetry PII leaks.

### Trust Boundaries
1. **Edge & Mobile:** Caddy v2 terminates TLS, strips untrusted forwarding headers (`X-Client-IP`, `CF-Connecting-IP`, `True-Client-IP`, `Fastly-Client-Ip`, `Forwarded`), enforces `1MB` request body limits and timeouts, and blocks `/ops`, `/internal`, `/metrics`, and deferred SSE routes (`403`/`404`). Mobile clients store tokens in `flutter_secure_storage`, enforce `accountEpoch` fences, clear private state on logout/switch, and keep zero persistent private offline DB caches.
2. **API & Account Isolation:** `AuthSessionGuard` resolves `AuthPrincipal` server-side via Better Auth DB sessions + Bearer tokens, verifies `emailVerified`, and checks `assertAccountActiveAndNotDeleted()` against `accounts` + `deletion_ledger`. Never trust client `accountId`.
3. **Agent & Untrusted Content:** External web pages, JDs, tool outputs, and LLM proposals are untrusted data, never policy.
4. **Workload & Network Isolation:** `discovery` (untrusted network) and `pdf-renderer` (trusted HTML/CSS, zero internet egress) run in separate non-root containers (`10001:10001`) with zero DB or LLM credentials.

---

## 2. Authentication, Authorization & Rate Controls

- **Better Auth (`apps/api/src/auth/better-auth.ts`):** Database-backed sessions (`auth_session`) with `bearer()` plugin, `emailAndPassword` (`autoSignIn: false`, `requireEmailVerification: true`), `revokeSessionsOnPasswordReset: true`, single-use SHA-256 verification token consumption guard, and `validateAuthSecret` rejecting missing/short/placeholder secrets. Production email provider (`O-07`) is gated at `REL-01` (`FakeAuthMailer` synthetic-only).
- **Rate Limiting & Edge Hardening:** Caddy enforces `1MB` body limit (`256kb` JSON/urlencoded in NestJS) and read/write timeouts. `apps/api/src/auth/mount.ts` (`S01-01` / `PR #60`) sets 7 HTTP security headers (`X-Powered-By` stripped) and a bounded sliding-window rate limiter (`maxTrackedKeys: 4096`, `/health/*` exempt), alongside Better Auth in-memory auth rate limits (`signInMax`, `resetMax`) and durable `rate_limit_buckets`. Multi-replica distributed throttling remains gated pre-`REL-01`.
- **Operator Access:** `/metrics` and `/ops/diagnostics` require `AuthSessionGuard` + `OperatorRoleGuard` (`role === 'operator'`), write mandatory `audit_events`, and return masked/redacted projections only.

---

## 3. Database Isolation (`FORCE RLS`) & AEAD Encryption

- **Least-Privilege Roles (`packages/database/src/roles.ts`):**
  - `migrator`: schema owner (`NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS`), sole role allowed to run Drizzle and `pg-boss` DDL migrations.
  - `api_runtime` & `worker_runtime`: non-owner DML-only roles (`NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS`). No runtime superuser; browser sandboxes have zero DB access.
  - Cross-tenant global observability aggregates use the narrow `SECURITY DEFINER` function `public.azync_global_observability_summary()` returning counts/lags only with zero PII or account IDs.
- **Row-Level Security (`packages/database/src/rls.ts`):** `22` tenant-scoped tables on `main` (`PR #60` `e3a9853`) enforce `ENABLE` + `FORCE ROW LEVEL SECURITY` scoped to transaction-local `current_setting('app.account_id', true)` via `withAccountRls()`. Connection-pool reuse, rollback, and fail-closed empty-setting behavior are verified against `NOBYPASSRLS` roles.
- **AEAD & KMS Envelope Encryption (`packages/security/src/aead.ts`):** Standard `aes-256-gcm` (`12`-byte nonce, `16`-byte tag, `256`-bit DEK) with AAD binding (`accountId|fieldName|keyVersion`), versioned key rotation, and KMS envelope DEK wrapping (`LocalSyntheticKmsAdapter` for synthetic/dev; live cloud KMS, legal retention, and final encrypted field list gated at `O-09` / `REL-01`).

---

## 4. Agent Firewall, Capabilities & Sandbox Isolation

- **Prompt Injection Firewall:**
  - `@azync/job-discovery` (`sanitizer.ts`) strips executable HTML (`<script>`, `<iframe>`, `<style>`, event handlers), decodes entities safely, quarantines injection directives (`quarantined_directives`), and redacts secret canaries before persisting `job_postings`.
  - `@azync/ai-runtime` (`orchestrator/firewall.ts`) runs `assertUntrustedContentSafe` across JD content, tool output, memory snippets, and dynamic form labels/options.
- **Server-Enforced Capabilities & Fences (`@azync/contracts`, `@azync/ai-runtime`):**
  - Per-workflow tool allowlists (`DEFAULT_WORKFLOW_TOOL_MANIFESTS`) and permanent blocklist (`FORBIDDEN_AGENT_TOOLS`: `external_apply`, `send_email`, `arbitrary_shell`, `arbitrary_sql`, `hidden_profile_write`).
  - Every tool execution and commit rechecks `accountId`, `consentVersion`, `approvalVersion`, `payloadHash`, and atomic `usage_reservations`.
  - Dynamic forms validate against `FORM_FIELD_TYPES`; unknown types fail closed to manual editing.
- **Local-First LLM Zero-Egress & Mandatory PII-Stripped Prompts (`LOCAL-AI-JAN18`):**
  - Local dev/demo defaults to `llama-server` bound strictly to `127.0.0.1:8080` (`Qwen3-4B-Q4_K_M`, zero external network egress). Production cloud LLM rights remain blocked (`LIVE_PROVIDER_RIGHTS_APPROVED = false` in `NODE_ENV === 'production'`, gated at `O-04` / `REL-01`).
  - Prompt builders across Matching, Chat, Adaptive Forms, and CV/Kit **must strip direct PII** (`account.email`, `displayName`, phone numbers, street addresses, personal social links) before calling `@azync/ai-runtime`, passing only capability facts keyed by `evidenceId` and re-attaching user contact headers deterministically in server TypeScript (`@azync/cv-renderer`).
- **Browser & PDF Sandbox Isolation (`@azync/browser-sandbox`, `infra/network/`):**
  - Containers run non-root (`10001:10001`), `cap_drop: ALL`, `no-new-privileges:true`, `pids_limit`, `mem_limit`, Chromium sandbox enabled (unsafe flags `--no-sandbox`, `--disable-setuid-sandbox`, `--disable-web-security` rejected), and custom seccomp (`infra/network/seccomp-browser.json`).
  - `egress-policy.json` blocks IPv4/IPv6 loopback, RFC1918, CGNAT, link-local, metadata (`169.254.169.254`, `fd00:ec2::254`, `metadata.google.internal`), `.local`/`.internal`/`.localhost`, service workers, and redirects > `3`. `pdf-renderer` sets `allowOutbound: false`.

---

## 5. Telemetry Redaction, Usage Ledger & Hard Account Deletion

- **Telemetry & Audit:** Pino + `@azync/observability` allowlists log fields, strips raw prompts, CVs, session tokens, passwords, PII, and push tokens, and bounds metric label cardinality. Mandatory `audit_events` writes fail closed (`AUDIT_FAILED`); optional trace/metric sink failures degrade gracefully.
- **Usage Ledger:** Reserves units atomically before provider calls and reconciles `reported`/`estimated`/`unknown` (unknown never recorded as `0`) with `pricingVersion`.
- **Hard Account Deletion & Restore Survival (`apps/api/src/security/deletion-coordinator.ts`):**
  1. Locks `accounts` row, increments `account_epoch`, sets `status = 'deleted'`, scrubs `displayName`/`email`/`slug`, and writes `deletion_ledger` (`in_progress`).
  2. Hard-deletes Better Auth `auth_verification`, `auth_session`, `auth_account`, `auth_user` rows; cancels active `job_runs` (`ACCOUNT_DELETED`); revokes `schedule_definitions` and `device_bindings`; purges all private tenant rows.
  3. Appends HMAC/SHA-256-verified entry to off-host `FileDeletionTombstoneJournal`, purges local/object artifacts, and calls `ProcessorDeletionSink`. Failures mark `reconcile_required` (no false completion).
  4. `deletion_ledger` has **no** FK cascade to `accounts` so tombstones survive DB snapshot/backup restores and block resurrected accounts until reconciled before worker re-enablement.
- **Legal & Store Gates (`O-09`, `P08.15`):** Data retention durations, Vietnam personal data/AI legal review, Google Play in-app/external deletion & Data Safety, Apple account deletion, and production LLM/storage processor rights (`Nghimmo` remains synthetic/dev-only per `O-04`) are gated at `REL-01`.

---

## 6. DevSecOps & CI/CD Controls

- **Private GitHub Free Fallback (`O-12`):** Server-side branch protection is unavailable on private GitHub Free; coding agents work only on feature branches/worktrees with zero production credentials, and the human owner performs PR review, merge to `main`, and manual promotion.
- **CI Security Gates:** Full-SHA-pinned GitHub Actions run Gitleaks secret scanning, OSV-Scanner dependency checks, Trivy container image scans (`infra/docker/.trivyignore`), deterministic authorization/BOLA/RLS/SSRF security suites, and staging-only authorized checks. Zero `pull_request_target` with untrusted code or production self-hosted runners.
