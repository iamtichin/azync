# Master PoC Execution Index (`92` Gates)

Source authority: Space [Page 08 Technical Research](../sources/ai-career-agent-research-development/pages/08-technical-research.md) and [Page 42 Master PoC & Acceptance Register](../sources/ai-career-agent-research-development/pages/42-azync-master-poc-and-acceptance-register.md). Live machine-readable status is tracked in [gate-register.json](gate-register.json) and [S00-21 Report](../../poc-results/S00-21/report.md).

> **Sprint 00 Summary (`92` total gates):** `84` `COMPLETE / ACCEPTED`, `3` `PARTIAL / ACCEPTED` (`P05`, `F05`, `P08.16`), `3` `NOT_RUN / DEFERRED` (`P06.7`, `P07.10`, `P10.14`), and `2` `NOT_RUN / PENDING` (`P08.15`, `P09.14` at `REL-01`). All Sprint 00 passes are on **synthetic/isolated fixtures** (`paidProviderCalls: 0`); they do not certify production rights, live provider SLA, or public release.

---

## 1. Core Feasibility & Gateway / Mobile / Auth Gates (`P01`–`P05`, `AUTH`, `GW01`–`GW14`, `F01`–`F10`)

| Gate | Experiment / Subcriteria & Pass/Fail Thresholds (Pages 08 & 42) | Task(s) | Status (`exec / decision`) |
|---|---|---|---|
| `P01` | Approved 5-role/location query matrix (`IT` Intern/Fresher); measure annotated relevance, unique active yield, coverage, and cost; permissions/budgets preapproved; no fabricated coverage. Fallback: compare Exa/Firecrawl or direct ATS. | `S00-07` | `COMPLETE / ACCEPTED` |
| `P02` | Approved 100-URL reference sample, permitted ATS/JSON-LD/HTTP/isolated Playwright; proposed `>=80%` read success on eligible URLs, `>=90%` annotated field accuracy, `100%` provenance, `0` fabricated JD; blocked/missing reported separately. | `S00-07` | `COMPLETE / ACCEPTED` |
| `P03` | Paired Profile/JD fixtures (adequate/missing/conflicting evidence), dynamic forms, skip/edit, malformed schema & injection; `0` unsupported controls/silent writes/fabricated facts; deterministic safety pass + human-reviewed usefulness rubric. | `S00-08` | `COMPLETE / ACCEPTED` |
| `P04` | Real PG `18.7` + `pg-boss` + Drizzle (`Q01`–`Q10`): rollback enqueue, duplicate occurrence/manual overlap, restart/timezone/missed, crash before/after commit & lease expiry, wait/resume/stale approval, pause/revoke fence, timeout/quota/retry, bounded concurrency, file recovery/cross-account isolation, backup/migration. `0` duplicate logical commits or revoked calls/commits. Fallback: single outbox dispatcher. | `S00-05` | `COMPLETE / ACCEPTED` |
| `P05` | Two fixed templates, VI glyphs/fonts/reading order, long/missing sections, JD-tailored kit, same-revision preview/export checksum, Android viewer/share (`BLOCKED` -> Sprint 05), isolated Chromium, concurrent render/crash/duplicate/storage failure/ownership/revoke/deletion/injection/CI. `0` missing glyphs/clipping/unauthorized/duplicate. Fallback: React PDF. | `S00-10` | `PARTIAL / ACCEPTED` |
| `AUTH` | Better Auth Nest mounted routes, DB sessions & Drizzle, Bearer transport Flutter, secure storage/expiry/revocation/account switch/reset/verification, negative integration/security tests. Production SMTP/session policies gated at `REL-01` (`O-07`). | `S00-11` | `COMPLETE / ACCEPTED` |
| `GW01` | Basic text generation; record safe request/response, model version, fixture, usage & limits. Synthetic only; Nghimmo dev/synthetic-only regardless of API pass. | `S00-06` | `COMPLETE / ACCEPTED` |
| `GW02` | System message handling; safe request/response & usage recorded. | `S00-06` | `COMPLETE / ACCEPTED` |
| `GW03` | Single tool call; schema & boundary checks. | `S00-06` | `COMPLETE / ACCEPTED` |
| `GW04` | Multi-step tool loop; bounded steps & state integrity. | `S00-06` | `COMPLETE / ACCEPTED` |
| `GW05` | Structured schema output; Zod validation & malformed rejection. | `S00-06` | `COMPLETE / ACCEPTED` |
| `GW06` | Dynamic form generation; context-dependent questions & schema registry. | `S00-06` | `COMPLETE / ACCEPTED` |
| `GW07` | SSE streaming; chunk framing & usage capture. | `S00-06` | `COMPLETE / ACCEPTED` |
| `GW08` | Usage accounting; reported vs estimated vs `unknown` (never `0`). | `S00-06` | `COMPLETE / ACCEPTED` |
| `GW09` | Model aliases/capabilities routing; fixed baseline, no unapproved Opus/CLI. | `S00-06` | `COMPLETE / ACCEPTED` |
| `GW10` | Timeouts & error mapping; no auto-fallback on auth/quota errors. | `S00-06` | `COMPLETE / ACCEPTED` |
| `GW11` | Concurrency; bounded parallel synthetic requests. | `S00-06` | `COMPLETE / ACCEPTED` |
| `GW12` | Compaction/context window handling; minimal safe projection. | `S00-06` | `COMPLETE / ACCEPTED` |
| `GW13` | Quota accounting; reservation & reconciliation without double-count. | `S00-06` | `COMPLETE / ACCEPTED` |
| `GW14` | Privacy/permission boundary; synthetic-only enforcement (does not grant production rights). | `S00-06` | `COMPLETE / ACCEPTED` |
| `F01` | Riverpod provider overrides/fakes (`O-01` Candidate A locked in `S00-21`). | `S00-12` | `COMPLETE / ACCEPTED` |
| `F02` | GoRouter `StatefulShellRoute` 5 nested stacks, predictive back & authorized deep links. | `S00-12` | `COMPLETE / ACCEPTED` |
| `F03` | Account switch & logout epoch fence discarding late responses. | `S00-12` | `COMPLETE / ACCEPTED` |
| `F04` | Dynamic form registry: valid, unknown field safe skip, skip/stop, stale revision rejection. | `S00-12` | `COMPLETE / ACCEPTED` |
| `F05` | Task kill/resume (`PARTIAL` in `S00-12` due to RAM-only `InMemoryTaskStateStore`; upgraded in `S00-13` encrypted store). | `S00-12` | `PARTIAL / ACCEPTED` |
| `F06` | Optional SSE split UTF-8/duplicate/disconnect decoder (`S00-12` decoder unit-tested; `S00-14` live SSE deferred). | `S00-12, S00-14` | `COMPLETE / ACCEPTED` |
| `F07` | Hidden tab & background polling lifecycle stop/resume. | `S00-12` | `COMPLETE / ACCEPTED` |
| `F08` | Session concurrency & `Idempotency-Key` write deduplication. | `S00-12` | `COMPLETE / ACCEPTED` |
| `F09` | VI localization, Light/Dark themes, OS text scaling & native controls. | `S00-12` | `COMPLETE / ACCEPTED` |
| `F10` | Android dependency resolver, `build_runner` codegen & debug APK build. | `S00-12` | `COMPLETE / ACCEPTED` |

---

## 2. Notifications (`P06`), Observability (`P07`), Security (`P08`), Infra (`P09`) & Quality (`P10`)

| Gate | Experiment / Subcriteria & Pass/Fail Thresholds (Pages 08 & 42) | Task(s) | Status (`exec / decision`) |
|---|---|---|---|
| `P06.1` | FCM/FID FlutterFire/Admin/Node `24` compatibility & register/unregister/reinstall. | `S00-13` | `COMPLETE / ACCEPTED` |
| `P06.2` | Android foreground/background/terminated, permission denied & force-stop limitations. | `S00-13` | `COMPLETE / ACCEPTED` |
| `P06.3` | Binding ownership, logout/switch, multi-device, stale/invalid registration & deletion cleanup. | `S00-13` | `COMPLETE / ACCEPTED` |
| `P06.4` | Transactional enqueue or single outbox, retry/jitter, crash recovery & dedup (`0` duplicate canonical records). | `S00-13` | `COMPLETE / ACCEPTED` |
| `P06.5` | Generic notification payload, private reads, authorized deep link & expired session handling. | `S00-13` | `COMPLETE / ACCEPTED` |
| `P06.6` | REST durable recovery, foreground polling lifecycle (`15s`) & `0` duplicate task creation. | `S00-13` | `COMPLETE / ACCEPTED` |
| `P06.7` | Optional SSE cross-process checkpoint, reconnect, UTF-8, sequence & proxy tests (`15s` REST polling governs). | `S00-14` | `NOT_RUN / DEFERRED` |
| `P06.8` | Mixed workload queue lag, DB connections, RSS & API latency (`p95 < 5s` synthetic normal target). | `S00-18` | `COMPLETE / ACCEPTED` |
| `P07.1` | Structured Pino logging, request/run/task/attempt correlation & safe error serializers. | `S00-04` | `COMPLETE / ACCEPTED` |
| `P07.2` | Privacy redaction across logs, traces, breadcrumbs, artifacts & CI (`0` secret/PII leaks). | `S00-04` | `COMPLETE / ACCEPTED` |
| `P07.3` | Cross-process API -> `pg-boss` -> worker -> provider OTel trace context propagation (`100%` instrumented paths). | `S00-04` | `COMPLETE / ACCEPTED` |
| `P07.4` | Usage ledger reservation, missing/`unknown` usage (never `0`), retries & reconciliation. | `S00-04` | `COMPLETE / ACCEPTED` |
| `P07.5` | Audit durability, atomic commit, protected masked operator query (`/ops/diagnostics`) & deletion. | `S00-04` | `COMPLETE / ACCEPTED` |
| `P07.6` | Terminus `/health/live` & `/health/ready`, low-cardinality metrics, queue lag & scheduler heartbeat alerts. | `S00-16` | `COMPLETE / ACCEPTED` |
| `P07.7` | Synthetic AI eval (`pnpm eval:agent`) & deterministic policy regression (`0` fabricated claims/policy bypass). | `S00-08, S00-16` | `COMPLETE / ACCEPTED` |
| `P07.8` | Telemetry sink failure resilience, bounded buffers & zero unsafe side effects. | `S00-04, S00-16` | `COMPLETE / ACCEPTED` |
| `P07.9` | CPU/RAM/disk/WAL & mixed workload monitoring overhead (`<5%` API latency overhead target). | `S00-18` | `COMPLETE / ACCEPTED` |
| `P07.10` | Optional Langfuse/Phoenix/Sentry compatibility & privacy evaluation. | `S00-20` | `NOT_RUN / DEFERRED` |
| `P08.1` | Auth/session, ownership/BOLA & property-level authorization. | `S00-11` | `COMPLETE / ACCEPTED` |
| `P08.2` | Rate limits (`Throttler`), body limits & durable PG budget abuse resistance. | `S00-05` | `COMPLETE / ACCEPTED` |
| `P08.3` | PostgreSQL role isolation (`migrator`, `api_runtime`, `worker_runtime`, `operator`; no runtime superuser). | `S00-02` | `COMPLETE / ACCEPTED` |
| `P08.4` | Selective `FORCE ROW LEVEL SECURITY`, pool/rollback fail-closed tenant context. | `S00-15` | `COMPLETE / ACCEPTED` |
| `P08.5` | Standard AEAD (`AES-256-GCM`) envelope encryption, key rotation & encrypted backup/recovery. | `S00-15` | `COMPLETE / ACCEPTED` |
| `P08.6` | Environment, service & CI secret isolation (`0` canary/secret leaks). | `S00-02` | `COMPLETE / ACCEPTED` |
| `P08.7` | Mobile `flutter_secure_storage`, backup exclusion (`allowBackup=false`), cache & logout clear. | `S00-12` | `COMPLETE / ACCEPTED` |
| `P08.8` | Agent capability allowlist & forbidden action enforcement (no auto-apply/send/shell/SQL). | `S00-08` | `COMPLETE / ACCEPTED` |
| `P08.9` | Indirect prompt injection resistance across form, tool & memory inputs. | `S00-08` | `COMPLETE / ACCEPTED` |
| `P08.10` | Consent & approval version fencing (`VERSION_CONFLICT`) and immediate revocation. | `S00-05, S00-15` | `COMPLETE / ACCEPTED` |
| `P08.11` | SSRF prevention (IPv4/IPv6/DNS/redirect) & non-root seccomp browser/renderer isolation. | `S00-09` | `COMPLETE / ACCEPTED` |
| `P08.12` | Account deletion purge across DB, artifacts, processors & backup tombstone reconciliation. | `S00-15` | `COMPLETE / ACCEPTED` |
| `P08.13` | Telemetry privacy, redaction & private operator access. | `S00-04` | `COMPLETE / ACCEPTED` |
| `P08.14` | Supply chain & CI hardening (SHA-pinned actions, `contents: read`, Gitleaks/OSV/Trivy). | `S00-03` | `COMPLETE / ACCEPTED` |
| `P08.15` | Production provider rights/privacy & legal release review (VN PDPL/AI law, store Data Safety). | `REL-01` | `NOT_RUN / PENDING` |
| `P08.16` | Incident containment & recovery drill (`PARTIAL`: synthetic `S00-19` drill `PASS`; prod `pgBackRest`/PITR gated at `REL-01`). | `S00-19, REL-01` | `PARTIAL / ACCEPTED` |
| `P09.1` | Clean clone bootstrap & pinned toolchain (`Node 24.18.0`, `pnpm 11.7.0`, `Flutter 3.47.7`). | `S00-01` | `COMPLETE / ACCEPTED` |
| `P09.2` | Windows/Linux target compatibility (macOS target removed `2026-12-01`). | `S00-01` | `COMPLETE / ACCEPTED` |
| `P09.3` | Compose V2 lifecycle, persistence & graceful shutdown. | `S00-02` | `COMPLETE / ACCEPTED` |
| `P09.4` | Private Docker networks, discovery egress policy & renderer outbound-deny (`internal: true`). | `S00-09` | `COMPLETE / ACCEPTED` |
| `P09.5` | Worktree DB, ports, Compose project & migration isolation. | `S00-02` | `COMPLETE / ACCEPTED` |
| `P09.6` | GitHub CI meaningful backend, mobile, integration & security checks. | `S00-03` | `COMPLETE / ACCEPTED` |
| `P09.7` | Immutable image digest, provenance & Trivy scan. | `S00-17` | `COMPLETE / ACCEPTED` |
| `P09.8` | Caddy `2.11.9` TLS/proxy limits, private routes & optional SSE proxy behavior. | `S00-17` | `COMPLETE / ACCEPTED` |
| `P09.9` | Encrypted off-host backup/restore, artifacts, keys & deletion tombstone reconciliation (`RPO <= 24h`, `RTO < 4h`). | `S00-19` | `COMPLETE / ACCEPTED` |
| `P09.10` | Controlled migration & staging smoke tests. | `S00-17` | `COMPLETE / ACCEPTED` |
| `P09.11` | Compatible image rollback (`v2 -> v1`) & zero-duplicate queue recovery. | `S00-17, S00-19` | `COMPLETE / ACCEPTED` |
| `P09.12` | Mixed workload resource & latency benchmark (`4 vCPU / 8 GiB` baseline, `mixed` `p95 < 250ms`). | `S00-18` | `COMPLETE / ACCEPTED` |
| `P09.13` | Infrastructure & provider budget validation before procurement. | `S00-18` | `COMPLETE / ACCEPTED` |
| `P09.14` | Scoped production credentials & human-controlled production promotion. | `REL-01` | `NOT_RUN / PENDING` |
| `P10.1` | Vitest `5.1.2` / NestJS DI / decorators / ESM / production build parity. | `S00-01` | `COMPLETE / ACCEPTED` |
| `P10.2` | Real `postgres:18.7` Testcontainers harness, migrations & suite isolation. | `S00-02` | `COMPLETE / ACCEPTED` |
| `P10.3` | Flutter `flutter_test` / `integration_test` harness (verified on Windows, Linux & BlueStacks Pie64). | `S00-01, S00-12` | `COMPLETE / ACCEPTED` |
| `P10.4` | Contract drift detection across `@azync/contracts`, fixtures & Dart DTOs. | `S00-12, S00-16` | `COMPLETE / ACCEPTED` |
| `P10.5` | Real orchestrator with scripted model/tool/stream/usage harness. | `S00-08` | `COMPLETE / ACCEPTED` |
| `P10.6` | Versioned fixtures, deterministic seeds & clock injection. | `S00-02` | `COMPLETE / ACCEPTED` |
| `P10.7` | Reviewed dual-OS golden PNG baselines (`0%` tolerance) & reference environment. | `S00-12, S00-16` | `COMPLETE / ACCEPTED` |
| `P10.8` | Actual PDF text/fonts/layout validation via Poppler (`B-17` Option B thresholds). | `S00-10` | `COMPLETE / ACCEPTED` |
| `P10.9` | `grafana/k6:0.55.0` workload, threshold & dropped-iteration harness. | `S00-18` | `COMPLETE / ACCEPTED` |
| `P10.10` | Fault injection, worker crash & lease recovery harness. | `S00-05` | `COMPLETE / ACCEPTED` |
| `P10.11` | Required CI checks & dependency-aware affected mapper (`scripts/check-affected.mjs`). | `S00-03` | `COMPLETE / ACCEPTED` |
| `P10.12` | Evidence schema, link & secret-leak validator (`tools/validate_evidence.mjs`). | `S00-03` | `COMPLETE / ACCEPTED` |
| `P10.13` | Native Android lifecycle/crash verification on BlueStacks (`API 33+` `POST_NOTIFICATIONS` pre-`REL-01`). | `S00-12` | `COMPLETE / ACCEPTED` |
| `P10.14` | Optional Promptfoo / `fast-check` / Alchemist comparison. | `S00-20` | `NOT_RUN / DEFERRED` |
