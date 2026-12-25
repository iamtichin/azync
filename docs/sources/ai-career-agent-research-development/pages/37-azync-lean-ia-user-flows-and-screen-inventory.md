**CURRENT — Lean IA, User Flows and Screen Inventory v2.0.** Source of truth [36 Lean MVP Scope and Product Requirements](36-azync-lean-mvp-scope-and-product-requirements.md). Earlier v1.0 Pages 18–21 and 25–35 retained for design reasoning/backlog; this catalog supersedes conflicting scope/counts. User explicitly requires Provider-independent discovery + web reading, create CV inside app using templates and adaptive question inputs, human applies. All UX consolidation choices made under delegated review. Design Foundation and Brand Guidelines unchanged; five destinations maintained.

# IA and journeys

Home (simplified overview), Jobs (DB-first, Job Detail with match), Agent (Chat root, management/history separate), Workspace (CV Library/Kits/Tracker, one destination), Profile (one goal/skills/evidence/account/settings). Agent Symbol remains approved reference; production vector pending. Guest disabled in Lean. Primary Active Fresher; First-time Intern and Passive Seeker supporting hypotheses. Manual DB discovery, proactive Agent, CV-first all remain. First Value relevant job; signature discovery and adaptive CV builder. Context preserved, no auto execute on navigation. Human applies externally; not required to create Kit first. Native back/keyboard, independent stacks, accessibility/VI, system light/dark; Android release first, iOS deferred but design principles retained.

# Lean flow families

Each flow has authorized account (unless entry), readiness/permissions/quota when needed, happy path and postconditions in outcome, exception handling in contract below. Grouped IDs are logical, not backend route count. 16 core/support families + 1 conditional manual URL.

| Flow | Purpose | Prior flow IDs / new requirement | Trigger → outcome / business rules |
|---|---|---|---|
| LF-01 | Entry/session | AUTH-01 AUTH-02 AUTH-03 AUTH-05 AUTH-08 | Email/password, verification/recovery gates, restore authorized session; no Guest/Google login; signout clears private access, not auto-pause schedule |
| LF-02 | Onboarding | ONB-01 ONB-02 ONB-03 ONB-04 ONB-05 ONB-06 CP-01 | Minimal setup goal/skills encouraged, skip optional, checkpoint, Home or valid intent; explain notifications and Agent setup/later; no auto AI |
| LF-03 | Profile editing | CP-02 CP-03 CP-04 CP-05 CP-06 CP-07 CP-08 CP-09 CP-12 CP-13 | Explicit save; one goal, linked skills/projects/experience, basic personal/education/links, completeness checklist; remove item with impact, CV unchanged |
| LF-04 | DB job discovery | JOB-01 JOB-02 JOB-03 JOB-04 JOB-10 JOB-11 | Read shared DB → basic filter → details/availability → save or open source; no external search on refresh; unknown source/fields explicit |
| LF-05 | Autonomous discovery | JOB-06 AG-03 AG-04 AG-14 | Authorized scheduled/manual → plan queries → Permitted search/ATS → read allowed source page → evidence extraction/normalize/dedup → DB → match → run result; no bypass/false success |
| LF-06 | Matching | JOB-07 JOB-08 | Compare relevant profile evidence/JD, High/Medium/Low when enough, unknown != gap, stale recheck; Skill Gap, no invented % |
| LF-07 | Schedule and permissions | AG-01 AG-02 AG-05 AG-06 | Daily + Run Now; suggested criteria, review and authorization, pause future runs, revoke before tool/commit; no automatic scope change |
| LF-08 | Agent conversation | AG-07 AG-08 AG-09 AG-11 AG-12 | Restore last or new; task context clear; limited chat history; context retrieval; real stages/result links; no rich arbitrary UI |
| LF-09 | Approvals/usage/history | AG-10 AG-13 AG-16 GL-06 | Exact action review, revalidate before commit; one common quota, protected run history and retry; no automatic purchase |
| LF-10 | Create CV | WORK-01 WORK-02 WORK-03 WORK-04 WORK-05 WORK-07 WORK-10 | Create in app or job context → choose fixed template → check slot/quota → reuse Profile → dynamic form if needed → content editor/preview → explicit save/export; manual edit/fill available; no overwrite without confirm |
| LF-11 | Dynamic forms | L-01 | Read context → identify meaningful gaps → generate supported declarative questions/controls/options → user answers/skips/edits → adapt until sufficient/stop → honest draft; invalid form fallback/manual, no repeated known data, no silent Profile update |
| LF-12 | Application assistance | JOB-12 AG-15 WORK-08 WORK-09 | Job Detail or High Match proposal → approval → shared CV builder with JD + cover letter/email/checklist/skill gap → user review/save/export/copy; no automatic apply |
| LF-13 | Human application and tracker | TRK-01 TRK-02 TRK-03 TRK-04 TRK-06 | Saved/Applied list; user opens original source, independently submits or sends email; explicit confirm Applied and record actual date/docs (unknown allowed); correction impact/retention TBD |
| LF-14 | Home and notifications | GL-01 GL-02 GL-03 GL-04 | Simple Home, actual run notifications incl zero/partial/fail, push optional; authorized deep link, no automatic writes, origin preserved |
| LF-15 | Settings/security | GL-05 GL-08 | VI, system/light/dark, notifications, account signout; privacy/consent/account deletion release gate; no paid plans, local cache protected |
| LF-16 | Internal observability | ADM-01 ADM-02 | Protected internal access, lookup execution/tool/error/retry/usage/token/cost/audit with masking; no dedicated Web Admin UI |
| LF-17 | Manual Job URL optional | JOB-05 | Only after core and allowed URL/source/rights check; duplicate-safe, preview, no bypass; not substitute Web Search |

# Core exception and approval rules

All writes online and confirmed, show pending/success/failure truthfully; timeout reconcile before retry; account isolation, no sensitive logs. Discovery: URL allowed public, source read actual content, source/JD provenance and last checked; search snippet alone not verified, blocked/error/expired recorded; no invented info; bounded retry, partial/fail/no new distinct, DB fallback labelled. Match unknown/no evidence distinct from actual mismatch; update stale analysis on affected context, no batch AI refresh. Pause only future schedule, Run Now remains; revocation checks scope before execution/commit. Push denied in-app continues. Form input: skip/unknown/other/stop, editable prefills, no forced optional answers, no duplicate question unless meaningful conflict; validate type/schema/answers and allowed fields; invalid → bounded retry then manual fallback. Draft scoped to CV, no automatic Profile update; don't use guessed experiences, metrics, project claims. Storage check before AI, 5 CV common proposed; Kit CV counts, explicit new/overwrite, no hidden commits. PDF generation/export error retry; existing CV preserved. Application Kit must retain CV, cover letter, email, checklist, gap; no submission or sending; source opening/export/copy cannot mark Applied. Tracker manual confirm, actual history, no auto stages. Privacy/deletion security and release gates retained; no offline viewing or paid tiers.

# Screen inventory

27 logical mobile families including verification/recovery gates; modes/overlays may be merged or split in wireframe. No standalone Admin screen in Lean (protected internal observability LF-16, not mobile UI). One Workspace destination even though three groups. IDs stable only for UX docs.

| Screen | Family | Type / scope | Lean flows | Content and actions |
|---|---|---|---|---|
| LS-E01 | Access & sign in | Entry/M | LF-01 | Email/password login, registration link; native session resolution; generic errors |
| LS-E02 | Registration & verification | Task/M+gate | LF-01 | Register, verify/recovery handoff; link expiry/retry; G policies |
| LS-E03 | Onboarding | Task/M | LF-02 | Single task family, goal/skills optional, notification explanation, Agent setup/later, checkpoint |
| LS-E04 | Account recovery | Task/G | LF-01 | Reset email/link, generic response/rate limit; release/security gate |
| LS-H01 | Home | Root/M | LF-14 | New opportunities, agent status, quick actions, notification entry; no duplicate feed |
| LS-J01 | Jobs Feed & Search | Root/M | LF-04 LF-17 | DB query, basic filters, save entry; optional URL overlay only after core |
| LS-J02 | Job Detail & Match | Detail/M | LF-04 LF-06 LF-12 | Identity, source status, evidence summary and expandable analysis/gap/JD, save, kit, source |
| LS-A01 | Agent Chat | Root/M | LF-08 LF-09 LF-11 | Restore context, text, recommended jobs; dynamic forms only in CV task, approval link, truthful progress |
| LS-A02 | Chat History | Collection/M | LF-08 | Create/reopen/delete basic; no advanced organization |
| LS-A03 | Agent Management | Hub/M | LF-07 LF-09 | Status, Run Now/Pause/Resume, daily schedule, usage/limits, history links |
| LS-A04 | Agent Setup & Criteria | Task/M | LF-07 | Role/location/level/work mode/skills, Daily time, scope/approval; no auto sync |
| LS-A05 | Execution History | Collection/M | LF-05 LF-09 | Runs, actual counts/status, retry context |
| LS-A06 | Execution Detail | Detail/M | LF-05 LF-09 | Actual stages, sources, timestamps/errors, relevant job links; no raw logs |
| LS-W01 | Workspace CV Library | Root group/M | LF-10 | List/count/limit, create, templates, links to Kits/Tracker; one Workspace destination |
| LS-W02 | CV Creation & Dynamic Interview | Task/M | LF-10 LF-11 LF-12 | Choose template, reuse context, dynamic controls, skip/manual/stop, candidate generation; not fixed questions |
| LS-W03 | CV Editor & Preview | Task/detail/M | LF-10 LF-12 | Shared content editor, PDF preview, saved vs draft, explicit save/overwrite/delete/export |
| LS-W04 | Application Kits | Collection/M | LF-12 | Job-linked kit list, empty/error |
| LS-W05 | Kit Preparation & Detail | Task/detail/M | LF-12 LF-13 | Selected JD, approval, shared CV creation/editor, cover letter/email/checklist/gap, copy/export/source; candidate vs saved |
| LS-W06 | Tracker | Collection/M | LF-13 | Saved and Applied list, canonical save state, explicit Applied action, no Kanban |
| LS-W07 | Application Record | Detail/M | LF-13 | Actual date/documents, status and history; correction/retention gate |
| LS-P01 | Profile Hub | Root/M | LF-03 LF-15 | Personal info, skills/evidence, education/links, one goal, missing-data checklist; settings/Agent shortcut |
| LS-P02 | Profile Basics & Goal | Task/M | LF-03 | Personal contact separate from login, single current goal, education/links, explicit save |
| LS-P03 | Skills & Evidence | Collection/task/M | LF-03 | Basic skill list, add/edit/link existing evidence, unknown allowed |
| LS-P04 | Projects | Collection/task/M | LF-03 | List + read/edit family, personal contribution, tech links, optional repo |
| LS-P05 | Experiences | Collection/task/M | LF-03 | List + read/edit family, no forced experience, role/achievements |
| LS-P06 | Account & App Settings | Hub/M | LF-01 LF-15 | Account, sign out, VI, appearance, push, privacy/security/deletion gated; no subscription |
| LS-N01 | Notification Center | Collection/M | LF-14 | Aggregate actual runs, read/unread, safe deep links, push denied still in-app |

# Shared surfaces and background

Filter/basic sort, template selection/preview, evidence picker, confirmation/approval, destructive/overwrite guard, quota gate, Applied confirmation, Agent schedule actions, notification permission explanation, release deletion/consent, manual URL S. Native launch/keyboard/file share/PDF export/permission/email-link surfaces; external source browser human only. No Guest gate, payment checkout, paid history, dedicated Admin dashboard or separate PDF import UI. Real background: session resolve, Discovery/read/extract/normalize/dedup/expire, matching invalidation, Agent scheduling/context/tools, approval/quota, CV generation/PDF, notification, audit. States inherited from v1.0: loading, refresh, empty, no results, offline error (no offline viewing), error, restricted, quota, unavailable, success, stale/partial, unsaved/conflict. For dynamic forms add unanswered/skipped/answered, invalid schema/fallback, review/stop and resume safe within session. No generated executable UI; approved components and token system only. Layout, exact sheet/full screen, responsive sizes, routes, architecture TBD.

# Prior flow crosswalk

All 88 old records reviewed; retained/folded into Lean family or explicitly deferred. For partly retained flows, Lean flow description controls; previous v1.0 scope not silently active. LF-11 is new.

| Prior flow ID | Lean disposition |
|---|---|
| AUTH-01 | LF-01 |
| AUTH-02 | LF-01 |
| AUTH-03 | LF-01 |
| AUTH-04 S | Deferred: Google Sign-in |
| AUTH-05 TBD | LF-01 |
| AUTH-06 S | Deferred: Guest |
| AUTH-07 S | Deferred: Guest conversion |
| AUTH-08 | LF-01 |
| ONB-01 | LF-02 |
| ONB-02 | LF-02 |
| ONB-03 | LF-02 |
| ONB-04 | LF-02 |
| ONB-05 | LF-02 |
| ONB-06 | LF-02 |
| CP-01 | LF-02 |
| CP-02 M | LF-03 |
| CP-03 M | LF-03 |
| CP-04 M | LF-03 |
| CP-05 M | LF-03 |
| CP-06 M | LF-03 |
| CP-07 M | LF-03 |
| CP-08 M | LF-03 |
| CP-09 M | LF-03 |
| CP-10 S | Deferred: CV PDF import |
| CP-11 S | Deferred: Agent-assisted Profile update |
| CP-12 | LF-03 |
| CP-13 | LF-03 |
| JOB-01 M | LF-04 |
| JOB-02 M | LF-04 |
| JOB-03 M | LF-04 |
| JOB-04 M | LF-04 |
| JOB-05 S | LF-17 |
| JOB-06 M | LF-05 |
| JOB-07 M | LF-06 |
| JOB-08 M | LF-06 |
| JOB-09 S | Deferred: Stretch |
| JOB-10 M | LF-04 |
| JOB-11 M | LF-04 |
| JOB-12 M | LF-12 |
| AG-01 M | LF-07 |
| AG-02 M | LF-07 |
| AG-03 M | LF-05 |
| AG-04 M | LF-05 |
| AG-05 M | LF-07 |
| AG-06 M | LF-07 |
| AG-07 M | LF-08 |
| AG-08 M | LF-08 |
| AG-09 M | LF-08 |
| AG-10 M | LF-09 |
| AG-11 M | LF-08 |
| AG-12 M | LF-08 |
| AG-13 M | LF-09 |
| AG-14 M | LF-05 |
| AG-15 M | LF-12 |
| AG-16 M | LF-09 |
| WORK-01 M | LF-10 |
| WORK-02 M | LF-10 |
| WORK-03 M | LF-10 |
| WORK-04 M | LF-10 |
| WORK-05 M | LF-10 |
| WORK-06 S | Deferred: CV duplicate |
| WORK-07 M | LF-10 |
| WORK-08 M | LF-12 |
| WORK-09 M | LF-12 |
| WORK-10 M/S | LF-10 |
| TRK-01 M | LF-13 |
| TRK-02 M | LF-13 |
| TRK-03 M | LF-13 |
| TRK-04 M | LF-13 |
| TRK-05 S | Deferred: Kanban |
| TRK-06 | LF-13 |
| GL-01 M | LF-14 |
| GL-02 M | LF-14 |
| GL-03 M | LF-14 |
| GL-04 M | LF-14 |
| GL-05 M/S | LF-15 |
| GL-06 M | LF-09 |
| GL-07 S | Deferred: Offline viewing |
| GL-08 TBD | LF-15 |
| PAY-01 S | Deferred: Paid plans/checkout |
| PAY-02 S | Deferred: Payment reconciliation |
| PAY-03 S | Deferred: Plan expiry |
| PAY-04 S | Deferred: Transaction history |
| ADM-01 M | LF-16 |
| ADM-02 M | LF-16 |
| ADM-03 S | Deferred: Repository/user Admin UI |
| ADM-04 S | Deferred: Payment Admin |
| ADM-05 C | Deferred: Template Admin |

# Wireframe and feasibility sequence

**Historical discovery decision (27/11/2026; reader baseline superseded by Step 05 on 28/11/2026):** Provider-independent autonomous job discovery + permitted web reading; Google optional, not required. PoC first: Tavily Search + Crawl4AI (Playwright only for permitted dynamic pages), API/JSON-LD first; compare Exa/Firecrawl if needed; official ATS APIs/career pages as direct discovery. Production provider not selected; source rights, Vietnam coverage, cost and actual accuracy pending. No unauthorized scraping, CAPTCHA bypass, auto apply or sending. Human applies. See [08 Technical Research](08-technical-research.md).
Current implementation candidate: TypeScript-first Tavily Search + permitted ATS APIs + guarded HTTP/Cheerio/JSON-LD + isolated Playwright only for permitted dynamic pages. Crawl4AI comparator only. Product scope unchanged. See [40 Consolidated Engineering Baseline](40-azync-consolidated-engineering-baseline.md).

Before wireframe, validate Permitted discovery + read/rights, structured extraction/dedup, scheduling and bounded dynamic form renderer/answer loop, CV PDF (VI fonts), cost. No provider/framework selected. Then wireframe Entry/Home/Jobs; Profile/evidence; Agent/Discovery; Adaptive CV/Kit/Tracker; shared settings/notifications/overlays. No high fidelity until production brand assets; no public release without privacy/account gates. Admin UI and deferred modules excluded.

# Acceptance checks

| ID | Scenario | Expected |
|---|---|---|
| LV-01 | New user skips nonessential onboarding | Home/Jobs accessible; no auto-run/AI |
| LV-02 | Open Jobs or pull refresh | DB only, no new external search |
| LV-03 | Scheduled authorized daily run | Agent genuinely discovers via permitted search/ATS, reads permitted job pages and stores extracted provenance; actual notification |
| LV-04 | Search result inaccessible or source blocks access | No invented JD or bypass; explicit unavailable/partial/failure |
| LV-05 | Duplicate or expired postings | Confident dedup, status clear, preserve history |
| LV-06 | Missing skill evidence | Unverified, no fake match percentage or assumed gap |
| LV-07 | Pause, manual Run Now, then revoke | No future scheduled trigger, authorized manual possible until revocation |
| LV-08 | CV standalone; Profile sufficient | Pick template, no redundant questions, editable preview |
| LV-09 | CV missing contribution, user answers/skip | Adaptive input types/options, ask only meaningful gaps, skip allowed, stop; no invented facts |
| LV-10 | Two users different goals/answers | Different question content/order based on context, not hardcoded questionnaire |
| LV-11 | Malformed or unsupported form type | Renderer rejects, bounded retry/manual fallback, prior answers safe |
| LV-12 | Existing CV/5 slots full | Capacity gate before generation; no overwrite/delete without confirmation |
| LV-13 | Kit request from Job Detail | Approval, shared CV builder, all 5 deliverables, no auto apply |
| LV-14 | User opens job URL/copies email | No automatic Applied or email sent |
| LV-15 | User confirms actual application | Saved/Applied history accurate, missing external docs not invented |
| LV-16 | Profile edit after CV generation | Saved CV unchanged, stale matching indicated |
| LV-17 | Push denied / no new jobs / all sources fail | In-app distinct outcome, no false zero |
| LV-18 | Stale approval, retry, quota exhaustion | Revalidate, no duplicates/hidden write or auto purchase |
| LV-19 | Prompt injection in JD/form response; unauthorized data | No tool bypass, arbitrary UI/code or PII leakage |
| LV-20 | Android large text/back/keyboard/light dark | Controls accessible, five destinations and Agent Symbol preserved |
| LV-21 | Signout/delete account | Private access removed; signout alone doesn't pause, deletion revokes scheduled access |
| LV-22 | Internal operator accesses run logs | Role check, masked cost/errors/audit, not raw reasoning/PII |

Checks are specifications, not executed tests. 88 prior flow IDs mapped, 17 current flow families, 27 screen families. Exact provider, limits, storage, runtime/platform acceptance and render remain TBD.
