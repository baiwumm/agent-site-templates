# Build Brief: ProofPress — Letterpress & Riso Compare Slider

Build a single-screen printmaker proofing bench in **Vite + React 19 + TypeScript + Tailwind CSS 4**
whose centerpiece is a spring-smoothed before/after compare component comparing ink key blocks
against spot-colour overprints. It is a self-contained component stage, not a marketing page.

## 1. Stack, fonts and asset rules

- Vite with `base: './'`, React 19, TypeScript strict mode, Tailwind CSS v4 (`@import 'tailwindcss'`).
- Self-host fonts from Fontsource npm packages (no Google Fonts or external CDN URLs):
  - `@fontsource/archivo` (500, 600, 700, 800) for display headings and wordmark (`--font-display`).
  - `@fontsource/inter` (400, 500, 600) for UI body (`--font-sans`).
  - `@fontsource/jetbrains-mono` (400, 500, 600) for ruler, stamp tags and telemetry (`--font-mono`).
- `lucide-react` may be used **only** for the floating corner chrome, Controls popover and Code
  drawer icons. The exported slider and Code drawer output must not import any icon package.
- No external images, no external audio files, no analytics or third-party network requests.
  All artwork is inline SVG in code and all sound is synthesized with Web Audio.
- No `localStorage`, no cookies, no page nav, no hero copy and no permanent footer.
- Put brand strings, canvas swatches, damping labels, plate metadata and all visible UI strings
  in `src/content.ts`, and inject `documentTitle` and `description` into `index.html` from a small
  Vite plugin so the served HTML title is never blank.

## 2. Visual identity — ProofPress bench

- Full-viewport bench stage (`min-h-dvh flex items-center justify-center overflow-x-hidden`)
  with default solid background **Press Walnut `#211D19`** and a subtle radial dot grid
  (`radial-gradient(rgba(244,237,220,0.13) 1px, transparent 1px)` at `20px 20px`).
- Stage padding `px-3 pt-6 pb-28` on mobile and `sm:px-6 sm:pt-8 sm:pb-28` on desktop so the fixed
  bottom-right chrome capsule never covers the docket card.
- Center one **press job docket** (`section`, `max-w-200` = 800 px, `rounded-[8px]`,
  `border-2 border-[#161310]`, background `#EFE6D2`, hard offset shadow
  `shadow-[10px_12px_0_rgba(12,10,8,0.42)]`, `overflow-hidden`).
- **Header strip** (background `#E4D6B8`, `border-b-2 border-[#1B1713]`, `px-3.5 py-2.5` mobile /
  `sm:px-5`): left is a 28 px vermilion registration-square logo (`#E4572E` rounded square, dark
  2 px border, cream crosshair target) + `PROOFPRESS` in Archivo 800 uppercase 18–20 px tight
  tracking + a mono badge `PRESS BENCH 04` (hidden below `sm`); right shows `250 GSM COTTON RAG`
  in mono 10.5 px (`hidden md:inline`) and a solid ink pill `JOB PP-101` (updates with active
  plate job code `PP-101` / `PP-102` / `PP-103`, background `#1B1713`, text `#F4EDDC`).

## 3. RegistrationCompareSlider component

Create a self-contained component `src/components/RegistrationCompareSlider.tsx` that imports
**only from `react`** (`forwardRef`, hooks and types). It exports:

- `DampingPreset = 'silky' | 'snappy' | 'direct'`
- `SpringConfig { stiffness; damping; mass }`
- `CompareSliderHandle { setSplit(percent: number): void; playSweep(): void; stopSweep(): void }`
- `RegistrationCompareSliderProps` (`before`, `after` ReactNodes; optional `beforeLabel`,
  `afterLabel`, `initialSplit`, `minSplit`, `maxSplit`, `homeSplit`, `endSplit`, `detentStep`,
  `damping`, `springConfig`, `showPills`, `reducedMotion`, `ariaLabel`, `className`, and callbacks
  `onDetent(split, isCenter)`, `onInteract(kind)`, `onSplitChange(percent)`, `onSweepChange(sweeping)`)
- `RegistrationCompareSlider` (`forwardRef<CompareSliderHandle, RegistrationCompareSliderProps>`).

Physics and input behaviour:
- Presets: `silky` `{ stiffness: 165, damping: 24, mass: 1 }`, `snappy` `{ 360, 34, 1 }`, `direct`
  `{ 980, 62, 1 }`. Integrate semi-implicit Euler spring in `requestAnimationFrame` with `dt`
  clamped to `1/30` s and write `clip-path: inset(0 ${100 - pos}% 0 0)` and divider `left` directly
  to DOM refs (never setState at 60 fps; only report rounded integer changes via
  `onSplitChange` and internal display state). Stop the loop when settled (`|target-pos| < 0.01`
  and `|velocity| < 0.02`).
- Pointer capture on the viewport (`touch-none select-none`): grabbing the carriage preserves
  finger offset from the rule; pressing elsewhere springs toward the click point. Releasing
  capture (`pointerup` / `pointercancel` / `lostpointercapture`) cleanly ends the drag.
- Keyboard on the focused slider handle (`role="slider"`, `tabIndex={0}`,
  `aria-orientation="horizontal"`, `aria-valuemin/max/now`, `aria-valuetext` describing both
  layers' percentages): `ArrowLeft`/`ArrowDown` `-1%` (`-5%` with Shift), `ArrowRight`/`ArrowUp`
  `+1%` (`+5%` with Shift), `Home` → `homeSplit`, `End` → `endSplit`, `Space` toggles `playSweep()`
  without repeating on key-repeat.
- `playSweep()` animates one smooth pendulum sweep between `homeSplit` and `endSplit` over
  ~2.4 s and returns to the origin; direct pointer or key input cancels it immediately and fires
  `onSweepChange(false)`.
- Detent callback fires once per `detentStep` bucket crossing, with `isCenter` true at 50%.
- `prefers-reduced-motion` (via `matchMedia` listener, overridable by `reducedMotion` prop):
  apply target positions immediately without spring oscillation and disable automated sweeps.

Visual chrome inside the viewport (`aspect-[16/10]`, `rounded-[6px]`, `border-2 border-[#161310]`):
- After layer sits full-bleed underneath; Before layer is clipped on the right.
- **Top ruler strip** (`h-5`, `bg-[#1B1713]/88`, bottom border `border-black/40`): 21 flex-spaced
  ticks (0..100 step 5), mono 8 px labels on multiples of 10 (`hidden sm:inline`), taller ticks
  on multiples of 10.
- **Divider rule**: flanking ink hairlines (`w-px bg-black/65`) around a 2 px **cinnabar rule**
  (`bg-[#E4572E]`), glowing slightly while dragging, topped by a small brass downward triangle
  pointer on the ruler (`border-t-[#E7B957]`).
- **Brass crosshair carriage** (`h-14 w-11`, `rounded-[6px]`, `border-2 border-[#161310]`,
  `bg-[#E7B957]`, hard shadow `shadow-[3px_4px_0_rgba(22,19,16,0.55)]`, hover `#F0C462`, active
  scale 1.06): vertical knurled grip bars on left and right edges plus a centered SVG
  registration crosshair (`circle` + crosshair lines + tiny left/right chevrons, `currentColor`).
  `focus-visible:ring-2 focus-visible:ring-[#E4572E]`.
- Two small corner registration crosshair circles near bottom-left and bottom-right with a soft
  dark drop shadow.
- **Ink-stamp tags** when `showPills`: square-cornered `rounded-[3px]` cream cards
  (`bg-[#F4EDDC]/94`, `border-[#1B1713]/30`, hard 2 px shadow) at `top-7 left-3` and
  `top-7 right-3` (`sm:top-8 sm:left-4` / `sm:right-4`), mono uppercase ~10–11 px, showing a small
  square swatch (dark `#1B1713` left, vermilion `#E4572E` right), the label and the bold
  complementary integer percentage (sums strictly to 100%). Fade their opacity smoothly to 0
  using real measured tag bounds (`ResizeObserver` + width metrics) before the divider reaches
  them.

## 4. Proof docket below the viewport

Inside the cream docket card below the slider (`px-3.5 pt-3 pb-3.5 sm:px-5 sm:pb-4`):
- Left block: vermilion index badge (`01`, `bg-[#E4572E]`, mono bold) + title in Archivo bold
  18–21 px, followed by one line of `pressNote` in 11.5 px `#5B5146`.
- Right block (`sm:w-48`): live **INK COVERAGE** meter with two mono percentage numbers above a
  10 px tall bordered two-segment horizontal bar. Left segment width is the left percentage in
  the plate's `coverageLeft` color, right segment in `coverageRight` (transitions 75 ms). Below it
  show `←` `→` keycaps and the hint `Nudge registration`.
- Below a dashed rule: three rectangular plate selector buttons in a 3-column grid
  (`aria-pressed`, min height 40 px, `rounded-[4px]`). Active button: background `#1B1713`, text
  `#F4EDDC`, shadow `2px 2px 0 #E4572E`; inactive: `#F7F1E3` background, `#C9BCA1` border. Each
  shows three overlapping ink-recipe dots (`plate.inks`, `hidden sm:flex`), the short plate name
  and its two-digit index (`hidden lg:inline`).

## 5. Three original SVG proof pairs (`src/components/PrintArtworks.tsx`)

Draw all six scenes as `memo`ized inline `<svg viewBox="0 0 1200 750">` components with
`preserveAspectRatio="xMidYMid slice"`. Use a per-instance `useId()` prefix for filter/pattern
ids (important during crossfades) and deterministic seeded LCG randomness only. Every Before/After
pair must read the **same geometry arrays and path builders** so both sides align to the pixel.

1. **`fern` (default)** — *Key Block to Three-Ink Overprint* (`Shade Fern`, labels `KEY BLOCK` /
   `3-INK RISO`):
   - Shared geometry: a main quadratic frond from `(155,692)` via `(405,330)` to `(880,88)` with
     24 pinna pairs (7 rounded lobes per leaflet, lobe envelope modulated along the leaflet
     length) + a smaller secondary frond from `(1095,708)` via `(975,505)` to `(715,392)` (16
     pairs), 3 rising seed stems carrying 5–6 oval lantern pods each offset left/right from the
     stem with short straight pedicel connectors, and a cluster of ~46 spore dots near `(258,598)`.
   - Before: cotton paper `#F4EDDC` with faint woven fiber pattern, paper-filled leaf outlines in
     `#231F1B` with midrib veins and light diagonal hatching, double-outlined rachis, hatched
     pods with center seams, dashed halo rings, thin double plate frame and corner crosshairs,
     cream specimen plaque bottom-left (`SPECIMEN 01 · SHADE FERN`, bold `KEY BLOCK`,
     `CARBON BLACK · 1 PASS`).
   - After: same paper plus an ochre halo circle (`#EED7A1`, multiply blend), secondary frond in
     lighter moss `#4F8F66`, main frond leaflets in `#2F6B4F` with multiply blend, stems in
     `#2B4A36`, pods in vermilion `#D84B2A` with every third pod in ochre `#E3A92C` and connecting
     pedicels, two-tone spores, vermilion-bordered plaque reading `3-INK RISO` with three color
     chips and `MOSS · VERMILION · OCHRE`.
2. **`koi`** — *Sumi Linework to Indigo Pond* (`Pond Koi`, labels `SUMI KEY` / `INDIGO POND`):
   - Shared geometry: two koi circling an S-curve around `(600,375)` (Koi B is Koi A rotated 180°
     about `(600,375)`). Build each koi along a cubic Bezier spine with a smooth width table,
     blunt rounded nose (semicircular nose arc ordered from the `+normal` side to `-normal` side
     so the polygon never self-intersects), forked tail fan with rays, two fan pectoral fins with
     rays, scale chevrons along rows from `t=0.20` to `0.72`, irregular blob patch paths in local
     spine coordinates, brow ticks and eye positions at `t=0.88`. Add broken concentric ripple
     arcs at 6 radii (168..592, vertical squash 0.92), corner wave crest curves and ~34 bubbles.
   - Before: pale washi `#F5EFE0`, ink ripple arcs and wave crests, paper-filled koi bodies with
     `#1B1713` outlines, scale arcs and fin rays, patch outlines filled with diagonal hatch
     pattern, ink hanko square seal at `(96,148)` (below the top-left tag).
   - After: radial deep indigo pond gradient (`#2B598B` center to `#152C4B` edge), soft current
     ribbons, pale `#C9DDEA` ripple arcs, vermilion accent wave curves, koi B in ivory `#F5EFE0`
     with vermilion `#E4572E` patches and koi A in vermilion `#E4572E` with solid sumi black
     `#1B1713` patches and eye highlights, vermilion seal at `(96,148)`.
3. **`pass`** — *Survey Plate to Ridge Overprint* (`Post Route`, labels `SURVEY PLATE` / `RELIEF PRINT`):
   - Shared geometry: 4 smooth mountain ridge polylines (`baseY` ≈ 265/355/465/585, sinusoidal
     phases from seeded PRNG, right-hand summit lift around `u∈[0.62,0.88]`); a cubic river from
     `(380,285)` via `(680,390)` and `(420,560)` to `(660,760)`; an 8-point switchback trail
     `[[66,686],[362,648],[266,584],[566,526],[454,462],[756,398],[702,338],[902,284]]`; ~64 pine
     positions placed by rejection sampling so they stay ≥34 px from the trail and ≥38 px from
     the river; a timber cabin near `(888,212)` and a 16-point compass rose at `(118,112)`. Compute
     the exact intersection of a trail segment with the river polyline and place the bridge
     rotated along the trail there.
   - Before: paper `#F4EDDC`, faint survey grid crosses, 6 contour curves per ridge plus crest
     lines, outlined 3-tier pine triangles, two river bank lines, timber bridge linework, cream
     halo + dashed ink switchback trail with numbered circles 1–6, hatched roof cabin elevation
     with flagpole, compass rose and a 0–400 m scale bar.
   - After: ochre sky `#F0D59E` with a sun disc, 4 ridge fills (`#8BA7C4`, `#6F8EAA`, `#54766C`,
     `#3A5E48`), three-tone flat pines (`#244735`, `#2F5C43`, `#3E7453`), cobalt river (`#3E79B8`
     inner 31 px stroke over `#1F497A` 38 px bank with pale dashed current), timber bridge,
     terracotta trail (`#C95B38` 15 px + cream dashes) with numbered badges, cream cabin with
     vermilion roof `#D84B2A` and ochre window, vermilion compass rose and a bottom-right
     `POST ROUTE · 4 INKS` legend chip.

Wrap artwork mounting in a `memo`ized crossfade container (`ProofArtworkPair.tsx`) that crossfades
old and new plates over 260 ms (`animate-plate-crossfade`) while keeping the slider split position.

## 6. Procedural Web Audio (`src/lib/compareAudio.ts`)

Implement a singleton `CompareAudioEngine` with strict gesture gating: `AudioContext` is created
or resumed **only** inside `unlock()` (called from `pointerdown`, `keydown` or explicit button
clicks). Playback methods never construct or resume the context and return silently if locked
or muted. Synthesize:
- `tick(isCenter, { reducedMotion })` — whisper-soft vernier detent click (filtered noise burst
  + short triangle ping, slightly lower/brighter pitch at 50% center; throttled to ≥28 ms apart).
- `plateClick()` — muted mechanical press switch click.
No external sound files.

## 7. Corner chrome, Controls popover and Code drawer

- Fixed bottom-right capsule (`bottom-4 right-4`, `data-stage-chrome` attribute on the outer
  wrapper) styled dark walnut (`bg-[#241F1A]/95`, `border-2 border-[#161310]`, cream text
  `#F4EDDC`, `rounded-full`, height ~38 px, hard shadow). Buttons: Sound toggle
  (`Volume2`/`VolumeX`, `aria-pressed={!muted}`, `aria-label` switching between `Mute press
  detents` and `Unmute press detents`), `Controls` (`SlidersHorizontal`, `aria-expanded`,
  `aria-controls="stage-controls-popover"`, `aria-haspopup="dialog"`) and `Code` (`Code2`).
  Active `Controls`/`Code` button uses vermilion `#E4572E` background with dark text. Never have
  Controls and Code open at the same time.
- Controls popover (`role="dialog"`, cream `#F4EDDC` card, `border-2 border-[#1B1713]`,
  `rounded-[6px]`, hard shadow, opens above the capsule): title `Press settings` and subtitle
  `Adjust carriage spring and docket display.`; sections for Carriage spring (`Damped`/`Tight`/
  `Direct` segmented buttons with `aria-pressed`), Plate tags (`Stamped`/`Clean`), Bench surface
  (three full-width swatch rows for `Press Walnut #211D19`, `Inked Steel #15171A`, `Kraft Board
  #A88962` with hex labels and active dot — all three solid fills), and Press bed actions:
  `Pull proof` (`Pulling…` while sweeping) and `Register 50%`. Footer line shows paper stock
  `250 GSM COTTON RAG` with **no external links**. Escape closes and restores focus to the
  Controls button; outside pointerdown closes it too.
- Code drawer: right slide-over dialog with focus trap, Escape/backdrop/`X` close (focus returns
  to Code button), line-numbered TSX preview with simple syntax coloring, and a `Copy TSX` button
  that becomes `Copied TSX` on success (keep focus on the button; show inline fallback label on
  failure, no `alert`). Build its code string with Vite `?raw` imports of the real
  `RegistrationCompareSlider.tsx` and `compareAudio.ts` plus a `ExampleProofStage` wrapper whose
  two demo layers are inline SVGs (so the exported file renders immediately with zero image
  files) and which reflects current damping, `showPills`, initial split and labels.

## 8. Acceptance checks

- Use fictional press branding and IANA-reserved example URLs only; no external attribution or commercial gallery URLs.
- 1440×900, 768×1024 and 390×844 viewports have zero horizontal page overflow; on 1440×900 the
  entire docket card (header, viewport, coverage meter and 3 plate buttons) sits fully above the
  bottom-right chrome capsule.
- Export code compiles standalone under `tsc --strict` with React + Tailwind types and contains
  no relative `import ... from './...'` paths.
