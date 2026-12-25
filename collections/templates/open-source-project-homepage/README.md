# Open Source Project Homepage

A light, animated homepage for a small open-source library. It is built around one idea: the install command types itself, the code sample is the hero, and every number is framed as a fact you can check.

The demo fills the page with **theme-switch-animation**, a real MIT-licensed library that animates theme changes with View Transition masks. Facts in the page (export paths, option names, animation types, browser support) match that project; the star and download figures are labelled as samples.

## What it is for

- A project page for a developer library or CLI with a single, small API.
- Teams that want a docs-first landing page instead of a marketing splash.
- Anyone who needs a template where the copy is data, not markup.

It is not a docs generator, a pricing page, or a multi-route marketing site — there is no router and no backend.

## Page structure

| Section | Contents | Interactions |
| --- | --- | --- |
| Header | Bracket glyph, wordmark, six anchors, star chip, `Get started` | Sticky; below 820px collapses to a menu button and a stacked panel (`Esc` closes); the star chip hides below 1024px |
| Hero | Eyebrow, two-line mono title, pitch, install strip, two CTAs, support caption | `$` prompt and command appear on load; copy button writes to the clipboard and shows `copied ✓` for 1.4s |
| Code sample | Window chrome with red/yellow/green dots, five framework tabs (React, Vue, Svelte, Nuxt, Next.js) each with a drawn mark, syntax-coloured sample, typed output comment, three stacked quick points | One sample per adapter; tabs swap with a sliding green underline; output comment types once per swap (500ms); arrow keys move between tabs |
| Features | `Why <brand>` eyebrow, six cards with drawn icons | Scroll reveal with 50ms stagger; cards lift 2px and redraw the icon stroke (dash-offset) on hover |
| Counters | Four figures in a band with hairline dividers | Count up once when scrolled into view (600ms); `0` counters stay at zero |
| Maintainers | Eight initials avatars, good-first-issue link | Staggered reveal; hover/focus shows a white tooltip with name and role |
| Docs + Sponsors | Docs card with a table-of-contents mock; sponsors card with three tiers | The green TOC rule slides every 6s and pauses on hover/focus; tiers use a heart glyph and static links |
| Changelog | Three semver entries, newest open, in a centred 720px column | Accordion with `height: auto` (240ms); `+` rotates to `×`; dot fills green when open |
| Footer | Wordmark, licence line, three glyph links, star note, credit link | Static, three-part layout |

## Stack

- React 19 + TypeScript, Vite, `base: './'` for sub-path hosting.
- Tailwind CSS 4 with a small set of component classes in `src/index.css`.
- Motion for reveals, the tab underline, the accordion and the TOC rule.
- `lucide-react` for interface icons; hand-drawn SVG glyphs for the brand, the five framework marks and the footer.
- Fonts self-hosted through `@fontsource` (JetBrains Mono 400/700, Overpass 400/600, latin subsets).

## Run it

Requires Node.js 20.19+ (Vite 8 needs `^20.19.0 || >=22.12.0`) and npm.

```bash
cd templates/open-source-project-homepage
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

All copy lives in `src/content.ts`.

- Figures marked `(sample)` in the counters, the star chip and the footer note are placeholders. Replace them or remove them before publishing.
- The first maintainer is the library's author (`baiwumm`); the other seven are fictional placeholders. Swap them in `src/content.ts` or delete `#humans`.
- The changelog entries are illustrative semver notes.
- Links point at the real `theme-switch-animation` repository, docs, npm page and issues. The footer
  link to VibeFather is an inspiration credit, not a licence requirement; see "Build history".

## Build history

The first draft of this template was generated with a coding agent from a prompt copied from a
commercial template gallery (VibeFather). That prompt is not in this repository: its licence does
not allow redistribution, and the repository's [licensing policy](../../../docs/licensing.md) forbids
committing it. The implementation under `src/` was written for this template, and no source, copy,
screenshot or artwork from the gallery is bundled. `prompt.md` was written afterwards from the
finished implementation so the template can be reproduced without the third-party prompt. For these
reasons `meta.json` declares the template as `inspired-by` the gallery page rather than `original`.

## Assets and credit

- Fonts: JetBrains Mono and Overpass via Fontsource (SIL Open Font License 1.1).
- Icons: Lucide (`lucide-react`, ISC).
- Framework marks: hand-drawn monochrome simplifications of the React, Vue, Svelte, Nuxt and Next.js marks (`src/components/FrameworkGlyphs.tsx`). These marks are trademarks of their respective projects; no official brand asset files are bundled.
- The bracket mark and footer glyphs are drawn for this template; no logo files were copied.
- Facts about the featured library come from its MIT-licensed source and docs. No code, layout, copy or artwork from that project is reproduced here.
- Inspiration credit: the [VibeFather template page](https://vibefather.ai/t/open-source-project-homepage) is linked in the footer; nothing from it is bundled.
- `preview.webp` is a 1440×900 screenshot of the built page; its numbers are the template's sample data.

## Known limits

- Single page, no router; anchors only.
- The header wordmark truncates with an ellipsis on very narrow screens (≤380px) instead of shrinking the anchors.
- The docs card is a mock contents list, not a live document tree.
- Theme-switch animation itself is described, not demonstrated: the real library needs View Transitions support in the visiting browser.
- Counters and stars are static sample data; there is no API call.
