**HISTORICAL — User Flows v1.0.** Current Lean scope is [Page 36](36-azync-lean-mvp-scope-and-product-requirements.md) and current flow catalog is [Page 37](37-azync-lean-ia-user-flows-and-screen-inventory.md). Prior IDs preserved for crosswalk, not implementation requirements when deferred or superseded. Provider-independent discovery + actual permitted web reading, adaptive CV forms and human-only application are current. Read Lean dispositions before implementing.

**User Journey & User Flows v1.0 — Azync.** Baseline: [04 Business Requirements](04-business-requirements.md), [05 AI Agent Capabilities](05-ai-agent-capabilities.md), [06 MVP Scope](06-mvp-scope.md), [21 Master Sitemap](21-azync-master-sitemap-mvp-traceability.md), Design Foundation v1.0, IA v1.0, Brand Guidelines v1.1/Agent Symbol đã duyệt. Step 01–02 do user xác nhận; Step 03–08 là lựa chọn (Đề xuất) đã tự rà soát theo ủy quyền user, không phải từng lựa chọn được user duyệt riêng. M/S/C/W giữ nguyên Page 06; ID flow không phải hạng mục MoSCoW hoặc route. TBD không tự giả định. Tất cả là flow logic/acceptance dự kiến, chưa screen, stack, triển khai hay test runtime.

# Quy tắc chung

Mọi flow private cần tài khoản hợp lệ, quyền theo đối tượng, online khi ghi hoặc AI, kiểm tra entitlement/quota nếu áp dụng. Guest S chỉ đọc dữ liệu Jobs được phép và template mẫu. Lỗi: giữ context/draft an toàn, không báo thành công trước commit, retry không nhân đôi, timeout chưa rõ kết quả phải đối soát, hủy không ghi thay đổi chưa duyệt. Trạng thái/notice có text và semantics, native behavior, không fake progress; VI M/EN S. Không gửi PII thừa tới AI, dữ liệu ngoài là untrusted, quyền và approval kiểm tra ngoài model. Các điều kiện cụ thể được nêu tại từng flow.

# Step 04 — Job Discovery & Matching decisions (Đề xuất)

DB-first search/refresh, explicit external discovery only via Agent, or scheduled authorized run. Default personalized relevant available jobs; no personal evidence → general relevant/latest DB feed (no fabricated match). Search and filter apply to DB, no external calls by scrolling. Pagination baseline proposed (bounded pages/lazy load presentation TBD); retain scroll/filter and selected goal across navigation. Explicit filter apply/reset, unknown salary/date do not pass strict numeric filters without user choosing include unknown. Source validity independent of match and saved/applied. Keep expired/unverified entries accessible in history; default exclude confirmed expired from active discovery, clearly label unverified and never treat as verified.

| ID | Trigger + preconditions | Happy path → postcondition | Alternative/error/recovery |
|---|---|---|---|
| JOB-01 M | Open/refresh Jobs | Read permitted shared repository, personalize if sufficient → list + freshness | empty DB vs no filter match vs offline/error separated; manual Run Now link, no auto discovery |
| JOB-02 M | Search/filter | Enter role/query → location/date/level/work mode/salary/skills where available → DB result → paginate | clear filters; unsupported/unknown fields explicitly handled; retain query on failure |
| JOB-03 M | Open Job Detail | Identity → availability/source/date → match → requirements → gap/evidence → permitted JD/benefits | missing/expired/unverified label, source only if permitted; no fake salary/date |
| JOB-04 M | Save/unsave | Auth check → confirm intended toggle → update canonical Saved state in Jobs/Tracker | Guest gate; duplicate tap idempotent; expired can remain saved; Applied history never removed by unsave |
| JOB-05 S | Enter manual URL | Validate public allowed URL → check repository → retrieve permitted fields if feasible → preview → confirm import → detail | duplicate reuse existing; unsupported site/login/paywall/SSRF fail safely; no bypass; no fabricated fields |
| JOB-06 M | Discovery by AG run | Plan authorized sources → fetch → normalize/provenance → dedup → availability check → write shared nonprivate job | source denied/timeout → limited retry/fallback; partial/failed explicit; no private data shared |
| JOB-07 M | Match on job/profile context | Read current permitted JD and goal/evidence → classify requirements → High/Medium/Low when sufficient → reasons/evidence | insufficient data display unavailable/pending (not fourth rank); conflict clarify; reuse valid analysis |
| JOB-08 M | Ask Agent to analyze JD | Resolve job + authorized Profile → check quota/permissions → analysis and gap → link evidence | missing JD use known fields or source only; stale data label; no fake completeness |
| JOB-09 S | View Stretch | Show separately plausible opportunities with identified gaps and explanation | no reliable evidence → no stretch inference; strict eligibility constraints not silently ignored |
| JOB-10 M | Expiration/recheck | Source explicit closed/validThrough past → expired; valid source confirmed → available; uncertain → unverified → update record | temporary timeout not proof expired; retain saved/applied refs; mark last checked |
| JOB-11 M | Open original source | Show source/availability → open permitted external URL | invalid/unavailable link → explanation; external return never auto Applied |
| JOB-12 M | High Match | Propose application kit → user review → WORK-08 approval | no automatic kit or CV creation; stale/expired recheck before generation |

# Repository and source policy

Shared Job identity with provenance, normalized title/company/location/level/type/skills/date/source links. Store JD/logo only where permitted; use source excerpt/link if restriction. Dedup confident same posting/source ID/canonical URL or evidence-supported equivalence; title/company alone not enough (different location/role/requisition). Preserve source provenance, conflicting info unknown/review; false merges worse than candidate duplicates. No private profile, notes, user-specific match or private imported job metadata in shared repo. Manual URL import visibility defaults to private intent; only permitted public listing fields can join shared canonical repo after validation; sharing policy/terms TBD. No scraping unauthorized or bypassing access. Google JobPosting structured data informs optional expiration/provenance fields, not permission to collect. OWASP SSRF informs validation for user-supplied URL, including redirects/destination policy; implementation TBD.

# Matching decision matrix

| Requirement evidence | Meaning |
|---|---|
| Matched | Relevant declared evidence supports requirement |
| Gap | Known missing requirement or user-confirmed mismatch |
| Unverified | Missing/ambiguous evidence; do not infer inability |
| Not applicable | Requirement irrelevant to assessment, not arbitrary removal |

High/Medium/Low applies only when enough data; High means strong evidence for core requirements and no known essential disqualifier, Medium mixed fit, Low substantive known mismatch; quantitative rubric/threshold and relevance evaluation TBD. Hard job requirements vs preferences distinguished; no protected characteristics or inferred traits. Unknown essential criteria prevent unqualified High claim. Summary → Analysis → Career Evidence; no percentage. Stretch S separate flag/collection, not a fourth match rank. Match result keyed logically by Job/JD freshness, user goal and Profile evidence; update/invalidate relevant results only, reuse safe cached analysis; no auto full AI refresh. Source status and match rank independent. Exact rule/model choice, cache keys, recheck TTL, dedup/freshness and query limits TBD.

# Research blocker and review

Google Custom Search JSON API official documentation says closed to new customers and existing users must transition by 2027-01-01. Do not select it as default provider. Google Search Discovery remains M but blocked on permitted feasible search solution; other sources TopCV/ITviec/VietnamWorks S conditional. Alternative provider evaluation/PoC, ToS, rate/rights, stored content and actual access TBD; if infeasible seek user approval to change scope, not silently remove. Reject external search on refresh, automatic merge from title, ranking unknown skills as gap, auto AI on profile edit.
