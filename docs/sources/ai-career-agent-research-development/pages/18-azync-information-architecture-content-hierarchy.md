**HISTORICAL IA v1.0 — current Lean override:** [37 Lean IA and Flows](37-azync-lean-ia-user-flows-and-screen-inventory.md). Giữ ownership, five destinations, native navigation/evidence hierarchy; one goal, no Guest, no paid module; shared CV dynamic interview/editor; simplified Home/Profile.

**IA v1.0 · Azync — AI Career Agent · 26/11/2026.** Workshop IA Step 01–05 đã xác nhận. Quyết định IA là tổ chức trải nghiệm, không thay đổi MoSCoW, không phải screen inventory, routing, database hay tech stack. Tham chiếu [04 Business Requirements](04-business-requirements.md), [05 AI Agent Capabilities](05-ai-agent-capabilities.md), [06 MVP Scope](06-mvp-scope.md), [13 Design Guidelines](13-azync-design-guidelines.md).

# Module Architecture

Hybrid Workspace Architecture: năm module độc lập, AI hỗ trợ xuyên suốt. Một Personal Agent/account; không cần AI để duyệt database, chỉnh Profile thủ công, quản lý CV hoặc xem Tracker. Home tổng quan, không sao chép Job Feed/Chat. Agent hỗ trợ theo quyền; dữ liệu nghiệp vụ có nơi quản lý chính.

| Module | Trách nhiệm | Nội dung |
|---|---|---|
| Home | Career Dashboard | Profile completeness, Saved/Applied counts, CV count, context-aware quick actions, Notification Center entry |
| Jobs | Job Discovery | DB-first personalized feed, search/filter, job detail, match/skill gap, Saved Jobs, Stretch và URL thủ công theo Should-have |
| Agent | Personal AI Agent | Task-oriented Chat, conversations, settings, schedule, status, execution history, usage/quota |
| Workspace | Application Management | CV Library, Application Kits, Application Tracker |
| Profile | Career Identity & Account | Career Profile, Career Preferences, Account, App Settings, Subscription theo quyền lợi |

# Information Ownership

| Object | Nơi quản lý chính | Truy cập chéo |
|---|---|---|
| Career Profile, skills, evidence, career preferences | Profile | Home, Jobs, Agent, Workspace |
| Job, Saved Job, JD analysis/match | Jobs | Agent, Workspace, Home |
| Agent Search Criteria, settings, execution history | Agent | Profile shortcut, Notification deep link |
| Conversation | Agent | Contextual entry từ Jobs, CV, Profile |
| CV, Kit, Application Record | Workspace | Agent, Jobs, Home |
| Subscription | Profile | Quota gates, Agent usage |
| Notification | Global | Home, deep link |
| Appearance, locale | App Settings | Theo thiết bị |

Saved trong Tracker tham chiếu cùng trạng thái Saved Job; không sao chép thành danh sách độc lập. Applied do người dùng xác nhận, không tự chuyển khi mở URL. Career Preferences là mục tiêu nghề nghiệp; Search Criteria là cấu hình nhiệm vụ Agent, có thể tham chiếu nhưng không tự ghi đè. Profile canonical, sửa Profile không đổi CV đã lưu. Chat không sở hữu CV/Kit đã xác nhận tạo. Data ownership ở cấp IA, không phải schema.

# Content Hierarchy

Intent-based Progressive Disclosure đã chốt; P1 Essential, P2 Supporting, P3 Detailed, P4 Administrative là cấp ưu tiên theo ngữ cảnh, không thay MoSCoW. P4 có thể thành P1 khi vào màn quản lý. Không giấu thông tin cần để quyết định hoặc hành động an toàn.

| Module | P1 Essential | P2 Supporting | P3 Detailed | P4 Administrative |
|---|---|---|---|---|
| Home | Context-relevant action + career overview | Profile status, Saved/Applied, CV count | Liên kết chi tiết | Không sao chép settings |
| Jobs Feed | Job title/company/location/work mode, match nếu có, level/salary nếu công bố | Skills, date/source status nếu có | Job Detail | Filters theo nhu cầu |
| Job Detail | Identity, availability, match | Requirements | Skill Gap, Career Evidence, Full JD được phép | Source/context metadata |
| Agent | Conversation, composer, câu trả lời | Actual stages, recommended jobs, lỗi/retry | Chat và execution history | Settings, quota, schedule |
| CV Library | CV identity, target, storage | Template, updated time, job link nếu có | CV preview/content | Duplicate/overwrite/delete |
| Application Kits | Target job/company | CV/letter/email | Checklist, skill gap | Created/context links |
| Tracker Saved | Job và match | Source/availability | Job detail | Quản lý trạng thái |
| Tracker Applied | Job, ngày ứng tuyển, tài liệu đã dùng | CV/letter/email references | Application detail | Quản lý trạng thái |
| Profile | Career identity và capabilities | Evidence, qualifications, links | Full sections | Account/App Settings riêng |

Home ưu tiên theo tình trạng hồ sơ, CV, mục tiêu; rule-based là đề xuất, không thêm AI call mặc định. Completeness không phạt Intern/Fresher vì không có kinh nghiệm chính thức; công thức TBD. Job Detail thứ tự đã chốt Identity → Availability → Match → Requirements → Skill Gap → Full JD; action placement TBD. Matching 3 cấp Summary (High/Medium/Low + lý do), Analysis (matched requirements và gap), Career Evidence (skills/projects/experiences liên quan). Phân biệt chưa có bằng chứng với thiếu năng lực; nhóm Matched/Gap/Unverified/Not Required là đề xuất, không phải thuật toán. Không suy đoán lương/hạn đăng hoặc dùng % matching giả. Stretch riêng Should-have.

# Career Profile

Evidence-oriented kết hợp section quen thuộc: Personal Information; Technical Skills (có nhóm, trình độ, thời gian, kinh nghiệm và evidence); Projects (tên/mô tả, vai trò, thời gian, tech, features, repo/demo); Work Experiences (company/position, achievements, tech); Education; Certifications/Awards; Languages; Professional Links; Career Preferences. Account Management tách nhóm nghề nghiệp. Manual core; PDF import và Chat updates Should-have, thay đổi do AI đề xuất cần xác nhận.

# Information Sensitivity Classification

| Class | Ví dụ | Quy tắc |
|---|---|---|
| Shared | Job data được phép lưu | Không ghi dữ liệu riêng vào kho chung |
| Private Career Data | Skills/projects/experience | Task-specific access; vẫn có thể chứa PII |
| Sensitive Personal Data | Contact/address | Encryption, hạn chế AI exposure |
| Restricted Security Data | Credentials/secrets/tokens | Không đưa vào AI context |
| Operational Data | Logs/usage | Access control/masking |

Phân loại này đã chọn ở IA; field list, redaction, access policy, threat model và kỹ thuật mã hóa TBD. Không cung cấp full Profile chỉ vì contextual entry.

# Constraints và TBD

Database-first, một nguồn thông tin, không auto-apply, không fake progress, không tự tạo/ghi đè/xóa CV hoặc Kit trước xác nhận. Giữ Free 5 CV, khi đầy phải xóa trước khi tạo mới; Basic/Premium limit, Kit storage, applied snapshot, completeness rubric, job pagination, matching thresholds TBD. Design Foundation v1.0 tiếp tục áp dụng.
