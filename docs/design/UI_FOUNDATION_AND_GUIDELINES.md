# Azync UI Foundation and Design Guidelines

- **Status:** Canonical Normative Specification (synthesized from Space Pages `12` & `13`, reconciled with owner-approved [Option C Logo System v1.2](logo-system/README.md) and [OPEN_DECISIONS.md](../decisions/OPEN_DECISIONS.md))
- **Brand & Product:** **Azync — AI Career Agent** (`Async + Sync` · Tagline: *"Your career, in sync."*)
- **Sources:**
  - [Page 12 — UI Design Foundation and Native Experience](../sources/ai-career-agent-research-development/pages/12-ui-design-foundation-and-native-experience.md) (historical research record, Steps `01–10`)
  - [Page 13 — Azync Design Guidelines](../sources/ai-career-agent-research-development/pages/13-azync-design-guidelines.md) (normative specification `v1.0`)

---

## 1. Cross-Platform Design Strategy

Azync adopts **Brand-first Adaptive** (*One Brand, Two Native Experiences*):

| Approach | Trade-off | Disposition |
|---|---|---|
| Uniform | Shared UI, easy reuse, lacks native platform feel | Rejected |
| Fully platform-specific | High native fidelity, high duplication and drift risk | Rejected |
| **Brand-first Adaptive** | Shared brand identity & tokens; native OS behavior & controls | **ACCEPTED** |

- **Shared across Android & iOS:** Brand mark/wordmark/mascot, semantic color system, typography hierarchy, spacing & shape tokens, iconography (`Lucide` + native system icons), Job/CV cards, Chat content layout, and empty/error/loading states.
- **Adapted per OS:** Navigation bars/transitions, scroll physics (Android clamping vs. iOS bouncing), back gestures (Android System/Predictive Back vs. iOS interactive edge swipe), touch feedback (Android ripple/state layer vs. iOS press highlight), dialogs, bottom sheets, switches, pickers, sliders, haptics (native default only), keyboard handling, safe areas, and permission dialogs.
- **Prohibited:** Creating two independent design systems, forcing Material-only styling on iOS controls, or forcing Cupertino-only styling on Android controls.

---

## 2. Visual Language & Art Direction — *Modern Intelligence*

Azync uses **Modern Intelligence** (Option C productivity refinement): professional, modern, approachable, neutral base with a single restrained brand accent, generous whitespace, and subtle AI identity.

- **Directional Benchmarks (Reference Only, Not Shipped UI):** `Linear` (hierarchy, spacing, density), `ChatGPT` & `Claude` (content-first conversational UI, warmth), `Notion` (workspace organization), `Things 3` (native craft & micro-interaction), `Apple Health` & `Google Keep` (data hierarchy & platform conventions), `Revolut` / `Wise` (clarity), `TopCV` / `ITviec` (Vietnamese CV & Job Feed domain conventions).
- **Hard Visual Guardrails:**
  - **No gradients** in product UI surfaces or controls.
  - **No cyberpunk, neon, glow, or sci-fi decoration.**
  - **No card/button drop shadows** (`elevation: 0` tonal separation).
  - **Frosted Glass** is strictly limited to navigation and floating controls (with automatic solid fallback), never applied to content cards, lists, or chat bubbles.

### Visual Personality Axes (Owner-Confirmed)

| Axis (Left -> Right) | Score (/100) |
|---|---:|
| Playful -> Professional | 85 |
| Decorative -> Minimal | 85 |
| Cold -> Warm | 55 |
| Traditional -> Futuristic | 65 |
| Compact -> Spacious | 60 |
| Flat -> Layered | 60 |
| Subtle -> Expressive | 35 |
| Platform-specific -> Brand-first | 70 |

---

## 3. The 12 Design Principles

1. **One Brand, Two Native Experiences** — Shared visual identity, adapted to each OS's native interaction conventions.
2. **Intelligence through Functionality** — Express AI capability through useful behavior, not flashy visual effects.
3. **Content First** — Readability and information hierarchy take precedence over decoration.
4. **Restrained Color** — One restrained brand accent for primary actions and selected states; functional colors carry explicit meaning only.
5. **Whitespace with Purpose** — Deliberate spacing establishes hierarchy without unnecessary boxes.
6. **Tonal before Shadow** — Prefer tonal surface contrast and hairline borders; standard cards and buttons have zero drop shadow.
7. **Materials with Meaning** — Frosted glass is reserved exclusively for navigation and floating controls.
8. **Native-first Motion** — Respect OS scroll physics, back gestures, transitions, and Reduce Motion settings.
9. **Accessible by Default** — Accessibility (contrast, touch targets, semantics, OS text scaling) is built into every component.
10. **Single Source of Truth** — Design tokens and localization strings are centrally managed, never scattered.
11. **Reuse before Creation** — Reuse cataloged shared/adaptive components before inventing new widgets.
12. **Honest AI Feedback** — Display only real backend-reported stages and outcomes; never fabricate progress, percentages, or ETAs.

---

## 4. Design Constraints

| Mandatory | Prohibited |
|---|---|
| Semantic & component tokens (`primitive -> semantic -> component`) | Hardcoding HEX colors, font sizes, spacing, or radii in screens |
| Shared brand identity across modules | Creating per-module visual styles |
| Native OS gestures & back navigation | Overriding all system gestures |
| Solid fills & tonal surfaces | Gradients, neon, glow, or cyberpunk decoration |
| Tonal elevation (`elevation: 0` on cards/buttons) | Drop shadows on standard cards or buttons |
| Bounded glass (nav & floating controls only) | Glass effect on content cards, lists, or standard modals |
| Reusable catalog components | Duplicating widgets with identical roles |
| OS text scaling (`1.0x` to max) | Locking or arbitrarily capping font scale |
| Real backend Agent status | Fake AI progress bars, simulated typing, or fabricated ETAs |
| Accessibility & solid material fallback | Prioritizing visual polish over usability |
| Centralized localization (`app_vi.arb`) | Hardcoding UI strings in feature code |

---

## 5. Locked Foundation & Authority Precedence

1. **Color & Surface:** Pure White Light (`#FFFFFF`) and True AMOLED Dark (`#000000`) with graphite tonal cards (`#FAFAFA` Light / `#14151C` Dark per approved Option C addendum; see [DESIGN_TOKENS.md](DESIGN_TOKENS.md)). Brand Violet `#6F2FE2` (Light) / Soft Violet `#B065FB` (Dark) approved in [Option C Logo System v1.2](logo-system/README.md) (`2026-12-17`), superseding Page 12–14 `v0.1` `#6945B5` / `#C4B5FD` baseline.
2. **Typography & Icons:** Bundled offline `Be Vietnam Pro` (`400/500/600/700`, Body `15` base) for all app-designed UI; native OS font for system-managed controls (never bundle SF Pro for Android). `Lucide` + native system icons (`24×24` grid, `2.0` stroke).
3. **Layout & Shape:** `4pt` base / `8pt` layout rhythm, adaptive margins by available width, Spacious default density, `16dp` primary card/CTA radius, `12dp` input radius (`wireframe-v2.1.html` / `DESIGN_HANDOFF.md`), `22dp` bottom nav pill, `>= 48dp` Android / `>= 44pt` iOS touch targets, edge-to-edge with safe insets.
4. **Navigation:** 5 root destinations (`Home`, `Jobs`, elevated center `Agent`, `Workspace`, `Profile`) with independent tab stacks and scroll preservation. Center `Agent` opens Agent Chat (`LS-A01`), never auto-triggers `Run Now`.
5. **Accessibility & Locale:** WCAG 2.2 AA reference, `System` (default) / `Light` / `Dark` persisted per device, immediate theme switch without crossfade, Vietnamese (`vi`) Must-have, English deferred per Lean scope (`Page 17 v2.1`).
6. **Authority Rule:** When historical `Page 12–13` notes conflict with newer explicit owner approvals (`Option C v1.2` `2026-12-17`, `O-01 Candidate A` `2026-12-07`, `S00-21` `2026-12-15`, `Page 17 v2.1`), the latest explicit owner decision governs.
