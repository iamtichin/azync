**HISTORICAL sitemap/83-row traceability v1.0.** Current scope trace 84 entries at [36 Lean MVP Scope](36-azync-lean-mvp-scope-and-product-requirements.md); 17 flow families, 27 mobile logical screen families at [37 Lean IA and Flows](37-azync-lean-ia-user-flows-and-screen-inventory.md). Do not implement old 44/8 inventory or deferred features.

**IA v1.0 · Azync — AI Career Agent · 26/11/2026.** Workshop IA Step 01–05 đã xác nhận. Quyết định IA là tổ chức trải nghiệm, không thay đổi MoSCoW, không phải screen inventory, routing, database hay tech stack. Tham chiếu [04 Business Requirements](04-business-requirements.md), [05 AI Agent Capabilities](05-ai-agent-capabilities.md), [06 MVP Scope](06-mvp-scope.md), [13 Design Guidelines](13-azync-design-guidelines.md).

# Master Sitemap

[M] Must, [S] Should, [C] Could, [P] đề xuất tổ chức thông tin, [TBD] chưa chốt. Node không gắn nhãn là nhóm/chức năng con; không tương ứng một screen. Những quyết định UX không tăng số hạng mục MoSCoW.

## Application Entry

- Authentication [M]: Email/password, create account, Google Sign-in [S], recovery [TBD].

- Guest [S]: explore DB Jobs, search/filter, detail, source, CV template preview, contextual auth gate.

- Progressive Onboarding [M]: intro, intent, preferences, basic career evidence, notification permission, Agent guidance, skip nonessential.

## Home [M]

- Career Dashboard: completeness, Saved/Applied counts, CV usage.

- Context-aware quick actions: Jobs, complete Profile, create CV, Agent, manage applications.

- Global Notification Center entry; Profile shortcut [P].

## Jobs [M]

- DB-first Feed: personalized opportunities, High/Medium/Low, Stretch [S], search/filter/results.

- Job Detail: identity/company, availability/source, match summary, requirements, analysis, skill gap/evidence, full JD được phép, benefits/additional info nếu công bố.

- Job Actions: save/unsave, Ask Agent, prepare Kit after confirmation, open source, confirm Applied.

- Saved Jobs collection (same state as Tracker Saved).

- Manual Job URL [S].

- System dependencies: shared repository, Google Search discovery [M] subject to feasibility, normalize/dedup, expiration/unverified retained, optional TopCV/ITviec/VietnamWorks [S] if feasible.

## Agent [M]

- Task-oriented Chat: current/new conversation, contextual capability suggestions, allowed context, real stages, recommended jobs, approvals and result links.

- Chat History: list/classification/reopen/rename/delete.

- Agent Management: status, authorization, search criteria, schedule hourly/daily/weekly within quota, Run Now/Pause/Resume, usage/cost.

- Execution History: list/detail, times/sources/counts, complete/no new results/failure, retry when appropriate.

- System: one personal Agent, planning/tools, matching, JD analysis, memory, approval, retry/fallback; no raw internal logs in mobile.

## Workspace [M]

- Landing: last group, CV Library on first visit.

- CV Library: collection/storage, detail/preview, create manual/from Profile/AI, template selection ATS [M], Modern/Developer/Intern-Fresher/Professional [S], fixed editor, overwrite confirmation, duplicate [S], delete, PDF export.

- Application Kits: collection, proactive proposal for High Match, confirmation, target job, tailored CV, cover letter/email, checklist, skill gap, export PDF/copy text, source.

- Application Tracker: Saved/Applied only, list [M], Kanban [S], record detail, job/company/date, used CV/letter/email, confirm status. Historical document snapshot policy TBD.

## Profile [M]

- Career Profile: personal info, technical skills/evidence, projects, work experiences, education, certs/awards, languages, professional links, career preferences; AI PDF import [S], chat-assisted update [S].

- Account Management: info, sign out; detailed recovery/security lifecycle TBD.

- App Settings: System/Light/Dark [M], VI [M]/EN [S], notification preferences, Privacy & Security, Agent Settings shortcut; data management [TBD], About/Support [P].

- Subscription: Free/Basic/Premium entitlements [S], plan/usage, expiration, sandbox payment, transaction history; core usage/quota remains [M].

## Global Experiences

- Notification Center [M], push [M], deep links and contextual auth, permission/approval gates, quota gates, state/error/loading/recovery, offline read-only [S], accessibility/design quality across mobile.

- Android & iOS [M], Android first.

## Web Administration (separate)

- Basic Dashboard [M], Agent Log Center [M], AI cost/token monitoring [M], security/audit logs [M], usage/quota system [M].

- Job Repository Admin [S], User Management [S], Payment Dashboard [S], CV Template Admin [C].

- Webhook verification/idempotency [S] system capability, not screen.

# Relationship map

| From | To | Intent |
|---|---|---|
| Home | Profile/Jobs/Workspace/Agent | Quick actions |
| Job Detail | Agent | Contextual JD analysis |
| Agent | Jobs/Workspace/Profile/Settings | View/edit canonical result with approval |
| Match Analysis | Profile evidence | Explain relevance |
| Job Detail | Application Kit | Prepare after confirmation |
| Jobs Saved | Tracker Saved | Same state |
| Tracker | Job Detail | View original job |
| Notification | Job/Kit/Execution/Profile | Deep link |
| Quota Gate | Usage/Subscription | Entitlement and limits |

Cross-module links preserve origin and native back, check access, don't execute writes. Guest separate Explore Navigation. Navigation and user flows remain logical, not technical routes.

# MVP traceability

Each item below is taken from Page 06. Mapping coverage means responsibility identified, not feature delivered/tested. Grouped UI nodes do not change priorities.

| Trace ID | Hạng mục Page 06 | IA responsibility |
|---|---|---|
| M-01 | Email/Password Authentication | Entry |
| M-02 | Onboarding | Entry |
| S-01 | Google Sign-in | Entry |
| S-02 | Guest Mode | Entry |
| M-03 | Personal Information | Profile |
| M-04 | Evidence-based Skills | Profile |
| M-05 | Project Management | Profile |
| M-06 | Work Experience Management | Profile |
| M-07 | Education, Certifications, Languages | Profile |
| M-08 | Professional Links | Profile |
| M-09 | Career Preferences | Profile |
| S-03 | Import CV PDF bằng AI | Profile |
| S-04 | Cập nhật Profile qua Agent Chat | Profile |
| M-10 | Shared Job Repository | Jobs / System: shared repository |
| M-11 | Database-first Job Feed | Jobs + System |
| M-12 | Google Search Discovery | Agent / System: permitted discovery; feasibility TBD |
| M-13 | Job Normalization & Deduplication | Jobs / System: dedup |
| M-14 | Job Expiration Management | Jobs / System: expiry |
| M-15 | Advanced Search & Filter | Jobs + System |
| M-16 | High / Medium / Low Matching | Jobs + System |
| S-05 | TopCV, ITviec, VietnamWorks nếu khả thi | Agent / System: feasibility |
| S-06 | Manual Job URL | Jobs + System |
| S-07 | Stretch Opportunities | Jobs + System |
| M-17 | Personal AI Agent | Agent + System |
| M-18 | Agent Planning & Tool Calling | Agent + System |
| M-19 | Scheduled Job Hunting | Agent + System |
| M-20 | Manual Agent Execution | Agent + System |
| M-21 | Agent Chat | Agent + System |
| M-22 | Career Profile Matching | Jobs / Agent: evidence |
| M-23 | JD Analysis & Skill Gap | Jobs / Agent: JD detail |
| M-24 | Agent Memory & Chat History | Agent: separate memory/history |
| M-25 | Approval Management | Agent + System |
| M-26 | Retry & Fallback | Agent / System |
| M-27 | Agent History | Agent + System |
| M-28 | CV Library & Storage Limit | Workspace |
| M-29 | CV Builder từ Career Profile | Workspace |
| M-30 | CV Builder thủ công | Workspace |
| M-31 | AI CV Generation | Workspace |
| M-32 | CV Editor với template cố định | Workspace |
| M-33 | ATS-friendly CV Template | Workspace |
| M-34 | Overwrite Confirmation | Workspace |
| M-35 | PDF Export | Workspace |
| M-36 | Application Kit Generator | Workspace |
| M-37 | Saved / Applied Tracking | Workspace |
| M-38 | Tracker List View | Workspace |
| S-08 | Các nhóm template còn lại | Workspace |
| S-09 | Duplicate CV | Workspace |
| S-10 | Tracker Kanban View | Workspace |
| M-39 | Career Dashboard | Home / Global / Agent / Profile |
| M-40 | Bottom Navigation 5 tabs | Home / Global / Agent / Profile |
| M-41 | Push Notification | Global push |
| M-42 | In-app Notification Center | Global Notification Center |
| M-43 | Agent Settings & Usage | Agent Settings |
| M-44 | Vietnamese Localization | Global localization |
| M-45 | Light & Dark Mode | Profile / all components |
| M-46 | Android & iOS | Mobile platform quality |
| S-11 | English Localization | Global localization |
| S-12 | Offline Viewing | Jobs / Workspace cache |
| M-47 | Usage & Quota Management | System / Agent & contextual quota |
| M-48 | Web Admin Dashboard cơ bản | Web Admin + System |
| M-49 | Agent Log Center | Web Admin + System |
| M-50 | AI Cost & Token Monitoring | Web Admin + System |
| M-51 | Security & Audit Logs | Web Admin + System |
| S-13 | Job Repository Administration | Web Admin + System |
| S-14 | User Management | Web Admin + System |
| C-01 | CV Template Administration | Web Admin + System |
| M-52 | Personal Data Encryption | Cross-cutting security |
| M-53 | Agent-safe Career Profile | Cross-cutting security |
| M-54 | Access Control | Cross-cutting security |
| M-55 | Sensitive Data Masking | Cross-cutting security |
| M-56 | Secure Offline Data | Cross-cutting security |
| M-57 | Prompt Injection Protection | Cross-cutting security |
| S-15 | Free / Basic / Premium Entitlements | Profile / Admin / System |
| S-16 | Payment Sandbox | Profile / Admin / System |
| S-17 | Transaction History | Profile / Admin / System |
| S-18 | Webhook Verification & Idempotency | System: sandbox verification |
| S-19 | Plan Expiration Management | Profile / Admin / System |
| S-20 | Admin Payment Dashboard | Web Admin: payments |
| W-01 | Production Payment | Ngoài MVP |
| W-02 | Market Intelligence | Ngoài MVP |
| W-03 | Automatic Job Application | Ngoài MVP |
| W-04 | Advanced Career Coaching | Ngoài MVP |
| W-05 | Mở rộng ngoài ngành IT | Ngoài MVP |

**Tổng:** 57 Must, 20 Should, 1 Could, 5 Won't. Trace IDs là nhãn tham chiếu mới cho bảng IA, không thay ID nghiệp vụ.

# Validation scenarios đề xuất

| Scenario | Logical path / expected rule |
|---|---|
| New user | Auth → onboarding → Home → Profile → Jobs; skip nonessential |
| Manual browsing | Jobs DB → filter → detail → save → Tracker; no external Agent run |
| Scheduled discovery | Authorization/settings → run → notification even no results → execution detail |
| High Match Kit | Job → Agent analysis → proposal → approval → Workspace → export |
| Apply | Open original URL → user applies externally → confirm Applied; no auto-apply |
| Conversation continuity | Floating Agent last state → history/new context → canonical result; return origin |
| Guest conversion | Explore → auth gate → sign in/onboard if required → check access → intended object |
| Full CV storage | Explain limit → manually manage existing CV → eligible create, no auto delete/overwrite |
| Expired subscription | Retain existing CV view/export, block create if over limit |
| Stale deep link | Auth/access/existence check → clear unavailable → safe fallback |
| Accessibility | Large text nav fallback retains all 5 destinations for registered user; system behavior |

Coverage checked against Page 06 at documentation level; no actual usability, feasibility, security, accessibility, or runtime tests. No source access verified. No scope changes.

# Open decisions and handoff

Required/skippable onboarding fields, recovery/lifecycle; feed paging, freshness/dedup, matching rubric; quotas/pricing/periods; Kit cardinality/storage and applied snapshot; Profile completeness; chat/memory retention, deletion/export and agent context retrieval; state recovery after restart and actual navigation visibility/large-text fallback; platform APIs, source feasibility, tech stack. Keep TBD; do not invent. Branding Guidelines v1.0 confirmed; next User Journey/User Flows, Screen Inventory, Wireframes, High-fidelity and handoff. Final brand assets before High-fidelity. Independent robot glyph is visual identity only, no change to sitemap or traceability. Changelog v1.0 26/11/2026: IA Step 01–05 confirmed, Master Sitemap approved, no MoSCoW changes.

- [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md)

- [23 Azync Brand Guidelines & Asset Specification](23-azync-brand-guidelines-asset-specification.md)

- [24 Azync Brand Production & Agent Handoff](24-azync-brand-production-agent-handoff.md)

User Journey & User Flows v1.0 đã hoàn tất workshop Step 01–08, 88 flow IDs, 34 validation scenarios đề xuất, 83 hạng mục MoSCoW được ánh xạ (57 M/20 S/1 C/5 W loại trừ). Step 01–02 user xác nhận; Step 03–08 là phương án trợ lý chọn và tự review theo ủy quyền, không phải lựa chọn riêng do user trực tiếp xác nhận. Chưa triển khai hoặc chạy test runtime. Design Foundation v1.0, IA v1.0, Brand Guidelines v1.1 và MoSCoW giữ nguyên. Tiếp theo Screen Inventory; brand asset production trước high-fidelity. [31 Azync Master User Flows and Validation](31-azync-master-user-flows-and-validation.md).

# Screen Inventory reference

Screen Inventory v1.0 — hoàn tất ở cấp tài liệu theo ủy quyền user (Đề xuất): 44 mobile logical screen families (37 core-related/4 S/3 G-TBD), 8 Web Admin families (4 core/3 S/1 C), 13 overlay patterns, 10 system/external surfaces, 9 background responsibilities và 12 shared states. 84 unique surface IDs; 88/88 User Flows, 83/83 MoSCoW items (W excluded), 34 existing VAL scenarios mapped. Không đồng nghĩa số route/artboard/implementation hoặc test passed. 5 destinations, User Flows v1.0, IA v1.0, Design Foundation v1.0, Brand Guidelines v1.1 và MoSCoW không đổi. Wireframe Design tiếp theo, theo 6 batches tại [35 Azync Master Screen Inventory and Traceability](35-azync-master-screen-inventory-and-traceability.md). Brand production trước high-fidelity, source feasibility vẫn gate sớm; không chọn tech stack.
