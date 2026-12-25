# Lean IA, User Flows & Screen Inventory v2.0

- **Authority:** Synchronized from Space [Page 37 — Lean IA, User Flows and Screen Inventory](../sources/ai-career-agent-research-development/pages/37-azync-lean-ia-user-flows-and-screen-inventory.md) and [Page 36 — Lean MVP Scope](../sources/ai-career-agent-research-development/pages/36-azync-lean-mvp-scope-and-product-requirements.md), incorporating Lean-valid UX/state details from Pages [18](../sources/ai-career-agent-research-development/pages/18-azync-information-architecture-content-hierarchy.md)–[21](../sources/ai-career-agent-research-development/pages/21-azync-master-sitemap-mvp-traceability.md) and [25](../sources/ai-career-agent-research-development/pages/25-azync-user-journey-and-authentication-flows.md)–[35](../sources/ai-career-agent-research-development/pages/35-azync-master-screen-inventory-and-traceability.md).
- **Precedence:** Page `36` & `37` supersede historical v1.0 counts (`44` mobile / `8` admin screens, `88` raw flow IDs) and deferred features (`Guest`, `Google Sign-in`, `Kanban`, `Offline Viewing`, `Subscription/Payment`, `Web Admin UI`).

---

## 1. Information Architecture & Navigation Contract

1. **Five Root Destinations (Registered Users):**
   - `Home` (`/home`, `LS-H01`): Simplified career overview (new opportunities, Agent status, quick actions, Notification Center entry). Never duplicates Jobs Feed or Agent Chat.
   - `Jobs` (`/jobs`, `LS-J01`): Shared DB-first Job Feed & basic search/filters, Job Detail with evidence-based match (`LS-J02`).
   - `Agent` (`/agent`, `LS-A01`): Task-oriented **Chat root** (restores last conversation or opens New Chat; never auto-triggers `Run Now`). Centered elevated `54×54dp` button in the bottom navigation using the approved Page 22 Robot Mascot.
   - `Workspace` (`/workspace`, `LS-W01`): **One destination** housing three groups — `CV Library` (default on first visit), `Application Kits`, and `Tracker` (retains last active group in session).
   - `Profile` (`/profile`, `LS-P01`): One active career goal, skills + evidence, projects/experiences, education/links, completeness checklist, and separate `Account & App Settings` (`LS-P06`) + shortcut to `Agent Management` (`LS-A03`).
2. **Session & Navigation Rules:**
   - Independent navigation stacks, scroll positions, filters, and in-session drafts per tab.
   - Native back / predictive back / keyboard handling; modal/overlay dismisses before route pop; unsaved-edit confirmation guard on form exit.
   - Cross-module links preserve originating route and never auto-execute AI or write actions on navigation.
   - **Android first:** Light / AMOLED Dark / System theme, Vietnamese (`vi`) localization, `>= 48dp` Android touch targets (`>= 44pt` iOS adaptive seam preserved).

---

## 2. Lean Flow Families (`LF-01`–`LF-17`)

16 core/support flow families + 1 conditional (`LF-17` Manual Job URL):

| Flow | Purpose | Prior Flow IDs / New | Trigger → Outcome & Business Rules |
|---|---|---|---|
| **LF-01** | Entry / session | `AUTH-01` `02` `03` `05` `08` | Email/password login, registration, email verification & recovery gates, restore authorized session; no Guest or Google Sign-in; sign-out clears private local access and revokes device binding, does **not** auto-pause Agent schedule |
| **LF-02** | Onboarding | `ONB-01..06` `CP-01` | Minimal progressive setup (`E03..E03F` + optional `A04` criteria draft); goal/skills optional, every optional step skippable (`Để sau`), durable checkpointing, explain notifications & Agent setup/later; **zero** automatic AI execution |
| **LF-03** | Profile editing | `CP-02..09` `12` `13` | Explicit save; one active goal, linked skills/projects/experience, basic personal/education/links, completeness checklist; removing item updates evidence links while leaving saved CVs unchanged |
| **LF-04** | DB job discovery | `JOB-01..04` `10` `11` | Read shared canonical DB → basic filters → Job Detail & availability → save or open external source; **no** external search on pull-to-refresh; unknown fields explicit |
| **LF-05** | Autonomous discovery | `JOB-06` `AG-03` `04` `14` | Authorized scheduled/manual run → plan queries → permitted search/ATS → read allowed source page → extract provenance/normalize/dedup → DB → match → actual run result; no bypass or false success |
| **LF-06** | Matching | `JOB-07` `08` | Compare relevant Profile evidence vs JD; `High / Medium / Low` only when enough evidence (`unknown != gap`); stale recheck on Profile/JD change; Skill Gap; no invented % |
| **LF-07** | Schedule & permissions | `AG-01` `02` `05` `06` | Daily schedule + manual `Run Now`; suggested criteria from Profile, explicit review & authorization, pause future runs only, revoke before tool/commit; no automatic Profile-to-Agent sync |
| **LF-08** | Agent conversation | `AG-07..09` `11` `12` | Restore last conversation or start New Chat; clear task context; basic chat history (create/reopen/delete); context retrieval; real stages & canonical result links; no arbitrary rich/executable UI |
| **LF-09** | Approvals, usage & history | `AG-10` `13` `16` `GL-06` | Exact action diff review, revalidate before commit; one common quota (`5` CV slots, `1` daily + `3` manual runs/day); protected run history & bounded retry; no auto-purchase |
| **LF-10** | Create CV | `WORK-01..05` `07` `10` | Create in app or from job context → choose 1 of 2 fixed templates → check 5-slot capacity → reuse Profile → dynamic form if gaps exist → shared content editor/preview → explicit save/PDF export; manual fill/edit always available; no overwrite without confirm |
| **LF-11** | Dynamic forms | `L-01` (New) | Read context → identify meaningful gaps → generate supported declarative questions/controls/options → user answers/skips/edits/stops → adapt within budget → honest draft; invalid schema falls back to manual input preserving answers; no repeated known data; no silent Profile update |
| **LF-12** | Application assistance | `JOB-12` `AG-15` `WORK-08` `09` | Job Detail or High Match proposal → explicit approval → shared CV builder with JD + Cover Letter + Application Email + Checklist + Skill Gap → user review/save/export/copy; **no** automatic apply or email send |
| **LF-13** | Human apply & tracker | `TRK-01..04` `06` | `Saved` / `Applied` list; user opens original source and independently submits/emails; explicit `Confirm Applied` recording actual date/docs (`unknown` allowed); unsave does not erase Applied history |
| **LF-14** | Home & notifications | `GL-01..04` | Simplified Home; aggregate run notifications (including zero results, partial, and failed); optional OS push; authorized deep links; no auto writes; origin preserved |
| **LF-15** | Settings & security | `GL-05` `08` | Vietnamese (`vi`), System/Light/AMOLED Dark, notification preferences, Sign Out; privacy/AI consent/account deletion release gates; no paid tiers; local cache protected |
| **LF-16** | Internal observability | `ADM-01` `02` | Protected internal operator access for execution/tool/error/retry/usage/token/cost/audit with PII masking; **no** dedicated Web Admin UI |
| **LF-17** | Manual Job URL *(S)* | `JOB-05` | Conditional only after core + allowed URL/source/rights check; duplicate-safe preview; no bypass; does not replace Web Search |

---

## 3. Progressive Onboarding Contract (`LS-E03`: `E03`–`E03F` + `A04` Draft)

`LS-E03` is a single logical task family with 6 progressive checkpointed steps (`ONBOARDING_STEPS` + optional `A04` criteria draft):

| Step ID | Screen / Purpose | Fields & Enums | Skip & Guard Rules |
|---|---|---|---|
| **`E03`** | Welcome (`Your career, in sync.`) | Option C Stacked Hero Lockup + `Bắt đầu` | Entry step; **not** skippable |
| **`E03B`** | Career Goal | `targetRole` (string `<=120`), `level` (`intern \| fresher \| junior`), `location` (string `<=120`) | Skippable (`Để sau`); checkpoint saved via `PATCH /onboarding` |
| **`E03C`** | Career Context | `skills` (up to `20` tags, `<=60` chars each), `summaryNote` (`<=500` chars) | Skippable (`Để sau`); no work experience required |
| **`E03D`** | Meet your Agent | Page 22 Robot Mascot intro; `Thiết lập Agent` → `A04` or `Để sau` → `E03E` | Skippable (`Để sau`); **0** automatic AI/discovery runs |
| **`A04`** *(draft)* | Agent Criteria Draft (`/onboarding/agent-setup`) | `targetRole`, `location`, `level`, `preferredDailyTime` (`HH:MM`), `scheduleConsentDraft` (bool) | Optional sub-step from `E03D`; returns to `E03E` (`onboarding=true`); saves draft only, **0** `job_runs` |
| **`E03E`** | Notification Value | Explains run notifications; native OS push prompt (`AndroidPermissionBridge`); `notificationChoice` (`unset \| granted \| skipped`) | Skippable (`Để sau`); denied OS push still advances cleanly to `E03F` |
| **`E03F`** | Ready to go | Completion summary + `Khám phá Azync` → sets `COMPLETED` and routes to `/home` (`LS-H01`) | Final confirmation step; **not** skippable |

---

## 4. Mobile Screen Inventory (`27` `LS-*` Families)

No standalone Admin UI in Lean (`LF-16` is internal observability). Route paths shown where established for Sprint 01+:

| Screen | Family | Type / Scope | Lean Flows | Route / Content & Actions |
|---|---|---|---|---|
| **LS-E01** | Access & sign in | Entry / M | `LF-01` | `/auth/sign-in` — Email/password login, registration link, recovery link; generic errors; no Guest/Google |
| **LS-E02** | Registration & verification | Task / M+gate | `LF-01` | `/auth/sign-up` — Register, email verification link/token handoff, expiry/retry |
| **LS-E03** | Onboarding | Task / M | `LF-02` | `/onboarding` (+ `/onboarding/agent-setup` `A04` draft) — `E03..E03F` progressive steps, skip/checkpoint |
| **LS-E04** | Account recovery | Task / G | `LF-01` | `/auth/recovery` — Reset request/link, anti-enumeration generic response, rate limit |
| **LS-H01** | Home | Root / M | `LF-14` | `/home` — New opportunities, Agent status, quick actions, Notification Center entry |
| **LS-J01** | Jobs Feed & Search | Root / M | `LF-04` `17` | `/jobs` — DB-only query/pull-to-refresh, basic filters, save entry; optional manual URL overlay (`S`) |
| **LS-J02** | Job Detail & Match | Detail / M | `LF-04` `06` `12` | `/jobs/detail/:jobId` — Identity, source status, evidence summary & expandable analysis/gap/JD, save, Kit, source |
| **LS-A01** | Agent Chat | Root / M | `LF-08` `09` `11` | `/agent` — Restore last/new chat, text, recommended jobs, dynamic forms (CV task only), approval link, real progress |
| **LS-A02** | Chat History | Collection / M | `LF-08` | Create/reopen/delete conversations (canonical business objects retained) |
| **LS-A03** | Agent Management | Hub / M | `LF-07` `09` | Status (`Active/Paused/Running/Failed`), Run Now/Pause/Resume, daily schedule, usage/limits, history links |
| **LS-A04** | Agent Setup & Criteria | Task / M | `LF-07` | Role/location/level/work mode/skills, daily time, scope/approval; no auto Profile sync |
| **LS-A05** | Execution History | Collection / M | `LF-05` `09` | `/agent/run/:runId` (list/detail) — Runs, actual counts/status (incl. zero/partial/fail), retry context |
| **LS-A06** | Execution Detail | Detail / M | `LF-05` `09` | Actual stages, sources, timestamps/errors, relevant job links; no raw logs |
| **LS-W01** | Workspace CV Library | Root group / M | `LF-10` | `/workspace` — CV list/count/`5`-slot limit, create, templates, switcher to Kits/Tracker |
| **LS-W02** | CV Creation & Dynamic Interview | Task / M | `LF-10` `11` `12` | Choose 1 of 2 fixed templates, reuse Profile, dynamic controls, skip/manual/stop, candidate generation |
| **LS-W03** | CV Editor & Preview | Task/Detail / M | `LF-10` `12` | `/workspace/preview/:docId` — Shared content editor, PDF preview, saved vs draft, explicit save/overwrite/delete/export |
| **LS-W04** | Application Kits | Collection / M | `LF-12` | Job-linked Kit list, empty/error states |
| **LS-W05** | Kit Preparation & Detail | Task/Detail / M | `LF-12` `13` | Selected JD, approval, shared CV creation/editor, cover letter/email/checklist/gap, copy/export/source |
| **LS-W06** | Tracker | Collection / M | `LF-13` | `Saved` and `Applied` list, canonical save state, explicit Applied action (no Kanban) |
| **LS-W07** | Application Record | Detail / M | `LF-13` | Actual date/documents (`unknown` allowed), status & history |
| **LS-P01** | Profile Hub | Root / M | `LF-03` `15` | `/profile` — Personal info, skills/evidence, education/links, one active goal, missing-data checklist, settings/Agent shortcuts |
| **LS-P02** | Profile Basics & Goal | Task / M | `LF-03` | Personal contact (separate from login email), single active goal, education/links, explicit save |
| **LS-P03** | Skills & Evidence | Collection/Task / M | `LF-03` | Skill list, add/edit/link existing evidence, `unknown` proficiency allowed |
| **LS-P04** | Projects | Collection/Task / M | `LF-03` | List + read/edit family, personal contribution, tech links, optional repo |
| **LS-P05** | Experiences | Collection/Task / M | `LF-03` | List + read/edit family, no forced experience for interns/freshers, role/achievements |
| **LS-P06** | Account & App Settings | Hub / M | `LF-01` `15` | `/profile/settings` — Account info, Sign Out, VI language badge, System/Light/Dark appearance, push status, privacy/deletion gates; no subscription |
| **LS-N01** | Notification Center | Collection / M | `LF-14` | Aggregate actual runs, read/unread, authorized deep links, in-app continues if OS push denied |

---

## 5. Shared Surfaces, Background Flows & Global States

- **Shared Surfaces:** Filter/basic sort, template selection/preview, evidence picker, approval review, destructive/overwrite/unsaved guard, quota gate (`5` CV slots / run caps), Applied confirmation, Agent schedule actions, notification permission explanation, account deletion & AI consent release gate, conditional manual URL overlay (`S`).
- **System / External Surfaces:** OS launch/session resolution, email verification/recovery link handoff, OS notification permission dialog, native PDF share/save, native keyboard/safe-area, external original job source browser (**human only**).
- **Global States (`ST-01`–`ST-12` + Dynamic Form States):** `Loading`, `Refreshing` (DB-only), `Empty`, `No Results`, `Offline Error` (no offline viewing in Lean), `Error`, `Restricted`, `Quota Exhausted`, `Unavailable`, `Success` (only after actual commit), `Partial / Stale`, `Unsaved / Conflict`; plus dynamic form states (`unanswered`, `skipped`, `answered`, `invalid schema / manual fallback`, `review / stop`, `session-safe resume`).

---

## 6. Acceptance Checks (`LV-01`–`LV-22`)

| ID | Scenario | Expected Outcome |
|---|---|---|
| **LV-01** | New user skips nonessential onboarding | Home/Jobs accessible; **0** auto-run/AI calls |
| **LV-02** | Open Jobs or pull-to-refresh | Shared DB only; **0** external searches |
| **LV-03** | Scheduled authorized daily run | Permitted search/ATS discovery, read allowed pages, store provenance, actual notification |
| **LV-04** | Inaccessible search result or blocked source | No invented JD or bypass; explicit unavailable/partial/failure |
| **LV-05** | Duplicate or expired postings | Confident dedup, clear status, history preserved |
| **LV-06** | Missing skill evidence | `Unverified` / `unknown`; no fake match % or assumed gap |
| **LV-07** | Pause, manual `Run Now`, then revoke | No future scheduled triggers; authorized manual run allowed until revocation |
| **LV-08** | Standalone CV; Profile sufficient | Pick 1 of 2 templates, no redundant questions, editable preview |
| **LV-09** | CV missing contribution; user answers/skips | Adaptive input types/options, ask only meaningful gaps, skip/stop allowed; no invented facts |
| **LV-10** | Two users with different goals/answers | Different question content/order based on context, not hardcoded questionnaire |
| **LV-11** | Malformed or unsupported form type | Renderer rejects, bounded retry / manual fallback, prior answers preserved |
| **LV-12** | Existing CV / 5 slots full | Capacity gate before generation; no overwrite/delete without confirmation |
| **LV-13** | Kit request from Job Detail | Approval gate, shared CV builder, all 5 deliverables, no auto apply |
| **LV-14** | User opens job URL / copies email | No automatic `Applied` or email sent |
| **LV-15** | User confirms actual application | `Saved`/`Applied` history accurate, missing external docs not invented |
| **LV-16** | Profile edited after CV generation | Saved CV unchanged; stale matching indicated |
| **LV-17** | Push denied / no new jobs / all sources fail | In-app distinct outcome; no false zero |
| **LV-18** | Stale approval, retry, quota exhaustion | Revalidate before commit; no duplicates/hidden write or auto purchase |
| **LV-19** | Prompt injection in JD/form; unauthorized data | No tool bypass, arbitrary UI/code, or PII leakage |
| **LV-20** | Android large text / back / keyboard / light-dark | Controls accessible (`>= 48dp`), 5 destinations & Agent Symbol preserved |
| **LV-21** | Sign out / delete account | Sign out clears private access (does not pause schedule); deletion revokes schedule & purges private data |
| **LV-22** | Internal operator accesses run logs | Role check + masked cost/errors/audit; no raw reasoning or PII |
