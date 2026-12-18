# Build brief — open-source project homepage

The brief this template was built from, rewritten so it can be reused. Replace the square brackets with a real project and keep the restraint: the page earns trust by being specific, not by being loud.

## Goal

One page that moves a developer from "what is this?" to "I can try it" on the first screen, then lets them check proof, people, docs, sponsorship and history without leaving. No sign-up, no carousel, no video, no second page.

## Audience and tone

Frontend developers who know their framework and read code faster than marketing prose. Write plain, checkable claims. Label sample numbers as samples. Skip superlatives and growth-hackery.

## Content to collect

1. Brand name, npm package name, repository and docs URLs.
2. A one-line description, then a 2–3 sentence pitch: the problem, the difference, how many primitives the API has.
3. Install command and a support caption: module format, Node range, runtime dependency count, browser floor.
4. One sample per adapter — React hook, Vue composable, Svelte action, Nuxt module and a Next.js client component — each under ~12 lines, showing the smallest useful call and its return value.
5. Six features, each a claim with a reason attached.
6. Four counters; caption any illustrative figure as a sample.
7. Up to eight maintainers (initials, name, role) and one "good first issue" invitation.
8. A docs contents list: five rows with reading times.
9. Three sponsorship tiers with price and perk.
10. Three recent versions: semver summary only, no dates.

## Structure

1. **Header** — sticky, 64px: bracket glyph, wordmark, six anchors, a star count, one primary `Get started` button. The anchors collapse into a menu button and a stacked panel under 820px; the star chip hides under 1024px so the actions keep their room.
2. **Hero** — centred column, max 760px: uppercase eyebrow, oversized mono title (break the wordmark at its hyphen if long), pitch, full-width install strip, two CTAs, support caption.
3. **Code sample** — 820px panel: window chrome with red/yellow/green dots and a file title, five framework tabs (React, Vue, Svelte, Nuxt, Next.js) with small drawn marks, syntax-coloured sample, one output comment. Three stacked check points below, aligned with the panel's left edge.
4. **Features** — eyebrow `Why [brand]`, one H2, 3×2 cards (icon, title, two lines).
5. **Counters** — full-width band between hairlines, four cells split by vertical rules; each figure counts up once on entry and ends with a small green dot.
6. **Maintainers** — wash background, eight initials in a row; hover/focus exposes name and role; below, one bordered card linking to good-first issues.
7. **Docs and sponsors** — two equal cards: a contents mock with a moving green rule, and three tiers with a heart glyph.
8. **Changelog** — wash background, three entries, newest open, in a centred 720px column; version + summary row, one paragraph on expand.
9. **Footer** — three-part row (wordmark + licence line, three glyph links, star note), then a mono credit line.

## Visual direction

Tokens: paper `#FAF8F2`, wash `#F1EEE4`, card `#FFFFFF`, ink `#1F2421`, slate-green `#5D6B60`, rule `#E2DDD0`, terminal green `#2F9E44` (deep `#237A34`), amber `#D9822B`.

- JetBrains Mono 700 for H1, H2, numbers and labels; Overpass 400/600 for body and pitch. Self-host via Fontsource, latin subsets.
- Eyebrows: 11px mono, uppercase, `0.2em` tracking, slate-green, preceded by a 5px green square.
- H1: `clamp(40px, 6vw, 72px)`, line-height 1.05, tracking `-0.02em`.
- Body: 15.5px / 1.7, max 62ch. Pitch 20px. Captions: 12px mono, slate-green.
- Cards: white, 1px rule, 8px radius, 28px padding. Pills: radius 999px.
- Green is state and structure only (prompt, active tab rule, divider dots, links, success) — never a large fill.
- No gradients, no glass, no shadows except a faint one under the sticky header and the install strip. No dark mode.

## Motion

| Element | Specification |
| --- | --- |
| Section reveals | opacity 0→1 and y 10→0, 450ms `cubic-bezier(.22,.61,.36,1)`, once at 15% visibility, 50ms stagger |
| Install strip | `$` first, command fades in 200ms later, caret blinks until copied |
| Copy button | swaps to `copied ✓` for 1.4s |
| Framework tabs | 2px green underline slides between the five tabs with a shared layout animation, 220ms ease-in-out; each tab has its own sample |
| Code output | types in over 500ms, once per language swap, caret visible while typing |
| Feature hover | card lifts 2px, border darkens, icon redraws its stroke via `stroke-dashoffset` over 620ms |
| Counters | 0 → final over 600ms ease-out, once; instant under reduced motion |
| Avatars | 40ms stagger; hover adds a 2px green ring and a white tooltip |
| TOC rule | advances every 6s, pauses on hover/focus |
| Accordion | `height: auto` over 240ms ease-in-out; `+` rotates 45°; body fades with it |

`prefers-reduced-motion: reduce` disables typing, count-up, looping, staggers and transitions; the page must still read and behave the same.

## Constraints

- Single page, static build, no backend, no analytics, no API keys, no tracking.
- Client-rendered SPA by design: there is no SSR, so content needs JavaScript.
- All copy lives in one typed content file so the page can be re-pointed at another project without touching components.
- Assets original or permissively licensed; never copy a reference site's layout, copy or artwork.
- `npm run validate` and `npm run build` must pass at the repo root; the demo must work under `/templates/<slug>/` (`base: './'`).
- Preview image: 1440×900, under 1 MB, WebP.

## Acceptance checks

- Every header and footer anchor resolves to a visible section.
- 320px wide with no horizontal scrolling; the mono wordmark can wrap or truncate but the header stays 64px.
- Interactive targets are at least 24px; body text meets WCAG AA contrast.
- Copy works on http and shows the copied state.
- Tabs operate with arrow keys and announce selection.
- The changelog is keyboard operable and reports `aria-expanded`.
- Reduced motion leaves nothing invisible or half-typed.
- No console errors; fonts load without a visible layout shift.
