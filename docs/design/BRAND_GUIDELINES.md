# Azync Brand Guidelines and Asset Specification

- **Status:** Canonical Brand Specification — **Reconciled (`v1.2` Option C)**
- **Authority:** Synthesized from Space Pages `22`, `23`, `24` (`Brand Guidelines v1.1`) and explicitly reconciled with the newer owner-approved **[Option C Logo System v1.2](logo-system/README.md)** (`ACCEPTED` `2026-12-17T13:59+07:00`, `O-08` brand mark slice).
- **Sources:**
  - [Option C Logo System v1.2](logo-system/README.md) (`docs/design/logo-system/{01-monogram,02-app-icons,03-lockups}/`)
  - [Page 22 — Azync Brand Strategy & Visual Identity](../sources/ai-career-agent-research-development/pages/22-azync-brand-strategy-visual-identity.md)
  - [Page 23 — Azync Brand Guidelines & Asset Specification](../sources/ai-career-agent-research-development/pages/23-azync-brand-guidelines-asset-specification.md)
  - [Page 24 — Azync Brand Production & Agent Handoff](../sources/ai-career-agent-research-development/pages/24-azync-brand-production-agent-handoff.md)

---

## 1. Brand Strategy & Identity

| Attribute | Locked Value |
|---|---|
| **Brand Name** | `Azync` (Title Case; never add a trailing period) |
| **Product Descriptor** | `AI Career Agent` |
| **Tagline** | `Your career, in sync.` |
| **Meaning** | `Async + Sync`: proactive background discovery (within explicit permission/schedule) synced with user profile and career opportunities |
| **Positioning** | AI-powered Career Workspace for IT Intern/Fresher in Vietnam (never positioned as a generic chatbot; never promises job placement or auto-applying) |
| **Art Direction** | *Productivity Intelligence + Forward Movement* |
| **Personality** | Professional, Intelligent, Proactive, Minimal |

---

## 2. Master Brand Mark (`Option C v1.2` — Approved `2026-12-17`)

The owner-approved **Option C — Crisp Sharp Geometric** AZ Monogram in [logo-system/README.md](logo-system/README.md) fulfills the `Page 22–24` *AZ Fusion* vector production step for the brand mark:

- **Geometry:** 3-path geometric AZ monogram (`viewBox 371.33 × 242.0`, ratio `1.54:1`, uniform `25.6°` italic slant, equal `54u` horizontal bar weights, parallel `14u` cut gaps, crisp `R=3.5` outer corners).
- **25 Official SVG Masters:**
  - `01-monogram/`: `azync-mark-tight-{violet,white,graphite,accent}.svg`, `azync-mark-square-{violet,white,graphite,accent}.svg`
  - `02-app-icons/`: `azync-squircle-{violet,light,amoled,mono-dark}.svg` (`512×512`, `rx=112`), `azync-adaptive-{bg,fg}.svg`, `azync-favicon-32.svg`
  - `03-lockups/`: `azync-lockup-horizontal-{light,dark,compact-light,compact-dark,mono-dark,mono-light}.svg`, `azync-lockup-stacked-{light,dark}.svg`, `azync-wordmark-{dark,light}.svg`
- **Clear Space & Minimum Sizes:**
  - Clear space: `x = 0.5 × mark height` on all sides.
  - Minimum sizes: `24px` for standalone mark, `120px` for horizontal lockup.
- **Wordmark Known Limit:** Wordmark `Azync` in `03-lockups/` uses `Be Vietnam Pro` live text (SemiBold/Bold, tight tracking) with `Segoe UI` fallback; convert to outlined SVG paths for final print/store packaging at `REL-01`.

---

## 3. Color Reconciliation (`Page 22–24 v1.1` -> `Option C v1.2`)

The `2026-12-17` owner approval of `Option C v1.2` supersedes the `Page 23` `v0.1` baseline palette (`#6945B5`, `#C4B5FD`, `#22252B`, `#191B20`, `#F5F6F8`):

| Brand Token | Official `Option C v1.2` HEX | Superseded `Page 23 v0.1` | Usage |
|---|---|---|---|
| **Brand Violet** | **`#6F2FE2`** | `#6945B5` | Light brand accent, squircle violet badge, Android adaptive launcher background, Robot crest |
| **Soft Violet (Dark Accent)** | **`#B065FB`** | `#C4B5FD` | Dark-mode brand accent, AMOLED squircle mark, Robot eyes |
| **Visor Graphite (900)** | **`#222330`** | `#22252B` / `#191B20` | Light primary ink, mono-dark squircle, Robot visor |
| **Light Surface / Border** | **`#FFFFFF`** / **`#DEDFE2`** | `#FFFFFF` / `#E4E6EA` | Light base & hairline border |
| **AMOLED / Dark Card / Dark Border** | **`#000000`** / **`#14151C`** / **`#2D2D3B`** | `#000000` / `#14151A` / `#30343C` | Dark base, dark card/badge, dark hairline border |
| **Robot Shell** | **`#FCFCFC`** | `#FCFCFC` | Approved Page 22 Robot Mascot outer shell |

---

## 4. Strict Surface Separation (`BRAND-07`): Brand Mark vs. Robot Mascot

Never mix the two visual asset families:

| Surface Context | Required Asset | Prohibited |
|---|---|---|
| **Launcher icon, Splash screen, Auth (`LS-E01`, `LS-E02`, `LS-E04`), Welcome Hero (`LS-E03`), Root Top Bar** | **Option C AZ Brand Mark / Squircle / Lockup** | Do NOT use the Robot Mascot on launcher, auth, or top bar. |
| **Center Floating `Agent` Tab (`LS-A01`), `E03D` (*Meet your Agent*), Agent Chat Avatar** | **Approved Page 22 Robot Mascot** (`#FCFCFC` shell, `#222330` visor, `#B065FB` eyes, `#6F2FE2` crest, white AZ monogram) | Do NOT substitute the standalone AZ Fusion mark, generic bot icons, or redraw the robot. |

- **Static Logo Rule (`BRAND-08`):** Never spin, pulse, recolor, or animate either the AZ Mark or Robot Mascot to indicate loading/running/failed states. Render status indicators separately.
- **No Mascot Gamification:** No full-body character, mascot gameplay, or decorative character animations.

---

## 5. Platform Asset Specifications

- **Android Adaptive Launcher (`108×108 dp`):**
  - Background: solid `#6F2FE2` (`azync-adaptive-bg`).
  - Foreground: white AZ monogram `48dp` wide centered inside the `66dp` safe zone (`azync-adaptive-fg`).
  - Monochrome layer (Android 13+ themed icons): required in `mipmap-anydpi-v26/ic_launcher.xml` (`BRAND-09`).
- **iOS Layered Icon (`1024×1024` reference):** Foreground AZ mark + background supporting Default/Dark/Clear/Tinted; never pre-bake Liquid Glass or corner masks.
- **`REL-01` Store & Notification Assets (Pending):** Google Play `512×512` PNG (no pre-rounding/shadow), monochrome Android notification small icon, and final CV PDF brand templates (`O-08` document slice).

---

## 6. Coding Agent Brand Rules (`BRAND-01`–`BRAND-12`)

| ID | Rule | Reconciliation / Current Status |
|---|---|---|
| `BRAND-01` | Use only approved brand assets for production | Option C SVGs + pure-vector `AzyncBrandMark` + `agent_robot_mascot.png` approved for Sprint 01+. |
| `BRAND-02` | Never redraw or alter Master Symbol geometry | Use exact `371.33×242.0` 3-path geometry from `logo-system/`. |
| `BRAND-03` | Never build the wordmark from a raw `Text` widget | Known interim `shortcut` in `AzyncHorizontalLockup` / `AzyncStackedHeroLockup` until outlined SVG wordmark conversion (`REL-01`). |
| `BRAND-04` | Preserve aspect ratio (`1.54:1` mark, `1:1` squircle) | Enforced in `AzyncBrandMark` & `AzyncSquircleBadge`. |
| `BRAND-05` | Use only approved variant & semantic colors | `#6F2FE2` / `#B065FB` / `#222330` / `#FFFFFF` / `#000000`. |
| `BRAND-06` | No gradients, glow, drop shadows, or arbitrary strokes | Enforced (`elevation: 0`, flat fills). |
| `BRAND-07` | Strictly separate AZ Master Mark and Robot Agent Glyph | Enforced per Section 4 above. |
| `BRAND-08` | Never turn logo/mascot into a loading/status indicator | Status text/spinner kept separate from logo/mascot. |
| `BRAND-09` | Respect OS launcher masks, themes, and adaptive layers | Android `108dp` adaptive XML present; `<monochrome>` layer flagged for `S01-05`. |
| `BRAND-10` | Provide Vietnamese semantics, selected state, and accessible targets | `Biểu tượng Azync` / `Trợ lý AI Azync` + `>= 48dp / 44pt` targets. |
| `BRAND-11` | Centralize assets and manifest | `docs/design/logo-system/` + `apps/mobile/lib/core/brand/`. |
| `BRAND-12` | Version, changelog, and owner approval for any brand change | Tracked in `logo-system/README.md` & `OPEN_DECISIONS.md`. |

---

## 7. Downstream `REL-01` Gates

The following remain explicitly `PENDING` at `REL-01` (do not claim cleared):
1. Trademark, WIPO Global Brand Database, Vietnam IP, domain, and app store name/visual similarity clearance.
2. Outlined SVG wordmark export and `Be Vietnam Pro` font license attribution packaging.
3. Final CV PDF brand templates and revision limits (`O-08` document slice).
4. Google Play `512×512` store icon and Android notification monochrome small icon packaging.
