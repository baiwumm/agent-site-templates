# Assets

| Asset | Source | Licence |
| --- | --- | --- |
| Manrope Variable (display) | `@fontsource-variable/manrope` (Fontsource, self-hosted) | SIL Open Font License 1.1 |
| Inter Variable (body) | `@fontsource-variable/inter` (Fontsource, self-hosted) | SIL Open Font License 1.1 |
| IBM Plex Mono 400/500 (data/metadata) | `@fontsource/ibm-plex-mono` (Fontsource, self-hosted) | SIL Open Font License 1.1 |
| Interface icons | `lucide-react` (CircleCheck, ChevronDown, Bell, Mail, Activity, ArrowDownRight, RotateCcw, CircleAlert), stroke 1.75, `currentColor` | ISC |
| Status glyph + favicon | Hand-written SVG (`src/components/BrandMark.tsx`, `public/favicon.svg`) — dark rounded chip carrying three bright status bars (shared artwork) | MIT (this repository) |
| Aggregate health panel, 90-bar strips, grid texture | Drawn in code (CSS gradients + DOM bars, `src/components/DailyBars.tsx`, `src/components/Hero.tsx`) | MIT (this repository) |
| Form success check | Hand-drawn SVG polyline with a stroke-draw animation (`src/components/SubscribeSection.tsx`) | MIT (this repository) |
| Preview image | Screenshot of the built demo at 1440×900 | MIT (this repository) |

Everything visual is code-drawn; the typefaces ship through Fontsource npm packages and every font
file is bundled locally. No logos, brand marks, photographs, or screenshots from any third party
are included. The VibeFather gallery page that inspired the template is credited with a footer
link only — nothing from it (prompt, source, assets) is bundled.
