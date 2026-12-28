**Wireframe v1.0 — delegated design baseline.** Mid-fidelity, Vietnamese, Android-first; iOS adaptive design retained. Source: [37 Lean IA and Screen Inventory](37-azync-lean-ia-user-flows-and-screen-inventory.md), [36 Lean MVP](36-azync-lean-mvp-scope-and-product-requirements.md), [14 Tokens](14-azync-design-tokens.md), [15 Components](15-azync-adaptive-component-specification.md). 27 screen families; no new product features. Review below is design walkthrough, not user/device testing.

# Step 01 Foundation

393 logical reference, 320/360/430 checks; 4-column flexible grid with 12 gutter, margins 16/20/24 by token breakpoints. Single-column reading by default. Context-aware density, sticky CTA only when it does not obscure content. Mid-fidelity grayscale, realistic Vietnamese content, no final brand assets. Review: 320 width and large text require wrapping/stacking, no fixed content heights. Four patterns Root/Detail/Focused Task/Conversation.

# Step 02 App Shell

Five destinations Home/Jobs/Agent/Workspace/Profile. Floating Agent 64, glyph 28, overlap 24 proposed; opens chat not run. Separate tab stacks, selected text/icon/indicator; hide nav for focused tasks and keyboard, preserve origin/back/drafts. Job Detail may retain nav if CTA fits; otherwise focus layout. Native safe areas and back; Android 48dp/iOS 44pt. Review: no sixth tab, no overlap between composer/CTA/nav; large text fallback retains all five accessible destinations. Agent icon placeholder until approved production asset.

# Step 03 Authentication and Onboarding

LS-E01: title → email/password labeled fields → sign in → recovery/register. LS-E02: register → verification instruction/resend/change email → verified continuation. LS-E04: reset request generic response → valid link/reset → sign in; expired link retry. LS-E03: welcome/value → optional goal/skills → Agent setup or later → Home. Notification permission explained separately. Restore session/deep link after gates. Review: no Guest/Google login; skip optional fields, no AI or schedule enabled automatically; keyboard/error focus, generic auth errors, preserve nonsecret inputs; do not retain password in drafts.

**Onboarding đã được người dùng chấp thuận (27/11/2026):** E03 gồm sáu artboard: Welcome → Career Goal → Career Context → Meet your Agent → Notifications → Ready to go. Goal, Context, Agent setup và Notifications có thể bỏ qua. Agent setup quay lại Notifications sau khi hoàn tất hoặc bỏ qua; chỉ bật lịch khi đồng ý rõ ràng. Từ chối push vẫn nhận thông báo in-app. Giữ nguyên 27 screen families; Master Wireframe v2.1 có 35 artboard (27 chính + 8 biến thể). Không giới hạn mỗi family ở một artboard.

# Step 04 Home

LS-H01: greeting → Agent status and latest actual outcome → new opportunities summary (limited preview) → quick create CV / Jobs → profile completion if relevant. Notification bell opens LS-N01. Agent inactive shows setup; active shows next schedule and last run; partial/failure distinct from zero new jobs. Review: no duplicate Jobs feed, no fabricated counts, no automatic search on refresh. Notification deep links check auth and target, fallback to history/Jobs.

# Step 05 Jobs

LS-J01: title → search shared DB → filter chips and sheet (role/location/level/work mode) → result count → job cards title/company/location/status/match/save. Empty search clear filters; loading preserves existing results; no external search on refresh. LS-J02: identity → source availability/date → match High/Medium/Low or insufficient evidence → requirements → skill gap/evidence → full JD if allowed → source provenance. Save, prepare kit, open original source. Review: unknown != gap, no percentages, expired/unverified visible, external opening never marks Applied. Manual URL optional LF-17 excluded from core prototype.

# Step 06 Agent

LS-A01: history/new chat/management → contextual task label → content-first Agent response, user bubble → result cards/approval → composer. LS-A02: history list/reopen/delete confirmation. LS-A03: permission/status, next daily run, Run Now, Pause/Resume, usage, history. LS-A04: criteria role/location/level/work mode/skills, daily time, scope review, explicit authorization. LS-A05: run list status/date/count; LS-A06: real stages/source/result/error, retry if authorized. Review: pause future schedule not manual; revoke blocks new access/commit; no fake progress/ETA, no raw logs or auto apply. Chat and execution history separate. Approval revalidates scope and quota.

# Step 07 Adaptive CV

LS-W01: Workspace groups CV Library/Kits/Tracker, common quota, create, saved CV cards. LS-W02: choose one of two fixed templates → capacity check → manual or AI reuse Profile → review context/approve AI → adaptive questions only for missing relevant data → answer/skip/correct/stop/manual → candidate. Example A sufficient profile skips questions; example B asks project contribution then optionally tools based on answer; no fixed questionnaire. LS-W03: editable content sections, preview, save/export, overwrite/delete confirmation. Review: no forced experience, no invented metrics, no silent Profile update, preserve answers on invalid schema/manual fallback, saved CV unchanged on Profile edits. 5 slots illustrative pending exact quota; no payment.

# Step 08 Kit and Tracker

LS-W04: job-linked kits list and empty. LS-W05: selected JD/context → exact approval and capacity → shared CV flow → review five deliverables CV/cover letter/application email/checklist/skill gap → save/copy/export/open source. LS-W06: Saved/Applied groups with canonical saved state; explicit mark Applied only after user confirms actual submission. LS-W07: actual date/doc references, status/history; unknown allowed. Review: opening source/copying never changes status; can apply without kit; no send/submit/login external, no invented attachment. Correction/retention policy TBD; no Kanban.

# Step 09 Profile and Settings

LS-P01: goal and completeness checklist → basics/skills/projects/experience → Agent shortcut/settings. LS-P02: contact separate from login, one goal, education/links, save. LS-P03: skills list/add/edit/evidence links. LS-P04: project list/detail/edit contribution/tech/links. LS-P05: experience list/detail/edit optional, empty allowed. LS-P06: account, system/light/dark, VI, push, privacy/consent/deletion, signout. Review: explicit save and unsaved guard, impact warning on evidence deletion, no silent Agent criteria sync, no saved CV mutation; signout alone not pause, deletion revokes access. No paid plans.

# Step 10 Shared states and surfaces

LS-N01: run notifications including zero/partial/failure, read/unread, safe deep links; push denied still in-app. Shared states: loading/skeleton, refresh, empty/no results, offline/error/retry, restricted, quota, stale/unavailable, success, unsaved. Sheets: filters, template selection, evidence picker; dialogs: approval, overwrite/delete, applied confirmation, permission explanation. Native keyboard/share/PDF/back. Review: no blank dead ends; retry preserves data and avoids duplicate writes; errors announced, focus restored; no offline product promise. Internal LF-16 protected logs only, no Admin UI.

# Step 11 Master Review

Design walkthrough coverage: 27/27 screen families (4 entry, 1 Home, 2 Jobs, 6 Agent, 7 Workspace, 6 Profile, 1 notifications). 16 core/support flow families including internal observability plus conditional LF-17. LV-01–22 traced by steps; no acceptance test executed. Key corrections: no auto enable in onboarding; separate source status and match; no fixed dynamic questionnaire; separate chat/schedule; capacity before AI; no automatic Applied; no saved CV mutation; navigation fallback. Product boundary Agent discovers, Agent prepares, Human applies. No new scope. Remaining: actual browser/device/large-text/screen reader/user testing, production assets, quota/correction/retention decisions, feasibility gates before implementation. Wireframe specification baseline complete; visual prototype is representative, not full functional app or high fidelity.

[Azync Interactive Wireframe v1 (local HTML)](../assets/wireframe-v1.html)
