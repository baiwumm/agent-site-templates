# Casa Meridiana — Before & After Compare Slider

A pure gallery-stage before/after comparison component for design engineers, creative directors,
architects and photographers. One museum-framed 16:10 viewport sits centered on a solid warm
alabaster canvas (`#F4F2EC`) with zero permanent navigation bars, hero headings, sidebars or
page footers. All copy, artwork pair metadata and palette values live in `src/content.ts`.

## What it is for

- Showcasing visual transformations (CAD draft vs built render, flat log vs graded film, day vs
  twilight lighting) in a reusable UI-sized frame.
- Reference implementation of spring-damped scrub physics at 60 fps, accessible `role="slider"`
  keyboard control, gesture-gated procedural Web Audio and collision-aware HUD pills.
- Re-skinning starting point: swap artwork ReactNodes and strings without touching slider physics.

## Stage and components

| Area | Contents | Key interactions |
| --- | --- | --- |
| Studio stage (`App.tsx`) | Full-bleed solid `#F4F2EC` flexbox centering one 22 px-radius archival mount (`#FAF9F5`, 1 px `#E1DCD0` border, soft museum shadow), max width 740 px (`max-w-185`) with 14 px mat padding on desktop | Canvas color changes live via Controls (`Alabaster #F4F2EC`, `Warm Linen #EAE5DA`, `Gallery Dark #121210`); all three are flat solid fills |
| 16:10 split viewport (`EditorialCompareSlider.tsx`) | `aspect-[16/10]` recessed viewport (14 px radius, `touch-none`, `select-none`), pixel-aligned Before/After layers separated by a 1.5 px white hairline and 44 px frosted optical-glass knob (`size-11`) with inline chevrons | Pointer capture drag on knob or anywhere in frame (knob grab preserves finger offset; canvas click springs to click point), touch scrub, keyboard `←`/`→` (1%, Shift 5%), `Home` (5%), `End` (95%), `Space` toggles a gentle pendulum sweep |
| Corner readout pills | Warm ivory frosted pills (`bg-[#FAF9F5]/84`, muted label + bold espresso numeral) at upper-left (`CAD DRAFT · 48%`) and upper-right (`TRAVERINE · 52%`) | Complementary integers always sum strictly to 100%; collision fade measured from real pill bounds via `ResizeObserver` so pills fade to opacity 0 *before* the hairline reaches them; toggleable via Controls |
| Archival plate bar | Serif `01 · Blueprint to Sunlit Pavilion` caption (Cormorant Garamond), three pill selectors (`Pavilion`, `Coast Grade`, `Ridge Light`), mono `48% / 52%` telemetry and keycap hint | 200 ms active pill transition, 260 ms crossfade between artwork pairs that preserves divider position, soft archival click sound on plate switch |
| Three artwork pairs (`CompareArtworks.tsx`) | (1) Perspective CAD wireframe vs rendered travertine pavilion with round-arch loggia, side timber pergola, cypresses and perspective pool; (2) Flat log coast beacon vs amber/cerulean film grade with `feTurbulence` grain; (3) Midday alpine cedar-glass house vs blue-hour tungsten elevation with starlight | Pure inline SVG sharing per-pair geometry. Pair 1 projects both layers from one 3D coordinate model via a pinhole camera (`proj`); all layers `memo`-ized |
| Corner chrome (`StageCornerChrome.tsx`) | Fixed `bottom-4 right-4` capsule (height `h-9.5` = 38 px) with Sound (`Volume2`/`VolumeX`), `Controls` (`SlidersHorizontal`) and `Code` (`Code2`), separated by hairlines | Outer fixed wrapper carries `data-stage-chrome` so host galleries can hide chrome in thumbnails/videos; collapsed by default |
| Controls popover (`ControlsPopover.tsx`) | Spring damping (`Silky`, `Snappy`, `Direct`), readout pills (`Shown`/`Hidden`), solid stage canvas swatches, `Auto Sweep` and `Reset 50%` | Opens above chrome pill over 180 ms; closes on Escape (restores focus) or outside click; bottom row carries a small voluntary inspiration link |
| Code drawer (`CodeDrawer.tsx`, `codeExport.ts`) | Right slide-over (`max-w-135` = 540 px, 14 px left radius, dark ink surface) with line-numbered syntax-highlighted TSX and 1-click `Copy TSX` → `Copied TSX` | Built from verbatim `?raw` imports of `EditorialCompareSlider.tsx` and `compareAudio.ts` plus an `ExampleCompareStage` reflecting active damping, pill visibility and active labels; closes on Escape, backdrop click or `X` with focus trap |

## Stack

- **Vite 8.4** (Rolldown + default Oxc minification, `base: './'`, `sourcemap: false`)
- **React 19.3** + **TypeScript 7.1** (`tsc --noEmit && vite build`, strict mode)
- **Tailwind CSS 4.3** via `@tailwindcss/vite` (canonical numeric spacing, slash opacity, scale utilities)
- `lucide-react` 1.96 (ISC) for chrome icons only
- Self-hosted fonts via Fontsource: Cormorant Garamond 500/600/700, Inter 400/500/600,
  JetBrains Mono 400/500/600 (all OFL-1.1). Zero external CDN, font, image or audio requests.

## Run it

Requires Node.js 20.19+ or 22.12+ and npm.

```bash
cd templates/architectural-compare-slider
npm install
npm run dev      # local dev server
npm run build    # tsc --noEmit + production build into dist/
```

From the repository root:

```bash
npm run validate
npm run build -- --slug architectural-compare-slider
npm run screenshot -- --slug architectural-compare-slider
npm run screenshot -- --slug architectural-compare-slider --check
npm run preview
```

## Code map

| File | Role |
| --- | --- |
| `src/content.ts` | Brand (`Casa Meridiana`), document title/description, initial split (48%), palette hex values, canvas swatches, damping labels, plate definitions and all UI strings |
| `src/types/compare.ts` | `PlateId`, `DampingMode`, `CanvasTone`, `PlateDefinition` types |
| `src/components/EditorialCompareSlider.tsx` | Self-contained slider (imports only from `react`): spring physics in `requestAnimationFrame` writing `clip-path` and `left` directly to DOM refs, 1% / 5% / Home / End / Space keyboard support, collision-aware pills, reduced-motion handling |
| `src/components/CompareArtworks.tsx` | Six memoized inline SVG artworks sharing module geometry per pair plus deterministic seeded PRNG details |
| `src/components/PlateArtworkPair.tsx` | Per-side 260 ms plate crossfade manager (renders outgoing plate beneath incoming plate during transition) |
| `src/lib/compareAudio.ts` | `CompareAudioEngine`: procedural vernier ticks (warmer detent at 50%), 26 ms rate limit, archival plate click; `AudioContext` created/resumed only in `unlock()` called from user gesture handlers |
| `src/lib/codeExport.ts` | Concatenates verbatim `?raw` component and audio sources with a usage example reflecting active settings |
| `src/components/StageCornerChrome.tsx` | Bottom-right fixed chrome with `data-stage-chrome`, popover and drawer coordination, outside-click and Escape handling |
| `src/components/ControlsPopover.tsx` | Damping, pill visibility, canvas swatches, quick actions and popover-footer inspiration link |
| `src/components/CodeDrawer.tsx` | Accessible TSX slide-over with lightweight line-by-line syntax highlighting and clipboard fallback |
| `src/hooks/useReducedMotion.ts` | Reactive `prefers-reduced-motion: reduce` media query hook |

## Motion, physics and accessibility

- **Spring loop:** semi-implicit Euler with substeps of at most 1/240 s and frame delta clamped to
  1/30 s. Presets: `silky` (stiffness 165, damping 24 — near-critically damped glide), `snappy`
  (360 / 34), `direct` (980 / 62). The rAF loop sleeps completely once settled.
- **Detent sounds:** emitted when the *actual animated hairline position* crosses a 5% multiple
  (rounded bucket `Math.round(position / 5)` changes), with a lower, warmer accent at the 50%
  bucket (`bucket === 10`). Mute toggle silences everything; reduced motion suppresses scrub ticks.
- **Keyboard & screen readers:** handle is `role="slider"` with `tabIndex={0}`, `aria-valuemin`,
  `aria-valuemax`, `aria-valuenow` and descriptive `aria-valuetext` (`"CAD DRAFT 48%, TRAVERINE 52%"`).
  Visible focus rings on knob, tabs, chrome buttons and popover controls. Code drawer traps focus,
  closes on Escape and restores focus to the Code trigger.
- **`prefers-reduced-motion`:** spring transitions snap directly to target, automated sweeps are
  replaced by an immediate settle to center (Space/Auto Sweep never produces continuous motion),
  plate crossfade and panel entrance animations are disabled.
- **No IntersectionObserver / opacity-0 gating:** the initial frame renders at full opacity at
  48% immediately on first paint.

## Build history

- **2026-12-24 — initial build.** Topic and high-level inspiration came from a prompt shared on a
  third-party commercial template gallery (`https://vibefather.ai/t/editorial-before-after-compare-slider`,
  CC BY-NC 4.0). Per this repository's [licensing policy](../../../docs/licensing.md), that prompt is
  **not** bundled here in original, translated or paraphrased form, and `meta.json` declares
  `source.type: "inspired-by"` with its URL rather than `original`.
- **Independent implementation.** The studio brand (`Casa Meridiana`), all plate titles, tab labels,
  readout labels, captions, layout proportions inside the mount, spring integrator, knob and pill
  visuals, Web Audio synthesis parameters, all six SVG artwork compositions, and `prompt.md` were
  written fresh for this MIT repository. Platform-specific hooks from the source prompt (such as its
  proprietary `vf` chrome attribute) were replaced with a neutral `data-stage-chrome` attribute.
- **Attribution placement.** No permanent page footer is rendered, keeping the studio canvas pure.
  A small voluntary `Concept inspired by VibeFather ↗` credit link is placed in the footer of the
  Controls popover and in `CREDITS.md` / `meta.json`; this link is an inspiration credit, not a
  licence obligation.
- **Modern toolchain.** Uses Vite 8 (Rolldown + Oxc minification), React 19, TypeScript 7 and
  Tailwind CSS 4 rather than older Vite/esbuild versions.
- **Visual and interaction polish before acceptance.** During pre-acceptance review (including
  calibration against a reference screenshot supplied for high-level art direction only — no
  reference pixels, layout traces or copy were reused), we:
  - replaced initial dark smoked readout pills with warm ivory frosted pills (muted label +
    bold espresso numeral, slightly smaller on mobile) and switched collision hiding to real
    pill-bounds measurement via `ResizeObserver`;
  - rebuilt Pair 1 from a flat front elevation into a single-camera **3D perspective model**
    (`proj(X, Yh, Z)`): front colonnade of 6 square columns, rear wall of 5 round arches
    revealing garden olive canopies and sky, 3 stepped plinths, right timber pergola casting
    rafter shadows on perspective paving, full-bleed stone terrace and perspective reflecting
    pool — with the CAD layer projecting the exact same 3D faces/edges;
  - moved Pair 2's beacon to `x = 769` so the initial 48% divider bisects the lantern and shaft,
    replaced hard elliptical water highlights with a blurred trapezoidal reflection band, and
    enriched rock crevices and fracture lines;
  - replaced geometric cypress/conifer triangles with smooth scalloped cypress outlines holding
    125 clipped fine foliage clusters and curved drooping-bough conifers, fitted snow caps
    strictly inside each mountain peak triangle, and softer garden canopies.
- **Prompt revisions.** After functional and visual acceptance at 1440 / 768 / 390 px, `prompt.md`
  was regenerated from the final implementation and acceptance criteria so another agent can
  reproduce this exact build without the third-party prompt. `preview.webp` is captured from the
  same final build via `npm run screenshot`.

## Assets and licensing

- Template code and artwork: MIT (`meta.json` → `license: "MIT"`), consistent with the repository root licence.
- Fonts: Cormorant Garamond, Inter, JetBrains Mono via Fontsource — SIL Open Font License 1.1.
- Icons: Lucide (`lucide-react`, ISC).
- Full provenance tables: see `ASSETS.md` and `CREDITS.md`.

## Known limits

- The exported `EditorialCompareSlider.tsx` focuses on the comparison frame itself; external
  controls (such as damping switchers or an `Auto Sweep` button) are driven through props (`damping`,
  `showPills`) or the exposed ref methods (`setSplit`, `playSweep`, `stopSweep`). The appended
  `ExampleCompareStage` shows wiring for audio and props.
- Procedural film grain and water ripple use static SVG filters (`feTurbulence` / `feDisplacementMap`)
  so scrubbing only animates `clip-path` on a composited layer; very old GPUs with software SVG
  rasterization may rasterize filters on first paint only.
- Audio is intentionally silent until the first direct pointer or keyboard interaction on the
  slider or chrome buttons (browser autoplay policy and explicit design constraint).
