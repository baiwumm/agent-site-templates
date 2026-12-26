# Assets

All fonts are self-hosted through Fontsource npm packages and bundled locally by Vite into
`dist/assets/`. All icons, diagrams and marks are vector SVG; no raster photos, third-party brand
logos or external images are bundled.

| Asset | Source | Licence |
| --- | --- | --- |
| Instrument Serif (400 normal and 400 italic, CSS family `'Instrument Serif'`) | `@fontsource/instrument-serif` `^6.0.0` (`400.css` and `400-italic.css`, imported in `src/fonts.ts`) — SIL OFL 1.1, self-hosted via Fontsource | SIL Open Font License 1.1 |
| Onest Variable (weights 100–900, CSS family `'Onest Variable'`) | `@fontsource-variable/onest` `^6.0.0` (package root import in `src/fonts.ts`) — SIL OFL 1.1, self-hosted via Fontsource | SIL Open Font License 1.1 |
| Monospace metadata text | System monospace stack (`ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', monospace`) — no font package or download | System fonts |
| Interface icons | `lucide-react` (`Sun`, `Moon`, `ArrowDown`, `ArrowUpRight`, `Mail`, `AtSign`, `Rss`, `Star`), stroke width 1.75–2 | ISC |
| Selected-work architecture diagrams | Four original hand-authored inline SVG schematics in `src/components/ProjectDiagram.tsx` (ledgerline flow, webhook relay lanes, primitive token stack, static build DAG) | MIT (this repository) |
| Identity-plate registration marks | Original crosshair and frame geometry in `src/components/Hero.tsx` | MIT (this repository) |
| Avatar monogram | Original code-drawn terminal-prompt monogram SVG (`public/images/avatar.svg`, `#FBFAF7` background with dark chevron and orange underscore), retained unchanged from the persona-generalization pass and framed on a warm `#FAF8F3` inner mat | MIT (this repository) |
| Favicon | Original hand-written geometric monogram SVG in `public/favicon.svg` (stone ground, terracotta accent square, charcoal-olive `r` glyph, olive baseline) | MIT (this repository) |
| Preview image | Screenshot of the built demo at 1440×900 | MIT (this repository) |

The persona (`rowanmercer`), project and repository names, descriptions, star counts and read times
in `src/content.ts` are fictional sample content. External links use only IANA-reserved root URLs
(`https://example.com`, `https://example.org`, `https://example.net`) and `mailto:rowan@example.com`.
