**CURRENT — Lean MVP v2.0.** Chủ sản phẩm yêu cầu cập nhật Space và tự review: Provider-independent discovery + đọc web lấy dữ liệu job; người dùng tạo CV trong app, chọn template, Agent sinh input theo ngữ cảnh không hỏi lại dữ liệu đã có; giữ luồng ứng tuyển do con người. Các quyết định giảm phạm vi còn lại là đề xuất đã chọn theo ủy quyền rà soát, có thể đảo lại qua Decision Register. Full MVP v1.0 giữ làm lịch sử; tài liệu này ưu tiên khi xung đột. Brand Guidelines v1.1, Agent Symbol, Design Foundation v1.0 và năm destinations giữ nguyên. Không chọn stack, không cam kết 3–4 tháng hoặc public release.

# Product definition

**Agent discovers. Agent prepares. Human applies.** Azync là AI Career Workspace cho IT Intern/Fresher Việt Nam. Hai signature features: Proactive Career Agent (Permitted discovery → đọc website → extract/normalize/dedup → match → DB/notification); Adaptive AI CV Builder (template → đọc context → tự sinh câu hỏi/ô nhập → draft → người dùng sửa/duyệt → PDF). Application Assistance giữ Kit theo Job Detail. Con người tự mở nguồn, tự điền/nộp CV/gửi email, tự xác nhận Applied; Agent không có tool submit/apply/email/send/login third-party, kể cả user yêu cầu.

# MVP deliverables

| Package | Scope nghiệm thu |
|---|---|
| LP-01 Entry | Email/password, minimal progressive onboarding, persistent session, immediate verification/recovery theo release/security feasibility; không Google login/Guest |
| LP-02 Profile | Một Profile, một goal active, skills + projects/experiences evidence, personal info/education/basic links; checklist thiếu dữ liệu |
| LP-03 Discovery | Provider-independent discovery, permitted web read, extraction provenance, normalize/dedup cơ bản, shared DB, expiry/unverified, basic search/filter |
| LP-04 Matching | High/Medium/Low có evidence nếu đủ dữ liệu, unknown != gap, skill gap, stale handling |
| LP-05 Agent | Daily schedule + Run Now, pause/resume, genuine planning/tool calling within scope, basic Chat/history/context, execution history, bounded retry/fallback |
| LP-06 Adaptive CV | User chọn 2 fixed templates (ATS + một template alternate đề xuất), tạo trực tiếp, Agent dynamic forms, manual fill/edit available, Profile-based reuse, preview/save/PDF |
| LP-07 Application Kit | CV, Cover Letter, Application Email, Checklist, Skill Gap theo Job Detail; reusable builder; approval trước generation/save, no auto submission |
| LP-08 Tracker | Saved/Applied List, explicit human confirmation, actual documents references, expired retained |
| LP-09 Mobile | 5 destinations + simplified Home, notification center/push, VI, light/dark, Android first; iOS later |
| LP-10 Controls | One common quota; 5 CV limit proposed, Kit CV counts; no paid tiers; capacity before AI; approval and idempotency |
| LP-11 Observability | Protected internal lookup for runs, tool/errors/retry, usage/token/cost and masked audit; no separate admin app |
| LP-12 Security | Encryption, least privilege, agent-safe data, SSRF/prompt injection defenses, local data security, explicit consent/release gates |

# Dynamic form product contract

Agent receives current authorized Profile, task answers, selected template/goal and optional JD. It decides if there is a material information gap; if sufficient, skip questioning. Agent generates variable questions, choices, order and grouping; no fixed domain questionnaire. Only registered control types: short text, multiline, single/multi select, checkbox/yes-no, number, date/date range; other/unknown/not applicable/skip and correction available. UI validates declarative form data, stable question/field IDs, allowed types, length/option count, answer types; never executes model-generated code/HTML/commands/URLs. No sensitive unrelated questions. User can edit prefilled fields, skip, stop asking and proceed with honest omissions; Agent may clarify conflicts or genuinely new context, not repeat answered/skipped questions unless user requests/relevant conflict explained. Questions adaptive across rounds, bounded by task budget; no automatic endless questioning. Invalid schema retry bounded then fallback to supported text input/manual editor; preserve answers. No invented metrics/experience; draft provenance from Profile or user answers, generated wording distinguished from evidence. Task answers scoped to draft/session; no silent Profile update, user can manually update Profile separately; retention TBD. User confirms AI task and eventual save; no persistent write before review. Missing optional content omitted; required export/template fields validated explicitly. Existing CV overwrite requires separate confirm, capacity checked before generation. Job-tailored and standalone creation same builder; no requirement to select JD for standalone. Candidate content and saved CV separate. Exact component contract/limits and model selection in feasibility, not here.

# Scope traceability

M = Lean core trace responsibility; S = optional after core; D = deferred from Lean, preserved backlog; W = excluded. Original IDs retained for trace; M counts are not independent feature packages. S-08 partially promoted (one alternate template) and M-46 narrowed (Android); D partial details in notes. New L-01 introduced. 84 entries = 58 M, 1 S, 20 D, 5 W; 83 original entries + 1 new. The old 57/20/1/5 is historical only.

| Baseline ID | Hạng mục | Lean status | Điều chỉnh / lý do |
|---|---|---|---|
| M-01 | Email/Password Authentication | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-02 | Onboarding | M | Onboarding tối thiểu, skip optional; no AI mặc định |
| S-01 | Google Sign-in | D | Email/password đủ; giảm OAuth/linking |
| S-02 | Guest Mode | D | Giảm gate/restore complexity |
| M-03 | Personal Information | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-04 | Evidence-based Skills | M | Skill tên/level optional + evidence link; taxonomy đơn giản/custom |
| M-05 | Project Management | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-06 | Work Experience Management | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-07 | Education, Certifications, Languages | M | Education cơ bản; certifications/awards/languages optional text/list, hoãn quản trị chuyên biệt |
| M-08 | Professional Links | M | Links trong Profile/Project; không module riêng |
| M-09 | Career Preferences | M | Một career goal hiện hành, hoãn multi-goal |
| S-03 | Import CV PDF bằng AI | D | PDF/OCR/merge không cần để tạo CV từ form |
| S-04 | Cập nhật Profile qua Agent Chat | D | CV answers lưu theo CV draft, Profile update thủ công; không agent write |
| M-10 | Shared Job Repository | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-11 | Database-first Job Feed | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-12 | Web Search Discovery | M | Provider-independent discovery + đọc web tại URL nguồn được phép, trích xuất JD thực tế; PoC bắt buộc |
| M-13 | Job Normalization & Deduplication | M | Canonical URL/source ID + confident duplicate; không auto merge mơ hồ |
| M-14 | Job Expiration Management | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-15 | Advanced Search & Filter | M | Search + filter cơ bản role/location/level/work mode; advanced hoãn |
| M-16 | High / Medium / Low Matching | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| S-05 | TopCV, ITviec, VietnamWorks nếu khả thi | D | Hoãn connector riêng từng nguồn; vẫn đọc web được phép từ Google |
| S-06 | Manual Job URL | S | Manual URL conditional sau core; không thay Web Search |
| S-07 | Stretch Opportunities | D | Cần rubric core trước |
| M-17 | Personal AI Agent | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-18 | Agent Planning & Tool Calling | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-19 | Scheduled Job Hunting | M | Daily schedule + Run Now; hourly/weekly hoãn |
| M-20 | Manual Agent Execution | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-21 | Agent Chat | M | Chat theo nhiệm vụ, text + recommended jobs + dynamic forms trong CV; không upload/rich arbitrary UI |
| M-22 | Career Profile Matching | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-23 | JD Analysis & Skill Gap | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-24 | Agent Memory & Chat History | M | Context retrieval từ Profile/criteria/chat/results; history cơ bản create/reopen/delete, advanced memory/manage hoãn |
| M-25 | Approval Management | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-26 | Retry & Fallback | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-27 | Agent History | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-28 | CV Library & Storage Limit | M | Một quota chung 5 CV (đề xuất); Kit CV tính slot; không plans |
| M-29 | CV Builder từ Career Profile | M | Shared CV builder từ Profile, không editor riêng |
| M-30 | CV Builder thủ công | M | User tạo trực tiếp, chọn template, nhập/sửa thủ công ngay trong shared editor; hoãn standalone builder |
| M-31 | AI CV Generation | M | Agent tạo CV từ Profile + câu trả lời động + JD nếu có, review trước lưu |
| M-32 | CV Editor với template cố định | M | Fixed template content edit, không drag/drop, không version history |
| M-33 | ATS-friendly CV Template | M | Một ATS-friendly template core; template thứ hai theo S-08 |
| M-34 | Overwrite Confirmation | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-35 | PDF Export | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-36 | Application Kit Generator | M | Giữ đủ CV, cover letter, email, checklist, Skill Gap theo Job Detail; tái dùng CV builder; human applies |
| M-37 | Saved / Applied Tracking | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-38 | Tracker List View | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| S-08 | Các nhóm template còn lại | M | Nâng một template thứ hai dựng sẵn (đề xuất: Developer/Modern ATS-readable) thành core để có lựa chọn; các template khác hoãn |
| S-09 | Duplicate CV | D | Không cần duplicate trước core |
| S-10 | Tracker Kanban View | D | List đủ Saved/Applied |
| M-39 | Career Dashboard | M | Home tinh gọn: cơ hội mới/trạng thái Agent/quick actions |
| M-40 | Bottom Navigation 5 tabs | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-41 | Push Notification | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-42 | In-app Notification Center | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-43 | Agent Settings & Usage | M | Criteria, daily schedule, status/usage, pause/resume/run now; không plan tier |
| M-44 | Vietnamese Localization | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-45 | Light & Dark Mode | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-46 | Android & iOS | M | Android nghiệm thu Lean; iOS release hoãn, giữ adaptive principles |
| S-11 | English Localization | D | VI trước |
| S-12 | Offline Viewing | D | Giảm cache/sync; security local vẫn bắt buộc |
| M-47 | Usage & Quota Management | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-48 | Web Admin Dashboard cơ bản | D | Hoãn dedicated Web Admin; observability protected vẫn M |
| M-49 | Agent Log Center | M | Protected internal log query, không dedicated UI |
| M-50 | AI Cost & Token Monitoring | M | Token/cost metrics internal, không full dashboard |
| M-51 | Security & Audit Logs | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| S-13 | Job Repository Administration | D | Protected maintenance nội bộ thay UI |
| S-14 | User Management | D | Không full user admin UI |
| C-01 | CV Template Administration | D | Hai template cố định, không template CMS |
| M-52 | Personal Data Encryption | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-53 | Agent-safe Career Profile | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-54 | Access Control | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-55 | Sensitive Data Masking | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| M-56 | Secure Offline Data | M | Không offline viewing; bảo vệ mọi cache/draft local nếu có, không lưu PII thừa |
| M-57 | Prompt Injection Protection | M | Giữ yêu cầu core, triển khai tối thiểu theo Lean flows |
| S-15 | Free / Basic / Premium Entitlements | D | Một quota chung, không tiers |
| S-16 | Payment Sandbox | D | Không commerce |
| S-17 | Transaction History | D | Phụ thuộc payment |
| S-18 | Webhook Verification & Idempotency | D | Phụ thuộc payment; idempotency core vẫn giữ |
| S-19 | Plan Expiration Management | D | Không paid plan |
| S-20 | Admin Payment Dashboard | D | Không payment admin |
| W-01 | Production Payment | W | Ngoài phạm vi; không tự đưa vào roadmap |
| W-02 | Market Intelligence | W | Ngoài phạm vi; không tự đưa vào roadmap |
| W-03 | Automatic Job Application | W | Ngoài phạm vi; không tự đưa vào roadmap |
| W-04 | Advanced Career Coaching | W | Ngoài phạm vi; không tự đưa vào roadmap |
| W-05 | Mở rộng ngoài ngành IT | W | Ngoài phạm vi; không tự đưa vào roadmap |
| L-01 | Agent-driven Dynamic Forms | M | Agent tự xác định thiếu gì và sinh câu hỏi/field/option/thứ tự; reuse dữ liệu đã có; allow skip/edit, safe renderer, review; không AI-generated executable UI |

# Review gates

**Historical discovery decision (27/11/2026; reader baseline superseded by Step 05 on 28/11/2026):** Provider-independent autonomous job discovery + permitted web reading; Google optional, not required. PoC first: Tavily Search + Crawl4AI (Playwright only for permitted dynamic pages), API/JSON-LD first; compare Exa/Firecrawl if needed; official ATS APIs/career pages as direct discovery. Production provider not selected; source rights, Vietnam coverage, cost and actual accuracy pending. No unauthorized scraping, CAPTCHA bypass, auto apply or sending. Human applies. See [08 Technical Research](08-technical-research.md).
Current implementation candidate: TypeScript-first Tavily Search + permitted ATS APIs + guarded HTTP/Cheerio/JSON-LD + isolated Playwright only for permitted dynamic pages. Crawl4AI comparator only. Product scope unchanged. See [40 Consolidated Engineering Baseline](40-azync-consolidated-engineering-baseline.md).

Dynamic forms PoC: question adaptation/no repeats, schema rejects unsupported fields, skip/manual fallback, content grounding, approval, PDF in VI. Agent PoC: daily scheduled execution, permission, quota/cost, retry, no auto apply. Release gate: Apple/Google store account deletion, privacy/AI sharing consent, verified auth/recovery, local data protection; iOS and commercial billing deferred. No source scraping bypass or sensitive log. Exact cost, data retention, quota/limits, matching thresholds, CV snapshot, platform/API, template details TBD.

# Review decisions

Keep user directly creating CV, not only job-tailored generation; two templates fixed and shared rendering, not dynamic design. Keep full Application Kit and human apply boundary. Google optional; provider-independent discovery is core. Defer UI/admin/payment, not audit/quota. Daily schedule remains genuine proactive feature; chat memory simplified. Keep five tabs due to existing IA/brand and cheap Home overview. Revised flow/screen catalog supersedes v1.0 counts for implementation. 3–4 months remains a target contingent on PoCs and effort. No runtime/visual validation yet.
