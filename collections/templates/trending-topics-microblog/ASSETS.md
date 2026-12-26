# Assets

Every visual and font in FieldNote is self-contained in the item bundle. There are no photographs, external images, third-party brand logos, tracking pixels or CDN requests.

| Asset | Source | Licence |
| --- | --- | --- |
| Newsreader Variable (`Newsreader Variable`, field-guide serif for headings, brand wordmark, post author names and italic Latin species names — normal and italic variable weights) | `@fontsource-variable/newsreader` `6.0.0` (Fontsource, self-hosted) | SIL Open Font License 1.1 (`OFL-1.1`) |
| Onest Variable (`Onest Variable`, clean sans body and interface font — variable weight axis) | `@fontsource-variable/onest` `6.0.0` (Fontsource, self-hosted) | SIL Open Font License 1.1 (`OFL-1.1`) |
| JetBrains Mono (`JetBrains Mono`, timestamps, heat scores, counts, hashtags, rank numerals and mono metadata — weights 400 and 500) | `@fontsource/jetbrains-mono` `6.0.0` (Fontsource, self-hosted) | SIL Open Font License 1.1 (`OFL-1.1`) |
| Interface icons | `lucide-react` `1.95.0` (`Home`, `TrendingUp`, `Search`, `Bookmark`, `PenLine`, `ImagePlus`, `X`, `Heart`, `Repeat2`, `MessageCircle`, `Share2`, `ArrowUpRight`, `ArrowLeft`, `ArrowRight`, `Flame`, `Compass`, `Check`, `Plus`, `Send`, `RefreshCw`) | ISC |
| Wordmark emblem + favicon | Original hand-written inline SVG in `src/components/ui.tsx` (`BrandMark`) and `public/favicon.svg` — binoculars over a field feather on a deep spruce tile | MIT (this repository) |
| Four birdwatching specimen illustrations | Original code-drawn SVG components in `src/components/artwork/`: `KingfisherPerch.tsx` (`kingfisher-perch`), `DawnCanopy.tsx` (`dawn-canopy`), `EstuaryWaders.tsx` (`estuary-waders`), `MigrationSky.tsx` (`migration-sky`); detail crops (`top`, `bottom`) reuse the same scenes through viewBox shifts | MIT (this repository) |
| Geometric avatars | `src/components/artwork/AbstractAvatar.tsx` — deterministic circles, arcs and offset blocks in naturalist tones generated from account seeds | MIT (this repository) |
| Habitat contour banner | `src/components/artwork/TopicContour.tsx` — topographic habitat contour lines with a reed stem and perched songbird silhouette | MIT (this repository) |
| Field-activity sparkline | `src/components/artwork/CommunityPulse.tsx` — SVG path plotted from the fixed `pulseSeries` array in `src/content.ts` | MIT (this repository) |
| Preview image | Screenshot of the built FieldNote demo at 1440×900 (`preview.webp`) | MIT (this repository) |

## Notes on media and fonts

- Fontsource CSS files are imported in `src/fonts.ts` and bundled by Vite into local `.woff2` files under `dist/assets/`. Variable font `@font-face` rules include `unicode-range` descriptors, so browsers download only the subsets needed by the page text. No font is fetched from a remote host.
- The four birdwatching illustrations, avatars, contour banner and sparkline are original inline SVG drawn with geometric paths, shapes and gradients. No external raster or vector artwork is referenced.
- Images selected in the composer never leave the browser: they are read with `FileReader` into data URLs, previewed locally, stored as `Post.image` on visitor-authored posts and persisted (within browser storage quota) alongside the visitor state.
