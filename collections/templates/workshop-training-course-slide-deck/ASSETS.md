# Assets

All illustrations in this item are original vector drawings written directly in code (inline SVG and
CSS) for this repository and released under MIT. Fonts and interface icons are bundled from npm
packages so the built demo makes zero external network requests.

## Fonts

All three typefaces ship self-hosted via Fontsource Latin CSS imports in `src/main.tsx`.

| Typeface & usage | Package and exact imported CSS files | Licence |
| --- | --- | --- |
| **Spectral** (display serif — slide titles, course title, botanical Latin names in italic, notebook headings) | `@fontsource/spectral` — `latin-500.css`, `latin-600.css`, `latin-700.css`, `latin-400-italic.css` (weights 500, 600, 700 normal and 400 italic) | SIL Open Font License 1.1 (OFL-1.1) |
| **Atkinson Hyperlegible** (body and UI — paragraphs, buttons, option cards, labels, explanations) | `@fontsource/atkinson-hyperlegible` — `latin-400.css`, `latin-700.css` (weights 400 and 700 normal) | SIL Open Font License 1.1 (OFL-1.1) |
| **Courier Prime** (specimen labels, timer digits, field tags, counters, tabs, readouts, footers) | `@fontsource/courier-prime` — `latin-400.css`, `latin-700.css` (weights 400 and 700 normal) | SIL Open Font License 1.1 (OFL-1.1) |

## Interface icons

| Asset | Exact icons imported from `lucide-react` (v1.95, ISC licence) | Licence |
| --- | --- | --- |
| Interface icons (navigation, tabs, controls, cards, buttons, notes, modal, scale gauge and kit group badges) | `ArrowLeft`, `ArrowRight`, `ArrowUpRight`, `Backpack`, `Binoculars`, `BookOpen`, `Check`, `ChevronLeft`, `ChevronRight`, `CircleCheck`, `Clock`, `CloudLightning`, `Copy`, `Download`, `Eye`, `EyeOff`, `FileText`, `Footprints`, `Grid2x2`, `Info`, `ListChecks`, `Mail`, `MapPin`, `Maximize2`, `MessageCircle`, `Minimize2`, `NotebookPen`, `Pause`, `PencilRuler`, `Play`, `Printer`, `Recycle`, `RotateCcw`, `Ruler`, `Search`, `ShieldCheck`, `ShieldExclamationPoint`, `Sprout`, `Stamp`, `Timer`, `TriangleExclamationPoint`, `X` (42 icons; all render with `currentColor` or theme text classes) | ISC |

## Original code-drawn SVG and CSS artwork

| Artwork | File and export / selector | Licence |
| --- | --- | --- |
| Brand fern mark (dock, cover medallion, field log pledge) | `src/components/art/CoverPlateArt.tsx` — `FernMark` | MIT (this repository) |
| Favicon (fern frond on moss square with dashed cream inner border) | `public/favicon.svg` (referenced as `./favicon.svg` in `index.html`) | MIT (this repository) |
| Cover botanical specimen sheet: dual Bézier fern fronds with staggered lobed pinnae and cinnamon sori rows, chamfered manila label with brass eyelet and cotton twine, washi tapes, `HERBARIUM` rubber stamp, 10 cm scale bar, and brass-rimmed loupe with walnut handle, venation and enlarged sori inset | `src/components/art/CoverPlateArt.tsx` — `CoverPlateArt` (default export) | MIT (this repository) |
| Field trail map: parametric wobbly contour loops, canopy clusters, meadow wash and grass tufts, creek ribbon, tent pictogram, compass rose, dashed trail path and 4 clickable waypoint markers (plus duration/slide-range waypoint tickets and 180-minute pacing bar) | `src/components/slides/TrailAgendaSlide.tsx` (inline SVG, `contourLoop` helper and waypoint data from `src/content.ts`) | MIT (this repository) |
| Five botanical leaf silhouettes — Entire beech leaf, double-serrate birch leaf, rounded-lobe oak leaf, 15-leaflet pinnate rowan compound leaf and five-lobed palmate maple leaf — plus high-contrast venation overlay paths with cream halos | `src/components/art/FieldArt.tsx` — `LeafDrawing` | MIT (this repository) |
| Margin key edge icons and opposite / alternate / compound bud-test twig diagrams | `src/components/slides/LeafKeySlide.tsx` (inline SVG legends) | MIT (this repository) |
| Mystery track impression in damp creek silt (pressed rims and floors, 4 asymmetric toe pads, lobed pad, no claw marks, callouts, 4.5 cm width arrow and 10 cm graduated ruler) | `src/components/art/FieldArt.tsx` — `TrackImpressionArt` | MIT (this repository) |
| Cumulonimbus incus weather cross-section (anvil cap, storm tower, dark base, rain curtain, updraft/downdraft arrows, fair-weather cumulus, layered ridges, lone pine with bolt icon, rising creek and labels) | `src/components/art/FieldArt.tsx` — `WeatherSkyArt` | MIT (this repository) |
| 20 m × 20 m meadow plot map (axis ticks, footpath band, 64 botanical cluster glyphs, highlighted 1 m² quadrats with counts) and number-line estimate with true-mean dashed reference and 95% whisker | `src/components/slides/QuadratSurveySlide.tsx` (data from `src/lib/quadrat.ts`) | MIT (this repository) |
| 12-month phenology donut wheel with 6 concentric indicator-species arcs, selected-month centre badge and month buttons; plus the field-note yellow composite flower sketch with 2 cm scale bar and margin-key legend lines | `src/components/slides/PhenologyWheelSlide.tsx` (donut/arc helpers and inline SVG) | MIT (this repository) |
| Brass-and-enamel field timer dial (metallic brass bezel, 8 slotted screws, enamel face, terracotta progress arc, 60 ticks and numerals, rotating botanical leaf pointer, opaque enamel digital window with `MM:SS`) | `src/components/slides/FieldTimerSlide.tsx` (`describeArc` SVG arc and dial SVG) | MIT (this repository) |
| Four paired A/B look-alike botanical illustrations with `vs` divider badge: wild carrot vs hemlock, chanterelle vs false chanterelle, haircap moss vs liverwort, stinging nettle vs white dead-nettle | `src/components/art/FieldArt.tsx` — `LookalikeArt` | MIT (this repository) |
| Nine kit item icons (compass, whistle, first-aid pouch, binoculars, hand lens, steel rule, notebook, pencils, plant press) and the hanging spring scale (brass bezel, fern/ochre/berry arcs, tick numerals, rotating needle, strings, packed-item silhouettes on the pan) | `src/components/slides/KitLoadSlide.tsx` (`ItemIcon` and inline scale SVG) | MIT (this repository) |
| Notebook spread punched binder holes, margin rule, progress bar and rotated `PRACTISED` rubber stamps | `src/components/slides/FieldLogSlide.tsx` and `.practised-stamp` in `src/index.css` | MIT (this repository) |
| Pressed-leaf bookmark with terracotta ribbon, twine and manila `Leave as found` / `Not picked` tag | `src/components/art/FieldArt.tsx` — `BookmarkTagArt` | MIT (this repository) |
| Twelve original mini overview thumbnails (fern & loupe, trail & waypoints, leaf trio, track & bars, quadrat map & whisker, phenology donut, timer dial, look-alike grid, anvil cloud, spring scale, stamped spread, bookmark & print bars) | `src/components/art/Thumbs.tsx` — `SlideThumb` (used by `src/components/OverviewGrid.tsx`) | MIT (this repository) |
| Tactile surface treatments: SVG `feTurbulence` paper noise data URIs, fine dot speckles, washi tape strips, ruled hairlines and double-ring rubber stamps | `src/index.css` (`paper-grain`, `paper-grain-cream`, `ruled-notebook`, `washi-strip`, `stamp-outline`) | MIT (this repository) |
| Preview image | Automated screenshot of the built demo at 1440×900 (`npm run screenshot -- --slug workshop-training-course-slide-deck`) | MIT (this repository) |

No photographs, stock illustrations, third-party brand logos, remote images, remote scripts or remote
stylesheets are included. The `example.org` link on slide 12 is a reserved placeholder domain and the
`wren.halvorsen@example.org` address is a fictional instructor placeholder.
