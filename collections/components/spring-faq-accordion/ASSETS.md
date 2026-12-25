# Asset provenance and licences

Everything rendered in this demo is produced locally from code or self-hosted npm packages.
No external network requests are made for images, fonts, scripts, audio or analytics, and there
are no raster images in the item.

## Graphics (MIT, original)

- **Ticket geometry, stub perforation and barcode bars** are pure CSS layout and solid divs: dashed
  1px tear lines, warm paper surfaces (`#F6F0E3` / `#FBF5E7`) on a `#20261F` radial-dot stage.
- **Favicon** (`public/favicon.svg`) is an original hand-written SVG kiln-ticket mark (`#232C25`,
  `#F6F0E3`, `#C4572F`).
- **Stamp-click sounds** are synthesized entirely at runtime by `src/lib/paperAudio.ts` using Web
  Audio bandpass-filtered pink noise and low sine taps. There are no audio sample files.

## Fonts (SIL Open Font License 1.1)

Imported from self-hosted npm packages in `src/main.tsx`, emitted by Vite into `dist/assets/` with
relative URLs. No Google Fonts or CDN link appears in source or build.

| Family | Package | Weights | Role |
| --- | --- | --- | --- |
| Space Grotesk | `@fontsource/space-grotesk` | 500 / 600 / 700 | Ticket header heading, spec values, popover titles |
| Inter | `@fontsource/inter` | 400 / 500 / 600 | Questions, answer prose, filter pills and controls |
| JetBrains Mono | `@fontsource/jetbrains-mono` | 400 / 500 | Ticket codes, category chips, counts, metadata labels |

## Icons (ISC)

`lucide-react` (https://lucide.dev) installed via npm and bundled at build time:
`Flame`, `ChevronDown`, `ChevronsDownUp`, `ChevronsUpDown` (inside `TicketFaqAccordion` and included in
the exported standalone TSX), plus `SlidersHorizontal`, `Volume2`, `VolumeX`, `Code2`, `X`, `Copy`,
`Check`, `RotateCcw` (stage corner chrome, Controls popover and Code drawer only).
