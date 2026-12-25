# Build brief — ChromaGrid, interactive colour palette contrast lab

> **Where this brief comes from.** The first draft of this template was generated with a coding
> agent from a prompt copied from a commercial template gallery. That prompt is **not** part of
> this repository: its licence does not allow redistribution, and the repository's
> [licensing policy](../../../docs/licensing.md) forbids committing it. The text below was written
> afterwards, in this repository's own words, from the finished implementation, so another agent
> can rebuild the template without the third-party prompt. The build history is recorded in
> `README.md`.

## What to build

A single-page colour and accessibility workbench called **ChromaGrid** for design engineers,
product designers and frontend teams who maintain an accessible palette. It opens straight onto a
generated 11-step colour ramp and lets a visitor do four things without leaving the page: reshape
that ramp with a handful of curve controls, check every step against every other with real WCAG 2.1
maths, see how the ramp looks to observers with colour-vision deficiency, and export it as design
tokens.

The tone is Swiss editorial technical precision: a neutral monochrome chrome, hairline rules, a
visible 8px rhythm and small monospace labels, so the user's live colour scale is the only vivid
thing on screen. Nothing about the tool is decorative or simulated — every hex code, ratio and
graph is computed from the current parameters while the sliders move.

Everything brand-specific lives in `src/content.ts`: the product name, every label and hint, the
five starter presets, the specimen product's copy and the footer link. When the brand changes,
rewrite that file; the layout and interaction model must survive the swap untouched.

## Stack and setup

- Vite 8 + React 19 + TypeScript (strict); `npm run build` = `tsc --noEmit && vite build` → `dist/`.
  Configure Vite with `base: './'`, `build.sourcemap: false`, outDir `dist` so the demo works from
  a repository sub-path.
- Tailwind CSS 4 through `@tailwindcss/vite` with `@import 'tailwindcss'` in `src/index.css`;
  define the chrome palette, fonts, the one shadow, a `wide` breakpoint (1400px) and the keyframes
  as `@theme` tokens. The ramp itself is not a Tailwind token: it is injected at runtime as the
  custom properties `--s50` … `--s950` on the app root and consumed with `bg-(--s600)`-style
  utilities so it can change on every frame.
- Fonts via Fontsource, imported from `src/fonts.ts` in the entry:
  `@fontsource-variable/space-grotesk`, `@fontsource-variable/inter`,
  `@fontsource-variable/jetbrains-mono`. No CDN, no external font requests.
- `lucide-react` for ten icons: Eye, Copy, Check, Download, Sliders, ShieldCheck, Bookmark,
  RotateCcw, X, CircleCheck. `currentColor`, 14–20px, `aria-hidden` on all of them.
- No router, no state library, no motion library. React state covers exactly: ramp parameters,
  colour-vision mode, pinned pair, matrix filter, export tab and the saved-palette list.

## Colour maths (all in `src/lib/color/`, plain TypeScript)

- **OKLCH → sRGB.** OKLCH → Oklab → linear sRGB with Ottosson's published matrices, then the
  sRGB piecewise transfer curve. A colour that leaves the sRGB gamut keeps its lightness and hue
  while chroma is binary-searched down to the gamut edge (`fitGamut`, 18 iterations); such a step
  is flagged `clamped`.
- **WCAG 2.1 contrast.** Relative luminance `0.2126 R + 0.7152 G + 0.0722 B` from linear channels;
  ratio `(L1 + 0.05) / (L2 + 0.05)`, lighter colour first. Thresholds: 4.5 (AA), 7 (AAA), 3 (large
  text and UI). Ratios are always computed from the true 8-bit colour.
- **Ramp generation.** Eleven steps 50 … 950. With `t` from 0 to 1 across the ramp:
  `L = 0.975 − spread · t^0.9`; chroma = `peakChroma · (0.14 + 0.86 · sin(πt)^1.3)`, a hump that
  peaks at step 500; `H = hue + shift · (t − 0.5) · 2`. Slider ranges: hue 0–360° step 1, chroma
  0–0.30 step 0.005, spread 0.40–0.80 step 0.01, shift −30°–+30° step 1.
- **Colour-vision simulation**, applied in linear RGB:
  - Protanopia and deuteranopia follow Viénot, Brettel & Mollon (1999): convert to Smith–Pokorny
    cone fundamentals with the paper's RGB→LMS matrix, replace the missing cone's response by its
    projection on the reduced plane (`L' = 2.02344 M − 2.52581 S` for protanopia,
    `M' = 0.494207 L + 1.24827 S` for deuteranopia), convert back with the inverse matrix. White
    and neutral greys stay fixed.
  - Tritanopia uses the severity-1.0 matrix of Machado, Oliveira & Fernandes (2009). (Viénot et
    al. do not define tritanopia, and the single-matrix shortcut copied around the web shifts the
    white point, which tints neutral greys.)
  - Mono keeps only WCAG relative luminance.
- **What the simulation touches.** It changes what is *displayed*: ramp swatches, graph dots,
  matrix cells, specimen, status colours and slider tracks. It never changes a ratio, a grade or
  an export. The pair inspector additionally reports the ratio the *simulated* pair reaches.

## Design

### Colours (the chrome only — the ramp is the user's)

| Token | Value | Used for |
| --- | --- | --- |
| paper | `#FAFAFA` | page canvas, under a faint 24px drafting grid |
| panel | `#FFFFFF` | every studio card |
| ink / ink-soft | `#0A0A0C` / `#3F3F46` | headings, primary buttons, borders |
| muted / faint | `#62626A` / `#A1A1AA` | secondary copy, axis labels |
| hairline / wash | `#E4E4E7` / `#F4F4F5` | 1px rules, quiet fills |
| pass / pass-soft | `#059669` / `#ECFDF5` | passing pills and bars |
| fail / fail-soft | `#E11D48` / `#FFF1F2` | failing pills and bars |

### Typography

- Space Grotesk Variable (display): wordmark, section names, the big ratio, specimen headings.
- Inter Variable (body): labels, controls, specimen copy.
- JetBrains Mono Variable: step numbers, hex codes, OKLCH coordinates, ratios, code, small
  uppercase section labels at 12px with 0.08em tracking.

### Layout, radius, motion

- 8px grid; container max 1408px with 16px gutters (24px from `xl`); cards 16px apart.
- Radius 4px on matrix cells, code blocks and pills; 8px on controls and cards; 1px hairlines.
- A 60px sticky toolbar from 1400px up (wrapping into three rows below that), then the sections
  in order: ramp strip; curve controls + graph (7/5 split from `lg`); contrast matrix + pair
  inspector (2/1 split from `xl`); specimen + export (two columns from `lg`); a one-line footer.
- The ramp strip and the contrast matrix scroll horizontally **inside their card**; neither may
  widen the document. (Absolutely positioned children inside a scroller need a positioned
  ancestor, or they escape its clipping and cause page-level overflow.)
- Motion is state change, not entrance theatre: 150ms colour transitions on controls, a 160ms
  scale-in on the copy checkmark, a thumb that grows slightly while dragging, and a short
  outline flash on the export card when it is jumped to. Everything updates in the same frame as
  the slider that caused it.
- `prefers-reduced-motion: reduce`: zero out animation/transition durations globally, disable
  smooth scroll.

## Sections

1. **Header** — wordmark with a 2×2 chip glyph tinted from steps 300/500/700/900; a strip of five
   starter presets (Studio Indigo, Forest Sage, Vermilion Ink, Amber Terracotta, Slate Cobalt),
   each chip showing three dots from its own ramp and the active one inverted; a segmented
   colour-vision control with an eye icon; "Save palette" (becomes "Saved" with a checkmark while
   the current curve is in the saved list); and a filled "Export Tokens" link that jumps to the
   export card.
2. **01 Ramp** — one full-width card titled "OKLCH 11-step perceptual scale". Eleven swatches,
   each a clickable colour block (step number top-left, a copy affordance on hover and a
   checkmark for 1.4 s after copying, and two ratio badges pinned to the bottom edge —
   white-on-step and black-on-step, tinted pass/fail against 4.5) above a readout row with the
   hex in semibold and the OKLCH `L C H` coordinates, gamut-clamped steps marked with an
   asterisk. Below `lg` the strip scrolls inside the card.
3. **02 Curve controls** — a card whose header carries an editable **Scale name** input (it
   follows the active preset until edited; the name flows into the ramp title's fallback, the
   export token names and the saved-palette entry, while Reset and preset clicks restore the
   preset name) and a Reset button that returns to the last preset picked and is disabled when
   there is nothing to reset. Below, four labelled range sliders (Base hue, Peak chroma,
   Lightness contrast spread, Warm/cool hue shift), each showing its value in monospace and a
   hint from `xl` up. The slider tracks are painted from real colour maths: the hue track is the
   full hue circle at a fixed lightness and chroma, the chroma track runs grey → saturated at the
   base hue, the spread track shows the current lightest/mid/darkest steps, the shift track shows
   the hue 30° either side.
4. **03 Lightness × chroma** — an SVG graph beside the sliders. The sRGB gamut slice at the base
   hue is drawn as an outlined shape (chroma found with `fitGamut` at 49 lightness levels); the
   eleven steps are plotted as coloured dots joined by a thin line, with steps 50, 500 and 950
   labelled and gamut-clamped steps ringed with a dashed circle. The card header names the hue;
   a footer line shows the lightness range (`L range: 0.97 → 0.21`) and the number of
   gamut-clamped steps.
5. **04 Contrast matrix** — a 12 × 12 grid: White, 50, 100, 200, 400, 500, 600, 700, 800, 900,
   950 and Black as foreground (rows) against background (columns). Each cell is rendered as the
   pair itself with its true ratio in monospace and a thin status bar underneath (solid green AAA,
   pale green AA, rose fail); the diagonal shows a dash. The card header shows the WCAG formula
   in monospace, live pass counters (`AA+ n/132`, `AAA n/132` over the 132 off-diagonal pairs),
   and a filter control (Show All / Passing AA ≥ 4.5 / Passing AAA ≥ 7.0) that dims
   non-qualifying cells to 25%. Clicking a cell pins it (inset ink outline). Every cell has a
   descriptive `aria-label`; the table has a caption explaining the axes. On narrow screens the
   table keeps a minimum width and scrolls inside the card.
6. **05 Pair inspector** — the pinned pair (default 700 on 50). A header row with a **Swap FG /
   BG** button and the overall grade pill. Two side-by-side **Foreground / Background** cards,
   each with a colour chip, the step name, its OKLCH coordinates, and its hex as a copy button
   with a checkmark confirmation. Below: the ratio at 44px, a three-row list of checks — Normal
   16px (AA 4.5 · AAA 7.0), Bold 18px (large text 3:1), UI border (3:1) — each with a pass/fail
   badge, a live text preview card in the pair's colours, and, only while a simulation is active,
   a note giving the simulated pair's ratio and grade. A hint line explains that matrix cells can
   be pinned.
7. **06 Live specimen** — a dot-grid card showing the fictional **Fieldnote UI**: three buttons
   (primary on step 600 with ink chosen by luminance, secondary on step 100 with a step-200
   border, ghost with a step-600 border), a "saved" alert on step 50 with a step-600 icon, a mini
   stat card with a three-segment bar and legend on steps 300/500/800, an editable text input
   with a step-300 border and step-500 focus ring, and a small step-600 button. The header shows
   the active colour-vision mode.
8. **07 Export tokens** — code tabs (CSS Variables `:root` block, Tailwind CSS 4 `@theme` block,
   Design Tokens JSON in DTCG `$value`/`$type` form) in a scrollable `<pre>` that doubles as the
   tabpanel (`id="token-panel"`); every tab carries `aria-controls` pointing at it. The CSS and
   Tailwind exports annotate every token with its OKLCH coordinates as a trailing comment
   (`--color-<slug>-500: #376cea; /* oklch(56.8% 19.08% 264.2) */`). Copy (flips to "Copied" with
   a checkmark) and Download (`<slug>.css`, `<slug>.tailwind.css`, `<slug>.tokens.json`). A note
   states that exports always use the true palette. Below a rule, the **Saved palettes** list: up
   to 12 entries from `localStorage`, each with an 11-chip strip, its name, its step-500 hex, an
   "Active" tag when it matches the current curve, a Load button and a Delete button. Saving uses
   the Scale name input's value; an untouched custom curve falls back to `Custom <hue>°` with a
   numeric suffix when needed.
9. **Footer** — one line: a note that ramps, ratios and previews are computed locally, and the
   "Template by VibeFather" credit link. No calendar years anywhere.

## Acceptance checks

- `npm run build` passes `tsc --noEmit` with `noUnusedLocals` / `noUnusedParameters` on.
- Renders at 1440×900, 768 and 390 with no horizontal page overflow, no console errors and no
  failed requests; the ramp strip and matrix scroll inside their cards at the narrow widths.
- At 1440×900 the header, the full ramp strip and the curve controls are visible without
  scrolling; the matrix header and its first rows are within the fold.
- Dragging any slider rebuilds the ramp, graph, matrix, inspector and specimen together with no
  visible lag.
- Every colour-vision mode leaves white white and grey 128 exactly `#808080`.
- Copying a swatch or a code tab shows a checkmark; Save writes an entry to `localStorage` under
  `chromagrid:palettes`; Download produces the named file; Load restores a saved curve; Delete
  removes it.
- Editing the Scale name flows into the export token names (`--color-midnight-ink-500` for
  "Midnight Ink") and the saved entry's name; Reset and preset clicks restore the preset name;
  a slider drag on a custom curve keeps the edited name.
- Keyboard: the segmented controls and preset chips are reachable and operable with arrow keys
  and Enter/Space, every slider has a visible label and an `aria-valuetext`, matrix cells are
  buttons with descriptive names, and focus outlines are visible throughout.
