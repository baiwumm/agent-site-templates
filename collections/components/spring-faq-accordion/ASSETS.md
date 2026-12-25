# Asset provenance and licences

Everything rendered in this demo is produced locally from code or self-hosted npm packages.
No external network requests are made for images, fonts, scripts, audio or analytics, and there
are no raster images in the template.

## Graphics (MIT, original)

- **Card surface and geometry** are CSS only: warm archival paper `#F6F3EC` stage, matte ivory
  content/support panels, 1 px limestone hairlines and a soft CSS box-shadow. No background
  photos, textures or noise images.
- **Plus/minus glyph** (`src/components/PlusMinusGlyph.tsx`) is an original 20 × 20 inline SVG
  cross: two 1.5 px rounded strokes, the vertical one rotates and scales into the horizontal line.
- **Favicon** (`public/favicon.svg`) is an original three-line editorial folio mark
  (`#B84A27`, `#1E1B18`, `#8B8276`) on a matte ivory rounded square.
- **Paper-click sounds** are synthesized entirely at runtime by `src/lib/paperAudio.ts` using
  Web Audio bandpass-filtered pink noise and low sine taps. There are no sample files.
- **Interface icons** are Lucide vector outlines bundled at build time (see below).

## Fonts (SIL Open Font License 1.1)

Imported from self-hosted npm packages in `src/main.tsx`, emitted by Vite into `dist/assets/`
with relative URLs. No Google Fonts or other CDN link appears in the source or build.

| Family | Package | Weights | Role |
| --- | --- | --- | --- |
| Fraunces | `@fontsource/fraunces` | 400 / 500 / 600 | Card heading, empty-state heading, popover title, export title block |
| Inter | `@fontsource/inter` | 400 / 500 / 600 | Questions, answer prose, filter input, controls and buttons |
| JetBrains Mono | `@fontsource/jetbrains-mono` | 400 / 500 | Row indices, count pill, category badges, code source, metadata labels |

## Icons

- `lucide-react` (ISC licence, https://lucide.dev) installed via npm and used for:
  `Search`, `X`, `ChevronsUpDown`, `ChevronsDownUp`, `SlidersHorizontal`, `Volume2`, `VolumeX`,
  `Code2`, `Copy`, `Check`, `RotateCcw` (12 icons in total). Their SVG strokes are included in
  the JS bundle at build time.
- The standalone TSX snippet copied from the Code drawer imports only the four icons the accordion
  actually uses: `ChevronsDownUp`, `ChevronsUpDown`, `Search`, `X`.

## Inspiration credit

- High-level concept inspiration: [VibeFather — Spring Expandable FAQ Accordion](https://vibefather.ai/t/spring-expandable-faq-accordion).
  The source prompt is CC BY-NC 4.0 and is **not** included, translated or paraphrased in this
  repository. The delivered brand, copy, layout, motion code and assets are independent work.
- Per the brief and repository licensing policy, no credit text or link is rendered in the live
  UI; the inspiration is recorded only in [CREDITS.md](CREDITS.md), [README.md](README.md) and
  `meta.json` (`source.type: "inspired-by"`).
