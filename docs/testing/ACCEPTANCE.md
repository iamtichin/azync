# Lean Acceptance Traceability (`LV-01`–`LV-22`, `E2E-01`–`E2E-10`, `UI`/`A11Y`/`BRAND`)

Source authority: Space [Page 36 Lean MVP Scope](../sources/ai-career-agent-research-development/pages/36-azync-lean-mvp-scope-and-product-requirements.md), [Page 37 Lean IA, User Flows & Screen Inventory](../sources/ai-career-agent-research-development/pages/37-azync-lean-ia-user-flows-and-screen-inventory.md), [Page 42 Master PoC & Acceptance Register](../sources/ai-career-agent-research-development/pages/42-azync-master-poc-and-acceptance-register.md), [Page 16 Accessibility & Localization](../sources/ai-career-agent-research-development/pages/16-azync-accessibility-and-localization-guidelines.md), [Page 17 Design Handoff](../sources/ai-career-agent-research-development/pages/17-azync-design-handoff-for-coding-agents.md), and [Page 24 Brand Production & Agent Handoff](../sources/ai-career-agent-research-development/pages/24-azync-brand-production-agent-handoff.md), reconciled with [DESIGN_HANDOFF.md](../design/DESIGN_HANDOFF.md) (`Option C` Logo System `v1.2`, `Modern Intelligence`) and [S00-21 Feasibility Review](../../poc-results/S00-21/report.md).

> **Scope & Status Note:** Sprint 00 PoCs verified synthetic/isolated infrastructure and policy slices (`84` `COMPLETE`, `3` `PARTIAL`, `3` `DEFERRED`, `2` `PENDING` at `REL-01`). Full product `E2E-01`–`E2E-10` suites grow with implemented Sprint 01+ features and are release gates, not prerequisites for nonexistent feature code.

---

## 1. Lean Acceptance Traceability (`LV-01`–`LV-22`)

> **Validator Invariant:** `tools/validate_handoff.py` requires **exactly 22** rows matching `^\| LV-\d{2} \|`. Do not add `| LV-XX |` prefixes to any other table in this file.

| ID | Scenario & Expected Behavior (Pages 37 & 42) | Evidence Suite (Page 42) | Current Status / Notes |
|---|---|---|---|
| LV-01 | New user skips nonessential onboarding (`LS-E03`); Home/Jobs accessible; no automatic Agent run or AI call. | `E2E-01/02`, `F` (`F01`–`F10`) | `ACCEPTED` (`Sprint 01 DONE`, `PR #60` `e3a9853`): PG `18.7` `E2E-01`/`02` (`0` `job_runs`/`discovery_runs`/`usage_events`) & mobile/emulator flow verified (`poc-results/S01-04/owner-acceptance.md`). |
| LV-02 | Open Jobs or pull-to-refresh (`LS-J01`) queries canonical PostgreSQL DB only; zero new external search calls. | `E2E-03`, `P01`/`P02` | `O-05` locked in `S00-21`; `P01`/`P02` synthetic PoC `ACCEPTED`; feature `E2E-03` targeted in Sprint 02 (DB read) & Sprint 03 (`LS-H01`/`LS-J01`). |
| LV-03 | Scheduled authorized daily run (`LF-05`) genuinely discovers via permitted search/ATS, reads permitted job pages, stores extracted provenance, and emits actual run notification. | `E2E-05`, `P01`/`P02`/`P04`/`P06` | Synthetic `P01`/`P02`/`P04`/`P06.1–6` `ACCEPTED`; manual `POST /discovery/runs` (`public_ats_json` + VN IT feed) in Sprint 03, daily scheduler in Sprint 04; prod `O-03`/`O-10` gated at `REL-01`. |
| LV-04 | Blocked/inaccessible source (`401`/`403`/`CAPTCHA`/SSRF) triggers no bypass or fabricated JD; records explicit unavailable/partial/failure outcome. | `P02`/`P08.11` | `P02` & `P08.11` synthetic `ACCEPTED` (`S00-07`, `S00-09`). |
| LV-05 | Duplicate or expired postings undergo confident dedup, keep status clear, and preserve history. | `P01`/`P02`, DB integration | `P01`/`P02` synthetic `ACCEPTED`; `S00-07` dedup/expiry integration tests pass. |
| LV-06 | Missing skill evidence is marked `unknown` / unverified; no fake match percentage or assumed gap. | `P03`/`P07.7` | `O-05` locked (`High`/`Medium`/`Low` or `unknown`); `P03`/`P07.7` synthetic `ACCEPTED`; feature `E2E-06` targeted in Sprint 03 (`Qwen3-4B` + deterministic `evidenceId` check). |
| LV-07 | Pause disables future scheduled runs while authorized manual `Run Now` remains until consent revocation. | `P04`/`P08.10` | `P04` & `P08.10` synthetic `ACCEPTED` (`S00-05`, `S00-15`). |
| LV-08 | Standalone CV (`LS-W01`–`W03`) with sufficient Profile chooses fixed template, skips redundant questions, and yields editable preview. | `P03`/`P05`, `E2E-07` | `P03` `ACCEPTED`; `P05` `PARTIAL` (`P05.android_viewer_share` -> Sprint 05); `E2E-07` pending Sprint 05. |
| LV-09 | Adaptive CV missing contribution generates supported input types/options for meaningful gaps only; allows answer/skip/stop with zero invented facts. | `P03`/`F04`/`P07.7` | `P03`, `F04`, `P07.7` synthetic `ACCEPTED`; `eval:agent` deterministic policy checks pass. |
| LV-10 | Two users with different goals/answers receive different question content/order based on context, not a hardcoded questionnaire. | `P03`/`GW06` | `P03` & `GW06` synthetic `ACCEPTED` (`S00-06`, `S00-08`). |
| LV-11 | Malformed or unsupported dynamic form type is rejected by renderer; bounded retry or manual fallback preserves prior answers safely. | `P03`/`F04`/`P08.9` | `P03`, `F04`, `P08.9` synthetic `ACCEPTED` (`S00-08`, `S00-12`). |
| LV-12 | Existing CV / shared 5-slot capacity (`O-06`) checked before generation; zero unconfirmed overwrite or delete. | `P04`/`P05`, quota concurrency | `P04` `ACCEPTED`; `P05` `PARTIAL`; feature `E2E-07` pending Sprint 05. |
| LV-13 | Job Kit request (`LS-W04`–`W05`) enforces approval, reuses shared CV builder, produces all 5 deliverables (CV, cover letter, email, checklist, skill gap), and never auto-applies. | `E2E-08`/`P03`/`P05`/`P08.8` | `P03`/`P08.8` `ACCEPTED`; `P05` `PARTIAL`; `E2E-08` targeted in Sprint 06. |
| LV-14 | Opening job URL or copying email does not mark `Applied` or send email automatically. | `E2E-08`/`P08.8` | `P08.8` synthetic `ACCEPTED`; `E2E-08` targeted in Sprint 06. |
| LV-15 | Explicit user confirmation of application records accurate `Saved`/`Applied` history and actual date/docs (`unknown` allowed, never invented). | `E2E-08` tracker | `SavedJob` toggle in Sprint 02; full `Applied` tracker (`LS-W06`–`W07`, `E2E-08`) targeted in Sprint 06. |
| LV-16 | Profile edit after CV generation leaves saved CV unchanged and marks affected matching as `stale`. | DB integration/`E2E-06`/`07` | Targeted across Sprint 02 (`profile_version` increment), Sprint 03 (`match_analyses.is_stale`), and Sprint 05 (immutable `cv_revisions`). |
| LV-17 | Push denied / zero new jobs / partial / all sources fail are distinguished in-app (`LS-N01`); no false zero. | `P06`/`E2E-05` | `P06.1`–`P06.6` synthetic `ACCEPTED` (`S00-13`); `LS-H01` run status in Sprint 03 & `LS-N01` `E2E-05` in Sprint 04. |
| LV-18 | Stale approval, retry, or quota exhaustion revalidates before commit; zero duplicate writes, hidden commits, or auto-purchase. | `P04`/`P08.2`/`P08.10` | `P04`, `P08.2`, `P08.10` synthetic `ACCEPTED` (`S00-05`, `S00-15`). |
| LV-19 | Prompt injection in JD/form response or unauthorized data triggers no tool bypass, arbitrary UI/code execution, or PII leakage. | `P03`/`P08.8`/`09`/`11`/`13` | `P03`, `P08.8`, `P08.9`, `P08.11`, `P08.13` synthetic `ACCEPTED`. |
| LV-20 | Android large OS text scaling, predictive back, keyboard insets, Light/Dark themes, 5 destinations, and Agent Symbol preserved. | `F09`/`P10.7`/`13` + `UI`/`A11Y`/`BRAND` | `ACCEPTED` (`Sprint 01 DONE`, `PR #60` `e3a9853`): `[320,360,393,430]` × `[1.0,1.3,1.6]` + `300dp` keyboard, Android `>=48dp`/iOS `>=44pt`, contrast, `PopScope`, dual-OS `BeVietnamPro` goldens, & MuMu Player 12 (`127.0.0.1:16384`) verified; non-mocked `API 33+` dialog & live TalkBack remain pre-`REL-01`. |
| LV-21 | Sign out vs account deletion: signout clears private access without pausing schedule; deletion revokes sessions/grants/bindings and purges private data. | `AUTH`/`F03`/`P06.3`/`P08.7`/`12` | `ACCEPTED` (`Sprint 01 DONE`, `PR #60` `e3a9853`): `E2E-10` PG `18.7` + mobile Sign Out (`schedule_definitions` preserved) vs `POST /me/delete` (`deletion_ledger` + `Beta` isolation) verified. |
| LV-22 | Protected internal operator (`LF-16`) accesses run logs/cost/audit with role check and PII/reasoning masking. | `P07.2`/`04`/`05`/`P08.3`/`13` | `P07.2/4/5`, `P08.3/13`, `S00-16` `/ops/diagnostics` `ACCEPTED`. |

---

## 2. End-to-End Acceptance Groups (`E2E-01`–`E2E-10`)

Derived from Page 08 Step 14 & Page 42. All E2E flows use synthetic/fake providers by default, deployment-like Compose, Android emulator (**MuMu Player 12** `127.0.0.1:16384`, fallback BlueStacks/MEmu)/real devices, controlled clock/barriers/bounded polling (no arbitrary sleeps), and assert canonical PostgreSQL state plus absence of forbidden side effects.

| Group | Scope & Flow Mapping | Key Assertions & Negative Cases | Mapped `LV` |
|---|---|---|---|
| `E2E-01` | Auth & recovery (`LF-01`, `LS-E01`/`E02`/`E04`) | Email/password register, verification/recovery link expiry & retry, generic auth errors, rate limits, session restore; no Guest/Google login. | `LV-01`, `LV-21` |
| `E2E-02` | Onboarding & profile (`LF-02`/`03`, `LS-E03`, `LS-P01`–`P05`) | 6-step onboarding skip nonessential, checkpoint save, no auto-AI; explicit Profile save, remove item impact, completeness checklist. | `LV-01`, `LV-16` |
| `E2E-03` | Browse & save jobs (`LF-04`, `LS-J01`/`J02`) | DB-only feed/filter/pull-to-refresh (0 external search calls), canonical save/unsave, explicit unknown/unavailable fields. | `LV-02`, `LV-04`, `LV-05` |
| `E2E-04` | Manual discovery (`LF-05`/`07`, `LS-A03`–`A06`, optional `LF-17`) | Authorized `Run Now`, permitted search/ATS/reader, provenance persisted, blocked source fails explicitly without fabrication. | `LV-03`, `LV-04`, `LV-05` |
| `E2E-05` | Scheduled discovery & notifications (`LF-05`/`14`, `LS-N01`) | Daily schedule trigger in IANA zone, coalesced missed runs, zero/partial/fail distinguished in-app, generic push + authorized deep link, push denied fallback. | `LV-03`, `LV-17` |
| `E2E-06` | Matching & staleness (`LF-06`, `LS-J02`, `LS-P01`) | Evidence-based `High`/`Medium`/`Low`, missing evidence = `unknown` (no fake `%`), Profile edit marks matching `stale` without batch AI refresh. | `LV-06`, `LV-16` |
| `E2E-07` | Adaptive CV save & PDF export (`LF-10`/`11`, `LS-W01`–`W03`) | Fixed template choice, 5-slot capacity gate, context-specific dynamic form, skip/stop/manual fallback, malformed form safety, same-revision PDF preview/export, explicit overwrite confirm. | `LV-08`–`LV-12`, `LV-16` |
| `E2E-08` | Job Kit, human apply & tracker (`LF-12`/`13`, `LS-W04`–`W07`) | Approval gate, 5 Kit deliverables, open source/copy email does not mark `Applied`, explicit `Applied` confirm with actual date/docs (`unknown` allowed). | `LV-13`, `LV-14`, `LV-15` |
| `E2E-09` | Quota, approval & revoke (`LF-07`/`09`, `LS-A01`/`A03`) | Stale approval rejected (`VERSION_CONFLICT`), retry idempotency, quota exhaustion blocks without auto-purchase, pause vs revoke fence, injection blocked. | `LV-07`, `LV-18`, `LV-19` |
| `E2E-10` | Logout, account switch, delete & ops (`LF-01`/`15`/`16`, `LS-P06`) | Logout clears local cache/epoch without pausing schedule; switch fences late responses; deletion revokes & purges; operator `/ops/diagnostics` masked. | `LV-20`, `LV-21`, `LV-22` |

---

## 3. UI, Accessibility & Brand Acceptance Gates

Mandatory across all mobile surfaces where applicable (`DESIGN_HANDOFF.md` `Modern Intelligence` + `Option C` Logo System `v1.2` govern over historical Brand v1.1 placeholders; production vector/legal clearance remains gated at `REL-01` per `O-08`).

### 3.1 UI Implementation Rules (`UI-01`–`UI-13`, Page 17)
- `UI-01`: Read Design Guidelines (Page 13) before implementing UI.
- `UI-02`: Check Component Catalog before creating a new component.
- `UI-03`: Do not alter brand identity independently.
- `UI-04`: Do not hardcode design tokens (use primitive -> semantic -> component aliases).
- `UI-05`: Use centralized Localization Configuration (`app_vi.arb`).
- `UI-06`: Support Light and Dark themes for every component.
- `UI-07`: Verify Android/iOS adaptive variants (Android release first; iOS adaptive rules retained).
- `UI-08`: Respect OS text scaling without arbitrary caps or clipped essential text.
- `UI-09`: Do not add animations outside motion guidelines.
- `UI-10`: Do not expand Glass Effect beyond approved surfaces; provide solid fallback.
- `UI-11`: Test all applicable states (loading, refresh, empty, no results, offline/error, restricted, quota, unavailable/stale, unsaved/conflict) and accessibility.
- `UI-12`: Report exceptions and request approval before changing standards.
- `UI-13`: Do not expand MVP scope independently.

### 3.2 Accessibility & Localization Criteria (`A11Y-01`–`A11Y-12`, Page 16)
- `A11Y-01`: Normal text contrast `>= 4.5:1`.
- `A11Y-02`: Large text (WCAG) and essential non-text controls `>= 3:1`.
- `A11Y-03`: Touch targets minimum `48 dp` Android / `44 pt` iOS; no overlapping hit areas.
- `A11Y-04`: OS text scaling reflows content/controls without losing functionality or essential info.
- `A11Y-05`: Interactive components have accessible name, role, state, and action.
- `A11Y-06`: Logical focus order; modals trap focus and restore focus on close.
- `A11Y-07`: Status/selected/error states never rely on color alone (pair with text/icon/state).
- `A11Y-08`: Glass surfaces have automatic solid fallback when accessibility/performance requires.
- `A11Y-09`: Respect OS Reduce Motion (disable nonessential motion, static skeletons).
- `A11Y-10`: Complex gestures have accessible alternative actions for critical flows.
- `A11Y-11`: Vietnamese diacritics never clipped; verify font fallback and long text (`320`/`360`/`393`/`430` dp sample widths).
- `A11Y-12`: Core flows usable with VoiceOver and TalkBack (actual device testing required before release).

### 3.3 Brand Production & Agent Rules (`BRAND-01`–`BRAND-12`, Page 24)
- `BRAND-01`: Use only approved brand assets for production (`Option C` Logo System `v1.2` + Page 22 robot reference).
- `BRAND-02`: Never redraw or reconstruct the Master Symbol in code outside approved assets.
- `BRAND-03`: Never build the wordmark from a raw text widget.
- `BRAND-04`: Preserve aspect ratio on all marks/lockups.
- `BRAND-05`: Use only approved variant/semantic token colors.
- `BRAND-06`: Do not add unapproved gradients, glow, or drop shadows.
- `BRAND-07`: Distinguish AZ Fusion master/launcher from independent robot Agent glyph.
- `BRAND-08`: Never turn the logo into a loading/progress indicator.
- `BRAND-09`: Respect OS icon masks, themes, and adaptive layers.
- `BRAND-10`: Enforce semantic labels, selected states, and accessible touch targets (`48 dp` / `44 pt`).
- `BRAND-11`: Manage brand assets centrally with manifest, version, and changelog.
- `BRAND-12`: All brand changes require version bump, changelog entry, and owner approval.
