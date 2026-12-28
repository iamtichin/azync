**HISTORICAL — Full MVP v1.0.** 57 M/20 S/1 C/5 W là baseline lịch sử, không phải implementation scope. Lean MVP v2.0: [36 Lean MVP Scope and Product Requirements](36-azync-lean-mvp-scope-and-product-requirements.md); UX/flow/screen: [37 Lean IA User Flows and Screen Inventory](37-azync-lean-ia-user-flows-and-screen-inventory.md). Provider-independent discovery + permitted web reading + extract actual JD; Adaptive AI CV Builder with user-selected fixed templates, dynamic optional input; Agent prepares Kit, human alone applies and confirms Applied. 12 delivery packages, 17 grouped flow families (1 conditional), 27 mobile logical screen families including gates; 5 destinations, Design Foundation v1.0, Brand Guidelines v1.1. Android first; iOS release, paid tiers/payment and dedicated Admin UI deferred. 84 trace entries (58 M/1 S/20 D/5 W; trace entries not independent features). Protected observability/quota/security retained.

# MoSCoW — lịch sử v1.0

## Authentication & Onboarding

**Must-have**

- Email/Password Authentication

- Onboarding

**Should-have**

- Google Sign-in

- Guest Mode

## Career Profile

**Must-have**

- Personal Information

- Evidence-based Skills

- Project Management

- Work Experience Management

- Education, Certifications, Languages

- Professional Links

- Career Preferences

**Should-have**

- Import CV PDF bằng AI

- Cập nhật Profile qua Agent Chat

## Job Aggregation

**Must-have**

- Shared Job Repository

- Database-first Job Feed

- Google Search Discovery

- Job Normalization & Deduplication

- Job Expiration Management

- Advanced Search & Filter

- High / Medium / Low Matching

**Should-have**

- TopCV, ITviec, VietnamWorks nếu khả thi

- Manual Job URL

- Stretch Opportunities

## AI Agent

**Must-have**

- Personal AI Agent

- Agent Planning & Tool Calling

- Scheduled Job Hunting

- Manual Agent Execution

- Agent Chat

- Career Profile Matching

- JD Analysis & Skill Gap

- Agent Memory & Chat History

- Approval Management

- Retry & Fallback

- Agent History

## CV & Application Workspace

**Must-have**

- CV Library & Storage Limit

- CV Builder từ Career Profile

- CV Builder thủ công

- AI CV Generation

- CV Editor với template cố định

- ATS-friendly CV Template

- Overwrite Confirmation

- PDF Export

- Application Kit Generator

- Saved / Applied Tracking

- Tracker List View

**Should-have**

- Các nhóm template còn lại

- Duplicate CV

- Tracker Kanban View

## Mobile Experience

**Must-have**

- Career Dashboard

- Bottom Navigation 5 tabs

- Push Notification

- In-app Notification Center

- Agent Settings & Usage

- Vietnamese Localization

- Light & Dark Mode

- Android & iOS

**Should-have**

- English Localization

- Offline Viewing

## Backend & Administration

**Must-have**

- Usage & Quota Management

- Web Admin Dashboard cơ bản

- Agent Log Center

- AI Cost & Token Monitoring

- Security & Audit Logs

**Should-have**

- Job Repository Administration

- User Management

**Could-have**

- CV Template Administration

## Privacy & Security

**Must-have**

- Personal Data Encryption

- Agent-safe Career Profile

- Access Control

- Sensitive Data Masking

- Secure Offline Data

- Prompt Injection Protection

## Business Model & Payment

**Should-have**

- Free / Basic / Premium Entitlements

- Payment Sandbox

- Transaction History

- Webhook Verification & Idempotency

- Plan Expiration Management

- Admin Payment Dashboard

**Won't-have**

- Production Payment

## Future Development

**Won't-have**

- Market Intelligence

- Automatic Job Application

- Advanced Career Coaching

- Mở rộng ngoài ngành IT

# Điều kiện nghiệm thu đề xuất

- Luồng end-to-end: onboarding → evidence-based Profile → feed từ DB → Agent theo lịch tìm thêm từ nguồn được phép → phân tích High/Medium/Low có bằng chứng → thông báo → duyệt Kit → PDF → nguồn gốc → xác nhận Applied.

- Free tối đa 5 CV; không tự ghi đè/xóa; giữ CV cũ khi Profile đổi; người hết hạn gói giữ CV cũ và xem/xuất, không tạo thêm nếu đầy/vượt.

- Pause dừng lịch, Run Now vẫn hoạt động trong quota; lỗi được ghi history/log, retry giới hạn, fallback nếu phù hợp; phân biệt lỗi và không có tin mới.

- Agent không nhận PII không cần thiết; kiểm thử quyền, injection, log masking và offline protection.

- Bộ CV/Profile/JD/expected results dùng để đo accuracy, relevance, quality, completion, latency, cost và unsupported claims; ngưỡng và số lượng TBD.

- Sandbox (Should): giao dịch xác minh thành công mới cấp quyền; callback trùng không cấp hai lần; không thu tiền thật.

# Dependencies và rủi ro

Google Search là Must-have nhưng quyền truy cập chưa kiểm chứng; cần PoC và duyệt thay đổi nếu bất khả thi. Full Web Admin là đích, core Must-have và phần mở rộng theo đúng ưu tiên. Secure Offline Data Must-have áp dụng cho mọi dữ liệu local, Offline Viewing Should-have. Thời hạn 3–4 tháng là mục tiêu, chưa cam kết hoàn thành toàn bộ danh sách. 

[Decision Register và TBD](11-decision-register-and-open-questions.md). Nguồn: Step 10 và workshop Step 1–9.

IA v1.0 ánh xạ từng hạng mục MoSCoW; không đổi ưu tiên: [21 Azync Master Sitemap & MVP Traceability](21-azync-master-sitemap-mvp-traceability.md).

User Journey & User Flows v1.0 đã hoàn tất workshop Step 01–08, 88 flow IDs, 34 validation scenarios đề xuất, 83 hạng mục MoSCoW được ánh xạ (57 M/20 S/1 C/5 W loại trừ). Step 01–02 user xác nhận; Step 03–08 là phương án trợ lý chọn và tự review theo ủy quyền, không phải lựa chọn riêng do user trực tiếp xác nhận. Chưa triển khai hoặc chạy test runtime. Design Foundation v1.0, IA v1.0, Brand Guidelines v1.1 và MoSCoW giữ nguyên. Tiếp theo Screen Inventory; brand asset production trước high-fidelity. [31 Azync Master User Flows and Validation](31-azync-master-user-flows-and-validation.md).

Google Custom Search JSON API không mở cho khách hàng mới; khách hàng hiện có cần chuyển giải pháp trước 01/01/2027. Google Search Discovery vẫn Must-have nhưng phải xác minh phương án hợp lệ thay thế, ToS, chi phí, dữ liệu và PoC. Không tự chọn provider hoặc đổi scope. Release gates: Apple App Review account deletion, explicit permission trước khi chia sẻ personal data với third-party AI, equivalent login nếu Google S áp dụng điều 4.8; Google Play User Data deletion initiation trong/ngoài app; Payments policy cho digital goods. Cần nghiên cứu và reconcile trước release, không tự thêm vào MoSCoW hay production payment.
