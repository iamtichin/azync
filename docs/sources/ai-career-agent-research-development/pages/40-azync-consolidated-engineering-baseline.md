**Documentation baseline DC v0.1 · 29/11/2026 · Technology Stack v0.13 · Lean MVP v2.0.** Engineering entry point for pre-Sprint 00. All 14 research topics reviewed; 5 confirmed technology directions, 8 conditional/restricted decisions, 1 unresolved Step 07. No runtime PoCs executed; no production stack lock, provider purchase, implementation, or Sprint 00 kickoff. This is the consolidated reading order and reconciliation record, not approval of new decisions. **AH v0.1 (29/11/2026):** [43 Azync Sprint Planning and Agent Handoff](43-azync-sprint-planning-and-agent-handoff.md) — 56-file Markdown repository starter delivered in conversation, 21 Sprint00 tasks plus release gate, 92 PoC register records, 22 LV mapped. Documentation validation passed; all experiments NOT_RUN. First owner setup then S00-01 only. O-01 remains pending; no actual repository/CI/deployment/production approval.

**Consolidated document set:** [40 Consolidated Engineering Baseline](40-azync-consolidated-engineering-baseline.md) · [41 Domain Data and API Contracts](41-azync-domain-data-and-api-contracts.md) · [42 Master PoC and Acceptance Register](42-azync-master-poc-and-acceptance-register.md).

# 1. Authority and reading order

| Authority | Source | Rule |
|---|---|---|
| Current product scope | [36 Lean MVP Scope](36-azync-lean-mvp-scope-and-product-requirements.md) | Lean LP-01–12 and MoSCoW supersede older full MVP |
| Behavior and acceptance | [37 Lean IA](37-azync-lean-ia-user-flows-and-screen-inventory.md) | LF-01–17, LS families, LV-01–22; LF-17 conditional |
| Design constraints | [17 Design Handoff](17-azync-design-handoff-for-coding-agents.md), [38 Wireframe Specification](38-azync-master-wireframe-specification-and-review.md), [39 Visual Review](39-azync-master-wireframe-visual-review.md) | Design Foundation v1.0, Brand v1.1; approved constraints vs candidate numeric tokens |
| Engineering decisions | [11 Decision Register](11-decision-register-and-open-questions.md), [08 Technical Research](08-technical-research.md) CURRENT v0.13 | Latest explicit user acceptance wins; candidate remains candidate |
| Architecture | [09 System Architecture](09-system-architecture.md) and consolidated logical contracts | Architecture proposal; runtime evidence required |
| Delivery sequencing | [10 Roadmap](10-development-roadmap.md) | Sprint plan separate; 3–4 months target not committed |
| Historical | Pages 01–07, 18–35 and earlier sections | Context only where not contradicted by current sources |

Conflict rule: follow current Lean scope for features; latest explicit user decision for technology; source acceptance IDs for test expectations. Preserve safety, privacy and human-only application constraints regardless of model/tool choice. If sources still disagree or a needed value is TBD, open a decision issue, do not invent a feature, silently weaken tests or treat this document as authority to resolve a material product choice. Research snippets, qualitative comparison and example pricing are not runtime evidence.

# 2. Scope guardrails

| LP | Deliverable | Relevant flow |
|---|---|---|
| LP-01 | Email/password, minimal onboarding, verification/recovery/session | LF-01/02 |
| LP-02 | One Profile, one active goal, skills/evidence/projects/experience | LF-03 |
| LP-03 | Permitted provider-independent search/read, provenance, DB feed, dedup/expiry | LF-04/05; LF-17 optional |
| LP-04 | Evidence-based High/Medium/Low, unknown and stale explicit | LF-06 |
| LP-05 | Daily schedule, Run Now, pause/resume, bounded Agent chat/history | LF-05/07/08/09 |
| LP-06 | Direct CV, 2 fixed templates, adaptive forms, manual editing, preview/save/PDF | LF-10/11 |
| LP-07 | Job-linked CV, cover letter, email, checklist, skill gap; review and approval | LF-12 |
| LP-08 | Saved/Applied list, human confirmation, actual document references | LF-13 |
| LP-09 | Five tabs, VI, light/dark, Android, push + in-app | LF-14/15 and all mobile flows |
| LP-10 | Common quota, proposed shared 5 CV slots including Kit, explicit approval | LF-09/10/12 |
| LP-11 | Protected operator lookup, execution/usage/cost/audit | LF-16 |
| LP-12 | Encryption, authorization, agent-safe context, injection/SSRF, deletion | All flows |

Out of Lean: Google/Guest login, multiple goals, CV import/duplicate and Agent Profile writes, advanced chat/Stretch, hourly/weekly schedule, offline viewing, English release, iOS release, Kanban, commerce/payment/subscriptions, dedicated admin UI, market intelligence, automatic application or sending, non-IT expansion. LF-17 manual URL remains conditional after core. No mandatory provider-specific Google Search. Two signature workflows: genuine autonomous discovery and adaptive CV/Kit. User alone submits application/email and explicitly marks Applied.

# 3. Consolidated ADR and technology inventory

| Decision | Baseline / status | Fallback or gate |
|---|---|---|
| TS-01 Backend | CONFIRMED NestJS + TypeScript | Pin compiler/Node/ESM; P10.1 |
| TS-02 Agent | CONFIRMED independent AI SDK + Azync controlled orchestration; local file context PoC only | Durable PostgreSQL state, no unconstrained memory or CLI runtime; P03/GW |
| TS-03 LLM | RESTRICTED Nghimmo dev/synthetic only, Anthropic-compatible candidate, OpenAI-compatible alternative | GW01–14; production provider unselected, rights before real data |
| TS-04 Data | CONFIRMED PostgreSQL + Drizzle; pg/drizzle-kit candidates | Same supported major dev/CI/prod; transaction and migration tests |
| TS-05 Discovery | CONFIRMED Tavily + permitted ATS API/JSON-LD + guarded HTTP/Cheerio, isolated Playwright permitted dynamic fallback | Crawl4AI comparator, Firecrawl/Exa/Brave alternative; P01/02 and rights |
| TS-06 Durable work | CONFIRMED pg-boss + NestJS worker, domain scheduler | fromDrizzle atomic if P04; single outbox dispatcher fallback |
| TS-07 Mobile | PENDING user decision: feature-first MVVM/selective domain, Riverpod, GoRouter, Dio, Freezed/json_serializable | F01–10; BLoC/Cubit alternative; do not lock |
| TS-08 Auth | CONDITIONAL Better Auth DB sessions + Bearer Flutter | Auth compatibility, session/revoke/recovery/security; email service TBD |
| TS-09 Documents | CONDITIONAL isolated Chromium Playwright trusted HTML/CSS; private storage port | React PDF fallback, pdfrx/printing candidates; P05 |
| TS-10 Communication | CONDITIONAL FCM + REST-first, optional SSE | FID-first compatibility, no Redis/WS default; P06 |
| TS-11 Operations | CONDITIONAL Pino, OTel trace/context, prom-client, Terminus, canonical usage/audit | Staged Prom/Grafana; Langfuse/Phoenix/Sentry optional; P07 |
| TS-12 Security | CONDITIONAL native defense-in-depth, Helmet/Throttler/Zod, scoped roles/credentials, selective RLS/AEAD candidates | P08, reviewed equivalent if candidate fails; no Vault/OPA default |
| TS-13 Infra | CONDITIONAL Compose-first single VPS, hybrid dev, pnpm, Caddy, GHCR, GitHub CI | Nginx fallback; managed DB/Coolify optional; P09 |
| TS-14 Quality | CONDITIONAL Vitest-first (Jest fallback), Testcontainers, Flutter native tests, OpenAPI/Zod/oasdiff, Poppler, k6 | P10, optional Patrol/Promptfoo/fast-check/Alchemist |

TS identifiers are consolidation aliases, not replacements for historical D/ADR IDs. User-confirmed direction does not imply exact library versions, paid service commitments or production acceptance. Preserve historical alternatives and sources in Page08. Candidate selection changes require human decision or approved PoC fallback.

# 4. Architecture and compatibility review

One modular NestJS codebase plus durable background roles and PostgreSQL. API receives authenticated Flutter requests; domain modules own state and policies. Agent orchestrates bounded task-specific tools; pg-boss transports IDs/version, not raw private data. Discovery sandbox is untrusted networked workload; renderer separate trusted workload without internet egress; neither holds database/LLM credentials. Private artifact port, authorized API streaming; generic FCM hints; REST canonical reads. Explicit execution/usage/audit separate from diagnostic logs/traces/metrics. No dedicated Admin, vector DB, Redis, broker cluster or Kubernetes by default.

| Compatibility boundary | Acceptance evidence required |
|---|---|
| Node 24 LTS candidate + Nest/AI SDK/Better Auth/pg-boss/Firebase | P10.1, auth spike, GW, P04, P06.1; pin one tested combination |
| Drizzle transaction + pg-boss fromDrizzle | P04 rollback and commit; outbox fallback only if required |
| Better Auth bearer + Flutter secure storage | Expiry/revocation/verification/reset, concurrency and switch; no invented refresh system |
| Selective RLS + pooled worker role | P08.3–4 fail-closed tenant context; app authorization mandatory |
| FCM SDK/FID and actual Android lifecycle | P06.1–3, P10.13; verify supported identifier and migration; no dual send |
| Playwright + ARM64/AMD64 + sandbox | P05/P08.11/P09.2–4; not shared browser, no unsafe fallback |
| REST/SSE across worker/API/proxy | REST first; SSE optional P06.7/P09.8 |
| Zod/OpenAPI/Dart decoding | P10.4; separate tool/form/queue/event contracts |
| Vitest Nest compiler + decorators | P10.1; one runner, Jest alternative |
| Secret isolation vs common image | P08.6/P09.4; process/container separation, not just package boundaries |
| CI approvals vs GitHub plan | P09.14/P10.11; human promotion outside CI if unavailable |
| Backup/deletion/keys | P08.12/P09.9; restore-time deletion reconciliation before access |

Resource review: baseline candidate 4 vCPU/8 GiB for mixed workload measurement, 2/4 limited dev comparator, 8/16 scale-up comparator. No sizing conclusion or purchase. Local/CI synthetic and ephemeral staging; production single node is not HA. Estimate VPS/storage/backup/CI/domain/email/search/LLM/egress/tax after workload/budget is approved. Proposed RPO 24h/RTO 4h only test targets; evaluate PITR if insufficient. P07/P09/P10 measure mixed workloads once with reused evidence.

# 5. Reconciled contradictions and precedence

| Historical wording | Current interpretation |
|---|---|
| D04 multiple goals; D09 hourly/day/week | One active goal; daily + manual |
| D05 Google required, old Crawl4AI reader | Provider-independent; Step05 TS-first |
| D07 Free tier / duplicate; D08 Kanban | Common quota, 5 slots proposed; duplicate/Kanban deferred |
| D11 dedicated Admin | Protected log/usage/audit query; no Admin UI |
| D12 Guest/Google/English/offline/iOS | Lean email/password, VI, Android first, no offline viewing |
| D14 payment sandbox and tiers | Deferred; no commerce |
| Page09 initial no architecture/stack chosen | Historical opening; latest v0.13 and logical architecture authoritative |
| Page09 outbox default | P04 transactional enqueue first, single outbox fallback |
| Page10 old phase order | Pre-Sprint 00 documentation/planning → Sprint00 feasibility → Sprint01+ development |
| Chat streaming mandatory | REST-first; SSE conditional enhancement |
| AI platform/observability full stack | Native canonical records; specialized tooling optional |

# 6. Open decision register

| ID | Question | When / owner |
|---|---|---|
| O-01 | Step07 Option A mobile architecture explicit acceptance | Human before dependent mobile implementation |
| O-02 | Exact Node/Flutter/PG/TS/package versions and compatible build | Sprint00 compatibility evidence |
| O-03 | Source access rights, permitted fields, coverage, provider budget | P01/02 before source use |
| O-04 | Production LLM/processor rights, privacy and model identity/capabilities | Before real data; GW synthetic first |
| O-05 | Freshness, dedup confidence, matching rubric/thresholds, corpus | Human approve test specification before measured P01/02/03 |
| O-06 | Exact quota, run/token/tool/time limits, polling, schedule grace | Benchmark and product decision; 5 CV proposed only |
| O-07 | Auth verification/recovery email provider, session policy | Auth gate before relevant release |
| O-08 | Fixed template names/layouts/fonts/brand vectors, revision retention | P05 and reviewed design; production assets not approved |
| O-09 | Privacy/legal obligations, data classification, retention/deletion, KMS/encryption field list | P08 and separate compliance review before real data |
| O-10 | FCM SDK/identifier, TTL, device binding lifecycle, SSE | P06; SSE optional |
| O-11 | Operator access, trace backend, optional telemetry, audit retention | P07/08; no external private telemetry without approval |
| O-12 | VPS/region/provider, storage, network, RPO/RTO, budget, GitHub plan | P09; before procurement/release |
| O-13 | Coverage thresholds, device matrix, fixture counts, performance SLOs | P10/P07/P09; set before benchmarks |
| O-14 | Actual effort, Sprint backlog/dependencies and 3–4 month feasibility | Sprint planning after consolidation; no commitments |

# 7. Repository and delivery boundaries

Proposed root: apps/mobile, apps/api, apps/worker; packages/database, contracts, ai-runtime, jobs, job-discovery, cv-renderer, observability, security; infra, tests, evals, docs, .github/workflows. Names are proposed, not finalized. Native Flutter SDK plus Compose services; pnpm TS workspace and Dart lockfile separately. Separate worktrees/project names/test DB/ports for Codex and Antigravity; shared contracts/migrations coordinated. Short-lived branches and required CI; human security/requirements/baseline review. No agent production credentials or autonomous deploy. Immutable tested image digest promotion; no production git pull/build.

Next phase: Sprint Planning and Agent Handoff, not executed here. Prepare AGENTS.md, scoped issue/backlog/dependency graph, bootstrap scripts and actual workflows in approved Sprint00 tasks. Sprint00 foundation/harness before dependent PoCs; integrated validation and documented acceptance; release-only gates not misrepresented as Sprint01 blockers. No full feature E2E required before features exist. Architecture finalization after PoC, exact version lock only from measured evidence.
