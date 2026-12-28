**HISTORICAL — Full MVP v1.0 catalog.** Current Lean scope [Page 36](36-azync-lean-mvp-scope-and-product-requirements.md); revised IA/17 grouped flows/27 logical mobile screen families [Page 37](37-azync-lean-ia-user-flows-and-screen-inventory.md). Old 88 flow records, 44 mobile/8 Admin families, 83 trace rows and review cases preserved as history, not current build targets. No dedicated Admin UI, payment, Guest, offline or iOS release in Lean. Do not implement old IDs without Lean disposition review; current design foundation and branding retained.

**Azync User Journey & User Flows v1.0 — 27/11/2026.** Step 01–02 user xác nhận; Step 03–08 là quyết định (Đề xuất) được trợ lý tự lựa chọn, phản biện và rà soát theo ủy quyền hoàn thành workshop. Không tự coi chúng là các câu trả lời riêng của user. Design Foundation v1.0, IA v1.0, Brand Guidelines v1.1 và Agent Symbol đã duyệt, MoSCoW 57/20/1/5 không thay đổi. Bộ flow là logical requirements, không phải screen/route/schema/tech stack hoặc kiểm thử runtime.

# Bộ tài liệu

- [25 Azync User Journey and Authentication Flows](25-azync-user-journey-and-authentication-flows.md)

- [26 Azync Career Profile Flows](26-azync-career-profile-flows.md)

- [27 Azync Job Discovery and Matching Flows](27-azync-job-discovery-and-matching-flows.md)

- [28 Azync AI Agent and Automation Flows](28-azync-ai-agent-and-automation-flows.md)

- [29 Azync CV and Application Kit Flows](29-azync-cv-and-application-kit-flows.md)

- [30 Azync Application Tracking and Global Flows](30-azync-application-tracking-and-global-flows.md)

# Master Journey

```mermaid
flowchart TD
  A[Entry and authentication] --> B[Progressive onboarding]
  A --> G[Guest exploration S]
  G --> J[Job discovery from DB]
  G --> A
  B --> H[Home and career workspace]
  H --> P[Career Profile]
  H --> J
  H --> W[CV Library]
  H --> S[Agent setup and authorization]
  P --> W
  P --> J
  S --> R[Scheduled or explicit run]
  R --> N[Result history and notification]
  N --> J
  J --> D[Job detail and evidence matching]
  D --> V[Save job]
  D --> K[Propose application kit]
  K --> Q{User confirms}
  Q -->|Yes| W
  Q -->|No| D
  W --> E[Review and export]
  D --> X[Original source]
  E --> X
  X --> Y{User confirms applied}
  Y -->|Yes| T[Application record]
  Y -->|No| V
  T --> H
```

Không bắt buộc đi tuần tự, Guest không truy cập AI/Save/Workspace private trước auth. Nhánh guest→J chỉ đọc dữ liệu công khai; nhánh D/K/V yêu cầu auth tương ứng. Không tự execute intent sau sign-in. CV-first/manual discovery/proactive Agent hội tụ ở Job Detail, Workspace và Tracker. Agent chạy khi app đóng sau authorization, không mặc định chạy khi mở feed. High Match chỉ đề xuất Kit.

# Decision register sau autonomous review

| ID | Quyết định (Đề xuất, trừ baseline ghi rõ) | Lý do |
|---|---|---|
| UF-D01 | Step 01 personas/3 journeys/First Value & Step 02 persistent session, progressive onboarding, restore intent đã được user xác nhận | Bảo toàn quyết định gốc |
| UF-D02 | Explicit save, contact riêng; taxonomy hybrid, 4 proficiency + unknown, duration tự khai | Tránh ghi nhầm; giảm nhập liệu bắt buộc |
| UF-D03 | Many-to-many evidence; project tech chỉ đề xuất skill; xóa đối tượng không cascade CV/Kit | Không suy ra năng lực từ công nghệ nhóm |
| UF-D04 | Primary + additional goal; completeness rule-based context-aware; không phạt Intern/Fresher thiếu kinh nghiệm; feature readiness riêng | Giảm friction, không đánh đồng điểm hồ sơ và fit |
| UF-D05 | Review-before-import/update, diff chọn lọc, không tự replace; file gốc không lưu lâu dài mặc định, retention TBD | Giữ dữ liệu và giảm exposure PII |
| UF-D06 | DB-first, bounded pagination baseline, filters explicit, unknown field handling; default exclude confirmed expired | Chi phí và độ tin cậy |
| UF-D07 | Provenance/dedup cẩn trọng; manual URL privacy/allowed-source gate; availability độc lập history | Không gộp nhầm hoặc lộ dữ liệu riêng |
| UF-D08 | Evidence match High/Medium/Low chỉ khi đủ dữ liệu; unknown != gap, no fake percent, Stretch S riêng | Honest feedback; không trừng phạt thiếu dữ liệu |
| UF-D09 | Invalidate affected match after Profile/JD change; không chạy AI hàng loạt | Chi phí và freshness |
| UF-D10 | Schedule authorization độc lập push/session; one active discovery/account (baseline); pause future only, revoke check before tool/commit | Không trùng run hoặc hành động ngoài quyền |
| UF-D11 | Real stages, task-oriented chat, exact approval diff/revalidate; bounded retry/partial/failure; no raw logs | An toàn/khả năng phục hồi |
| UF-D12 | CV capacity precheck; Kit CV tính slot; fixed template; no auto overwrite; coherent save | Tránh bypass Free 5 CV |
| UF-D13 | One current kit/job baseline, explicit regeneration; history snapshot đề xuất nhưng retention/budget/correction TBD | Giảm độ phức tạp, bảo toàn tài liệu đã dùng |
| UF-D14 | Saved/Applied only; applied record giữ khi unsave; explicit confirmation, không suy ra từ link | Không tạo lịch sử giả |
| UF-D15 | Notification aggregate per terminal run including zero results; push denied vẫn in-app | Không spam/không mất kết quả |
| UF-D16 | Sandbox verified result/idempotent entitlement; prepaid no auto-renew; expiry retains documents | Bảo toàn baseline |
| UF-D17 | Release gates account deletion, third-party AI consent, iOS equivalent login nếu Google S, billing policy; Google search feasibility | Không giả định public release khả thi |

# Review log — ba vòng

Vòng 1: đối chiếu Page 04/05/06/07/18–21, giữ những lựa chọn Step 01–02 và chọn các option Step 03. Nghiên cứu external constraints; ghi rõ các nguồn không phải quyết định sản phẩm. Vòng 2: rà soát flow liên module và edge cases. Vòng 3: kiểm tra ID, priority, đối tượng sở hữu, postconditions và traceability; đọc lại các Page đã tạo. Những điều chỉnh sau là kết quả rà soát tài liệu, không phải kết quả test app.

| Ban đầu có thể chọn | Sau review | Lý do |
|---|---|---|
| Trọng số completeness cố định theo persona | Applicable fields; không phạt Fresher không work exp | Persona không chứng minh nhu cầu thực |
| Tự thêm tech stack vào skills | Suggest + confirm personal contribution | Tránh tự khai năng lực |
| Low Match khi thiếu Profile | Unavailable/pending analysis, không thêm rank thứ tư | Thiếu thông tin không đồng nghĩa yếu |
| Tự chạy lại matching mọi job | Invalidate affected, reuse valid analysis | Chi phí/quota |
| Pause đồng nghĩa stop toàn bộ | Pause future schedule; explicit revocation kiểm tra in-flight | Run Now vẫn khả dụng |
| Agent fallback cache coi là kết quả mới | Phân biệt source/partial/no new/failure | Không báo thành công giả |
| Approval có thể áp dụng đề xuất cũ | Revalidate, reapprove diff nếu đổi | Tránh stale context/duplicate writes |
| Kit CV nằm ngoài library limit | Count like CV, precheck slot; no hidden save | Bảo toàn Free 5 CV |
| Tracker chỉ giữ live link CV | Snapshot đề xuất, policy feasibility TBD | Tránh mất lịch sử khi overwrite/delete |
| Mở nguồn = Applied | Explicit confirm; không bắt buộc tạo Kit | Người dùng có thể apply bên ngoài |
| Google Custom Search mặc định khả dụng | Closed to new customers; 2027-01-01 transition gate | Tài liệu Google chính thức |
| Account deletion hoàn toàn để sau release | Gate trước public release; scope decision vẫn TBD | Apple/Google Play requirements |

# Acceptance scenarios — logical test catalog

| ID | Given / When | Expected result | Flow refs |
|---|---|---|---|
| VAL-01 | New user skip optional setup | Workspace available; no AI or schedule auto activated | AUTH-02; ONB-01–06 |
| VAL-02 | Guest tries Save, auth canceled | Return originating Job context; no save | AUTH-06/07 |
| VAL-03 | Deep link valid after auth/onboard | Permission/existence checked; destination restored; no write replay | AUTH-01; GL-04 |
| VAL-04 | Account switch or expired session | Previous private cache/drafts unavailable | AUTH-08; GL-07 |
| VAL-05 | Intern no work history | Profile usable; completeness uses applicable fields | CP-06/12 |
| VAL-06 | Project includes team tech not personally used | Only confirmed skill added/linked | CP-03/05 |
| VAL-07 | PDF import missing old experience, conflict, injection | Existing data kept unless explicit change; injection ignored | CP-10 |
| VAL-08 | User edits Profile before AI approval | Recheck conflict; no stale overwrite | CP-11; AG-10 |
| VAL-09 | Delete project linked to skills/CV | Evidence links update; CV/Kit unchanged; account erasure separate | CP-13 |
| VAL-10 | Profile/JD changes after High Match | Old result marked stale; not presented as current | JOB-07/08 |
| VAL-11 | Browse/filter/refresh DB | No external search by default; empty != error | JOB-01/02 |
| VAL-12 | Duplicate postings, same title different requisition | Confident duplicates unified, distinct records retained | JOB-06 |
| VAL-13 | Job expired or source temporarily fails | Status correct; Saved/Applied history preserved | JOB-10; TRK-04 |
| VAL-14 | Missing salary/deadline or evidence | Unknown explicit, no fabricated data/fit | JOB-03/07 |
| VAL-15 | Manual URL private/internal redirect | Reject unsafe fetch; no bypass | JOB-05 |
| VAL-16 | Scheduled run due while app closed | Authorized execution only; result recorded, notification | AG-03; GL-02 |
| VAL-17 | Pause then Run Now | No future auto triggers; manual authorized run allowed | AG-04/05 |
| VAL-18 | Revocation during run | Reject new unauthorized tool/commit; preserve already allowed results | AG-06 |
| VAL-19 | Concurrent schedule/manual run | No duplicate active discovery; quota consistent | AG-03/04 |
| VAL-20 | All external sources fail | Failure or explicit degraded fallback, not false zero results | AG-14 |
| VAL-21 | Run valid but no new jobs, push denied | In-app notification with no new results | GL-02/03 |
| VAL-22 | Agent proposes High Match kit | No create or overwrite until explicit confirmation | AG-15; WORK-08 |
| VAL-23 | Free 5 CV or expired over limit | New/duplicate/kit requiring new blocked, old view/export allowed | WORK-01/06/08; PAY-03 |
| VAL-24 | Cancel overwrite or stale approval | Original unchanged; changed proposal re-review | WORK-05; AG-10 |
| VAL-25 | AI generates unsupported achievements | No fabricated claims; review/edit required | WORK-04/08 |
| VAL-26 | Open source/export but user hasn't applied | No Applied record | JOB-11; TRK-02 |
| VAL-27 | User applied with external CV | Explicit Applied; unknown docs not invented | TRK-03 |
| VAL-28 | Unsaving applied job / expired job | Applied history retained | TRK-01/04 |
| VAL-29 | Duplicate/invalid payment callback | No double or false grant, sandbox only | PAY-02 |
| VAL-30 | Offline private data or denied permission | Authorized read-only when applicable; no AI writes | GL-07 |
| VAL-31 | Large text, reduce motion, screen reader | All five destinations reachable; Agent static, status text, native controls | GL-04/05; Design Foundation |
| VAL-32 | Unauthorized Admin accesses logs | Denied, sensitive data masked, audit | ADM-01/02 |
| VAL-33 | Delete account request | Reauth, revoke future runs, deletion workflow gate | GL-08 |
| VAL-34 | Network timeout after write | Reconcile before retry; no duplicate application/CV/payment | AG-10; WORK-08; PAY-02; TRK-03 |

# MoSCoW traceability — 83 entries

Source [06 MVP Scope](06-mvp-scope.md) and exact Trace IDs [21 Master Sitemap & MVP Traceability](21-azync-master-sitemap-mvp-traceability.md). Mapping indicates responsibility, not implementation or feasibility. Security/platform requirements apply cross-cutting rather than forcing separate UI flows.

| Trace ID | Baseline item | Flow or gate |
|---|---|---|
| M-01 | Email/Password Authentication | AUTH-02/03 |
| M-02 | Onboarding | ONB-01–06 |
| S-01 | Google Sign-in | AUTH-04 |
| S-02 | Guest Mode | AUTH-06/07 |
| M-03 | Personal Information | CP-02 |
| M-04 | Evidence-based Skills | CP-03/04 |
| M-05 | Project Management | CP-05 |
| M-06 | Work Experience Management | CP-06 |
| M-07 | Education, Certifications, Languages | CP-07 |
| M-08 | Professional Links | CP-08 |
| M-09 | Career Preferences | CP-09 |
| S-03 | Import CV PDF bằng AI | CP-10 |
| S-04 | Cập nhật Profile qua Agent Chat | CP-11 |
| M-10 | Shared Job Repository | JOB-06 |
| M-11 | Database-first Job Feed | JOB-01 |
| M-12 | Google Search Discovery | JOB-06; AG-03/04 (feasibility gate) |
| M-13 | Job Normalization & Deduplication | JOB-06 |
| M-14 | Job Expiration Management | JOB-10 |
| M-15 | Advanced Search & Filter | JOB-02 |
| M-16 | High / Medium / Low Matching | JOB-07 |
| S-05 | TopCV, ITviec, VietnamWorks nếu khả thi | JOB-06; AG-03/04 (conditional sources) |
| S-06 | Manual Job URL | JOB-05 |
| S-07 | Stretch Opportunities | JOB-09 |
| M-17 | Personal AI Agent | AG-01/07 |
| M-18 | Agent Planning & Tool Calling | AG-09 |
| M-19 | Scheduled Job Hunting | AG-03 |
| M-20 | Manual Agent Execution | AG-04 |
| M-21 | Agent Chat | AG-07/08/09/11 |
| M-22 | Career Profile Matching | JOB-07; AG-09 |
| M-23 | JD Analysis & Skill Gap | JOB-08 |
| M-24 | Agent Memory & Chat History | AG-11/12 |
| M-25 | Approval Management | AG-10 |
| M-26 | Retry & Fallback | AG-14 |
| M-27 | Agent History | AG-13 |
| M-28 | CV Library & Storage Limit | WORK-01 |
| M-29 | CV Builder từ Career Profile | WORK-03 |
| M-30 | CV Builder thủ công | WORK-02 |
| M-31 | AI CV Generation | WORK-04 |
| M-32 | CV Editor với template cố định | WORK-05 |
| M-33 | ATS-friendly CV Template | WORK-10 |
| M-34 | Overwrite Confirmation | WORK-05 |
| M-35 | PDF Export | WORK-07 |
| M-36 | Application Kit Generator | WORK-08/09 |
| M-37 | Saved / Applied Tracking | TRK-01–04 |
| M-38 | Tracker List View | TRK-04 |
| S-08 | Các nhóm template còn lại | WORK-10 |
| S-09 | Duplicate CV | WORK-06 |
| S-10 | Tracker Kanban View | TRK-05 |
| M-39 | Career Dashboard | GL-01 |
| M-40 | Bottom Navigation 5 tabs | GL-04/05; IA 19/21 |
| M-41 | Push Notification | GL-02 |
| M-42 | In-app Notification Center | GL-03 |
| M-43 | Agent Settings & Usage | AG-01/02/05/16 |
| M-44 | Vietnamese Localization | GL-05; cross-cutting |
| M-45 | Light & Dark Mode | GL-05 |
| M-46 | Android & iOS | All mobile flows; platform QA gate |
| S-11 | English Localization | GL-05 |
| S-12 | Offline Viewing | GL-07 |
| M-47 | Usage & Quota Management | AG-16; GL-06 |
| M-48 | Web Admin Dashboard cơ bản | ADM-01 |
| M-49 | Agent Log Center | ADM-02 |
| M-50 | AI Cost & Token Monitoring | ADM-01/02 |
| M-51 | Security & Audit Logs | ADM-01–04; audit |
| S-13 | Job Repository Administration | ADM-03 |
| S-14 | User Management | ADM-03 |
| C-01 | CV Template Administration | ADM-05 |
| M-52 | Personal Data Encryption | CP-02/10; GL-07/08; cross-cutting encryption |
| M-53 | Agent-safe Career Profile | AG-09/12; CP-11 |
| M-54 | Access Control | AUTH-01/03; AG-10; GL-04; all private flows |
| M-55 | Sensitive Data Masking | ADM-01/02; GL-02; AG-13 |
| M-56 | Secure Offline Data | GL-07; AUTH-08 |
| M-57 | Prompt Injection Protection | JOB-06/05; CP-10; AG-09/10 |
| S-15 | Free / Basic / Premium Entitlements | PAY-01/02/03; GL-06 |
| S-16 | Payment Sandbox | PAY-01 |
| S-17 | Transaction History | PAY-04 |
| S-18 | Webhook Verification & Idempotency | PAY-02 |
| S-19 | Plan Expiration Management | PAY-03 |
| S-20 | Admin Payment Dashboard | ADM-04 |
| W-01 | Production Payment | Excluded — no flow |
| W-02 | Market Intelligence | Excluded — no flow |
| W-03 | Automatic Job Application | Excluded — no flow |
| W-04 | Advanced Career Coaching | Excluded — no flow |
| W-05 | Mở rộng ngoài ngành IT | Excluded — no flow |

Count 57 M, 20 S, 1 C, 5 W excluded. 88 flow records in Pages 25–30, 88 distinct IDs. 34 proposed validation scenarios, not executed tests.

# Open questions and gates

| Topic | Remaining TBD / action |
|---|---|
| Source feasibility | Google Custom Search JSON API closed new customers, transition by Jan 1 2027. Research permitted alternatives, ToS/storage rights, quota and PoC; scope change requires approval |
| Auth | Email verification implementation/feasibility, recovery priority, session lifetime, iOS Google-login conditions |
| Profile | Taxonomy aliases, exact weights/required fields, completeness, PDF/OCR/retention |
| Jobs/matching | Source permission, dedup confidence, freshness TTL, pagination limits, hard requirement/rubric/threshold/evaluation |
| Agent | Provider/model/tool topology, quotas/cost, concurrency/missed run/timezone, notification skipped policy, retention/reset, auth enforcement |
| Workspace | Kit cardinality and regeneration policy, CV slot counting proposal validation, applied snapshot retention/budget, template/PDF specs, quota failure/refund |
| Tracking | Correction/deletion semantics, applied date fields/history behavior |
| Privacy | Data retention/export/erasure/legal review, AI third-party consent, storage encryption, app store release requirements |
| Billing | Plan quotas/prices/periods, sandbox provider, store policy, refund/proration |
| UI | Screen Inventory, User Flow to screen mapping, wireframes, accessibility/device testing; production brand assets before high-fidelity |
| Technical | Feasibility then architecture/stack; no provider selected |

# Research references

- Google Custom Search JSON API — new customer restriction and transition date.

- Google JobPosting — expiration and source field guidance, not collection permission.

- OWASP AI Agent Security, Prompt Injection, File Upload, SSRF — security principles.

- Apple App Review Guidelines — login, privacy, deletion, payment. Google Play User Data, Payments — release constraints. Recheck before actual release.

# Handoff

Next UX stage: Screen Inventory (no screen designs in this workshop). Map each route/screen candidate to flow IDs and IA; consolidate related interactions and global states, no new modules. Must not turn every flow into one screen. Keep Should/Could conditional, no Won't. Before high-fidelity finish production Brand Assets per Page 24. Technical feasibility of Google source should be an early parallel risk check before committing architecture. Coding Agents read Page 04–06, 13–24 and 25–31; unresolved gates explicitly TBD. Review changes that affect MoSCoW, architecture, release or core behavior with owner before implementation.

# Screen Inventory reference

Screen Inventory v1.0 — hoàn tất ở cấp tài liệu theo ủy quyền user (Đề xuất): 44 mobile logical screen families (37 core-related/4 S/3 G-TBD), 8 Web Admin families (4 core/3 S/1 C), 13 overlay patterns, 10 system/external surfaces, 9 background responsibilities và 12 shared states. 84 unique surface IDs; 88/88 User Flows, 83/83 MoSCoW items (W excluded), 34 existing VAL scenarios mapped. Không đồng nghĩa số route/artboard/implementation hoặc test passed. 5 destinations, User Flows v1.0, IA v1.0, Design Foundation v1.0, Brand Guidelines v1.1 và MoSCoW không đổi. Wireframe Design tiếp theo, theo 6 batches tại [35 Azync Master Screen Inventory and Traceability](35-azync-master-screen-inventory-and-traceability.md). Brand production trước high-fidelity, source feasibility vẫn gate sớm; không chọn tech stack.
