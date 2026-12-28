# Azync Adaptive Component Specification

- **Status:** Canonical Component Specification (synthesized from Space Page `15`, reconciled with [Option C Logo System v1.2](logo-system/README.md) & `S01-05` reconciliation scope)
- **Source:** [Page 15 — Azync Adaptive Component Specification](../sources/ai-career-agent-research-development/pages/15-azync-adaptive-component-specification.md)

---

## 1. Three-Tier Component Architecture

| Tier | Components & Rules |
|---|---|
| **Shared** | `Button`, `Input`, `Search`, `Card`, `List`, `Chip`, `JobCard`, `CVCard`, `MatchIndicator`, `ChatMessage`, `Composer`, `QuotaIndicator`, `AgentStageIndicator`. Shared `Be Vietnam Pro` typography, `Lucide` icons, and semantic tokens across Android & iOS. |
| **Adaptive** | `BottomNavigation`, `AppBar`, `Dialog`, `Sheet`, `Menu`, `Switch`, `Picker`, `Slider`, `Refresh`, `ActivityIndicator`. Preserves OS interaction conventions and native presentation. |
| **System** | Keyboard, OS permission dialogs, file picker, share sheet, system bars, text selection. Retains native OS behavior and native system font. |

---

## 2. Core Component Rules & States

### 2.1 Buttons
- **Variants:** `Primary` (solid brand / `#292A2E` Light CTA or `#FFFFFF` Dark CTA per Option C addendum), `Secondary` (tonal), `Outline` (`border.control` `>= 3:1`), `Ghost` (neutral text), `Destructive` (`error` semantics), `Icon` (`>= 44pt` iOS / `>= 48dp` Android target).
- **Geometry:** Zero drop shadow (`elevation: 0`), `16dp` radius (`radius.lg`).
- **States:** `default`, `pressed`, `focused`, `loading` (blocks duplicate submit), `disabled`, plus `selected` / `error` where applicable.

### 2.2 Inputs & Search
- **Inputs:** **External persistent label** above the field (NEVER use placeholder text as a replacement for a persistent label). Focus uses `brand.accent` border; error shows both error border and localized error text below; native keyboard and text selection preserved. Base height `56` (min-height, never fixed height that clips scaled text).
- **Search:** Tonal search bar, `48` base height, clear button with `>= 44pt / 48dp` target.
- **States:** `default`, `focus`, `filled`, `error`, `disabled`, `read-only` (where domain requires).

### 2.3 Cards, Lists & Domain Components
- **Cards & Lists:** Tonal card, outlined card, or flat list chosen by domain need. `16dp` card radius, zero drop shadow, zero gradient, zero glass.
- **Job Matching (`MatchIndicator`):** Monochrome neutral text + distinct icon + label (`High / Medium / Low / Stretch / unknown`). Never red for Low or violet for High.
- **Chat (`ChatMessage` & `Composer`):** User messages in neutral bubble; Agent responses content-first without bubble; recommended jobs use shared `JobCard`. Tonal composer with `brand.accent` send action. Do NOT invent file upload, rich approval cards, or simulated character-by-character streaming outside approved scope.

---

## 3. Navigation & Floating Agent Control

- **5 Fixed Destinations:** `Home` (`H01`), `Jobs` (`J01`), `Agent` (`A01` — center), `Workspace` (`W01`), `Profile` (`P01`). Never add a 6th destination.
- **Platform Bar Adaptation:**
  - **iOS:** Floating inset glass pill; selected regular tab uses soft violet capsule + accent/label.
  - **Android:** Glass pill anchored near bottom edge; selected regular tab uses Material 3 active indicator + accent/label.
  - **Material:** Shared frosted violet tint (`5% brand.primary`, `88%` opacity, `blur 16`) with **automatic solid fallback** (`surface.elevated`) when Reduce Transparency, contrast, or performance requires.
- **Center Floating Agent Control:**
  - Protrudes above the bar (`-24dp` overlap), circular (`radius.full`), `brand.primary` fill + `brand.onPrimary` foreground (Page 15 baseline; `S01-02` used `#222330` visor background — flagged for `S01-05` reconciliation).
  - **Asset:** Must display the approved Page 22 Robot Mascot (`agent_robot_mascot.png`), NEVER the AZ Fusion brand monogram (`BRAND-07`).
  - **Behavior:** Tap opens Agent Chat (`LS-A01`), preserving tab stack and scroll position; NEVER auto-triggers `Run Now`. Has its own `Agent` label and `selected` semantics even when background is always primary.
  - **Responsive & Keyboard:** Hide navigation bar on focused tasks and when soft keyboard is open so composer/CTAs are never obscured. Under narrow widths (`320dp`) or max OS text scaling, switch to an accessible fallback layout that retains all 5 destinations.

---

## 4. Adaptive Overlays & Controls

- **App Bar:** Standard / Large Title adapting per OS; back icon and title alignment follow platform convention; collapsible where appropriate.
- **Dialogs, Sheets, Action Menus & Popovers:**
  - Keep identical domain rules and confirmation gates (destructive actions, CV overwrite, applied confirmation) across both OSes.
  - Presentation adapts per OS (`AlertDialog` / Material Modal Bottom Sheet on Android vs. `CupertinoAlertDialog` / `CupertinoActionSheet` / iOS sheet on iOS).
  - **Material:** Standard modals/sheets/popovers are **solid** (`surface.elevated`), never glass; never stack multiple glass layers.
- **Selection & Input Controls:** Adaptive `Switch` (`CupertinoSwitch` on iOS, Material `Switch` on Android), `Picker`, `Slider`, `ActivityIndicator` (`CupertinoActivityIndicator` on iOS, `CircularProgressIndicator` on Android), `Refresh` (DB-only pull-to-refresh), and shared `FilterChip`.

---

## 5. Platform Interaction & Agent Feedback

| Behavior | iOS | Android |
|---|---|---|
| **Scroll** | Native elastic / bouncing physics | Native clamping / overscroll indicator |
| **Back** | Interactive edge swipe when route supports | System Back / Predictive Back |
| **Transition** | `CupertinoPageTransitionsBuilder` | `FadeForwardsPageTransitionsBuilder` (or OS default) |
| **Press Feedback** | Press highlight / opacity | Ripple / state layer |
| **Haptics** | Native default only (no custom vibration) | Native default only (no custom vibration) |
| **Refresh** | `CupertinoSliverRefreshControl` / adaptive | Material `RefreshIndicator` (DB-only, no auto-Agent) |

- **Gesture Rules:** Route gestures must be interruptible/cancellable, preserve scroll & state on back, avoid hijacking OS edge gestures, and guard unsaved edits. Never make a swipe gesture the sole way to trigger a critical/destructive action.
- **Batch Fade:** Apply `150ms` fade only to newly appended groups; never re-animate existing items on rebuild/scroll.
- **Agent State Feedback:** Render real backend stages (e.g., DB query, allowed source fetch, JD analysis, matching, complete) or honest indeterminate status text when stage granularity is unavailable. Distinguish `waiting / running / success / no results / failure / paused`. Never expose chain-of-thought, raw prompts, PII, or internal logs.

---

## 6. Component Catalog Development Requirements

Every component built in `apps/mobile` must be documented and verified in a centralized catalog across 7 groups:

1. **Foundations:** Typography, Icon, Divider, Surface, Skeleton (neutral opacity pulse `0.65–1.0`, static on Reduce Motion), Activity Indicator.
2. **Actions:** Button variants, Icon Button, Menu Action.
3. **Inputs:** Text/Password/Search Field, Text Area, Checkbox, Radio, Switch, Slider, Picker, Filter Chip.
4. **Navigation:** Bottom Navigation, Floating Agent, Standard/Large Title App Bar, Segmented Control, Tabs.
5. **Overlays:** Bottom Sheet, Dialog, Action Menu, Popover, Snackbar.
6. **Content:** Tonal/Outlined Card, Flat List Item, Avatar, Empty/Error State.
7. **Domain:** Job Card, CV Card, Match Indicator, Agent Stage Indicator, Chat Message, Composer, Quota Indicator.

Each specimen must be verified across Light/AMOLED Dark, `TargetPlatform.android` / `TargetPlatform.iOS`, all applicable states, OS text scaling (`1.0x–max`), `vi` long strings, focus/semantics, touch targets (`48dp/44pt`), reduced motion, and glass solid fallback.
