# Engineering Baseline — v0.13 / DC v0.1
| TS | Direction | Status |
|---|---|---|
| 01 | NestJS + TypeScript | confirmed |
| 02 | Independent AI SDK + Azync orchestrator, local file context experiment only | confirmed |
| 03 | Nghimmo synthetic/dev only, Anthropic-compatible candidate | restricted; production unselected |
| 04 | PostgreSQL + Drizzle, pg/drizzle-kit candidates | confirmed |
| 05 | Tavily + permitted ATS + guarded HTTP/Cheerio/JSON-LD + isolated Playwright | confirmed; source rights unverified |
| 06 | pg-boss/Nest worker/domain daily scheduler, transactional fromDrizzle first | confirmed; P04, outbox single fallback |
| 07 | Feature-first MVVM/selective domain, Riverpod, GoRouter, Dio, Freezed/json_serializable | ACCEPTED Candidate A (`O-01`, `S00-12`/`S00-21` dev/synthetic scope) |
| 08 | Better Auth DB sessions + Bearer Flutter | conditional |
| 09 | Server Playwright fixed trusted templates, private storage | conditional; React PDF fallback |
| 10 | FCM + REST-first, SSE optional | conditional; FID compatibility |
| 11 | Native Pino + OTel selective + prom-client + Terminus, PG records | conditional; staged Prom/Grafana |
| 12 | Helmet/Throttler/Zod, scoped roles/capabilities, RLS/AEAD candidates | conditional |
| 13 | Compose-first single VPS, hybrid dev, pnpm, Caddy, GHCR/GitHub | conditional; Nginx fallback |
| 14 | Vitest-first/Jest fallback, Testcontainers, native Flutter tests, OpenAPI/Zod/oasdiff, Poppler/k6 | conditional |

Gates were unrun at this baseline; see `docs/poc/gate-register.json` for current execution. Confirmed direction != exact version or production approval. Node24 LTS, Flutter stable, PG supported major, Ubuntu LTS candidates pin through compatibility. Keep one TS runner, separate Dart lockfile. Alternatives not default: Redis, WebSocket, ClickHouse, Loki, Tempo, full Langfuse, Sentry, Vault, OPA, Kubernetes, Coolify, managed DB, extra DI, offline DB, Pact Broker. Optional tooling only justified by evidence and approved privacy/resource checks.

## Runtime
Flutter → HTTPS reverse proxy → NestJS API → PostgreSQL canonical domain state + pg-boss. Shared backend image can run separate API, scheduler, Agent, documents and notification roles with distinct credentials/resource limits. Browser discovery and trusted PDF renderer isolated processes/images; network enforced, no DB/provider keys, PDF outbound denied. Discovery allowed egress only via policy. External LLM/search/FCM/email/storage adapters scoped; private artifact storage (local dev/CI, S3-compatible prod candidate), authenticated streaming. Durable operations records separate from diagnostics. Private metrics and operator query. No dedicated UI admin. Single node not HA; off-host encrypted backup and independent uptime checks. No production provisioning in Handoff.

## Compatibility and decision gates
Node/Nest/DI/ESM + auth/SDK/Firebase/pg-boss: P10.1/GW/Auth/P04/P06.1. PostgreSQL real transactions, runtime roles and RLS pool fail-closed: P04/P08.3–4. Browser ARM64/AMD64 sandbox: P05/P08.11/P09.2–4. Auth bearer/mobile lifecycle: Auth/F/P06. REST canonical independent of optional SSE. Zod/OpenAPI/Dart drift: P10.4. CI approval plan: P09.14/P10.11. Restore deletion and keys: P08.12/P09.9. Production rights before real data. Proposed 4 vCPU/8GiB benchmark, 2/4 comparator and 8/16 scale-up; not sizing conclusion. Exact versions, budgets, providers, retention, SLO pending.

---

## Sprint 00 Finalized Stack & Gate Reconciliation (S00-21, 2026-12-15 — Synthetic/Dev/Staging Scope; No Production Approval)

Following owner acceptance of all `18/18` mandatory P0 Sprint 00 tasks (`S00-01`–`S00-13`, `S00-15`–`S00-19`, `87` accepted gates: `84` `COMPLETE` + `3` `PARTIAL`) and `S00-21` approval (`2026-12-15T15:11:51+07:00`, Asia/Saigon), the exact tested toolchain and package matrix below is **LOCKED** for dev, GitHub Linux CI, Windows BlueStacks 5 (`Pie64`), and Sprint 01–06 synthetic staging (`paidProviderCalls: 0`, `vpsProcurementExecuted: false`, **no production approval**):

### Locked Toolchain & Package Matrix (`O-01` Candidate A + `O-02`)
| Layer | Locked Tested Versions | Scope |
|---|---|---|
| Runtime & Package Manager | `Node 24.18.0`, `pnpm@11.7.0` | Windows 11 x64 + Linux AMD64 / GitHub CI |
| TypeScript / Test / Lint | `typescript@6.0.3`, `vitest@5.1.2`, `eslint@10.16.0` | Workspace + root unit/security/integration |
| Backend Framework & Validation | `@nestjs/*@12.6.3`, `zod@4.6.7` | `apps/api`, `apps/worker`, `@azync/contracts` |
| Database & Jobs | `postgres:18.7`, `pg@8.23.1`, `drizzle-orm@0.45.4`, `drizzle-kit@0.31.11`, `pg-boss@12.40.1` | `21`-table `FORCE RLS` + `NOBYPASSRLS` roles |
| Auth & Observability | `better-auth@1.7.29`, `pino@10.4.0`, `@opentelemetry/api@1.10.0`, `@opentelemetry/sdk-trace@3.1.1`, `@opentelemetry/exporter-trace-otlp-http@0.301.2` | In-process `@azync/observability` (`sampleRate: 0.1`, `512`-entry cache) |
| Browser & PDF Sandbox | `playwright-core@1.65.2` (inside `node:24.18.0-bookworm-slim` + Chromium + `poppler-utils` + `fonts-dejavu-core`) | Isolated `discovery` & `pdf-renderer` containers |
| Staging Proxy, Load & Scan | `caddy:2-alpine@sha256:003a9780...` (v2.11.9), `grafana/k6:0.55.0@sha256:b24f418f...`, `aquasec/trivy:0.58.1` | Local/CI staging & benchmark harness |
| Mobile (`O-01` Candidate A) | `Flutter 3.47.7` / `Dart ^3.13.5`, `flutter_riverpod@2.6.1`, `go_router@14.8.1`, `dio@5.8.0+1`, `freezed_annotation@3.1.0` / `freezed@4.0.3`, `json_annotation@4.12.0` / `json_serializable@6.15.2`, `flutter_secure_storage@9.2.4` | GitHub Linux CI + Windows BlueStacks 5 `Pie64` (Android 9 / API 28) |

### Deferred Optional Items (`S00-14`, `S00-20`)
- **`S00-14` (`P06.7` — Optional SSE enhancement):** Formally `DEFERRED` (`decision: "DEFERRED"`, `execution: "NOT_RUN"` in `docs/poc/gate-register.json`; `status: "NOT_STARTED"` in `backlog.json`). REST `15s` foreground-only polling (`O-06`) is canonical for Sprint 01–06.
- **`S00-20` (`P07.10`, `P10.14` — Optional specialized tooling comparison):** Formally `DEFERRED` (`decision: "DEFERRED"`, `execution: "NOT_RUN"` in `docs/poc/gate-register.json`; `status: "NOT_STARTED"` in `backlog.json`). In-process `@azync/observability` (`O-11`) and `evals/agent/run-eval.ts` govern Sprint 01–06.

### Carried-Forward Partial Items & `REL-01` Production Gates
- **Carried-forward device/feature checks:** `P05.android_viewer_share` (`S00-10` `PARTIAL`) -> **Sprint 05**; Android 13+ (`API 33+`) runtime `POST_NOTIFICATIONS` permission dialog test (`S00-12`/`S00-13`) -> **pre-`REL-01`**; `P08.16` production VPS `pgBackRest`/PITR restore drill (`S00-19` `PARTIAL`) -> **`REL-01`**.
- **Target deployment baseline (`O-12` `CONDITIONAL`):** Single VPS `4 vCPU / 8 GiB RAM` (Docker Compose + Caddy `2.11.9` + off-host encrypted backups `RPO <= 24h`, `RTO < 4h`); `2 vCPU / 4 GiB` ruled out by `S00-18` `~2.29–2.68` core concurrent load. Paid VPS procurement, public ACME TLS, and live GHCR push remain gated at `REL-01`.
- **Production gates (`PENDING` at `REL-01`: `P08.15`, `P09.14`):** `O-03` (live source rights/budget), `O-04` (production LLM rights — Nghimmo synthetic/dev-only), `O-07` (production SMTP/session SLA), `O-08` (final brand CV templates/fonts/`.svg` master vectors/`BRAND-01..12` manifest/revision limits), `O-09` (legal retention/encrypted field list/live cloud KMS), and `O-10` (live Firebase/`google-services.json`/production FCM TTLs).
