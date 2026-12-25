**HISTORICAL — Full MVP v1.0 catalog.** Current Lean scope [Page 36](36-azync-lean-mvp-scope-and-product-requirements.md); revised IA/17 grouped flows/27 logical mobile screen families [Page 37](37-azync-lean-ia-user-flows-and-screen-inventory.md). Old 88 flow records, 44 mobile/8 Admin families, 83 trace rows and review cases preserved as history, not current build targets. No dedicated Admin UI, payment, Guest, offline or iOS release in Lean. Do not implement old IDs without Lean disposition review; current design foundation and branding retained.

**Azync Screen Inventory v1.0 — 27/11/2026.** Logical screen families (Đề xuất) chosen and reviewed under user delegation; not wireframes, technical routes or new feature scope. Baselines User Flows v1.0 (25–31), IA v1.0 (18–21), Design Foundation v1.0 (13–17), Brand Guidelines v1.1 (22–24), [06 MVP](06-mvp-scope.md) unchanged.

# Inventory documents

- [32 Azync Screen Inventory Entry Jobs and Agent](32-azync-screen-inventory-entry-jobs-and-agent.md)

- [33 Azync Screen Inventory Workspace Profile and Global](33-azync-screen-inventory-workspace-profile-and-global.md)

- [34 Azync Shared Surfaces States and Admin Inventory](34-azync-shared-surfaces-states-and-admin-inventory.md)

# Inventory totals

| Category | Count | Interpretation |
|---|---:|---|
| Mobile logical screen families | 44 | 37 core-related, 4 Should conditional, 3 gate/TBD (not promoted); modes can share templates |
| Web Admin logical families | 8 | 4 core, 3 Should, 1 Could; separate from mobile |
| Shared task/overlay patterns | 13 | Not counted as screens |
| System/external surfaces | 10 | 7 system/handoff, 3 external; not counted as screens |
| Background responsibilities | 9 | No standalone UI |
| Global state patterns | 12 | Cross-cutting, not screens |
| Total catalog surface IDs | 84 | 52 screen families + 32 non-screen IDs; state IDs separate |
| User Flow coverage | 88/88 | All 88 exact IDs mapped to >=1 surface; no unknown flow references |
| MVP traceability | 83/83 | 57 M, 20 S, 1 C, 5 W excluded; responsibility mapping only |
| Validation cases | 34 | Existing VAL IDs mapped, not executed |

Core-related family counts are not MoSCoW counts or coding estimates. The 44 families include logical combined read/edit or multistep families; actual screens/artboards depend on wireframe and responsive review. Workspace W01/W04/W06 are views within one top-level destination, no additional tabs. Guest J01/J02 reuse and settings/template limited to permitted scope. No independent screen for each CRUD action/state.

# Navigation contract

```mermaid
flowchart TD
  E[Entry and onboarding] --> H[Home]
  E --> G[Guest Explore conditional]
  G --> J[Jobs]
  H --> J
  H --> A[Agent Chat]
  H --> W[Workspace]
  H --> P[Profile]
  J --> JD[Job Detail and evidence]
  JD --> A
  JD --> K[Kit review]
  A --> M[Management and execution history]
  A --> K
  W --> CV[CV Library and editor]
  W --> K
  W --> T[Tracker]
  P --> R[Career Profile sections]
  P --> M
  H --> N[Notifications]
  N --> JD
  N --> M
  N --> K
  JD --> X[External original source]
  X --> T
```

Diagram indicates relationships only, not router graph. Five independent stacks; Agent center opens last Chat state, no Run Now. Guest not registered shell. All write/AI links gated; no replay from deep link. Preserve origin/back, selected group/query/scroll/draft in session; focus/modal back first. Workspace CV Library first visit; group switching preserves last. Exact visibility, safe areas, modal sizes and large text fallback tested in wireframe. App launch/session, source discovery, matching invalidation, quota reservations and push not new screens.

# Review rounds and decisions

| Review | Initial alternative | Adopted decision (Đề xuất) |
|---|---|---|
| Scope | 88 flows = 88 screens | 44 mobile families, 8 Admin; shared/system/background separate |
| Auth | Separate branded splash and seven onboarding screens | OS launch + one onboarding family; email verification/recovery gates explicit |
| Guest | Duplicate public Jobs stack/screens | Reuse permitted J01/J02; separate entry/nav and no private actions |
| Search | Separate feed/results/filter screens | J01 modes + O02; no automatic external search |
| Matching | Inline everything in Job Detail | J02 summary + J04 evidence detail, long content and links; no match percentage |
| Agent | Agent dashboard as root or separate chat per task | Chat root restores last; A03 management, A05/A06 execution independent of chat |
| Workspace | Three destinations or three CV editor screens | One destination/3 groups; W02 shared create/edit, W03 preview, W05 review/detail |
| Tracker | Separate Kanban data/screen and automatic Applied | Same W06 view conditional; O10 confirms, history W07 |
| Profile | One giant edit screen or screen per field | P01 hub, coherent collections, typed editors; P12 shared optional review |
| Global | One full screen for every error/permission/confirmation | State patterns + reusable overlays and native system surfaces |
| Admin | Raw execution logs in mobile | Separate Web Admin; masked user-facing execution detail A06 |
| Release | Account deletion/privacy/payment assumed fully resolved | G gates and S sandbox remain conditional, exact compliance TBD |
| Brand | Generic robot icon or new crest | Approved Page 22 PNG reference, production glyph pending; no redraw |

# Flow-to-surface traceability (88 rows)

| Flow ID | Trigger (Page 25–30) | Screen/surface IDs |
|---|---|---|
| AUTH-01 | Launch/deep link | SI-E01, SI-SY01, SI-BG01 |
| AUTH-02 | Register, online | SI-E03, SI-E04, SI-SY03 |
| AUTH-03 | Sign in | SI-E02 |
| AUTH-04 S | Google sign-in | SI-E01, SI-E02, SI-P13, SI-SY02 |
| AUTH-05 TBD | Forgot password | SI-E02, SI-E06, SI-P13, SI-SY03 |
| AUTH-06 S | Explore Guest | SI-E01, SI-J01, SI-P14, SI-O09 |
| AUTH-07 S | Guest restricted action | SI-E02, SI-O01, SI-BG01 |
| AUTH-08 | Sign out/session expiry | SI-E01, SI-E02, SI-P13, SI-O06, SI-BG01, SI-BG09 |
| ONB-01 | First setup | SI-E05 |
| ONB-02 | Career setup | SI-E05 |
| ONB-03 | Notification value | SI-E05, SI-P14, SI-O11, SI-SY04 |
| ONB-04 | First Agent guidance | SI-E05, SI-A03, SI-A04 |
| ONB-05 | Interrupted onboarding | SI-E05, SI-BG01 |
| ONB-06 | Setup complete | SI-E05, SI-H01, SI-BG01 |
| CP-01 | Account verified | SI-E05, SI-P01, SI-SY01, SI-BG02 |
| CP-02 M | Edit personal info | SI-P02 |
| CP-03 M | Add/edit skill | SI-P03, SI-P04, SI-O03, SI-O04 |
| CP-04 M | Link/unlink evidence | SI-J04, SI-P03, SI-P04, SI-P05, SI-P06, SI-P07, SI-P08, SI-O04 |
| CP-05 M | Add/edit project | SI-P05, SI-P06, SI-O04 |
| CP-06 M | Add/edit experience | SI-P07, SI-P08, SI-O04 |
| CP-07 M | Add/edit qualifications | SI-P09, SI-P10 |
| CP-08 M | Add/edit links | SI-P09, SI-P10 |
| CP-09 M | Edit career goals | SI-A04, SI-P11 |
| CP-10 S | Import PDF, entitled | SI-P12, SI-P15, SI-O08, SI-O13, SI-SY05, SI-BG06 |
| CP-11 S | Chat request, entitled | SI-A01, SI-P01, SI-P12, SI-O05 |
| CP-12 | View dashboard/profile | SI-H01, SI-P01, SI-BG02 |
| CP-13 | Delete Profile item | SI-P03, SI-P04, SI-P05, SI-P06, SI-P07, SI-P08, SI-P09, SI-P10, SI-O06, SI-BG02 |
| JOB-01 M | Open/refresh Jobs | SI-J01 |
| JOB-02 M | Search/filter | SI-J01, SI-O02 |
| JOB-03 M | Open Job Detail | SI-J02 |
| JOB-04 M | Save/unsave | SI-J02, SI-J03 |
| JOB-05 S | Enter manual URL | SI-J05 |
| JOB-06 M | Discovery by AG run | SI-AD05, SI-BG03 |
| JOB-07 M | Match on job/profile context | SI-J02, SI-J04, SI-BG02 |
| JOB-08 M | Ask Agent to analyze JD | SI-J02, SI-J04, SI-A01 |
| JOB-09 S | View Stretch | SI-J01 |
| JOB-10 M | Expiration/recheck | SI-J02, SI-AD05, SI-BG03 |
| JOB-11 M | Open original source | SI-J02, SI-EX01 |
| JOB-12 M | High Match | SI-J02, SI-W05, SI-O05 |
| AG-01 M | Setup Agent authenticated | SI-A03, SI-A04, SI-O05 |
| AG-02 M | Change criteria/schedule | SI-A04, SI-O05 |
| AG-03 M | Scheduled due | SI-A05, SI-A06, SI-BG03, SI-BG04 |
| AG-04 M | Run Now/chat explicit external search | SI-A03, SI-A05, SI-A06, SI-O07, SI-BG03, SI-BG04 |
| AG-05 M | Pause/Resume | SI-A03, SI-O07 |
| AG-06 M | Revoke authorization | SI-A03, SI-A04, SI-P15, SI-O07 |
| AG-07 M | Floating Agent/New Chat | SI-A01, SI-A02 |
| AG-08 M | Ask from Job/CV/Profile | SI-A01 |
| AG-09 M | Send task request | SI-A01, SI-O13, SI-BG04 |
| AG-10 M | Consequential action proposed | SI-A01, SI-P12, SI-O05, SI-BG05 |
| AG-11 M | Chat history | SI-A02, SI-O03, SI-O06 |
| AG-12 M | Memory retrieval | SI-A01, SI-BG04 |
| AG-13 M | Execution history | SI-A03, SI-A05, SI-A06, SI-AD03 |
| AG-14 M | Tool failure | SI-A05, SI-A06, SI-AD03, SI-BG04 |
| AG-15 M | High Match result | SI-A01, SI-A06, SI-W05 |
| AG-16 M | Usage/quota exhausted | SI-A03, SI-A07, SI-O08, SI-BG05 |
| WORK-01 M | Open Workspace/CV Library | SI-W01, SI-W03 |
| WORK-02 M | Manual CV create | SI-W02, SI-O08, SI-O09 |
| WORK-03 M | Create from Profile | SI-W02, SI-O09 |
| WORK-04 M | AI CV request | SI-A01, SI-W02, SI-O09, SI-BG06 |
| WORK-05 M | Edit existing CV | SI-W02, SI-W03, SI-O06 |
| WORK-06 S | Duplicate CV | SI-W01, SI-W03, SI-O03 |
| WORK-07 M | Delete CV / export PDF | SI-W01, SI-W03, SI-O06, SI-SY06, SI-BG06 |
| WORK-08 M | High Match proposal or manual Kit request | SI-W04, SI-W05, SI-O05, SI-O08, SI-BG05, SI-BG06 |
| WORK-09 M | Open saved Kit | SI-W04, SI-W05, SI-SY06 |
| WORK-10 M/S | Select template | SI-W02, SI-W03, SI-O09 |
| TRK-01 M | Save job from Jobs | SI-J03, SI-W06 |
| TRK-02 M | Open source/apply externally | SI-J02, SI-EX01 |
| TRK-03 M | Confirm Applied | SI-W06, SI-W07, SI-O10 |
| TRK-04 M | Tracker List/detail | SI-W06, SI-W07 |
| TRK-05 S | Kanban | SI-W06, SI-O03, SI-O10 |
| TRK-06 | Correct/remove tracking record | SI-W06, SI-W07, SI-O06 |
| GL-01 M | Home open/refresh | SI-H01 |
| GL-02 M | Execution completes | SI-N01, SI-BG07 |
| GL-03 M | Open Notification Center | SI-N01, SI-BG07 |
| GL-04 M | Context/deep link | SI-N01, SI-O01, SI-SY07, SI-BG01 |
| GL-05 M/S | Settings | SI-P14, SI-O11, SI-SY04, SI-SY07 |
| GL-06 M | Usage limit | SI-A07, SI-P16, SI-AD02, SI-O08, SI-BG05 |
| GL-07 S | Offline viewing | SI-BG09 |
| GL-08 TBD | Privacy/account deletion | SI-P13, SI-P15, SI-O13, SI-EX03, SI-BG09 |
| PAY-01 S | Select paid sandbox plan | SI-P16, SI-O12, SI-EX02 |
| PAY-02 S | Callback/reconciliation | SI-P16, SI-P17, SI-AD07, SI-EX02, SI-BG08 |
| PAY-03 S | Plan expiry/manual renewal | SI-W01, SI-P16, SI-O12, SI-BG08 |
| PAY-04 S | Transaction history | SI-P17 |
| ADM-01 M | Authorized Web Admin | SI-AD01, SI-AD02, SI-AD03, SI-AD04, SI-BG09 |
| ADM-02 M | Investigate failed run | SI-AD02, SI-AD03, SI-AD04, SI-BG09 |
| ADM-03 S | Repository/user admin | SI-AD05, SI-AD06 |
| ADM-04 S | Payment admin | SI-AD07 |
| ADM-05 C | Template admin | SI-AD08 |

# MoSCoW-to-surface traceability (83 rows)

Inherited exact item/priority and flow refs from Page 31; cross-cutting requirements not converted into standalone screens. The lists are associated surfaces, not independent implementations or claims of feasibility.

| Trace ID | Baseline item | Flow/gate | Surface references |
|---|---|---|---|
| M-01 | Email/Password Authentication | AUTH-02/03 | SI-E03, SI-E04, SI-SY03, SI-E02 |
| M-02 | Onboarding | ONB-01–06 | SI-E05 |
| S-01 | Google Sign-in | AUTH-04 | SI-E01, SI-E02, SI-P13, SI-SY02 |
| S-02 | Guest Mode | AUTH-06/07 | SI-E01, SI-J01, SI-P14, SI-O09, SI-E02, SI-O01, SI-BG01 |
| M-03 | Personal Information | CP-02 | SI-P02 |
| M-04 | Evidence-based Skills | CP-03/04 | SI-P03, SI-P04, SI-O03, SI-O04, SI-J04, SI-P05, SI-P06, SI-P07, SI-P08 |
| M-05 | Project Management | CP-05 | SI-P05, SI-P06, SI-O04 |
| M-06 | Work Experience Management | CP-06 | SI-P07, SI-P08, SI-O04 |
| M-07 | Education, Certifications, Languages | CP-07 | SI-P09, SI-P10 |
| M-08 | Professional Links | CP-08 | SI-P09, SI-P10 |
| M-09 | Career Preferences | CP-09 | SI-A04, SI-P11 |
| S-03 | Import CV PDF bằng AI | CP-10 | SI-P12, SI-P15, SI-O08, SI-O13, SI-SY05, SI-BG06 |
| S-04 | Cập nhật Profile qua Agent Chat | CP-11 | SI-A01, SI-P01, SI-P12, SI-O05 |
| M-10 | Shared Job Repository | JOB-06 | SI-AD05, SI-BG03 |
| M-11 | Database-first Job Feed | JOB-01 | SI-J01 |
| M-12 | Google Search Discovery | JOB-06; AG-03/04 (feasibility gate) | SI-BG03, SI-A05/A06; permitted search feasibility gate |
| M-13 | Job Normalization & Deduplication | JOB-06 | SI-AD05, SI-BG03 |
| M-14 | Job Expiration Management | JOB-10 | SI-J02, SI-AD05, SI-BG03 |
| M-15 | Advanced Search & Filter | JOB-02 | SI-J01, SI-O02 |
| M-16 | High / Medium / Low Matching | JOB-07 | SI-J02, SI-J04, SI-BG02 |
| S-05 | TopCV, ITviec, VietnamWorks nếu khả thi | JOB-06; AG-03/04 (conditional sources) | SI-BG03, SI-A05/A06; conditional sources only |
| S-06 | Manual Job URL | JOB-05 | SI-J05 |
| S-07 | Stretch Opportunities | JOB-09 | SI-J01 |
| M-17 | Personal AI Agent | AG-01/07 | SI-A03, SI-A04, SI-O05, SI-A01, SI-A02 |
| M-18 | Agent Planning & Tool Calling | AG-09 | SI-A01, SI-O13, SI-BG04 |
| M-19 | Scheduled Job Hunting | AG-03 | SI-A05, SI-A06, SI-BG03, SI-BG04 |
| M-20 | Manual Agent Execution | AG-04 | SI-A03, SI-A05, SI-A06, SI-O07, SI-BG03, SI-BG04 |
| M-21 | Agent Chat | AG-07/08/09/11 | SI-A01, SI-A02, SI-O13, SI-BG04, SI-O03, SI-O06 |
| M-22 | Career Profile Matching | JOB-07; AG-09 | SI-J02, SI-J04, SI-BG02, SI-A01, SI-O13, SI-BG04 |
| M-23 | JD Analysis & Skill Gap | JOB-08 | SI-J02, SI-J04, SI-A01 |
| M-24 | Agent Memory & Chat History | AG-11/12 | SI-A02, SI-O03, SI-O06, SI-A01, SI-BG04 |
| M-25 | Approval Management | AG-10 | SI-A01, SI-P12, SI-O05, SI-BG05 |
| M-26 | Retry & Fallback | AG-14 | SI-A05, SI-A06, SI-AD03, SI-BG04 |
| M-27 | Agent History | AG-13 | SI-A03, SI-A05, SI-A06, SI-AD03 |
| M-28 | CV Library & Storage Limit | WORK-01 | SI-W01, SI-W03 |
| M-29 | CV Builder từ Career Profile | WORK-03 | SI-W02, SI-O09 |
| M-30 | CV Builder thủ công | WORK-02 | SI-W02, SI-O08, SI-O09 |
| M-31 | AI CV Generation | WORK-04 | SI-A01, SI-W02, SI-O09, SI-BG06 |
| M-32 | CV Editor với template cố định | WORK-05 | SI-W02, SI-W03, SI-O06 |
| M-33 | ATS-friendly CV Template | WORK-10 | SI-W02/W03, SI-O09 (ATS core) |
| M-34 | Overwrite Confirmation | WORK-05 | SI-W02, SI-W03, SI-O06 |
| M-35 | PDF Export | WORK-07 | SI-W01, SI-W03, SI-O06, SI-SY06, SI-BG06 |
| M-36 | Application Kit Generator | WORK-08/09 | SI-W04, SI-W05, SI-O05, SI-O08, SI-BG05, SI-BG06, SI-SY06 |
| M-37 | Saved / Applied Tracking | TRK-01–04 | SI-J03, SI-W06 |
| M-38 | Tracker List View | TRK-04 | SI-W06, SI-W07 |
| S-08 | Các nhóm template còn lại | WORK-10 | SI-W02/W03, SI-O09 (other templates conditional) |
| S-09 | Duplicate CV | WORK-06 | SI-W01, SI-W03, SI-O03 |
| S-10 | Tracker Kanban View | TRK-05 | SI-W06, SI-O03, SI-O10 |
| M-39 | Career Dashboard | GL-01 | SI-H01 |
| M-40 | Bottom Navigation 5 tabs | GL-04/05; IA 19/21 | 5-destination shell (SI-H01, SI-J01, SI-A01, SI-W01/W04/W06, SI-P01); native navigation contract |
| M-41 | Push Notification | GL-02 | SI-N01, SI-BG07 |
| M-42 | In-app Notification Center | GL-03 | SI-N01, SI-BG07 |
| M-43 | Agent Settings & Usage | AG-01/02/05/16 | SI-A03, SI-A04, SI-O05, SI-O07, SI-A07, SI-O08, SI-BG05 |
| M-44 | Vietnamese Localization | GL-05; cross-cutting | All mobile surfaces; SI-P14; localization QA |
| M-45 | Light & Dark Mode | GL-05 | SI-P14, SI-O11, SI-SY04, SI-SY07 |
| M-46 | Android & iOS | All mobile flows; platform QA gate | All mobile surfaces; Android first/iOS second, platform QA |
| S-11 | English Localization | GL-05 | SI-P14, SI-O11, SI-SY04, SI-SY07 |
| S-12 | Offline Viewing | GL-07 | SI-BG09 |
| M-47 | Usage & Quota Management | AG-16; GL-06 | SI-A03, SI-A07, SI-O08, SI-BG05, SI-P16, SI-AD02 |
| M-48 | Web Admin Dashboard cơ bản | ADM-01 | SI-AD01, SI-AD02, SI-AD03, SI-AD04, SI-BG09 |
| M-49 | Agent Log Center | ADM-02 | SI-AD02, SI-AD03, SI-AD04, SI-BG09 |
| M-50 | AI Cost & Token Monitoring | ADM-01/02 | SI-AD01, SI-AD02, SI-AD03, SI-AD04, SI-BG09 |
| M-51 | Security & Audit Logs | ADM-01–04; audit | SI-AD01, SI-AD02, SI-AD03, SI-AD04, SI-BG09 |
| S-13 | Job Repository Administration | ADM-03 | SI-AD05 (conditional) |
| S-14 | User Management | ADM-03 | SI-AD06 (conditional) |
| C-01 | CV Template Administration | ADM-05 | SI-AD08 |
| M-52 | Personal Data Encryption | CP-02/10; GL-07/08; cross-cutting encryption | All private data paths; SI-BG09, CP/WORK/AG/GL surfaces; encryption gate |
| M-53 | Agent-safe Career Profile | AG-09/12; CP-11 | SI-A01, SI-P12, SI-BG04; agent-safe access gate |
| M-54 | Access Control | AUTH-01/03; AG-10; GL-04; all private flows | All private/mobile/Admin surfaces; access check; SI-BG01/BG05/BG09 |
| M-55 | Sensitive Data Masking | ADM-01/02; GL-02; AG-13 | SI-AD03/AD04, SI-A06, SI-N01; masking gate |
| M-56 | Secure Offline Data | GL-07; AUTH-08 | SI-BG01/BG09, SI-J01/J02/W03; secure cache gate |
| M-57 | Prompt Injection Protection | JOB-06/05; CP-10; AG-09/10 | SI-BG03/BG04/BG05/BG06; prompt injection/URL/file gates |
| S-15 | Free / Basic / Premium Entitlements | PAY-01/02/03; GL-06 | SI-P16, SI-O12, SI-EX02, SI-P17, SI-AD07, SI-BG08, SI-W01, SI-A07, SI-AD02, SI-O08, SI-BG05 |
| S-16 | Payment Sandbox | PAY-01 | SI-P16, SI-O12, SI-EX02 |
| S-17 | Transaction History | PAY-04 | SI-P17 |
| S-18 | Webhook Verification & Idempotency | PAY-02 | SI-P16, SI-P17, SI-AD07, SI-EX02, SI-BG08 |
| S-19 | Plan Expiration Management | PAY-03 | SI-W01, SI-P16, SI-O12, SI-BG08 |
| S-20 | Admin Payment Dashboard | ADM-04 | SI-AD07 |
| W-01 | Production Payment | Excluded — no flow | Excluded — no surface |
| W-02 | Market Intelligence | Excluded — no flow | Excluded — no surface |
| W-03 | Automatic Job Application | Excluded — no flow | Excluded — no surface |
| W-04 | Advanced Career Coaching | Excluded — no flow | Excluded — no surface |
| W-05 | Mở rộng ngoài ngành IT | Excluded — no flow | Excluded — no surface |

# Validation mapping (34 rows)

Existing Page 31 scenarios retained; associated surfaces shown to guide wireframe scenarios. Cross-cutting states at Page 34 apply. No UI/runtime test executed.

| Validation | Given / when | Expected | Flow refs | Associated surfaces |
|---|---|---|---|---|
| VAL-01 | New user skip optional setup | Workspace available; no AI or schedule auto activated | AUTH-02; ONB-01–06 | SI-E03, SI-E04, SI-SY03, SI-E05 |
| VAL-02 | Guest tries Save, auth canceled | Return originating Job context; no save | AUTH-06/07 | SI-E01, SI-J01, SI-P14, SI-O09, SI-E02, SI-O01, SI-BG01 |
| VAL-03 | Deep link valid after auth/onboard | Permission/existence checked; destination restored; no write replay | AUTH-01; GL-04 | SI-E01, SI-SY01, SI-BG01, SI-N01, SI-O01, SI-SY07 |
| VAL-04 | Account switch or expired session | Previous private cache/drafts unavailable | AUTH-08; GL-07 | SI-E01, SI-E02, SI-P13, SI-O06, SI-BG01, SI-BG09 |
| VAL-05 | Intern no work history | Profile usable; completeness uses applicable fields | CP-06/12 | SI-P07, SI-P08, SI-O04, SI-H01, SI-P01, SI-BG02 |
| VAL-06 | Project includes team tech not personally used | Only confirmed skill added/linked | CP-03/05 | SI-P03, SI-P04, SI-O03, SI-O04, SI-P05, SI-P06 |
| VAL-07 | PDF import missing old experience, conflict, injection | Existing data kept unless explicit change; injection ignored | CP-10 | SI-P12, SI-P15, SI-O08, SI-O13, SI-SY05, SI-BG06 |
| VAL-08 | User edits Profile before AI approval | Recheck conflict; no stale overwrite | CP-11; AG-10 | SI-A01, SI-P01, SI-P12, SI-O05, SI-BG05 |
| VAL-09 | Delete project linked to skills/CV | Evidence links update; CV/Kit unchanged; account erasure separate | CP-13 | SI-P03, SI-P04, SI-P05, SI-P06, SI-P07, SI-P08, SI-P09, SI-P10, SI-O06, SI-BG02 |
| VAL-10 | Profile/JD changes after High Match | Old result marked stale; not presented as current | JOB-07/08 | SI-J02, SI-J04, SI-BG02, SI-A01 |
| VAL-11 | Browse/filter/refresh DB | No external search by default; empty != error | JOB-01/02 | SI-J01, SI-O02 |
| VAL-12 | Duplicate postings, same title different requisition | Confident duplicates unified, distinct records retained | JOB-06 | SI-AD05, SI-BG03 |
| VAL-13 | Job expired or source temporarily fails | Status correct; Saved/Applied history preserved | JOB-10; TRK-04 | SI-J02, SI-AD05, SI-BG03, SI-W06, SI-W07 |
| VAL-14 | Missing salary/deadline or evidence | Unknown explicit, no fabricated data/fit | JOB-03/07 | SI-J02, SI-J04, SI-BG02 |
| VAL-15 | Manual URL private/internal redirect | Reject unsafe fetch; no bypass | JOB-05 | SI-J05 |
| VAL-16 | Scheduled run due while app closed | Authorized execution only; result recorded, notification | AG-03; GL-02 | SI-A05, SI-A06, SI-BG03, SI-BG04, SI-N01, SI-BG07 |
| VAL-17 | Pause then Run Now | No future auto triggers; manual authorized run allowed | AG-04/05 | SI-A03, SI-A05, SI-A06, SI-O07, SI-BG03, SI-BG04 |
| VAL-18 | Revocation during run | Reject new unauthorized tool/commit; preserve already allowed results | AG-06 | SI-A03, SI-A04, SI-P15, SI-O07 |
| VAL-19 | Concurrent schedule/manual run | No duplicate active discovery; quota consistent | AG-03/04 | SI-A05, SI-A06, SI-BG03, SI-BG04, SI-A03, SI-O07 |
| VAL-20 | All external sources fail | Failure or explicit degraded fallback, not false zero results | AG-14 | SI-A05, SI-A06, SI-AD03, SI-BG04 |
| VAL-21 | Run valid but no new jobs, push denied | In-app notification with no new results | GL-02/03 | SI-N01, SI-BG07 |
| VAL-22 | Agent proposes High Match kit | No create or overwrite until explicit confirmation | AG-15; WORK-08 | SI-A01, SI-A06, SI-W05, SI-W04, SI-O05, SI-O08, SI-BG05, SI-BG06 |
| VAL-23 | Free 5 CV or expired over limit | New/duplicate/kit requiring new blocked, old view/export allowed | WORK-01/06/08; PAY-03 | SI-W01, SI-W03, SI-O03, SI-W04, SI-W05, SI-O05, SI-O08, SI-BG05, SI-BG06, SI-P16, SI-O12, SI-BG08 |
| VAL-24 | Cancel overwrite or stale approval | Original unchanged; changed proposal re-review | WORK-05; AG-10 | SI-W02, SI-W03, SI-O06, SI-A01, SI-P12, SI-O05, SI-BG05 |
| VAL-25 | AI generates unsupported achievements | No fabricated claims; review/edit required | WORK-04/08 | SI-A01, SI-W02, SI-O09, SI-BG06, SI-W04, SI-W05, SI-O05, SI-O08, SI-BG05 |
| VAL-26 | Open source/export but user hasn't applied | No Applied record | JOB-11; TRK-02 | SI-J02, SI-EX01 |
| VAL-27 | User applied with external CV | Explicit Applied; unknown docs not invented | TRK-03 | SI-W06, SI-W07, SI-O10 |
| VAL-28 | Unsaving applied job / expired job | Applied history retained | TRK-01/04 | SI-J03, SI-W06, SI-W07 |
| VAL-29 | Duplicate/invalid payment callback | No double or false grant, sandbox only | PAY-02 | SI-P16, SI-P17, SI-AD07, SI-EX02, SI-BG08 |
| VAL-30 | Offline private data or denied permission | Authorized read-only when applicable; no AI writes | GL-07 | SI-BG09 |
| VAL-31 | Large text, reduce motion, screen reader | All five destinations reachable; Agent static, status text, native controls | GL-04/05; Design Foundation | SI-N01, SI-O01, SI-SY07, SI-BG01, SI-P14, SI-O11, SI-SY04 |
| VAL-32 | Unauthorized Admin accesses logs | Denied, sensitive data masked, audit | ADM-01/02 | SI-AD01, SI-AD02, SI-AD03, SI-AD04, SI-BG09 |
| VAL-33 | Delete account request | Reauth, revoke future runs, deletion workflow gate | GL-08 | SI-P13, SI-P15, SI-O13, SI-EX03, SI-BG09 |
| VAL-34 | Network timeout after write | Reconcile before retry; no duplicate application/CV/payment | AG-10; WORK-08; PAY-02; TRK-03 | SI-A01, SI-P12, SI-O05, SI-BG05, SI-W04, SI-W05, SI-O08, SI-BG06, SI-P16, SI-P17, SI-AD07, SI-EX02, SI-BG08, SI-W06, SI-W07, SI-O10 |

# Wireframe scope and order (Đề xuất)

| Batch | Main scope | Validation emphasis |
|---|---|---|
| WF-01 | E01–E05, H01, J01/J02; conditional E06, Guest | Entry/first value, session, context, empty/no results |
| WF-02 | P01–P11, P12 S | Profile evidence, fields, save/delete, optional import review |
| WF-03 | J03/J04, J05 S; A01–A07 | Match/Agent/chat/settings/authorization/real stages/history |
| WF-04 | W01–W07 | Capacity, preview/edit, approval, kit, PDF, tracking |
| WF-05 | P13–P17, N01 and all shared overlays/states/system handoffs | Settings, permissions, quota, privacy/release gates, sandbox S, accessibility |
| WF-06 | AD01–AD04, conditional AD05–AD08 | Separate Web Admin, access, logs, audit and masking |

Wireframe order is UX review sequence, not change to Development Roadmap or implementation priority. Review core M paths first; optional screens conditional, G gate feasibility. Across batches include Light/Dark intent, large text, keyboard/OS safe area, native back, permission denied, error, loading, empty, restricted, stale, quota, accessibility. Wireframe must preserve brand/design spec, no production mockup in this phase. Exact artboard count, layouts, content density and UI components beyond already approved foundation TBD.

# Handoff and unresolved gates

All 88 flows mapped with valid unique IDs and 83 trace entries; explicit W excluded. 34 test scenarios mapped as design review cases. No new feature, no implementation, no route names, no stack. Before high-fidelity finalize Master AZ Fusion/wordmark/Agent production vector, micro glyph and validate actual 16–28 size per Page 22–24. Google source feasibility remains early risk, no provider selected. Authentication recovery/verification feasibility, required fields, taxonomy, matching thresholds, quotas/pricing, kit cardinality and history snapshots, retention/erasure, store policy, device matrix/navigation fallback and exact presentation remain TBD. Coding agents read Page 13–24 and 25–35; do not treat logical family count as technical route count or extend scope for S/C/G. Any change to baseline needs user approval.
