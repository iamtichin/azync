# Engineering Baseline — v0.13 / DC v0.1

> **Authority & Reading Order:** Product scope is governed by Lean MVP (`LP-01`–`LP-12`, `LF-01`–`LF-17`, `LV-01`–`LV-22`) in [docs/sources/ai-career-agent-research-development/pages/36-azync-lean-mvp-scope-and-product-requirements.md](../sources/ai-career-agent-research-development/pages/36-azync-lean-mvp-scope-and-product-requirements.md) and [37-azync-lean-ia-user-flows-and-screen-inventory.md](../sources/ai-career-agent-research-development/pages/37-azync-lean-ia-user-flows-and-screen-inventory.md); technology decisions and owner approvals are governed by [OPEN_DECISIONS.md](../decisions/OPEN_DECISIONS.md) and the `S00-21` reconciliation below. Historical research in `pages/01..35` does not override current Lean scope or approved `S00-21` decisions.

| TS | Direction | Status |
|---|---|---|
| 01 | NestJS + TypeScript | confirmed |
| 02 | Independent AI SDK + Azync orchestrator, local file context experiment only | confirmed |
| 03 | Local-First `llama-server` (`Qwen3-4B-GGUF` `Q4_K_M` on `127.0.0.1:8080`, `D:\local-ai\`) + `.env` OpenAI/Anthropic gateway presets (`Nghimmo` synthetic/dev, `Meta Muse` `api.meta.ai`, CI `synthetic` fake) | CONDITIONAL dev/assignment (`2026-12-28`); production `O-04` unselected (`REL-01`) |
| 04 | PostgreSQL + Drizzle, pg/drizzle-kit candidates | confirmed |
| 05 | Curated VN IT demo feed + public ATS JSON (`Greenhouse`/`Lever`) + guarded HTTP/JSON-LD + on-demand isolated Playwright | CONDITIONAL dev/assignment (`2026-12-28`); production `O-03` unverified (`REL-01`) |
| 06 | pg-boss/Nest worker/domain daily scheduler, transactional fromDrizzle first | confirmed; P04, outbox single fallback |
| 07 | Feature-first MVVM/selective domain, Riverpod, GoRouter, Dio, Freezed/json_serializable | ACCEPTED Candidate A (`O-01`, `S00-12`/`S00-21` dev/synthetic scope) |
| 08 | Better Auth DB sessions + Bearer Flutter | conditional |
| 09 | Server Playwright fixed trusted templates, private storage | conditional; React PDF fallback |
| 10 | FCM + REST-first, SSE optional | conditional (`S00-14`/`P06.7` DEFERRED in `S00-21`); FID compatibility |
| 11 | Native Pino + OTel selective + prom-client + Terminus, PG records | conditional (`S00-20` DEFERRED; `@azync/observability` in-process for Sprint 01–06) |
| 12 | Helmet/Throttler/Zod, scoped roles/capabilities, RLS/AEAD candidates | conditional |
| 13 | Compose-first single VPS, hybrid dev, pnpm, Caddy, GHCR/GitHub | conditional; Nginx fallback |
| 14 | Vitest-first/Jest fallback, Testcontainers, native Flutter tests, OpenAPI/Zod/oasdiff, Poppler/k6 | conditional |

Gates were unrun at the initial DC v0.1 baseline; see [gate-register.json](../poc/gate-register.json) and the `S00-21` reconciliation below for current execution status. Confirmed direction != exact version or production approval. Alternatives not default: Redis, WebSocket, ClickHouse, Loki, Tempo, full Langfuse, Sentry, Vault, OPA, Kubernetes, Coolify, managed DB, extra DI, offline DB, Pact Broker. Optional tooling is only justified by measured evidence and approved privacy/resource checks.

## Runtime Architecture & Trust Boundaries

Azync uses a **modular monolith (`apps/api`) plus durable background worker/scheduler (`apps/worker`)** backed by **PostgreSQL** (`pg-boss` for durable task dispatch, `Drizzle ORM` for canonical domain state).

```
Flutter (Android)
  ──HTTPS──▶ Caddy v2 Edge Proxy (TLS, body/timeout limits, /ops & /metrics blocked)
               ──▶ NestJS API (Better Auth Bearer, Zod validation, ownership/RLS, domain ports)
                     ├──▶ PostgreSQL 18.7 (FORCE RLS, canonical state, pg-boss queue, usage/audit)
                     └──▶ Private Artifact Storage (local dev/CI; S3-compatible prod candidate)
               ▲
               │ (pg-boss job IDs/versions only; no PII/raw payloads in queue)
               ▼
          NestJS Worker / Scheduler
            ├──▶ @azync/ai-runtime (orchestrator, PII-stripped prompts, policy/budget/approval fences, injection firewall)
            │      └──▶ Scoped LLM Gateway (Local llama-server Qwen3-4B 127.0.0.1:8080 default in dev; .env Nghimmo/Muse optional; CI fake; O-04 prod pending)
            ├──▶ Discovery Sandbox (isolated container, non-root, seccomp, egress SSRF policy, NO DB/LLM keys)
            ├──▶ PDF Renderer Sandbox (isolated Chromium + Poppler, NO outbound internet, NO DB/LLM keys)
            └──▶ Notification Dispatcher (canonical in-app DB record first, generic FCM hint)
```

### Trust Boundaries
1. **Mobile / Edge Boundary:** Mobile clients never hold LLM keys, DB credentials, or authoritative quota/permission state. Caddy strips untrusted forwarding headers, enforces request size/timeout limits, and blocks external access to `/ops`, `/internal`, `/metrics`, and deferred SSE routes.
2. **Account Isolation Boundary:** Server-derived `AuthPrincipal` (`auth_session` + `account_epoch` + `deletion_ledger` check) gates every request. PostgreSQL runtime roles (`api_runtime`, `worker_runtime`) operate with `NOBYPASSRLS` and transaction-scoped `app.account_id` (`FORCE ROW LEVEL SECURITY`).
3. **Agent / Untrusted Content Boundary:** External job descriptions, web pages, tool outputs, and model proposals are untrusted data. Deterministic server policy checks identity, ownership, consent/approval versions, schema allowlists, and atomic usage reservations before any external call or commit.
4. **Workload Isolation Boundary:** Untrusted web discovery (`discovery`) and trusted HTML/CSS PDF rendering (`pdf-renderer`) run in separate non-root containers with seccomp profiles and zero DB or LLM credentials. `pdf-renderer` has outbound internet disabled; `discovery` enforces DNS/IPv4/IPv6/redirect/service-worker SSRF rules.

### Component Responsibilities
| Component / Module | Responsibility & Write Ownership |
|---|---|
| `Identity / Consent` (`apps/api/src/auth`, `@azync/security`) | `[IMPLEMENTED S00-11/S01-01]` Better Auth DB sessions + Bearer tokens, email verification/reset, 6-step onboarding checkpoints, consent grants, account epoch & hard deletion (`deletion_ledger`). |
| `Career` (Sprint 02) | One Profile, one active CareerGoal, evidence-based Skills, Projects, Experiences, Education, Links, completeness checklist. Explicit user edits only; no silent Agent/CV writes. |
| `Jobs` (`@azync/job-discovery`, Sprint 02–03) | Shared canonical `job_postings` & `job_sources` (`public_ats_json` + curated VN IT demo feed + JSON-LD/HTML + on-demand Playwright), account-scoped `discovery_runs` & `job_observations`, provenance/expiry/dedup, injection directive quarantine. |
| `Matching & Home` (Sprint 03) | Private `MatchAnalysis` keyed by account + job content hash + profile version (`High/Medium/Low` or explicit `unknown`/`stale`, never fake `%`, PII-stripped `Qwen3-4B` JSON extraction + deterministic `evidenceId` verification) powering `GET /home` (`LS-H01`) and `LS-J02`. |
| `Agent` (`@azync/ai-runtime`, `@azync/jobs`, Sprint 03–04) | Bounded single logical Agent identity, manual `POST /discovery/runs` scan (Sprint 03), daily IANA scheduler (`1` daily + `3` manual/day, `12h` grace) + task-oriented Career Chat (`maxSteps: 3`) in Sprint 04. |
| `Documents` (`@azync/cv-renderer`, Sprint 05–06) | Private `cv_drafts`, immutable `cv_revisions`, `cv_artifacts` (shared 5-slot CV quota, adaptive `missingFactKeys` dynamic forms & Chromium PDF export in Sprint 05), and 5-deliverable sequential micro-prompt `document_kits` in Sprint 06. |
| `Tracker` (Sprint 02 bookmark / Sprint 06 full tracker) | Canonical `SavedJob` (`PUT/DELETE /saved-jobs/:jobId` in Sprint 02) and `ApplicationRecord` (`Sprint 06`) referencing actual submitted CV/Kit revisions; `Applied` only via explicit human confirmation. |
| `Notifications` (`apps/api/src/notifications`, `apps/worker/src/notification`) | `[IMPLEMENTED S00-13/S01-01 API; Sprint 04 LS-N01 UI]` Canonical `notifications`, `device_bindings` + `device_push_claims`, `notification_deliveries` outbox, generic FCM hints, REST recovery delta. |
| `Controls & Operations` (`@azync/security`, `@azync/observability`) | Atomic `usage_reservations`/`usage_events`, `audit_events`, `rate_limit_buckets`, in-process metrics/tracing/health, `OperatorRoleGuard`-protected masked `/ops/diagnostics`. |

## Scope & Precedence Guardrails
- **Lean MVP (`LP-01`–`LP-12`) governs:** Email/password auth, minimal progressive onboarding, one active career goal, provider-independent discovery + permitted web reading, evidence-based matching, daily + manual Agent runs, 2 fixed CV templates + adaptive forms, Job Kit preparation with human-only apply/send, Saved/Applied tracker, 5-tab VI Android app, shared 5-CV quota, protected masked ops lookup.
- **Explicitly deferred / out of Lean:** Google/Guest login, multiple goals, CV import/duplicate, silent Agent profile writes, hourly/weekly schedules, offline viewing, English/iOS release, Kanban, commerce/payments, dedicated Web Admin UI, auto-apply/auto-send.
- **Precedence rules:** Latest explicit owner decision (`OPEN_DECISIONS.md` / `S00-21`) overrides historical Space drafts (`pages/01..35`). Search result snippets are never treated as full JDs.

## Compatibility and Decision Gates
| Compatibility Boundary | Required Evidence & Gate |
|---|---|
| Node `24.18.0` + NestJS `12.6.3` / ESM / Better Auth / pg-boss | `P10.1`, Auth spike, `GW01–14`, `P04`, `P06.1` (`ACCEPTED` in `S00-21` for dev/CI/staging) |
| Drizzle transaction + `pg-boss` transactional enqueue / outbox | `P04` rollback/commit & `fromDrizzle` parity (`ACCEPTED` in `S00-05`) |
| Better Auth Bearer + Flutter `flutter_secure_storage` | Expiry, revocation, verification, reset, account epoch fence (`ACCEPTED` in `S00-11`/`S00-12`) |
| `FORCE RLS` + pooled `NOBYPASSRLS` runtime roles | `P08.3`–`P08.4` fail-closed tenant context (`ACCEPTED` in `S00-02`/`S00-15`, extended to 22 tables in `S01-01`) |
| FCM SDK / FID & Android lifecycle | `P06.1`–`P06.3` synthetic `ACCEPTED` (`S00-13`); real `API 33+` `POST_NOTIFICATIONS` & live FCM `PENDING` (`O-10`) |
| Playwright Chromium + sandbox isolation | `P05`, `P08.11`, `P09.2`–`P09.4` (`ACCEPTED` in `S00-09`/`S00-10`; `P05.android_viewer_share` -> Sprint 05) |
| REST canonical recovery vs optional SSE | REST `15s` polling canonical; `P06.7` (`S00-14`) formally `DEFERRED` |
| Zod / OpenAPI / Dart DTO conformance | `P10.4` contract checks (`ACCEPTED` in `S00-08`/`S00-12`/`S00-13`) |
| Secret isolation vs common backend image | `P08.6`, `P09.4` separate container credentials/networks (`ACCEPTED` in `S00-17`) |
| CI approvals on Private GitHub Free | `O-12` manual human PR review/merge fallback (`ACCEPTED` in `S00-03`) |
| Encrypted off-host backup, deletion ledger & key recovery | `P08.12`, `P09.9` (`ACCEPTED` in `S00-15`/`S00-19`; prod `pgBackRest`/PITR `P08.16` -> `REL-01`) |
| Production rights, legal/KMS, sizing & procurement | `P08.15`, `P09.14`, `O-03`, `O-04`, `O-07`, `O-08`, `O-09`, `O-10`, `O-12` VPS purchase -> `PENDING` at `REL-01` |

---

## Sprint 00 Finalized Stack & Gate Reconciliation (S00-21, 2026-12-15 — Synthetic/Dev/Staging Scope; No Production Approval)

Following owner acceptance of all `18/18` mandatory P0 Sprint 00 tasks (`S00-01`–`S00-13`, `S00-15`–`S00-19`, `87` accepted gates: `84` `COMPLETE` + `3` `PARTIAL`) and `S00-21` approval (`2026-12-15T15:11:51+07:00`, Asia/Saigon), the exact tested toolchain and package matrix below is **LOCKED** for dev, GitHub Linux CI, and Sprint 01–06 synthetic staging (`paidProviderCalls: 0`, `vpsProcurementExecuted: false`, **no production approval**; Windows dev device initially locked on BlueStacks 5 `Pie64` and superseded on `2026-12-28` by owner-approved **MuMu Player 12** Android 15 / API 35):

### Locked Toolchain & Package Matrix (`O-01` Candidate A + `O-02`)
| Layer | Locked Tested Versions | Scope |
|---|---|---|
| Runtime & Package Manager | `Node 24.18.0`, `pnpm@11.7.0` | Windows 11 x64 + Linux AMD64 / GitHub CI |
| TypeScript / Test / Lint | `typescript@6.0.3`, `vitest@5.1.2`, `eslint@10.16.0` | Workspace + root unit/security/integration |
| Backend Framework & Validation | `@nestjs/*@12.6.3`, `zod@4.6.7` | `apps/api`, `apps/worker`, `@azync/contracts` |
| Database & Jobs | `postgres:18.7`, `pg@8.23.1`, `drizzle-orm@0.45.4`, `drizzle-kit@0.31.11`, `pg-boss@12.40.1` | `22`-table `FORCE RLS` (`S01-01` `PR #60`) + `NOBYPASSRLS` roles |
| Local AI Dev Runtime *(Host Binary)* | `llama.cpp` `llama-server` (CUDA on `D:\local-ai\`) + `Qwen3-4B-Q4_K_M.gguf` (`127.0.0.1:8080`, `-np 1 -c 8192 --cache-type-k q8_0 --cache-type-v q8_0 --jinja`) | Local dev & Jan-18 demo (`0` npm deps, `$0` cost); CI uses in-repo `synthetic` fake gateway (`paidProviderCalls: 0`) |
| Auth & Observability | `better-auth@1.7.29`, `pino@10.4.0`, `@opentelemetry/api@1.10.0`, `@opentelemetry/sdk-trace@3.1.1`, `@opentelemetry/exporter-trace-otlp-http@0.301.2` | In-process `@azync/observability` (`sampleRate: 0.1`, `512`-entry cache) |
| Browser & PDF Sandbox | `playwright-core@1.65.2` (inside `node:24.18.0-bookworm-slim` + Chromium + `poppler-utils` + `fonts-dejavu-core`) | Isolated `discovery` & `pdf-renderer` containers |
| Staging Proxy, Load & Scan | `caddy:2-alpine@sha256:003a9780...` (v2.11.9), `grafana/k6:0.55.0@sha256:b24f418f...`, `aquasec/trivy:0.58.1` | Local/CI staging & benchmark harness |
| Mobile (`O-01` Candidate A) | `Flutter 3.47.7` / `Dart ^3.13.5`, `flutter_riverpod@2.6.1`, `go_router@14.8.1`, `dio@5.8.0+1`, `freezed_annotation@3.1.0` / `freezed@4.0.3`, `json_annotation@4.12.0` / `json_serializable@6.15.2`, `flutter_secure_storage@9.2.4` | GitHub Linux CI + Windows **MuMu Player 12** (`6.8.24.0`, Android 15 / API 35; superseding BlueStacks 5 `Pie64` / MEmu API 28 on `2026-12-28`) |

### Deferred Optional Items (`S00-14`, `S00-20`)
- **`S00-14` (`P06.7` — Optional SSE enhancement):** Formally `DEFERRED` (`decision: "DEFERRED"`, `execution: "NOT_RUN"` in `docs/poc/gate-register.json`; `status: "NOT_STARTED"` in `backlog.json`). REST `15s` foreground-only polling (`O-06`) is canonical for Sprint 01–06.
- **`S00-20` (`P07.10`, `P10.14` — Optional specialized tooling comparison):** Formally `DEFERRED` (`decision: "DEFERRED"`, `execution: "NOT_RUN"` in `docs/poc/gate-register.json`; `status: "NOT_STARTED"` in `backlog.json`). In-process `@azync/observability` (`O-11`) and `evals/agent/run-eval.ts` govern Sprint 01–06.

### Carried-Forward Partial Items & `REL-01` Production Gates
- **Carried-forward device/feature checks:** `P05.android_viewer_share` (`S00-10` `PARTIAL`) -> **Sprint 05**; non-mocked Android 13+ (`API 33+`) runtime `POST_NOTIFICATIONS` OS permission dialog & manual TalkBack verification (`S00-12`/`S00-13`, unexercised while `integration_test/app_test.dart` injects `_DeniedPermissionBridge` even on MuMu `API 35`) -> **pre-`REL-01`**; `P08.16` production VPS `pgBackRest`/PITR restore drill (`S00-19` `PARTIAL`) -> **`REL-01`**.
- **Target deployment baseline (`O-12` `CONDITIONAL`):** Single VPS `4 vCPU / 8 GiB RAM` (Docker Compose + Caddy `2.11.9` + off-host encrypted backups `RPO <= 24h`, `RTO < 4h`); `2 vCPU / 4 GiB` ruled out by `S00-18` `~2.29–2.68` core concurrent load. Paid VPS procurement, public ACME TLS, and live GHCR push remain gated at `REL-01`.
- **Production gates (`PENDING` at `REL-01`: `P08.15`, `P09.14`):** `O-03` (live source rights/budget), `O-04` (production LLM rights — Nghimmo synthetic/dev-only), `O-07` (production SMTP/session SLA), `O-08` (final brand CV templates/fonts/`.svg` master vectors/`BRAND-01..12` manifest/revision limits), `O-09` (legal retention/encrypted field list/live cloud KMS), and `O-10` (live Firebase/`google-services.json`/production FCM TTLs).
