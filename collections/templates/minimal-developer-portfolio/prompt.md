# Build brief — minimal developer portfolio

> **Where this brief comes from.** The first draft of this template was generated with a coding
> agent from a prompt copied from a commercial template gallery. That prompt is **not** part of
> this repository: its licence does not allow redistribution, and the repository's
> [licensing policy](../../../docs/licensing.md) forbids committing it. The text below was written
> afterwards, in this repository's own words, from the finished implementation, so another agent
> can rebuild the template without the third-party prompt. The build history is recorded in
> `README.md`.

## What to build

A one-page portfolio that answers "who is this, what do they build, and can I email them?" in one
narrow read. No nav, no router, no backend, no dates. The only button on the page is the theme
toggle; contact entries are plain links. Everything runs in the browser.

The demo uses a fictional developer persona (`rowanmercer`, wordmark `rowanmercer.dev`, email
`rowan@example.com`, handle `@rowanmercer`) so the preview never links to a real person's accounts.
Every outbound project, repo and social link points to an IANA-reserved root URL (`https://example.com`,
`https://example.org` or `https://example.net` — never subpaths, which return 404 on those hosts); writing
links are `#` placeholders. Star counts and read times are sample figures and the section caption says
they are sample counts. Fill the four projects with fictional names `inkline`, `gridwork`, `meterlog`,
`paperfold` and the three repo cards with `ripple-feed`, `keymark`, `treefold` (TypeScript dot `#3178c6`,
sample stars `214`, `86`, `42`), plus matching one-sentence engineering descriptions of similar length.

## Reader and tone

Engineers and hiring managers who arrive from a link and decide in ninety seconds. They read the
bio, two projects and the now-line. Plain-spoken engineer voice: short sentences, verbs first, dry
humour at most once per section. Anything decorated reads as compensation.

## Stack and setup

- Vite 8 + React 19 + TypeScript (strict), `npm run build` → `dist/`, `base: './'` so the demo
  works from a sub-path. No source maps, no `src/` copied into `dist/`.
- Tailwind CSS 4 through `@tailwindcss/vite`, class-based dark mode via
  `@custom-variant dark (&:where(.dark, .dark *))`.
- `motion` (import from `motion/react`) for reveals; `lucide-react` for seven icons
  (Sun, Moon, ArrowUpRight, Mail, AtSign, Rss, Star) at stroke width 1.75.
- Fonts via Fontsource: `@fontsource/ibm-plex-mono` 400/600, `@fontsource/schibsted-grotesk`
  400/500, imported from `src/fonts.ts` in the entry file.
- File layout: `src/content.ts` (every string, typed, keyed by section), `src/lib/theme.ts`
  (getTheme / applyTheme / persistTheme), `src/store/theme.ts` (a `useSyncExternalStore` wrapper
  with `useTheme` / `toggleTheme`), components in `src/components/`, composition in
  `src/pages/Home.tsx`.
- `index.html`: `lang="en"`, `<meta name="theme-color" id="theme-meta">`, favicon, and a tiny
  inline pre-paint script that reads `localStorage('theme')` or falls back to
  `prefers-color-scheme` and sets the `dark` class on `<html>` before first paint (no theme flash).

## Design

### Colors — one token, two values

Define page tokens as CSS custom properties that flip under `.dark`, and map them into Tailwind
with `@theme inline`. The theme swap is a 220ms background/color transition on `body`; nothing
layout-related animates.

| Token | Light | Dark |
| --- | --- | --- |
| page | `#FBFAF7` paper | `#121212` surface (the primary design) |
| ink | `#17181A` | `#F1EFEA` |
| soft (secondary text) | `#55575C` | `#A8A9AD` |
| rule (hairlines, borders) | `#E8E6E0` | `#2A2A2D` |
| faint (hover fills, repo cards) | `#F1EFEA` | `#1E1E20` |

One accent in both themes: `#E8590C` (hover/pressed `#C74A08`) — links, section rules, the caret,
tag dots, focus ring and link underlines. Repo language dots instead use the official GitHub
language colors from `src/content.ts`.

### Typography

- Mono (IBM Plex Mono): name, section labels (uppercase, 0.18em tracking), stack tags, repo names
  and stats, availability line, contact rows, captions, footer.
- Sans (Schibsted Grotesk): bio, project one-liners, post descriptions, repo blurbs, now-line.
- Name `clamp(40px, 7vw, 64px)` mono 600 / 1.05; section labels mono 600 12px uppercase with an
  accent hairline after; project titles sans 500 20px; bio sans 17px/1.75 capped at 58ch; body
  15.5px/1.7; post rows 17px titles + 14.5px descriptions; tags and captions mono 12px.

### Layout

- 8px base grid. One centered column, `max-width: 640px`, side padding 32px desktop / 20px under
  640px. Section spacing 88px desktop, 64px mobile; the night desk sits exactly 64px after
  Projects and 64px before Writing. Radius 6px only on repo cards, tag chips and the toggle —
  everything else is square; hairlines do the work. Focus ring everywhere: 2px accent outline,
  3px offset.

## Sections

1. **Header** — wordmark (`rowanmercer.dev`, mono 600 14px) left, theme toggle right. Sticky, 56px,
   transparent until scrolled 24px, then 80% page background + backdrop blur + 1px rule. No nav.
2. **Intro** — an 88px circular avatar with a 1px rule ring (`public/images/avatar.svg`, path and
   alt in `src/content.ts`; the demo ships an original SVG terminal-prompt monogram placeholder —
   `#FBFAF7` paper ground, `#F1EFEA` inner circle ringed by `#E8E6E0`, an ink chevron `>` and an
   accent `#E8590C` underscore — users swap it for their own image), then the
   name (H1, rises 12px once on load), the mono role line `[ROLE] — [FOCUS]` followed by a blinking
   accent block caret (1.2s step loop), a two-sentence bio, and a mono availability line ending in
   an accent underscore. Top padding 120px, bottom 64px.
3. **Selected work** (`#projects`) — label "SELECTED WORK". Four hairline-separated rows, no
   cards: title sans 500 20px with an ArrowUpRight that appears and nudges on hover, one-liner in
   soft ink, stack tags as mono 12px with 6px accent dots. 40px row padding. Hover indents the
   title 4px and brightens the tag dots.
4. **Night desk** — a 16:9 illustration of a developer desk at night, drawn entirely in SVG code:
   two monitors glowing terminal green (an editor with code bars and a terminal with a selected
   block), a mechanical keyboard, headphones on a stand, a mug, one desk lamp with a warm light
   cone, a window with city dots. Square corners, 1px rule border, mono caption under
   ("where the bad commits happen"). Dims to 85% brightness in dark mode.
5. **Writing** (`#writing`) — label "WRITING". Three rows, no dates: title sans 500 17px with a
   `.link-draw` accent underline on hover/focus, 14.5px description, mono 12px read time
   right-aligned. Hairline-separated.
6. **Open source** (`#oss`) — label "OPEN SOURCE" plus the caption "sample star counts for preview —
   swap in your own repos". Three cards on faint surfaces, 1px rule borders, 6px
   radius, 20px padding, 16px gap, stacked under 768px. Each: repo name mono 600 15px, 14.5px
   blurb, stat row with an 8px language dot (official GitHub language color), language name, and a
   drawn star glyph + count. Hover lifts 2px, the count ticks to accent, the dot pulses once
   (800ms).
7. **Now + contact** (`#contact`) — label "NOW". The now-line in sans 17px, then a hairline-topped
   list of three 32px contact rows with 20px icon-text gaps (Mail → mailto, AtSign → profile,
   Rss → feed), mono 14px accent links with `.link-draw` underlines. Closing line in mono 13px.
8. **Footer** — one centered mono 12px line: "© rowanmercer. No trackers, no cookies, no dark patterns
   — well, one dark mode." and below it "Remote · Template by VibeFather" (the inspiration credit,
   external link).

## Theme system

- `getTheme()`: stored `light`/`dark` wins, else `matchMedia('(prefers-color-scheme: dark)')`.
- `applyTheme()` toggles the `dark` class and updates the meta theme-color (`#FBFAF7` /
  `#121212`) instantly.
- The store persists to `localStorage` key `theme` via `useSyncExternalStore`.
- Toggle: Sun/Moon crossfade while rotating 180deg over 300ms; colors transition through the CSS
  variables in 220ms.

## Motion

- Easing `cubic-bezier(0.22, 0.61, 0.36, 1)`; 200–400ms, small distances, nothing loops except the
  caret blink.
- Reveals: rows wrapped in a `Reveal` component start at opacity 0 / translateY(8px) and settle
  over 400ms when 20% visible (Motion `whileInView`, viewport once); siblings stagger 40ms.
- Reduced motion: no caret blink, no transitions (theme swaps instantly), reveals render at rest —
  CSS `@media (prefers-reduced-motion: reduce)` plus Motion's `useReducedMotion`.

## Constraints

- Single page; all copy, tags, stars and links live in `src/content.ts`. No lorem, no
  "passionate"; every figure is either real and labelled as a snapshot or marked as a sample.
- No backend, no fetch to any API, no analytics, no external requests at runtime; fonts and icons
  self-hosted through npm packages; no CDN tags.
- Both the night desk and the intro avatar are original SVG drawn for this template. No raster
  photos, no personal photos of anyone, and no third-party image assets.
- No dates or years anywhere; writing entries carry read times, not dates.
- No brand icons; stars and language dots are drawn glyphs.
- The page must render at 1440×900, 768 and 390 with no horizontal scroll and zero console errors,
  in both themes; every interactive element is keyboard-reachable with a visible focus ring; the
  first visit follows the system theme with no flash.
- Keep `dist/` under 5 MB; minified, no source maps.
