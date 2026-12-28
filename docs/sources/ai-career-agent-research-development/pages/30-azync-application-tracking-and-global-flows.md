**HISTORICAL — User Flows v1.0.** Current Lean scope is [Page 36](36-azync-lean-mvp-scope-and-product-requirements.md) and current flow catalog is [Page 37](37-azync-lean-ia-user-flows-and-screen-inventory.md). Prior IDs preserved for crosswalk, not implementation requirements when deferred or superseded. Google Search + actual permitted web reading, adaptive CV forms and human-only application are current. Read Lean dispositions before implementing.

**User Journey & User Flows v1.0 — Azync.** Baseline: [04 Business Requirements](04-business-requirements.md), [05 AI Agent Capabilities](05-ai-agent-capabilities.md), [06 MVP Scope](06-mvp-scope.md), [21 Master Sitemap](21-azync-master-sitemap-mvp-traceability.md), Design Foundation v1.0, IA v1.0, Brand Guidelines v1.1/Agent Symbol đã duyệt. Step 01–02 do user xác nhận; Step 03–08 là lựa chọn (Đề xuất) đã tự rà soát theo ủy quyền user, không phải từng lựa chọn được user duyệt riêng. M/S/C/W giữ nguyên Page 06; ID flow không phải hạng mục MoSCoW hoặc route. TBD không tự giả định. Tất cả là flow logic/acceptance dự kiến, chưa screen, stack, triển khai hay test runtime.

# Quy tắc chung

Mọi flow private cần tài khoản hợp lệ, quyền theo đối tượng, online khi ghi hoặc AI, kiểm tra entitlement/quota nếu áp dụng. Guest S chỉ đọc dữ liệu Jobs được phép và template mẫu. Lỗi: giữ context/draft an toàn, không báo thành công trước commit, retry không nhân đôi, timeout chưa rõ kết quả phải đối soát, hủy không ghi thay đổi chưa duyệt. Trạng thái/notice có text và semantics, native behavior, không fake progress; VI M/EN S. Không gửi PII thừa tới AI, dữ liệu ngoài là untrusted, quyền và approval kiểm tra ngoài model. Các điều kiện cụ thể được nêu tại từng flow.

# Step 07 — Application Tracking, Global & Admin decisions (Đề xuất)

Maintain only Saved and Applied (no interview/offer/reject stages). Saved and Applied are visible tracker groups; saving and applied history are logically distinct (same canonical Saved state used by Jobs; Applied history not erased by unsave). Proposed default: after explicit Applied, show job in Applied group rather than duplicate in Saved group, retain saved flag if user had it; no auto unsave. Correct erroneous Applied only by explicit user action with impact notice (exact correction/delete history semantics TBD); no inferred application from link/export. No auto apply.

| ID | Trigger + preconditions | Happy path → postcondition | Alternative/error/recovery |
|---|---|---|---|
| TRK-01 M | Save job from Jobs | Update shared personal Saved reference → Tracker Saved reflects | Guest gate; duplicate idempotent; no second list copy |
| TRK-02 M | Open source/apply externally | User applies at source then returns independently | closing browser/URL/export not proof; no auto Applied |
| TRK-03 M | Confirm Applied | Choose job/date/documents actually used (optional if applied externally without Azync docs) → explicit confirm → record | no source click required; unknown docs not invented; duplicate record warning/reconcile |
| TRK-04 M | Tracker List/detail | Saved prioritizes job/match/status, Applied date/docs/history → links | expired job kept, unavailable source; no fake history |
| TRK-05 S | Kanban | View same Saved/Applied data → explicit confirmation for state-changing drag/action | accessible non-gesture alternative; cancel no update |
| TRK-06 | Correct/remove tracking record | Show effect → confirm correction where allowed | semantics/data retention TBD; never delete shared Job, CV or Kit |
| GL-01 M | Home open/refresh | Read dashboard counts, completeness/CV usage and contextual actions | no Agent run; empty/loading/error distinct; avoid duplicate module lists |
| GL-02 M | Execution completes | Persist per-run summary + in-app notification → push if permission | failure/no new/partial distinct; retries duplicate-safe, no fake sent claim; push failure in-app retained |
| GL-03 M | Open Notification Center | Timeline/categories/read-unread → open authorized deep link | deleted/expired/access blocked → safe fallback; mark read separate from business state |
| GL-04 M | Context/deep link | Resolve minimal intent → auth/onboard if needed → check object entitlement/existence → open → native back origin | cold start fallback module/Home; no automatic write/replay |
| GL-05 M/S | Settings | Device System/Light/Dark M, VI M/EN S; locale OS if supported → persist override | text scaling/native; unsupported language fallback VI; don't reset account or schedule |
| GL-06 M | Usage limit | Show contextual quota + central usage/cost when known → reset info or plan path | core non-AI available; no invented numbers; no auto purchase |
| GL-07 S | Offline viewing | Authorized previously available Job/CV cache → read-only, last updated | no cache → clear error; no offline AI/write; signout/revocation restrict access |
| GL-08 TBD | Privacy/account deletion | User initiates → explain scope/retention + verify identity → revoke access/Agent schedule → process deletion → confirmation/status | pending/error recovery, no indefinite retention promise; external request route for Play; compliance gate before public release |
| PAY-01 S | Select paid sandbox plan | Show plan/entitlements/period/amount when defined, sandbox label → explicit confirm → sandbox checkout | cancel/pending/error no entitlement grant |
| PAY-02 S | Callback/reconciliation | Verify trusted server result + identity/amount/plan/reference → apply once → history | invalid/duplicate no double grant; client success not enough; pending status reconcile |
| PAY-03 S | Plan expiry/manual renewal | Remove expired paid entitlements, retain data/view/export → user chooses repurchase | schedule quota/permission recheck; over-limit block create; no auto renewal; cancellation/refund/proration TBD |
| PAY-04 S | Transaction history | Show verified states, time/details | masked sensitive data; no payment secrets |
| ADM-01 M | Authorized Web Admin | Basic overview → run/cost/token metrics + quota/log/audit | admin-only, masked logs, no raw PII; access denied audit |
| ADM-02 M | Investigate failed run | Filter execution/time/tool/error → view bounded logs and retry summary | no raw chain of thought/secrets; no impersonation/write to users by default |
| ADM-03 S | Repository/user admin | Authorized maintenance on selected record, impact/confirmation/audit | role boundaries, no exposure of private data, access denied logged |
| ADM-04 S | Payment admin | View sandbox transactions/entitlements/webhook/audit → permitted correction | reconcile before correction, idempotent; no real money |
| ADM-05 C | Template admin | Manage template definitions if implemented | cannot mutate existing CV silently; explicit approval/compatibility TBD |

# Global behavior

States: loading, refreshing with old data when safe, empty, no results, offline, restricted, quota, unavailable, partial/fail, success. Preserve context on tab switches per IA, focused task nav exceptions; unsaved edits explicit guard; system accessibility/locale/error messages centralized, Agent Symbol static + status separate. One canonical notification per logical run, delivery channels distinct; no per-job spam. Push denied never blocks Agent. Cache PII minimal/encrypted, logout/account switch isolate; notification payload minimal. No private info shared across accounts or logs.

# Payment and privacy compliance

Sandbox only, Free/Basic/Premium (S), prepaid fixed period, no auto-renew, VNPay candidate not selected. Quotas price/kind/reset and cost limits TBD, reserve before AI, reconcile actual execution, no accidental duplicate charge; no promise of refund policy. Apple App Review and Google Play payments require review of digital goods payment rules; no provider choice or production payments. Apple requires in-app account deletion for account-creating apps and explicit permission for third-party AI sharing of personal data as applicable; Google Play User Data requires accessible deletion initiation in/outside app. These are release requirements to reconcile against scope, not silently added MoSCoW. Privacy policy, retention, export/deletion, Vietnamese legal requirements, reauth, process deadlines, audit and data backup treatment TBD. Sign out does not revoke agent; deletion/revocation must stop future scheduled actions. OWASP Logging reference for audit and safe logging.

# Review revisions

Reject automatic Applied from source link, new interview stages, shared saved list copies, quota upsell as required action, auto-renew, callback-only client grants, push prerequisite for Agent. Preserve applied historical record and no hidden deletion; release gates surfaced without modifying baseline.
