**HISTORICAL — Full MVP v1.0 catalog.** Current Lean scope [Page 36](36-azync-lean-mvp-scope-and-product-requirements.md); revised IA/17 grouped flows/27 logical mobile screen families [Page 37](37-azync-lean-ia-user-flows-and-screen-inventory.md). Old 88 flow records, 44 mobile/8 Admin families, 83 trace rows and review cases preserved as history, not current build targets. No dedicated Admin UI, payment, Guest, offline or iOS release in Lean. Do not implement old IDs without Lean disposition review; current design foundation and branding retained.

**Screen Inventory v1.0 — Azync.** Quyết định tổ chức trải nghiệm (Đề xuất) theo ủy quyền tự nghiên cứu/review của user. Không thay đổi User Flows v1.0, IA v1.0, Design Foundation v1.0, Brand Guidelines v1.1 hoặc MoSCoW. ID SI là mã màn hình logic, không phải Flutter route/widget hoặc cam kết số screen implementation. M = phục vụ core Must-have; S/C = conditional theo baseline; G = release gate/TBD, không tự tăng priority. Một screen M có thể có hành động S/TBD được ghi rõ; không coi toàn bộ feature là M. Xem [21 Sitemap](21-azync-master-sitemap-mvp-traceability.md), [31 Master User Flows](31-azync-master-user-flows-and-validation.md), [06 MVP](06-mvp-scope.md).

**Cách đọc:** R = root destination, C = collection, D = detail, T = focused task, E = entry, H = hub, W = web. Mỗi dòng gồm entry/exit, nội dung và hành động, trạng thái/ngoại lệ riêng, Flow IDs; quy tắc chung tại Page 34 áp dụng theo ngữ cảnh. Nav B = browsing (5 destinations với registered); F = focused task có thể ẩn nav; E = entry riêng; G = guest reuse không hiện 5 tabs; W = web separate. Exact visibility/keyboard/fallback TBD qua wireframe. Các screen logic có thể dùng cùng template; không thiết kế layout.

# Web Admin inventory (separate from mobile)

| Screen ID / name | Type / scope / nav | Entry → exit | Content & actions | Specific states / guards | Flow IDs |
|---|---|---|---|---|---|
| SI-AD01 Admin Access | E/M/W | Authorized staff → AD02 | Role-based access check/session; deny safely | No mobile user access; audit | ADM-01 |
| SI-AD02 Admin Dashboard | H/M/W | AD01 → AD03/AD04/optional sections | Basic system overview, quota and AI usage/cost/token metrics | unknown values, partial metrics, role scope | ADM-01 ADM-02 GL-06 |
| SI-AD03 Agent Log Center | C/M/W | AD02 → AD04 | Filter execution/time/tool/status/error, bounded records; cost/token and audit linkage | mask PII/secrets; no raw reasoning; no arbitrary user impersonation | ADM-01 ADM-02 AG-13 AG-14 |
| SI-AD04 Execution and Audit Detail | D/M/W | AD03/AD02 → origin | Execution ID, timestamps, tool/retry/error, usage/cost, approval/audit; security logs scope | denied, unavailable, redacted; no mobile raw logs | ADM-02 ADM-01 |
| SI-AD05 Repository Administration | C+D/S/W | AD02 → selected job/manage | Review/update permitted canonical job record with impact/audit | source rights, dedup review, no private metadata | ADM-03 JOB-06 JOB-10 |
| SI-AD06 User Management | C+D/S/W | AD02 → selected user/manage | Role-permitted maintenance, explicit confirmation/audit | minimize private data; no blanket profile access | ADM-03 |
| SI-AD07 Sandbox Payment Administration | C+D/S/W | AD02 → selected transaction/plan | Sandbox plans/entitlements, transaction/webhook audit, allowed reconcile/correction | idempotent, no real payment/secret display | ADM-04 PAY-02 |
| SI-AD08 CV Template Administration | T/C/W | AD02 → template manage | Definitions, review compatibility | Could only; no automatic change to saved CVs | ADM-05 |

# Shared task and overlay inventory

| Surface ID | Purpose | Behavior and boundary | Flow IDs |
|---|---|---|---|
| SI-O01 | Auth Gate / context restore | Sheet/dialog → E02/E03; guest only S; preserve origin; no replay | AUTH-07 GL-04 |
| SI-O02 | Job Filter / Sort | Adaptive sheet or full-screen if long; explicit apply/reset; no external search | JOB-02 |
| SI-O03 | Action / Selection Menu | Native menu for rename/select/group actions; accessible alternative | AG-11 WORK-06 TRK-05 CP-03 |
| SI-O04 | Evidence / Skill Picker | Adaptive selection, confirmed personal use; long list fallback task | CP-03 CP-04 CP-05 CP-06 |
| SI-O05 | Approval Review | Adaptive dialog/sheet for exact effect/context/cost if known; complex diff uses P12/W05/A04; revalidate | AG-10 AG-01 AG-02 JOB-12 WORK-08 CP-11 |
| SI-O06 | Destructive / Overwrite / Unsaved Guard | Confirm impact and cancel; keep originals; use for delete/sign out/draft, explicit not generic auto replay | CP-13 WORK-05 WORK-07 AUTH-08 AG-11 TRK-06 |
| SI-O07 | Agent Schedule and Authorization Actions | Run/Pause/Resume/revoke scoped confirmation where appropriate; distinguish future/in-flight | AG-04 AG-05 AG-06 |
| SI-O08 | Quota / Entitlement Gate | Explain category/reset if known; A07, P16 S or non-AI; no charge before readiness | AG-16 GL-06 WORK-08 WORK-02 CP-10 |
| SI-O09 | CV Creation Mode and Template Picker | Manual/Profile/AI, ATS M, others S, capacity check; sample preview guest S | WORK-02 WORK-03 WORK-04 WORK-10 AUTH-06 |
| SI-O10 | Applied Confirmation | Date and actual docs optional if external; explicit confirm; complex choice can become focused task at wireframe | TRK-03 TRK-05 |
| SI-O11 | Notification Permission Introduction | Explain before OS prompt, decline allowed; separate Agent authorization | ONB-03 GL-05 |
| SI-O12 | Payment Plan Confirmation | Sandbox S only, terms/period/amount if known; no auto renewal | PAY-01 PAY-03 |
| SI-O13 | Account Deletion and AI Consent | Release gate G; exact scope/consent/reauth/retention and status; complex task expansion TBD | GL-08 CP-10 AG-09 |

# System and external surfaces

| Surface ID | Purpose | Behavior and boundary | Flow IDs |
|---|---|---|---|
| SI-SY01 | Native launch / session resolution | No standalone branded loading screen requirement; OS launch + bounded state | AUTH-01 CP-01 |
| SI-SY02 | Provider authentication | Google S and verified account link; OS/browser provider surface, no custom imitation | AUTH-04 |
| SI-SY03 | Email verification / recovery link | External mail and authorized link handoff to E04/E06; G | AUTH-02 AUTH-05 |
| SI-SY04 | OS notification permission / settings | Native system dialog, no custom replica | ONB-03 GL-05 |
| SI-SY05 | File picker | PDF import S, native file selection; no new chat attachment feature | CP-10 |
| SI-SY06 | PDF share / save | Native share/export destination; cancel distinct | WORK-07 WORK-09 |
| SI-SY07 | Keyboard / text selection / system bars | Native, safe area/IME; not independent screens | GL-04 GL-05 |
| SI-EX01 | Original job source | Allowed external browser target; no auto application | JOB-11 TRK-02 |
| SI-EX02 | Sandbox checkout | External provider surface conditional S; no provider selected | PAY-01 PAY-02 |
| SI-EX03 | Outside-app deletion request | Release gate G, external path requirement; not a mobile screen | GL-08 |

# Background flows (no screen)

| Surface ID | Responsibility | Flow IDs |
|---|---|---|
| SI-BG01 | Session and deep link resolver | AUTH-01 AUTH-07 AUTH-08 ONB-05 ONB-06 GL-04 |
| SI-BG02 | Profile canonical creation, completeness, invalidation | CP-01 CP-12 CP-13 JOB-07 |
| SI-BG03 | Repository discovery, normalize/dedup/expiry | JOB-06 JOB-10 AG-03 AG-04 |
| SI-BG04 | Agent planning, context retrieval, execution | AG-03 AG-04 AG-09 AG-12 AG-14 |
| SI-BG05 | Approval/commit/usage guard | AG-10 AG-16 GL-06 WORK-08 |
| SI-BG06 | Generation and PDF extraction/render | CP-10 WORK-04 WORK-07 WORK-08 |
| SI-BG07 | Notification persistence and push delivery | GL-02 GL-03 |
| SI-BG08 | Entitlement verification/expiry | PAY-02 PAY-03 |
| SI-BG09 | Security/admin audit and account lifecycle | ADM-01 ADM-02 GL-08 AUTH-08 GL-07 |

# Global state matrix

| State ID | State | Required behavior |
|---|---|---|
| ST-01 | Loading | Neutral skeleton/activity when actual pending; no fake percentage; block duplicate writes |
| ST-02 | Refreshing | Retain safe old data; show freshness; DB refresh never starts Agent |
| ST-03 | Empty | First-use context and relevant action; no fabricated content |
| ST-04 | No results | Filter/search outcome distinct from empty DB or execution failure |
| ST-05 | Offline | Previously authorized Job/CV read-only S, last updated; no private writes or AI |
| ST-06 | Error | Actionable reason, bounded retry and preserve safe draft/context; no fake success |
| ST-07 | Restricted | Auth/access/entitlement check; contextual gate and safe fallback |
| ST-08 | Quota exhausted | Category/reset if known, A07/plan S or non-AI alternative |
| ST-09 | Unavailable | Object missing/deleted/access revoked; safe destination |
| ST-10 | Success | Real confirmed commit, appropriate link/receipt; not after timeout |
| ST-11 | Partial / stale | Clearly distinguish partial run, unverified source, stale match; current claims not implied |
| ST-12 | Unsaved / conflict | Preserve edit, review changed diff, discard only after user confirmation |

# Screen contract for wireframe handoff

Every applicable screen inherits safe error/loading states, state recovery, role/entitlement gate, PII minimization, truthful status and data ownership. B rows keep native browsing navigation, F rows can focus task; precise visibility remains TBD. Android edge-to-edge, predictive back when supported, ripple; iOS native back/gesture, highlight and floating glass as spec. Modal dismiss precedes back; preserve origin, independent stacks and session drafts; no full restart persistence assumed. Native focus, 44pt/48dp hit targets, accessible name/role/selected/error text and icon, OS text scaling/reflow, VI M/EN S, screen-reader and reduce-motion; no color-only status. Solid fallback for glass; no new gradient/shadow or custom OS dialogs. Static approved Agent Symbol reference Page 22, production vector pending. Do not use generic bot as approved artwork. Web Admin separate role, desktop responsiveness and data masking; no mobile bottom nav. No component pixel layout or framework selection.

# Review rules

Short reversible choice → menu/sheet; destructive → explicit confirm; long multi-field task/diff → logical task screen; OS-owned surface → native; autonomous work → status/history/notifications, not standalone screen. No separate empty/error/permission/splash or loading screen counted; native launch and system/external surfaces separate. Component Catalog remains development work; exact states and variants inherit Page 15/16/20.
