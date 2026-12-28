# Open decisions — owner gates
| O | Question / resolution point |
|---|---|
| O-01 | Explicit Step07 choice before dependent mobile implementation. Candidate A Riverpod + GoRouter + Dio + selective MVVM; BLoC/Cubit fallback. Native harness first allowed. — **ACCEPTED (`Candidate A`, Step 07 dev/synthetic scope, `2026-12-07`; reconciled `S00-21` `2026-12-15`)** |
| O-02 | Exact toolchain and package versions from tested combination, not guessed latest — **ACCEPTED (`dev/synthetic/staging scope`, `2026-12-01`–`2026-12-15`; locked in `BASELINE.md` via `S00-21`)** |
| O-03 | Permitted source rights, fields, coverage, search budget before live discovery — **PENDING (gated at `REL-01`; `S00-07` synthetic `127.0.0.1` only, `paidProviderCalls: 0`)** |
| O-04 | Production LLM/provider privacy/rights, identity/capability; Nghimmo always synthetic-only — **PENDING (gated at `REL-01`; `Nghimmo` remains synthetic/dev-only, `paidProviderCalls: 0`)** |
| O-05 | Freshness/dedup/matching rubric/corpus and thresholds before measured tests — **CONDITIONAL (`S00-21`, `2026-12-15`: evidence-based `High/Medium/Low` or `unknown` when evidence missing, DB-only pull-to-refresh; live corpus/calibration `PENDING (gated at REL-01)`)** |
| O-06 | Exact CV quota, run/token/tool/time caps, polling, missed schedule grace — **CONDITIONAL (`S00-21`, `2026-12-15`: `5` shared CV slots, `1` daily scheduled + `3` manual `Run Now`/day, `120s` job timeout, `12h` grace, `15s` foreground-only REST polling)** |
| O-07 | Auth verification/recovery provider, expiry/revocation/session policy — **PENDING (gated at `REL-01`; `S00-11` Better Auth + `FakeAuthMailer` synthetic-only)** |
| O-08 | Two fixed templates/names/layouts/fonts/licenses/assets/revision limits — **CONDITIONAL / PARTIAL (`2026-12-17`: Official AZ Vector Logo System `v1.2` Option C `ACCEPTED` in `docs/design/logo-system/`; final CV PDF brand templates/revision limits & `BRAND-01..12` store signoff `PENDING (gated at REL-01)`)** |
| O-09 | Legal/privacy retention/deletion, encryption fields and KMS/key lifecycle — **PENDING (gated at `REL-01`; `S00-15`/`S00-19` `LocalSyntheticKmsAdapter` + `21`-table `FORCE RLS` synthetic-only)** |
| O-10 | FCM identifier/TTL/binding lifecycle, optional SSE — **PENDING (gated at `REL-01`; `S00-13` `FakeCapturingPushSink` + REST recovery synthetic-only; optional SSE `S00-14`/`P06.7` `DEFERRED`)** |
| O-11 | Operator access, trace backend, optional telemetry, audit retention — **CONDITIONAL (`S00-21`, `2026-12-15`: in-process `@azync/observability` + `OperatorRoleGuard` `/metrics` & `/ops/diagnostics` for Sprint 01–06; external SaaS/OTLP collector `PENDING (gated at REL-01)`)** |
| O-12 | VPS/region/storage/network, RPO/RTO, budget, GitHub visibility/plan — **CONDITIONAL (`2026-12-02` + `S00-21` `2026-12-15`: Private GitHub Free + manual merge `ACCEPTED`; single VPS `4 vCPU / 8 GiB` + Caddy `2.11.9` + `RPO<=24h`/`RTO<4h` baseline selected; paid VPS procurement/ACME/GHCR push `PENDING (gated at REL-01)`, `vpsProcurementExecuted: false`)** |
| O-13 | Test corpus, coverage/device matrix and benchmark thresholds — **CONDITIONAL (`S00-21`, `2026-12-15`: `mixed p95 < 250ms`, telemetry `< 5%`, warm PDF `< 5000ms`/cold `< 10000ms` on Linux CI + Windows dev emulator [BlueStacks 5 `Pie64` superseded `2026-12-28` -> MuMu Player 12 Android 15 / API 35]; `P05.android_viewer_share` -> Sprint 05, non-mocked `API 33+` `POST_NOTIFICATIONS` & `P08.16` prod PITR -> pre-`REL-01`/`REL-01`)** |
| O-14 | Sprint effort, capacity and 3–4 month feasibility; proposed plan, review after foundation — **CONDITIONAL (`S00-21`, `2026-12-15`: Sprint 01 vertical slice approved — Entry/Session/Design System/Onboarding `LP-01`,`LP-09`/`LV-01`,`LV-20`,`LV-21`; sprint-by-sprint estimation, no fixed 3–4 month promise)** |

Record decision ID, options, owner, date, rationale, evidence, consequences, linked task and update affected specs. Status PENDING/CONDITIONAL/ACCEPTED/REJECTED/DEFERRED. No automatic approval. ADR template: context; constraints; options; decision/status; compatibility evidence; rollback; impacted contracts/tests; owner approval. Candidate not approved until documented human decision. O-01 may be resolved by accepting conditional candidate, then F tests; no need to pretend PoC succeeded.

---

## O-02 — Tested Development/Synthetic Toolchain and Package Versions

- **Decision ID:** `O-02`
- **Owner:** Human Owner (`"những công nghệ đã qua kiểm tra tôi duyệt nhé"` — approving technologies that have been tested)
- **Date:** `2026-12-01` (Asia/Saigon)
- **Status:** `ACCEPTED` (development/synthetic toolchain & package version selection only; S00-01 gate/task acceptance was recorded separately later on 2026-12-01 in [owner-acceptance.md](../../poc-results/S00-01/owner-acceptance.md))
- **Linked Task:** [`S00-01`](../sprints/sprint-00/tasks/S00-01.md) (with follow-up implementation in `S00-02` for Drizzle Kit/DB roles/persistence and `S00-03` for GitHub Linux CI)

### Context & Constraints
- `S00-01` bootstrapped a minimal `pnpm` monorepo (`apps/api`, `apps/worker`) and Android-only Flutter SDK harness (`apps/mobile`) without Step 07 architecture dependencies, database migrations, or active CI.
- Prior owner directions (`2026-12-01`) selected **LDPlayer 9** as the Windows Android development/test device, permanently removed **macOS ARM64** from the active project target matrix, and excluded **API 36 quick-boot** from active `S00-01` scope (retaining historical stall logs without turning them into a pass).

### Options
1. **Option A (Selected):** Accept the exact tested development/synthetic toolchain and package versions verified in `S00-01` across their respective tested hosts.
2. **Option B:** Defer `O-02` until `S00-02` (Drizzle Kit migrations/roles) and `S00-03` (GitHub Linux CI) are completed.
3. **Option C:** Adopt unpinned/latest versions or switch to a Jest fallback (unnecessary because Vitest `5.1.2` passed implicit NestJS DI and metadata checks).

### Decision & Approved Versions (Development / Synthetic Scope Only)
| Layer | Exact Tested Versions | Tested Hosts / Scope |
|---|---|---|
| Node.js / pnpm | Node `24.18.0` LTS (`.node-version` `24.18.0`, `engines.node` `>=24.18.0 <25`), `pnpm@11.7.0` (`packageManager`) | Windows 11 x64 (`10.0.26200`), Linux AMD64 (`node:24.18.0-bookworm-slim`) |
| TypeScript / Unit & HTTP Test | `typescript@6.0.3`, `vitest@5.1.2`, `@types/node@24.19.4`, `supertest@7.3.2`, `@types/supertest@7.2.1` | Windows 11 x64, Linux AMD64 (`node:24.18.0-bookworm-slim`) |
| NestJS Runtime | `@nestjs/common@12.6.3`, `@nestjs/core@12.6.3`, `@nestjs/platform-express@12.6.3`, `@nestjs/testing@12.6.3`, `reflect-metadata@0.2.2`, `rxjs@7.8.2` | Windows 11 x64, Linux AMD64 (`node:24.18.0-bookworm-slim`) |
| Flutter / Dart / Lints | Flutter `3.47.7` stable (`abaf9c5237`, pinned in `apps/mobile/pubspec.yaml`, checked by `tools/check-flutter-version.mjs`), Dart `^3.13.5` (`3.13.5` tested), `flutter_lints@6.0.0` | Windows 11 x64 (version check, analyze, widget, debug APK, device integration); Linux AMD64 disposable container (`pub get`, analyze, widget `1/1`, debug APK build only) |
| Android Build & Windows Device | Android SDK `36.1.0`, JDK `17.0.20`, AGP `9.1.0`, Gradle `9.3.1` (`-Xmx2G -XX:MaxMetaspaceSize=1G -XX:ReservedCodeCacheSize=512m`), **LDPlayer 9** (`9.5.48.0`, Android 9 / API 28 x64, selected Windows Android device), cold-boot API 36 `x86_64` emulator | Windows 11 x64 only (no Linux Android device/emulator integration tested) |
| PostgreSQL / Driver / ORM | `postgres:18.7` (`Debian 18.7-1.pgdg13+5`), `pg@8.23.1`, `drizzle-orm@0.45.4` | Linux AMD64 Docker (`29.9.3`) disposable synthetic containers only; `pg` and `drizzle-orm` are not yet added to workspace `package.json`/`pnpm-lock.yaml` |

### Rationale
The exact combination above passed Windows x64 and Linux AMD64 workspace/NestJS/ESM/Flutter build checks, Windows LDPlayer 9 and cold-boot API 36 Android integration, and synthetic `postgres:18.7` + `pg@8.23.1` + `drizzle-orm@0.45.4` runtime connect/rollback/commit/typed-read smoke without requiring a Jest fallback.

### Compatibility Evidence
- [S00-01 foundation report](../../poc-results/S00-01/report.md)
- [Environment fingerprint](../../poc-results/S00-01/environment.json) and [metrics](../../poc-results/S00-01/metrics.json)
- [Linux AMD64 Node/ESM log](../../poc-results/S00-01/logs/linux-amd64-node-redacted.txt)
- [Linux AMD64 Flutter/Android build log](../../poc-results/S00-01/logs/linux-amd64-flutter-android-redacted.txt)
- [PostgreSQL 18.7 container log](../../poc-results/S00-01/logs/postgres-18-7-redacted.txt) and [pg/Drizzle smoke log](../../poc-results/S00-01/logs/pg-drizzle-smoke-redacted.txt)
- [LDPlayer 9 log](../../poc-results/S00-01/logs/ldplayer-connectivity-redacted.txt) and [Android cold-boot log](../../poc-results/S00-01/logs/android-cold-boot-redacted.txt)

### Scope & Explicit Limits
1. **Separate decision:** O-02 approved versions only. The owner subsequently accepted `P09.1`, `P09.2`, `P10.1`, `P10.3` and marked `S00-01` `DONE` on 2026-12-01 ([owner decision](../../poc-results/S00-01/owner-acceptance.md)); `S00-02` is unblocked, while `S00-03` still requires S00-02 acceptance.
2. **No Drizzle Kit migration validation:** `drizzle-kit` schema generation/migration execution has not been tested (`S00-02` scope).
3. **No production database/auth/SSL/roles/persistence approval:** Synthetic single-container smoke only; production DB roles, SSL, pooling, backup/persistence, and auth are not approved (`S00-02` / later tasks).
4. **No real CI approval:** GitHub Linux CI workflows and action SHAs are not yet created or tested (`S00-03` scope). No Linux Android device/emulator runtime was tested.
5. **No Step 07 mobile architecture approval:** `O-01` remains `PENDING`; `apps/mobile` contains no Step 07 packages.
6. **Host coverage & historical failures:** Packages tested on a single host/environment are not claimed cross-platform tested (e.g., `pg`/`drizzle-orm` tested in Linux Docker only; Android device integration tested on Windows LDPlayer 9 and cold-boot API 36 only). Historical failed evidence (including API 36 quick-boot stall) remains preserved and is not converted to a pass.

### Consequences & Impacted Specs / Contracts / Tests
- Unblocks version selection for `S00-01` closure review.
- `S00-02` will add `pg@8.23.1`, `drizzle-orm@0.45.4`, and tested `drizzle-kit` into workspace manifests/lockfile when implementing migrations, roles, and persistence.
- `S00-03` will install these exact pinned versions in GitHub Linux CI.

### Rollback
Revert the `O-02` approval record in `docs/decisions/OPEN_DECISIONS.md` and aligned wording in `poc-results/S00-01/{report.md,results.json}` and `docs/execution/*`, or supersede with a new decision record if `S00-02`/`S00-03` uncovers an incompatibility.

### Owner Approval
- **Approved by:** Owner (`2026-12-01`, Asia/Saigon) — exact tested development/synthetic technologies and versions only, subject to all explicit limits above.
- **S00-02 Follow-Up Addendum (`2026-12-02T04:00+07:00`, Asia/Saigon):** Following owner acceptance of `S00-02` ([owner-acceptance.md](../../poc-results/S00-02/owner-acceptance.md)), the exact-pinned `S00-02` database/test dependencies (`drizzle-kit@0.31.11`, `@types/pg@8.23.1`, `zod@4.6.7`, `testcontainers@12.2.2`, `@testcontainers/postgresql@12.2.2` alongside `postgres:18.7`, `pg@8.23.1`, `drizzle-orm@0.45.4` in `pnpm-lock.yaml`) are **ACCEPTED** for development/synthetic scope on Windows 11 x64 + Docker Desktop `29.9.3` / Compose `v5.7.0`. GitHub Linux CI execution (`S00-03`), selective RLS (`S00-15`), production DB/SSL/backup readiness, and Step 07 (`O-01`) remain separate pending approvals.
- **S00-03 Follow-Up Addendum (`2026-12-02T15:39+07:00`, Asia/Saigon):** Following owner acceptance of `S00-03` ([owner-acceptance.md](../../poc-results/S00-03/owner-acceptance.md)), the exact-pinned `S00-03` ESLint devDependencies (`eslint@10.16.0`, `@eslint/js@10.0.1`, `typescript-eslint@8.74.0`, `globals@17.14.0`) and scoped `pnpm-workspace.yaml` dev overrides (`@esbuild-kit/core-utils>esbuild: 0.25.12`, `archiver-utils>glob: >=13.0.7` resolving `15.0.0`, `glob>minimatch: >=11.0.10` resolving `11.0.10` in `pnpm-lock.yaml`) are **ACCEPTED** for development/CI scope on Windows 11 x64 and GitHub-hosted `ubuntu-latest` PR runners (`iamtichin/azync#23`). `O-01`, `O-03`–`O-11`, `O-12` VPS/budget/RPO/RTO, and `O-13`–`O-14` remain separate pending owner decisions.
- **S00-04 Follow-Up Addendum (`2026-12-03T13:26+07:00`, Asia/Saigon):** Following owner acceptance of `S00-04` ([owner-acceptance.md](../../poc-results/S00-04/owner-acceptance.md)), the exact-pinned `S00-04` telemetry and policy dependencies (`pino@10.4.0`, `@opentelemetry/api@1.10.0`, `@opentelemetry/core@3.1.1`, `@opentelemetry/resources@3.1.1`, `@opentelemetry/sdk-trace@3.1.1`, `@opentelemetry/exporter-trace-otlp-http@0.301.2` in `pnpm-lock.yaml`) are **ACCEPTED** for development/CI/synthetic scope on Windows 11 x64 + Testcontainers `postgres:18.7` and GitHub-hosted `ubuntu-latest` PR runners (`iamtichin/azync#25`). Production OTLP deployment, alerting (`S00-16`), operator auth (`S00-11`), selective RLS (`S00-15`), `O-01`, and `O-03`–`O-14` remain separate downstream decisions.
- **S00-09 Follow-Up Addendum (`2026-12-03T14:00+07:00`, Asia/Saigon):** Following owner acceptance of `S00-09` ([owner-acceptance.md](../../poc-results/S00-09/owner-acceptance.md)), the exact-pinned `S00-09` browser sandbox package (`playwright-core@1.65.2`, 0 transitive runtime deps in `pnpm-lock.yaml`) and sandbox base image (`node:24.18.0-bookworm-slim` + Debian `chromium` in `infra/docker/browser-sandbox.Dockerfile`) are **ACCEPTED** for development/CI/synthetic sandbox scope (`iamtichin/azync#26`). Live discovery/source-rights (`S00-07`, `O-03`, `O-04`), PDF template styling (`S00-10`, `O-08`), staging proxy (`S00-17`), and `O-01` remain separate downstream decisions.
- **S00-05 Follow-Up Addendum (`2026-12-03T16:22+07:00`, Asia/Saigon):** Following owner acceptance of `S00-05` ([owner-acceptance.md](../../poc-results/S00-05/owner-acceptance.md)), the exact-pinned `S00-05` durable job queue package (`pg-boss@12.40.1` alongside Node `24.18.0`, `pg@8.23.1`, `@opentelemetry/api@1.10.0` in `pnpm-lock.yaml`) is **ACCEPTED** for development/CI/synthetic scope on Windows 11 x64 + Testcontainers `postgres:18.7` and GitHub-hosted `ubuntu-latest` PR runners (`iamtichin/azync#28`, merged `7e7b84a`). Production deployment sizing (`O-12`), selective RLS (`S00-15`), HTTP `Throttler` wiring, and `O-01` remain separate downstream decisions.
- **S00-06 Follow-Up Addendum (`2026-12-04T02:41+07:00`, Asia/Saigon):** Following owner acceptance of `S00-06` ([owner-acceptance.md](../../poc-results/S00-06/owner-acceptance.md)), the `@azync/ai-runtime` gateway runtime (`packages/ai-runtime/`, **0 new external npm dependencies**; Node `24.18.0` built-in `fetch`/SSE + `zod@4.6.7`, `@azync/security`, `@azync/observability` in `pnpm-lock.yaml`) is **ACCEPTED** for development/CI/synthetic scope (`iamtichin/azync#30`, merged `58d1b7b`). Live LLM provider rights/credentials/real user data (`O-04`) and production deployment remain separate unapproved downstream decisions.
- **S00-11 Follow-Up Addendum (`2026-12-04T13:59+07:00`, Asia/Saigon):** Following owner acceptance of `S00-11` ([owner-acceptance.md](../../poc-results/S00-11/owner-acceptance.md)), the exact-pinned `S00-11` authentication package (`better-auth@1.7.29`, plus direct `zod@4.6.7` in `apps/api/package.json` and `pnpm-lock.yaml`) is **ACCEPTED** for development/CI/synthetic scope on Windows 11 x64 + Testcontainers `postgres:18.7` and GitHub-hosted `ubuntu-latest` PR runners (`iamtichin/azync#32`, merged `e690045`). `O-07` production email delivery and session/TTL policies, distributed multi-instance rate limiting, and `S00-12` Flutter secure token storage (`O-01`) remain separate downstream decisions.
- **S00-08 Follow-Up Addendum (`2026-12-04T16:01+07:00`, Asia/Saigon):** Following owner acceptance of `S00-08` ([owner-acceptance.md](../../poc-results/S00-08/owner-acceptance.md)), `@azync/contracts` (`packages/contracts/`, **0 new external npm dependencies**; reusing `zod@4.6.7`, `typescript@6.0.3`, `vitest@5.1.2` in `pnpm-lock.yaml`), `evals/agent/run-eval.ts` (`pnpm eval:agent`), and the `@azync/ai-runtime` orchestrator (`packages/ai-runtime/src/orchestrator/`) are **ACCEPTED** for development/CI/synthetic scope (`iamtichin/azync#34`, merged `1cdf201`). Live LLM provider rights/credentials (`O-04`) and integrated platform evaluation (`S00-16`) remain separate downstream decisions.
- **S00-10 Follow-Up Addendum (`2026-12-05T04:46+07:00`, Asia/Saigon):** Following owner acceptance of `S00-10` ([owner-acceptance.md](../../poc-results/S00-10/owner-acceptance.md)), `@azync/cv-renderer` (`packages/cv-renderer/`, **0 new external npm dependencies**; reusing `zod@4.6.7`, `typescript@6.0.3`, `vitest@5.1.2` in `pnpm-lock.yaml`), `apps/worker/src/documents/cv-render-worker.ts`, Drizzle migration `0005_abnormal_doctor_faustus.sql`, and Debian `poppler-utils` + `fonts-dejavu-core` inside `infra/docker/browser-sandbox.Dockerfile` are **ACCEPTED** for development/CI/synthetic scope (`iamtichin/azync#37`, merged `d705d32`). `O-08` (final brand templates/fonts/licenses/revision limits), S3-compatible storage adapter, and `P05.android_viewer_share` (`S00-12`/`S00-13`, `O-01`) remain separate downstream decisions.
- **S00-07 Follow-Up Addendum (`2026-12-05T16:28+07:00`, Asia/Saigon):** Following owner acceptance of `S00-07` ([owner-acceptance.md](../../poc-results/S00-07/owner-acceptance.md)), `@azync/job-discovery` (`packages/job-discovery/`, **0 new external npm dependencies**; reusing Node `24.18.0` built-ins, `zod@4.6.7`, `typescript@6.0.3`, `vitest@5.1.2` in `pnpm-lock.yaml`) and Drizzle migration `0006_perpetual_princess_powerful.sql` (`job_sources`, `discovery_runs`, `job_postings`, `job_observations`) are **ACCEPTED** for development/CI/synthetic scope (`iamtichin/azync#39`, merged `b67d511`). `O-03` (live permitted source rights/budgets) and `O-05` (freshness/dedup/matching thresholds) remain separate unapproved downstream decisions.
- **S00-15 Follow-Up Addendum (`2026-12-09T02:35+07:00`, Asia/Saigon):** Following owner acceptance of `S00-15` ([owner-acceptance.md](../../poc-results/S00-15/owner-acceptance.md)), `@azync/security` AEAD + KMS envelope DEK wrapping (`packages/security/src/aead.ts`, **0 new external npm dependencies**; reusing Node `24.18.0` `node:crypto`/`node:fs/promises` + `zod@4.6.7`), Drizzle migration `0007_gorgeous_sumo.sql` (`accounts.account_epoch`, `account_encrypted_payloads`, `deletion_ledger`, `18`-table `FORCE ROW LEVEL SECURITY`), and `AccountDeletionService` + `FileDeletionTombstoneJournal` (`apps/api/src/security/deletion-coordinator.ts`) are **ACCEPTED** for development/CI/synthetic scope (`iamtichin/azync#42`, merged `964f0dc`). `O-09` (production legal retention, encrypted field list, live KMS/key lifecycle) and `S00-19` (`pgBackRest`/PITR restore drill) remain separate unapproved downstream decisions.
- **S00-12 Follow-Up Addendum (`2026-12-09T04:36+07:00`, Asia/Saigon):** Following owner acceptance of `S00-12` ([owner-acceptance.md](../../poc-results/S00-12/owner-acceptance.md)), the exact-pinned Candidate A mobile packages in `apps/mobile/pubspec.yaml` and `apps/mobile/pubspec.lock` (`Flutter 3.47.7` / Dart `^3.13.5`, `flutter_riverpod@2.6.1`, `go_router@14.8.1`, `dio@5.8.0+1`, `freezed_annotation@3.1.0`, `json_annotation@4.12.0`, `flutter_secure_storage@9.2.4`, `flutter_lints@6.0.0`, `build_runner@2.17.1`, `freezed@4.0.3`, `json_serializable@6.15.2`) and standardized Windows BlueStacks 5 (`Pie64`, `127.0.0.1:5555`) dev workflow (`PR #44` `af89e27`, `tools/bluestacks-dev.mjs`, `apps/mobile/android/gradle.properties`) are **ACCEPTED** for development/CI/synthetic scope (`PR #41` `ca212f1` + `PR #45` `87453ea`). Upgrading `InMemoryTaskStateStore` (`F05`) to encrypted local storage (`flutter_secure_storage@9.2.4`), `API 33+` runtime `POST_NOTIFICATIONS` testing (`P10.13`), and push provider selection (`O-10` / Firebase test project later) remain downstream (`S00-13`+).
- **S00-13 Follow-Up Addendum (`2026-12-10T19:58+07:00`, Asia/Saigon):** Following owner acceptance of `S00-13` ([owner-acceptance.md](../../poc-results/S00-13/owner-acceptance.md)), the `S00-13` notification & REST recovery runtime (`apps/api/src/notifications/`, `apps/worker/src/notification/`, `packages/contracts/src/notifications.ts`, Drizzle migration `0008_dark_toad_men.sql`, **0 new external npm or pubspec dependencies** — workspace `@azync/contracts` links in `pnpm-lock.yaml` and pinned `flutter_secure_storage@9.2.4` reuse in `apps/mobile` only) is **ACCEPTED** for development/CI/synthetic scope (`iamtichin/azync#48`, merged `dc42c06`). Live Firebase / `google-services.json`, `API 33+` runtime `POST_NOTIFICATIONS` permission dialog testing, production TTL/poll/retry limits, and optional SSE (`O-10`) remain separate unapproved downstream decisions.
- **S00-16 Follow-Up Addendum (`2026-12-13T04:16+07:00`, Asia/Saigon):** Following owner acceptance of `S00-16` ([owner-acceptance.md](../../poc-results/S00-16/owner-acceptance.md)), the `S00-16` observability & integrated acceptance implementation (`packages/observability/src/{metrics,alerts,health}.ts`, `apps/api/src/observability/{health.controller,operator.guard,ops.controller}.ts`, `apps/worker/src/observability-probe.ts`, **0 new external npm dependencies** — reusing Node `24.18.0`, `@nestjs/common@12.6.3`, `zod@4.6.7`, and existing workspace packages) is **ACCEPTED** for development/CI/synthetic scope (`iamtichin/azync#50`, merged `18dd09a`). External Prometheus/Grafana SaaS scraping, OTLP collector deployment, and production alert routing (`O-11`) remain separate unapproved downstream decisions; global unscoped aggregate reads under `FORCE ROW LEVEL SECURITY` are tracked for Step 3 pre-`S00-18` `SECURITY DEFINER` cleanup.
- **S00-17 Follow-Up Addendum (`2026-12-13T04:16+07:00`, Asia/Saigon):** Following owner acceptance of `S00-17` ([owner-acceptance.md](../../poc-results/S00-17/owner-acceptance.md)), the `S00-17` staging proxy & immutable build proof (`infra/docker/{backend.Dockerfile,proxy.Dockerfile,compose.staging.yml,.trivyignore}`, `infra/proxy/Caddyfile`, `infra/scripts/staging-*.mjs`, `.github/workflows/security.yml` `staging-image-proof`, **0 new external npm dependencies**; pinned `caddy:2-alpine` v2.11.9 & `aquasec/trivy:0.58.1` / `trivy-action@ed142fd...`) is **ACCEPTED** for local/CI synthetic staging proof scope (`iamtichin/azync#51`, merged `9cd2ccc`, `pushExecuted: false`). Live GHCR publish, public ACME TLS, VPS firewall/sizing (`O-12`), and `S00-19` backup/PITR restore remain separate downstream decisions; `HOST` env cleanup, direct `apps/api` `drizzle-orm` declaration, and pinned Caddy digest + `.trivyignore` `exp:` expiry are tracked for Step 3 pre-`S00-18` hardening.
- **S00-18 Follow-Up Addendum (`2026-12-15T14:36+07:00`, Asia/Saigon):** Following owner acceptance of `S00-18` ([owner-acceptance.md](../../poc-results/S00-18/owner-acceptance.md)), the `S00-18` mixed workload benchmark & `P07.9` observability hardening (`infra/monitoring/*`, `infra/scripts/benchmark-*.mjs`, `tests/performance/*.js`, `@azync/observability` auto-drain/sampling/label-cache, `apps/api` HTTP metrics/tracing middleware, **0 new external npm dependencies**; pinned Docker `grafana/k6:0.55.0@sha256:b24f418fc99a26dd57904c952c03bfaf79462be18508acc45aafa07ff68e7df2`, `paidProviderCalls: 0`, `vpsProcurementExecuted: false`) is **ACCEPTED** for synthetic PoC sizing/benchmark scope (`iamtichin/azync#54` merged `86a6f0e` + `iamtichin/azync#56` merged `46e15b9`). `O-11` external Prometheus/Grafana SaaS scraping, `O-12` VPS procurement (`4vCPU/8GiB` candidate vs `2/4` & `8/16`), and `O-13` production SLA thresholds remain separate downstream owner decisions.
- **S00-19 Follow-Up Addendum (`2026-12-15T14:36+07:00`, Asia/Saigon):** Following owner acceptance of `S00-19` ([owner-acceptance.md](../../poc-results/S00-19/owner-acceptance.md)), the `S00-19` encrypted off-host backup & lost-host restore drill (`infra/backup/RUNBOOK.md`, `infra/scripts/backup-*.mjs`, `tests/resilience/*`, **0 new external npm dependencies**; reusing Node `24.18.0` `node:crypto`/`node:zlib`, cached `postgres:18.7`, `@azync/{database,security,jobs}`, `better-auth`) is **ACCEPTED** for synthetic PoC scope (`iamtichin/azync#55` merged `03636c7`, `paidProviderCalls: 0`). `O-09` legal retention & live KMS lifecycle, `O-12` production RPO/RTO SLA approval, and `REL-01` production `pgBackRest`/PITR restore drill remain separate downstream owner decisions.

---

## O-12 (Partial — GitHub Visibility/Plan Fallback) — Private GitHub Free + Manual Merge/Promotion Fallback

- **Decision ID:** `O-12` (GitHub visibility/plan slice only; VPS/region/storage/network/RPO/RTO/budget remain `PENDING`)
- **Owner:** Human Owner (`2026-12-02T13:59+07:00`, Asia/Saigon)
- **Status:** `CONDITIONAL` (GitHub Private Free fallback **ACCEPTED** for Sprint 00 / `S00-03`; VPS/budget/RPO/RTO remain `PENDING` for `S00-18`/`S00-19`)
- **Linked Task:** [`S00-03`](../sprints/sprint-00/tasks/S00-03.md)

### Context & Constraints
- `gh repo view iamtichin/azync` confirmed a **private GitHub Free** repository (`visibility: PRIVATE`, Actions enabled).
- `gh api repos/iamtichin/azync/branches/main/protection` returned HTTP `403` (`Upgrade to GitHub Pro or make this repository public to enable this feature`). Server-side GitHub branch protection and required status checks are unavailable on private GitHub Free repositories.

### Decision & Controls
- Keep `iamtichin/azync` as a **Private GitHub Free** repository and apply the fallback policy in [CI_SPEC.md](../engineering/CI_SPEC.md) and [SECURITY.md](../security/SECURITY.md):
  1. Never claim server-side protected `main` enforcement while on private GitHub Free.
  2. Keep production credentials completely out of CI workflows and coding agents (`0` prod secrets, synthetic/fake providers only).
  3. Restrict coding agents to local/feature-branch work; human owner performs PR review, merge, and any later promotion manually.
- **S00-03 PR Verification Authorization (`2026-12-02T13:59+07:00`):** Owner explicitly authorized pushing `feat/s00-03-ci-evidence` (and base branch `feat/s00-02-pg-harness` as needed, without pushing directly to `main`) and opening a PR on `iamtichin/azync` to demonstrate meaningful pass/fail GitHub Actions CI checks using synthetic data only.

### Rollback
Upgrade `iamtichin/azync` to GitHub Pro (or change visibility only after owner privacy/security review) to enable server-side branch protection on `main`, and update `O-12` accordingly.

---

## O-01 — Step 07 Mobile Architecture Selection (`Candidate A`)

- **Decision ID:** `O-01`
- **Owner:** Human Owner (`"tôi chốt O-01 nhé và bash cho agy thứ 2 chạy s00 12"`, `2026-12-07T07:43+07:00`, Asia/Saigon)
- **Status:** `ACCEPTED` (Candidate A approved for Step 07 mobile architecture & `S00-12` development/synthetic implementation; production telemetry/FCM/release decisions `O-10`, `O-11`, `O-13` remain `PENDING` downstream)
- **Linked Task:** [`S00-12`](../sprints/sprint-00/tasks/S00-12.md)

### Options Considered
1. **Candidate A (Selected):** Feature-first selective MVVM + `Riverpod` + `GoRouter` + `Dio` + `Freezed` / `json_serializable` (+ `flutter_secure_storage` for `P08.7`, pinned in `apps/mobile/pubspec.lock`).
2. **Candidate B (Fallback, not selected):** `BLoC` / `Cubit`.

### Scope & Controls
- Unblocks dependent Flutter architecture and `F01`–`F10`, `P08.7`, `P10.3`, `P10.4`, `P10.7`, `P10.13` implementation in `apps/mobile/` on `feat/s00-12-mobile-arch` (`D:\azync-s00-12`).
- Keep synthetic-only backends/fixtures (`paidProviderCalls: 0`, zero live production endpoints/credentials), preserve Flutter `3.47.7` / Dart `^3.13.5` toolchain pin (`O-02`), and keep any missing physical/emulator Android device checks transparently `BLOCKED` (`GATES.md`, `S00-12.md`).

### Rollback
Revert `apps/mobile/` to the bare SDK harness commit (`9c3c1a1`), mark `O-01` `PENDING`, or switch to Candidate B (`BLoC/Cubit`) in a dedicated ADR/PR if `F01`–`F10` uncovers blocking framework limitations.

---

## S00-21 — Sprint 00 Feasibility Review, Architecture Finalization & O-03–O-14 Disposition

- **Decision ID:** `S00-21` (reconciling `O-01`–`O-14`)
- **Owner:** Human Owner (`"tôi đồng ý, hoàn tất s00-21, trước khi khởi tạo task của srpint 01, tiến hành phân tích sâu trong Azync_Final_Handoff, trong đó có tất cả những gì bạn cần, có logo,...."`, `2026-12-15T15:11:51+07:00`, Asia/Saigon)
- **Status:** `ACCEPTED` (for Sprint 00 exit, Sprint 01–06 dev/CI/synthetic staging architecture, and `S00-14`/`S00-20` deferral; **zero production approval** — `REL-01` remains `NOT_STARTED` and `PENDING`)
- **Linked Task:** [`S00-21`](../sprints/sprint-00/tasks/S00-21.md) (PR onto `main` from `feat/s00-21-feasibility-finalization`)

### Context & Constraints
- All `18/18` mandatory P0 Sprint 00 tasks (`S00-01`–`S00-13`, `S00-15`–`S00-19`) are `DONE` / `ACCEPTED` on `main` (`7503e58`) with `87` accepted PoC gates (`84` `COMPLETE` + `3` `PARTIAL`).
- All Sprint 00 proofs ran with `paidProviderCalls: 0`, `vpsProcurementExecuted: false`, `pushExecuted: false`, and synthetic-only fixtures (`seed: 20261201`/`20261204`/`20261205`).
- Owner explicitly directed completing `S00-21` first, then performing a deep review of the local ignored `Azync_Final_Handoff/` archive before initializing Sprint 01 task cards.

### Options
1. **Option A (Selected):** Lock the exact tested Sprint 00 stack (`O-01`, `O-02`) and Lean MVP operational/sizing/observability/regression rules (`O-05`, `O-06`, `O-11`, `O-12`, `O-13`, `O-14`) as `ACCEPTED`/`CONDITIONAL` for Sprint 01–06 dev/CI/synthetic staging; formally mark optional `S00-14` (`P06.7`) and `S00-20` (`P07.10`, `P10.14`) as `DEFERRED`; and isolate all live provider rights, real-data legal/KMS, production branding, and paid VPS procurement (`O-03`, `O-04`, `O-07`, `O-08`, `O-09`, `O-10`, plus `O-12` procurement) as `PENDING (gated at REL-01)`.
2. **Option B (Rejected):** Block Sprint 01 until live provider contracts, paid VPS procurement, and external observability SaaS are provisioned now (violates Lean MVP staged gating and zero-unapproved-spend rules).

### Decision & O-01–O-14 Disposition
1. **`O-01` & `O-02` (`ACCEPTED` — Dev/CI/Synthetic Staging Scope):**
   - Lock the exact tested Sprint 00 version matrix recorded in [BASELINE.md](../architecture/BASELINE.md#sprint-00-finalized-stack--gate-reconciliation-s00-21-2026-12-15--syntheticdevstaging-scope-no-production-approval) (`Node 24.18.0`, `pnpm@11.7.0`, `typescript@6.0.3`, `vitest@5.1.2`, `@nestjs/*@12.6.3`, `postgres:18.7`, `drizzle-orm@0.45.4`, `pg-boss@12.40.1`, `better-auth@1.7.29`, `pino@10.4.0`, `@opentelemetry/*`, `playwright-core@1.65.2`, `caddy:2-alpine` v2.11.9, `grafana/k6:0.55.0`, `aquasec/trivy:0.58.1`, `Flutter 3.47.7` / `Dart ^3.13.5`, `flutter_riverpod@2.6.1`, `go_router@14.8.1`, `dio@5.8.0+1`, `freezed@4.0.3`, `flutter_secure_storage@9.2.4`, BlueStacks 5 `Pie64`).
   - Formally mark optional gates `P06.7` (`S00-14` optional SSE) and `P07.10`, `P10.14` (`S00-20` optional specialized tooling) as `"decision": "DEFERRED"` (`"execution": "NOT_RUN"`) in `docs/poc/gate-register.json`, while keeping `S00-14`, `S00-20`, and `REL-01` `"status": "NOT_STARTED"` in `backlog.json`/`backlog.csv`.
2. **`O-05` (`CONDITIONAL` — Match Tiers & DB-Only Pull-to-Refresh):**
   - Evidence-based `High / Medium / Low` match tier only when sufficient verified Profile evidence exists; missing evidence returns `unknown` (never fake mismatch `%`).
   - Jobs pull-to-refresh queries canonical PostgreSQL DB only (never triggers external discovery). Live production corpus/threshold calibration remains `PENDING (gated at REL-01)`.
3. **`O-06` (`CONDITIONAL` — Lean MVP Operational Budgets for Sprint 01–06):**
   - **`5` shared CV slots** (counting standalone CVs and Application Kit CVs), **`1` daily scheduled discovery run + up to `3` manual `Run Now` runs/day**, background worker job timeout `120s`, missed-schedule coalescing grace `12h`, foreground-only single-flight REST polling `15s` (stopping immediately on hidden/background/terminal/account-switch).
4. **`O-13` (`CONDITIONAL` — Regression Thresholds & Carried-Forward Android Checks):**
   - Lock regression thresholds from `S00-10`/`S00-18`: `mixed` API `p95 < 250ms`, telemetry instrumentation overhead `< 5%`, warm PDF render `< 5000ms` / cold isolated session `< 10000ms`, zero sensitive leak / cross-account read / duplicate logical commit / fabricated JD on GitHub Linux CI + Windows BlueStacks 5 (`Pie64`, Android 9 / API 28).
5. **`O-12` (`CONDITIONAL` — Target Deployment Sizing; `$0` Spent Now):**
   - Private GitHub Free + manual human PR review/merge remains `ACCEPTED`.
   - Select **single VPS `4 vCPU / 8 GiB RAM`** (Docker Compose + digest-pinned Caddy `2.11.9` TLS + encrypted off-host backups targeting **`RPO <= 24h`, `RTO < 4h`**) as target deployment baseline, ruling out `2 vCPU / 4 GiB` due to `~2.29–2.68` core concurrent API + Chromium load measured in `S00-18`. Paid VPS procurement, region selection, public ACME TLS, and live GHCR push remain `PENDING (gated at REL-01)` (`vpsProcurementExecuted: false`).
6. **`O-11` (`CONDITIONAL` — In-Process Observability for Sprint 01–06):**
   - Use in-process `@azync/observability` (native Pino redaction, `.unref()` auto-draining `BoundedSanitizingSpanProcessor` at `10%` `sampleRate`, `512`-entry cached `LowCardinalityMetricsRegistry`, `/health/live` + `/health/ready`, and `OperatorRoleGuard`-protected `/metrics` & masked `/ops/diagnostics` writing mandatory `audit_events`) without external Prometheus/Grafana/Langfuse/Sentry SaaS during Sprint 01–06.
7. **`O-03`, `O-04`, `O-07`, `O-08`, `O-09`, `O-10` (`PENDING` — Gated at `REL-01`):**
   - Live source rights/search budget (`O-03`), production LLM provider rights/privacy (`O-04`, Nghimmo remains synthetic/dev-only), production SMTP/email & final session SLA (`O-07`), final brand CV templates/font licenses/revision limits (`O-08`), legal retention/production encrypted field list/live cloud KMS (`O-09`), and live Firebase/`google-services.json`/production FCM TTLs (`O-10`) remain explicitly `PENDING` at `REL-01` (`P08.15`, `P09.14`).
   - Brand asset boundary: `DESIGN_HANDOFF.md` `Modern Intelligence` token hierarchy (`Be Vietnam Pro`, `4pt/8pt` rhythm, `16` radius, tonal surfaces, pure white `#FFFFFF` Light / AMOLED `#000000` Dark) is ready for Sprint 01, with Page 22 approved robot glyph visual reference (`1254×1254` RGBA PNG in local ignored handoff archive) identified as dev visual reference while production `.svg` master vectors, Android adaptive launcher layers, and `BRAND-01..12` production manifest remain gated before `REL-01`.
8. **`O-14` (`CONDITIONAL` — Sprint 01 Vertical Slice Approved):**
   - Approve Sprint 01 vertical slice (**Entry, Session, Design System & Minimal Progressive Onboarding** — `LP-01`, `LP-09`; `LV-01`, `LV-20`, `LV-21`): Better Auth session/entry/recovery + `GET /me` + `PATCH /onboarding` (skip + checkpoint, zero auto-AI) + logout device-binding revocation + account deletion (`AccountDeletionService`), `Modern Intelligence` Flutter design system + 5-destination root shell (`Home`, `Jobs`, elevated center `Agent`, `Workspace`, `Profile`), and screens `LS-E01`, `LS-E02`, `LS-E03` (`E03..E03F` progressive onboarding), `LS-E04`, `LS-P06`. Estimate effort sprint-by-sprint without promising a fixed 3–4 month completion date.

### Compatibility Evidence
- `18/18` mandatory P0 Sprint 00 tasks (`S00-01`–`S00-13`, `S00-15`–`S00-19`) `DONE` / `ACCEPTED` on `main` (`7503e58`).
- `docs/poc/gate-register.json`: `84` `COMPLETE/ACCEPTED`, `3` `PARTIAL/ACCEPTED`, `3` `NOT_RUN/DEFERRED` (`P06.7`, `P07.10`, `P10.14`), `2` `NOT_RUN/PENDING` (`P08.15`, `P09.14`).
- Key PoC reports: [S00-10](../../poc-results/S00-10/report.md), [S00-12](../../poc-results/S00-12/report.md), [S00-13](../../poc-results/S00-13/report.md), [S00-16](../../poc-results/S00-16/report.md), [S00-17](../../poc-results/S00-17/report.md), [S00-18](../../poc-results/S00-18/report.md), [S00-19](../../poc-results/S00-19/report.md).

### Carried-Forward Partial / Device & Release Boundaries
- **`P05.android_viewer_share` (`S00-10` `PARTIAL`):** Android PDF preview/share intent verification carried forward to **Sprint 05**.
- **Android 13+ (`API 33+`) runtime `POST_NOTIFICATIONS` permission dialog (`S00-12`/`S00-13`):** Tested via `_FakePermissionBridge` in host widget tests; real `API 33+` device/emulator runtime dialog test carried forward to **pre-`REL-01`**.
- **`P08.16` production `pgBackRest`/PITR restore drill (`S00-19` `PARTIAL`):** Synthetic lost-host restore passed; live VPS `pgBackRest`/PITR drill carried forward to **`REL-01`**.

### Consequences & Impacted Specs
- Unblocks Sprint 00 exit (`EXIT_GATE.md`) and Sprint 01 architectural readiness after owner PR merge and deep `Azync_Final_Handoff/` review.
- Updates `docs/architecture/BASELINE.md`, `docs/poc/gate-register.json`, `docs/sprints/sprint-00/{EXIT_GATE.md,BACKLOG.md,backlog.csv,backlog.json,tasks/S00-14.md,tasks/S00-20.md,tasks/S00-21.md}`, and `docs/execution/{CURRENT_TASK.md,PROJECT_STATUS.md,HANDOFF.md}`.

### Rollback
Revert the `S00-21` PR commit on `feat/s00-21-feasibility-finalization` (documentation/governance files only; `0` runtime/lockfile changes), restoring `S00-21` to `NOT_STARTED` and `P06.7`/`P07.10`/`P10.14` to `PENDING`.

### Owner Approval
- **Approved by:** Human Owner (`2026-12-15T15:11:51+07:00`, Asia/Saigon) — all 5 `S00-21` decision items approved (`poc-results/S00-21/owner-acceptance.md`); merged onto `main` via PR `#58` (`a794ad4`).
- **Official Brand & Logo System Addendum (`O-08` Brand Mark Slice — `2026-12-17T13:59+07:00`, Asia/Saigon):** Human Owner approved (`"okay tôi đồng ý nhé cho bộ logo này vào design chính thức nhé"`) **Azync Brand & Logo System `v1.2` (Option C — Crisp Sharp Geometric AZ Master)** in [docs/design/logo-system/README.md](../design/logo-system/README.md) and [DESIGN_HANDOFF.md](../design/DESIGN_HANDOFF.md) as the official vector logo suite (`25` SVG masters across `01-monogram/`, `02-app-icons/`, `03-lockups/` + `#6F2FE2` / `#B065FB` / `#222330` brand palette, paired with the Page 22 Robot Mascot for `A01`/`E03D` Agent surfaces and bundled offline SIL OFL `Be Vietnam Pro` UI fonts for Sprint 01+). Final CV PDF brand template layouts/revision limits (`O-08` document slice) and Google Play store-release compliance (`BRAND-01..12`) remain `PENDING` at `REL-01`.
- **Windows Android Emulator Addendum (`O-02` / `O-13` Local Dev Device — `2026-12-28T08:10+07:00`, Asia/Saigon):** Human Owner selected **MuMu Player 12** (`"tôi chốt dùng mumu player nhé"`, `MuMuPlayer 6.8.24.0` at `D:\MuMuPlayerGlobal`, Android 15 / API 35, `x86_64`, loopback `127.0.0.1:16384` and `127.0.0.1:5555`) as the primary local Windows Android development/test device for Sprint 02+ (superseding BlueStacks 5 `Pie64` and MEmu Player `API 28`; `0` CI/release requirement). Host checks on `2026-12-28` verified Docker Desktop `29.9.3` / WSL 2 (`HypervisorPresent=True`) coexistence, active `Public` Windows Firewall enabled, strictly loopback listeners, `mobile:bs:smoke -- --device 127.0.0.1:16384` (`0` crashes), and `mobile:bs:test -- --device 127.0.0.1:16384` (`1/1` PASS). Non-mocked `API 33+` OS `POST_NOTIFICATIONS` permission dialog & manual TalkBack verification remain carried forward pre-`REL-01` (`app_test.dart` injects `_DeniedPermissionBridge`).
