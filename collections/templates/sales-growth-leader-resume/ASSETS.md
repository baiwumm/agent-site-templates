# Assets

All fonts are self-hosted through npm packages bundled at build time (Latin subsets only). All SVG artwork in this item is drawn from scratch in code for this template, and all icons come from the `lucide-react` package. No raster illustrations, external images, remote font requests or third-party brand logos are used.

## Fonts

| Asset | Package and files (`src/fonts.ts`) | Weights and style | Usage | Licence |
| --- | --- | --- | --- | --- |
| Source Serif 4 (Latin subset) | `@fontsource/source-serif-4` (`^6.0.0`) — `latin-400.css`, `latin-400-italic.css`, `latin-500.css`, `latin-600.css`, `latin-700.css` | 400 normal, 400 italic, 500, 600, 700 | Candidate `<h1>` name, serif section headings (`h2`/`h3` in folio), header name label | SIL Open Font License 1.1 (`OFL-1.1`) |
| DM Sans (Latin subset) | `@fontsource/dm-sans` (`^6.0.0`) — `latin-400.css`, `latin-500.css`, `latin-600.css`, `latin-700.css` | 400, 500, 600, 700 | Body copy, bullets, buttons, contact lines, plain record text | SIL Open Font License 1.1 (`OFL-1.1`) |
| IBM Plex Mono (Latin subset) | `@fontsource/ibm-plex-mono` (`^6.0.0`) — `latin-400.css`, `latin-500.css`, `latin-600.css` | 400, 500, 600 | Plate labels, project codes, dates, dimensions, filter counts, specs | SIL Open Font License 1.1 (`OFL-1.1`) |

## Icons (`lucide-react`, `^1.95.0`, ISC licence)

Only these eight icons are imported from `lucide-react` in the codebase:

| Icon | Where it is used |
| --- | --- |
| `ArrowUpRight` | External portfolio URL link row in `IdentityBlock` (`src/components/ProfileRail.tsx`) |
| `Mail` | Email contact row in `IdentityBlock` (`src/components/ProfileRail.tsx`) |
| `MapPin` | Location row in `IdentityBlock` (`src/components/ProfileRail.tsx`) |
| `X` | Inline clear-filter chip button in `CommissionsSection` (`src/components/CommissionList.tsx`) |
| `Check` | Copied confirmation state on Copy email (`src/components/LedgerHeader.tsx`) and Copy record (`src/components/PlainRecord.tsx`) |
| `Copy` | Copy email (`src/components/LedgerHeader.tsx`) and Copy record (`src/components/PlainRecord.tsx`) buttons |
| `Download` | Download vCard button (`src/components/LedgerHeader.tsx`) |
| `Printer` | Print A4 buttons (`src/components/LedgerHeader.tsx` and `src/components/PlainRecord.tsx`) |

All icon SVGs inside the document are hidden in Plain Record and print views by CSS.

## Original SVG artworks (authored for this item, MIT licence as part of the template)

| Artwork | Location | Description |
| --- | --- | --- |
| Standalone favicon (`public/favicon.svg`) | `public/favicon.svg` | Rust triangular king-post truss with internal timber web and ochre pin circle inside a forest-ink rounded square border on `#F3EFE4` paper, with sage corner crosshair ticks and standard SVG `xmlns`. |
| Header crosshair truss mark (`CrosshairMark`) | `src/components/SurveyArtwork.tsx` | Small inline SVG framing square with rust truss triangle and ochre pin used beside the top header title. |
| North rosette, graphic scale bar & material swatches (`ScaleStamp`) | `src/components/SurveyArtwork.tsx` | North arrow rosette (`N`, rust and paper half-arrows), 1:20 graphic scale bar with numbered 0–5 divisions, and three pattern-filled swatches (oak grain, lime stipple, granite hatch) with mono labels. |
| Commission vignette: roof truss | `CommissionVignette` (`kind="truss"`), `src/components/SurveyArtwork.tsx` | King-post timber truss line art with diagonal struts, tie beam hatch, rust scarf splice mark and dashed span dimension. |
| Commission vignette: barrel vault | `CommissionVignette` (`kind="vault"`), `src/components/SurveyArtwork.tsx` | Semicircular barrel vault section with radial voussoir joints, stone imposts and dashed rust lime render coat. |
| Commission vignette: wharf gable | `CommissionVignette` (`kind="gable"`), `src/components/SurveyArtwork.tsx` | Timber-framed gable over coursed granite ground storey with loft door, hoist beam, windows and quay waterline. |
| Commission vignette: casement window | `CommissionVignette` (`kind="casement"`), `src/components/SurveyArtwork.tsx` | Two-light casement frame with leaded diamond quarries, rust strap hinges and open boarded shutter with vertical boards. |
| Hero joinery survey plate (`JoineryDrawing`) | `src/components/JoineryPlate.tsx` | Original orthographic elevation (viewBox `0 0 1040 384`): oak wall plate, principal posts, diagonal wind brace, intermediate stud, stopped-splayed scarf mid-rail (complementary interlocking polygons), drawbored oak pegs with end-grain pattern, stepped lime infill cutaway (lath and ventilated cavity with rust airflow arrows, combed lime scratch-coat key, floated lime finish), granite plinth on lime bed, dashed hidden tenons/mortises, `<pattern>` and `<marker>` defs, dimension lines, four numbered pin badges with broken leaders and interactive `<g data-callout>` highlight zones. |

## Code-drawn geometry

- Drawing viewBox `0 0 1040 384` is scaled fluidly with `width: 100%; height: auto`.
- All patterns (`jt-grain`, `jt-grain-post`, `jt-endgrain`, `jt-stone-hatch`, `jt-lime-stipple`, `jt-lath-bg`, `stamp-oak-grain`, `stamp-lime-dot`, `stamp-stone-line`, and per-vignette `vg-hatch-*`) use unique IDs within the document so multiple SVGs never collide.
- Inline JSX `<svg>` elements omit `xmlns` (React supplies the SVG namespace); only the standalone `public/favicon.svg` file declares `xmlns`.
