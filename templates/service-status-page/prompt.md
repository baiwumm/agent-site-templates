# Build brief — service status page

> **Where this brief comes from.** The first draft of this template was generated with a coding
> agent from a prompt copied from a commercial template gallery. That prompt is **not** part of
> this repository: its licence does not allow redistribution, and the repository's
> [licensing policy](../../docs/licensing.md) forbids committing it. The text below was written
> afterwards, in this repository's own words, from the finished implementation, so another agent
> can rebuild the template without the third-party prompt. The build history is recorded in
> `README.md`.

## What to build

A single-page service status website for **Fernline**, an invented customer support platform for
support and success teams. The page answers one question — "is Fernline healthy right now, and
what happened recently?" — with entirely fictional, committed sample data: one healthy overall
state, six components with fixed 90-day uptime histories, four resolved or completed incident
entries with timestamped updates, and a subscription form that honestly confirms it is a demo and
never transmits anything.

A visitor should grasp overall health within five seconds, compare component reliability over 90
days, read exactly how past incidents progressed, and pick demo notification preferences without
ever believing a real subscription happened. Keep the tone calm, precise, and accountable: plain
operational language, real timestamps, no sales pitch, no manufactured urgency.

Everything brand-specific lives in `src/content.ts`: the brand block, every headline and label,
the six component records, the four incident narratives, and every 90-day status series. When the
brand changes, rewrite that file; the layout, record counts, and interaction model must survive
the swap untouched.

## Stack and setup

- Vite 8 + React 19 + TypeScript (strict); `npm run build` = `tsc --noEmit && vite build` → `dist/`.
  Configure Vite with `base: './'`, `build.sourcemap: false`, outDir `dist` so the demo works from
  a repository sub-path.
- Tailwind CSS 4 through `@tailwindcss/vite` with `@import 'tailwindcss'` in `src/index.css`;
  define the palette, fonts, the one shadow, and all keyframes as `@theme` tokens so utilities
  like `bg-panel`, `font-mono`, `animate-rise` exist.
- Fonts via Fontsource, imported from `src/fonts.ts` in the entry: `@fontsource-variable/manrope`,
  `@fontsource-variable/inter`, `@fontsource/ibm-plex-mono` weights 400 and 500. No CDN, no
  external font requests.
- `lucide-react` for eight icons: CircleCheck, ChevronDown, Bell, Mail, Activity, ArrowDownRight,
  RotateCcw, CircleAlert. `currentColor`, 16–20px (32px for the hero check), `aria-hidden` on all
  of them; visible text always carries the meaning.
- Small components only: header, hero + aggregate panel, shared 90-day strip (with tooltip),
  components section, incident accordion, subscribe form, footer. React state covers exactly:
  chart tooltip index, open-incident set, incident filter, and form validation/confirmation. No
  router, no global state, no motion library — CSS animations do everything.
- The 90 daily values are typed arrays derived from literal per-index overrides committed in
  `src/content.ts`, ordered oldest to newest and ending on the fixed sample date Dec 12 (window
  Sep 14 – Dec 12). No `Math.random`, no `Date.now`, no remote data; the aggregate series is
  derived from the component series so they can never disagree.

## Design

### Colors

| Token | Value | Used for |
| --- | --- | --- |
| canvas | `#F3F6F2` | page background, under a faint 32px grid at 3% ink opacity |
| surface | `#FFFFFF` | component card, incident cards, inputs, tooltips |
| ink | `#13241D` | headings, body emphasis, primary buttons |
| muted | `#63736B` | secondary copy, timestamps, labels, axis text |
| line | `#D8E1DA` | hairlines, row separators, inactive borders |
| operational | `#16865A` | healthy text, icons, light-surface uptime bars |
| operational-soft | `#E3F4E9` | status pill backgrounds |
| degraded | `#C48618` | degraded bars and amber indicators on light surfaces |
| degraded-bright | `#E7AE4C` | degraded bars on the dark panel |
| outage | `#D6574B` | outage bars and error indicators — always paired with text |
| panel | `#10291F` | hero chart and subscribe panel background |
| panel-text | `#F2FAF5` | primary text on dark panels |
| panel-muted | `#A8BDB1` | secondary text on dark panels |
| panel-bar | `#48D28D` | healthy bars on the dark chart, subscribe accent |
| panel-error | `#F0A398` | inline form errors on the dark panel |

### Typography

- Manrope Variable (display): H1 and section headings, weights 500–700.
- Inter Variable (body): copy, navigation, controls, incident timelines, weights 400–600.
- IBM Plex Mono 400/500: uptime values, timestamps, chart labels, metadata, the big aggregate
  percentage.
- H1 58px/1.04 at -0.04em tracking (40px under 800px); section headings 26–32px; body 15px/1.6+
  with measure under 64 characters.

### Layout, radius, motion

- 8px rhythm; container max-width 1180px with 32px desktop / 20px mobile gutters; header 72px;
  hero padding 72/80 desktop and 40/56 mobile; sections 88px desktop / 60px mobile; cards 28px
  desktop / 20px mobile padding; component rows 22px vertical.
- Radius 20px for the two dark panels, 14px for cards, 10px for inputs and buttons, 3px for bar
  tops, fully rounded pills. Borders 1px. One shadow token
  (`0 18px 50px rgba(19,36,29,0.10)`) reserved for the hero chart and visible tooltips.
- Entrance: hero copy and chart fade up 12px over 420ms with an 80ms stagger (delays 0/80/160/240
  on the copy, 160ms on the panel); the core status is never gated behind the animation.
- Bars: grow from 65% to full height over 320ms (`scaleY`, origin bottom), delay
  `min(index × 4ms, 360ms)`; degraded and outage bars use the same grow without bounce.
- Tooltips: 120ms fade + 4px rise; anchored to the hovered bar, edge bars flip their anchor
  (`0%` / `-100%` shift instead of `-50%`) so tooltips never cause horizontal overflow.
- Accordion: expand/collapse via `grid-template-rows 0fr ↔ 1fr` plus opacity over 180ms; chevron
  rotates 180° over 180ms.
- Buttons, nav anchors, filters, focus rings: 150–180ms color transitions. Anchor smooth-scroll
  only under `prefers-reduced-motion: no-preference`.
- `prefers-reduced-motion: reduce`: zero out animation/transition durations globally, disable
  smooth scroll; every state lands immediately visible.

## Sections

1. **Header** — a 28px chip logo (a dark rounded square carrying three bright status bars, the
   same artwork as the local SVG favicon) wrapped with the 16px wordmark "Fernline status" in a
   link back to `./index.html`, centered anchors Components / Incidents / Subscribe, and an "All
   systems operational" pill (soft green background, dot + text). Anchors are muted and grow a
   1px ink underline from the left over 200ms on hover and keyboard focus.
   Desktop grid `1fr auto 1fr`; below md the brand and pill share row one and the anchors drop to
   a second spaced row.
2. **Hero** — left column: mono uppercase eyebrow "Sample status · snapshot refreshed 2 min ago",
   a 32px CircleCheck, the H1 "All systems operational", a one-sentence summary naming the service
   and audience, a primary CTA "View component history" (ink background) and secondary CTA "Get
   incident updates" (hairline border, trailing ArrowDownRight), then mono metadata "6 / 6
   components available" and "0 active incidents". Right column: the dark health panel titled
   "90-day platform health" with the legend (Operational / Degraded / Outage), the headline
   `99.98%` + "aggregate uptime", a 152px field of exactly 90 full-height bars (86 green, 3 amber,
   1 red — indexes 16, 30, 43, 50), range labels "Sep 14" and "Dec 12", and a footer row "90 days
   monitored" / "4 days with notes". Bars are flex-equal with 2px gaps (1px under sm) and rounded
   tops. Hover shows a white tooltip with day date, state, and sample uptime; a `sr-only` 90-row
   table inside the panel carries the same details so keyboard/screen-reader users never need 90
   tab stops. Under 800px the hero stacks (copy above chart, 32px gap, H1 at 40px) and the panel
   keeps all 90 bars.
3. **Components** — heading "Components", intro line, right-aligned legend, and a mono
   "90 days ago → Today" label. One white 14px-radius card, hairline-divided rows, exactly six:
   Console ("Agent workspace and conversation console", 100.00%), Live chat widget ("Embeddable
   visitor chat for your website", 99.98%, degraded Nov 3), Inbox API ("Conversations, tickets,
   and assignment endpoints", 100.00%), Automation flows ("Routing rules, macros, and scheduled
   triggers", 99.96%, degraded Sep 30), Outbound email ("Customer notifications and reply
   delivery", 99.94%, outage Oct 14), Search and reporting ("Full-text search and saved reports",
   99.97%, degraded Oct 27). Every current-state pill reads "Operational" (color + text). Desktop
   row grid: 250px name+description, flexible 30px-high bar strip, 82px right-aligned mono
   uptime, 112px right-aligned pill. On mobile each row stacks: name + pill / description /
   full-width bars / uptime + "90-day uptime" label. Rows carry a `sr-only` summary sentence
   ("Live chat widget: 99.98 percent uptime over 90 days; one interrupted day; currently
   operational."). Strips brighten slightly on row hover; rows do not animate on scroll.
4. **Incident history** — heading "Incident history", intro line, then a segmented pill-row filter
   with counts: All 4 / Incidents 3 / Maintenance 1 (All selected, `aria-pressed`, list re-fades
   in 140ms on change). Four entries, newest first, each a white 14px-radius card with an
   accordion header (status dot + badge left, title + affected component center, mono date +
   duration + chevron right; on mobile three stacked lines with the chevron right-aligned) and an
   expandable timeline below a hairline: vertical rail, 10px dots (amber until resolved),
   mono timestamps, bold state, plain explanation. The entries: "Chat widget reconnect loops"
   (Resolved, Nov 3, 42 min, Live chat widget; 10:04 Investigating → 10:21 Identified → 10:46
   Resolved), "Slow search for EU workspaces" (Resolved, Oct 27, 38 min, Search and reporting;
   14:07 → 14:26 → 14:45), "Outbound notification delays" (Resolved, Oct 14, 1 hr 12 min,
   Outbound email; 08:52 → 09:31 → 10:04), "Scheduled ticket store maintenance" (Completed,
   Sep 30, 20 min, Automation flows; 21:55 Scheduled → 22:00 In progress → 22:20 Completed).
   The first entry starts open; several may be open at once; narratives stay support-platform
   specific and never outlive their component records.
5. **Subscribe** — dark 20px-radius panel, two-column grid (5fr copy / 7fr form, 56px gap):
   a Bell chip, mono eyebrow "Status notifications", heading "Know when something changes.", and
   an intro line on the left. On the right: "Work email" label, 48px-high white input with a Mail
   icon and "you@company.com" placeholder, two checkboxes ("Incident updates", "Maintenance
   notices", both pre-checked, `accent-panel-bar`), the mono note "Demo form only. Your address
   is not transmitted or stored.", and a panel-bar submit button "Subscribe to updates" with ink
   text. Validate on submit: nonempty plausible email (regex, no network) and at least one notice
   type; specific inline errors with icons under the failing control (`aria-invalid` +
   `aria-describedby`). On success, replace the button content with a stroke-drawn check (180ms)
   and "Preferences saved locally", show "Demo subscription confirmed for this session. No email
   was sent." as a polite status line, and reveal a "Reset preferences" text button that restores
   the initial form. Nothing touches `localStorage`. Under the grid, a hairline-topped support
   line: "Questions about service health? status@fernline.example" (mailto).
6. **Footer** — hairline top border, 32px vertical padding, two columns. Left: the 28px chip logo
   and 16px wordmark "Fernline status" as a link back to `./index.html`, the tagline
   "Operational communication for support and success teams.", and the mono disclaimer "All
   service names, metrics, and incidents on this page are fictional sample data.". Right column,
   right-aligned on desktop and stacked with 10px gaps:
   anchor links Components / Incidents / Subscribe (`./index.html#components` / `#incidents` /
   `#subscribe`), the support mailto "status@fernline.example" with a small Mail icon, and the
   "Template by VibeFather" inspiration-credit link; all three rows darken toward operational
   green on hover. Document title "Fernline Service Status"; favicon is the same three-bar glyph
   as a local SVG.

## Constraints

- No backend, serverless function, API route, database, auth, analytics, third-party status feed,
  external request, or real form submission; all data is the committed sample set and the
  subscribe interaction is session-local.
- Never imply live monitoring: no fake spinners, no clock-driven refresh, no stored addresses.
  The confirmation must say no email was sent.
- All names, metrics, and incidents stay fictional; the support address uses the reserved
  `.example` domain; the footer states the data is fictional sample data.
- No CDN assets, no photographs, no stock illustration — the code-built 90-bar health panel is
  the visual anchor; the only imagery is CSS/SVG drawn in the repo.
- No client-side routing, bare-directory links, empty hrefs, SEO metadata, Open Graph tags,
  JSON-LD, or sitemap files; one `index.html`, local anchors, a plain title, an SVG favicon.
- Never rely on color alone: pills pair dots with text, outage/error icons accompany red, the
  chart has a legend, per-row summaries and an off-screen table mirror the bars, and accordions
  and filters are keyboard-operable with `aria-expanded` / `aria-pressed` and visible focus rings.
- Must render at 1440×900, 768, and 390 with no horizontal overflow and zero console errors; the
  `dist/` output stays minified, source-map-free, and far under 20 MB, with relative asset paths.
