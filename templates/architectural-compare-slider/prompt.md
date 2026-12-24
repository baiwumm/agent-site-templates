# Reproducible brief — Casa Meridiana Before & After Compare Slider

> Reconstructed from the final accepted implementation for the MIT-licensed
> `agent-site-templates` repository. Do not source or reproduce third-party commercial
> prompt text; this brief describes the shipped build.

## Goal and audience

Build a single-screen, gallery-caliber before/after comparison showcase for a fictional
architecture and light-study studio named **Casa Meridiana**. The audience is design engineers,
architects, photographers and creative directors who want to present visual transformations
(drafting vs render, flat log footage vs cinema grade, day vs twilight) in a realistic,
reusable UI component frame with tactile physics and precision keyboard control.

The page must feel like a quiet museum display room: one perfectly framed specimen on a warm
solid wall, zero distractions, and code that can be copied straight out of the live page.

## Technical stack and project rules

- Vite 8 (`base: './'`, `sourcemap: false`, default Oxc minification — do **not** force
  `minify: 'esbuild'` under Vite 8) + React 19 + TypeScript 7 (`tsc --noEmit && vite build`)
  + Tailwind CSS 4 via `@tailwindcss/vite`.
- `lucide-react` for chrome icons (`Volume2`, `VolumeX`, `SlidersHorizontal`, `Code2`, `Copy`,
  `Check`, `Play`, `RotateCcw`, `X`). Slider grip chevrons are hand-written inline SVG so the
  exported slider needs no icon library.
- Self-hosted fonts imported in `src/main.tsx` from Fontsource (never a CDN):
  - `@fontsource/cormorant-garamond` weights 500, 600, 700
  - `@fontsource/inter` weights 400, 500, 600
  - `@fontsource/jetbrains-mono` weights 400, 500, 600
- `vite.config.ts` injects `document.title` (`Casa Meridiana — Editorial Before & After Compare Slider`)
  and meta description from `src/content.ts` through a small `transformIndexHtml` plugin.
- Keep all copy, palette values, plate metadata and labels in `src/content.ts`, keyed by area.
  Do not render calendar years or dates anywhere in the visible UI.
- No backend, no analytics, no external image/audio/font/CDN URLs anywhere in source, CSS, JS
  or the exported TSX string. Build outputs must work from a subpath `/<slug>` via `base: './'`.

## Visual tokens

| Token | Value | Usage |
| --- | --- | --- |
| Alabaster | `#F4F2EC` | Default flat studio canvas (pure solid, zero gradients/noise/grids) |
| Archival Ivory | `#FAF9F5` | Museum mat frame, switcher bar and chrome pill surface |
| Hairline Stone | `#E1DCD0` | 1 px frame border, pill dividers and popover hairlines |
| Espresso | `#1C1917` | Serif plate title, active pills/tabs, primary numbers |
| Limestone | `#78716C` | Plate index, inactive tab text, keyboard hints |
| Blueprint Slate | `#16202E` | Viewport fallback background and blueprint artwork base |
| Travertine Ochre | `#C89B63` | Focus ring accent, active dots, warm metallic accent |
| Corner Chrome Dark | `#141210` with `#292524` border and `#F5F2EB` text | Code drawer surface |

Typography mapping: `--font-serif` = Cormorant Garamond; `--font-sans` = Inter;
`--font-mono` = JetBrains Mono, configured in `@theme` inside `src/index.css`.

## Layout and responsive behavior

- Root stage: `<main>` with `min-h-dvh w-full flex items-center justify-center overflow-x-hidden p-3 sm:p-8`
  and solid `backgroundColor` driven by the selected canvas tone (`#F4F2EC` default). Also set
  `overflow-x: hidden` on `html` and `body` with `#root { min-height: 100dvh }`.
- Mount `<section>`: `w-full max-w-185` (740 px max), `rounded-[22px]`, `border border-[#E1DCD0]`,
  `bg-[#FAF9F5]`, `p-2.5 sm:p-3.5` (10 px mobile mat, 14 px desktop mat), soft museum shadow
  (`0 24px 60px -20px rgba(28,25,23,0.12)` plus a tight ambient shadow). At 1440×900 the inner
  viewport renders approximately 710×444 px at exact 16:10, completely visible without scrolling
  and surrounded by generous uniform alabaster margin.
- Below viewport (`mt-3`, `px-1`, `flex flex-col justify-between gap-3 sm:flex-row sm:items-end`):
  - Left: `<h1>` in Cormorant Garamond 600 (`text-[21px] sm:text-[24px]`, espresso) formatted as
    `<index> · <title>` (`01 · Blueprint to Sunlit Pavilion` on load), followed by `mt-2.5`
    wrapping row (`gap-1.5`) of three rounded-full switcher pills: `Pavilion`, `Coast Grade`,
    `Ridge Light`. Pills have `min-h-10` (40 px), `px-3.5`, `text-[12.5px]`, `aria-pressed`;
    active pill is espresso fill with ivory text and subtle shadow, inactive pills are limestone
    text warming to espresso on hover. At 390 px all three fit in one row with zero overflow.
  - Right: mono tabular telemetry `48% / 52%` updating live with integer split and summing to 100%,
    plus small keycap hints (`←`, `→` in bordered `kbd` caps) with `Fine scrub`.
- On mobile (390×844) the component fills `calc(100vw - 24px)` width, keeps exact 16:10 aspect
  ratio, and never produces horizontal page scroll.

## Three bespoke pixel-aligned artwork pairs (`src/components/CompareArtworks.tsx`)

Create six pure inline SVG compositions with `viewBox="0 0 1600 1000"`,
`preserveAspectRatio="xMidYMid slice"`, `className="block h-full w-full"`, wrapped in
`aria-hidden="true"` containers inside the slider. Use `useId()` (stripped of non-alphanumerics)
to namespace all `<defs>` gradient/pattern/filter/clipPath IDs. Every Before/After pair MUST
import the same module-level geometry constants and silhouette path functions so architectural
outlines, horizons, columns, cliffs, mullions and furniture sit at identical coordinates.
Generate any grain/jitter positions with a deterministic seeded PRNG at module scope — never
call `Math.random()` during React render. Memoize all six SVG components with `React.memo` and
memoize the `before` / `after` ReactNodes by `activePlate` so scrubbing never re-renders SVG.

1. **Pair 1 — Courtyard (`pavilion`, index `01`, title `Blueprint to Sunlit Pavilion`)**
   - Readout labels: `CAD DRAFT` (left), `TRAVERINE` (right).
   - **Shared 3D pinhole camera model:** define `CAM = { f: 1600, camH: 2.1, horizonY: 455, cx: 800 }`
     and `proj(X, Yh, Z) = [cx + (X/Z)*f, horizonY + ((camH - Yh)/Z)*f]`. Every architectural point
     in BOTH Before and After is computed through `proj`, so screen coordinates match to the pixel.
     - Pavilion horizontal center `PC_X = -0.4` (in 3D meters) so the central arch axis projects to
       screen `x = 768` (48% of the 1600 viewBox — hairline splits central arch cleanly at initial load).
     - Portico front plane `Z = 16`, rear arched wall `Z = 20`, base `yBase = 0.36 m`, column top
       `yColTop = 3.88 m`, entablature `roofY0 = 3.88`, `roofY1 = 4.18`, parapet `parapetY = 4.3`
       with cornice overhang `0.42 m` toward viewer and `0.28 m` laterally.
     - 5 round arches on rear wall centered at `X = PC_X + [-4.8, -2.4, 0, 2.4, 4.8]`, half-width
       `0.78 m` (screen radius `62.4 px`), springline `Yh = 2.12 m`, semicircular SVG `A rx rx 0 0 1`
       arc down to `baseY`. Rear wall uses one compound path (outer rectangle + 5 arch paths with
       `fillRule="evenodd"`) so CAD and render share exact arch cutouts.
     - 6 square portico columns (`colHalf = 0.18 m`) at `X = [-6.4, -4.0, -1.6, 0.8, 3.2, 5.6]`,
       `Z = 16` (screen centers `160, 400, 640, 880, 1120, 1360`), each projecting `frontFace`,
       `sideFace` and `topFace` quads.
     - 3 stepped plinth boxes (`Z` ranges `14.3–14.9`, `14.9–15.5`, `15.5–20.2`, tops `0.12/0.24/0.36 m`,
       half-widths `6.85/6.65/6.45 m` around `PC_X`), each with top quad and front riser quad.
     - Right timber pergola from `attachX = rightX - 0.1` to `outerX = PC_X + 8.6`, `Z` from `16.7` to
       `20.5`, beam height `3.62 m`: 2 square posts at `Z = 17.0` and `20.2`, outer longitudinal beams
       and **10 timber rafters** with `0.055 m` half-thickness.
     - Parallel-sun ground shadow helper: `groundShadow(X, Yh, Z)` maps to
       `proj(X + Yh*0.48, 0, Z + Yh*0.26)`; compute convex hulls of shadow corners for column shadows,
       pergola post shadows and 10 rafter shadow stripes on the ground.
     - Perspective pool: inner water surface at `Yh = -0.06` with 3D corners `(-5.2, -0.06, 11.1)`,
       `(1.8, -0.06, 11.1)`, `(1.8, -0.06, 14.5)`, `(-5.2, -0.06, 14.5)` and a stone coping outer
       trapezoid `(-5.55, 0.015, 10.76)` / `(2.15, 0.015, 10.76)` / `(2.15, 0.015, 14.82)` / `(-5.55, 0.015, 14.82)`
       (compound `evenodd` ring for coping, inner path for water clip).
     - Perspective paving grid on ground (`Yh = 0`): transverse courses at `Z` in
       `[9.3, 9.8, 10.4, 11.1, 11.9, 12.8, 13.8, 14.9, 16.2, 17.7, 19.5, 21.8, 24.8, 29]` and 27
       longitudinal rays at `X = -10.4 + i*0.8` (`i = 0..26`) from `Z = 9.2` to `Z = 36`. Full-bleed
       ground polygon from `proj(0, 0, 36)[1]` down to `y = 1000` so the render layer never exposes
       the blueprint fallback background anywhere.
     - Cypresses: 8 trees defined by `[X, Z, heightM, halfWidthM]`:
       `[-8.9,17.2,5.1,0.46]`, `[-7.4,16.6,5.5,0.5]`, `[-7.3,18.9,4.6,0.43]`, `[-5.9,20.8,4.2,0.4]`,
       `[7.6,16.2,5.4,0.5]`, `[8.8,18.4,5.7,0.52]`, `[7.1,20.4,4.5,0.42]`, `[10.1,20,5.1,0.46]`.
       Screen outline via `cypressOutline` (26-step flame envelope `sin(π t^0.68)(1 - 0.12t)` with
       gentle sinusoidal scallops, converted to a smoothed closed midpoint-quadratic path) — one
       `d` string shared for CAD stroke and render `<clipPath>`.
     - Garden beyond arches at `Z = 25 m`: low garden wall (`Yh = 0..1.15 m`) and 8 olive canopies at
       `X = [-6.2, -4.4, -2.5, -0.5, 1.4, 3.2, 4.9, 6.5]`, height `2.25 m` (`+0.15` alternating).
   - Before (perspective CAD wireframe): blueprint slate `#16202E` radial to `#101924`, 40 px minor /
     200 px major grids, projected ground perspective grid in `#3E6587`, dashed horizon at
     `CAM.horizonY` and hill contours, dashed garden wall + circles for olive crowns, cypress
     outlines with 45° hatch fill + inner dashed contour ring and axis line, rear arched wall
     compound (`fillRule="evenodd"`) stroked `#A6D5F4` with impost marks and arch axis lines, step
     risers hatched with bright nosings, pergola rafters/beams/posts in cyan wireframe, portico
     column front faces filled `#16202E` with `#E0F3FF` 2.2 px stroke and dashed vertical centerlines,
     entablature faces outlined, numbered grid bubbles `1`–`6` in r=15 circles at `y = 193`, overall
     dimension line at `y = 154` (`x = 220..1380`, 45° ticks) with `12.80 m` label box centered at
     `x = 544` (deliberately left of the 48% divider so it never splits in half), dashed
     construction circle around central arch spring point, water hatch inside pool with
     `WL -0.06` label, and opaque drafting title block at `x = 92, y = 836, w = 282, h = 98` below
     the pool on the open terrace zone (`COURTYARD PAVILION`, `PERSPECTIVE · SCALE 1:50`, `1 : 50`,
     `A-101`). No calendar years.
   - After (rendered perspective pavilion): Mediterranean sky `#8BBBD8` → `#C9DFE8` → `#F0E8D4` →
     `#F9E9CC` with soft cirrus streaks and upper-left sun halo, atmospheric hills (`#C5C8B3`,
     `#AEB79D`) and layered olive canopies (soft radial `#9AA878` → `#7E8F62` → `#5E714B` blobs),
     full-bleed ground gradient `#DFD0B4` → `#EBDCC0` → `#E3D1B0` with shared perspective slab
     joint lines + bevel highlights, ground cast shadows (`#8B673E` at `0.2` opacity for columns,
     posts and rafter stripes; cypress shadows at `0.22`), bright sunlit floor patches inside loggia,
     arched wall with horizontal-vein travertine `<pattern>` (`#EDE0C5` base with `#D2BB92`/`#C8AC80`
     veins) and warm gradient glaze, inner arch soffit reveal shading on right sides + crisp left
     archivolt highlight strokes + impost blocks, warm loggia floor shade quad, steps with cream
     treads and stone risers, portico columns in `#FBF3E2`→`#EFE2C6`→`#D6BE96` gradient with darker
     `#BFA176` right faces and plinth/capital blocks, shaded soffit (`#4F371F` at 0.58), travertine
     entablature with molding shadow line, timber pergola in warm browns (`#9B6C42` rafters, `#A6784C`
     posts, `#D4A775` beam top), cypresses rendered by drawing base `#273E2D` then **125 small
     vertical ellipses clipped to the shared cypress outline** colored by sunlit-left bias
     (`#7A9156` / `#5D7848` / `#3F5C3D` / `#2C4732`) plus a soft left rim highlight ellipse, pool
     coping ring (`#E8D8BA`) and clipped water (`#9EC2C8` → `#6E9AA2` → `#3F6D7A`) with mirrored
     pavilion/arch/tree reflection (`translate(0, farY*1.9) scale(1, -0.9)` at `0.36` opacity through
     a static `feTurbulence` + `feDisplacementMap` (`scale=15`) + blur ripple filter) plus 38 shimmer strokes.

2. **Pair 2 — Coast grade (`beacon`, index `02`, title `Flat Log to Golden Print`)**
   - Readout labels: `LOG FLAT` (left), `FILM PRINT` (right).
   - Shared geometry: sea horizon at `y = 430`, sun at `(1265, 452)`, distant left cape and right
     island (`x = 1370..1600`), broad rocky promontory polygon running from `(0, 664)` up to plateau
     `y ≈ 516..529` between `x = 420..1062` and stepping down to sea at `(1452, 1000)` (15-point
     `cliffOutline`), 6 shared `strata` ledge polygons and **46 shared mineral fracture polylines**
     (`COAST_ROCK_LINES`, seeded PRNG) clipped to cliff outline. Hero beacon centered at **`x = 769`**
     (so initial 48% hairline at `x = 768` bisects the lantern and shaft!): plinth `x = 717, y = 504,
     w = 104, h = 18`; tapered shaft `(727,504) (745,268) (793,268) (811,504)`; gallery `x = 731, y = 256,
     w = 76, h = 12` with 7 railing posts at `y = 235..256`; lantern room `x = 747, y = 198, w = 44,
     h = 38` with 3 mullions; dome `M739 198 C739 170 799 170 799 198 Z` and finial to `y = 156`.
     Keeper's cottage `x = 813..921, y = 480..522` with pitched roof peaking at `(867, 455)`, chimney
     `(889, 440, 12×22)`, door and two windows. Sailboat hull `(1186..1254, y = 664..678)`, mast `x = 1220`
     from `590` to `664`, main and jib sails; 4 gulls and 40 shared horizontal swell lines.
   - Before (flat LOG footage): authentic low-contrast log look — milky lifted blacks
     (`#B9C2C4` full-frame veil at `0.12`), narrow grey-blue value range (`#9BA6AA`→`#BCC3C4` sky,
     `#8B989D`→`#7B898F` sea, `#707A7F` cliffs with barely separated `#777F83`/`#6A7479`/`#7C868A`
     strata and subtle `#687277` fracture lines at `0.4` opacity, `#A4ACAE` tower body with only a
     narrow `#909A9D` shadow band, compressed pale sun circle `r = 64` at `opacity 0.2`). Must read
     as genuinely flat ungraded log footage, not merely darkened.
   - After (graded golden-hour print): Prussian zenith `#0E3148` grading through `#236277` to amber
     `#FAD17C` horizon; radial sun halo `r = 360` plus sun disc `r = 31` (`#FFF5CC`); lit cirrus;
     warm hazy headlands; sea gradient `#CE904B` → `#366975` → `#194E65` → `#0C2A40` with a
     **Gaussian-blurred trapezoidal reflection band** (`x = sunX ± 34` at horizon widening to
     `sunX ± 175` at `y = 900`, vertical gradient `rgba(255,217,138,0.46)` → 0, `feGaussianBlur
     stdDeviation = 18` so edges have zero hard seams) and **78 golden specular glints** weighted
     toward the sun centerline; lantern halo (`r = 118` at `(769, 217)`) and soft light beam cone
     from `(791, 204)` to `(1350, 118..304)`; warm ochre/sienna sunlit cliff planes contrasted with
     irregular deep Prussian crevices (`#223B4F`–`#294559`, organic multi-point polygons rather than
     sharp rectangles), strata and fracture lines in warm ochre/dark umber, gold sun rim along
     right slope; long leftward raking cast shadows; golden grass tufts; tower lit with
     `#2F4E65` → `#6D7E82` → `#E5AC6C` → `#FBD598` gradient; glowing lantern glass `#FFE9AE` with
     `#FFF8DA` core; warm cottage windows; cinema vignette plus `feTurbulence` film grain overlay
     (`baseFrequency = 0.85`, `numOctaves = 2`, desaturated via `feColorMatrix`, `opacity 0.13`,
     `mixBlendMode: 'overlay'`).

3. **Pair 3 — Ridge light (`ridge`, index `03`, title `Alpine Noon to Blue Hour`)**
   - Readout labels: `MIDDAY` (left), `TWILIGHT` (right).
   - Shared geometry: `RIDGE_PEAKS` — 15 mountain silhouette points (`(0,446)`, peaks at `(352,246)`,
     `(534,282)`, `(772,306)`, `(1024,218)`, `(1256,284)` etc.) with **12 snow caps whose vertices are
     convex combinations of `(peak, leftNeighbor, rightNeighbor)`** so every snow polygon sits strictly
     inside its mountain face, plus 6 shared lit/shaded rock facet polygons. Mid forested ridge and
     meadow ridge polygon at `y = 646..708`. **10 conifer trees** drawn with `coniferOutline` — 10
     tiers of **curved drooping boughs** built from quadratic Beziers (`innerW = w*0.64` so foliage
     is full rather than skeletal), shared between Day forest fill / clipped highlight-shadow
     ellipses and Night indigo silhouettes. Modern ridge house (stone plinth `x = 384..1216` at
     `y = 644..662`, timber deck `x = 276..1324`, cedar blocks `x = 396..588` and `1052..1216` with
     `14 px` slat rhythm, glass curtain wall `x = 588..1052, y = 456..644` with 7 mullions, roof
     fascia `x = 344..1256, y = 430..452`, chimney `x = 1096..1142, y = 386..452` + cap at `y = 380`).
     Shared furniture inside glass (table, legs, 3 chairs, sofa, pendant cords at `714/794` + bar
     `686..822` at `y = 496`, floor lamp stem `x = 1012` + trapezoid shade), shared balustrade posts
     and 5 boulders.
   - Before (alpine noon): azure sky `#2B7FCE` → `#74B5EA` → `#C3E2F7` with soft multi-lobed white
     cumulus (no isolated ellipses), blue-grey peaks `#86A6C7` → `#C4D9EC` with facet shading and
     `#F7FBFF` fitted snow caps, `#628275` mid ridge, meadow `#819C53` → `#4D6833`, warm cedar
     `#B9804E` / `#9D683D`, interior furniture and pendant/lamp shades in `#4A443C` behind
     sky-blue glass with diagonal reflection streaks, dark `#22282C` roof, timber deck and cool
     glass balustrade, lit granite boulders, conifers in `#2D5034`/`#3A5F3C` with clipped left-sunlit
     `#51764A` and right-shade `#23432A` ellipses inside their outline.
   - After (blue hour): indigo sky `#0B152E` → `#17264E` → `#2E4475` → `#5B6791` to faint dusk
     `#CA9578` horizon; **120 seeded stars** (some with tiny cross flares) drawn *behind* mountains;
     crescent moon at `(1268, 142)` with halo; indigo peaks `#263963` with cool facets and faint
     `#7D94C2` snow caps at `0.42` opacity; mid ridge `#1A284A`, meadow `#111C35`, conifers in
     `#0B1428` / `#101B33`; warm interior glow (`#E99A43` → `#FFD27C` → `#F2A348` + radial glow),
     furniture silhouettes `#5C3015`, pendant light cone and bright bar `#FFF6D6`, glowing floor lamp
     with halo; cool plum-brown cedar (`#3D3140`/`#4B383E`) with warm interior bounce near glazing
     and warm soffit bounce; warm volumetric light spill on terrace (`mixBlendMode: 'screen'`) with
     crisp mullion shadow bars fanning outward; warm balustrade glints and moonlit boulder rims.

## Slider component (`src/components/EditorialCompareSlider.tsx`)

Must be **self-contained**: import ONLY from `'react'`, using inline SVG chevrons and callbacks
for external audio/state. Export `EditorialCompareSlider` (wrapped in `forwardRef`), types and
`CompareSliderHandle` (`setSplit(percent)`, `playSweep()`, `stopSweep()`).

Props: `before`, `after` (ReactNode), `beforeLabel` (`BEFORE`), `afterLabel` (`AFTER`),
`initialSplit` (48), `minSplit` (3), `maxSplit` (97), `homeSplit` (5), `endSplit` (95),
`detentStep` (5), `damping` (`'silky' | 'snappy' | 'direct'`, default `'silky'`), optional
`springConfig` override, `showPills` (true), `reducedMotion` (optional override, otherwise
tracks `matchMedia('(prefers-reduced-motion: reduce)')`), `ariaLabel`, `className`,
`onDetent(split, isCenter)`, `onInteract(kind)`, `onSplitChange(integerPercent)`,
`onSweepChange(sweeping)`.

### Physics and rendering loop

- Render `after` absolutely inset-0 underneath and `before` absolutely inset-0 on top clipped by
  `style.clipPath = inset(0 (100 - pos)% 0 0)` (`will-change-[clip-path]`). Keep hairline and
  knob inside a positioned overlay updated via `dividerRef.current.style.left = pos + '%'`.
- Spring integration in `requestAnimationFrame` with semi-implicit Euler and substeps ≤ 1/240 s
  (dt clamped to ≤ 1/30 s):
  - `silky`: `{ stiffness: 165, damping: 24, mass: 1 }`
  - `snappy`: `{ stiffness: 360, damping: 34, mass: 1 }`
  - `direct`: `{ stiffness: 980, damping: 62, mass: 1 }`
- Loop sleeps (`cancelAnimationFrame` / returns without rescheduling) when settled
  (`|target - pos| < 0.004` and `|v| < 0.01` and no active drag or sweep). Cancel rAF on unmount.
- Keep `position`, `target` and `velocity` in refs. Only push React `displayPercent` state when
  `Math.round(position)` changes (used for pills and `aria-valuenow`), and write `clip-path`,
  `left` and pill opacities directly to DOM refs inside the frame callback.
- Initial first paint must already render at `initialSplit` (inline initial styles) — never gate
  visibility behind IntersectionObserver or `opacity-0` entrance classes.

### Input handling

- Viewport has `aspect-[16/10]`, `rounded-[14px]`, `overflow-hidden`, `touch-none`, `select-none`,
  `cursor-ew-resize` (`cursor-grabbing` while dragging), and `bg-[#16202E]` fallback.
- Pointer: on primary-button `pointerdown` anywhere in viewport, call `onInteract('pointer')`,
  capture pointer (`setPointerCapture` inside try/catch), focus knob (`preventScroll: true`).
  If press started on the knob (`knobRef.current.contains(target)`), preserve finger offset
  (`position - pointerPercent`); otherwise set target to `pointerPercent` for click-to-jump.
  Track `pointermove` only for the active captured `pointerId`, stop any sweep immediately on
  direct input, and release capture on `pointerup` / `pointercancel` / `lostpointercapture`.
- Handle element: `role="slider"`, `tabIndex={0}`, `size-11` (44 px touch target) centered on the
  hairline (`absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2`), 1.5 px white border,
  frosted `bg-white/35 backdrop-blur-md` surface with soft multi-layer shadow, espresso chevrons
  that part outward by 0.5 unit on hover/drag; scale to `scale-108` on hover and while dragging
  with heightened glow. Visible `focus-visible` ring in `#C89B63`.
- Hairline: `1.5px` (`w-[1.5px]`) pure white vertical line with subtle dark glow shadow so it
  reads cleanly over bright and dark artwork alike.
- Keyboard on handle (`onKeyDown`, `event.preventDefault()` on handled keys):
  - `ArrowLeft`/`ArrowDown` −1% (−5% with Shift); `ArrowRight`/`ArrowUp` +1% (+5% with Shift)
  - `Home` → `homeSplit` (5%); `End` → `endSplit` (95%)
  - `Space` (ignore `event.repeat`) → `onInteract('keyboard')`, toggle pendulum sweep on/off.
- Pendulum sweep (`playSweep()`): ~5.2 s total, three cosine-eased legs from current origin to
  ~84% high mark, down to ~16% low mark, and back to origin, feeding targets into the spring so
  motion glides organically. Cancels on user pointer/key input. Under reduced motion, never run
  continuous motion: jump straight to center 50%.
- Readout pills: warm ivory frosted glass capsules at `top-2.5 left-2.5 sm:top-3.5 sm:left-3.5`
  and `top-2.5 right-2.5 sm:top-3.5 sm:right-3.5`, `rounded-full border border-white/75
  bg-[#FAF9F5]/84 backdrop-blur-md font-mono uppercase`, muted label in `#78716C` separated by a
  muted `·` and bold espresso numeral (`font-semibold text-[#1C1917] tabular-nums`), font size
  `text-[9.5px]` on mobile and `sm:text-[11px]` on `sm+`. Text is `<beforeLabel> · X%` and
  `<afterLabel> · Y%` with `X + Y === 100` strictly. Collision fade is measured from **real
  pill bounds via `ResizeObserver`** (`metricsRef` caching `viewportW`, `leftPillRightPx` and
  `rightPillLeftFromRightPx`; fallback approximations when pills hidden) so zero layout reads
  happen inside rAF: left pill opacity is `smoothstep((leftLinePx - (leftPillRightPx + 8)) /
  min(viewportW * 0.15, 96))` (and symmetrically on the right) — meaning the pill fades gently
  to opacity **0 before the hairline ever reaches it**, never overlapping the divider at any
  screen size or label length. Both pills are `pointer-events-none` and rendered only when
  `showPills` is true.
- `aria-valuemin`/`max`/`now`/`valuetext` (`"<beforeLabel> X%, <afterLabel> Y%"`) and
  `aria-orientation="horizontal"` kept in sync.
- Detent ticks: track `Math.round(position / detentStep)` bucket inside rAF and call
  `onDetent(position, bucket === 10)` whenever the *actual* animated position crosses a 5% bucket.

## Web Audio (`src/lib/compareAudio.ts`)

- Export `CompareAudioEngine` class and `getCompareAudio()` singleton helper; file has zero imports.
- `unlock()` is the ONLY method that constructs `new AudioContext()` (with `webkitAudioContext`
  fallback) or calls `context.resume()`. Callers invoke `unlock()` exclusively inside trusted
  user gesture handlers (`onInteract` from slider `pointerdown`/`keydown`, and click handlers of
  mute, plate tab, Auto Sweep, Reset buttons).
- Playback methods (`tick`, `plateClick`) never create or resume a context — they silently return
  unless context exists, is `'running'`, and is not muted.
- Synthesize a deterministic noise buffer once at unlock (seeded PRNG).
  - `tick(isCenter)`: bandpass-filtered noise burst (3650 Hz, Q=3.8, peak gain 0.034, 22 ms decay;
    at center 2350 Hz, Q=2.6, peak gain 0.048, 34 ms decay) plus a tiny triangle body oscillator
    (1780→1180 Hz normally, warmer 1120→720 Hz at center, gain ≤0.022). Rate-limit to one tick
    per 26 ms. Pass `{ reducedMotion: true }` to suppress during reduced motion.
  - `plateClick()`: soft 48 ms lowpass-filtered noise click (cutoff 2100 Hz) + 65 ms sine thump
    sweeping 360→150 Hz at low gain (≤0.055).
  - Mute button click unlocks audio, flips `muted` state and `audio.setMuted`, and plays a soft
    confirmation center tick immediately when unmuting.

## Crossfade plate switching (`src/components/PlateArtworkPair.tsx`)

- Separate `CompareArtworkPair` instances sit inside the slider's `before` and `after` slots and
  are wrapped in `memo`.
- When `activePlate` prop changes, render previous plate underneath at full opacity and incoming
  plate on top with a `260 ms ease-out` opacity keyframe (`0` → `1`, `both` fill); unmount the
  previous plate after ~280 ms timeout. Under `prefers-reduced-motion: reduce`, CSS disables the
  animation so switching is instantaneous. Divider position is outside the crossfade and never moves.

## Corner chrome, Controls popover and Code drawer

- Outer fixed wrapper: `fixed bottom-4 right-4 z-30` with attribute **`data-stage-chrome`**
  (neutral hook for host galleries to hide chrome in card thumbnails and hover videos). Inside
  is a `relative` container holding the popover and the capsule pill.
- Capsule pill: `h-9.5` (38 px), `rounded-full`, `border border-[#E1DCD0] bg-[#FAF9F5]/95
  backdrop-blur-md`, soft shadow, horizontal flex of three triggers separated by `w-px h-4 bg-[#E1DCD0]` dividers:
  1. Sound button (`Volume2` when unmuted, `VolumeX` in muted grey when muted), `aria-pressed`
     reflecting sound-on state, descriptive `aria-label` for mute/unmute action.
  2. `Controls` button (`SlidersHorizontal` icon + text), `aria-expanded`, `aria-haspopup="dialog"`,
     `aria-controls="stage-controls-popover"`; turns solid espresso with ivory text while open.
  3. `Code` button (`Code2` icon + text), same aria pattern; solid espresso while drawer open.
  Buttons use 140 ms hover wash and `active:scale-95` press feedback. Both panels start closed.
- Controls popover: anchored `absolute bottom-13 right-0` (52 px above bottom of container, just
  above the 38 px pill), `w-74` (296 px), `max-w-[calc(100vw-32px)]`, `rounded-2xl` (16 px),
  `bg-[#FAF9F5]/96 backdrop-blur-xl border border-[#E1DCD0] p-4` with elevated warm shadow and
  180 ms `popover-in` animation. Contains:
  - Serif title `Stage controls` + short muted subtitle.
  - `SPRING DAMPING`: segmented group `Silky` / `Snappy` / `Direct` (`aria-pressed`).
  - `READOUT PILLS`: inline `Shown` / `Hidden` segmented toggle (section labels use
    `whitespace-nowrap` and `shrink-0` so labels never wrap awkwardly; canvas swatch dots use
    `border-[#1C1917]/22` so pale swatches stay visible on ivory).
  - `STAGE CANVAS`: three full-width option rows with 16 px circular swatch dot, label and mono hex:
    `Alabaster #F4F2EC`, `Warm Linen #EAE5DA`, `Gallery Dark #121210` (all solid background fills).
  - `QUICK ACTIONS`: two buttons side by side: `Auto Sweep` (Play icon, dark espresso primary,
    shows `Sweeping…` while sweep is active via `onSweepChange`) and `Reset 50%` (RotateCcw icon,
    bordered ivory secondary, smoothly springs divider to 50% and stops sweep).
  - Bottom hairline row with small muted inspiration credit: `Concept inspired by` +
    `VibeFather ↗` linking to `https://vibefather.ai/t/editorial-before-after-compare-slider`
    (`target="_blank" rel="noopener noreferrer"`). This lives inside the popover so the main
    stage has zero permanent footer.
  - Closes on Escape (return focus to Controls button) or pointerdown outside the chrome container.
- Code drawer:
  - Mounted only when open so it can never cause horizontal overflow while closed. Backdrop
    `fixed inset-0 z-40 bg-[#121210]/30 backdrop-blur-[2px]` (click closes). Slide-over `<aside>`
    `role="dialog" aria-modal="true"` fixed `inset-y-0 right-0 z-50`, `w-full max-w-135` (540 px),
    `rounded-l-[14px] border-l border-[#292524] bg-[#141210] text-[#F5F2EB]`, 240 ms slide-in.
  - Header: mono eyebrow `EXPORT · REACT + TAILWIND`, file name `EditorialCompareSlider.tsx`,
    `Copy TSX` warm-ochre pill button (`Copy` icon → `Check` icon and `Copied TSX` green-tinted
    state for 2 s on success) and `X` close button. Short description line plus pills showing
    active damping label and pill visibility.
  - Body: `<pre>` with internal `overflow-auto` (`min-h-0 flex-1` inside `overflow-hidden`
    wrapper) rendering line-numbered code with lightweight React-span syntax highlighting
    (track multiline `/* */` comments across lines; color keywords terracotta `#E59A7B`, strings
    warm sand `#DCC08A`, JSX tags soft azure `#9CC5E8`, comments muted italic `#8C8478`; never use
    `dangerouslySetInnerHTML`). Memoize highlighted lines by `code` so clicking Copy never
    re-tokenizes. Footer bar shows a one-line integration note.
  - Behavior: `navigator.clipboard.writeText` with textarea + `execCommand('copy')` fallback;
    focus trap on Tab/Shift+Tab; Escape or backdrop click closes and returns focus to Code button;
    locks `document.body.style.overflow` while open with scrollbar-width `paddingRight` compensation
    and restores both on cleanup.
- Exported code generator (`src/lib/codeExport.ts`):
  - Import `EditorialCompareSlider.tsx?raw` and `compareAudio.ts?raw` so the exported file embeds
    the exact running implementation verbatim, plus a header doc comment with `Casa Meridiana`
    and usage notes, plus an exported `ExampleCompareStage()` component demonstrating
    `<EditorialCompareSlider>` wired to `CompareAudioEngine` (`onInteract` unlocks audio,
    `onDetent` calls `tick`) and local placeholder `<img src="./before.webp" ...>` /
    `./after.webp` nodes. Reflect current `damping`, `showPills`, active pair labels and
    `initialSplit` in that example's props. The entire exported TSX must contain zero external
    URLs, zero CDN links and only import from `'react'`.

## Accessibility, reduced motion and quality gates

- Semantic landmarks: one `<main>`, one `<section>` labelled with studio context, `<h1>` for the
  active plate caption, `<h2>` for popover and drawer titles. Buttons have readable names and
  `aria-pressed` where toggles; decorative icons and SVGs are `aria-hidden`.
- Visible `focus-visible` rings on every interactive control (`#C89B63` accent). Minimum 44 px
  grip knob touch target and ≥40 px tab pills. `touch-none` on viewport prevents vertical scroll
  interference during touch scrubbing.
- Reduced motion: initial paint unaffected; spring snaps immediately to target on all inputs;
  no automated pendulum travel; plate crossfade and popover/drawer keyframes disabled; scrub
  tick sounds suppressed.
- Pass repository gates:
  - `npm test`
  - `npm run validate` (canonical Tailwind classes — e.g. `max-w-185`, `w-74`, `bottom-13`, `h-9.5`,
    `max-w-135`, `scale-108`, `active:scale-98` — never `w-[296px]` or `max-w-[740px]` even inside
    template-string code in `.ts` files)
  - `npm run build -- --slug architectural-compare-slider` then `npm run screenshot -- --slug
    architectural-compare-slider` (1440×900 WebP under 1 MB) and `npm run screenshot -- --slug
    architectural-compare-slider --check` (1440 / 768 / 390 with zero console/page errors, zero
    failed resources, zero horizontal overflow)
  - Full `npm run build` and `npm run sync` for README showcase count; `meta.json` declares
    `source.type: "inspired-by"` with the inspiration URL and `license: "MIT"`, with an honest
    Build history section in `README.md` and provenance in `ASSETS.md` and `CREDITS.md`.
