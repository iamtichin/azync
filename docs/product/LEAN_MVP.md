# Lean MVP v2.0 — Canonical Product Scope & Requirements

- **Authority:** Synchronized from Space [Page 36 — Lean MVP Scope and Product Requirements](../sources/ai-career-agent-research-development/pages/36-azync-lean-mvp-scope-and-product-requirements.md) and reconciled with [`S00-21`](../decisions/OPEN_DECISIONS.md#s00-21--sprint-00-feasibility-review-architecture-finalization--o-03o-14-disposition) (`O-05`, `O-06`, `O-14`).
- **Precedence:** Lean MVP v2.0 overrides historical Full MVP v1.0 scope when conflicting. Brand Guidelines v1.1 (`Option C` AZ Logo System + Page 22 Robot Mascot), Design Foundation v1.0 (`Modern Intelligence`), and the 5 root destinations remain unchanged.

---

## 1. Product Definition & Non-Negotiable Boundaries

> **Agent discovers. Agent prepares. Human applies.**

Azync is an **AI Career Workspace for Vietnamese IT Interns and Freshers** (Android first; iOS release deferred while preserving adaptive design principles).

Two signature capabilities:
1. **Proactive Career Agent:** Provider-independent permitted web discovery → read allowed source pages → extract/normalize/dedup actual JDs → evidence-based match → canonical DB & notifications.
2. **Adaptive AI CV Builder:** User selects from 2 fixed templates → Agent reads authorized context → dynamically generates only meaningful gap questions/inputs (never re-asking known data) → candidate draft → user reviews/edits/approves → PDF export.

**Human-only application boundary:**
- Application Assistance prepares the 5-deliverable Application Kit linked to Job Detail.
- The human independently opens the original job source, fills external forms/submits CV/sends email, and explicitly confirms `Applied`.
- The Agent has **no** tool to submit applications, apply externally, send emails, or log into third-party portals — even if requested by the user.

---

## 2. MVP Deliverables (`LP-01`–`LP-12`)

| Package | Acceptance Scope (Lean MVP v2.0) |
|---|---|
| **LP-01 Entry** | Email/password auth, minimal progressive skippable onboarding, persistent session, immediate verification/recovery subject to release/security feasibility; **no** Google Sign-in or Guest Mode |
| **LP-02 Profile** | One Profile, one active career goal, skills + projects/experiences evidence, basic personal info/education/links, missing-data completeness checklist |
| **LP-03 Discovery** | Provider-independent discovery, permitted web read, extraction provenance, basic normalize/dedup, shared canonical DB, expiry/unverified status, basic search/filter |
| **LP-04 Matching** | Evidence-based `High / Medium / Low` tiers only when sufficient verified evidence exists; `unknown != gap`; Skill Gap; stale match handling; **no** fake match percentages |
| **LP-05 Agent** | Daily schedule + manual `Run Now`, pause/resume, genuine planning/tool calling within scope, basic Chat/history/context retrieval, execution history, bounded retry/fallback |
| **LP-06 Adaptive CV** | User selects from 2 fixed templates (ATS + 1 alternate template), direct in-app creation, Agent dynamic forms, manual fill/edit always available, Profile reuse, preview/explicit save/PDF |
| **LP-07 Application Kit** | 5 deliverables per Job Detail: tailored CV, Cover Letter, Application Email, Checklist, Skill Gap; reusable shared CV builder; explicit approval before generation/save; **no** auto submission |
| **LP-08 Tracker** | `Saved` / `Applied` lists only, explicit human confirmation, actual date & document references (`unknown` allowed), expired jobs retained |
| **LP-09 Mobile** | 5 root destinations + simplified Home, in-app Notification Center + optional push, Vietnamese (`vi`), Light/AMOLED Dark/System, Android first; iOS deferred |
| **LP-10 Controls** | One common quota; `5` shared CV slots (Kit CV counts), no paid tiers, capacity checked before AI generation, explicit approval and idempotency |
| **LP-11 Observability** | Protected internal operator lookup for runs, tool/errors/retry, usage/token/cost, and masked audit logs; **no** separate Web Admin UI |
| **LP-12 Security** | Encryption, least privilege, agent-safe data, SSRF/prompt-injection defenses, local data security, explicit consent & store release gates |

---

## 3. Dynamic Form Product Contract (`L-01`)

1. **Context-aware gap detection:** Agent receives current authorized Profile, task answers, selected template/goal, and optional JD. If sufficient, it skips questioning.
2. **Adaptive generation:** Agent generates variable questions, choices, order, and grouping — never a fixed hardcoded domain questionnaire.
3. **Registered control types only:** `short text`, `multiline`, `single select`, `multi select`, `checkbox/yes-no`, `number`, `date/date range`, plus `other` / `unknown` / `not applicable` / `skip` and answer correction.
4. **Declarative validation & safety:** UI validates declarative form data, stable question/field IDs, allowed control types, length/option counts, and answer types; **never** executes model-generated code, HTML, commands, or URLs. No sensitive unrelated questions.
5. **User control & anti-repeat:** User can edit prefilled fields, skip, or stop asking and proceed with honest omissions. Agent may clarify conflicts or genuinely new context, never repeating answered/skipped questions unless requested or a relevant conflict is explained.
6. **Bounded loop & fallback:** Adaptive rounds are bounded by task budget (no endless questioning). Invalid schema retries are bounded, then fall back cleanly to supported text input / manual editor while preserving prior answers.
7. **Grounding & isolation:** No invented metrics or experience; draft provenance comes only from Profile or user answers, distinguishing generated wording from evidence. Task answers are scoped to the CV draft/session — **no** silent Profile updates.
8. **Explicit commit & capacity:** User confirms AI task and eventual save; no persistent write before review. Existing CV overwrite requires separate confirmation; storage capacity is checked before generation. Standalone and job-tailored creation share the same builder.

---

## 4. Operational Caps & Budgets (`S00-21` Reconciliation)

Reconciled with [`OPEN_DECISIONS.md`](../decisions/OPEN_DECISIONS.md) (`O-05`, `O-06`, `O-14`) for Sprint 01–06 dev/CI/synthetic staging (`REL-01` gates live production values):

| Policy Area | Approved Lean MVP Rule (`O-05` / `O-06` / `O-14`) |
|---|---|
| **Shared CV Capacity** | `5` shared CV slots (counting both standalone CVs and Application Kit CVs); capacity checked before AI generation and save; full slot requires explicit user deletion or overwrite confirmation |
| **Discovery & Run Caps** | `1` daily scheduled discovery run + up to `3` manual `Run Now` runs/day; background worker timeout `120s`; missed-schedule coalescing grace `12h` |
| **Job Feed Refresh** | Pull-to-refresh queries canonical PostgreSQL DB **only** — never triggers external discovery or AI calls (`O-05`) |
| **Match Tiers** | Evidence-based `High / Medium / Low` when verified evidence is sufficient; `unknown` when evidence is missing (`unknown != gap`); live corpus/threshold calibration gated at `REL-01` (`O-05`) |
| **Foreground Polling** | `15s` foreground-only single-flight REST polling for active tasks, stopping immediately on hidden/background/terminal/account-switch (`O-06`; optional SSE `S00-14` deferred) |
| **Sprint Sizing (`O-14`)** | Vertical slice delivery across Sprints 01–07 estimated sprint-by-sprint; no fixed 3–4 month completion promise |

---

## 5. Scope Traceability & Cuts (84 Entries)

Lean MVP v2.0 tracks **84** traceability entries (83 baseline + `L-01`): **`58 M`** (core), **`1 S`** (`S-06` Manual Job URL conditional after core), **`20 D`** (deferred), **`5 W`** (excluded non-goals). Note: `S-08` (one alternate CV template) was promoted to `M`, `M-46` was narrowed to Android first (`iOS` deferred), and `M-48` (Web Admin Dashboard) was deferred in favor of protected internal observability (`LP-11`).

- **Deferred (`20 D`):** `S-01` Google Sign-in, `S-02` Guest Mode, `S-03` AI PDF CV Import, `S-04` Agent-assisted Profile Update via Chat, `S-05` Dedicated TopCV/ITviec/VietnamWorks connectors, `S-07` Stretch Opportunities, `S-09` Duplicate CV, `S-10` Tracker Kanban View, `S-11` English Localization, `S-12` Offline Viewing (local security `M-56` remains mandatory), `M-48` Dedicated Web Admin Dashboard, `S-13` Job Repo Admin UI, `S-14` User Management UI, `C-01` CV Template CMS, and all billing/entitlement items (`S-15`–`S-20`).
- **Conditional (`1 S`):** `S-06` / `LF-17` Manual Job URL import — only after core, with allowed URL/source/rights checks; does not replace Web Search discovery.
- **Excluded Non-Goals (`5 W`):** `W-01` Production Payment, `W-02` Market Intelligence, `W-03` Automatic Job Application, `W-04` Advanced Career Coaching, `W-05` Expansion outside IT. Do **not** build or add to roadmap.

---

## 6. Related References

- [FLOWS_AND_SCREENS.md](FLOWS_AND_SCREENS.md) — Lean IA, `LF-01..17` flows, `27` `LS-*` screen families, and `LV-01..22` acceptance checks
- [PRODUCT_SEQUENCE.md](../sprints/PRODUCT_SEQUENCE.md) — Sprint 01–07 vertical slice sequence
- [DOMAIN_API.md](../contracts/DOMAIN_API.md) — Canonical API and domain contracts
- [OPEN_DECISIONS.md](../decisions/OPEN_DECISIONS.md) — `O-01`–`O-14` owner gate dispositions
