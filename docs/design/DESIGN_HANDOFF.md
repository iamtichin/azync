# Design Handoff Specification (`v2.1` + `Option C v1.2`)

- **Status:** Canonical Engineering Design Handoff (synthesizing Space Pages `17`, `38`, `39` and `wireframe-v2.1.html` with the `2026-12-17` Option C Official Addendum and `O-01` Candidate A approval)
- **Canonical Design System Suite:**
  1. [UI_FOUNDATION_AND_GUIDELINES.md](UI_FOUNDATION_AND_GUIDELINES.md) (Space Pages `12` & `13`)
  2. [DESIGN_TOKENS.md](DESIGN_TOKENS.md) (Space Page `14` + Option C `v1.2`)
  3. [ADAPTIVE_COMPONENTS.md](ADAPTIVE_COMPONENTS.md) (Space Page `15`)
  4. [ACCESSIBILITY_AND_LOCALIZATION.md](ACCESSIBILITY_AND_LOCALIZATION.md) (Space Page `16` — `A11Y-01..12`)
  5. [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md) (Space Pages `22–24` + Option C `v1.2` — `BRAND-01..12`)
- **Archive Sources:**
  - [Page 17 — Azync Design Handoff for Coding Agents](../sources/ai-career-agent-research-development/pages/17-azync-design-handoff-for-coding-agents.md)
  - [Page 38 — Master Wireframe Specification & Review](../sources/ai-career-agent-research-development/pages/38-azync-master-wireframe-specification-and-review.md)
  - [Page 39 — Master Wireframe Visual Review](../sources/ai-career-agent-research-development/pages/39-azync-master-wireframe-visual-review.md)
  - [wireframe-v2.1.html](../sources/ai-career-agent-research-development/assets/wireframe-v2.1.html)

---

## 1. Official Approved Brand & Architecture Addendum (`2026-12-17`)

- **Step 07 Mobile Architecture (`O-01`):** `ACCEPTED` (`Candidate A`: feature-first selective MVVM + `Riverpod` + `GoRouter` + `Dio` + `Freezed` + `flutter_secure_storage`, locked in [BASELINE.md](../architecture/BASELINE.md)).
- **Official Vector Logo System (`v1.2` — Option C Master):** Approved by Human Owner on `2026-12-17T13:59+07:00` in [logo-system/README.md](logo-system/README.md) (`docs/design/logo-system/{01-monogram,02-app-icons,03-lockups}/`). Coding agents MUST use this official Option C AZ Monogram, Squircle Badge, Android `108dp` Adaptive Launcher Icon (`48dp` foreground inside `66dp` safe circle), and Horizontal/Stacked Lockups instead of `DEV_PLACEHOLDER` for the brand mark:
  - **Brand Mark Surfaces:** Launcher icon, splash screen, Auth (`LS-E01`, `LS-E02`, `LS-E04`), `LS-E03` Welcome Hero, and root top bar wordmark.
  - **Agent Mascot Surfaces:** Pair with the approved Page 22 Robot Mascot (`white shell #FCFCFC, graphite visor #222330, soft violet eyes #B065FB, brand violet crest #6F2FE2, white AZ monogram`) exclusively for AI Agent identity — elevated center floating `Agent` tab (`LS-A01`), `E03D` (*Meet your Agent*), and Agent chat avatar.
  - **Locked Brand & Surface Tokens:** Brand Violet `#6F2FE2`, Dark-Mode Soft Violet Accent `#B065FB`, Visor Graphite `#222330`, Light Primary CTA Graphite `#292A2E`, Pure White Light Base `#FFFFFF` (card `#FAFAFA`, `1dp` border `#DEDFE2`), True AMOLED Dark Base `#000000` (card `#14151C`, `1dp` border `#2D2D3B`), zero card/button drop shadow (`elevation: 0`), `16dp` card/CTA/input radius (`S01-05` reconciled with Page `14` `radius.lg = 16`), `64dp` floating `brandAccent` Agent orb (`S01-05` reconciled with Page `14`/`15`), `22dp` bottom pill navigation bar radius (`88%` frosted glass + `A11Y-08` solid `surfaceElevated` fallback), `>= 48dp` Android / `>= 44pt` iOS touch targets, and bundled offline SIL OFL **`Be Vietnam Pro`** UI typography (`Body 15/22 w400`).
- **High-Fidelity Decision (`Page 17 v2.1`):** Owner skipped standalone High-Fidelity UI / Interactive High-Fidelity Prototype (`2026-11-28`). `wireframe-v2.1.html` (27 screen families, 35 illustrative artboards) + Design Foundation + Brand `v1.2` + Lean MVP (`36/37`) form the baseline; visual refinement happens directly in Flutter.
- **Remaining `O-08` / `REL-01` Gates:** Final CV PDF production template layouts/revision caps (`O-08` document slice) and Google Play store-release compliance checks (`BRAND-01..12` at `REL-01`) remain separate downstream gates.

---

## 2. Authority Precedence

Authority is partitioned by domain (never let a newer doc silently override a different domain):
- **Product Scope & Acceptance:** [36 Lean MVP](../sources/ai-career-agent-research-development/pages/36-azync-lean-mvp-scope-and-product-requirements.md), [37 Lean IA](../sources/ai-career-agent-research-development/pages/37-azync-lean-ia-user-flows-and-screen-inventory.md) (`LV-01..22`), and [OPEN_DECISIONS.md](../decisions/OPEN_DECISIONS.md).
- **Visual & Interaction System:** [UI_FOUNDATION_AND_GUIDELINES.md](UI_FOUNDATION_AND_GUIDELINES.md), [DESIGN_TOKENS.md](DESIGN_TOKENS.md), [ADAPTIVE_COMPONENTS.md](ADAPTIVE_COMPONENTS.md), [ACCESSIBILITY_AND_LOCALIZATION.md](ACCESSIBILITY_AND_LOCALIZATION.md).
- **Brand Identity:** [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md) + [logo-system/README.md](logo-system/README.md).
- **Layout & Screen Behavior:** [Page 38](../sources/ai-career-agent-research-development/pages/38-azync-master-wireframe-specification-and-review.md) controls layout/behavior where consistent with scope; [Page 39](../sources/ai-career-agent-research-development/pages/39-azync-master-wireframe-visual-review.md) & `wireframe-v2.1.html` are visual layout references only (never copy HTML mock behavior).
- **Historical Superseded Scope:** Full MVP (`44` mobile / `8` Admin), `Stretch` goals, and `English Should-have` are historical; Lean MVP is **Vietnamese-only (`vi`)** with `LF-17` conditional.

---

## 3. Coding Agent Requirements (`UI-01`–`UI-13`)

| ID | Requirement | Verification |
|---|---|---|
| `UI-01` | Read Design Guidelines before implementing any UI | [UI_FOUNDATION_AND_GUIDELINES.md](UI_FOUNDATION_AND_GUIDELINES.md) |
| `UI-02` | Check Component Catalog before creating any new widget | [ADAPTIVE_COMPONENTS.md](ADAPTIVE_COMPONENTS.md) |
| `UI-03` | Never alter brand identity, proportions, or mascot separation | [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md) |
| `UI-04` | Never hardcode design tokens (colors, spacing, radii, typography) | [DESIGN_TOKENS.md](DESIGN_TOKENS.md) |
| `UI-05` | Use centralized Localization Configuration (`app_vi.arb`) | [ACCESSIBILITY_AND_LOCALIZATION.md](ACCESSIBILITY_AND_LOCALIZATION.md) |
| `UI-06` | Support Light (`#FFFFFF`) and AMOLED Dark (`#000000`) on every component | Semantic tokens + `ThemeModeController` |
| `UI-07` | Verify Android (Material 3) and iOS (Cupertino) adaptive variants | `TargetPlatform.android` & `TargetPlatform.iOS` tests |
| `UI-08` | Respect OS text scaling (`1.0x` to `max`) without clipping/overflow | No locked `textScaler` or fixed text heights |
| `UI-09` | Do not create animations outside motion guidelines; respect Reduce Motion | `MediaQuery.disableAnimations` -> `0 ms` |
| `UI-10` | Never expand Frosted Glass beyond navigation & floating controls | Solid `surface.elevated` fallback always wired |
| `UI-11` | Test all component states and `A11Y-01..12` | Loading, refresh, empty, error, offline, conflict, etc. |
| `UI-12` | Report exceptions and request owner approval before changing standards | Document in `OPEN_DECISIONS.md` / `BLOCKERS.md` |
| `UI-13` | Never expand MVP scope | Map every task strictly to canonical `LS/LF/LV` IDs |

---

## 4. Wireframe `v2.1` Screen Implementation Matrix (`27` Families, `35` Artboards)

Reference width: `393dp` (`320 / 360 / 430` responsive checks, 4-column flexible grid, `12dp` gutter, `16/20/24` margins). Four layout patterns: `Root`, `Detail`, `Focused Task` (nav hidden), `Conversation`.

| Screen Family | Flow | Implementation Focus & Guardrails |
|---|---|---|
| `LS-E01` / `E02` / `E04` | `LF-01` | Session, sign-in/register/verify/recovery, generic non-enumerating errors, link expiry, no Guest/OAuth |
| `LS-E03` (`E03..E03F`) | `LF-02` | Approved 6-step onboarding (`Welcome -> Career Goal -> Career Context -> Meet Agent -> Notifications -> Ready`), optional skip (`Để sau`), durable checkpoint, explicit Agent consent, separate push permission |
| `LS-H01` / `N01` | `LF-14` | Real run outcomes, zero/partial/fail distinction, safe deep links, no duplicate Jobs feed |
| `LS-J01` / `J02` | `LF-04/06/12/17` | DB-only search/filter, canonical save, source status + provenance, evidence vs `unknown` (no `%`), human-only original source open |
| `LS-A01` / `A02` | `LF-08/09/11` | Chat composer, history/new/delete confirmation, forms only for scoped CV, no implicit execution |
| `LS-A03` / `A04` | `LF-07/09` | Real authorization, daily schedule, `Run Now`, pause/resume/revoke, criteria separate from Profile |
| `LS-A05` / `A06` | `LF-05/09` | Actual run stages/errors/results, bounded retry, no fabricated logs/ETAs |
| `LS-W01` / `W02` / `W03` | `LF-10/11/12` | Shared `5`-slot capacity, `2` fixed templates (`ATS` / `Modern`), manual or AI reuse Profile, adaptive `Q01` only for missing data, `V01` preview/edit/save/PDF/overwrite |
| `LS-W04` / `W05` | `LF-12/13` | Shared CV flow, explicit approval before AI, 5 deliverables (CV, cover letter, email, checklist, skill gap), no auto-send |
| `LS-W06` / `W07` | `LF-13` | `Saved` / `Applied` canonical state, explicit `C01` Applied confirmation, `unknown` allowed for date/docs |
| `LS-P01`..`P05` | `LF-03/15` | One goal, basics/skills/projects/experience, explicit save, unsaved guard, no silent Agent/CV sync |
| `LS-P06` | `LF-01/15` | `System/Light/Dark` per device, `vi`, push status, privacy/delete/signout |
| Internal only | `LF-16` | Protected observability (`/metrics`, `/ops/diagnostics`), not a mobile route or Admin UI |

### Wireframe `v2.1` Prototype Discrepancy Register (Do Not Recreate)

The `wireframe-v2.1.html` prototype contains intentional mock shortcuts that MUST NOT be shipped in Flutter:
1. Mock login/register bypasses real verification (`LF-01` gates required).
2. Prototype uses a single global history stack and static labels (must use independent tab stacks + dynamic selected labels).
3. Static Agent setup & run history (must use real status, permission, pause/run/revoke).
4. Mock search & profile edits (must use DB-only search and explicit durable save).
5. Single hardcoded CV question `Q01` & sample preview (must use variable adaptive schema, manual fallback, real PDF).
6. Demo Kit save without CV approval (must enforce capacity, explicit approval, and 5 deliverables).
7. Missing real quota, notification permission, and account cleanup (`LF-09/14/15` guards required).
8. Incomplete theme/text-scale/a11y coverage (must pass `A11Y-01..12` & `LV-20`).

---

## 5. Data Surface States & Definition of Done

- **Required Data Surface States:** Every data surface must handle: initial loading (pulse skeleton/spinner), refresh with content retained, empty vs filtered no-results, offline/error/retry, restricted, quota reached, unavailable/stale/partial, success, and unsaved/conflict. Async writes show pending state and persist actual outcome (reconcile timeout before retry to prevent duplicates).
- **Definition of Done:**
  - Complies with [DESIGN_TOKENS.md](DESIGN_TOKENS.md), [ADAPTIVE_COMPONENTS.md](ADAPTIVE_COMPONENTS.md), and [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md) (`UI-01..13`, `A11Y-01..12`, `BRAND-01..12`, `LV-01..22`).
  - Zero hardcoded tokens or UI strings; Light & AMOLED Dark verified; Android (`>= 48dp`) & iOS (`>= 44pt` Cupertino) verified.
  - Responsive across `320 / 360 / 393 / 430` widths and `default / large / max` OS text scaling without overflow.
  - Reduce Motion & solid glass fallback verified.
  - OS-keyed goldens (`_windows.png`, `_linux.png`) pinned to Flutter SDK/fonts/DPR/OS and human-reviewed from implemented widgets (never HTML pixels).
  - Android runtime verified on **MuMu Player 12** (`6.8.24.0`, Android 15 / API 35; selected `2026-12-28`, superseding BlueStacks 5 `Pie64` & MEmu `API 28`); iOS adaptive rules verified in widget tests without claiming physical iOS/macOS execution.
