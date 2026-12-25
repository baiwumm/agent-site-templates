# Asset provenance and licences

Everything rendered in this demo is generated locally from code or self-hosted npm packages.
There are no external network requests for images, fonts, scripts, audio or analytics.

## Artwork and graphics (MIT, original)

- All six print compositions in `src/components/PrintArtworks.tsx` are original inline SVG
  drawn for this repository:
  1. **Shade Fern** — carbon-black serrated fern frond, secondary frond, hatched lantern seedpods
     with pedicels and spore stipple on cotton rag vs three-ink riso overprint (moss `#2F6B4F`,
     vermilion `#D84B2A`, ochre `#E3A92C`) with multiply-blended fills and an ochre halo disc.
  2. **Pond Koi** — sumi key outlines, scale arcs, fin rays and hatched patches vs flooded indigo
     pond (`#152C4B`–`#2B598B`) with vermilion-and-sumi and ivory-and-vermilion koi and cream
     ripple arcs.
  3. **Post Route** — topographic contour survey, pine line symbols, grid crosses, compass rose
     and numbered switchback route vs spot-colour relief print (slate blues, three pine tones,
     ochre sun, cobalt river, terracotta route) with a timber bridge placed at the computed
     trail/river intersection.
- Each pair shares exact geometry constants and builders so silhouettes align pixel for pixel.
  Organic placement uses deterministic LCG seeds evaluated at module load, never `Math.random()`.
- `public/favicon.svg` is an original split press-bed registration mark.
- The press mark in `App.tsx`, the crosshair carriage glyph and corner registration crosshairs
  in `RegistrationCompareSlider.tsx` are original inline SVGs (zero icon-package dependency in
  the exported slider).

## Icons

- `lucide-react` (ISC licence, https://lucide.dev) is used only for stage chrome, Controls and
  Code drawer buttons (`Volume2`, `VolumeX`, `SlidersHorizontal`, `Code2`, `Copy`, `Check`,
  `Play`, `RotateCcw`, `X`). SVG paths are bundled at build time.

## Fonts (SIL Open Font License 1.1)

- **Archivo** (`@fontsource/archivo`, weights 500/600/700/800) — press wordmark, proof titles
  and popover headings.
- **Inter** (`@fontsource/inter`, weights 400/500/600) — body labels and buttons.
- **JetBrains Mono** (`@fontsource/jetbrains-mono`, weights 400/500/600) — ruler numbers, stamp
  tags, job codes and code drawer.

All three are imported from npm in `src/main.tsx` and emitted by Vite into `dist/assets/` as
self-hosted font files with relative URLs. No external font CDN is used.

## Audio

- All sound is synthesized at runtime by `src/lib/compareAudio.ts` using Web Audio oscillators,
  filters and an in-memory noise buffer. Zero audio files are fetched, and `AudioContext` is
  created or resumed strictly inside direct user gesture handlers (`unlock()`).
