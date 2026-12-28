**Baseline lịch sử v1.0.** Yêu cầu hiện hành ở [36 Lean MVP Scope](36-azync-lean-mvp-scope-and-product-requirements.md) và [37 Lean IA and Flows](37-azync-lean-ia-user-flows-and-screen-inventory.md). Một goal; daily + Run Now; basic Profile/search; shared CV builder trực tiếp, template selection + dynamic questions, manual edit; 5 CV limit đề xuất chung, full Kit; human alone applies; no paid tiers/admin UI/Guest/iOS release. Các chi tiết không mâu thuẫn vẫn tham khảo.

# Career Profile

Một hồ sơ chính, nhiều mục tiêu nghề nghiệp. Personal Information, Technical Skills, Work Experiences, Projects, Education, Certifications/Awards, Languages, Professional Links, Career Preferences. Nhập thủ công; PDF extraction và chat cập nhật Should-have. Skill có nhóm, trình độ, thời gian sử dụng, kinh nghiệm và liên kết bằng chứng. Project: tên/mô tả, vai trò, thời gian, tech stack, tính năng, repo/demo URL. Experience: công ty/vị trí, thành tựu/kết quả, công nghệ/kỹ năng. AI đánh giá hoàn thiện, đề xuất skill và viết lại mô tả, cập nhật sau xác nhận; không bịa.

# Job Repository

Kho chung + việc riêng lưu/nhập. Nguồn mong muốn Google Search (Must-have, cần kiểm chứng), TopCV, ITviec, VietnamWorks, URL thủ công (Should-have). Job: tên, công ty/logo/thông tin, địa điểm/hình thức, cấp bậc/loại hình, JD khi được phép lưu, skills, kinh nghiệm/học vấn, lương/phúc lợi nếu công bố, ngày đăng/hạn, nguồn/URL. Một bản ghi chính mỗi job; giữ tin hết hạn/chưa xác minh. Truy vấn feed từ DB trước, không mặc định chạy Agent khi mở/tải lại; cá nhân hóa theo hồ sơ. Tìm theo vị trí, ngày đăng, địa điểm; career preferences gồm cấp bậc, kỹ năng, lương, hình thức; vai trò filter chi tiết TBD. High/Medium/Low + Stretch (Should-have); giải thích bằng chứng và phân biệt thiếu dữ liệu với thiếu kỹ năng. Save, search/filter, yêu cầu phân tích và Kit. Không ghi dữ liệu riêng vào kho chung.

# CV & Application Workspace

Tạo thủ công/template, Profile, AI Chat, duplicate (Should-have); template cố định ATS-friendly (Must), Modern/Developer/Intern-Fresher/Professional (Should). Agent chọn Skills, Projects, Experience, Summary và phân tích keyword/matching; người dùng chọn lại/sửa. Free 5 CV, Basic/Premium TBD (Premium nhiều hơn); đầy kho phải xóa trước khi tạo mới, duplicate tính như tạo mới. Ghi đè có cảnh báo và xác nhận; hủy giữ nguyên; Profile thay đổi không đồng bộ CV cũ. Không tự xóa. Kit: CV, Cover Letter, email, checklist, Skill Gap; chủ động đề xuất High Match, tạo sau xác nhận. Xuất PDF, sao chép thư/email, mở URL nguồn. Tracker Saved/Applied; người dùng xác nhận Applied; lưu job/company, ngày ứng tuyển, CV, thư/email đã dùng. List Must, Kanban Should. Cách lưu bản đã ứng tuyển khi CV bị ghi đè/xóa TBD; đề xuất bảo toàn nội dung lịch sử.

# Dashboard, scheduling & notifications

Home hiển thị Saved/Applied, profile completion, CV count, quick actions. Lịch theo giờ/ngày/tuần trong quota; tự tìm/phân tích/thông báo theo quyền lúc kích hoạt. Pause dừng lịch, vẫn Run Now và xem DB. Push và In-app ngay sau lần chạy (kể cả không có tin mới); nhắc hoàn thiện hồ sơ. Notification Center danh sách, đọc/chưa đọc, deep link Job Detail/Kit. Agent Settings: trạng thái Active/Paused/Running/Failed, Run Now/Pause/Resume, usage/cost; History nguồn, thời gian bắt đầu/kết thúc, số thu thập, số trùng/không phù hợp. Quota tự động/thủ công, job/run, AI CV/Kit, tái sử dụng JD. Market Intelligence ngoài MVP, tương lai cá nhân hóa theo Profile/mục tiêu.

# Acceptance scenarios đề xuất

| Nghiệp vụ | Kết quả kỳ vọng |
|---|---|
| Feed | Mở feed lấy DB trước, không phát sinh tìm ngoài chỉ vì mở feed |
| Dedup | Hai tin xác định trùng chỉ còn một bản ghi chính |
| CV | Free đầy 5 CV không tạo thêm; hủy ghi đè giữ nguyên; Profile sửa không đổi CV cũ |
| Kit | High Match chỉ đề xuất; không tạo trước xác nhận |
| Tracker | Mở URL không tự chuyển Applied |
| Lịch | Pause chặn lịch tự động; Run Now vẫn khả dụng trong quota |
| Privacy | Agent không nhận PII ngoài phạm vi; audit không lộ dữ liệu nhạy cảm |

# Ngoại lệ và TBD

Nguồn lỗi/timeout: retry giới hạn, fallback DB, log và thông báo thất bại. Tin không rõ hạn đánh dấu chưa xác minh. Ngưỡng matching, freshness, quota, định nghĩa bản ghi trùng, chính sách lưu lịch sử, số template chưa chốt. Guest scope đã chốt IA: DB Job Feed/search/detail/source, CV template preview, không AI hoặc lưu dữ liệu nghề nghiệp; Should-have.

# Nguồn và quyết định

Baseline: câu trả lời Product Discovery Step 1–10 (25/11/2026). [Decision Register và TBD](11-decision-register-and-open-questions.md). Nghiên cứu Flutter ban đầu là tài liệu lịch sử, không ghi đè quyết định workshop.

IA v1.0 chi tiết hóa tổ chức trải nghiệm, không đổi nghiệp vụ: - [18 Azync Information Architecture & Content Hierarchy](18-azync-information-architecture-content-hierarchy.md)

- [19 Azync Agent Experience & Navigation Architecture](19-azync-agent-experience-navigation-architecture.md)

- [20 Azync Global Experience Guidelines](20-azync-global-experience-guidelines.md)

- [21 Azync Master Sitemap & MVP Traceability](21-azync-master-sitemap-mvp-traceability.md)
