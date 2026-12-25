# Build brief — tactile Bento personal card

> **Where this brief comes from.** The first draft of this template was generated with a coding
> agent from a prompt copied from a commercial template gallery. That prompt is **not** part of this
> repository: its licence does not allow redistribution, and the repository's
> [licensing policy](../../../docs/licensing.md) forbids committing it. The text below was written
> afterwards, in this repository's own words, from the finished implementation, so another agent can
> rebuild the template without the third-party prompt. The build history is recorded in `README.md`.

## What to build

A single-page personal card for a fictional independent product designer that works as four things at
once: a visual introduction, a two-item work sample you can actually play with, a contact card you can
download, and a one-page résumé you can print. No router, no backend, no external API.

The build is successful when a visitor can, without leaving the page:

1. understand who the person is and what they do in one screen;
2. try two miniature product UIs that behave, not screenshots that sit there;
3. reorder a toolkit and a booking request;
4. leave with a `.vcf`, a copied email address, or a printed A4 sheet.

The demo identity is fictional. The name, role, city, handle, email, website, social URLs, project
metrics and career dates are placeholders that must live in one content file. Use the reserved
`example.com` domain for the email and portfolio, and point social tiles at platform home pages:
the demo must not link to a real person's account.

## Reader and tone

Independent designers, design engineers, solo founders and creative freelancers. The page should feel
like a well-made physical object: warm paper, crisp edges, small satisfying clicks. Copy is first
person, short and specific, with dry humour — no "passionate about pixel-perfect experiences".

## Stack and constraints

- Vite 8 + React 19 + TypeScript 7, static output, `base: './'` because the demo is served from
  `/<slug>` on the gallery site.
- Tailwind CSS 4 via `@tailwindcss/vite`, configured entirely in CSS with `@theme` (no
  `tailwind.config.js`, no PostCSS file).
- `lucide-react` for interface icons. Its 1.x line dropped brand glyphs, so social links use generic
  marks (git branch, at-sign, globe, envelope) instead of trademarked logos.
- Fonts self-hosted through `@fontsource`, Latin subsets only: Plus Jakarta Sans 700/800 for
  display, Inter 400/500/600 for body, JetBrains Mono 400/500 for the clock, years, handle and
  tags.
- No animation library, no analytics, no tracking, no remote fonts, no API keys, no source maps.
- Every local asset path is relative; every string, link and contact value comes from
  `src/content.ts`.

## Content model

One typed file, `src/content.ts`, keyed by section so the whole site can be re-pointed at another
person without touching a component:

| Key | Holds |
| --- | --- |
| `meta` | document title and description (also injected into the built HTML) |
| `profile` | name, role, city, timezone id and label, handle, email, website, availability, portrait alt text |
| `topbar`, `hero` | utility labels, manifesto, CTAs, stat cells, portrait description |
| `map` | labels, zoom copy, studio name and address, map illustration title/description |
| `projects` | two projects: category, name, subtitle, description, metric, widget labels, colour tokens, timer presets and state copy |
| `career` | eyebrow, title, four roles with mono year ranges, footer note |
| `skills` | ten chips with their own colour classes, drag/click hint, `NOW` note |
| `social` | four links, three quick-pick topics, sticker and section copy |
| `chat` | drawer title, field labels and placeholders, topics, time slots, email body template |
| `print` | résumé headings, summary and footer |
| `footer`, `notifications`, `accessibility` | copyright, credit link, toast strings, landmark labels |

## Layout

- Content column: `max-w-[1120px]`, symmetric 12-column grid, 20px gaps, 22px tile radius.
- A 56px top bar aligned to the same column: handle and availability on the left; sound, print and
  vCard actions on the right. No second header row, no logo block.
- Three Bento rows, each a perfect rectangle at desktop:
  1. hero **7** + time/map **5**;
  2. ChromaGrid **4** + PulseTimer **4** + career **4**;
  3. skills **6** + contact **6**.
- Tiles in a row share the same height; the bottom edge is level, with no dangling half-tile.
- Nested surfaces (mini UIs, inputs, buttons) use 12px; chips and status pills are fully rounded.
- Below 1024px the grid collapses to two columns, then to one column below 768px. At 390×844 the page
  scrolls vertically only; nothing may overflow horizontally at 320px.

## Tiles, top to bottom

1. **Hero (7/12)** — warm editorial SVG portrait of the designer (face, hair, glasses, clothing; no
   initials disc, no photo), a rotated tangerine sticker, oversized name, cobalt role line, a
   two-sentence manifesto, `Book a 20-min Chat` and `Copy Email`, then three small stat cells.
2. **Time and place (5/12)** — obsidian card. Live `HH:MM:SS` in Portland time with blinking colons,
   a mood pill, an availability-state chip, and an illustrated street-grid SVG with a river, bridges
   and district labels. A `City` / `Neighborhood` switch scales the artwork around the beacon; the
   beacon opens a small studio card. Reduced motion keeps the same states without the pulse.
3. **ChromaGrid (4/12)** — project heading, one-line description, star metric, and a miniature token
   editor: three tactile colour dots, a browser-chrome specimen, swatch, hex value, contrast ratio and
   a button that re-tints. The preview must compute its own contrast rather than hard-code a number.
4. **PulseTimer (4/12)** — project heading, user metric, a circular timer with a progress ring, a
   mono readout and a live subtitle. Tapping the ring starts or pauses; 5/25-minute presets and a
   reset sit inside the tile. Remaining time comes from an absolute deadline, not from the number of
   interval callbacks, so a throttled background tab still finishes on time.
5. **Career (4/12)** — four roles, newest first, with mono year ranges, a vertical rule and small
   nodes; the current role is marked.
6. **Skills (6/12)** — ten chips in distinct pastel colours, each with a grip mark. Dragging reorders
   them; clicking sends a chip to the front with a springy transition; `Alt` + arrow keys move a
   focused chip. A dashed `NOW` note sits under the playground.
7. **Contact (6/12)** — a cobalt card with a rotated tangerine sticker, four social tiles and a white
   quick-pick panel with three intro topics. Each topic opens the drawer with that subject selected.
8. **Footer** — copyright, a small inspiration credit link, and back-to-top.

## Drawer

A right-hand slide-over, up to 440px wide, over a dimmed backdrop:

- Fields: name, email, topic, date (no past dates), time slot in PT, optional context.
- Keyboard: focus moves into the panel, `Tab` cycles inside it, `Esc` closes, focus returns to the
  trigger, and the page behind cannot scroll.
- Submit builds a `mailto:` URL with a readable date, subject and body, opens the mail client and
  closes the drawer. It must be honest about the handoff: no fake "booked" state.

## Motion and sound

- Tiles lift 3px with a deeper shadow on hover; chips compress on press and spring when reordered.
- Map zoom and the drawer use `cubic-bezier(.22,1,.36,1)`-style easing; the print sheet has no motion.
- `prefers-reduced-motion` disables lifts, pulses, blinking colons and transitions without hiding
  content.
- Sound is optional and silent by default. A visible `Sound: Ready / Muted` toggle creates the
  `AudioContext` only on the first opt-in click and plays short, low-volume procedural tones for
  clicks, pops, ticks and a three-note success. No audio file, no autoplay on load.

## Downloads and print

- **vCard** — a real vCard 3.0 file built in the browser: CRLF lines, escaped text, folded at 75
  octets, `FN`/`N`/`TITLE`/`EMAIL`/`URL`/`ADR`/`NOTE`/`REV`, downloaded as `<slugified-name>.vcf`
  from a Blob URL, with the object URL revoked afterwards. A green toast confirms it.
- **Print** — `window.print()` exposes a dedicated monochrome A4 résumé: name, role, contact,
  profile, two selected projects, four roles, core skills and contact. Screen UI is hidden in print;
  the sheet is hidden on screen. It must fit one page.

## Accessibility

- Landmarks, one `h1`, ordered headings, labelled inputs, visible focus rings, `aria-pressed` on
  toggles and `aria-expanded` on the beacon.
- Interactive targets at least 24px; body and secondary text meet WCAG AA on their actual surfaces
  (this means muted text is rarely below 60% ink on white, and near-white on cobalt).
- Time, clock and toast updates are announced politely; the map's studio card has a live region.
- The page remains usable with keyboard only and with reduced motion.

## Acceptance checks

- `npm run validate` and `npm run build` pass at the repository root.
- The built demo works from `/<slug>` with every asset relative.
- 1440×900, 768 and 390 widths render without horizontal overflow or console errors.
- Each desktop row is level; the third row ends in a clean rectangle.
- Colour dots change the specimen and its ratio; the timer reaches zero on time; chips reorder by
  drag, click and keyboard.
- The vCard downloads and parses as vCard 3.0; the print preview is a single monochrome A4 page.
- `preview.webp` is a 1440×900 screenshot of this build, under 1 MB.
