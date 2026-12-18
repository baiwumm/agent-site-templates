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
| Header | Bracket glyph, wordmark, six anchors, star chip, `Get started` | Sticky; below 960px collapses to a menu button and a stacked panel (`Esc` closes); the star chip hides below 1024px |
| Hero | Eyebrow, two-line mono title, pitch, install strip, two CTAs, support caption | `$` prompt and command appear on load; copy button writes to the clipboard and shows `copied ✓` for 1.4s |
| Code sample | Window chrome, JavaScript / TypeScript tabs, syntax-coloured sample, typed output comment, three quick points | Tabs swap with a sliding green underline; output comment types once per swap (500ms); arrow keys move between tabs |
| Features | `Why <brand>` eyebrow, six cards with drawn icons | Scroll reveal with 50ms stagger; cards lift 2px and redraw the icon clip-path on hover |
| Counters | Four figures in a band with hairline dividers | Count up once when scrolled into view (600ms); `0` counters stay at zero |
| Maintainers | Eight initials avatars, good-first-issue link | Staggered reveal; hover/focus shows a white tooltip with name and role |
| Docs + Sponsors | Docs card with a table-of-contents mock; sponsors card with three tiers | The green TOC rule slides every 6s and pauses on hover/focus; tiers use a heart glyph and static links |
| Changelog | Three semver entries, newest open | Accordion with `height: auto` (240ms); `+` rotates to `×`; dot fills green when open |
| Footer | Wordmark, licence line, three glyph links, star note, credit link | Static, three-part layout |

## Stack

- React 19 + TypeScript, Vite, `base: './'` for sub-path hosting.
- Tailwind CSS 4 with a small set of component classes in `src/index.css`.
- Motion for reveals, the tab underline, the accordion and the TOC rule.
- `lucide-react` for interface icons; three hand-drawn SVG glyphs for the footer.
- Fonts self-hosted through `@fontsource` (JetBrains Mono 400/700, Overpass 400/600, latin subsets).

## Run it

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
- The eight maintainers are fictional. Swap in real people, or delete `#humans`.
- The changelog entries are illustrative semver notes.
- Links point at the real `theme-switch-animation` repository, docs, npm page and issues; the VibeFather credit link is required by the template licence.

## Assets and credit

- Fonts: JetBrains Mono and Overpass via Fontsource (SIL Open Font License 1.1).
- Icons: Lucide (`lucide-react`, ISC).
- The bracket mark and footer glyphs are drawn for this template; no logo files were copied.
- Facts about the featured library come from its MIT-licensed source and docs. No code, layout, copy or artwork from that project is reproduced here.
- `preview.webp` is a 1440×900 screenshot of the built page; its numbers are the template's sample data.

## Known limits

- Single page, no router; anchors only.
- The header wordmark truncates with an ellipsis on very narrow screens (≤380px) instead of shrinking the anchors.
- The docs card is a mock contents list, not a live document tree.
- Theme-switch animation itself is described, not demonstrated: the real library needs View Transitions support in the visiting browser.
- Counters and stars are static sample data; there is no API call.
