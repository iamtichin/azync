# Engineering Baseline — v0.13 / DC v0.1
| TS | Direction | Status |
|---|---|---|
| 01 | NestJS + TypeScript | confirmed |
| 02 | Independent AI SDK + Azync orchestrator, local file context experiment only | confirmed |
| 03 | Nghimmo synthetic/dev only, Anthropic-compatible candidate | restricted; production unselected |
| 04 | PostgreSQL + Drizzle, pg/drizzle-kit candidates | confirmed |
| 05 | Tavily + permitted ATS + guarded HTTP/Cheerio/JSON-LD + isolated Playwright | confirmed; source rights unverified |
| 06 | pg-boss/Nest worker/domain daily scheduler, transactional fromDrizzle first | confirmed; P04, outbox single fallback |
| 07 | Feature-first MVVM/selective domain, Riverpod, GoRouter, Dio, Freezed/json_serializable | PENDING owner, F01–10 |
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
