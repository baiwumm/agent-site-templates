# ChromaGrid — Interactive Color Palette Contrast Lab

A Swiss-precision colour and accessibility workbench for design engineers: generate an 11-step
OKLCH ramp from four curve sliders, verify every step against every other in a WCAG 2.1 contrast
matrix, preview how the ramp looks under colour-vision deficiency, see it applied to real UI
components, and export it as tokens. Every number on the page is computed — nothing is faked.

## What it is for

- Design engineers and product designers building an accessible palette for a design system.
- Frontend teams who need verified UI colour tokens with WCAG ratios they can trust.
- Anyone who wants to check whether a ramp still separates steps for colour-blind users.

It is a single-page tool, not a design suite: there is one ramp at a time, no account, no cloud,
and nothing leaves the browser.

## Page structure

| Section | Contents | Interactions |
| --- | --- | --- |
| Header | Wordmark, five starter presets, colour-vision segmented control (Normal / Protanopia / Deuteranopia / Tritanopia / Mono), "Save palette", "Export Tokens" | Presets load their curve; the CVD control re-simulates every colour on the page; Save writes the current ramp to `localStorage` (button turns to "Saved" when the ramp is already stored); Export Tokens jumps to the export card |
| 01 Ramp | Full-width 11-swatch strip (50 → 950) titled "OKLCH 11-step perceptual scale": each colour block carries the step, a copy affordance and white/black ratio badges; the hex and OKLCH `L C H` readout sit underneath, gamut-clamped steps marked with an asterisk | Click a swatch to copy its hex; a checkmark pops in for 1.4 s. The strip scrolls inside its card on narrow screens |
| 02 Curve controls | Header with an editable **Scale name** input and Reset, then four tactile sliders — Base hue (0–360°), Peak chroma (0–0.30), Lightness contrast spread (0.40–0.80), Warm/cool hue shift (−30°–+30°) — each with a track painted from the real colour maths | Every drag rebuilds the ramp, graph, matrix, inspector and specimens at once; the name flows into exports and saved palettes, Reset and preset clicks restore the preset name |
| 03 Lightness × chroma | SVG graph: the sRGB gamut slice at the base hue as an outline, the 11 steps plotted inside it; gamut-clamped steps carry a dashed ring. Footer line with the lightness range and clamp count | Updates live with the sliders |
| 04 Contrast matrix | 12 × 12 grid: White, 50, 100, 200, 400, 500, 600, 700, 800, 900, 950 and Black as foreground against background, with the true `(L1 + 0.05) / (L2 + 0.05)` ratio in every cell. Header shows the WCAG formula and live pass counters | Filter (Show All / Passing AA ≥ 4.5 / Passing AAA ≥ 7.0) dims non-qualifying cells; click a cell to pin it to the inspector; the table scrolls inside its card |
| 05 Pair inspector | The pinned pair's Foreground/Background cards (chip, name, OKLCH, copyable hex), its ratio, Normal 16px / Bold 18px / UI border 3:1 pass-fail badges, a live text preview and — under a simulation — the ratio the simulated colours reach | Swap FG / BG flips the pair; the inspector follows the pinned cell |
| 06 Live specimen | Buttons, a status alert, a mini stat card and an input field, all coloured from the active ramp | The input is editable; everything re-colours with the ramp and the CVD mode |
| 07 Export tokens | Code tabs (CSS Variables / Tailwind Config / Design Tokens JSON) with Copy and Download, plus the list of palettes saved in `localStorage` | CSS and Tailwind lines carry `/* oklch(…) */` annotations; Copy and Download act on the **true** palette (never the simulated preview); saved palettes can be reloaded or deleted, up to 12 |

## Stack

- React 19 + TypeScript (strict), Vite 8, `base: './'` for sub-path hosting; `npm run build` runs `tsc --noEmit && vite build`.
- Tailwind CSS 4 (CSS-first): the chrome palette, fonts, shadow and keyframes are `@theme` tokens in `src/index.css`. The ramp is injected at runtime as `--s50` … `--s950`.
- `lucide-react` for ten interface icons, `currentColor` at 14–20px. The brand glyph, graph, matrix and slider tracks are drawn in code.
- Fonts self-hosted through Fontsource: Space Grotesk Variable, Inter Variable, JetBrains Mono Variable.
- React state covers exactly: ramp params, CVD mode, pinned pair, matrix filter, export tab and the saved list. No router, no global store.

## Run it

Requires Node.js 20.19+ (Vite 8 needs `^20.19.0 || >=22.12.0`) and npm.

```bash
cd templates/interactive-color-palette-contrast-lab
npm install
npm run dev      # local preview
npm run build    # typecheck + production build to dist/
```

From the repository root:

```bash
npm run validate  # schema + structural checks
npm run build     # gallery + every template
npm run preview   # serve _site/
```

## How the colour maths works

All of it lives in `src/lib/color/` and is plain TypeScript.

- **OKLCH → sRGB** (`oklch.ts`): OKLCH is converted to Oklab, then to linear sRGB with the published matrices, then through the sRGB transfer curve. Out-of-gamut colours keep their lightness and hue while chroma is binary-searched down to the gamut edge (`fitGamut`, 18 iterations).
- **WCAG 2.1 contrast** (`contrast.ts`): relative luminance `0.2126 R + 0.7152 G + 0.0722 B` from linear channels, ratio `(L1 + 0.05) / (L2 + 0.05)`. Ratios are always computed from the true 8-bit colour.
- **Ramp** (`ramp.ts`): lightness runs from 0.975 at step 50 down by `spread` along a slightly eased curve (exponent 0.9); chroma follows a sine hump peaking at step 500 scaled by `Peak chroma`; hue drifts linearly from `hue − shift` to `hue + shift` across the ramp.
- **Colour-vision simulation** (`cvd.ts`):
  - Protanopia and deuteranopia follow Viénot, Brettel & Mollon (1999): the colour is expressed in Smith–Pokorny cone fundamentals, the missing cone's response is replaced by its projection onto the reduced plane, and the result is mapped back to RGB. White and neutral greys stay fixed.
  - Tritanopia is not defined by Viénot et al. and the commonly copied single-matrix shortcut is visibly wrong for it (it shifts the white point), so this template uses the severity-1.0 matrix of Machado, Oliveira & Fernandes (2009) in linear RGB, which keeps the neutral axis fixed.
  - Mono keeps only WCAG relative luminance.
  - The simulation changes what is **displayed**. Every ratio, badge grade and export stays computed from the true palette; the inspector additionally shows the ratio the *simulated* pair reaches.

## Content and placeholders

- Every visible string, the five presets and the footer link live in `src/content.ts`, keyed by section. Swap the brand or copy there without touching a component.
- The specimen product (`Fieldnote UI`), its copy and the stat values are fictional.

## Build history

The first draft of this template was generated with a coding agent from a prompt copied from a
commercial template gallery (VibeFather). That prompt is not in this repository: its licence does
not allow redistribution, and the repository's [licensing policy](../../../docs/licensing.md) forbids
committing it. The implementation under `src/` was written for this template; the brand, all copy,
the five presets and the specimen content were authored fresh for this repository instead of
reusing the gallery's demo content, and no source, copy, screenshot or artwork from the gallery is
bundled. `prompt.md` was written afterwards from the finished implementation so the template can be
reproduced without the third-party prompt. For these reasons `meta.json` declares the template as
`inspired-by` the gallery page rather than `original`.

## Assets and credit

- Fonts: Space Grotesk, Inter and JetBrains Mono (variable) via Fontsource (SIL Open Font License 1.1). See `ASSETS.md`.
- Icons: Lucide (`lucide-react`, ISC).
- Brand glyph, favicon, lightness × chroma graph, contrast matrix, slider tracks and specimen: drawn in code (SVG/CSS, MIT, this repository).
- Colour-science references (cited, not bundled): Ottosson's Oklab, the W3C WCAG 2.1 contrast definition, Viénot/Brettel/Mollon 1999 and Machado et al. 2009 — see `ASSETS.md`.
- Inspiration credit: the [VibeFather template page](https://vibefather.ai/t/interactive-color-palette-contrast-lab) is linked in the footer; nothing from it is bundled.
- `preview.webp` is a 1440×900 screenshot of the built page.

## Known limits

- One ramp at a time; there is no multi-ramp comparison, no import of an existing palette and no editing of individual steps.
- The simulation is a model of dichromatic vision, not a calibrated reproduction. Display calibration, viewing conditions and individual variation are all outside its scope; use it to catch confusions, not to certify accessibility.
- Saved palettes live only in this browser's `localStorage`; clearing site data removes them, and there is no export or sync of the saved list.
- The matrix covers ten ramp steps (all except 300) plus the two neutrals rather than all 11 steps, so the 12×12 grid stays readable; step 300 is still in the ramp strip, the graph and the exports.
- On phones the ramp strip and the matrix scroll inside their cards; the 12×12 matrix is best used on a tablet or desktop.
- The copy-to-clipboard checkmark is a visual confirmation only; if the Clipboard API is blocked the fallback may fail silently.
