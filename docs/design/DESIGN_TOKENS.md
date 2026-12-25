# Azync Design Tokens Specification

- **Status:** Canonical Token Specification (synthesized from Space Page `14` `v0.1` baseline + owner-approved [Option C Logo System v1.2](logo-system/README.md) `2026-12-17` & [wireframe-v2.1.html](../sources/ai-career-agent-research-development/assets/wireframe-v2.1.html))
- **Source:** [Page 14 — Azync Design Tokens](../sources/ai-career-agent-research-development/pages/14-azync-design-tokens.md)

---

## 1. Token Governance (Single Source of Truth)

- **3-Layer Hierarchy:** `Primitive -> Semantic -> Component`. Feature screens and widgets MUST consume Semantic or Component tokens and NEVER hardcode raw HEX values, font sizes, spacing, radii, or motion durations.
- **Config Separation:** Organize tokens by group (`Colors/Themes`, `Typography`, `Spacing`, `Layout/Breakpoints`, `Shape`, `Sizing`, `Iconography`, `Surface/Elevation/Materials`, `Motion`, `Navigation`, `Accessibility`, `Platform Overrides`). Keep localization strings separate from design tokens.
- **Theme & Platform Overrides:** Override only values that genuinely differ by `Brightness` (`Light` vs `AMOLED Dark`) or `TargetPlatform` (`Android` vs `iOS`).

---

## 2. Color System

### 2.1 Official Owner-Approved Brand & Surface Overrides (`Option C v1.2`, `2026-12-17`)

Approved in [logo-system/README.md](logo-system/README.md) and [DESIGN_HANDOFF.md](DESIGN_HANDOFF.md), superseding the Page 14 `v0.1` brand/surface HEX proposals (`#6945B5`, `#C4B5FD`, `#22252B`, `#F3F4F6`, `#E4E6EA`):

| Semantic Role | Light (`Pure White`) | Dark (`AMOLED`) | Authority |
|---|---|---|---|
| `background.base` | `#FFFFFF` | `#000000` | Page 14 + Option C v1.2 |
| `surface.card` | `#FAFAFA` | `#14151C` | Option C v1.2 + `wireframe-v2.1` |
| `border.hairline` | `#DEDFE2` | `#2D2D3B` | Option C v1.2 + `wireframe-v2.1` |
| `brand.accent` | `#6F2FE2` | `#B065FB` | Option C v1.2 (`2026-12-17`) |
| `brand.visorGraphite` | `#222330` | `#222330` | Option C v1.2 (`2026-12-17`) |
| `cta.primaryBackground` | `#292A2E` | `#FFFFFF` | `DESIGN_HANDOFF.md` + `wireframe-v2.1` |
| `cta.primaryForeground` | `#FFFFFF` | `#222330` | `DESIGN_HANDOFF.md` |
| `robot.shell` | `#FCFCFC` | `#FCFCFC` | Page 22 Robot Mascot |

### 2.2 Page 14 `v0.1` Semantic & Functional Color Baseline

Use these tokens for states and semantic roles not overridden by Option C v1.2 (subject to device & contrast validation):

| Token | Light | Dark | Notes |
|---|---|---|---|
| `background` | `#FFFFFF` | `#000000` | Canvas base |
| `surface` | `#FFFFFF` | `#14151A` | Superseded by `#FAFAFA` / `#14151C` for cards |
| `surface.subtle` | `#F3F4F6` | `#1C1E24` | Grouped / chip container |
| `surface.elevated` | `#FFFFFF` | `#22252B` | Elevated / overlay surface |
| `border.subtle` | `#E4E6EA` | `#30343C` | Decorative hairline (Option C: `#DEDFE2` / `#2D2D3B`) |
| `border.control` | `#858994` | `#777C87` | Interactive control boundary (`>= 3:1` required) |
| `text.primary` | `#191B20` | `#F5F6F8` | Option C Light ink `#222330` / Dark `#F4F5F8` |
| `text.secondary` | `#50545D` | `#B8BCC6` | Option C Light `#595A63` / Dark `#AEB1BE` |
| `text.muted` | `#666B75` | `#9CA1AD` | Supporting metadata |
| `text.disabled` | `#A0A4AD` | `#626772` | Disabled only (never for readable body) |
| `brand.primary` (v0.1) | `#6945B5` | `#C4B5FD` | Superseded by `#6F2FE2` / `#B065FB` |
| `brand.pressed` (v0.1) | `#55349C` | `#AE98F4` | Pressed state (must pair with `#6F2FE2` hue family) |
| `brand.onPrimary` | `#FFFFFF` | `#161126` | Text/icon on brand fill |
| `brand.container` | `#F5F3FF` | `#302642` | Selected capsule / tinted container |
| `brand.onContainer` | `#55349C` | `#DDD6FE` | Text/icon on `brand.container` |
| `success` | `#166534` | `#86EFAC` | Option C mobile uses `#146C2E` / `#7AD896` |
| `success.container` | `#DCFCE7` | `#183B28` | Success banner/chip fill |
| `warning` | `#92400E` | `#FCD34D` | Warning state |
| `warning.container` | `#FEF3C7` | `#3E3018` | Warning banner/chip fill |
| `error` | `#B91C1C` | `#FCA5A5` | Option C mobile uses `#B3261E` / `#F2B8B5` |
| `error.container` | `#FEE2E2` | `#472326` | Error banner/chip fill |
| `info` | `#1D4ED8` | `#93C5FD` | Info state |
| `info.container` | `#DBEAFE` | `#203651` | Info banner/chip fill |

### 2.3 Job Matching Monochrome Rule

- `High`, `Medium`, `Low`, `Stretch`, and `unknown` (insufficient evidence) MUST use **neutral text + distinct icon + text label**.
- NEVER encode `Low` as red or `High` as brand violet; `brand.accent` is reserved for primary actions and interactive `selected` state.

### 2.4 WCAG 2.2 Solid Contrast Reference (Page 14 Baseline)

| Foreground / Background Pair | Light | Dark | Threshold |
|---|---:|---:|---:|
| `text.primary / background` | 17.23:1 | 19.42:1 | >= 4.5:1 |
| `text.secondary / surface` | 7.59:1 | 9.59:1 | >= 4.5:1 |
| `text.muted / surface.subtle` | 4.86:1 | 6.44:1 | >= 4.5:1 |
| `brand.onPrimary / brand.primary` | 6.73:1 | 9.96:1 | >= 4.5:1 |
| `brand.onPrimary / brand.pressed` | 8.91:1 | 7.53:1 | >= 4.5:1 |
| `brand.onContainer / brand.container` | 8.12:1 | 10.21:1 | >= 4.5:1 |
| `border.control / surface.elevated` | 3.50:1 | 3.67:1 | >= 3.0:1 |
| `success / success.container` | 6.49:1 | 8.82:1 | >= 4.5:1 |
| `warning / warning.container` | 6.37:1 | 8.88:1 | >= 4.5:1 |
| `error / error.container` | 5.30:1 | 7.20:1 | >= 4.5:1 |
| `info / info.container` | 5.49:1 | 6.82:1 | >= 4.5:1 |

---

## 3. Typography & Iconography

- **Font Family:** `Be Vietnam Pro` (bundled offline SIL OFL `.ttf` weights `400`, `500`, `600`, `700`) for all app-designed UI. Native OS font for system-managed controls (never bundle SF Pro for Android). CV PDF typography is separate (`O-08` gate).

### 3.1 Typography Tokens (`v0.1`, logical units before OS text scaling)

| Token | Size | Line Height | Weight | Lock Status |
|---|---:|---:|---:|---|
| `Display` | 32 | 40 | 600 | Baseline |
| `Heading 1` | 28 | 36 | 600 | Baseline |
| `Heading 2` | 24 | 32 | 600 | Baseline |
| `Heading 3` | 20 | 28 | 600 | Baseline |
| `Title` | 18 | 26 | 600 | Baseline |
| `Body` | **15** | 22 | **400** | **Size `15` & weights `400/500/600` LOCKED** |
| `Body Small` | 14 | 20 | 400 | Baseline |
| `Label` | 14 | 20 | **500** | Weight `500` LOCKED |
| `Caption` | 12 | 18 | 400 | Baseline (never for primary reading content) |

### 3.2 Iconography Tokens (`v0.1`)

| Token | Value | Notes |
|---|---|---|
| `icon.library` | `Lucide` + native system icons | Shared + platform navigation/actions |
| `icon.grid` | `24 × 24` | Base optical grid |
| `icon.stroke` | `2.0` | **LOCKED** |
| `icon.inline` | `16` | Inline text/badge icon |
| `icon.action` | `20` | Compact button/chip icon |
| `icon.standard` | `24` | Default UI & nav icon |
| `icon.emphasized` | `28` | Floating Agent / feature header |
| `icon.feature` | `32` | Empty state / hero icon |
| `icon.default` | `Outline` | Unselected state |
| `icon.selected` | `Filled` (when compatible) | Never force-fill arbitrary paths; pair with accent + label |

---

## 4. Spacing, Layout & Shape

### 4.1 Spacing Tokens (`v0.1`, `4pt` base / `8pt` rhythm)

| Token | Logical Units | Role |
|---|---:|---|
| `space.0` | 0 | No gap |
| `space.1` | 4 | Micro-spacing |
| `space.2` | 8 | Icon / text gap |
| `space.3` | 12 | Related elements |
| `space.4` | 16 | Component padding |
| `space.5` | 20 | Content margin |
| `space.6` | 24 | Content groups |
| `space.8` | 32 | Sections |
| `space.10` | 40 | Major sections |
| `space.12` | 48 | Large separation |
| `space.16` | 64 | Empty state |

### 4.2 Layout & Density Tokens (`v0.1`)

| Available Safe Width | Base Horizontal Margin |
|---|---:|
| `< 360` | 16 |
| `360–399` | 20 |
| `400–599` | 24 |
| `>= 600` | 32 |

- **Max Reading Width:** `720` logical units for single-column reading areas.
- **Density Presets:** `Compact` (`12` padding / `8` gap), `Balanced` (`16` / `12`), `Spacious` (`24` / `16` — default).

### 4.3 Shape Tokens (`v0.1` + `Option C` / `wireframe-v2.1` Alignment)

| Token | Value | Role |
|---|---:|---|
| `radius.none` | 0 | Flat |
| `radius.xs` | 4 | Indicator |
| `radius.sm` | 8 | Tags |
| `radius.md` | 12 | Small container & Text Input (`wireframe-v2.1` / `DESIGN_HANDOFF.md`) |
| `radius.lg` | **16** | **Card & CTA Button (LOCKED)**; Page 14 also proposed `16` for inputs |
| `radius.xl` | 20 | Large container |
| `radius.pill` | 22 | Bottom navigation pill (`wireframe-v2.1` / `DESIGN_HANDOFF.md`) |
| `radius.2xl` | 24 | Floating glass container |
| `radius.3xl` | 32 | Large rounded surface |
| `radius.full` | 9999 | Avatar, circular FAB, pill |

---

## 5. Component Size, Surface, Elevation & Material Tokens

### 5.1 Component Size Tokens (`v0.1`)

| Component | iOS (pt) | Android (dp) | Lock Status |
|---|---:|---:|---|
| `Minimum touch target` | **44** | **48** | **LOCKED** |
| `Icon button target` | **44** | **48** | **LOCKED** |
| `Primary button` | 52 | 52 | Baseline (min `>= 44/48`) |
| `Secondary button` | 48 | 48 | Baseline |
| `Text field` | 56 | 56 | Baseline |
| `Search field` | 48 | 48 | Baseline |
| `List row minimum` | 56 | 56 | Baseline |
| `Divider` | 1 | 1 | Baseline |

### 5.2 Surface, Elevation & Frosted Glass Material Tokens (`v0.1`)

| Token | Light | Dark | Notes |
|---|---|---|---|
| `surface.canvas` / `surface.flat` | `#FFFFFF` | `#000000` | Continuous chat / list canvas |
| `surface.content` | `#FAFAFA` (Option C) | `#14151C` (Option C) | Independent cards (Page 14: `#FFFFFF` / `#14151A`) |
| `surface.grouped` | `#F3F4F6` | `#1C1E24` | Grouped background |
| `surface.elevated` / `surface.overlay` | `#FFFFFF` | `#22252B` | Floating / modal solid surface |
| `elevation.flat` | `0 / 0 / 0%` | `0 / 0 / 0%` | **Mandatory for all Cards & Buttons** |
| `elevation.raised` | `y:4, blur:12, 8%` | Tonal + border | Optional Light floating only |
| `elevation.floating` | `y:8, blur:24, 12%` | Tonal + border | Optional Light floating only |
| `elevation.modal` | `y:12, blur:32, 16%` | Tonal + border + scrim | Optional Light modal only |
| `glass.base` | `surface.elevated` | `surface.elevated` | Navigation & floating controls ONLY |
| `glass.brandMix` | `5% brand.primary` | `5% brand.primary` | Subtle brand tint on glass |
| `glass.opacity` | `88%` | `88%` | Never `100%` (would hide backdrop) |
| `glass.blur` | `16` | `16` | Design reference (blur `40` rejected) |
| `glass.border` | `1` / `border.subtle` | `1` / `border.subtle` | Hairline border |
| `glass.radius` | `radius.2xl (24)` | `radius.2xl (24)` | Or `22` pill per `wireframe-v2.1` |
| `glass.fallback` | `surface.elevated` (opaque) | `surface.elevated` (opaque) | Auto-enabled on Reduce Transparency / contrast / perf |
| `scrim.opacity` | `32%` black | `56%` black | Modal backdrop scrim |

---

## 6. Motion, Agent Nav & Theme Policy Tokens

### 6.1 Motion & Skeleton Tokens (`v0.1`)

| Token | Duration | Role |
|---|---:|---|
| `motion.instant` | `0 ms` | Instant / OS Reduce Motion |
| `motion.quick` | `100 ms` | State feedback |
| `motion.fast` | `150 ms` | Icon / selected state |
| `motion.normal` | `200 ms` | Component state (`180 ms` in `AzyncComponentTokens`) |
| `motion.medium` | `250 ms` | Expand / collapse |
| `motion.slow` | `350 ms` | Complex custom layout |
| `motion.batchFade` | `150 ms` | Newly loaded item batch only |
| `motion.skeletonCycle` | `1200 ms` | Neutral opacity pulse (`0.65 -> 1.0`, `ease-in-out`, starts after `200 ms` delay; static under Reduce Motion) |

### 6.2 Floating Agent Navigation Tokens

| Token | Page 14/15 Baseline | `wireframe-v2.1` / `S01-02` Implementation |
|---|---|---|
| `agentNav.position` | Center (slot 3 of 5) | Center (slot 3 of 5) |
| `agentNav.size` | `64` logical units | `54` logical units |
| `agentNav.iconSize` | `28` | `48` avatar inside `54` orb |
| `agentNav.radius` | `radius.full` | `radius.full` (circle) |
| `agentNav.overlap` | `24` | `-24` offset |
| `agentNav.background` | `brand.primary` | Must reconcile `#222330` vs `brand.primary` in `S01-05` |
| `agentNav.foreground` | `brand.onPrimary` | Page 22 Robot Mascot (`agent_robot_mascot.png`) |
| `agentNav.feedback` | iOS highlight / Android ripple | InkWell (reconcile iOS highlight in `S01-05`) |

### 6.3 Theme & Accessibility Policy Tokens

| Policy Token | Value |
|---|---|
| `appearance.default` | `System` |
| `appearance.options` | `System / Light / Dark` |
| `appearance.persistence` | Per device (not synced to account) |
| `appearance.transition` | Immediate, zero decorative crossfade |
| `appearance.brand` | Fixed (no Material You dynamic wallpaper color) |
| `accessibility.textScale` | OS (`1.0x` to max) |
| `accessibility.reduceMotion` | OS |
| `accessibility.increaseContrast` | OS when supported |
| `material.fallback` | Automatic solid (`surface.elevated`) |
