# Build brief — open-source project homepage

> **Where this brief comes from.** The first draft of this template was generated with a coding
> agent from a prompt copied from a commercial template gallery. That prompt is **not** part of this
> repository: its licence does not allow redistribution, and the repository's
> [licensing policy](../../../docs/licensing.md) forbids committing it. The text below was written
> afterwards, in this repository's own words, from the finished implementation, so another agent can
> rebuild the template without the third-party prompt. The build history is recorded in `README.md`.

## What to build

A one-page homepage for a small open-source library that answers "what is this?" and "how do I try
it?" on the first screen, then lets a visitor check the proof, the people, the docs, the funding and
the release history without leaving the page. No sign-up flow, no carousel, no video, no second page.

The demo is filled with a fictional sample library (`veil-toggle`, `npm i veil-toggle`) so the page
is internally consistent without pointing at any real author's package, repository or docs site.
Its API shape is a View Transition theme-switch mask library: imports from `'veil-toggle/react'`,
`'veil-toggle/vue'`, `'veil-toggle/svelte'`, `'veil-toggle/nuxt'` exporting `useThemeAnimation` or
`createThemeAnimation` (Svelte action) plus `ThemeAnimationType` (`RIPPLE`, `CIRCLE`); five code tabs
(React, Vue, Svelte, Nuxt, Next.js) show a button toggle with 750ms duration and typed output comments.
Centralise URLs in `src/lib/brand.ts` and point `repoUrl` / `npmUrl` to `https://example.com`,
`issuesUrl` to `https://example.org` and `docsUrl` to `https://example.net` (IANA-reserved root URLs
only — subpaths on these hosts return 404). All eight maintainers are fictional (first entry
`{ initials: 'AR', name: 'Alex Rowan', role: 'creator, keeps the masks honest' }`, followed by seven
other invented names/roles) and the note above them reads "All eight maintainers are fictional
placeholders — swap them in src/content.ts.". Star counts and weekly downloads are labelled `(sample)`.

## Reader and tone

Frontend developers who already know their framework and read code before marketing prose. Every
claim should be checkable; avoid superlatives. Copy is data, not markup.

## Content model

Every string lives in one typed file (`src/content.ts`) so the page can be pointed at another
project without touching a component:

| Slot | Contents |
| --- | --- |
| `site` | name, tagline, one-line description, version, star count, licence, repository / docs / npm URLs |
| `nav` | up to six in-page anchors |
| `hero` | eyebrow, a title that can break across two lines, 2–3 sentence pitch, install command, two CTAs, a support caption (module format, Node range, dependency count, browser floor) |
| `codePanel` | one sample per adapter (React, Vue, Svelte, Nuxt, Next.js) as tokenised lines, an output comment that types in, and three short check points |
| `features` | six cards, each a claim plus the reason it holds |
| `counters` | four figures with a caption; sample values say so |
| `humans` | up to eight maintainers (initials, name, role) and one good-first-issue link |
| `docs` | a five-row contents list with reading times |
| `sponsors` | three tiers with a price and a perk |
| `changelog` | three semver summaries, newest first, no dates |
| `footer` | licence line, three community links, a note, a credit link |

## Page, top to bottom

1. **Header** — sticky, 64px tall: a bracket glyph, the wordmark, the anchors, a star chip and one
   primary button. Below 820px the anchors collapse into a menu button and a stacked panel that
   closes on `Esc`; below 1024px the star chip hides so the actions keep their room.
2. **Hero** — a centred column of at most 760px: eyebrow, oversized mono title, pitch, an
   install strip, two buttons and the support caption.
3. **Code sample** — an 820px window with traffic-light dots and a file title; five framework tabs,
   each with a small drawn mark; a syntax-coloured sample; one typed output comment. Three check
   points sit under the window, aligned to its left edge.
4. **Features** — an eyebrow, one heading, a 3×2 grid of white cards with drawn icons.
5. **Counters** — a full-width band between hairlines, four cells split by vertical rules.
6. **Maintainers** — a wash background, a row of initials avatars, then one bordered card linking to
   good-first issues.
7. **Docs and sponsors** — two equal cards side by side: a contents mock and three sponsorship tiers.
8. **Changelog** — a centred 720px column with three expandable entries.
9. **Footer** — a three-part row (wordmark and licence, glyph links, star note) over a mono credit line.

## Visual direction

- Palette: paper `#FAF8F2` for the page, wash `#F1EEE4` for alternating bands, white cards, ink
  `#1F2421`, a muted slate-green `#5D6B60` for secondary text, hairline rules `#E2DDD0`, terminal
  green `#2F9E44` (deep `#237A34`) for state and structure, amber `#D9822B` only for small accents.
- Type: JetBrains Mono 700 for headings, numbers and labels; Overpass 400/600 for body and pitch.
  Self-host both through Fontsource, latin subsets.
- Rhythm: eyebrows at 11px uppercase with wide tracking and a 5px green square in front; H1 at
  `clamp(40px, 6vw, 72px)`; body at 15.5px/1.7 with a 62ch measure; captions at 12px mono.
- Cards: white, 1px rule, 8px radius, 28px padding. Pills are fully rounded.
- Green marks state and structure (prompt, active tab, link, success); it never fills a large area.
  No gradients, no glass, no dark mode; the only shadows sit under the sticky header and the
  install strip.

## Motion

| Element | Behaviour |
| --- | --- |
| Section reveals | fade and rise 10px over 450ms, once at 15% visibility, 50ms stagger between siblings |
| Install strip | `$` appears first, the command fades in 200ms later, the caret blinks until copied |
| Copy button | switches to `copied ✓` for 1.4s |
| Framework tabs | a 2px green underline slides between tabs in 220ms; arrow keys move between tabs |
| Code output | types in over 500ms after each tab change |
| Feature hover | card lifts 2px, border darkens, the icon redraws via `stroke-dashoffset` |
| Counters | count from 0 once on entry over 600ms |
| Maintainers | 40ms stagger; hover/focus adds a green ring and a tooltip with name and role |
| Docs rule | advances one row every 6s, pauses on hover/focus |
| Changelog | `height: auto` accordion over 240ms; `+` rotates to `×`; `aria-expanded` updates |

`prefers-reduced-motion: reduce` turns typing, count-up, looping, staggers and transitions off;
the page must read and behave identically without them.

## Constraints

- Single page, static build, no router, no backend, no analytics, no API keys, no tracking.
- React 19 + TypeScript + Vite + Tailwind CSS 4 + Motion; `lucide-react` for interface icons,
  hand-drawn SVG for brand and framework marks. No official brand files.
- Client-rendered by design: content needs JavaScript, there is no SSR.
- The demo is served from `/<type>/<slug>/` on the gallery host, so Vite uses `base: './'` and every
  local asset path is relative.
- Assets are original or permissively licensed; nothing is copied from a reference site.
- `npm run validate` and `npm run build` must pass at the repository root.

## Acceptance checks

- Every header and footer anchor resolves to a visible section.
- 320px wide with no horizontal scrolling; the header stays 64px tall.
- Interactive targets are at least 24px; body text meets WCAG AA contrast.
- Copy works over plain HTTP and shows the copied state.
- Tabs work with arrow keys and announce the selected tab.
- The changelog is keyboard operable and reports `aria-expanded`.
- Reduced motion leaves nothing invisible or half-typed.
- No console errors; fonts load without a visible layout shift.
- `preview.webp` is a 1440×900 screenshot of this build, under 1 MB.
