# Swiss International Style — Grid & Grotesque System

A live design-system specimen and exportable token package for Swiss International Style:
strict 12-column structure, neo-grotesque type, paper/ink/signal-red palette, zero radii.

## What's included

- **Live specimen page** (`index.html`, `styles.css`, `app.js`): hero, color swatches
  (click to copy), type scale, UI primitives, invert block, and a geometric motion demo.
- **`DESIGN.md`**: original color, typography, spacing, shape, and motion rules ready to feed
  to a coding agent or design tool.
- **`tokens.json`**: structured design tokens in a W3C DTCG-like `$value`/`$type` format plus
  font, spacing, radius, and motion groups.

## Run it

Static files only — open `index.html` or run `npm run build -- --slug styles/swiss` from the
repo root. Live demo: `https://vibe.baiwumm.com/styles/swiss/`.

Press `G` (when not typing in a field) or click `Grid [G]` to toggle the 12-column overlay;
use the header buttons to download `DESIGN.md` and `tokens.json` directly.

## Assets and credit

All layout code, copy, DESIGN.md, and tokens in this folder are original Vibe Kit work,
released under MIT. Uses local Helvetica-class and monospace system font stacks (no font
files or external requests).

## Known limits

Typography metrics vary slightly by platform depending on which grotesque font is locally
installed. The motion demo's desktop track uses a responsive width calculation that falls
back to a margin-based slide below 900px.
