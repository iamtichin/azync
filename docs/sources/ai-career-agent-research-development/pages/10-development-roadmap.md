**CURRENT — Lean MVP v2.0 Roadmap.** 3–4 tháng target chưa ước lượng; Android first. [36 Lean MVP Scope and Product Requirements](36-azync-lean-mvp-scope-and-product-requirements.md)

**Current phase (29/11/2026) — DC v0.1:** [40 Consolidated Engineering Baseline](40-azync-consolidated-engineering-baseline.md) · [41 Domain Data and API Contracts](41-azync-domain-data-and-api-contracts.md) · [42 Master PoC and Acceptance Register](42-azync-master-poc-and-acceptance-register.md). 14 research topics covered, Step07 decision remains open and all PoCs unrun. Consolidated engineering documentation prepared. Sprint Planning & Agent Handoff specification completed; owner setup and outstanding decisions before Sprint00.1 foundation, 00.2 CI/agent setup, 00.3 dependent core PoCs, 00.4 integrated validation, 00.5 architecture acceptance/version lock, Sprint01+ feature delivery. No committed sprint durations or staffing. Release-only gates staged before release; full product E2E grows with feature development. **AH v0.1 (29/11/2026):** [43 Azync Sprint Planning and Agent Handoff](43-azync-sprint-planning-and-agent-handoff.md) — 56-file Markdown repository starter delivered in conversation, 21 Sprint00 tasks plus release gate, 92 PoC register records, 22 LV mapped. Documentation validation passed; all experiments NOT_RUN. First owner setup then S00-01 only. O-01 remains pending; no actual repository/CI/deployment/production approval.

# Historical milestone proposal

| Phase | Outcome |
|---|---|
| 0 | Lean scope/flows reconciled |
| 1 | Feasibility PoC: permitted provider-independent discovery/web read, dynamic forms, daily scheduling/cost, VI PDF |
| 2 | Wireframe, production brand assets before high fidelity, design handoff; stack/architecture only after feasibility |
| 3 | Auth/Profile, DB-first jobs, discovery/matching, Agent scheduled/manual, notifications |
| 4 | Adaptive CV and full Job Detail Kit, two templates, review/export |
| 5 | Human application tracker, quotas, protected observability, security, Android demo/testing |
| 6 | Deferred backlog: iOS, payment, Admin UI, extras per Page 36 |

# Gates

Kiểm thử và security xuyên suốt. Mỗi milestone có demo end-to-end; chưa chốt số tuần, deadline từng milestone, ngân sách, ngưỡng nghiệm thu. Nếu core vượt thời gian, trình người dùng duyệt thay đổi phạm vi, không tự đổi MoSCoW. Không thu tiền thật, không auto-apply, không Market Intelligence trong MVP. UI component DoD và quality gates tại [17 Azync Design Handoff for Coding Agents](17-azync-design-handoff-for-coding-agents.md). Không coi Design Foundation hoàn tất là app đã nghiệm thu.

# Nguồn và quyết định

Baseline: câu trả lời Product Discovery Step 1–10 (25/11/2026). [Decision Register và TBD](11-decision-register-and-open-questions.md). Nghiên cứu Flutter ban đầu là tài liệu lịch sử, không ghi đè quyết định workshop.

IA v1.0: - [18 Azync Information Architecture & Content Hierarchy](18-azync-information-architecture-content-hierarchy.md)

- [19 Azync Agent Experience & Navigation Architecture](19-azync-agent-experience-navigation-architecture.md)

- [20 Azync Global Experience Guidelines](20-azync-global-experience-guidelines.md)

- [21 Azync Master Sitemap & MVP Traceability](21-azync-master-sitemap-mvp-traceability.md)

Brand Guidelines v1.1 (27/11/2026) đã chốt; AZ Fusion master/launcher, semi-custom Be Vietnam Pro wordmark, tagline Your career, in sync. Agent Symbol đã được user duyệt theo ảnh PNG tham chiếu tại [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md): đầu robot tối giản, shell trắng, visor graphite, hai mắt tím, mảng tím nổi bật với monogram AZ trắng. Không còn ràng buộc Hero Crest hoặc cảm hứng nhân vật game. Hình ảnh đã duyệt về nhận diện; vector production, chuẩn hóa màu theo token, monochrome/micro glyph và kiểm thử 16–28 logical units vẫn TBD. Không tự biến đổi master logo hoặc redraw Agent ngoài approval. Floating Agent và Chat Avatar dùng approved robot glyph, không dùng AZ Fusion độc lập; primary colors, 64/28/24 baseline, label/selected semantics, native behavior và IA giữ nguyên. Static logo, status riêng. Production assets/validation/legal clearance chưa hoàn thành; hoàn thiện trước High-fidelity UI. User Journey & User Flows tiếp theo.

- [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md)

- [23 Azync Brand Guidelines & Asset Specification](23-azync-brand-guidelines-asset-specification.md)

- [24 Azync Brand Production & Agent Handoff](24-azync-brand-production-agent-handoff.md)

User flows v1.0 historical; [37 Lean IA User Flows and Screen Inventory](37-azync-lean-ia-user-flows-and-screen-inventory.md)

**CURRENT — Discovery decision (27/11/2026):** Provider-independent autonomous job discovery + permitted web reading; Google optional, not required. PoC first: Tavily Search + Crawl4AI (Playwright only for permitted dynamic pages), API/JSON-LD first; compare Exa/Firecrawl if needed; official ATS APIs/career pages as direct discovery. Production provider not selected; source rights, Vietnam coverage, cost and actual accuracy pending. No unauthorized scraping, CAPTCHA bypass, auto apply or sending. Human applies. See [08 Technical Research](08-technical-research.md).

27 mobile logical families, no dedicated admin UI; PoC then wireframe, 22 acceptance checks not executed.
