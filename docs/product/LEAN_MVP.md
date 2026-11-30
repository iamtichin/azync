# Lean MVP v2.0 — implementation brief
Vietnamese IT interns/freshers. Android first. Two signature capabilities: genuinely agentic daily job discovery and adaptive evidence-based CV builder. Human applies independently. Portfolio, solo developer + coding agents, 3–4 months target not promised.

| LP | Required scope |
|---|---|
| LP-01 | Email/password, persistent session, verification/recovery release gates, minimal skip/checkpoint onboarding; no Google/Guest |
| LP-02 | One profile + active goal, skills linked to real evidence/projects/experience, education, personal/contact and links, completeness |
| LP-03 | Permitted provider-independent search, canonical shared DB, provenance, dedup, stale/expired/unverified, basic search/filter |
| LP-04 | Evidence-based High/Medium/Low only when enough; unknown != mismatch; skill gap and stale refresh |
| LP-05 | Daily schedule + Run Now, pause/resume, genuine plan/tool use, bounded retry/fallback, basic chat/history/execution |
| LP-06 | Direct and adaptive CV, 2 fixed templates, manual fill/edit, profile reuse, preview/explicit save/PDF |
| LP-07 | JD-linked CV, cover letter, application email, checklist, skill gap; approval before generation/save, no external apply/send |
| LP-08 | Saved/Applied lists, explicit human confirmation and actual documents/date, unknown allowed, expired retained |
| LP-09 | Home, Jobs, Agent, Workspace, Profile; VI light/dark; in-app + push, Android |
| LP-10 | Common quota, proposed 5 shared CV slots including Kit, check before AI and commit, approval/idempotency |
| LP-11 | Protected internal lookup of run/tool/error/retry/token/cost and masked audit; no admin app |
| LP-12 | Privacy, encryption, least privilege, safe context, SSRF/injection defenses, local security, consent/release gates |

Deferred: payment/tiers, web admin, Google/Guest, multi-goal, CV import/duplicate, agent Profile editing, hourly/weekly scheduling, offline viewing, iOS release, English release, Kanban, market intelligence, Stretch matching, non-IT expansion, automatic apply/send. LF-17 manual URL conditional only after core, allowed sources. Do not build deferred functionality.

Job fields candidate: title/company/location/work mode/level/type, permitted description/skills, URL/source, salary/benefits/date/deadline if disclosed, experience/education, source status. Never invent missing fields. CV content independent from Profile; explicit overwrite, preserve draft on failure. Job refresh reads DB only, never triggers external discovery. Actual zero/partial/failed run is visible and produces appropriate canonical result.
