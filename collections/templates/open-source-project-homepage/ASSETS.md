# Assets

## Fonts

| Font | Package | Usage | Licence |
| --- | --- | --- | --- |
| Public Sans Variable (`'Public Sans Variable'`, weight 100–900) | `@fontsource-variable/public-sans` 5.3.1 (Fontsource, self-hosted WOFF2) | UI text, body copy, headings and buttons (`--font-sans`, `--font-display`) | SIL Open Font License 1.1 |
| Space Mono (`'Space Mono'`, weights 400 and 700) | `@fontsource/space-mono` 5.3.1 (Fontsource, self-hosted WOFF2/WOFF) | Install command, code snippets, mono labels, filter chips, version pills and readouts (`--font-mono`) | SIL Open Font License 1.1 |

Both font packages are installed locally through npm and bundled by Vite as static font files. The page makes zero requests to external font CDNs.

## Icons and original artwork

| Asset | Source / file | Licence |
| --- | --- | --- |
| Interface icons (Copy, Check, Sun, Moon, Play) | `lucide-react` 1.94+ | ISC |
| Aperture overlap brand mark | Drawn for this item in `src/components/BrandGlyph.tsx` (two overlapping indigo and cobalt circles with a cyan intersection lens, unique clip id per instance) | MIT (this repository) |
| Favicon | Drawn for this item in `public/favicon.svg` (deep indigo rounded square with the same aperture overlap geometry) | MIT (this repository) |
| 15 mask catalogue thumbnails | Original geometric SVG mini icons drawn in `src/components/MaskGlyph.tsx` (circle aperture, concentric rings, blind slats, curtain panels, clock wedge, hexagon, diagonal slash, iris blades, checkerboard, cross, wave, star burst, hourglass, staircase, diamond lattice) | MIT (this repository) |
| Mask Theater mock UI geometry | Sidebar bars, metric blocks, progress tracks and 7-bar chart rendered with Tailwind-styled divs in `src/components/MaskTheater.tsx` | MIT (this repository) |
| Framework marks on code tabs | Simplified monochrome drawings in `src/components/FrameworkGlyphs.tsx` (React, Vue, Svelte, Nuxt and Next.js); the marks themselves remain trademarks of their respective projects | MIT (this repository, drawing only) |
| Preview image | 1440×900 screenshot of the built page (`preview.webp`) | MIT (this repository) |

## Libraries

| Package | Purpose | Licence |
| --- | --- | --- |
| `react` and `react-dom` | Component rendering (React 19) | MIT |
| `motion` | Scroll-in `Reveal` transitions and reduced-motion helpers (`motion/react`) | MIT |
| `tailwindcss` and `@tailwindcss/vite` | Utility-first styling with `@theme` design tokens (Tailwind CSS 4) | MIT |
| `lucide-react` | Interface icons | ISC |

## Fictional demo content and placeholder links

**veil-toggle** (`veil-toggle`, import subpaths such as `veil-toggle/react`, hooks such as `useThemeAnimation` and constants such as `ThemeAnimationType`) is a fictional library invented for this demo. Its package name, API examples, release notes and maintainer roster are illustrative content written for this page; the maintainers (`Alex Rowan`, `Mina Okafor`, `Theo Lindqvist`, `June Park`) are fictional personas.

All outbound repository, issues, npm and documentation links point to IANA-reserved root domains only: `https://example.com`, `https://example.org` and `https://example.net` (configured in `src/lib/brand.ts`). No third-party website code, copy, screenshots or brand artwork are bundled.
