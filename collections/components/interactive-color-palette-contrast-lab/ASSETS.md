# Assets

| Asset | Source | Licence |
| --- | --- | --- |
| Space Grotesk Variable (display) | `@fontsource-variable/space-grotesk` (Fontsource, self-hosted) | SIL Open Font License 1.1 |
| Inter Variable (body) | `@fontsource-variable/inter` (Fontsource, self-hosted) | SIL Open Font License 1.1 |
| JetBrains Mono Variable (hex, OKLCH, ratios, code) | `@fontsource-variable/jetbrains-mono` (Fontsource, self-hosted) | SIL Open Font License 1.1 |
| Interface icons | `lucide-react` (Eye, Copy, Check, Download, Sliders, ShieldCheck, Bookmark, RotateCcw, X, CircleCheck), stroke 1.75–2.5, `currentColor` | ISC |
| Brand glyph + favicon | Hand-written SVG (`src/components/ui.tsx`, `public/favicon.svg`) — a 2×2 chip grid tinted with the live ramp (same artwork) | MIT (this repository) |
| Lightness × chroma graph, contrast matrix, slider tracks, specimen | Drawn in code (SVG + CSS gradients, runtime-computed) | MIT (this repository) |
| Preview image | Screenshot of the built demo at 1440×900 | MIT (this repository) |

Everything visual is code-drawn; the typefaces ship through Fontsource npm packages and every font
file is bundled locally. No logos, brand marks, photographs, or screenshots from any third party
are included. The VibeFather gallery page that inspired the template is credited with a footer
link only — nothing from it (prompt, source, assets) is bundled.

## Colour-science references

The colour maths is implemented from published, permissively citable research. The papers are
referenced, not bundled.

| Model | Reference |
| --- | --- |
| Oklab / OKLCH | Björn Ottosson, "A perceptual color space for image processing", 2020 (https://bottosson.github.io/posts/oklab/) |
| sRGB transfer curve | IEC 61966-2-1 (the piecewise function republished as part of the CSS Color 4 specification) |
| WCAG 2.1 contrast ratio | W3C, "Web Content Accessibility Guidelines 2.1", Understanding SC 1.4.3 (https://www.w3.org/WAI/WCAG21/Understanding/minimum-contrast.html) |
| Protanopia / deuteranopia simulation | Viénot, Brettel & Mollon, "Digital video colourmaps for checking the legibility of displays by dichromats", Color Research & Application 24(4), 1999, eq. 4–6 |
| Tritanopia simulation | Machado, Oliveira & Fernandes, "A physiologically-based model for simulation of color vision deficiency", IEEE TVCG 15(6), 2009 — severity 1.0 matrix from the authors' published table |
