# Assets

All artwork in this template is original and drawn in code (inline SVG and CSS gradients). No photographs, illustrations, audio files, icon fonts or external images are bundled, and the running demo makes zero external network requests. Fonts are self-hosted from local npm packages at build time.

## Drawn in code (original, MIT — this repository)

| Asset | Where | Notes |
| --- | --- | --- |
| Studio backdrop and warm tungsten glow | `src/index.css` (`.studio-backdrop`) | Dark espresso ground with faint acoustic-panel repeating linear gradients and one low-intensity warm amber radial glow behind the console (`#D97742` at ~11% peak opacity) |
| Machined console surfaces | `src/index.css` (`.console-plate`) | Subtle bronze vertical linear gradient with inset highlight and soft drop shadow |
| Vinyl specular sheen | `src/index.css` (`.vinyl-sheen`) | Conic-gradient light wedges masked to the groove band (excluding the paper label) with screen blend mode |
| Brand emblem and wordmark lockup | `src/components/BrandMark.tsx` | Hand-drawn inline SVG: charcoal vinyl disc with copper rim, groove rings, copper label, S-curved copper tonearm and cream headshell beside `COPPER NEEDLE` |
| Broadcast turntable console | `src/components/TurntableDeck.tsx` | Inline SVG chassis with bronze metallic gradients, brushed-line pattern, four slotted machine screws, riveted serial plate, recessed platter well, 96 strobe dots, 34 concentric groove rings, cream paper label (`COPPER NEEDLE` / `SIDE A` / RPM / `CN-001`), silver spindle cap, S-shaped tonearm with gimbal ring, counterweight, headshell, finger lift and copper cartridge, armrest fork, three rotary knobs (`GAIN`, `BASS`, `TONE`), two toggle switches (`PHONO`, `MONO`) and brass-bezel jewel lamp with amber/copper-red radial gradients |
| Analog VU meters | `src/components/VuMeter.tsx` | Inline SVG group per meter: dark bezel, cream radial-gradient dial, warm amber backlight glow, `-20 -10 -7 -5 -3 0 +3` tick arc, red peak arc (`#D94836`), `VU` / `dB` lettering, tapered needle with CSS custom-property rest angle and glass reflection polygon |
| Favicon | `public/favicon.svg` | 64×64 rounded espresso square (`#1A1614`) with copper-rimmed vinyl record, cream label and copper tonearm stylus |

## npm packages

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| `@fontsource/bebas-neue` | 6.0.0 (`^6.0.0`) | SIL Open Font License 1.1 (`OFL-1.1`) | Self-hosted Bebas Neue 400 — display headline and wordmark (`'Bebas Neue'`) |
| `@fontsource/source-serif-4` | 6.0.0 (`^6.0.0`) | SIL Open Font License 1.1 (`OFL-1.1`) | Self-hosted Source Serif 4 400 and 600 — warm serif body copy, lead and programme titles (`'Source Serif 4'`) |
| `@fontsource/ibm-plex-mono` | 6.0.0 (`^6.0.0`) | SIL Open Font License 1.1 (`OFL-1.1`) | Self-hosted IBM Plex Mono 400, 500 and 600 — technical labels, clock, countdown digits, input and vinyl label text (`'IBM Plex Mono'`) |
| `lucide-react` | 1.95.x (`^1.95.0`) | ISC | Small interface icons (stroke width 1.75–2): `Lock`, `Check`, `Radio`, `Clock`, `Mail`, `ArrowUpRight`, `Disc3` |
| `motion` | 15.x (`^15.0.3`) | MIT | Entrance transitions, countdown/capture crossfades and toast transitions (`motion/react`), all gated by `useReducedMotion` |
| `react`, `react-dom` | 19.3.x (`^19.3.1`) | MIT | UI runtime |
| `vite`, `@vitejs/plugin-react` | 8.4.x / 6.4.x | MIT | Dev server and production build (`base: './'`) |
| `tailwindcss`, `@tailwindcss/vite` | 4.3.x (`^4.3.5`) | MIT | Styling via CSS-first `@theme` tokens and utilities |
| `typescript` | 7.1.x (`^7.1.2`) | Apache-2.0 | Static type checking (`tsc --noEmit`) |

Font `.woff2` files are emitted into `dist/assets/` at build time; nothing is loaded from a font CDN at runtime. `preview.webp` is a 1440×900 screenshot of the built page.
