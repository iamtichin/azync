**HISTORICAL — User Flows v1.0.** Current Lean scope is [Page 36](36-azync-lean-mvp-scope-and-product-requirements.md) and current flow catalog is [Page 37](37-azync-lean-ia-user-flows-and-screen-inventory.md). Prior IDs preserved for crosswalk, not implementation requirements when deferred or superseded. Google Search + actual permitted web reading, adaptive CV forms and human-only application are current. Read Lean dispositions before implementing.

**User Journey & User Flows v1.0 — Azync.** Baseline: [04 Business Requirements](04-business-requirements.md), [05 AI Agent Capabilities](05-ai-agent-capabilities.md), [06 MVP Scope](06-mvp-scope.md), [21 Master Sitemap](21-azync-master-sitemap-mvp-traceability.md), Design Foundation v1.0, IA v1.0, Brand Guidelines v1.1/Agent Symbol đã duyệt. Step 01–02 do user xác nhận; Step 03–08 là lựa chọn (Đề xuất) đã tự rà soát theo ủy quyền user, không phải từng lựa chọn được user duyệt riêng. M/S/C/W giữ nguyên Page 06; ID flow không phải hạng mục MoSCoW hoặc route. TBD không tự giả định. Tất cả là flow logic/acceptance dự kiến, chưa screen, stack, triển khai hay test runtime.

# Quy tắc chung

Mọi flow private cần tài khoản hợp lệ, quyền theo đối tượng, online khi ghi hoặc AI, kiểm tra entitlement/quota nếu áp dụng. Guest S chỉ đọc dữ liệu Jobs được phép và template mẫu. Lỗi: giữ context/draft an toàn, không báo thành công trước commit, retry không nhân đôi, timeout chưa rõ kết quả phải đối soát, hủy không ghi thay đổi chưa duyệt. Trạng thái/notice có text và semantics, native behavior, không fake progress; VI M/EN S. Không gửi PII thừa tới AI, dữ liệu ngoài là untrusted, quyền và approval kiểm tra ngoài model. Các điều kiện cụ thể được nêu tại từng flow.

# Step 01 — User Journey (user xác nhận)

Ba behavioral personas là giả thuyết: Active Fresher (primary, tìm việc tích cực, có thể đã có CV); First-time Intern (project/skills, thiếu kinh nghiệm); Passive Opportunity Seeker (theo dõi theo lịch). Không loại trừ Intern hoặc coi persona là kết quả khảo sát. Xác minh sau bằng phỏng vấn/usability.

| Stage | Nhu cầu/pain point | Kết quả và module |
|---|---|---|
| Discover | Hiểu app khác chatbot | Entry/Guest |
| Establish | Nhập ít, bổ sung dần | Profile |
| Discover jobs | Tin phân tán/trùng | Jobs DB hoặc Agent |
| Evaluate | JD dài, thiếu evidence | Job Detail/match |
| Prepare | CV theo từng JD | Workspace/Agent |
| Apply | Quy trình bên ngoài | Original source |
| Track | Không nhớ đã gửi gì | Saved/Applied |
| Continue | Không muốn kiểm tra hằng ngày | Agent schedule/Home |

First Value là tìm thấy công việc liên quan; Signature Value là nhận cơ hội phù hợp từ Agent. Không hứa thời gian hay có kết quả nếu DB rỗng. Ba con đường linh hoạt, không ép tuần tự: Manual DB discovery → detail/save → CV/Kit nếu cần → tự apply → confirm Applied; Proactive Agent → authorization/schedule → run → notification → match → đề xuất Kit → approval → apply → tracker; CV-first → Profile hoặc nhập CV thủ công → CV Library → Jobs → tùy chỉnh → apply. Signature journey là proactive; non-AI vẫn hoạt động độc lập. Metrics đề xuất: time-to-first-relevant-job, onboarding completion, first authorized run, relevant job saves, approved kits, task success; không thu PII không cần thiết; targets TBD.

# Step 02 — Authentication & Onboarding (user xác nhận)

| ID | Trigger + preconditions | Happy path → postcondition | Alternative/error/recovery |
|---|---|---|---|
| AUTH-01 | Launch/deep link | Resolve session → onboarding check → Home hoặc authorized destination | Invalid session reauth; offline authorized read-only S; không giả guest đã login |
| AUTH-02 | Register, online | Email/password → validate → create → verify email → authenticated → onboarding | Generic response tránh enumeration, resend/expired/rate limit; timeout reconcile, không duplicate |
| AUTH-03 | Sign in | Credentials → session valid → context restore | Sai credentials generic; recovery nếu khả dụng; hủy giữ context |
| AUTH-04 S | Google sign-in | Provider auth → existing identity/new account → onboarding check | Hủy/fail email fallback; conflict xác minh account trước link, không merge theo email |
| AUTH-05 TBD | Forgot password | Generic request → token/link one-use có hạn → set password → sign in | Expired resend, rate limit, revoke sessions theo policy TBD |
| AUTH-06 S | Explore Guest | DB job/search/detail/source, template mẫu, device prefs | Không profile/save/AI/kit; restricted action auth gate |
| AUTH-07 S | Guest restricted action | Keep minimal intent → sign in/verify/onboard nếu cần → check access/existence → return | Hủy về guest, stale object fallback; không replay write/AI |
| AUTH-08 | Sign out/session expiry | End session → clear/invalidate private local access → entry | Pending draft cảnh báo; lịch Agent không tự pause, báo trạng thái và link settings trước logout |
| ONB-01 | First setup | Discover/Automate/Prepare intro → continue | Skip tutorial |
| ONB-02 | Career setup | Role, level, skills khuyến khích; preferences/evidence optional → save checkpoints | Skip nonessential; no work exp required; failed save retry |
| ONB-03 | Notification value | User opts in → native permission → record effective permission | Denied/not now continue; in-app still works, OS settings route khi cần |
| ONB-04 | First Agent guidance | Setup now → criteria suggestion từ Profile → review/authorization theo AG-01 | Later; không auto schedule, run hay AI usage |
| ONB-05 | Interrupted onboarding | Resume last confirmed checkpoint → complete | Missing optional data không chặn; drafts cross-restart TBD; account isolation |
| ONB-06 | Setup complete | Home default hoặc explicit intent/deep link → access check | No valid destination → Home; no auto execution |

Persistent session an toàn; auth fields tối thiểu, career contact riêng. Immediate verification là yêu cầu chi tiết đã xác nhận nhưng feasibility/priority bổ sung cần đánh giá; recovery priority vẫn TBD. Agent authorization, schedule, push permission độc lập. First destination hybrid; feature-specific readiness, không completion threshold. Lưu checkpoint đã xác nhận; không mặc định AI. Google S/Guest S không phải dependency core. Session duration, password policy, resend limit, exact fields/legal consent/retention TBD.

# Research và release gates

OWASP Authentication, Forgot Password: generic error, safe recovery; không chốt implementation. Apple App Review 4.8, 5.1: Google sign-in khi phát hành iOS có thể cần equivalent login đáp ứng privacy; account deletion và consent chia sẻ dữ liệu với third-party AI là release gates. Không nâng Google S hoặc chọn provider. Google Play User Data: in-app và ngoài app deletion request. Chi tiết tại Page global flows.
