# Build brief — Nightshift Dark-UI Palette & Contrast Bench

Build a browser-only colour palette and WCAG contrast workbench named **Nightshift**, designed for
engineers and designers choosing accent ramps for dark-mode and night-shift interfaces. It must
compute real colour science locally (OKLCH ramps, sRGB gamut fitting, WCAG 2.1 contrast ratios and
colour-vision simulations) and combine a persistent left mixer rail with a tabbed analysis deck.

## 1. Stack and setup

- Vite 8 + React 19 + TypeScript strict (`npm run build` runs `tsc --noEmit && vite build` into `dist/`).
- `vite.config.ts` uses React and `@tailwindcss/vite` plugins, `base: './'`, `sourcemap: false`, and
  injects `content` document title/description if needed (or set directly in `index.html`).
- Tailwind CSS 4 CSS-first config via `@import 'tailwindcss';` in `src/index.css`.
- Fonts self-hosted through Fontsource variable packages imported in `src/fonts.ts`:
  `@fontsource-variable/space-grotesk` (display headings/wordmark), `@fontsource-variable/inter`
  (body), `@fontsource-variable/jetbrains-mono` (hex, OKLCH values, ratios, code). No Google Fonts or
  external CDN tags.
- `lucide-react` for icons; brand mark and favicon are hand-written inline/local SVG.
- Suggested module layout: `src/lib/color/` (`oklch.ts`, `contrast.ts`, `cvd.ts`, `ramp.ts`),
  `src/lib/` (`palette.ts`, `view.ts`, `storage.ts`, `tokens.ts`, `format.ts`, `clipboard.ts`),
  `src/hooks/` (`useCopy.ts`, `useSavedPalettes.ts`), `src/components/` (`Header.tsx`, `PresetRail.tsx`,
  `RampControls.tsx`, `RampSection.tsx`, `CurveGraph.tsx`, `ContrastMatrix.tsx`, `PairInspector.tsx`,
  `Specimen.tsx`, `ExportPanel.tsx`, `Footer.tsx`, `ui.tsx`), all strings in `src/content.ts`.

## 2. Dark console design tokens (`@theme` in `src/index.css`)

Use semantic custom properties mapped into Tailwind color tokens so every card, border and label
follows one theme (`color-scheme: dark`):

| Token | Value | Role |
| --- | --- | --- |
| `--color-paper` | `#0F1217` | Page ground (with a very faint 24px light grid `rgb(255 255 255 / 0.022)`) |
| `--color-panel` | `#171B23` | Card/panel surface (`rounded-xl border border-hairline`) |
| `--color-ink` | `#F1F4F8` | Primary text; `bg-ink text-paper` also gives high-contrast inverted primary buttons on dark chrome |
| `--color-ink-soft` | `#D6DCE6` | Secondary headings and labels |
| `--color-muted` | `#9AA4B5` | Muted body metadata (keep ≥4.5:1 on `#171B23`) |
| `--color-faint` | `#7B8698` | Axis ticks and subtle labels |
| `--color-hairline` | `#2A303C` | 1px borders and grid gaps |
| `--color-wash` | `#202632` | Hover fills, slider wells and specimen stage |

Status colours for WCAG pass/fail pills must be legible on dark panels AND pass through the active
colour-vision simulation (`buildView` in `lib/view.ts` passes them through `simulateHex` and exports
`--sim-pass`, `--sim-pass-soft`, `--sim-fail`, `--sim-fail-soft`): use pass `#34D399` on soft wash
`#12382B` and fail `#FB7185` on soft wash `#3D1A24` (matching `@theme` `--color-pass*`/`--color-fail*`
tokens). Default focus ring is a visible 2px light outline (`var(--color-ink)`).

Range slider styling (`.range`): transparent 20px tall input track with an 8px rounded track painted
from per-slider `--track` gradient variable, and a ~18px round thumb with light fill `#F1F4F8`, 2px
dark border `#0F1217` and subtle dark shadow, scaling slightly on `:active`.

## 3. Brand mark, favicon and header toolbar

- **Brand (`Nightshift`)**: glyph is a rising moon disc (`var(--s300)`) above three ascending rounded
  vertical tone bars tinted from the live ramp (`--s800`, `--s600`, `--s400` — all from the palette so
  the mark adapts as sliders move). `public/favicon.svg` uses a matching static version on `#0F1217`.
- **Top toolbar** (sticky on `lg:` at top, translucent `bg-paper/95` backdrop blur, bottom hairline):
  - Left: link to `#ramp` with brand mark, wordmark `Nightshift` (Space Grotesk 16px semibold) and a
    small mono tag pill `DARK-UI PALETTE BENCH` (`brand.tag`, hidden on tiny screens).
  - Middle/right: compact CVD simulation control (`Normal`, `Protan`, `Deutan`, `Tritan`, `Mono`
    labels — full condition names in `title` descriptions) implemented as a roving-focus `radiogroup`
    (`role="radio"`, `aria-checked`, ArrowLeft/Right/Up/Down + Home/End) with a small `Eye` icon.
  - Right: `Save mix` button (`aria-pressed` and disabled once current params are already saved; swaps
    bookmark icon for check and text to `Saved`) and a solid `Export tokens` button (`bg-ink text-paper`).

## 4. Page layout: left mixer rail + tabbed analysis deck

Outer main container: `mx-auto grid w-full max-w-360 flex-1 grid-cols-1 gap-4 px-4 py-4 xl:px-6
lg:grid-cols-[19rem_minmax(0,1fr)]`.

- **Ordering on mobile/tablet (<1024px):** main column (tone scale + view tabs) has `order-1`, left
  mixer rail has `order-2` so small screens show live colours first. On `lg:` main is `order-2` (right)
  and rail is `order-1` (left).
- **Left rail** (`flex flex-col gap-4`):
  1. **Signal presets card** (`PresetRail.tsx`): `Signal presets` mono heading with `Palette` icon;
     a small dark well showing `On the bench` label + current scale `name` (`derivedName` = preset name
     if params match a preset, `Custom mix` otherwise, overridable via scale-name input); then 5 preset
     buttons in `grid-cols-1 sm:grid-cols-2 lg:grid-cols-1` (compact two columns on tablet, one on rail).
     Each button shows preset name, mono `${hue}° · C ${chroma.toFixed(2)}` subline, and three colour
     dots (steps 300, 600, 900 passed through active CVD simulation); `aria-pressed` reflects active.
  2. **Ramp mixer card** (`RampControls.tsx` — vertical sliders card only, NOT paired side-by-side with
     the gamut graph): header (`h-10`) with `Ramp mixer` title and `Reset mix` button (disabled when
     params equal `lastPreset`); below header a full-width `Scale name` text input; below that four
     sliders with `label (hint)` left and live mono value right:
     - `Base hue (Step 500)` 0–360 step 1 (rainbow OKLCH track)
     - `Peak chroma (Step 500)` 0–0.30 step 0.005 (chroma ramp track at current hue)
     - `Lightness spread (50 → 950)` 0.40–0.80 step 0.01 (track from steps 50, 500, 950)
     - `Hue drift (50 → 950)` −30–+30 step 1 (hue offset track)
- **Main deck column** (`flex min-w-0 flex-col gap-4`):
  1. **`RampSection`** (`id="ramp"`): header row (`11-step OKLCH tone scale` mono uppercase title with
     sr-only brand prefix, right `Click a swatch to copy its hex` hint with copy icon). Below, a card-
     contained horizontal scroller holding an 11-column grid (`grid-cols-[repeat(11,minmax(7.5rem,1fr))]`)
     separated by 1px hairline gaps. Each column: a `h-29` colour button filled with the displayed hex
     and text colour chosen for contrast on that hex, showing step number top-left, copy/check icon
     top-right, and `W <ratio>` / `B <ratio>` mini pills at bottom-left (pass ≥4.5 styled with simulated
     pass pair, fail with simulated fail pair); below colour block, `bg-panel` block with mono hex and
     mono `L C H` OKLCH readout (`*` if gamut-clamped, with title `Gamut-clamped`). Clicking copies hex
     to clipboard (with non-secure fallback) and swaps copy icon for a check with sr-only live status.
  2. **Analysis view switcher**: `Segmented` in `variant="tabs"` rendering a proper `role="tablist"`
     labelled `Analysis view` with three tabs — `Matrix & pairs` (`matrix`, default), `Gamut curve`
     (`gamut`), `Specimen & tokens` (`tokens`) — plus a right-aligned mono contextual hint on `md:`.
     Implement `Segmented` with roving tabindex, `ArrowLeft`/`ArrowRight`/`Home`/`End` handling that
     updates selection and moves focus, `role="tab"`, `aria-selected`, `tabIndex`, `id="bench-tab-<id>"`,
     `aria-controls="bench-panel-<id>"`. Render three sibling `role="tabpanel"` containers with matching
     `id` and `aria-labelledby` attributes and `hidden` on inactive ones (keeping their React state alive).
     - **Tab `matrix` (`Matrix & pairs`)**: `grid items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]`
       placing `ContrastMatrix` and `PairInspector` side by side at wide widths (stacked below `xl`).
     - **Tab `gamut` (`Gamut curve`)**: `CurveGraph` full width.
     - **Tab `tokens` (`Specimen & tokens`)**: `grid items-start gap-4 xl:grid-cols-2` placing `Specimen`
       and `ExportPanel` side by side.
  3. Top toolbar **Export tokens** button handler: switches `view` state to `'tokens'`, then in
     `requestAnimationFrame` calls `scrollIntoView({ block: 'start' })` on `#export` and retriggers a
     brief outline flash CSS animation (`export-flash`, 900ms emerald ring fade).
- **Footer**: simple hairline-topped bar with small brand mark, `Nightshift` wordmark and note that
  ramps, WCAG ratios and colour-vision previews are computed locally in the browser. **No external
  links or third-party credits.**

## 5. Analysis components (keep exact behaviour)

- **Colour maths**: Oklab/OKLCH conversions with sRGB gamut clipping (`fitGamut`); ramp of steps
  `[50,100,200,300,400,500,600,700,800,900,950]` where `L` runs from `0.975` down by `spread` with
  exponent `0.9`, chroma follows sine hump peaking at middle step (`floor 0.22`, power `1.15`), hue
  drifts by `shift * (t - 0.5) * 2`; each step stores final hex, fitted OKLCH, `clamped` boolean and
  relative luminance. Palette adds `white` (`#FFFFFF`) and `black` (`#0A0A0C`) keys. WCAG contrast uses
  `(L1 + 0.05) / (L2 + 0.05)`. CVD modes: `normal`, `protanopia`, `deuteranopia`, `tritanopia`, `mono`
  (implement via published Viénot/Machado matrices or LMS Brettel/Viénot approximation).
- **`ContrastMatrix`**: rows foreground / columns background over `white` + 11 steps + `black`
  (header swatch chips on top and left); each cell shows true ratio (`1.07` format to 2 decimals with
  1 decimal for ≥10 or clean `formatRatio` as in original) coloured on that cell background with
  `inkFor(luminance)` text; legend pills (`AAA ≥ 7`, `AA ≥ 4.5`, `Fail`), live AA/AAA pass counts and
  filter segmented buttons (`All pairs`, `AA ≥ 4.5`, `AAA ≥ 7.0`) that dim non-qualifying cells
  (opacity reduction, keep clickable); clicking a cell calls `onPin({ fg, bg })` and highlights the
  currently pinned pair with a ring; table scrolls horizontally inside card (`overflow-x-auto`).
  Display row/column header labels for simulated view consistently; axis note says rows are FG,
  columns BG and formula `(L1 + 0.05) / (L2 + 0.05)`.
- **`PairInspector`**: pinned foreground/background step cards (colour chip, step label, OKLCH values,
  copyable hex button), `Flip FG / BG` button, large ratio display (`X.XX : 1`), three WCAG checks
  (`Normal 16px` AA 4.5 / AAA 7.0, `Bold 18px` large text 3:1, `UI border` 3:1) with Pass/Fail
  `StatusPill`s, and a live sample preview card (`heading`, `body`, `control` from `inspectorCopy`)
  rendered in the pinned FG/BG colours; when `cvd !== 'normal'` also show simulated ratio note
  (`Under simulation`). Works under the active simulation or clearly labels simulated vs true values.
- **`CurveGraph`**: SVG (`viewBox` responsive `w-full`) plotting the sRGB gamut slice outline at base
  hue (filled `var(--color-wash)`, stroked `var(--color-faint)`), grid lines in `var(--color-hairline)`,
  mono tick labels in `fill-muted`/`fill-faint`, the 11-point lightness×chroma polyline (`stroke="var(--color-ink)"`
  dashed connector from origin if appropriate), step circles filled with `view.steps[step].hex` and
  stroked with `var(--color-panel)` (so rings match the dark card), dashed outer ring for gamut-clamped
  steps, and footer summary `L range: min → max` + count of clamped steps. No white hardcoded `#ffffff`
  point rings that clash with dark cards.
- **`Specimen`**: `Night console specimen` card for `Beacon Ops UI` on `.specimen-grid` (dark dot grid
  well): button group (`Log shift note` primary on `bg-(--s600)` with contrast ink `inkFor`, `Filter
  alerts` secondary on `--s100` with `--s700` text, `Snooze` ghost on `--s50` surface with `--s600`/40 border), status alert (`Shift log
  synced` on `--s50` surface with `--s900`/`--s800` text), stat card on `bg-panel` (`Open watch items`
  value `184`, delta pill using simulated pass pair, proportional bar segments from steps, legend
  `Routine`/`Watch`/`Escalated`, `Open board` button), and editable `Sector callsign` input prefilled
  `Watch East-04` with `--s300` border and focus ring.
- **`ExportPanel`** (`id="export"`): header `Export tokens` with Copy and Download buttons; three code
  tabs (`CSS Variables`, `Tailwind Config`, `Design Tokens JSON`) rendered via `Segmented` `tabs` with
  `role="tabpanel"` code `<pre>` showing generated text:
  - CSS: `:root { --color-<slug>-50: #...; /* oklch(...) */ ... }` (slugified scale `name`)
  - Tailwind: Tailwind CSS 4 `@theme { --color-... }` block
  - JSON: DTCG-shaped token JSON (`$type: "color"`, `$value` per step)
  Copy and Download (`.css` / `.js` or `.ts` / `.json` appropriate filename) ALWAYS use un-simulated
  true ramp hexes. Below code block: note that exports write the true ramp, and a `Saved mixes` list
  (empty message `No saved mixes yet. Use “Save mix” in the toolbar to keep a ramp in this browser.`)
  listing saved entries (colour strip preview, name, `Active` badge if params match, `Load` and
  `Delete` buttons, limit note `up to 12 mixes`, persisted in `localStorage` under key
  `nightshift:palettes` — validate parsed JSON shape before using and snap loaded params to slider
  steps on load).

## 6. Presets and copy (`src/content.ts`)

Five starter presets (all `RampParams`: `hue`, `chroma`, `spread`, `shift`):
1. `Beacon Cyan` — hue 205, chroma 0.15, spread 0.74, shift 10 (default opening preset)
2. `Lantern Amber` — hue 72, chroma 0.15, spread 0.68, shift -8
3. `Signal Coral` — hue 28, chroma 0.18, spread 0.7, shift -10
4. `Aurora Mint` — hue 162, chroma 0.13, spread 0.7, shift 12
5. `Deep Iris` — hue 285, chroma 0.16, spread 0.72, shift -8

Brand strings: `name: 'Nightshift'`, `tag: 'Dark-UI palette bench'`, `documentTitle: 'Nightshift — Dark-UI
Palette & WCAG Contrast Bench'`. `customName: 'Custom mix'`. `index.html` `<title>` and meta description
match the Nightshift dark-UI palette bench description and `<meta name="theme-color" content="#0F1217">`.

## 7. Constraints and acceptance checks

- Tailwind canonical spacing classes (`w-full`, `px-3.5`, `gap-4`, `h-10`, `size-9`, `max-w-360` etc.);
  never arbitrary pixel spacing like `p-[14px]` or `w-[304px]` when spacing multipliers exist.
- Zero external runtime requests (fonts self-hosted via npm, no image/font/analytics network calls).
- Builds cleanly with `tsc --noEmit && vite build` (zero TypeScript errors, zero unused imports).
- Renders with zero horizontal page overflow and zero console/page errors at 1440×900, 768 and 390:
  - At 1440×900 default view shows dark toolbar, left presets + mixer sliders, full 11-swatch cyan ramp
    strip, view tabs, and the top of `Matrix & pairs` + `Pinned pair check` side by side without
    anything overlapping.
  - At 768 and 390 main tone scale appears above preset/mixer rail; preset cards become two columns at
    768 and one column at 390; ramp strip and matrix scroll internally without widening the page.
- Keyboard checks: Tab/arrow keys operate CVD radiogroup and view tablist (ArrowRight moves from
  `Matrix & pairs` to `Gamut curve` and switches visible tabpanel, Home/End jump to first/last tab);
  preset buttons, sliders, matrix cells and export tabs are reachable with visible focus rings.
- Clicking `Beacon Cyan` then moving hue slider updates swatches and matrix immediately and changes
  active preset state to custom (`Custom mix`); `Reset mix` restores `Beacon Cyan`; `Export tokens`
  button opens `Specimen & tokens` tab and scrolls to `#export`.
- Switching CVD to `Protan` changes displayed swatch colors but exported CSS variables remain true
  palette hexes; saving a mix and reloading the page restores it from `nightshift:palettes`.
