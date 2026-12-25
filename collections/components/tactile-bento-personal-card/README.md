# Tactile Bento Personal Card

A warm, tactile one-pager for an independent designer: a Bento grid that mixes a portrait, a live local clock, two playable product miniatures, a draggable skill playground, a short career timeline and a booking drawer — plus a real vCard download and a monochrome A4 résumé.

The page is built to be kept, not skimmed. Everything on it either shows a piece of work, tells you how to reach the person, or gives you something to take away (`.vcf`, PDF, copied email).

## What it is for

- Independent designers, design engineers and solo founders who need one memorable hub instead of a link tree.
- A portfolio that also works as a printable one-page résumé.
- A reference for client-side micro-interactions: computed colour contrast, a wall-clock timer, drag ordering, procedural UI sound.

It is not a CMS, a multi-route portfolio, or a scheduling service. There is no backend, no analytics and no external API.

## Page structure

| Section | Contents | Interactions |
| --- | --- | --- |
| Top bar | Handle, availability pill, sound toggle, `Print Bio PDF`, `Save vCard (.vcf)` | 56px tall and aligned to the grid; sound starts muted; print opens the browser dialog; vCard downloads locally; a toast confirms each action |
| Row 1 — hero (7/12) | Editorial SVG portrait, name, role, manifesto, two CTAs, three stat cells | Portrait is drawn in SVG, not an image; `Book a 20-min Chat` opens the drawer; `Copy Email` writes to the clipboard with a fallback for insecure contexts |
| Row 1 — time & map (5/12) | Obsidian contrast card, live monospace clock, mood pill, illustrated Portland street map | Clock ticks every second in `America/Los_Angeles`; `City` / `Neighborhood` zooms the SVG around the studio pin; the beacon toggles a studio card |
| Row 2 — ChromaGrid (4/12) | Project copy, star metric, a miniature token editor | Three colour-dot buttons re-tint the specimen and recompute the WCAG contrast ratio in the card |
| Row 2 — PulseTimer (4/12) | Project copy, user metric, a focus-timer ring | Ring starts, pauses and resets; 5/25-minute presets; remaining time is derived from a wall-clock deadline so background throttling cannot stretch it |
| Row 2 — career (4/12) | Four-role timeline with mono years | Static, with hover emphasis on the current role |
| Row 3 — skills (6/12) | Ten colourful chips and a `NOW` note | Drag to reorder, click to jump a chip to the front, or `Alt` + arrow keys to move it; every move plays a tick |
| Row 3 — contact (6/12) | Cobalt card, four social links, three quick-pick intro topics | A topic opens the drawer with that subject preselected; external links open in a new tab |
| Drawer | Name, email, topic, date, time and context fields | Slide-over with focus trapping, `Esc` to close, body scroll lock, and a `mailto:` handoff built from the form |
| Print sheet | One-page monochrome résumé | Hidden on screen, shown only in `@media print` |

## Stack

- React 19 + TypeScript 7, built with Vite 8 (`base: './'` for sub-path hosting).
- Tailwind CSS 4 through `@tailwindcss/vite`. The palette, radii, shadows, fonts and the 1120px container live in one `@theme` block in `src/index.css`.
- `lucide-react` 1.x for interface icons. Brand glyphs were removed in this major, so the social cards use generic marks (git branch, at-sign, globe, envelope) rather than trademarked logos.
- Fonts self-hosted with `@fontsource`, **Latin subsets only** (Plus Jakarta Sans 700/800, Inter 400/500/600, JetBrains Mono 400/500) — 14 font files instead of the full multi-script family.
- No animation library: motion is CSS transitions plus a few request-free effects. Sound is hand-written Web Audio; the vCard and print sheet are hand-written.

## Run it

Requires Node.js 20.19+ (Vite 8 needs `^20.19.0 || >=22.12.0`) and npm.

```bash
cd templates/tactile-bento-personal-card
npm install
npm run dev      # local preview
npm run build    # typecheck + production build to dist/
```

From the repository root:

```bash
npm run validate  # schema + structural checks
npm run build     # gallery + every template
npm run preview   # serve _site/
```

## Content and placeholders

All copy, links and contact details live in `src/content.ts`, keyed by section. The document title and description are injected into the HTML by a small Vite plugin from the same file, so the static build still has SEO metadata.

- **Nora Lindholm is fictional.** The email (`hello@example.com`), website (`example.com`), handle, studio address, metrics and career history are placeholders. Replace them before using this for a real person. The social tiles point at platform home pages rather than any real profile, so no third-party account is implied.
- Project names (`ChromaGrid`, `PulseTimer`) and their numbers are sample data.
- The portrait and the city map are original SVGs written for this template; there are no photographic assets.
- The booking flow does not reserve anything: it opens a pre-filled email. Treat it as a request, not a confirmation.

## Build history

The first draft of this template was generated with a coding agent from a prompt copied from a commercial template gallery (VibeFather). That prompt is not in this repository: its licence does not allow redistribution, and the repository's [licensing policy](../../../docs/licensing.md) forbids committing it. The implementation under `src/` was written for this template, and no source, copy, screenshot or artwork from the gallery is bundled. `prompt.md` was written afterwards from the finished implementation. For these reasons `meta.json` declares the template as `inspired-by` the gallery page rather than `original`.

After the first draft, the stack was moved to the current majors in this repository: Vite 8, React 19, TypeScript 7 and Tailwind CSS 4 (CSS-first `@theme` config), plus `lucide-react` 1.x. That migration replaced the removed brand icons with generic ones and removed the old PostCSS/Tailwind config files. `prompt.md` and `preview.webp` describe this final state.

## Assets and credit

- Fonts: Plus Jakarta Sans, Inter and JetBrains Mono via Fontsource (SIL Open Font License 1.1).
- Icons: Lucide (`lucide-react`, ISC). No brand asset files are bundled.
- Portrait, city map, favicon, web-audio module, vCard writer and print stylesheet are original code for this template.
- Inspiration credit: the [VibeFather template page](https://vibefather.ai/t/tactile-bento-personal-card) is linked in the footer; nothing from it is bundled. The link is an inspiration credit, not a licence requirement.
- `preview.webp` is a 1440×900 screenshot of the built page, generated with `npm run screenshot -- --slug tactile-bento-personal-card`.

## Known limits

- Client-rendered: content needs JavaScript; there is no SSR or static fallback.
- "Book a chat" hands off to the visitor's mail client; if none is configured, nothing opens. No slot is actually held.
- The `.vcf` is a local Blob download and the print sheet uses the browser's print dialog; both are browser-dependent.
- Dragging chips is mouse/touch only; keyboard users move them with `Alt` + arrow keys.
- Sound is muted by default and only initialises after the visitor opts in, so the first click after enabling can be inaudible on locked-down browsers.
