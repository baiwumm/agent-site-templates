# Assets

No photographs, illustrations, icon fonts or third-party artwork are bundled. Everything visual is drawn in code or installed from npm.

## Drawn in code (original, MIT — this repository)

| Asset | Where | Notes |
| --- | --- | --- |
| Aurora layers | `src/index.css` (`.aurora`, `.aurora__layer--warm`, `--blue`, `--violet`) | Lifted Night base plus three radial-gradient layers — warm Apricot glow upper centre-left, deep blue glow lower right, violet glow lower left — drifting on independent 34s / 27s / 39s loops |
| Grain overlay | `src/index.css` (`.aurora__grain`) | Inline data-URI SVG `feTurbulence` noise, desaturated, tiled at 180px and rendered at 7% opacity |
| Brand glyph | `src/components/BrandMark.tsx` | Inline SVG: 28px ferris-wheel ring, six dots, one glowing Apricot cab at ten o'clock |
| Feature icons | `src/components/FeatureChip.tsx` | Lucide `PenLine`, `BookOpen`, `Sparkles` in 34px Night wells on Panel pills |
| Social chips | `src/components/SocialChip.tsx` | Lucide `AtSign`, `Globe`, `Mail` in inert pill anchors labelled Contact / Website / Email; generic icons, no platform logos |
| Lock glyph | `src/components/EmailCapture.tsx` | Lucide `Lock` beside the sample-form note |
| Favicon | `public/favicon.svg` | 32×32 rounded Night square with the ferris-wheel glyph (Bone ring and dots, Apricot cab at upper-left) |
| Preview image | `preview.webp` | 1440×900 screenshot of the built demo, captured with `npm run screenshot -- --slug aurora-coming-soon` |

## npm packages

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| `@fontsource-variable/sora` | 5.3.x | SIL Open Font License 1.1 | Self-hosted Sora Variable (display: headline, countdown digits, wordmark) |
| `@fontsource-variable/inter` | 5.3.x | SIL Open Font License 1.1 | Self-hosted Inter Variable (text and UI) |
| `lucide-react` | 1.94.x | ISC | Interface icons: `AtSign`, `BookOpen`, `Check`, `Globe`, `Lock`, `Mail`, `PenLine`, `Sparkles`; stroke width 1.75 |
| `motion` | 15.x | MIT | Entrance choreography, crossfades, toast, reduced-motion hook (`motion/react`) |
| `react`, `react-dom` | 19.3.x | MIT | UI runtime |
| `vite`, `@vitejs/plugin-react` | 8.4.x / 6.3.x | MIT | Build and dev server |
| `tailwindcss`, `@tailwindcss/vite` | 4.3.x | MIT | Styling through CSS-first `@theme` |
| `typescript` | 7.1.x | Apache-2.0 | Type checking |

The fonts are bundled into `dist/assets/` as woff2 files at build time; nothing is loaded from a CDN or remote host at runtime.

## Copy and brand

**Ferrywheel**, its promise line, the three feature chips, the sample social labels and the email address `hello@ferrywheel.com` are invented for this demo. The launch date (`January 14, 2027`) is a fictional future default used only by the countdown and is never printed on the page.
