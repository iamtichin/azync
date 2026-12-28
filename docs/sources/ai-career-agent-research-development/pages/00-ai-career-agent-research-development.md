**CURRENT — Azync Lean MVP v2.0.** AI Career Workspace cho IT Intern/Fresher Việt Nam; portfolio solo developer + coding agents. Agent discovers. Agent prepares. Human applies.

**CURRENT — Technology Stack v0.13 (29/11/2026):** NestJS/TypeScript confirmed; independent AI SDK package + Azync orchestration; local file context PoC. Nghimmo third-party gateway for development/synthetic data only, user reports 10M tokens (accounting unverified). Anthropic-compatible /v1/messages with @ai-sdk/anthropic candidate; OpenAI-compatible alternative. Model aliases from user screenshots: nghi/claude-sonnet-5.5 primary candidate, nghi/claude-haiku-5.5 lightweight candidate, nghi/claude-sonnet-5 fallback candidate, nghi/claude-haiku-4.5 alternative. No automatic Opus/Fable or CLI runtime. Gateway root currently advertises endpoints, not proof of model identity, tool support, privacy or quota. GW01–14 compatibility and rights gates required before real data; no calls executed. [Research](08-technical-research.md). Step 04 CONFIRMED by user: PostgreSQL + Drizzle ORM. Proposed pg driver, drizzle-kit migrations, shared database package, same engine local/VPS. Exact versions and runtime PoCs pending. Step 05 CONFIRMED by user: TypeScript-first Tavily Search + permitted ATS read APIs + guarded HTTP/Cheerio/JobPosting JSON-LD + isolated Playwright only for permitted JS-rendered pages. Crawl4AI remains optional comparator, not default; Firecrawl managed alternative, Exa/Brave search alternatives. No production rights, coverage or benchmark verified; existing discovery product decision unchanged. Step 06 CONFIRMED by user: pg-boss + PostgreSQL + NestJS worker, domain-owned daily schedule and transactional enqueue via fromDrizzle; no Redis by default. Graphile Worker and BullMQ Redis alternatives; BullMQ PostgreSQL backend documented but stable package/Nest integration parity unverified. P04 runtime validation pending. Step 07 candidate pending user: feature-first MVVM + selective domain, Riverpod Notifier/AsyncNotifier and DI, GoRouter StatefulShellRoute, Dio, Freezed/json_serializable, native registered form renderer, REST durable task polling + optional SSE chat view, secure storage and non-sensitive preferences. No offline database or second DI framework. Mobile PoC pending. Step 08 USER ACCEPTED CONDITIONALLY: Option A Better Auth + database-backed sessions; PoC NestJS integration, PostgreSQL/Drizzle sessions, Flutter Bearer plugin, secure token storage/expiry/revocation, password reset/email verification, integration and security tests. Not production-approved. Step 09 USER ACCEPTED CONDITIONALLY: Option A server-side Playwright Chromium + trusted HTML/CSS fixed templates; P05 not executed, React PDF fallback candidate. Renderer isolated from untrusted Job Discovery browser (no shared process/context/profile/credentials). Typed CV content independent of Profile, explicit save, immutable internal revision snapshots proposed, PDF generated through existing NestJS/pg-boss worker; preview/export same snapshot. Private storage port, local filesystem for dev/CI, S3-compatible production candidate (R2 not selected); authenticated API streaming, pdfrx preview and printing/share candidates. Provider, fonts/layouts, retention, revision limits, resource budget and exact versions TBD. No production approval or scope expansion. Step 10 USER ACCEPTED CONDITIONALLY (Option A1, 29/11/2026): FCM via Firebase Admin + FlutterFire, provider-neutral device registration, FID-first subject to SDK/runtime compatibility; PostgreSQL canonical in-app records, NestJS/pg-boss transactional enqueue first (P04), outbox dispatcher fallback only, binding-version fence and generic notification+data payload, authorized deep links, best-effort push. REST-first durable task/transcript recovery and lifecycle-aware polling; SSE optional enhancement after P06.7, batched PostgreSQL checkpoints + optional LISTEN/NOTIFY wake-up signal, no shared process memory, no Redis/WebSocket default. P06.1–8 unrun; exact SDK/runtime, TTL, binding lifetime, retention, data rights, polling intervals and VPS budget TBD. No production approval. Step 11 USER ACCEPTED CONDITIONALLY (Option A, 29/11/2026): Native-first observability; Pino/nestjs-pino structured allowlisted logs, OpenTelemetry trace/context instrumentation, prom-client low-cardinality metrics, NestJS Terminus health, PostgreSQL canonical execution/usage/audit records and protected masked operator CLI/query. Prometheus/Grafana staged after resource PoC; synthetic fixtures and deterministic policy checks plus human-reviewed evaluations; Promptfoo, Langfuse/Phoenix and Sentry optional after compatibility/privacy/resource checks. No default Redis/ClickHouse/Loki/Tempo or dedicated Admin UI. Instrumentation begins before/alongside Sprint 00 PoCs. P07.1–10 unexecuted; retention, SDK versions, trace backend, operator access, budget, external uptime check and thresholds TBD. No production approval. Step 12 USER ACCEPTED CONDITIONALLY (Option A, 29/11/2026): Native defense-in-depth; Better Auth, Helmet, NestJS Throttler, Zod, server RBAC/ownership/capability policies, durable budget and consent/approval fences; least-privilege PostgreSQL roles, selective RLS and standard AEAD/envelope encryption candidates subject to PoC; scoped secret-provider abstraction, Flutter secure storage, isolated discovery/PDF runtimes and enforced restricted egress. Gitleaks, OSV-Scanner, Trivy, ZAP plus native security regression; protected GitHub branches/workflows and human review, no production secrets/data to coding agents. Data classification, provider rights, consent, retention/deletion and backup reconciliation required; no default Vault/WAF/OPA/Redis/SIEM. P08.1–16 unexecuted; field list, key provider, runtime/network topology, limits, legal review, repository plan and exact versions TBD. No production approval. Step 13 USER ACCEPTED CONDITIONALLY (Option A, 29/11/2026): Compose-first VPS infrastructure; hybrid native Flutter/Android plus Docker Compose V2 services, pnpm workspaces/monorepo, pinned toolchain (Node 24 LTS and Ubuntu LTS candidates); single Linux VPS-first, Caddy (Nginx fallback), self-hosted PostgreSQL, S3-compatible private storage candidate, isolated discovery/renderer runtimes and scoped worker processes. GitHub Issues/Projects, short-lived branches, Git worktrees with separate test environments, GitHub Actions, GHCR immutable digest promotion and human-controlled production release. Encrypted off-host pg_dump backup and verified restore; PITR/managed DB/Coolify optional if evidence. P09.1–14 unexecuted; VPS/provider/region, exact versions, GitHub plan, resource/cost budget, backup retention/RPO/RTO TBD. No infrastructure provisioned or production approval; Step 07 mobile architecture candidate still unresolved. Step 14 USER ACCEPTED CONDITIONALLY (Option A, 29/11/2026): Native-first quality engineering; one TypeScript runner Vitest subject to NestJS DI/decorator/ESM/compiler compatibility (Jest fallback), @nestjs/testing/Supertest, Testcontainers real PostgreSQL and Compose full-system integration; flutter_test/integration_test and reviewed goldens, optional Patrol for native gaps; OpenAPI/Zod/oasdiff contract checks, real orchestrator + AI SDK mocks, versioned synthetic/held-out eval fixtures, Playwright/Poppler PDF validation, k6 mixed workload testing. Promptfoo/fast-check/Alchemist optional. GitHub required checks, evidence-driven agent tasks, reviewed changes to expectations and baselines, no live LLM or production data in default CI. P10.1–14 unexecuted; testing harnesses precede dependent PoCs, no duplicate business experiment suite. Coverage, device matrix, versions, performance thresholds and CI budgets TBD. No production approval. Step 07 mobile candidate unresolved; next proposed stage Final Technology Stack Review before consolidation/handoff.

**CURRENT — Quyết định 28/11/2026:** Bỏ qua High-fidelity UI/Interactive High-fidelity Prototype theo user; Wireframe v2.1 (35 artboards, 27 families) làm baseline, Onboarding 6 bước đã duyệt; UI refinement và kiểm thử trên Flutter. [17 Final Product Design Handoff v2.1](17-azync-design-handoff-for-coding-agents.md) là handoff hiện hành. [38 Specification](38-azync-master-wireframe-specification-and-review.md) và [39 Visual Wireframe](39-azync-master-wireframe-visual-review.md). Technical feasibility/PoC tiếp theo; production assets, accessibility và device testing vẫn là gates, không tự coi đã pass. Những kế hoạch cũ yêu cầu high-fidelity không còn áp dụng.

**Historical architecture checkpoint — 28/11/2026:** [08 Feasibility execution specification](08-technical-research.md) and [09 Logical Architecture v0.1](09-system-architecture.md) saved. Delegated conditional baseline: modular monolith + durable background worker/scheduler, controlled single logical Agent, relational transactional model, provider adapters, isolated source reading, server-side policy. No runtime PoC or final stack selected. Technology research subsequently reached v0.13; see consolidated current documentation above. Architecture finalization after evidence. Older Q01 Google-required framing and Full MVP decisions historical.

# Current product baseline

Lean MVP v2.0: [36 Lean MVP Scope and Product Requirements](36-azync-lean-mvp-scope-and-product-requirements.md); UX/flow/screen: [37 Lean IA User Flows and Screen Inventory](37-azync-lean-ia-user-flows-and-screen-inventory.md). Provider-independent discovery + permitted web reading + extract actual JD; Adaptive AI CV Builder with user-selected fixed templates, dynamic optional input; Agent prepares Kit, human alone applies and confirms Applied. 12 delivery packages, 17 grouped flow families (1 conditional), 27 mobile logical screen families including gates; 5 destinations, Design Foundation v1.0, Brand Guidelines v1.1. Android first; iOS release, paid tiers/payment and dedicated Admin UI deferred. 84 trace entries (58 M/1 S/20 D/5 W; trace entries not independent features). Protected observability/quota/security retained.

**Historical discovery decision (27/11/2026; reader choice superseded by Step 05 on 28/11/2026):** Provider-independent autonomous job discovery + permitted web reading; Google optional, not required. PoC first: Tavily Search + Crawl4AI (Playwright only for permitted dynamic pages), API/JSON-LD first; compare Exa/Firecrawl if needed; official ATS APIs/career pages as direct discovery. Production provider not selected; source rights, Vietnam coverage, cost and actual accuracy pending. No unauthorized scraping, CAPTCHA bypass, auto apply or sending. Human applies. See [08 Technical Research](08-technical-research.md).

# Current source of truth

**Engineering Documentation Consolidation DC v0.1 — 29/11/2026.** Start here for implementation planning: [40 Consolidated Engineering Baseline](40-azync-consolidated-engineering-baseline.md) · [41 Domain Data and API Contracts](41-azync-domain-data-and-api-contracts.md) · [42 Master PoC and Acceptance Register](42-azync-master-poc-and-acceptance-register.md). Lean scope and design authorities unchanged. Technology v0.13, Step07 pending, conditional feasibility and production rights unresolved. Sprint Planning & Agent Handoff specification completed; owner setup and unresolved decisions pending. No PoC or repository execution yet. **AH v0.1 (29/11/2026):** [43 Azync Sprint Planning and Agent Handoff](43-azync-sprint-planning-and-agent-handoff.md) — 56-file Markdown repository starter delivered in conversation, 21 Sprint00 tasks plus release gate, 92 PoC register records, 22 LV mapped. Documentation validation passed; all experiments NOT_RUN. First owner setup then S00-01 only. O-01 remains pending; no actual repository/CI/deployment/production approval.

- [36 Lean MVP Scope and Product Requirements](36-azync-lean-mvp-scope-and-product-requirements.md)

- [37 Lean IA User Flows and Screen Inventory](37-azync-lean-ia-user-flows-and-screen-inventory.md)

- [08 Technical Research](08-technical-research.md)

# Tài liệu (01–35: foundation và lịch sử; 36–37: scope/UX hiện hành)

- [01 Product Vision](01-product-vision.md)

- [02 Market and Competitor Research](02-market-and-competitor-research.md)

- [03 Target Users and Pain Points](03-target-users-and-pain-points.md)

- [04 Business Requirements](04-business-requirements.md)

- [05 AI Agent Capabilities](05-ai-agent-capabilities.md)

- [06 MVP Scope](06-mvp-scope.md)

- [07 Business Model](07-business-model.md)

- [08 Technical Research](08-technical-research.md)

- [09 System Architecture](09-system-architecture.md)

- [10 Development Roadmap](10-development-roadmap.md)

- [11 Decision Register and Open Questions](11-decision-register-and-open-questions.md)

- [12 UI Design Foundation and Native Experience](12-ui-design-foundation-and-native-experience.md)

- [13 Azync Design Guidelines](13-azync-design-guidelines.md)

- [14 Azync Design Tokens](14-azync-design-tokens.md)

- [15 Azync Adaptive Component Specification](15-azync-adaptive-component-specification.md)

- [16 Azync Accessibility and Localization Guidelines](16-azync-accessibility-and-localization-guidelines.md)

- [17 Azync Design Handoff for Coding Agents](17-azync-design-handoff-for-coding-agents.md)

- [18 Azync Information Architecture & Content Hierarchy](18-azync-information-architecture-content-hierarchy.md)

- [19 Azync Agent Experience & Navigation Architecture](19-azync-agent-experience-navigation-architecture.md)

- [20 Azync Global Experience Guidelines](20-azync-global-experience-guidelines.md)

- [21 Azync Master Sitemap & MVP Traceability](21-azync-master-sitemap-mvp-traceability.md)

- [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md)

- [23 Azync Brand Guidelines & Asset Specification](23-azync-brand-guidelines-asset-specification.md)

- [24 Azync Brand Production & Agent Handoff](24-azync-brand-production-agent-handoff.md)

- [25 Azync User Journey and Authentication Flows](25-azync-user-journey-and-authentication-flows.md)

- [26 Azync Career Profile Flows](26-azync-career-profile-flows.md)

- [27 Azync Job Discovery and Matching Flows](27-azync-job-discovery-and-matching-flows.md)

- [28 Azync AI Agent and Automation Flows](28-azync-ai-agent-and-automation-flows.md)

- [29 Azync CV and Application Kit Flows](29-azync-cv-and-application-kit-flows.md)

- [30 Azync Application Tracking and Global Flows](30-azync-application-tracking-and-global-flows.md)

- [31 Azync Master User Flows and Validation](31-azync-master-user-flows-and-validation.md)

- [32 Azync Screen Inventory Entry Jobs and Agent](32-azync-screen-inventory-entry-jobs-and-agent.md)

- [33 Azync Screen Inventory Workspace Profile and Global](33-azync-screen-inventory-workspace-profile-and-global.md)

- [34 Azync Shared Surfaces States and Admin Inventory](34-azync-shared-surfaces-states-and-admin-inventory.md)

- [35 Azync Master Screen Inventory and Traceability](35-azync-master-screen-inventory-and-traceability.md)

# Bước tiếp theo

**Design Foundation Step 01–10 hoàn tất — Azync UI Design Specification v1.0.** Modern Intelligence; Soft Graphite + Muted Violet, Pure White/AMOLED Black, fixed brand, System appearance, Job Matching monochrome; không gradient/cyberpunk. Be Vietnam Pro app UI, native font system controls; Body 15, weights 400/500/600, Lucide + native icons, stroke 2.0. 4-point base + 8-point rhythm, adaptive margins, context-aware spacious, Card/List theo nghiệp vụ, radius 16 kể cả button/input, touch targets 44 iOS/48 Android, edge-to-edge. Centralized design tokens trong file config riêng, không hardcode; format/integration TBD. Tonal elevation, Card/Button no shadow, graphite/flat black tùy nghiệp vụ; Shared Frosted Glass violet tint nhẹ chỉ navigation/floating controls, automatic solid fallback. Native-first motion, spring chọn lọc, native scroll/back, iOS highlight/Android ripple, native haptic mặc định, neutral pulse skeleton không gradient, Agent stages thật, batch fade, Reduce Motion theo OS. Tokens v0.1 đề xuất. Shared/Adaptive/System components; iOS floating glass, Android glass gần mép dưới; Agent control nổi đè navigation dùng primary color, 5 destinations giữ nguyên; Component Catalog khi development. Tên thương hiệu đã chọn: Azync — AI Career Agent (availability chưa xác minh). WCAG 2.2 AA tham chiếu + platform guidelines, OS text scaling, VoiceOver/TalkBack, per-device System/Light/Dark appearance và đổi theme tức thời, Increase Contrast khi hỗ trợ, adaptive 5-destination fallback, automated + device testing, centralized localization (VI Must/EN Should). Các Page 13–17 là quy chuẩn chuyên biệt, Page 12 là nghiên cứu. Tokens v0.1 baseline cần validation, version/changelog/decision log; Coding Agents tái sử dụng component, tuân thủ quality gates và xin duyệt khi đổi quy chuẩn. Information Architecture & Sitemap v1.0 và Branding Guidelines v1.0 hoàn tất; User Journey/Flows đã hoàn tất; Screen Inventory v1.0 đã hoàn tất; Wireframe Design tiếp theo. Đóng gói Markdown/ZIP cho Coding Agents sau research (đề xuất, chưa xuất). Chưa thiết kế screen hoặc chọn stack. Technical feasibility vẫn là điều kiện trước khi khóa kiến trúc; Web Search chưa xác nhận quyền khai thác, quota/giá/stack TBD.

## Information Architecture v1.0

IA v1.0 historical scope; Lean IA tại [37 Lean IA User Flows and Screen Inventory](37-azync-lean-ia-user-flows-and-screen-inventory.md) giữ 5 destinations, one goal, no Guest.

## Branding Guidelines v1.0

Brand Guidelines v1.1 (27/11/2026) đã chốt; AZ Fusion master/launcher, semi-custom Be Vietnam Pro wordmark, tagline Your career, in sync. Agent Symbol đã được user duyệt theo ảnh PNG tham chiếu tại [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md): đầu robot tối giản, shell trắng, visor graphite, hai mắt tím, mảng tím nổi bật với monogram AZ trắng. Không còn ràng buộc Hero Crest hoặc cảm hứng nhân vật game. Hình ảnh đã duyệt về nhận diện; vector production, chuẩn hóa màu theo token, monochrome/micro glyph và kiểm thử 16–28 logical units vẫn TBD. Không tự biến đổi master logo hoặc redraw Agent ngoài approval. Floating Agent và Chat Avatar dùng approved robot glyph, không dùng AZ Fusion độc lập; primary colors, 64/28/24 baseline, label/selected semantics, native behavior và IA giữ nguyên. Static logo, status riêng. Production assets/validation/legal clearance chưa hoàn thành; hoàn thiện trước High-fidelity UI. Lean v2.0 giữ nguyên brand; PoC trước wireframe, vector production trước high fidelity.

## User Journey & User Flows v1.0

User Flow v1.0: 88 prior flows/34 scenarios historical. Lean: 17 grouped families/22 acceptance checks. [37 Lean IA User Flows and Screen Inventory](37-azync-lean-ia-user-flows-and-screen-inventory.md)

**Historical discovery decision (27/11/2026; reader choice superseded by Step 05 on 28/11/2026):** Provider-independent autonomous job discovery + permitted web reading; Google optional, not required. PoC first: Tavily Search + Crawl4AI (Playwright only for permitted dynamic pages), API/JSON-LD first; compare Exa/Firecrawl if needed; official ATS APIs/career pages as direct discovery. Production provider not selected; source rights, Vietnam coverage, cost and actual accuracy pending. No unauthorized scraping, CAPTCHA bypass, auto apply or sending. Human applies. See [08 Technical Research](08-technical-research.md).

## Screen Inventory v1.0

Screen Inventory v1.0: 44 mobile/8 Admin families historical. Lean: 27 mobile families, no dedicated Admin UI. Next: feasibility PoC then wireframe. [37 Lean IA User Flows and Screen Inventory](37-azync-lean-ia-user-flows-and-screen-inventory.md)
