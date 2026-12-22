# Service Status Page

A calm, single-page service status site for **Fernline**, a fictional customer support platform. One glance answers "is the service healthy?": an aggregate 90-day health chart, six component uptime strips, a plain incident history, and a demo-only subscription form. Everything is fixed sample data committed in one content file — no backend, no live feed, no pretense.

## What it is for

- Support and success teams who need a public incident record without standing up a status provider.
- Anyone who wants a status page layout they can rebrand in one file: swap the brand block, rewrite `src/content.ts`, keep the layout and interaction model.

It is not a live monitoring tool: nothing here checks a real service, sends email, or stores an address.

## Page structure

| Section | Contents | Interactions |
| --- | --- | --- |
| Header | Chip logo (28px, same artwork as the favicon) linking home, 16px `Fernline status`, section anchors, "All systems operational" pill | Logo links back to the page; anchors smooth-scroll and grow a 1px underline from the left on hover/focus; brand + pill stay on the first row on mobile, anchors drop to a second row |
| Hero | Eyebrow, large check icon, "All systems operational" H1, summary, two anchor CTAs, component/incident meta | Hero copy and chart rise in once on load (420ms, 80ms stagger) |
| 90-day health panel | Headline `99.98% aggregate uptime`, 90 daily bars (86 green, 3 amber, 1 red), range labels, legend, footer row | Per-bar hover tooltips (day, state, sample uptime) that clamp at the edges; the same 90 details sit in an off-screen table |
| Components | Six rows — Console, Live chat widget, Inbox API, Automation flows, Outbound email, Search and reporting — each with a 90-bar strip and uptime | Strips brighten on row hover; per-bar tooltips; current state pill on every row |
| Incident history | Four newest-first entries (3 resolved + 1 completed maintenance) with timestamped update timelines | Segmented filter (All / Incidents / Maintenance) with a 140ms fade; accordion cards, first open by default, multiple can be open; chevron rotates 180ms |
| Subscribe | Dark panel: "Know when something changes.", work-email form, two notice checkboxes, honest demo note | Inline validation (email + at least one notice type); success swaps the button to "Preferences saved locally" with a drawn check; reset restores the initial form |
| Footer | Left: chip logo + wordmark (linking home), tagline, fictional-data disclaimer. Right column: section links, support address with mail icon, inspiration credit | Static; right-aligned stack on desktop, links transition to operational green on hover |

## Stack

- React 19 + TypeScript (strict), Vite 8, `base: './'` for sub-path hosting; `npm run build` runs `tsc -b && vite build`.
- Tailwind CSS 4 (CSS-first): the palette, fonts, shadow, and keyframes are `@theme` tokens in `src/index.css`.
- `lucide-react` for eight interface icons (CircleCheck, ChevronDown, Bell, Mail, Activity, ArrowDownRight, RotateCcw, CircleAlert), `currentColor` at 16–20px. The brand glyph, chart, strips, and favicon are drawn in code.
- Fonts self-hosted through Fontsource: Manrope Variable, Inter Variable, IBM Plex Mono 400/500.
- React state is used only for chart tooltips, incident expansion, filtering, and the form — no router, no global store.

## Run it

Requires Node.js 20.19+ (Vite 8 needs `^20.19.0 || >=22.12.0`) and npm.

```bash
cd templates/service-status-page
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

- Every string, component record, incident narrative, and 90-day series lives in `src/content.ts`. Nothing brand-specific is scattered through components.
- The sample window is fixed (Sep 14 – Dec 12): 90 committed daily values per series, ending on the sample date. No `Math.random`, no clock reads, no remote data.
- The four interrupted days (indexes 16, 30, 43, 50) map one-to-one onto the four incident entries, and the aggregate series is derived from the component series so the story stays consistent.
- The subscribe form is honest by design: the address is never stored or transmitted (not even in `localStorage`), and the confirmation says so.
- The support address uses the reserved `.example` domain (`status@fernline.example`).

## Build history

The first draft of this template was generated with a coding agent from a prompt copied from a
commercial template gallery (VibeFather). That prompt is not in this repository: its licence does
not allow redistribution, and the repository's [licensing policy](../../docs/licensing.md) forbids
committing it. The implementation under `src/` was written for this template; the brand, all copy,
component records, incident narratives, and the 90-day series were authored fresh for this
repository instead of reusing the gallery's demo content, and no source, copy, screenshot or
artwork from the gallery is bundled. `prompt.md` was written afterwards from the finished
implementation so the template can be reproduced without the third-party prompt. For these reasons
`meta.json` declares the template as `inspired-by` the gallery page rather than `original`.

## Assets and credit

- Fonts: Manrope Variable, Inter Variable, and IBM Plex Mono via Fontsource (SIL Open Font License 1.1). See `ASSETS.md`.
- Icons: Lucide (`lucide-react`, ISC).
- Status glyph, favicon, aggregate chart, and uptime strips: drawn in code (SVG/CSS, MIT, this repository).
- Inspiration credit: the [VibeFather template page](https://vibefather.ai/t/service-status-page) is linked in the footer; nothing from it is bundled.
- `preview.webp` is a 1440×900 screenshot of the built page.

## Known limits

- Single page, no router; the footer section links are full-page anchors (`./index.html#…`), matching the single-entry layout.
- All health data is a fixed snapshot; it never refreshes, and incident dates omit the year on purpose (the window is stated in the panel and screen-reader table).
- The per-bar tooltips are pointer-only by design — keyboard and screen-reader users get the same daily details through the off-screen table and per-row summaries instead of 90 tab stops.
- Below ~800px the hero stacks and the H1 steps down to 40px; the strips keep all 90 bars with 1px gaps, so bar hover gets tight on small phones (the data remains readable via the table and summaries).
