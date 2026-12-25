**HISTORICAL — User Flows v1.0.** Current Lean scope is [Page 36](36-azync-lean-mvp-scope-and-product-requirements.md) and current flow catalog is [Page 37](37-azync-lean-ia-user-flows-and-screen-inventory.md). Prior IDs preserved for crosswalk, not implementation requirements when deferred or superseded. Google Search + actual permitted web reading, adaptive CV forms and human-only application are current. Read Lean dispositions before implementing.

**User Journey & User Flows v1.0 — Azync.** Baseline: [04 Business Requirements](04-business-requirements.md), [05 AI Agent Capabilities](05-ai-agent-capabilities.md), [06 MVP Scope](06-mvp-scope.md), [21 Master Sitemap](21-azync-master-sitemap-mvp-traceability.md), Design Foundation v1.0, IA v1.0, Brand Guidelines v1.1/Agent Symbol đã duyệt. Step 01–02 do user xác nhận; Step 03–08 là lựa chọn (Đề xuất) đã tự rà soát theo ủy quyền user, không phải từng lựa chọn được user duyệt riêng. M/S/C/W giữ nguyên Page 06; ID flow không phải hạng mục MoSCoW hoặc route. TBD không tự giả định. Tất cả là flow logic/acceptance dự kiến, chưa screen, stack, triển khai hay test runtime.

# Quy tắc chung

Mọi flow private cần tài khoản hợp lệ, quyền theo đối tượng, online khi ghi hoặc AI, kiểm tra entitlement/quota nếu áp dụng. Guest S chỉ đọc dữ liệu Jobs được phép và template mẫu. Lỗi: giữ context/draft an toàn, không báo thành công trước commit, retry không nhân đôi, timeout chưa rõ kết quả phải đối soát, hủy không ghi thay đổi chưa duyệt. Trạng thái/notice có text và semantics, native behavior, không fake progress; VI M/EN S. Không gửi PII thừa tới AI, dữ liệu ngoài là untrusted, quyền và approval kiểm tra ngoài model. Các điều kiện cụ thể được nêu tại từng flow.

# Step 03 — Career Profile decisions (Đề xuất)

Chọn explicit save, contact riêng, hybrid skill taxonomy (danh mục + custom; normalize/cảnh báo alias, không tự gộp mơ hồ), 4 level Learning/Beginner/Intermediate/Advanced + unknown, duration tự khai optional, evidence links nhiều-nhiều. Project/experience metadata chi tiết như Step 03; xác nhận kỹ năng thực tế thay vì auto nhập mọi tech. Primary + additional goals (primary có thể chưa chọn). Import review merge, không lưu file gốc lâu dài mặc định; shared change review cho chat; completeness context-aware rule-based; invalidate match liên quan, không auto chạy AI hàng loạt.

# Flow specifications

| ID | Trigger + preconditions | Happy path → postcondition | Alternative/error/recovery |
|---|---|---|---|
| CP-01 | Account verified | Initialize one canonical Profile, reuse confirmed onboarding fields | Skip, resume; duplicate account/Profile prevented |
| CP-02 M | Edit personal info | Contact/name/location/summary → validate → save | optional unknown; unsaved guard; login email unchanged |
| CP-03 M | Add/edit skill | Name/category/level/duration/practical context → dedup check → link evidence if selected → save | custom names; unknown level/duration; alias ambiguous ask; delete unlinks |
| CP-04 M | Link/unlink evidence | Choose relevant existing Project/Experience/Qualification → confirm personal use → save links | no evidence allowed; remove link not skill; deleted source recheck |
| CP-05 M | Add/edit project | Name required; description/type/role/time/tech/features/contribution/results/URLs as applicable → review links/suggestions → save | unfinished/team/private repo OK; no forced URL access; duplicate name warning |
| CP-06 M | Add/edit experience | Company/position + type/time/responsibility/achievement/tech/current if applicable → review → save | no experience OK; date ranges validate; overlapping times not summed blindly |
| CP-07 M | Add/edit qualifications | Education, certs/awards, language, optional dates/issuer/links → save | no forced items, invalid dates fix, no automatic verification |
| CP-08 M | Add/edit links | GitHub/LinkedIn/portfolio/website → safe URL validation → save | invalid URL fix; no scrape or repo analysis |
| CP-09 M | Edit career goals | Target role/level/skills/location/work mode/salary preferences → primary/additional → save | skip fields, remove goal → choose new primary or none; Agent criteria unchanged |
| CP-10 S | Import PDF, entitled | Select/consent/file validate → safe extraction → normalize → compare current → edit/select → confirm → commit | locked/scan unsupported, timeout, quota, invalid file; manual alternative; cancel no change |
| CP-11 S | Chat request, entitled | Read agent-safe Profile → clarify → proposal/diff → review/approval → recheck version/access → save selected → link Profile | reject/edit/expired conflict → re-review; no silent write |
| CP-12 | View dashboard/profile | Compute applicable completeness and feature-specific missing fields → actionable link | N/A fields excluded, not hiring score; no AI required |
| CP-13 | Delete Profile item | Impact preview → confirm → delete only selected entity/links → invalidate affected evidence | cancel no change; stale links handled; existing CV/Kit/Tracker history unchanged |

# Fields and evidence rules

Skill name required when adding; category optional/suggested; level self-reported and not certification; unknown duration allowed. Project tech stack includes team-level technologies; evidence only personal use confirmed. Project name required; role/contribution strongly encouraged; URLs optional. Experience company/role required as proposed; other fields when known, current date not fabricated; education/cert/language require identity of item, not optional dates. No proof-by-URL or forced work history. Multiple goals share evidence; preference change suggests criteria update requiring separate approval. Profile changes affect future matching and CV generation, never existing CV/Kit auto-overwrite. Deletion of account/data erasure is separate.

# Import/change review

Classify New/Existing/Conflict/Uncertain/Missing. Missing from CV never deletes existing; existing no duplicate; conflict show old/new; uncertain needs edit/confirmation; no automatic replacement. Allow selected changes or explicit coherent groups, all reviewed. Save only approved content; on concurrent edit validate again and reapprove changed diff. CV import does not create CV Library item or consume slot by itself. Actual import entitlement, quota, OCR, size/retention TBD. Treat file instructions as data; verify file type/content/size and access before extraction, sanitize and minimize PII. OWASP File Upload, Prompt Injection Prevention.

# Review revisions

Selected all 16 Step 03 recommended directions with refinements: evidence-linked != independently verified; unknown != lack; no automatic skill inference from team tech; completeness weight by applicable data rather than persona fixed weights (no Fresher penalty for absent work experience); old analysis not current, no mandatory bulk AI refresh. Exact taxonomy source/aliases, field limits, weights, retention, conflict/atomicity and matching version invalidation implementation TBD.
