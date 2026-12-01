# Design tokens: Imported Vitamins redesign

The values used in `frontend/assets/css/*.css`. The CSS custom properties are listed where they exist.

## Colours

| Token | Hex | Used for |
|---|---|---|
| Brand green | `#627F3A` | primary buttons, active chips, links, focus accents |
| Deep green | `#3E5424` | hover state of primary buttons, focus outline, dark text on light green |
| Leaf green | `#82A040` | secondary accents, icons |
| Light green (mist) | `#F2F6EA` | section backgrounds (Shop by category), selected chips, info cards |
| Tile grey | `#F4F5F1` | image tiles on the product page, light panels |
| Card | `#FFFFFF` with border `#E3E7DF` | product cards (white on every background) |
| Line | `#E3E7E1` / `#D7DDD2` | dividers / input and button borders |
| Text | `#1C1C1C` | headings and body text |
| Muted text (`--muted`) | `#545D52` | size lines, captions. Contrast is 6.9:1 on white and 6.3:1 on `#F2F6EA`, which passes WCAG AA |
| Sale red | `#C8372C` | sale badges, sale prices (5.2:1 on white, 4.6:1 on `#FDECEA`) |
| Sale chip | text `#B5342A` on `#FDECEA` | "70% off · Exp Dec 2026" chip (5.3:1) |
| WhatsApp green | `#1FA855` | WhatsApp buttons |
| Footer | `#232323` | footer background (white text, green accents) |
| Warning panel | `#FFF8EC`, border `#F1DFBD` | product warnings |

## Type

Both fonts are self-hosted as `.woff2` with `font-display: swap`, latin subset (`frontend/assets/fonts/`). Licence: SIL Open Font License 1.1.

| Role | Font | Weight | Size (desktop / phone) |
|---|---|---|---|
| Body and UI (`--font-ui`) | Poppins | 400, 500, 600, 700, 800 | body 15–16 px, small 12–13.5 px |
| Display headings (`--font-display`) | Antonio | 700, uppercase | — |
| Home hero H1 | Antonio | 700 | clamp(2.6rem, 4.6vw, 4.6rem) / clamp(2rem, 10vw, 2.7rem) |
| Section heading (h2) | Antonio | 700 | 40 px / 30 px |
| Product title (h1) | Antonio | 700 | clamp(40px, 4.4vw, 62px) / 40 px |
| Product card name | Poppins | 500 | 15 px / 13.5 px |
| Price | Poppins | 700–800 | card 16 px, product page 34 px / 29 px |
| Buttons | Poppins | 600–700 | 14–15.5 px |

## Spacing, size and shape

| Token | Value |
|---|---|
| Content width (`--wrap`) | 1200 px, side padding 20 px (16 px on phones) |
| Section padding | 88 px desktop, 56 px phone |
| Grid gaps | 20 px (cards), 10 px (phone) |
| Radius | pill buttons and chips 999 px; cards 14 px; panels 20–24 px; inputs 12 px |
| Button height | 52–56 px (primary), 44–46 px (secondary); tap targets are at least 44 × 44 px |
| Bottom navigation height (`--bn`) | 64 px plus `env(safe-area-inset-bottom)`. Floating bars use `bottom: calc(var(--bn) + …)` |
| Focus | 2.5 px `#3E5424` outline, 3 px offset, on every link, button and field (`:focus-visible`) |

## Breakpoints (max-width)

| Width | What changes |
|---|---|
| 1100 px | product page buy box gets tighter |
| 1000 px | category grid goes to 4 columns; footer goes to 2 columns |
| 900 px | product page becomes one column; reviews stack |
| **860 px** | **main mobile switch**: header collapses, the bottom navigation appears, the sticky buy bar appears |
| **700 px** | **phone layouts**: 2-column product grid, 8 categories plus "View all", the offer popup becomes a bottom sheet, hero text sizes |
| 640 px | footer columns |
| 480 px | filter drawer goes full width |
| 380 px | expiry chips go to 2 columns |
