**HISTORICAL IA v1.0 — current Lean override:** [37 Lean IA and Flows](37-azync-lean-ia-user-flows-and-screen-inventory.md). Guest/offline viewing/English/subscription deferred; quota, privacy, permissions, errors, account lifecycle and accessibility retained.

**IA v1.0 · Azync — AI Career Agent · 26/11/2026.** Workshop IA Step 01–05 đã xác nhận. Quyết định IA là tổ chức trải nghiệm, không thay đổi MoSCoW, không phải screen inventory, routing, database hay tech stack. Tham chiếu [04 Business Requirements](04-business-requirements.md), [05 AI Agent Capabilities](05-ai-agent-capabilities.md), [06 MVP Scope](06-mvp-scope.md), [13 Design Guidelines](13-azync-design-guidelines.md).

# Authentication và Guest

Email/password + onboarding Must-have; Google Sign-in, Guest Mode Should-have. Hybrid Entry: Sign In/Create Account hoặc Explore as Guest khi Guest triển khai; core không phụ thuộc Guest. Account Recovery và exact lifecycle TBD.

| Capability | Guest (S) | Registered |
|---|---|---|
| Job Feed DB, search/filter, detail, original source | Có, không personalized | Có |
| CV Template mẫu | Có | Có theo entitlement |
| Appearance | Có | Có |
| Personalized matching, Save Job | Không | Theo quyền |
| Career Profile, AI Chat, scheduled/manual Agent | Không | Theo quyền/quota |
| CV Builder, Kit, Tracker | Không | Theo quyền/quota |

Guest Explore Navigation chỉ chức năng được phép; không bắt buộc đủ 5 tabs, exact presentation TBD. Không tạo Personal Agent cho Guest hay lưu dữ liệu nghề nghiệp. Contextual Authentication Gate: giải thích giá trị, cho tiếp tục explore, sau login/onboarding nếu cần quay lại context và kiểm tra quyền trước hành động. Không tự thực thi write/AI action sau đăng nhập.

# Progressive Onboarding

Product intro → Career Intent (target position, level) → preferences (location/work mode) → basic skills/experience → notification introduction/permission khi phù hợp → first Agent guidance → workspace. Cho bỏ qua thông tin không thiết yếu; required fields và thứ tự UX chi tiết TBD. Không bắt buộc upload CV hoặc bật lịch. Profile Completeness theo mục tiêu và applicable fields, không bắt buộc work experience, công thức TBD.

# Agent authorization và system permissions

Account authentication, Agent authorization, search criteria/schedule, OS push permission là riêng. Người dùng cấp quyền lúc activation để tự search/analyze/notify theo lịch. Pause dừng lịch, manual Run Now vẫn trong quota. Từ chối push không mặc định tắt Agent đã kích hoạt; in-app notification vẫn ghi, OS push chỉ khi được phép. Không dùng push consent thay cho quyền Agent. Permissions xin theo ngữ cảnh, từ chối có fallback. Approval business actions giữ nguyên Page 05.

# Notification Center

Global, entry chính Home, deep links. Push và in-app ngay sau mỗi run; gom theo execution, không gửi từng job; kể cả không có tin mới; thất bại khác zero results. Nhóm: Job Discovery, Execution Completed, No New Opportunities, Execution Failed, Profile Reminder; Kit links khi có nghiệp vụ. Timeline, Read/Unread, category, actionable/unavailable là thuộc tính độc lập; read không đồng nghĩa applied/saved. Deep link check quyền, không lộ PII trên lockscreen (đề xuất payload tối thiểu). Không quảng cáo hay market intelligence. Retention và exact category/filter TBD.

# Settings ownership

| Group | Owner | Policy |
|---|---|---|
| Appearance | Profile → App Settings | Per-device, System default, Light/Dark override, instant |
| Locale | App Settings | Per-device, OS locale nếu hỗ trợ, VI Must/EN Should |
| Notifications | App Settings | Permission status + preferences |
| Career Preferences | Career Profile | Mục tiêu nghề nghiệp |
| Search Criteria/Schedule/Authorization | Agent Settings | Không tự đổi khi Profile thay đổi |
| Account | Profile | Account info/sign out, security/lifecycle chi tiết TBD |
| Subscription | Profile | Plan/entitlements và links từ quota gates |
| Privacy & Security | Profile | Data lifecycle nghiên cứu sau |

Localization tập trung UI strings, errors, semantics; fallback locale khi OS unsupported là đề xuất tiếng Việt; chưa chọn kỹ thuật. Design Foundation v1.0 về text scaling, VoiceOver/TalkBack, contrast và reduce motion giữ nguyên. About/Support là node đề xuất, không thêm scope.

# Quota và Subscription

Usage & Quota Management Must-have; Free/Basic/Premium Entitlements, sandbox payment, history, verification/idempotency, expiration, admin payment Should-have. Centralized Usage ở Agent/Subscription theo quyền lợi + contextual quota tại chức năng bị giới hạn. Free 5 CV; không tự xóa, đầy phải tự xóa trước khi tạo. Duplicate tính tạo mới. Hết hạn giữ CV và view/export, không tạo thêm khi đầy/vượt quota. Reset time nếu có dữ liệu thật; non-AI functions vẫn sử dụng. Không giả số quota; Basic/Premium limit, giá, kỳ hạn và ngân sách TBD. Gói mua trước theo kỳ hạn không auto-renew; không thu tiền thật. Sandbox xác minh thành công mới cấp quyền; callback trùng không cấp hai lần; provider TBD.

# Global states và offline

| State | Behavior |
|---|---|
| Loading | Neutral pulse skeleton khi phù hợp, activity indicator; reduce motion static |
| Refreshing | Giữ dữ liệu hiện có nếu phù hợp; không trigger external search mặc định |
| Empty | Chưa có dữ liệu; hướng dẫn tác vụ |
| No Results | Không tìm thấy kết quả theo điều kiện |
| Offline | Dữ liệu cache khả dụng + freshness, không giả online |
| Error | Nêu lỗi an toàn và recovery/retry phù hợp |
| Restricted | Giải thích quyền, authentication/entitlement gate |
| Quota Exhausted | Giới hạn + reset nếu biết + đường quản lý |
| Unavailable | Đối tượng không còn truy cập, safe fallback |
| Success | Xác nhận chỉ khi thành công thực tế |

Offline Viewing Should-have: read-only Job/CV đã khả dụng cục bộ, freshness rõ; không giả offline editing, không AI/manual discovery offline. Scheduled backend Agent không phụ thuộc app đang mở. Secure Offline Data Must-have cho mọi local data. Cache/retention/encryption/sync TBD.

# Privacy & Account Lifecycle

Tách Privacy & Security; data domains Career Profile, CV/Kit/Tracker, chat, agent config/memory, account và device preferences. Không tự xóa dây chuyền đối tượng khác khi xóa chat/CV. Account deletion, data export, retention, memory reset, logout/cache cleanup, secure draft restoration và yêu cầu release/compliance TBD; không tự nâng priority. Encryption, access control, agent-safe data, masking, secure offline, injection protection vẫn Must-have.
