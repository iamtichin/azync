# Master PoC execution index

Originally all NOT_RUN; S00-01 local execution is now recorded in `gate-register.json` and `poc-results/S00-01/`, pending owner decision. These are compact experiment specifications derived from Page08 and Page42, not verbatim full original criteria. Before run, owner freezes actual criterion IDs, test fixtures, budgets and thresholds; consult source or ask owner to supply exact details if inaccessible. Optional/release criteria remain separate. Use task card and EVIDENCE.md.

| Gate | Experiment / verification scope | Task |
|---|---|---|
| P01 | Approved five-role/location query matrix; annotated relevance/unique active yield/coverage/cost; permissions and budgets preapproved; no fabricated coverage. | S00-07 |
| P02 | Approved 100 eligible URL sample candidate, reference labels, permitted ATS/JSON-LD/HTTP/browser; ≥80% read, ≥90% annotated fields, 100% provenance, zero fabricated JD proposed; blocked/missing separate. | S00-07 |
| P03 | Paired profiles/JD, adequate/missing/conflicting evidence, dynamic forms, skip/edit, malformed schema and injection; zero unsupported controls/silent writes/fabrication; human useful questions rubric. | S00-08 |
| P04 | Real PG/pg-boss/Drizzle; Q01–10: rollback enqueue, duplicate occurrence/manual overlap, restart/timezone/missed, crash before/after commit/lease, wait/resume/stale approval, pause/revoke, timeout/quota/retry, bounded concurrency, file recovery/cross-account, backup/migration. No duplicate logical commit or revoked call/commit; metrics and actual outcomes. | S00-05 |
| P05 | Both fixed templates, VI glyphs/fonts/reading order, long/missing sections, JD-tailored kit, same approved revision preview/export, Android viewer/share, isolated Chromium, concurrent render/crash/duplicate/storage failure/ownership/revoke/deletion/injection/CI. Zero missing glyph/clipping/unauthorized/duplicate and no invented facts, actual measured targets before run. | S00-10 |
| AUTH | Better Auth Nest mounted routes, DB sessions and Drizzle, bearer transport Flutter, secure storage/expiry/revocation/account switch/reset/verification, negative integration/security tests. Production email/session policies TBD. | S00-11 |
| GW01 | basic text; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| GW02 | system message; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| GW03 | single tool; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| GW04 | multi-step tool; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| GW05 | structured schema output; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| GW06 | dynamic form; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| GW07 | SSE streaming; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| GW08 | usage accounting; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| GW09 | model aliases/capabilities; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| GW10 | timeouts/error mapping; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| GW11 | concurrency; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| GW12 | compaction/context; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| GW13 | quota accounting; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| GW14 | privacy/permission; record actual request/response safely, version, fixture, usage and provider limits. Synthetic only; live requires owner budget/key approval. GW14 rights review does not approve production. | S00-06 |
| F01 | provider overrides/fakes; O-01 before dependent architecture, report actual emulator/device/build evidence. F06 optional; native device gaps BLOCKED. | S00-12 |
| F02 | nested stacks/back/deep links; O-01 before dependent architecture, report actual emulator/device/build evidence. F06 optional; native device gaps BLOCKED. | S00-12 |
| F03 | account switch late response fence; O-01 before dependent architecture, report actual emulator/device/build evidence. F06 optional; native device gaps BLOCKED. | S00-12 |
| F04 | valid/unknown/skip/stale form; O-01 before dependent architecture, report actual emulator/device/build evidence. F06 optional; native device gaps BLOCKED. | S00-12 |
| F05 | task kill/resume; O-01 before dependent architecture, report actual emulator/device/build evidence. F06 optional; native device gaps BLOCKED. | S00-12 |
| F06 | optional SSE split UTF8/duplicate/disconnect; O-01 before dependent architecture, report actual emulator/device/build evidence. F06 optional; native device gaps BLOCKED. | S00-12, S00-14 |
| F07 | hidden/background polling; O-01 before dependent architecture, report actual emulator/device/build evidence. F06 optional; native device gaps BLOCKED. | S00-12 |
| F08 | session concurrency/idempotent writes; O-01 before dependent architecture, report actual emulator/device/build evidence. F06 optional; native device gaps BLOCKED. | S00-12 |
| F09 | VI/theme/text scale/native controls; O-01 before dependent architecture, report actual emulator/device/build evidence. F06 optional; native device gaps BLOCKED. | S00-12 |
| F10 | Android resolver/build/codegen; O-01 before dependent architecture, report actual emulator/device/build evidence. F06 optional; native device gaps BLOCKED. | S00-12 |
| P06.1 | FCM SDK/FID compatibility and register/unregister/reinstall | S00-13 |
| P06.2 | Android foreground/background/terminated/permission denied/force-stop | S00-13 |
| P06.3 | ownership/logout/switch/multi-device/stale invalid deletion | S00-13 |
| P06.4 | transactional dispatch or single outbox/retry/crash/dedup | S00-13 |
| P06.5 | generic payload, authorized deep link, expired session | S00-13 |
| P06.6 | REST durable recovery/polling/no duplicate task | S00-13 |
| P06.7 | optional SSE checkpoint/reconnect/sequence/proxy | S00-14 |
| P06.8 | mixed workload queue/DB/RSS/API latency | S00-18 |
| P07.1 | structured logging/correlation/safe serializers | S00-04 |
| P07.2 | privacy redaction logs/traces/CI/artifacts | S00-04 |
| P07.3 | API→worker→provider cross-process trace | S00-04 |
| P07.4 | usage missing/retries/reserve/reconcile | S00-04 |
| P07.5 | audit durability/protected masked access | S00-04 |
| P07.6 | health metrics queue lag/heartbeat alert | S00-16 |
| P07.7 | synthetic eval deterministic policy and reviewed quality | S00-08, S00-16 |
| P07.8 | telemetry failure bounded buffers | S00-04, S00-16 |
| P07.9 | mixed resource benchmark | S00-18 |
| P07.10 | optional specialized tooling | S00-20 |
| P08.1 | auth/session/BOLA/property authorization | S00-11 |
| P08.2 | rate/body limits, durable budget abuse | S00-05 |
| P08.3 | database role isolation | S00-02 |
| P08.4 | selective RLS pool/rollback/worker or reviewed equivalent | S00-15 |
| P08.5 | AEAD rotation/backup/recovery | S00-15 |
| P08.6 | secrets scope env/service/CI | S00-02 |
| P08.7 | mobile secure storage/backup/cache/logout | S00-12 |
| P08.8 | tool capability enforcement | S00-08 |
| P08.9 | untrusted injection form/tool/memory | S00-08 |
| P08.10 | consent/approval fencing | S00-05, S00-15 |
| P08.11 | SSRF/browser and renderer isolation | S00-09 |
| P08.12 | deletion DB/artifacts/processors/restore | S00-15 |
| P08.13 | telemetry privacy | S00-04 |
| P08.14 | supply chain CI permissions/scanning | S00-03 |
| P08.15 | provider rights/privacy before real data | REL-01 |
| P08.16 | incident containment/recovery | S00-19, REL-01 |
| P09.1 | clean bootstrap/pinned tooling | S00-01 |
| P09.2 | Windows/Linux target compatibility (macOS removed 2026-12-01) | S00-01 |
| P09.3 | Compose lifecycle/persistence/graceful shutdown | S00-02 |
| P09.4 | private networks and browser/renderer egress | S00-09 |
| P09.5 | worktree DB/ports/migration isolation | S00-02 |
| P09.6 | GitHub CI meaningful checks | S00-03 |
| P09.7 | immutable image digest/provenance/scan | S00-17 |
| P09.8 | TLS/proxy limits/private routes/optional SSE | S00-17 |
| P09.9 | encrypted backup/restore keys/deletion | S00-19 |
| P09.10 | controlled migration and staging smoke | S00-17 |
| P09.11 | compatible rollback and queue recovery | S00-17, S00-19 |
| P09.12 | mixed workload resource benchmark | S00-18 |
| P09.13 | cost validation before procurement | S00-18 |
| P09.14 | human prod promotion/credentials | REL-01 |
| P10.1 | TS runner/Nest DI/decorators/ESM/build | S00-01 |
| P10.2 | real PG harness/migrations/isolation | S00-02 |
| P10.3 | Flutter unit/widget/integration harness | S00-01, S00-12 |
| P10.4 | contract drift/runtime/Dart decoding | S00-12, S00-16 |
| P10.5 | real orchestrator scripted model/tool/stream/usage | S00-08 |
| P10.6 | versioned fixtures/seed/clock | S00-02 |
| P10.7 | reviewed goldens/reference env | S00-12, S00-16 |
| P10.8 | actual PDF text/fonts/layout | S00-10 |
| P10.9 | k6 harness/thresholds/dropped iterations | S00-18 |
| P10.10 | fault injection/crash/recovery harness | S00-05 |
| P10.11 | required CI dependency-aware checks | S00-03 |
| P10.12 | evidence schema/results/artifacts | S00-03 |
| P10.13 | native Android permission/push/lifecycle | S00-12 |
| P10.14 | optional Promptfoo/fast-check/Alchemist | S00-20 |

Targets are proposals, not measured: P06 p95 <5s result→record, <5s record→provider acceptance normal conditions; P07 <5% API instrumentation overhead; P09 daily 24h RPO / <4h RTO test; P10 80% business line / 90% selected policy branch, mandatory invariants mapped. P05 resource/time thresholds pending. Zero sensitive leak, cross-account read, duplicate logical commit, stale approval write, unknown-as-zero, forbidden network, fabricated facts on defined fixtures. Exact thresholds and full source criteria still require owner review. Do not certify production from fixtures.
