---
name: "Swiss International Style System"
rounded: "0px"
colors:
  paper: "#FFFFFF"
  ink: "#111111"
  signal_red: "#E62314"
  grid_tint: "rgba(230,35,20,0.08)"
typography:
  display: { family: "Helvetica Neue / Inter Tight / Arial", weights: [700, 800] }
  body: { family: "Helvetica Neue / Inter / Arial", weights: [400, 500] }
  label: { family: "IBM Plex Mono / SFMono-Regular", weights: [400, 500] }
spacing: "8px base unit; 24px desktop column gutters; 12 columns desktop, 4 columns tablet, single-column stacking mobile."
radius: "0px"
---

# Swiss International Style Design System

## Overview

An objective, grid-led visual language inspired by mid-century Zurich typography and applied
entirely with original rules for Vibe Kit. Layouts are flush-left and ragged-right, asymmetric
by design, and rely on scale, alignment, and negative space instead of decorative effects.

## Color rules

- **Paper `#FFFFFF`** — primary canvas and reversed text on dark or red blocks.
- **Ink `#111111`** — body copy, headlines, hairline rules, primary buttons, and footer blocks.
- **Signal Red `#E62314`** — reserved for focal accents: active indicators, section indices,
  primary links on hover, geometric motion blocks, and one hero word. Never use red for large
  background fills on text-heavy sections unless text is reversed to pure white.
- **Grid Tint `rgba(230,35,20,0.08)`** — overlay guide columns only, never component fills.

## Typography

- Display headings: Helvetica-class neo-grotesque, weight 700–800, tight tracking `-0.035em`
  to `-0.055em`, line-height `0.84`–`1.05`.
- Body text: same grotesque family at weight 400, `16px`–`18px`, line-height `1.45`–`1.55`,
  maximum measure `60ch`, left-aligned with no justification.
- Labels and metadata: monospace uppercase at `11px`–`12px` with `0.04em`–`0.06em` tracking
  and tabular numerals (`font-variant-numeric: tabular-nums`).

## Grid, spacing, and layout

- 8px spacing base unit; section vertical rhythm `48px`–`96px` on desktop, `32px`–`56px` on mobile.
- Desktop uses an explicit 12-column grid with `24px` gutters and `max-width: 1320px`; at tablet
  widths stack paired columns and let cards span full width on mobile (`<= 640px`).
- Hairlines are `1px` solid Ink at full strength for major boundaries and 20% opacity for rows.

## Shape, elevation, and motion

- Global `border-radius: 0px` on every button, input, card, and focus ring.
- Elevation is expressed with borders and flat color contrast — no soft drop shadows or gradients.
- Transitions use `cubic-bezier(0.22, 1, 0.36, 1)` at `150ms`–`600ms` for geometric slides and
  direct color swaps (`linear` `150ms`) on hover.
- Respect `prefers-reduced-motion: reduce` by removing slide transitions and smooth scrolling.
