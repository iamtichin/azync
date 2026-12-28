**Baseline lịch sử v1.0; Lean tool boundary hiện hành:** [36 Lean MVP Scope](36-azync-lean-mvp-scope-and-product-requirements.md). Search adapter phải được phép (Google optional, provider TBD); web read actual JD, extract schema, normalize/dedup, match; dynamic CV question generation và draft; no arbitrary generated UI/code; review/approval, no auto Profile write, no apply/send/submit tool; daily + manual, minimal context, masked internal logs. [08 Technical Research](08-technical-research.md).

# Năng lực đã chốt

Một Agent cá nhân mỗi người dùng; tự lập kế hoạch, lựa chọn tool, điều chỉnh chiến lược nếu kết quả thiếu trong phạm vi cấp quyền; không tự thay đổi tiêu chí đã lưu. Database-first. Scheduler/quota/dedup/notification delivery không bắt buộc dùng AI. Kiến trúc Single/Multi-agent và framework TBD.

# Tool catalog

Web Search (nguồn được phép), Job Repository Search, Job Detail Extraction, Career Profile Reader (agent-safe), CV Generator, Job Matching, Application Kit Generator, Profile Editor (chỉ đề xuất). Chat tìm việc tự nhiên, Skill Gap, tạo/sửa CV, cover letter/email, đề xuất Profile, đổi tiêu chí/lịch sau duyệt. Memory: Profile/mục tiêu, tiêu chí, tìm kiếm/kết quả, chat, saved/applied; retention TBD.

# Quyền và hành động

Đọc Profile đã lọc, tìm DB, lưu job vào kho chung, đề xuất CV/Kit/Profile được tự động. Step 10 xác nhận cấp quyền lúc kích hoạt để tự tìm ngoài, phân tích, xếp hạng, thông báo theo lịch. Tạo/ghi đè/xóa CV, tạo Kit, cập nhật Profile/lịch/tiêu chí đã lưu/Applied, mua/nâng cấp gói cần xác nhận. Không tự nộp đơn, gửi email hoặc thanh toán. Khi không có việc phù hợp, điều chỉnh chiến lược trong giới hạn, đề xuất đổi tiêu chí nếu cần.

# Explainability, failure & observability

Hiển thị lý do chọn job và bằng chứng từ Profile, không bịa. Retry giới hạn, fallback DB nếu phù hợp, ghi Agent History và thông báo khi không hoàn thành; phân biệt không có tin mới với lỗi. Web Admin Log Center: execution ID, tool, thời gian, trạng thái, error/retry, token/chi phí, approval/audit; loại PII, secrets và nội dung CV không cần thiết. Chi tiết log/retention TBD.

# Evaluation

Bộ CV, Career Profile, JD và expected results đã chốt. Đo relevance, JD extraction accuracy, profile matching accuracy, CV/Kit quality, task completion, latency, cost per task, unsupported claim rate. Dataset size, rubric, threshold TBD; kiểm thử thiếu bằng chứng, prompt injection, quota, retry/fallback, confirmation, data isolation.

# Nguồn và quyết định

Baseline: câu trả lời Product Discovery Step 1–10 (25/11/2026). [Decision Register và TBD](11-decision-register-and-open-questions.md). Nghiên cứu Flutter ban đầu là tài liệu lịch sử, không ghi đè quyết định workshop.

IA v1.0: Task-oriented Career Agent; nhiều hội thoại theo tác vụ, quản lý create/save/reopen/rename/delete; Chat History, Agent Memory, Execution History tách biệt; kết quả liên kết đối tượng canonical, context được phép và origin rõ. Retention/retrieval/deletion TBD. - [18 Azync Information Architecture & Content Hierarchy](18-azync-information-architecture-content-hierarchy.md)

- [19 Azync Agent Experience & Navigation Architecture](19-azync-agent-experience-navigation-architecture.md)

- [20 Azync Global Experience Guidelines](20-azync-global-experience-guidelines.md)

- [21 Azync Master Sitemap & MVP Traceability](21-azync-master-sitemap-mvp-traceability.md)
