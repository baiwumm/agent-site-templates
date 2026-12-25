# Build brief — Kilnfolk Ticket FAQ Accordion

Build a standalone React + TypeScript FAQ accordion presented as **tear-off kiln tickets** for a
fictional pottery studio called **Kilnfolk**. It must ship both as a polished live demo on a dark
kiln-green workbench stage and as a self-contained component whose code can be copied verbatim from
an integrated Code drawer.

## 1. What to build

A centered component (`max-w-168`, full width on smaller screens) consisting of two parts with no
outer wrapper box around both:

1. **Kiln control header card** (`rounded-3xl`, `bg-[#232C25]`, 1px border `#3B4A40`, subtle dark
   elevation shadow, `px-4 pt-5 pb-4` mobile / `sm:px-6 sm:pt-6 sm:pb-5` desktop):
   - Top row: left mono uppercase pill (`KILNFOLK FIRING GUIDE`) on `bg-[#2B372F]` with a small
     terracotta Lucide `Flame` icon and 1px `#425347` border; right mono uppercase studio badge
     `CONE 04 · STUDIO NOTES` in muted sage `#A9B8AB`.
   - Middle row (`flex-col` mobile, `sm:flex-row sm:items-end sm:justify-between`): Space Grotesk
     `<h1>` `Kiln tickets, pulled in order.` (`#F5F0E4`, ~1.65rem mobile / 2.1rem desktop,
     tight tracking) with a 1–2 sentence subtitle below (`#C3CDC2`, max ~42ch). Right-aligned on sm
     (below on mobile): a live count pill (`aria-live="polite"`) reading `{visible} tickets · {open} open`
     (or `No tickets here` when none visible).
   - Filter row (`mt-4 flex flex-wrap gap-1.5 border-t border-[#36443A] pt-3.5`): category filter pill
     buttons (`All tickets`, `Booking`, `Firing`, `Glazing`, `Pickup` — include any extra category
     present in `items`), each with `aria-pressed` and a mono count of items in that category. Active
     pill uses terracotta fill `#E07648`, matching border and dark text `#1B221D` (never light text on
     this orange); inactive pills use `bg-[#2C3830]`, border `#3B4A40`, text `#E8E2D3` and count
     `#B8C2B6`. Right-aligned (`ml-auto`) bulk toggle button (`Pull all open` / `Stack closed`, with
     `ChevronsUpDown` / `ChevronsDownUp` icon, border `#E07648` at 60% opacity, text `#F3C4A8`, hover
     fill `#E07648` at 15%).

2. **Ticket list** (`<ul>`, `mt-3`, vertical stack with `gap-2.5`, list-style none, zero padding):
   - Each `<li>` is an individual paper ticket (`rounded-2xl overflow-hidden`): closed background
     `#F6F0E3` with border `#D9CFB8` (hover border `#C4572F` at 45%); open background `#FBF5E7` with
     `#C4572F` at 70% border and a warm dark drop shadow.
   - Each row trigger is a single full-width `<button>` (`h3` wrapper, `min-h-11`, `items-stretch`,
     `aria-expanded`, `aria-controls`, visible inset terracotta focus ring) with three zones:
     - **Stub column** (`w-14` mobile / `sm:w-16`, `border-r border-dashed`, `py-2.5` vertical padding):
       `ticketCode` (`K-01`…`K-06`) in mono 11.5px semibold and a decorative 6-bar mini barcode built
       from tiny divs (`aria-hidden`, ~45% opacity). Closed stub background `#EFE7D6`, dashed line
       `#D2C7B0`, text `#5D5544`; open stub background `#F5E7D1`, dashed line `#D8BFA2`, text `#B44724`.
     - **Middle block** (`flex-1 min-w-0`, `px-3.5 py-3` mobile and `sm:py-3` desktop): question text
       (`#1F261F`, medium, 14–15px), and a meta line below with a small uppercase category badge
       (`#E7DEC9` / text `#5A5242` closed; `#F3DCC6` / text `#8E3519` open) plus `specLabel` in mono
       10.5px `#5D5749`.
     - **Right badge** (`pr-3.5` / `sm:pr-5`): a 36px (`size-9`) circular outline badge holding a
       `ChevronDown` icon. Closed: border `#C6BAA2`, text `#5D5749` (turns terracotta on hover). Open:
       fill and border `#C4572F`, icon `#FFF8EE`, icon rotated 180° over 200ms (skip transition under
       reduced motion).

## 2. Expanded panel and physics

- Wrap each answer panel in a **`SpringHeight` controller**:
  - Measure inner content with `ResizeObserver`; animate outer height in `requestAnimationFrame`
    using a damped harmonic spring (`a = -k·(h − target) − c·v`), clamping frame delta to ≤32ms and
    integrating with substeps ≤8ms; stop when `|h − target| < 0.35` and `|v| < 3`.
  - Presets by `preset` prop: `silk` → 240/26, `snappy` → 380/32, `editorial` → 150/22.
  - Resting open height must be `height: auto` (never a fixed pixel cap) so wrapping and late font
    loading never clip text. Closed panels get `inert` and `aria-hidden`; panel element has
    `role="region"` and `aria-labelledby={triggerId}`.
  - Support `delayMs` so **bulk open** staggers newly opened tickets by `index × 40ms`; individual
    toggles and collapse start immediately. Under `prefers-reduced-motion: reduce` snap immediately
    with no transition.
- Inside the open panel (`px-3.5 pb-3.5` mobile, `sm:pr-5 sm:pb-4 sm:pl-19` desktop so it aligns with
  the question text): a flex row (`flex-col` mobile, `sm:flex-row sm:items-stretch sm:gap-4`):
  - Left **kiln spec card** (`rounded-xl`, border `#D8CBB2`, `bg-[#EFE6D2]`, `px-3 py-2.5`, `sm:w-44`):
    `specLabel` in mono 10px uppercase (`#5D4F38`) over `specValue` in Space Grotesk 12.5px semibold
    (`#253024`).
  - Right answer paragraph (`flex-1 min-w-0`, 13.5–14px, line-height ~1.72, `#3B4238`).

## 3. Data model and interaction rules

TypeScript types (export in `types/faq.ts` and include verbatim in standalone export):

- `FaqItem`: `id`, `ticketCode`, `category` (string slug), `categoryLabel`, `question`, `answer`,
  `specLabel`, `specValue`.
- `FaqCopy`: `eyebrow`, `studioBadge`, `heading`, `subheading`, `allCategoriesLabel`,
  `categories: { id: string; label: string }[]`, `expandAll`, `collapseAll`, `singleModeHint`,
  `countTemplate` (`'{visible} tickets · {open} open'`), `noMatches`, `emptyTitle`, `emptyBody`,
  `emptyAction`.
- Props on `TicketFaqAccordion`: `items`, `copy`, optional `expansionMode` (`'multi'` default or
  `'single'`), `preset` (`'silk'` default), `soundEnabled` (default `true`), `resetToken` (default 0),
  `className`.

Behaviour:
- Initial state: `activeCategory = 'all'`, only `items[0]` open. Changing `resetToken` (not on first
  render) restores `'all'` + first item open + clears cascade delays.
- Category pills filter `visibleItems` by category slug; open IDs persist by item id across category
  switches. Selecting a pill resets cascade delays.
- Toggling a closed row opens it (replacing open set with `[id]` in single-open mode, appending in
  multi-open). Switching into single-open mode keeps only the first currently open item in document
  order.
- Bulk button operates only on `visibleItems`: opens all closed visible items with cascade delays
  when not all are open; closes visible items immediately when all visible are open.
- **Single-open bulk rule:** when `expansionMode === 'single'`, bulk button must have native
  `disabled`, keep its bulk-expand label (`Pull all open`), set `title` and `aria-describedby` to the
  `singleModeHint` string (`Bulk expand is unavailable in single-open mode.`), and never fire sound
  or state changes on click.
- Empty state (if `filtered` is empty, e.g. consumer-supplied items do not match): paper card with
  `emptyTitle`, `emptyBody` and `emptyAction` button (`Show all tickets`) that resets category to
  `'all'`. Escape closes any stage popover and returns focus to its trigger.
- Keyboard on triggers: `ArrowDown`/`ArrowUp` move focus to next/previous visible ticket trigger,
  `Home`/`End` to first/last visible trigger; native Enter/Space toggles.

## 4. Demo copy (use this exact content in `src/content.ts`)

Categories: `booking` (Booking), `firing` (Firing), `glazing` (Glazing), `pickup` (Pickup). Items:

1. `id: "kiln-1"`, `ticketCode: "K-01"`, category `booking`, `specLabel: "Class format"`,
   `specValue: "Max 6 wheels · 3 hours"` — question: `Do I need pottery experience before booking a
   weekend wheel class?` Answer: `No experience needed. We cap each weekend class at six wheels so instructors can help
   with centering hands-on. You leave with two greenware pieces, which we bisque-fire and glaze in
   your chosen house glaze.`
2. `id: "kiln-2"`, `ticketCode: "K-02"`, category `firing`, `specLabel: "Kiln schedule"`,
   `specValue: "980°C bisque · 1040°C glaze"` — question: `How long does bisque and glaze firing take
   from drop-off?` Answer explains 5–7 studio days total, two-day 980°C bisque including cooling and
   cone 04 (~1040°C) glaze firing on next available cycle, extra drying day for thick work.
3. `id: "kiln-3"`, `ticketCode: "K-03"`, category `glazing`, `specLabel: "Glaze testing"`,
   `specValue: "100 g sample + test tile"` — question: `Can I use my own food-safe glaze recipe on
   studio pieces?` Answer explains bringing ≥100 g labelled dry glaze sample, firing a test tile with
   studio reference on next firing night, lead-free check and crazing check before logging recipe.
4. `id: "kiln-4"`, `ticketCode: "K-04"`, category `firing`, `specLabel: "Shelf care"`,
   `specValue: "Loading map per firing"` — question: `What happens if one of my pieces cracks or
   sticks to the shelf?` Answer explains before/after photos and loading maps, reviewing cause and
   adjusting wall thickness or dry-footing, free re-fire for untouched glaze mistake and half-rate
   studio labor for remakes on class projects.
5. `id: "kiln-5"`, `ticketCode: "K-05"`, category `pickup`, `specLabel: "Shelf storage"`,
   `specValue: "30 days free + extension"` — question: `How long do you store finished work before I
   collect it?` Answer explains 30 calendar days on labelled shelves after pickup email, batch labels,
   free extra 30-day extension by replying to email.
6. `id: "kiln-6"`, `ticketCode: "K-06"`, category `pickup`, `specLabel: "Packing method"`,
   `specValue: "Double-boxed + insured"` — question: `Can finished ceramics be shipped to another city
   safely?` Answer explains double-boxed suspended inner carton with biodegradable chips, tracked
   insured parcel, weight/postcode quote confirmed before dispatch, custom foam cradles for fragile
   necks/spikes.

Write items 2–6 answers concisely in 32–42 words of practical studio voice (matching the lengths
above — four lines at desktop width so the full list fits above the fold) and do not mention any
real company or any commercial template site.

## 5. Stage, typography and corner chrome

- **Stage (`App.tsx`)**: full-width `min-h-dvh` centered flex stage, background `#20261F` with an
  inline `radial-gradient(rgba(243,238,226,0.065) 1px, transparent 1px)` dot grid of size `22px 22px`.
  Padding `px-3 py-14` on mobile and `sm:px-8 sm:py-20` on desktop so the floating corner capsule never
  covers the last ticket at 390px. `<title>` and meta description come from `content.meta` via a small
  Vite `transformIndexHtml` plugin, with `base: './'` and `sourcemap: false`.
- **Typography & fonts** (self-hosted via Fontsource, no CDN links):
  - Headings / display (`--font-serif` mapped to Space Grotesk): `@fontsource/space-grotesk` 500, 600,
    700. Use a clean geometric grotesque for display headings.
  - Body / UI: `@fontsource/inter` 400, 500, 600.
  - Codes, pills, counts: `@fontsource/jetbrains-mono` 400, 500.
- **Favicon (`public/favicon.svg`)**: hand-written SVG — `#232C25` rounded square, cream `#F6F0E3`
  ticket with a terracotta dashed tear line and small terracotta shape.
- **Corner chrome (stage only, NOT part of exported TSX)**: fixed `bottom-4 right-4 z-30` collapsed
  ivory capsule on outer wrapper with `data-stage-chrome`, holding mute toggle (`aria-pressed`,
  `Volume2`/`VolumeX`), `Controls` and `Code` triggers.
  - Controls popover (`w-74`, max-width `calc(100vw-24px)`, `bottom-15.5 right-4`): Expansion Mode
    (`Multi-open`/`Single-open`), Spring weight presets (`Glide 240/26`, `Crisp 380/32`,
    `Weighted 150/22` with one-line notes) and `Reset tickets`. Close on Escape or outside pointerdown
    and return focus to trigger.
  - Code drawer: right slide-over panel displaying standalone TSX assembled by concatenating `?raw`
    imports of `types/faq.ts`, `lib/paperAudio.ts`, `hooks/useReducedMotion.ts`,
    `components/SpringHeight.tsx` and `components/TicketFaqAccordion.tsx`, stripping their top-level
    `import ... from '...';` lines, and prepending a single header import from `'react'` (all hooks and
    types used by those files) and `import { ChevronDown, ChevronsDownUp, ChevronsUpDown, Flame } from
    'lucide-react';`. Include copy-to-clipboard button with copied state and Escape/backdrop close.

## 6. Ticket-stamp audio

Use a gesture-gated Web Audio engine (no audio files, never instantiate `AudioContext` at module
load): lazily create/resume inside pointer/key gesture handlers on the accordion or unmute click.
Synthesize four sounds from short bandpass-filtered pink-noise grains plus a quiet low sine tap:
crisp stamp for expand (~2.4 kHz grain + ~520 Hz tap), softer darker grain for collapse, double-grain
sequence (~42ms apart) for bulk expand, and a warmer low double-grain for bulk collapse. Mute disables
scheduling; reduced motion still allows sound.

## 7. Tailwind & code quality constraints

- Tailwind CSS 4 via `@tailwindcss/vite` with `@import "tailwindcss";` in `src/index.css`.
- Use canonical Tailwind spacing utilities (`w-14`, `px-4`, `p-4.5`, `max-w-168`, `size-9`, `gap-2.5`,
  `pl-19`) — never arbitrary pixel spacing like `w-[660px]` or `p-[18px]` when a spacing multiplier
  exists. Arbitrary hex colors (`bg-[#20261F]`), font sizes (`text-[14px]`) and durations are fine.
- Keep the component decoupled from stage chrome (`TicketFaqAccordion` imports no chrome files, no
  `content.ts` import inside component files — copy passed via props).
- No external network requests at runtime (no remote images, fonts, analytics or fetch calls).

## 8. Acceptance checks

- `npm run build` (`tsc --noEmit && vite build`) succeeds with zero TypeScript errors.
- Renders cleanly at 1440×900, 768 and 390 CSS px with zero horizontal overflow (`scrollWidth` ≤
  viewport width + 1px) and zero console/page errors. On 390px all category pills and bulk button
  wrap cleanly and no ticket text is clipped.
- Keyboard-only pass: Tab reaches filter pills, bulk button and all ticket triggers with visible
  focus rings; ArrowUp/ArrowDown/Home/End move focus among visible triggers; Space/Enter toggles;
  Escape closes Controls/Code panels and restores focus to their trigger buttons.
- Category pill filtering updates visible tickets, `aria-pressed` states and the live count text.
- Single-open mode folds other open tickets when one opens and disables bulk button with native
  `disabled` + hint; switching back to multi-open re-enables it; Controls Reset restores default view.
- `prefers-reduced-motion: reduce` snaps panels open/closed immediately with no transform animation.
- Copied TSX from the Code drawer contains no `import ... from '../` relative module imports, includes
  the exact React + Lucide header imports, and compiles standalone under `tsc --strict` with
  React/Lucide installed.
