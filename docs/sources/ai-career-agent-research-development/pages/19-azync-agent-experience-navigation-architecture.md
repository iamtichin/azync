**HISTORICAL IA v1.0 — current Lean override:** [37 Lean IA and Flows](37-azync-lean-ia-user-flows-and-screen-inventory.md). Chat text/recommended jobs, supported declarative dynamic forms for CV tasks, no arbitrary generated executable UI; daily + manual, no auto apply. Navigation and Agent Symbol unchanged.

**IA v1.0 · Azync — AI Career Agent · 26/11/2026.** Workshop IA Step 01–05 đã xác nhận. Quyết định IA là tổ chức trải nghiệm, không thay đổi MoSCoW, không phải screen inventory, routing, database hay tech stack. Tham chiếu [04 Business Requirements](04-business-requirements.md), [05 AI Agent Capabilities](05-ai-agent-capabilities.md), [06 MVP Scope](06-mvp-scope.md), [13 Design Guidelines](13-azync-design-guidelines.md).

# Chat Strategy

Task-oriented Career Agent đã chốt. Chat độc lập nhưng chỉ tập trung nhiệm vụ nghề nghiệp; không định hướng general chatbot. Một Personal Agent, nhiều conversations theo tác vụ. Tạo, lưu, mở lại, đặt tên, xóa; chưa cần pin/archive/share. Nhóm đề xuất: Job Discovery, Job Analysis, CV Assistance, Profile Assistance, Skill Gap, Application Assistance, Agent Management, General Career trong phạm vi MVP. Không bắt buộc chọn category trước khi chat; cách phân loại/title generation TBD.

Câu trả lời linh hoạt: direct answer, explanation, related information, suggested action khi cần. New Chat gợi ý capability theo ngữ cảnh, rule-based là đề xuất. Nội dung chat text + recommended jobs, không tự mở rộng rich cards/upload/streaming ngoài scope. Conversation to Workspace: kết quả có giá trị lâu dài được quản lý ở module gốc sau approval; cung cấp liên kết khi phù hợp, không ép rời chat. Xóa conversation không tự xóa CV/Kit/Profile/Saved Job đã xác nhận lưu (nguyên tắc vòng đời đề xuất; retention/deletion chi tiết TBD).

| History type | Nội dung | Ranh giới |
|---|---|---|
| Chat History | User/Agent messages, task context, business links | Tạo/reopen/rename/delete |
| Agent Memory | Profile/goals/preferences, relevant search/chat/saved/applied context | Retrieval/retention/reset TBD; không mặc định gửi toàn bộ |
| Execution History | Run time, sources, counts, status, error/retry | Scheduled run không bắt buộc tạo conversation |

Agent status Active/Paused/Running/Failed; actual stage events nếu có, fallback status text/indeterminate. Phân biệt completed/no new results/failure. Không raw logs, private reasoning, raw prompts, sensitive PII; developer logs ở Web Admin. Retry giới hạn, DB fallback khi phù hợp. Preauthorized search/analyze/notify sau activation; approval trước tạo/ghi đè/xóa CV, Kit, Profile/lịch/criteria update, Applied, payment. Không tự gửi email/nộp đơn/thanh toán.

# Navigation Architecture

| Level | Nhóm | Ví dụ |
|---|---|---|
| 1 | Primary | Home, Jobs, Agent, Workspace, Profile |
| 2 | Module | Saved Jobs, CV Library, Kits, Tracker, Agent Settings |
| 3 | Detail | Job Detail, CV Detail, Project Detail, Execution Detail |
| 4 | Task/Modal | Filter, confirmation, picker, action menu |

Registered user giữ 5 destinations. Floating Agent primary nổi trên nav, mở Agent Chat/last Agent state, có New Chat riêng, không tự Run Now. iOS Floating Glass, Android glass gần mép dưới; Design Foundation v1.0 cho capsule/active indicator, material fallback, native behavior. Kích thước/shape exact TBD. Khi thiếu không gian/text scale, accessible fallback giữ đủ 5 destinations. Branding v1.1: robot Agent Symbol đã duyệt theo ảnh tại [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md) dùng cho Floating Agent và Chat Avatar; master AZ Fusion vẫn cho app/launcher. Production vector TBD, không đổi route/action/state.

Mỗi tab giữ stack, scroll, filters và context độc lập khi đổi tab. Workspace mở nhóm gần nhất; CV Library lần đầu, chuyển giữa CVs/Kits/Tracker. Profile shortcut tới Agent Settings, không tạo bản cấu hình khác.

# Contextual navigation

Từ Job/CV/Profile: truyền context đối tượng được phép, hiển thị rõ context, giữ originating route. Nếu khác context hội thoại hiện tại, mở hội thoại phù hợp hoặc tạo mới; không âm thầm thay đối tượng. Selection heuristic và UI exact TBD. Không tự thực thi hành động chỉ vì chuyển route. Đổi tab khôi phục trạng thái; cross-module business link giữ đường quay lại; modal dismiss trước; native back/swipe/predictive back khi hỗ trợ; unsaved edit xử lý cảnh báo khi rời. Không làm mất stack của module khác. Không tự ẩn nav khi scroll; hiển thị khi duyệt (Home/Jobs/Agent/Workspace/Profile, Job Detail nếu phù hợp), có thể ẩn focused task/CV edit, keyboard, auth/onboarding. Khôi phục nav sau khi kết thúc. Exact visibility theo route/keyboard TBD.

| Module | Context giữ trong phiên |
|---|---|
| Home | Overview đang xem |
| Jobs | Query, filters, scroll, detail |
| Agent | Conversation, draft, task context |
| Workspace | Group, CV/detail, edit draft cần thiết |
| Profile | Section, form draft |
| Global | Appearance, locale, notification context |

State preservation trong phiên không đồng nghĩa lưu mọi draft qua restart. Recovery, sensitive cache và logout/account switch TBD; không rò dữ liệu giữa tài khoản.

# Deep linking

| Trigger | Destination |
|---|---|
| New job discovery | Kết quả run hoặc Jobs |
| Job-specific | Job Detail |
| Completed/failed execution | Execution Detail |
| Kit notification | Kit Detail |
| Profile reminder | Career Profile |
| Chat result | Canonical Job/CV/Kit/Profile/Settings |
| Quota | Agent Usage hoặc Subscription phù hợp |

Resolve link → kiểm tra authentication và onboarding nếu cần → kiểm tra quyền/entitlement, tồn tại, scope và trạng thái dữ liệu → đích chính xác. Khi chưa login giữ context tối thiểu và mở lại sau xác thực; không bỏ qua approval hoặc tự replay write/AI actions. Nếu hết quyền, bị xóa/expired/offline, thông báo và safe fallback về module/list phù hợp. URL scheme, route IDs, route restoration, cold start, keyboard and modal behavior TBD. Native back không bị ghi đè tùy tiện.

# Acceptance scenarios đề xuất

- Đổi Jobs → Profile → Jobs giữ query/scroll/detail.

- Floating Agent mở last state, New Chat riêng; contextual Job B không đổi ngữ cảnh Job A âm thầm.

- Tạo Kit sau xác nhận rồi mở Workspace; quay lại conversation đúng context.

- Delete conversation không làm mất đối tượng nghiệp vụ đã lưu; policy dữ liệu chi tiết TBD.

- Deep link chưa login trở về đúng đích nếu đủ quyền, dữ liệu tồn tại; stale link fallback rõ.

- Không có raw Log Center trong mobile; không fake AI progress.

Branding references (visual identity only, không đổi IA):

- [22 Azync Brand Strategy & Visual Identity](22-azync-brand-strategy-visual-identity.md)

- [23 Azync Brand Guidelines & Asset Specification](23-azync-brand-guidelines-asset-specification.md)

- [24 Azync Brand Production & Agent Handoff](24-azync-brand-production-agent-handoff.md)
