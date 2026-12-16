# Azync Brand & Logo System (`v1.2`, Option C master)

Master mark: **Option C — Crisp Sharp Geometric** (owner-approved 2026-12-17). Rebuilt geometrically (not auto-traced) from the AZ monogram in the Page 22 crest reference, with flush top/bottom baselines, one uniform slant (`25.6°`), equal bar weights and parallel cut gaps. Ratio `1.54:1`, corner radius `3.5`.

Aligned with [DESIGN_HANDOFF.md](../DESIGN_HANDOFF.md) (Modern Intelligence). Formal licensing / store sign-off (`BRAND-01..12`, `O-08`) stays gated at `REL-01`.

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
