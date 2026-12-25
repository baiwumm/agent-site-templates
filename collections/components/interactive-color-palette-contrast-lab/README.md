# Nightshift — Dark-UI Palette & Contrast Bench

A dark-console colour workbench for designers and frontend engineers building interfaces for
night shifts and low-light rooms (operations dashboards, transit concourses, late-reading tools).
It generates an 11-step OKLCH tone scale from four mixer sliders, checks every foreground/background
pair against WCAG 2.1, previews the ramp under colour-vision deficiency and on live UI specimens,
and exports clean tokens — all locally in the browser, with no account and no network calls.

## What it is for

- Building accessible accent ramps intended to sit on dark UI surfaces.
- Checking WCAG contrast pairs quickly and pinning a pair to inspect text size thresholds.
- Catching hue combinations that collapse under protanopia, deuteranopia, tritanopia or monochromacy.

## Workspace layout

Unlike a long vertical spec sheet, Nightshift is arranged as a **persistent mixer rail + tabbed
analysis deck**:

| Area | Contents | Interactions |
| --- | --- | --- |
| Top toolbar (`Header.tsx`) | `Nightshift` wordmark with moon-and-steps brand mark, `Dark-UI palette bench` tag, compact CVD simulator (`Normal`, `Protan`, `Deutan`, `Tritan`, `Mono`), `Save mix`, `Export tokens` | Sticky on `lg:` and wider; CVD control is a roving-focus `radiogroup`; `Export tokens` switches the deck to the `Specimen & tokens` view, scrolls to the export card and flashes its outline |
| Live tone scale (`RampSection.tsx`) | 11-swatch strip (50 → 950) titled `11-step OKLCH tone scale`; each swatch shows step number, white/black contrast pills, hex and OKLCH `L C H` (gamut-clamped steps marked `*`) | Click a swatch to copy its true hex (1.4s checkmark confirmation); horizontal scroll stays inside its card on narrow screens |
| Left rail: signal presets (`PresetRail.tsx`) | Current bench mix summary card plus five starter presets (`Beacon Cyan`, `Lantern Amber`, `Signal Coral`, `Aurora Mint`, `Deep Iris`), each with `hue° · C` metadata and three ramp dots | Preset buttons use `aria-pressed`; selecting a preset resets custom naming and restores its curve for `Reset mix` |
| Left rail: ramp mixer (`RampControls.tsx`) | Editable `Scale name` input, `Reset mix` button and four sliders: `Base hue` (0–360°), `Peak chroma` (0–0.30), `Lightness spread` (0.40–0.80), `Hue drift` (−30°–+30°) with tracks painted from the actual OKLCH maths | Sliders stay visible beside every tab, so adjusting a slider updates the ramp and the current tab simultaneously |
| Tab 1: `Matrix & pairs` (default) | `ContrastMatrix` (White, 11 ramp steps, Black) beside `PairInspector` (pinned FG/BG cards, ratio, Normal 16px / Bold 18px / UI border checks, live preview and simulated ratio) | Filter (`All pairs` / `AA ≥ 4.5` / `AAA ≥ 7.0`); click a matrix cell to pin that pair in the inspector; `Flip FG / BG` swaps them |
| Tab 2: `Gamut curve` | Large `Lightness × chroma slice` SVG chart showing the sRGB gamut outline at the base hue and the 11 ramp points (dashed rings for gamut-clamped steps) | Live with sliders and hue; scroll/zoom never clips the card |
| Tab 3: `Specimen & tokens` | `Specimen` (`Beacon Ops UI` buttons, sync alert, open-watch-items stat card with bar shares, editable sector callsign input) beside `ExportPanel` (CSS variables / Tailwind `@theme` / DTCG JSON with Copy & Download, plus saved mixes stored in `localStorage`) | Specimen controls are interactive; exports always write the **true** ramp even while a CVD simulation is displayed |
| Tabs ARIA | Real `tablist` / `tab` / `tabpanel` relationships via `Segmented` `idPrefix` + `getPanelId`, each tab controlling its own panel id and every panel labelled by its tab | ArrowLeft/ArrowRight/Home/End move focus and select tabs automatically; inactive panels are `hidden` so state inside specimens is preserved across switches |
| Footer (`Footer.tsx`) | `Nightshift` mark and a note that ratios and CVD previews are computed locally | Static; contains no external links |

On viewports below `lg` (1024px) the main column (tone scale + view tabs) is ordered above the preset
and mixer cards so mobile and tablet visitors see colours immediately.

## Stack

- Vite 8 (`base: './'`, sourcemaps off), React 19, TypeScript strict (`tsc --noEmit && vite build`).
- Tailwind CSS 4 via `@tailwindcss/vite`; dark console tokens in `@theme` in `src/index.css`
  (`color-scheme: dark` so native scrollbars and form controls match).
- Self-hosted variable fonts via `@fontsource-variable/space-grotesk`, `@fontsource-variable/inter`,
  `@fontsource-variable/jetbrains-mono`.
- `lucide-react` (ISC).

## Colour maths and contrast (`src/lib/`)

- **OKLCH → sRGB**: Björn Ottosson's Oklab matrices and sRGB transfer function with gamut fitting
  (`oklch.ts`); 11 steps generated with eased lightness, sine-hump chroma and linear hue drift
  (`ramp.ts`).
- **WCAG 2.1**: relative luminance and `(L1 + 0.05) / (L2 + 0.05)` contrast (`contrast.ts`); readable
  ink per swatch via `inkFor` (`palette.ts`).
- **Colour-vision simulation**: Viénot/Brettel/Mollon (1999) for protanopia/deuteranopia and Machado
  et al. (2009) for tritanopia (`cvd.ts`), applied to every displayed swatch, slider track and status
  pill — including dark-theme `--sim-pass` / `--sim-fail` pairs (`#34D399` on `#12382B` and `#FB7185` on
  `#3D1A24`), which remain legible on dark surfaces. Exports always use un-simulated hex values.
- **Persistence**: saved mixes (up to 12) stored in `localStorage` key `nightshift:palettes`.

## Run it

Requires Node.js 20.19+ or 22.12+ and npm.

```bash
cd collections/components/interactive-color-palette-contrast-lab
npm install
npm run build    # tsc --noEmit + vite build to dist/
```

From the repository root:

```bash
npm run validate
npm run build -- --slug components/interactive-color-palette-contrast-lab
npm run screenshot -- --slug components/interactive-color-palette-contrast-lab
npm run screenshot -- --slug components/interactive-color-palette-contrast-lab --check --verify-preview
npm run check:gallery
```

## Build history

- **2026-12-22 — initial build (historical record).** Topic and high-level direction came from a
  prompt on the commercial template gallery VibeFather; that prompt was never stored, translated or
  paraphrased in this repository, and the item was recorded as `inspired-by` with its source URL.
  That initial version used a bright white Swiss-precision theme (`ChromaGrid`, preset `Studio
  Indigo`) with five numbered sections (`01`–`07`) stacked vertically on a single long page, a preset
  strip in the top header, and a footer `Template by VibeFather` link. Saved palettes were stored
  under `chromagrid:palettes`.
- **2026-12-25 — full original redesign (current `source.type: "original"`).** Rebuilt from a fresh
  self-authored brief for night-shift / low-glare UI design (`Nightshift`, default `Beacon Cyan`
  palette). Changed to a dark graphite/slate console theme with dark-tuned WCAG status colours (still
  CVD-simulated); replaced the vertical 5-section page with a persistent left mixer/preset rail and
  three tabbed analysis views (`Matrix & pairs` default, `Gamut curve`, `Specimen & tokens`) using
  proper ARIA `tablist`/`tab`/`tabpanel` wiring; moved preset selection out of the header into rail
  preset cards and redesigned the sliders into a vertical mixer card; rewrote all presets, specimen
  copy (`Beacon Ops UI` replacing `Fieldnote UI`) and labels; removed all VibeFather links and credit
  strings from UI, docs and metadata; renamed localStorage key to `nightshift:palettes` and export
  comment brand to `Nightshift`; drew a new moon-and-tone-steps brand mark and favicon; updated
  `source` to `{ "type": "original" }` (no `url`), removed the footer VibeFather link and stale
  inspiration credit from `README.md`/`ASSETS.md`; rewrote `prompt.md` for this final build and
  regenerated `preview.webp`. The colour-science libraries (`src/lib/color/*`, contrast, tokens,
  storage plumbing) were retained unchanged in logic because they implement published open standards.

## Assets and licensing

- Fonts: Space Grotesk, Inter, JetBrains Mono (variable) via Fontsource (SIL Open Font License 1.1).
- Icons: `lucide-react` (ISC).
- Brand glyph, favicon, gamut SVG, matrix and UI specimens: code-drawn for this repository (MIT).
- Colour-science references (cited, not bundled): Oklab (Ottosson 2020), WCAG 2.1 SC 1.4.3 (W3C),
  Viénot/Brettel/Mollon 1999 and Machado et al. 2009 — listed in [ASSETS.md](ASSETS.md).
- `preview.webp` is a 1440×900 screenshot of this build.

## Known limits

- One active ramp at a time; no multi-ramp diff or external `.ase`/palette import.
- Colour-vision simulation models dichromacy and is a screening aid, not a calibrated accessibility
  certification.
- Saved mixes live in browser `localStorage` only (max 12) and are not synced to the cloud.
