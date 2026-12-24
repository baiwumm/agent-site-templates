# Asset provenance and licences

Everything rendered in this demo is generated locally from code or self-hosted npm packages.
There are no external network requests for images, fonts, scripts, audio or analytics.

## Artwork and graphics (MIT, original)

- All six scene compositions in `src/components/CompareArtworks.tsx` are original inline SVG
  drawn specifically for this repository:
  1. Courtyard pavilion: perspective CAD wireframe on blueprint slate vs sunlit travertine
     colonnade with 5-arch loggia, side timber pergola, cypress trees and perspective reflection
     pool. Both layers are projected from one shared 3D model via a pinhole camera (`proj`).
  2. Coastal beacon: desaturated lifted-black log curve vs amber-ochre / Prussian cerulean
     golden-hour film grade with an inline `feTurbulence` procedural grain filter.
  3. Alpine ridge house: midday cedar-and-glass elevation under azure sky vs blue-hour indigo
     elevation with warm tungsten interior light and seeded starfield.
- Before and After layers of each pair share the exact same module-level geometry constants
  (`PAVILION`, `COAST`, `RIDGE`) and silhouette path builders, so silhouettes and horizons align
  pixel-for-pixel.
- `public/favicon.svg` is an original minimalist split-frame mark.
- The two chevrons inside the frosted grip knob are original inline SVG paths so the exported
  `EditorialCompareSlider.tsx` has zero icon-package dependency.

## Icons

- `lucide-react` (ISC licence, https://lucide.dev) is installed via npm and used only for the
  stage chrome and popover buttons (`Volume2`, `VolumeX`, `SlidersHorizontal`, `Code2`, `Copy`,
  `Check`, `Play`, `RotateCcw`, `X`). SVG paths are bundled into the JS bundle at build time.

## Fonts (SIL Open Font License 1.1)

- **Cormorant Garamond** (`@fontsource/cormorant-garamond`, weights 500/600/700) — archival plate
  title and popover headings.
- **Inter** (`@fontsource/inter`, weights 400/500/600) — tabs, buttons and body labels.
- **JetBrains Mono** (`@fontsource/jetbrains-mono`, weights 400/500/600) — readout pills,
  telemetry, keyboard hints and code drawer.

All three are imported from npm in `src/main.tsx` and emitted by Vite into `dist/assets/` as
self-hosted font files with relative URLs. No Google Fonts or CDN links appear anywhere.

## Audio

- All sound is synthesized at runtime by `src/lib/compareAudio.ts` using Web Audio oscillators,
  bandpass/lowpass filters and a deterministic in-memory noise buffer.
- Zero external audio files are fetched. The `AudioContext` is created and resumed strictly
  inside direct user gesture handlers (`unlock()`).

## Inspiration credit

- High-level concept inspiration: [VibeFather — Editorial Before-After Compare Slider](https://vibefather.ai/t/editorial-before-after-compare-slider).
  The source prompt is CC BY-NC 4.0 and is **not** included or paraphrased in this repository.
  A small voluntary inspiration link is placed inside the Controls popover footer so the main
  gallery stage stays free of permanent footers.
