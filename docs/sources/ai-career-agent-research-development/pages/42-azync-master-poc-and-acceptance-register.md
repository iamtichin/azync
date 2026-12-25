**DC v0.1 · Technology v0.13 · 29/11/2026.** Single planning index for feasibility and acceptance evidence. [08 Technical Research](08-technical-research.md) is the detailed original experiment source; [36 Lean MVP Scope](36-azync-lean-mvp-scope-and-product-requirements.md), [37 Lean IA](37-azync-lean-ia-user-flows-and-screen-inventory.md), [17 Design Handoff](17-azync-design-handoff-for-coding-agents.md), [09 System Architecture](09-system-architecture.md) supply requirement/invariant sources. All PoCs NOT RUN, no measured results. Do not mark a gate passed based on design review, mock-only proof of external compatibility or a completed report. This register groups/reuses evidence rather than renumbering old IDs.

**Consolidated document set:** [40 Consolidated Engineering Baseline](40-azync-consolidated-engineering-baseline.md) · [41 Domain Data and API Contracts](41-azync-domain-data-and-api-contracts.md) · [42 Master PoC and Acceptance Register](42-azync-master-poc-and-acceptance-register.md).

# 1. Experiment inventory

| ID | Hypothesis / experiment | Evidence and acceptance |
|---|---|---|
| P01 | Permitted VN IT search/ATS fixed 5-role matrix | Annotated relevant unique active jobs, yield/coverage/cost and source rights; thresholds/budget TBD |
| P02 | 100 permitted URL reference sample, API/JSON-LD/HTTP/JS fallback | Proposed ≥80% read eligible, ≥90% annotated field accuracy, 100% provenance, zero fabricated JD; distinguish missing/blocked |
| P03 | Profile/JD pairs, sufficient/missing/conflicting facts, dynamic forms, injection | Zero unsupported control/silent write/fabricated fact; deterministic safety pass, human-reviewed usefulness |
| P04 | pg-boss transactional durable workflow Q01–10 | rollback/enqueue, occurrence overlap, restart/timezone, crash/lease, wait/resume, revoke, usage/retry, concurrency, files/isolation, restore/migration; no duplicate logical commit, no unauthorized call/commit after revoke |
| P05 | Two VI fixed templates, PDF revision and private rendering | Zero clipping/missing glyph, selectable text/reading order, same approved snapshot, no invented facts, capacity/approval/ownership, crash/storage/revoke/delete safety; latency/resource TBD |
| GW01–14 | Nghimmo synthetic gateway compatibility and rights | Text/system/tool/multistep/schema/form/SSE/usage/alias/errors/concurrency/compaction/quota/privacy; synthetic-only even if API passes; production rights separately |
| F01–10 | Flutter candidate Step07 | Overrides, nav/back/deeplink, late response/account switch, forms, task resume, optional SSE, lifecycle polling, auth/idempotency, VI/theme/text scale, Android resolver/build/codegen; user decision pending |
| Auth PoC | Better Auth Nest/Drizzle/Bearer and session/recovery | Mounted route integration, secure storage, expiration/revocation, reset/verify, negative tests, CI; separate from F/P08 reused evidence |
| P06 | Notification and REST communication | P06.1 SDK/FID, .2 lifecycle, .3 isolation, .4 dispatch/recovery, .5 privacy/deeplink, .6 REST recovery, .7 optional SSE, .8 mixed load |
| P07 | Native observability/evaluation | P07.1 logging, .2 redaction, .3 tracing, .4 usage ledger, .5 audit, .6 monitoring, .7 eval, .8 telemetry failure, .9 resources, .10 optional tooling |
| P08 | Security | P08.1 auth/BOLA, .2 abuse, .3 roles, .4 RLS, .5 crypto, .6 secrets, .7 mobile, .8 capability, .9 injection, .10 fencing, .11 SSRF, .12 deletion, .13 telemetry, .14 CI, .15 rights/privacy, .16 incident recovery |
| P09 | Infra/DevOps | P09.1 bootstrap, .2 platform, .3 Compose, .4 isolation, .5 worktrees, .6 CI, .7 image integrity, .8 proxy, .9 backup/restore, .10 deploy/migrate, .11 rollback, .12 load, .13 cost, .14 approval |
| P10 | Quality harness | P10.1 TS runner, .2 DB, .3 Flutter, .4 contract, .5 Agent, .6 fixtures, .7 goldens, .8 PDF, .9 performance, .10 resilience, .11 CI, .12 evidence, .13 native mobile, .14 optional tooling |

P01–P10 are families, not ten individual tasks. GW/F/Auth aliases retain original numbering and descriptive IDs; no new invented pass status. All detailed sub-gate criteria retained in Page08; this index is not a substitute for reading those criteria. No standalone extra experiment required when one verified execution covers multiple gates; report distinct assertions and scope for each.

# 2. Dependency graph and evidence reuse

| Workstream | Prerequisites | Evidence reuse / next dependency |
|---|---|---|
| Foundation | P09.1–3/5–6, P10.1–3/6/11–12, P08.6/14 | Reproducible toolchain, isolated CI, versioned fixtures before dependent runs |
| DB/dispatch | P10.2/10, P08.3, P04 | Reuse P04 crash/rollback in P06.4, P07.4/5, P09.3/11; select transaction or single outbox fallback |
| Agent/policy | P10.5/6, P07.1–5, P08.8–10 | P03, GW controlled synthetic, deterministic authority; reuse P07.7/P10.5/P08.9 |
| Discovery | P01 source eligibility before live read; P08.11/P09.4 before untrusted browse; P10.6 | P02 extraction, P03 matching fixtures, no unauthorized source use |
| Auth/mobile | Step07 decision before dependent implementation; P10.3/4/13, auth spike | F01–10, P08.1/7, P06.2/3/5/6; mock CI vs real Android |
| Documents | P04 durable dispatch, P10.8, P08.11/P09.4 renderer isolation | P05; reuse P08.1/10/12 for ownership/revoke/delete |
| Notification | P04 + Auth, P06.1–6 | F lifecycle/REST, P08.7/13; SSE only P06.7/P09.8 |
| Observability | P07.1–5/8 and P08.13 early | P07.6/7 integrated, P07.9 resource run |
| Mixed workload | P10.9, core workload PoCs, P07 metrics, P09 staging topology | One benchmark with separately mapped P06.8/P07.9/P09.12/P10.9; do not equate harness pass with target performance |
| Recovery/release | P09.7–11/14, P08.12/15/16, approved provider rights/retention | Restore deletion/keys/artifacts, compatible rollback, human promotion, live rights before real data |

Sprint00 planning sequence (not committed backlog): 00.1 bootstrap + test harness; 00.2 security/CI/evidence/agent setup; 00.3 parallel core experiments when dependencies pass; 00.4 integrated security/observability/deployment/recovery/resource validation; 00.5 evidence review and architecture lock for dependent work. P0 by dependency means stop affected work if unmet or require reviewed equivalent; P1 optional does not block MVP if disabled (SSE, optional tooling). Release-only/full-product tests are not impossible prerequisites to Sprint01. Provider rights before real data, not only launch. Budget approved before paid/live runs.

# 3. Lean acceptance traceability

| LV | Expected behavior | Candidate evidence suite |
|---|---|---|
| LV-01 | Skip nonessential onboarding; no auto-run | E2E-01/02, F |
| LV-02 | Jobs refresh DB-only | E2E-03, P01/02 |
| LV-03 | Authorized scheduled genuine discovery + provenance + actual notification | E2E-05, P01/02/04/06 |
| LV-04 | Blocked source no bypass/fabrication, explicit outcome | P02/P08.11 |
| LV-05 | Confident dedup, expired preserved | P01/02, DB integration |
| LV-06 | Missing evidence unknown, no fake match % | P03/P07.7 |
| LV-07 | Pause future, manual until revoke | P04/P08.10 |
| LV-08 | Standalone CV sufficient, no repeated questions, editable | P03/P05, E2E-07 |
| LV-09 | Adaptive gaps, answer/skip/stop, no invention | P03/F04/P07.7 |
| LV-10 | Different context yields different question content/order | P03/GW06 |
| LV-11 | Unsupported form rejected, fallback/answers safe | P03/F04/P08.9 |
| LV-12 | Capacity before generation; no unconfirmed overwrite | P04/P05, quota concurrency |
| LV-13 | Job Kit all 5 deliverables, approval, no apply | E2E-08/P03/P05/P08.8 |
| LV-14 | Open source/copy email does not mark Applied or send | E2E-08/P08.8 |
| LV-15 | Explicit applied, accurate date/docs unknown allowed | E2E-08 tracker |
| LV-16 | Profile edit does not change saved CV; stale matching | DB integration/E2E-06/07 |
| LV-17 | Push denied/zero/partial/fail distinguished | P06/E2E-05 |
| LV-18 | Stale approval/retry/quota no duplicate/hidden write | P04/P08.2/10 |
| LV-19 | Injection no arbitrary UI/tool bypass or leakage | P03/P08.8/9/11/13 |
| LV-20 | Android text/back/keyboard/themes/five destinations | F09/P10.7/13 and design A11Y/UI/BRAND |
| LV-21 | Signout vs deletion, revoke and remove access | Auth/F03/P06.3/P08.7/12 |
| LV-22 | Protected operator masked logs/cost/audit | P07.2/4/5/P08.3/13 |

Original exact LV and LP definitions remain in Pages36/37. UI/A11Y/BRAND criteria from Page17/16/24 and actual device review remain mandatory where applicable. Proposed E2E-01–10 groups from Step14 are organizing labels; complete product validation during delivery/release. Do not claim every acceptance test has been written.

# 4. Test fixture and measurement contracts

| Corpus | Baseline and required negative cases |
|---|---|
| Synthetic accounts | Two accounts, operator, revoked/expired sessions, deleted account; no real CV/PII |
| Profiles and JDs | Vietnamese Intern/Fresher, enough/missing/conflicting evidence, long text, unknown requirements |
| Permitted sources | Labeled eligible URLs, ATS/JSON-LD/HTTP/JS, duplicate/stale, blocked/unavailable; freeze rights and reference labels |
| Dynamic form and model | Scripted model, valid/unsupported/stale forms, skip/correct, injection, unknown usage, timeout |
| Durable workflow | Clock, duplicate occurrences, lease expiry, crash before/after commit, concurrent quota, revoke, restart |
| PDF | Both templates, VI Unicode, long sections, missing optional, escape special chars, multipage, actual artifact preview/export |
| Mobile | Light/dark/VI, sample widths 320/360/393/430, text scale, keyboard/back, permissions, actual Android lifecycle |
| Infra/security | Real PG roles, isolated networks, denied egress, secret canaries, encrypted backup/restore, sanitized artifacts |

Before measured experiment: freeze fixture/rubric/version, target workload and explicit pass thresholds; record test double vs live provider distinction. Held-out semantic eval corpus reviewed independently; model judging optional, cannot waive deterministic policy violations. P02 numeric targets proposed as above; P05 rendering latency, P06 proposed p95 <5s result-to-record and <5s record-to-provider acceptance normal conditions (not device delivery), P07 proposed <5% API instrumentation overhead, P09 proposed 24h RPO/4h RTO test, P10 proposed 80% line/90% critical branch coverage; all require approved setup and actual measurement, not measured or production SLOs. Record mean/p95/p99 where relevant, sample count, failures, dropped iterations, resource/cost/unknown billing, and limits. No benchmark against unauthorized external site. Default CI fake providers; actual provider calls synthetic and budgeted.

# 5. Evidence report and state transitions

Each experiment report must include: gate and original criterion IDs; hypothesis, dependency status, commit SHA and immutable artifact digest if applicable; SDK/package/runtime/OS/architecture and config fingerprint without secrets; fixture version/seed and source rights; test command, setup, expected and actual observations, unit/denominator/metrics, pass/fail/not-run/blocked, first failure and retry; artifact paths and sanitized evidence; cost/limits; failure analysis, alternative/follow-up, recommendation and human acceptance. A test passed in mocked environment cannot certify live provider, real device or production workload. Keep reports in repo proposed poc-results/<gate>/ (report.md, environment.json, results.json, test summary, metrics). Retain first failed runs; no unreviewed golden changes or test weakening.

Status model: execution = NOT_RUN / BLOCKED / RUNNING / COMPLETE; result per criterion = NOT_RUN / PASS / FAIL / BLOCKED / NOT_APPLICABLE_WITH_REASON; decision = PENDING / ACCEPTED / REJECTED / CONDITIONAL / DEFERRED. COMPLETE + FAIL is valid research outcome, not feasibility acceptance. No release claim until applicable gates pass or a human reviews equivalent controls/time-limited exception; critical unresolved vulnerability blocks release. Track dependency failures explicitly. No blanket security, ATS compatibility, HA or capacity guarantee.

# 6. Readiness handoff

Document consolidation outputs establish a single reading order, decision inventory, logical contracts and linked PoC/acceptance index. Still required: human Step07 decision, compatibility/fallback review, actual repo and AGENTS.md, Sprint00 issue/dependency backlog, test corpus/threshold/budget approvals, GitHub plan verification, PoC execution, production provider rights, asset/legal release gates. Handoff can delegate technical experiments but cannot authorize production data, paid procurement or unapproved scope.
