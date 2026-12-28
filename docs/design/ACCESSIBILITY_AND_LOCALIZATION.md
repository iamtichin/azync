# Azync Accessibility and Localization Guidelines

- **Status:** Canonical Accessibility, Theme & Localization Specification (synthesized from Space Page `16`, reconciled with [Option C Logo System v1.2](logo-system/README.md) & `S00-01`/`S00-21` device matrix)
- **Source:** [Page 16 — Azync Accessibility and Localization Guidelines](../sources/ai-career-agent-research-development/pages/16-azync-accessibility-and-localization-guidelines.md)

---

## 1. Accessibility Acceptance Criteria (`A11Y-01`–`A11Y-12`)

Reference standard: **WCAG 2.2 AA** combined with Apple HIG Accessibility and Android Accessibility guidelines.

| ID | Criterion | Verification & Engineering Rule |
|---|---|---|
| `A11Y-01` | Normal text contrast `>= 4.5:1` | Verify all `text.primary`, `text.secondary`, `text.muted`, `brand.onPrimary`, `brand.onContainer`, and functional status text against their resolved Light & AMOLED Dark backgrounds. |
| `A11Y-02` | Large text (`>= 18pt` / `>= 14pt` bold) & essential non-text controls `>= 3.0:1` | Verify `border.control`, focus rings, active indicators, and icon-only control contrast in both Light and AMOLED Dark. |
| `A11Y-03` | Touch targets `>= 44×44 pt` (iOS) / `>= 48×48 dp` (Android); zero overlap | Enforce via `minTouchTargetFor(TargetPlatform)` across all buttons, icon buttons, switches, chips, and 5-tab nav items. |
| `A11Y-04` | OS text scaling (`1.0x` to `max`) without clipping or loss of function | Never lock `textScaler`; never use fixed-height containers for text; allow wrapping/stacking at `320dp` width and `1.6x`/max scale. |
| `A11Y-05` | Interactive components expose accurate `name`, `role`, `state`, and `action` | Provide explicit Vietnamese `Semantics` labels on all icon-only controls, toggles, nav tabs, and custom cards. |
| `A11Y-06` | Logical focus order; modals trap focus and restore focus on close | Use `FocusTraversalGroup` where needed; ensure dialogs/sheets trap focus and return focus to trigger on dismiss. |
| `A11Y-07` | Status, `selected`, and `error` never conveyed by color alone | Always pair color with text label, icon, or semantic state (`MatchIndicator` monochrome + icon + text; input error text + border). |
| `A11Y-08` | Frosted glass falls back automatically to solid `surface.elevated` | Trigger opaque solid surface when Reduce Transparency, Increase Contrast, composite contrast risk, or performance requires — preserving shape, labels, and hit targets. |
| `A11Y-09` | Reduce Motion follows OS setting (`MediaQuery.disableAnimations`) | Collapse custom transitions/pulses to `0 ms` (`motion.instant`) and render static skeleton placeholders when OS Reduce Motion is enabled. |
| `A11Y-10` | Complex gestures have accessible button/control alternatives | Never make swipe/drag the sole path for critical or destructive actions. |
| `A11Y-11` | Vietnamese diacritics never clipped; font fallback & long copy tested | Bundle `Be Vietnam Pro` (`400/500/600/700`) with UTF-8 NFC strings; verify `lineHeight` prevents clipping of stacked Vietnamese accents (`ắ`, `ệ`, `ữ`, `₫`). |
| `A11Y-12` | Core flows usable end-to-end with TalkBack (Android) & VoiceOver (iOS) | Agent stage announcements reflect real backend events only; never read token-by-token or expose PII/raw prompts/internal logs. |

---

## 2. Responsive Navigation Fallback

- The 5 root destinations (`Home`, `Jobs`, `Agent`, `Workspace`, `Profile`) and `selected` semantics MUST remain accessible at narrow widths (`320dp`) and `large`/`max` OS text scaling.
- Fallback selection must be driven by available layout constraints and text measurement rather than hardcoded font-scale magic numbers, without hiding any root destination.

---

## 3. Theme & Appearance Guidelines

| Preference | Resolved Appearance | Rules |
|---|---|---|
| `System` (default) | Follows OS brightness dynamically | Updates immediately when OS appearance changes |
| `Light` | Pure White `#FFFFFF` + `#FAFAFA` cards | Independent of OS setting |
| `Dark` | True AMOLED `#000000` + `#14151C` cards | Independent of OS setting |

- **Persistence:** Stored per device (`FlutterSecureStorage` key `azync.ui.theme_mode`), restored on cold start, **never synced to the user account**.
- **Transition:** Immediate switch with **zero decorative crossfade**, preserving active route, scroll position, unsaved drafts, and focus.
- **Brand Hue Lock:** Fixed brand hue (`#6F2FE2` Light / `#B065FB` Dark); **no Material You dynamic wallpaper theming**.
- **System Bars:** Match status/navigation bar icon contrast to the resolved appearance and avoid wrong-theme flash on startup.
- **OS Accessibility Signals:** Support OS `Increase Contrast` (stronger borders/text, solid material) and `Reduce Transparency` (solid fallback) without inventing a separate in-app high-contrast toggle.

---

## 4. Localization Configuration

- **Separation:** UI strings, validation/error messages, and semantic labels live in centralized `.arb` / typed localization classes (`apps/mobile/lib/core/l10n/app_vi.arb`, `azync_localizations.dart`), strictly separate from Design Tokens.
- **Lean MVP Scope:** **Vietnamese (`vi`) is Must-have**; English (`en`) was historically `Should-have` in Page 16 and is **deferred** per [Page 17 v2.1](../sources/ai-career-agent-research-development/pages/17-azync-design-handoff-for-coding-agents.md) and [OPEN_DECISIONS.md](../decisions/OPEN_DECISIONS.md).
- **Formatting & Safety:**
  - Use parameterized message keys and pluralization; never concatenate fragments that break Vietnamese grammar.
  - Use locale-aware date, time, number, and currency (`₫`) formatting.
  - Test long Vietnamese strings and mixed VI/EN technical terms (e.g., `Flutter Developer Intern`) for overflow.
  - NEVER include PII, raw prompts, or stack traces in localized user-facing error strings or telemetry.

---

## 5. Quality Gates & Honest Platform Matrix

- Automated widget/contrast/layout checks (`320 / 360 / 393 / 430` widths, `1.0x / 1.3x / 1.6x` text scales, Light & AMOLED Dark, Reduce Motion) are **necessary but not sufficient** for `A11Y-01..12` sign-off; manual TalkBack verification on Android is required before `REL-01`.
- **Honest Device Matrix (`S00-01` / `S00-21` / `S01-05`):**
  - **Android Runtime:** Verified on Windows 11 x64 + **MuMu Player 12** (`6.8.24.0`, Android 15 / API 35; selected `2026-12-28`, superseding BlueStacks 5 `Pie64` / MEmu `API 28`), plus Linux CI (`ubuntu-latest`) widget/golden tests (non-mocked `API 33+` `POST_NOTIFICATIONS` OS runtime dialog & manual TalkBack verification remain carried to pre-`REL-01`).
  - **iOS Adaptive Fidelity:** Verified via Flutter `TargetPlatform.iOS` widget & Cupertino control tests on Windows/Linux CI; **never claim physical iOS/macOS runtime testing** unless an Apple host/device is added.
  - **WCAG 2.2 AA:** Treated as a reference engineering standard, not a third-party certification claim.
