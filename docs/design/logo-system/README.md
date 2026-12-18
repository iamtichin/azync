# Azync Brand & Logo System (`v1.2` — Official Approved Design Asset)

- **Status:** **`OFFICIAL / ACCEPTED`** — Approved by Human Owner on `2026-12-17T13:59+07:00` (Asia/Saigon) as the canonical vector AZ brand mark and logo system for Azync product UI, Android launcher icons, splash/onboarding, and engineering handoff (`O-08` brand mark slice).
- **Master Mark:** **Option C — Crisp Sharp Geometric** (reconstructed geometrically from the Page 22 AZ crest monogram with flush horizontal top/bottom baselines, uniform `25.6°` italic slant, equal `54u` horizontal bar weights, parallel `14u` cut gaps, ratio `1.54:1`, and crisp `R=3.5` outer corners).
- **Authority & Remaining `REL-01` Scope:** Governed alongside [DESIGN_HANDOFF.md](../DESIGN_HANDOFF.md) (*Modern Intelligence* · *Design Foundation v1.0 / Brand v1.2*) and [OPEN_DECISIONS.md](../../decisions/OPEN_DECISIONS.md). Final CV PDF production template layouts/revision caps (`O-08` document slice) and Google Play store-release compliance packaging (`BRAND-01..12` at `REL-01`) remain separate downstream gates.

## Files

| Folder | File | Use |
|---|---|---|
| `01-monogram/` | `azync-mark-tight-{violet,white,graphite,accent}.svg` | Mark only, tight viewBox `371.33×242` |
| `01-monogram/` | `azync-mark-square-{violet,white,graphite,accent}.svg` | Mark centered in `512×512` |
| `02-app-icons/` | `azync-squircle-{violet,light,amoled,mono-dark}.svg` | App badge (`512×512`, `rx=112`) |
| `02-app-icons/` | `azync-adaptive-{bg,fg}.svg` | Android adaptive `108dp`; fg mark `48dp` wide, inside `66dp` safe circle |
| `02-app-icons/` | `azync-favicon-32.svg` | Favicon |
| `03-lockups/` | `azync-lockup-horizontal-{light,dark,compact-light,compact-dark,mono-dark,mono-light}.svg` | Badge + wordmark (+ tagline) |
| `03-lockups/` | `azync-lockup-stacked-{light,dark}.svg` | `E03` Welcome / splash |
| `03-lockups/` | `azync-wordmark-{dark,light}.svg` | Wordmark only |

## Color tokens

| Token | Hex |
|---|---|
| Brand violet | `#6F2FE2` |
| Soft violet (dark accent) | `#B065FB` |
| Graphite 900 | `#222330` |
| Light surface / border | `#FFFFFF` / `#DEDFE2` |
| AMOLED / dark card / dark border | `#000000` / `#14151C` / `#2D2D3B` |

## Rules

- AZ brand mark: launcher icon, splash, auth screens, app bar. Robot mascot (Page 22 PNG): Agent identity only (`A01` center tab, `E03D`).
- Clear space `x = 0.5 × mark height`; min sizes: mark 24px, lockup 120px.
- No shadows, glow, gradients, strokes, stretching, or changing slant/gaps.

## Known limits

- Wordmark `Azync` is live text using `Be Vietnam Pro` with `Segoe UI` fallback; convert to outlines once the font is bundled/licensed.
- Mark is a geometric reconstruction, not a byte-exact trace of the original raster.
