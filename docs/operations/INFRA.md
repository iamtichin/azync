# Infrastructure and Operations

> **Authority & Status:** Synchronized with Space Pages `08` (Step 11 & Step 13), `09`, `11`, `40`, and `OPEN_DECISIONS.md` (`S00-16`–`S00-19`, `S00-21`, `O-11`, `O-12`). Covers dev, GitHub Linux CI, and synthetic staging; **paid VPS procurement, public ACME TLS, live GHCR push, and production deployment remain gated at `REL-01` (`vpsProcurementExecuted: false`).**

---

## 1. Monorepo, Local Dev & Worktree Topology

- **Hybrid Toolchain:** Native Flutter/Android SDK (`Flutter 3.47.7` / `Dart ^3.13.5` + Windows **MuMu Player 12** Android 15 / API 35, superseding BlueStacks 5 `Pie64` / MEmu on `2026-12-28`) alongside Docker Compose V2 infrastructure (`postgres:18.7`, isolated browser/PDF sandboxes) and optional native API/worker hot reload (`pnpm` workspace with `Node 24.18.0` / `pnpm@11.7.0`).
- **Worktree Isolation:** Separate Compose project names, ports, PostgreSQL volumes, network names, and fixture seeds per worktree (`infra/scripts/worktree-env.mjs`, `compose-ctl.mjs`). Never share DB volumes across worktrees or run destructive reset commands without a verified synthetic target.
- **Compose Profiles (`infra/docker/`):**
  - `compose.base.yml`: Base PostgreSQL `18.7` service and private bridge network.
  - `compose.dev.yml` / `compose.test.yml`: Local development and automated Testcontainers/Compose integration.
  - `compose.sandbox.yml`: Isolated `discovery` and `pdf-renderer` containers (`browser-sandbox.Dockerfile`, non-root `10001:10001`, seccomp `infra/network/seccomp-browser.json`).
  - `compose.staging.yml`: Full multi-container staging topology (`postgres`, `migrator`, `api`, `worker`, `proxy`) with `cap_drop: ALL`, `no-new-privileges:true`, `pids_limit`, and `mem_limit`.

---

## 2. Runtime Topology & Caddy v2 Edge Proxy

```
Internet / Mobile
  ──:8443 TLS──▶ Caddy v2 (caddy:2-alpine v2.11.9) [azync_edge]
                    ├── blocks /ops, /internal, /metrics (403)
                    ├── blocks /events, /api/events, /sse (404; S00-14 deferred)
                    └── proxies to api:3000
                          │
     ┌────────────────────┴────────────────────┐
     ▼ [azync_edge + azync_data]               ▼ [azync_data (internal: true)]
   api (node:24.18.0-bookworm-slim)          worker (node:24.18.0-bookworm-slim)
     │ (api_runtime role)                      │ (worker_runtime role)
     └────────────────────┬────────────────────┘
                          ▼ [azync_data (internal: true)]
                    postgres:18.7
```

- **Segregated Networks:** `azync_data` is `internal: true` (no external internet). Only `proxy` exposes a public/host port (`127.0.0.1:18443:8443` in staging). `discovery` and `pdf-renderer` run in separate sandbox containers without DB or LLM credentials; `pdf-renderer` denies all outbound internet (`infra/network/egress-policy.json`).
- **Common Backend Image (`infra/docker/backend.Dockerfile`):** Multi-stage build producing `migrator`, `api`, and `worker` targets running as non-root `10001:10001` with `npm`/`corepack`/`esbuild`/`drizzle-kit` stripped from runtime stages and distinct per-process DB role credentials.
- **Caddy v2 Configuration (`infra/proxy/Caddyfile`, Nginx fallback if edge limits unmet):**
  - `admin off`, `read_body 10s`, `read_header 5s`, `write 15s`, `idle 60s`, `request_body max_size 1MB`.
  - Security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `-Server`).
  - Strips untrusted client IP headers (`X-Client-IP`, `CF-Connecting-IP`, `True-Client-IP`, `Fastly-Client-Ip`, `Forwarded`) and sets `X-Forwarded-For`, `X-Real-IP`, `X-Forwarded-Proto`.

---

## 3. Immutable Builds, CI/CD & Controlled Migrations

- **Immutable Artifacts:** CI builds and scans images (`aquasec/trivy:0.58.1`, `infra/docker/.trivyignore`) and promotes tested image digests (`GHCR` at `REL-01`). **Zero `git pull` or on-host builds in production.**
- **Private GitHub Free Fallback (`O-12`):** Human owner reviews PRs, merges to `main`, and performs manual promotion; zero production secrets in CI or coding agents.
- **Controlled Migrations:** Single `migrator` job (`infra/scripts/staging-migrator-entrypoint.mjs`) runs Drizzle domain migrations, Better Auth table alignment, and `pg-boss` schema initialization + `grantPgbossRuntimePrivileges()`. Use expand/contract backward-compatible changes; pause/drain workers before breaking rollouts.
- **Rollback Policy:** Roll back to a compatible previous image digest or apply a reviewed forward fix. **Never** automatically restore a stale DB snapshot on failed deployment.

---

## 4. In-Process Observability & Health (`O-11`, `S00-16`, `S00-18`)

- **In-Process Stack (`@azync/observability`):**
  - **Logging:** Pino structured JSON to stdout with allowlisted fields, safe error serializers, and bounded buffer stats (`dropped`, `sinkFailures`).
  - **Tracing:** `BoundedSanitizingSpanProcessor` (`.unref()` auto-drain, `sampleRate: 0.1` default in staging) propagating trace context across API -> `pg-boss` -> worker.
  - **Metrics:** `LowCardinalityMetricsRegistry` (`512`-entry label cache, Prometheus text format, no `accountId`/`runId`/`URL` labels).
  - **Health:** `GET /health/live` (process liveness; external provider outage does not fail liveness) and `GET /health/ready` (`SELECT 1` DB ping with `3000ms` timeout, `503` `PROVIDER_UNAVAILABLE` in prod if DB unconfigured/down).
- **Protected Operator Diagnostics:** `GET /metrics` and `GET /ops/diagnostics` require `AuthSessionGuard` + `OperatorRoleGuard`, are blocked at Caddy (`403`), and log mandatory `audit_events`. External Prometheus/Grafana/Langfuse/Sentry SaaS (`S00-20`) are `DEFERRED` for Sprint 01–06.

---

## 5. Encrypted Off-Host Backups & Recovery (`S00-19`, `infra/backup/RUNBOOK.md`)

- **Backup Scope & Targets:** Daily encrypted off-host `pg_dump` + roles snapshot + config snapshot + wrapped AEAD keyring + private `cv_artifacts` + `deletion_tombstones` journal, signed with `SignedBackupManifestSchema` (`aes-256-gcm` + per-entry AAD + SHA-256).
  - **Proposed Targets:** `RPO <= 24h`, `RTO < 4h` (verified on synthetic `S00-19` dataset; live `pgBackRest`/WAL PITR drill `P08.16` gated at `REL-01`). VPS snapshots are supplemental only; backup credentials are independent of runtime storage.
- **Fail-Closed Restore Sequence:**
  1. Freeze workers (`AZYNC_WORKER_ENABLED=false`).
  2. Verify manifest, GCM tags, and SHA-256 digests (`infra/scripts/backup-crypto.mjs`).
  3. Provision least-privilege roles (`migrator`, `api_runtime`, `worker_runtime`), restore DB (`pg_restore --no-owner --role=migrator --exit-on-error`), and verify `NOBYPASSRLS` + `FORCE ROW LEVEL SECURITY` on all `RLS_ENABLED_TABLES`.
  4. Unwrap AEAD keyring and verify `cv_artifacts` checksums.
  5. Replay `deletion_tombstones` via `AccountDeletionService.reconcileFromTombstoneJournal()` so deleted accounts and revoked sessions remain blocked.
  6. Mark `RecoveryGateState` `VERIFIED` (`assertWorkerRecoveryGatePassed()`) before re-enabling workers to drain `pg-boss` / `schedule_definitions` / `notification_deliveries`.

---

## 6. VPS Sizing & Resource Baseline (`O-12`, `S00-18`, `S00-21`)

- **Selected Target Baseline (`O-12` `CONDITIONAL`):** Single Linux VPS **`4 vCPU / 8 GiB RAM`** (not HA; independent uptime check + off-host backups required).
  - `2 vCPU / 4 GiB` comparator was **ruled out** by `S00-18` mixed workload benchmarks (`~2.29–2.68` core concurrent API + Chromium RSS load).
  - `8 vCPU / 16 GiB` remains the scale-up comparator if workload grows.
- **Regression Thresholds (`O-13`):** `mixed` API `p95 < 250ms`, telemetry overhead `< 5%`, warm PDF render `< 5000ms` / cold isolated session `< 10000ms`.
- **Procurement Gate (`REL-01`):** Provider/region selection, S3-compatible object storage rights, SMTP provider (`O-07`), and full cost budget (compute, backup, object storage/egress, domain, email, search, LLM, tax) require owner approval at `REL-01`.

---

## 7. Local-First AI Runtime & MuMu Loopback Bridge (Dev / Jan-18 Assignment Scope)

Per [`LOCAL-AI-JAN18`](../decisions/OPEN_DECISIONS.md) and [2026-12-28-local-ai-layer-and-jan18-roadmap-design.md](../superpowers/specs/2026-12-28-local-ai-layer-and-jan18-roadmap-design.md), local Windows development and the `2027-01-18` assignment demo run a zero-cost, zero-egress local GPU inference process alongside Docker PostgreSQL `18.7` and MuMu Player 12:

- **Storage & VRAM Budget (`AMD Ryzen 5 4600H` + `GTX 1650` `4GB` VRAM + `15.36 GiB` RAM):**
  - Store `llama.cpp` CUDA binaries (`D:\local-ai\bin\llama-server.exe`) and GGUF weights (`D:\local-ai\models\Qwen3-4B-Q4_K_M.gguf`, `~2.50 GB`) **exclusively on `D:`** (`C:` has `< 15 GiB` free).
  - Run single-slot quantized inference bound strictly to `127.0.0.1:8080` (`~2.95 GB / 4.00 GB` VRAM, `0` System RAM spill):
    `D:\local-ai\bin\llama-server.exe -m D:\local-ai\models\Qwen3-4B-Q4_K_M.gguf --alias local-qwen3-4b --host 127.0.0.1 --port 8080 -ngl 99 -c 8192 -np 1 --cache-type-k q8_0 --cache-type-v q8_0 --jinja`
  - Keep `discovery-sandbox` Chromium on-demand only (never an always-on headless browser daemon) while Docker Desktop + MuMu Player 12 + `llama-server` share host memory.
- **MuMu Player 12 <-> Host API Loopback Forwarding:**
  - Keep NestJS API bound to `127.0.0.1:3000` (no `0.0.0.0` LAN exposure, `Public` Windows Firewall enabled) and bridge MuMu Player 12 over ADB loopback:
    `adb -s 127.0.0.1:16384 reverse tcp:3000 tcp:3000`
- **CI Separation:** GitHub Actions Linux CI never downloads `.gguf` weights or starts `llama-server`; CI defaults to `AZYNC_AI_PROVIDER=synthetic` (`paidProviderCalls: 0`).
