# Build brief — Atelier Mask Editorial Line Reveal Motion

Create a static, dependency-free kinetic typography specimen page that demonstrates a
line-by-line editorial mask reveal and lets a designer tune timing live.

## Goal and layout

Two-column layout on desktop (stage on the left, control panel on the right, collapsing to
one column below 900px) inside a warm-paper sheet (#f6f3ec) with a top masthead (brand,
specimen label, live status readout). The stage is an off-white bordered canvas with a
top-left issue label, top-right grid-overlay button, and centered headline block.

## Visual details

- Headline in local serif stack ("Iowan Old Style", Georgia, "Times New Roman"), tight
  tracking (-0.035em), line-height ~0.98, responsive size clamp(44px, 5.8vw, 88px).
- Each line is wrapped in `.line-mask` (display block, overflow hidden) and `.line-inner`
  (translateY(115%) when hidden, 0 when `.is-revealed` is applied to the container).
- Terracotta accent (#c24127) for the kicker eyebrow, active controls, and Replay button;
  1px ink rule line below the headline draws from scaleX(0) to scaleX(1) with a 160ms delay.
- Control panel has a crisp 1px ink border and offset shadow (`8px 8px 0`), containing
  copy presets (Launch / Quote / Studio), a textarea for custom lines (max 4 non-empty
  lines), Stagger and Duration range sliders with mono readouts, easing curve chips
  (Silk `cubic-bezier(0.16,1,0.3,1)`, Snap `cubic-bezier(0.22,1.25,0.36,1)`, Soft
  `cubic-bezier(0.33,1,0.68,1)`), and the Replay button.
- Optional 12-column overlay grid inside the stage tinted at low red opacity, toggled via
  button `aria-pressed` and opacity transition.

## Interactions and constraints

1. Changing copy preset, custom text, or easing curve rebuilds or re-times the lines and
   replays the reveal reliably (clear inline transition delays and force reflow before
   re-adding `.is-revealed`).
2. Status readout cycles `Revealing…` → `Revealed` after duration + stagger; under reduced
   motion it reports `Reduced motion` and applies final positions immediately.
3. Pure static HTML/CSS/JS with relative paths, semantic HTML (`main`, `section`, `aside`,
   real `<h2>` screen-reader heading for the preview region), keyboard-visible focus rings,
   and no external fonts or scripts.
4. No console errors or horizontal overflow at 1440, 768, and 390 px; must respect
   `prefers-reduced-motion: reduce` via media query and `matchMedia` listener.

## Acceptance checks

- All preset buttons, custom text input, sliders, curve buttons, grid toggle, and Replay
  work by keyboard and mouse.
- Clean render with zero console/network errors at all three required widths.
