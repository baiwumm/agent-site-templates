# Atelier Mask — Editorial Line Reveal Motion

A typography-first motion specimen: oversized serif lines rise out of `overflow: hidden`
masks with staggered timing, paired with a hairline rule draw and subtle caption fade-ups.

## What it does

- Renders a multi-line editorial headline inside per-line mask wrappers.
- Three copy presets (**Launch**, **Quote**, **Studio**) and a live textarea (one line per
  entry, up to 4 lines) to test custom headlines.
- Stagger (`0`–`180ms`) and duration (`350`–`1600ms`) sliders plus three easing curves
  (**Silk**, **Snap**, **Soft**).
- A 12-column grid overlay toggle and a Replay button with a live status readout.

## Run it

Static files only — open `index.html` or build via
`npm run build -- --slug motion/editorial-line-reveal` from the repository root.
Live demo: `https://vibe.baiwumm.com/motion/editorial-line-reveal/`.

## Assets and credit

Original HTML, CSS, and JavaScript, MIT licensed. Uses local system serif/sans/mono font
stacks with no external requests.

## Known limits

Overshoot in the **Snap** curve is bounded by the line mask overflow; very long unbroken
strings wrap inside the mask via `overflow-wrap: break-word`. Under
`prefers-reduced-motion: reduce`, transitions are skipped and text appears immediately.
