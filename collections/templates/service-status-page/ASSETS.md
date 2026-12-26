# Assets

Every visual element in this item is drawn in code (inline SVG, CSS gradients, and DOM elements) or self-hosted through local Fontsource packages. There are no external images, no remote fonts, and no third-party brand artwork.

| Asset | Source | Licence |
| --- | --- | --- |
| Hanken Grotesk Variable (headings, body, UI labels) | `@fontsource-variable/hanken-grotesk` 6.0.0 (`Hanken Grotesk Variable`, imported in `src/fonts.ts`, bundled locally) | SIL Open Font License 1.1 |
| Fira Mono 400/500 (telemetry values, coordinates, dates, code badges) | `@fontsource/fira-mono` 6.0.0 (`Fira Mono`, `400.css` and `500.css` imported in `src/fonts.ts`, bundled locally) | SIL Open Font License 1.1 |
| Interface icons | `lucide-react` (`ArrowDown`, `Radio`, `ChevronDown`, `Bell`, `CircleAlert`, `CircleCheck`, `Mail`, `RotateCcw`), rendered as inline SVG with `currentColor` | ISC |
| Brand mark and favicon | Original hand-drawn SVG buoy with radio wave arcs above a waterline wave (`src/components/BrandMark.tsx` and `public/favicon.svg`) | MIT (this repository) |
| Helwick Bay nautical chart geometry | Original hand-coded inline SVG in `src/components/NetworkMap.tsx`: fictional coastline polygon with diagonal hatch pattern, 4 dashed isobath contours with haloed depth labels, lat/lon tick frame with fictional degree labels, Shore relay HQ icon, dashed telemetry links, buoy glyphs, and overlaid HTML buoy marker buttons | MIT (this repository) |
| 90-day heat-tape, day scrubber, and station ribbons | Drawn in code (`src/components/TelemetryConsole.tsx` 30×3 button grid and native range input; `src/components/StationsSection.tsx` single `<svg>` ribbon per card with `<rect>` segments and `<title>` tooltips) | MIT (this repository) |
| Chart grid and surface textures | Pure CSS gradients in `src/index.css` (`chart-grid` utility) and SVG `<pattern>` elements in `NetworkMap.tsx` | MIT (this repository) |
| Runtime libraries | `react` and `react-dom` 19, `vite` 8, `tailwindcss` 4 with `@tailwindcss/vite` | MIT |
| Preview image | `preview.webp`, screenshot of the built demo at 1440×900 | MIT (this repository) |
