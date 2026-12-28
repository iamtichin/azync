**CURRENT — Lean Decision Register v2.0.** D01–15 and older UX decisions retained as historical; current scope is [36 Lean MVP Scope and Product Requirements](36-azync-lean-mvp-scope-and-product-requirements.md)

**CURRENT — Technology Stack v0.13 (29/11/2026):** NestJS/TypeScript confirmed; independent AI SDK package + Azync orchestration; local file context PoC. Nghimmo third-party gateway for development/synthetic data only, user reports 10M tokens (accounting unverified). Anthropic-compatible /v1/messages with @ai-sdk/anthropic candidate; OpenAI-compatible alternative. Model aliases from user screenshots: nghi/claude-sonnet-5.5 primary candidate, nghi/claude-haiku-5.5 lightweight candidate, nghi/claude-sonnet-5 fallback candidate, nghi/claude-haiku-4.5 alternative. No automatic Opus/Fable or CLI runtime. Gateway root currently advertises endpoints, not proof of model identity, tool support, privacy or quota. GW01–14 compatibility and rights gates required before real data; no calls executed. [Research](08-technical-research.md). Step 04 CONFIRMED by user: PostgreSQL + Drizzle ORM. Proposed pg driver, drizzle-kit migrations, shared database package, same engine local/VPS. Exact versions and runtime PoCs pending. Step 05 CONFIRMED by user: TypeScript-first Tavily Search + permitted ATS read APIs + guarded HTTP/Cheerio/JobPosting JSON-LD + isolated Playwright only for permitted JS-rendered pages. Crawl4AI remains optional comparator, not default; Firecrawl managed alternative, Exa/Brave search alternatives. No production rights, coverage or benchmark verified; existing discovery product decision unchanged. Step 06 CONFIRMED by user: pg-boss + PostgreSQL + NestJS worker, domain-owned daily schedule and transactional enqueue via fromDrizzle; no Redis by default. Graphile Worker and BullMQ Redis alternatives; BullMQ PostgreSQL backend documented but stable package/Nest integration parity unverified. P04 runtime validation pending. Step 07 candidate pending user: feature-first MVVM + selective domain, Riverpod Notifier/AsyncNotifier and DI, GoRouter StatefulShellRoute, Dio, Freezed/json_serializable, native registered form renderer, REST durable task polling + optional SSE chat view, secure storage and non-sensitive preferences. No offline database or second DI framework. Mobile PoC pending. Step 08 USER ACCEPTED CONDITIONALLY: Option A Better Auth + database-backed sessions; PoC NestJS integration, PostgreSQL/Drizzle sessions, Flutter Bearer plugin, secure token storage/expiry/revocation, password reset/email verification, integration and security tests. Not production-approved. Step 09 USER ACCEPTED CONDITIONALLY: Option A server-side Playwright Chromium + trusted HTML/CSS fixed templates; P05 not executed, React PDF fallback candidate. Renderer isolated from untrusted Job Discovery browser (no shared process/context/profile/credentials). Typed CV content independent of Profile, explicit save, immutable internal revision snapshots proposed, PDF generated through existing NestJS/pg-boss worker; preview/export same snapshot. Private storage port, local filesystem for dev/CI, S3-compatible production candidate (R2 not selected); authenticated API streaming, pdfrx preview and printing/share candidates. Provider, fonts/layouts, retention, revision limits, resource budget and exact versions TBD. No production approval or scope expansion. Step 10 USER ACCEPTED CONDITIONALLY (Option A1, 29/11/2026): FCM via Firebase Admin + FlutterFire, provider-neutral device registration, FID-first subject to SDK/runtime compatibility; PostgreSQL canonical in-app records, NestJS/pg-boss transactional enqueue first (P04), outbox dispatcher fallback only, binding-version fence and generic notification+data payload, authorized deep links, best-effort push. REST-first durable task/transcript recovery and lifecycle-aware polling; SSE optional enhancement after P06.7, batched PostgreSQL checkpoints + optional LISTEN/NOTIFY wake-up signal, no shared process memory, no Redis/WebSocket default. P06.1–8 unrun; exact SDK/runtime, TTL, binding lifetime, retention, data rights, polling intervals and VPS budget TBD. No production approval. Step 11 USER ACCEPTED CONDITIONALLY (Option A, 29/11/2026): Native-first observability; Pino/nestjs-pino structured allowlisted logs, OpenTelemetry trace/context instrumentation, prom-client low-cardinality metrics, NestJS Terminus health, PostgreSQL canonical execution/usage/audit records and protected masked operator CLI/query. Prometheus/Grafana staged after resource PoC; synthetic fixtures and deterministic policy checks plus human-reviewed evaluations; Promptfoo, Langfuse/Phoenix and Sentry optional after compatibility/privacy/resource checks. No default Redis/ClickHouse/Loki/Tempo or dedicated Admin UI. Instrumentation begins before/alongside Sprint 00 PoCs. P07.1–10 unexecuted; retention, SDK versions, trace backend, operator access, budget, external uptime check and thresholds TBD. No production approval. Step 12 USER ACCEPTED CONDITIONALLY (Option A, 29/11/2026): Native defense-in-depth; Better Auth, Helmet, NestJS Throttler, Zod, server RBAC/ownership/capability policies, durable budget and consent/approval fences; least-privilege PostgreSQL roles, selective RLS and standard AEAD/envelope encryption candidates subject to PoC; scoped secret-provider abstraction, Flutter secure storage, isolated discovery/PDF runtimes and enforced restricted egress. Gitleaks, OSV-Scanner, Trivy, ZAP plus native security regression; protected GitHub branches/workflows and human review, no production secrets/data to coding agents. Data classification, provider rights, consent, retention/deletion and backup reconciliation required; no default Vault/WAF/OPA/Redis/SIEM. P08.1–16 unexecuted; field list, key provider, runtime/network topology, limits, legal review, repository plan and exact versions TBD. No production approval. Step 13 USER ACCEPTED CONDITIONALLY (Option A, 29/11/2026): Compose-first VPS infrastructure; hybrid native Flutter/Android plus Docker Compose V2 services, pnpm workspaces/monorepo, pinned toolchain (Node 24 LTS and Ubuntu LTS candidates); single Linux VPS-first, Caddy (Nginx fallback), self-hosted PostgreSQL, S3-compatible private storage candidate, isolated discovery/renderer runtimes and scoped worker processes. GitHub Issues/Projects, short-lived branches, Git worktrees with separate test environments, GitHub Actions, GHCR immutable digest promotion and human-controlled production release. Encrypted off-host pg_dump backup and verified restore; PITR/managed DB/Coolify optional if evidence. P09.1–14 unexecuted; VPS/provider/region, exact versions, GitHub plan, resource/cost budget, backup retention/RPO/RTO TBD. No infrastructure provisioned or production approval; Step 07 mobile architecture candidate still unresolved. Step 14 USER ACCEPTED CONDITIONALLY (Option A, 29/11/2026): Native-first quality engineering; one TypeScript runner Vitest subject to NestJS DI/decorator/ESM/compiler compatibility (Jest fallback), @nestjs/testing/Supertest, Testcontainers real PostgreSQL and Compose full-system integration; flutter_test/integration_test and reviewed goldens, optional Patrol for native gaps; OpenAPI/Zod/oasdiff contract checks, real orchestrator + AI SDK mocks, versioned synthetic/held-out eval fixtures, Playwright/Poppler PDF validation, k6 mixed workload testing. Promptfoo/fast-check/Alchemist optional. GitHub required checks, evidence-driven agent tasks, reviewed changes to expectations and baselines, no live LLM or production data in default CI. P10.1–14 unexecuted; testing harnesses precede dependent PoCs, no duplicate business experiment suite. Coverage, device matrix, versions, performance thresholds and CI budgets TBD. No production approval. Step 07 mobile candidate unresolved; next proposed stage Final Technology Stack Review before consolidation/handoff.

**DC v0.1 current reconciliation (29/11/2026):** [40 Consolidated Engineering Baseline](40-azync-consolidated-engineering-baseline.md) · [41 Domain Data and API Contracts](41-azync-domain-data-and-api-contracts.md) · [42 Master PoC and Acceptance Register](42-azync-master-poc-and-acceptance-register.md). TS-01–14 are current inventory aliases, O-01–14 current open decisions, D/Q rows below historical where superseded by Lean or later technology decisions. No new user acceptance or production lock.

**CURRENT — Quyết định 28/11/2026:** Bỏ qua High-fidelity UI/Interactive High-fidelity Prototype theo user; Wireframe v2.1 (35 artboards, 27 families) làm baseline, Onboarding 6 bước đã duyệt; UI refinement và kiểm thử trên Flutter. [17 Final Product Design Handoff v2.1](17-azync-design-handoff-for-coding-agents.md) là handoff hiện hành. [38 Specification](38-azync-master-wireframe-specification-and-review.md) và [39 Visual Wireframe](39-azync-master-wireframe-visual-review.md). Technical feasibility/PoC tiếp theo; production assets, accessibility và device testing vẫn là gates, không tự coi đã pass. Những kế hoạch cũ yêu cầu high-fidelity không còn áp dụng.

**Architecture checkpoint — 28/11/2026:** [08 Feasibility execution specification](08-technical-research.md) and [09 Logical Architecture v0.1](09-system-architecture.md) saved. Delegated conditional baseline: modular monolith + durable background worker/scheduler, controlled single logical Agent, relational transactional model, provider adapters, isolated source reading, server-side policy. No runtime PoC or final stack selected. Next joint decision: Technology Stack candidates and experiment budget; architecture finalization after evidence. Older Q01 Google-required framing and Full MVP decisions historical.

# Active decisions

Lean MVP v2.0: [36 Lean MVP Scope and Product Requirements](36-azync-lean-mvp-scope-and-product-requirements.md); UX/flow/screen: [37 Lean IA User Flows and Screen Inventory](37-azync-lean-ia-user-flows-and-screen-inventory.md). Provider-independent discovery + permitted web reading + extract actual JD; Adaptive AI CV Builder with user-selected fixed templates, dynamic optional input; Agent prepares Kit, human alone applies and confirms Applied. 12 delivery packages, 17 grouped flow families (1 conditional), 27 mobile logical screen families including gates; 5 destinations, Design Foundation v1.0, Brand Guidelines v1.1. Android first; iOS release, paid tiers/payment and dedicated Admin UI deferred. 84 trace entries (58 M/1 S/20 D/5 W; trace entries not independent features). Protected observability/quota/security retained.

User-confirmed: provider-independent discovery plus web reading; direct CV creation with templates and adaptive optional questions; human alone applies. Delegated refinements unchanged. **Historical discovery decision (27/11/2026; reader choice superseded by Step 05 on 28/11/2026):** Provider-independent autonomous job discovery + permitted web reading; Google optional, not required. PoC first: Tavily Search + Crawl4AI (Playwright only for permitted dynamic pages), API/JSON-LD first; compare Exa/Firecrawl if needed; official ATS APIs/career pages as direct discovery. Production provider not selected; source rights, Vietnam coverage, cost and actual accuracy pending. No unauthorized scraping, CAPTCHA bypass, auto apply or sending. Human applies. See [08 Technical Research](08-technical-research.md).

Current open decisions are O-01–O-14 in [40 Consolidated Engineering Baseline](40-azync-consolidated-engineering-baseline.md); historical Q01–12 below retain context. Step07 candidate still pending explicit acceptance, production providers/rights, budget, versions, retention, corpus and thresholds TBD. Payment/paid plans/Guest/offline/iOS questions deferred under Lean MVP. No runtime test.

# Historical Product Discovery Decision Register

| ID | Step | Quyết định |
|---|---|---|
| D01 | 1–2 | Portfolio; IT Intern/Fresher Việt Nam; một Agent cá nhân; mở rộng ngành sau MVP |
| D02 | 3–5 | AI Job Aggregator trong Job Hunting Workspace; signature tìm tự động + hồ sơ theo JD; học hỏi TopCV/ITviec |
| D03 | 3 | Tiết kiệm thời gian, giảm bỏ lỡ, trùng/hết hạn, quản lý ứng tuyển; tạm dừng Agent khi tìm được việc |
| D04 | 5–6A | Một Career Profile, nhiều mục tiêu; evidence-based Skills liên kết Projects/Experiences; CV độc lập, không tự đồng bộ |
| D05 | 6B | Database-first, kho dùng chung + dữ liệu riêng; Google Search, TopCV, ITviec, VietnamWorks, URL thủ công tùy khả thi; một bản ghi mỗi job; giữ tin hết hạn/chưa xác minh |
| D06 | 6B | Tìm theo vị trí, ngày đăng, địa điểm; High/Medium/Low; Stretch Opportunities riêng |
| D07 | 6C | CV thủ công, từ Profile, chat, nhân bản; template cố định; ghi đè có cảnh báo; Free 5 CV; không tự xóa |
| D08 | 6C | Kit gồm CV, Cover Letter, email, checklist, Skill Gap; đề xuất High Match, tạo sau xác nhận; tự ứng tuyển tại nguồn; Saved/Applied; List/Kanban |
| D09 | 6D | Lịch theo giờ/ngày/tuần; thông báo sau lần chạy kể cả không có kết quả; Push/In-app; Pause vẫn Run Now; quota và tái sử dụng phân tích |
| D10 | 7,10 | Agent lập kế hoạch/chọn tool/điều chỉnh trong quyền; cấp quyền tìm ngoài, phân tích, thông báo theo lịch lúc kích hoạt; thay đổi hồ sơ/CV/lịch/tiêu chí/trạng thái/gói cần xác nhận |
| D11 | 7–8 | Log Center trên Web Admin riêng; đánh giá relevance, accuracy, quality, completion, latency, cost, unsupported claims |
| D12 | 8 | Home/Jobs/Agent/Workspace/Profile; chat-first; email/password, Google, Guest; Modern AI; Android trước iOS; Việt/Anh; light/dark; offline xem |
| D13 | 8 | Mã hóa PII; Agent-safe Profile, access control, masking, secure offline, prompt injection protection |
| D14 | 9–10 | Free/Basic/Premium; mua kỳ hạn không auto-renew; Sandbox should-have; VNPay nghiên cứu; giữ CV khi hết hạn, xem/xuất, không tạo thêm nếu vượt quota |
| D15 | 10 | 3–4 tháng, solo + coding agents; bộ CV/Profile/JD và expected results; Web Admin đầy đủ theo giai đoạn; UI/UX Research tiếp theo |

# Historical Open Questions and Current Disposition

| ID | TBD | Điều kiện chốt |
|---|---|---|
| Q01 | Quyền truy cập và cách tìm Google/TopCV/ITviec/VietnamWorks; giới hạn lưu JD/logo | Custom Search JSON API đóng khách mới, transition 01/01/2027; kiểm tra giải pháp hợp lệ, điều khoản, PoC; nếu không khả thi cần duyệt lại Must-have |
| Q02 | Freshness, ngưỡng đủ dữ liệu, dedup key, trạng thái hết hạn/chưa xác minh | Định nghĩa nghiệp vụ và test |
| Q03 | Matching rubric, Stretch threshold, evidence quality, xử lý yêu cầu thiếu dữ liệu | Bộ kiểm thử có nhãn |
| Q04 | Quota tự động/thủ công, số job/run, AI CV/Kit, reset, retry, ngân sách | Đo chi phí và tải |
| Q05 | Basic/Premium CV limit, giá, kỳ hạn, template entitlements, upgrade/cancel/refund | Business + payment research |
| Q06 | Cổng sandbox, xác minh giao dịch, chính sách store khi phát hành | Technical research; không thu tiền thật |
| Q07 | Guest scope đã chốt IA (Explore read-only, không AI); trường onboarding bắt buộc/skippable cụ thể và CV lịch sử ứng tuyển khi bị xóa/ghi đè | UX và quy tắc lưu dữ liệu |
| Q08 | PII field list, redaction chat/PDF, key management, retention, offline security, admin access | Threat model và kiểm thử |
| Q09 | Agent topology, LLM, backend, database, scheduler, notification, observability tooling | Technical research; chưa chọn |
| Q10 | Ngưỡng đánh giá Agent, kích thước dataset, test users, tiêu chí hiệu năng | Baseline thực nghiệm |
| Q11 | Phân bổ 3–4 tháng, khả năng hoàn thành toàn bộ Must-have và iOS | Ước lượng sau feasibility; không tự hạ ưu tiên |
| Q12 | Sitemap, UI/UX cụ thể, flow xác nhận trong chat, điều hướng tới Kit | Design Foundation, IA, Branding và User Flows đã chốt cấp tài liệu; Screen Inventory tiếp theo |

# Design Foundation decision register

| ID | Quyết định |
|---|---|
| UI-D01 | Tên Azync — AI Career Agent; availability chưa xác minh |
| UI-D02 | Modern Intelligence; Brand-first Adaptive; native-first motion; không gradient/cyberpunk |
| UI-D03 | Soft Graphite/Muted Violet, Pure White/AMOLED Black, Be Vietnam Pro, radius 16, spacing 4/8, centralized config |
| UI-D04 | Tonal elevation, no shadow Card/Button; shared tinted glass chỉ nav/floating, solid fallback |
| UI-D05 | Shared/Adaptive/System components; 5 destinations, floating Agent primary; Component Catalog |
| UI-D06 | WCAG 2.2 AA tham chiếu, OS scaling/contrast/motion, VoiceOver/TalkBack; device appearance, centralized localization |
| UI-D07 | Spec v1.0; Tokens v0.1 baseline; version/changelog; agent reuse/approval; full quality gates |
| UI-D08 | IA/Sitemap tiếp theo; Branding Research riêng trước screen; Page 12 research, 13–17 specs |

**UI TBD:** name availability, final logo/icon vectors, Agent production vector (visual reference approved) (tagline đã chốt); numeric tokens sau test; CV PDF fonts; material thresholds/platform APIs; navigation sizing/keyboard/large text fallback; spring constants; icon mapping; device matrix; config format/tooling; flows/screens (sitemap đã chốt); stack/architecture chưa chọn. Không sửa MoSCoW.

- [13 Azync Design Guidelines](13-azync-design-guidelines.md)

- [14 Azync Design Tokens](14-azync-design-tokens.md)

- [15 Azync Adaptive Component Specification](15-azync-adaptive-component-specification.md)

- [16 Azync Accessibility and Localization Guidelines](16-azync-accessibility-and-localization-guidelines.md)

- [17 Azync Design Handoff for Coding Agents](17-azync-design-handoff-for-coding-agents.md)

# IA decision register

| ID | Quyết định |
|---|---|
| IA-D01 | Hybrid Workspace, 5 destinations, canonical ownership; Saved dùng chung Jobs/Tracker |
| IA-D02 | Intent-based progressive disclosure; context-aware Home, evidence-oriented Profile, 3-level match, data sensitivity |
| IA-D03 | Task-oriented multiple conversations, create/save/reopen/rename/delete, riêng Memory/Execution, canonical links |
| IA-D04 | Independent tab stacks, contextual Agent, preserve origin, visible nav browsing, focus/keyboard exceptions; last Agent state |
| IA-D05 | Guest Explore Should, contextual auth, progressive onboarding skip nonessential, separate permissions |
| IA-D06 | Per-run push/in-app even zero results; timeline read/unread; settings ownership, per-device locale, contextual quota, read-only offline Should |
| IA-D07 | Master Sitemap v1.0 approved, CV Library first/last group, contextual conversation reuse/new, login/onboard/access check then deep link |
| IA-D08 | Page 18–21, preserve MoSCoW; Branding Research next before screens |

**IA TBD:** required fields, recovery, paging, freshness/matching rubric, retention/deletion/export, memory retrieval, Kit storage/cardinality, applied snapshot, completeness, quota/prices, restart restoration, exact navigation visibility/fallback, feasibility/stack. No automatic scope expansion.

- [18 Azync Information Architecture & Content Hierarchy](18-azync-information-architecture-content-hierarchy.md)

- [19 Azync Agent Experience & Navigation Architecture](19-azync-agent-experience-navigation-architecture.md)

- [20 Azync Global Experience Guidelines](20-azync-global-experience-guidelines.md)

- [21 Azync Master Sitemap & MVP Traceability](21-azync-master-sitemap-mvp-traceability.md)

# Quy tắc xử lý mâu thuẫn

Quyết định Step 10 ưu tiên hơn đề xuất trước: Android trước iOS nhưng cả hai Must-have; Light/Dark Must-have; Free 5 CV thay cho giới hạn chung 5; Web Admin đầy đủ là đích, chức năng mở rộng theo MoSCoW; lịch thông báo ngay sau run thay cho lịch digest độc lập. Các Page kỹ thuật chỉ giữ backlog nghiên cứu, chưa thiết kế kiến trúc.

Nguồn: câu trả lời workshop Step 1–10; nghiên cứu nền tảng chỉ là lịch sử.

# Branding Decision Register

| ID | Quyết định |
|---|---|
| BR-D01 | Async + Sync; Career Workspace with AI; Professional/Intelligent/Proactive/Minimal; Your career, in sync. |
| BR-D02 | AZ Fusion, soft angular, solid+cutout, asymmetry, refined minimal, monochrome + violet |
| BR-D03 | Azync title case, semi-custom Be Vietnam Pro, A/z, weight 600/tracking -0.02em baseline, optical kerning/lockup |
| BR-D04 | Violet/white default, graphite/lavender dark launcher, iOS layers and Android adaptive+monochrome |
| BR-D05 | Independent robot Agent for Floating Agent + Chat/AI; approved minimal robot symbol with prominent AZ monogram; reference PNG in Page 22. Supersedes all prior Agent concepts; production vector/validation TBD |
| BR-D06 | Static logo, separate state indicators, responsive glyphs, native feedback |
| BR-D07 | Usage rules, centralized asset manifest/version, BRAND-01–12; Pages 22–24; complete assets before high-fidelity; User Journey next |

**Brand TBD:** final master geometry, wordmark outlines/kerning/clear space, Agent production vector, color normalization, micro glyphs, actual export/platform validation, trademark/name/domain/store clearance. No new features or stack.

- [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md)

- [23 Azync Brand Guidelines & Asset Specification](23-azync-brand-guidelines-asset-specification.md)

- [24 Azync Brand Production & Agent Handoff](24-azync-brand-production-agent-handoff.md)

**BR-D05 revision v1.1:** Agent Symbol đã được user duyệt theo ảnh PNG tham chiếu tại [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md): đầu robot tối giản, shell trắng, visor graphite, hai mắt tím, mảng tím nổi bật với monogram AZ trắng. Không còn ràng buộc Hero Crest hoặc cảm hứng nhân vật game. Hình ảnh đã duyệt về nhận diện; vector production, chuẩn hóa màu theo token, monochrome/micro glyph và kiểm thử 16–28 logical units vẫn TBD. Không tự biến đổi master logo hoặc redraw Agent ngoài approval.

# User Flow Decision Register

User Journey & User Flows v1.0 đã hoàn tất workshop Step 01–08, 88 flow IDs, 34 validation scenarios đề xuất, 83 hạng mục MoSCoW được ánh xạ (57 M/20 S/1 C/5 W loại trừ). Step 01–02 user xác nhận; Step 03–08 là phương án trợ lý chọn và tự review theo ủy quyền, không phải lựa chọn riêng do user trực tiếp xác nhận. Chưa triển khai hoặc chạy test runtime. Design Foundation v1.0, IA v1.0, Brand Guidelines v1.1 và MoSCoW giữ nguyên. Tiếp theo Screen Inventory; brand asset production trước high-fidelity. [31 Azync Master User Flows and Validation](31-azync-master-user-flows-and-validation.md).

UF-D01–17 và review log chi tiết tại [31 Azync Master User Flows and Validation](31-azync-master-user-flows-and-validation.md). Các đề xuất cần chú ý: Kit CV tính slot, one current Kit/Job baseline, lịch sử snapshot pending feasibility, one active discovery run/account, applicable completeness, stale matching, separate pause/revoke, verified sandbox payment. Exact thresholds/quotas/storage/retention vẫn TBD.

Historical Google API constraints: Google Custom Search JSON API không mở cho khách hàng mới; khách hàng hiện có cần chuyển giải pháp trước 01/01/2027. Google no longer mandatory; provider-independent discovery is current. Release gates: Apple App Review account deletion, explicit permission trước khi chia sẻ personal data với third-party AI, equivalent login nếu Google S áp dụng điều 4.8; Google Play User Data deletion initiation trong/ngoài app; Payments policy cho digital goods. Cần nghiên cứu và reconcile trước release, không tự thêm vào MoSCoW hay production payment.

# Screen Inventory decision register

Screen Inventory v1.0 — hoàn tất ở cấp tài liệu theo ủy quyền user (Đề xuất): 44 mobile logical screen families (37 core-related/4 S/3 G-TBD), 8 Web Admin families (4 core/3 S/1 C), 13 overlay patterns, 10 system/external surfaces, 9 background responsibilities và 12 shared states. 84 unique surface IDs; 88/88 User Flows, 83/83 MoSCoW items (W excluded), 34 existing VAL scenarios mapped. Không đồng nghĩa số route/artboard/implementation hoặc test passed. 5 destinations, User Flows v1.0, IA v1.0, Design Foundation v1.0, Brand Guidelines v1.1 và MoSCoW không đổi. Wireframe Design tiếp theo, theo 6 batches tại [35 Azync Master Screen Inventory and Traceability](35-azync-master-screen-inventory-and-traceability.md). Brand production trước high-fidelity, source feasibility vẫn gate sớm; không chọn tech stack.

SI-D01 Lean Screen Architecture; SI-D02 one family onboarding and shared Guest browsing; SI-D03 Jobs feed/search modes, match evidence detail; SI-D04 Agent Chat root, separate management/history; SI-D05 Workspace one destination, shared CV editor and Kit review/detail, Kanban variant; SI-D06 Profile coherent sections/shared import-agent review; SI-D07 shared overlays/state/system/external/background separation, Web Admin distinct. Exact layouts, modal vs full-screen presentation under constraints, route names and stack TBD. No feature priority changes.
