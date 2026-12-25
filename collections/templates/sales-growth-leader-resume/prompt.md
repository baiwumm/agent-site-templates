# Build brief — sales-growth-leader-resume

> **Where this brief comes from.** The first draft of this template was generated with a coding
> agent from a prompt copied from a commercial template gallery. That prompt is **not** part of
> this repository: its licence does not allow redistribution, and the repository's
> [licensing policy](../../../docs/licensing.md) forbids committing it. The text below was written
> afterwards, in this repository's own words, from the finished implementation, so another agent
> can rebuild the template without the third-party prompt. The build history is recorded in
> `README.md`.

## What to build

A one-page resume for a fictional revenue leader (a VP-level sales or growth executive) that has
to do two jobs at once. Read in a browser, it should behave like a small portfolio: a recruiter
can filter the career history by go-to-market discipline, read the quota record off a chart, and
open the story behind each flagship deal. Printed to PDF, it has to behave like a plain document
that applicant-tracking software can parse top to bottom: one column, no hidden content, no
controls. Both views come from the same React tree and the same content file; nothing is
duplicated by hand.

The voice is commercial and evidence-led: every claim carries a figure (ARR moved, ACV, cycle
length, forecast accuracy, retention), and there are no empty slogans. Nothing on the page may
show a calendar year — tenures are relative ("Present · 4 yrs") and quarters are "Q1…Q8".

Everything a visitor can read lives in `src/content.ts`, keyed by section, behind a `Content`
interface. Re-pointing the resume at another person must be a change to that file alone.

## Stack and setup

- Vite 8 + React 19 + TypeScript 7 (strict, `noUnusedLocals` / `noUnusedParameters`);
  `npm run build` = `tsc --noEmit && vite build` → `dist/`, with `base: './'`,
  `build.sourcemap: false`, `assetsInlineLimit: 0`, outDir `dist`.
- Tailwind CSS 4 through `@tailwindcss/vite`; `@import 'tailwindcss'` in `src/index.css`. Colours
  and font families are `@theme` tokens; shared control styles are small classes in
  `@layer components`.
- Fonts via Fontsource with **Latin-only weight files**, imported from `src/fonts.ts`:
  `@fontsource/fraunces/latin-500.css` and `latin-600.css`, `@fontsource/inter/latin-400|500|600.css`,
  `@fontsource/jetbrains-mono/latin-400|500|600.css`. No CDN, no external requests.
- `lucide-react` 1.x for Printer, Copy, Check, TrendingUp, Briefcase, ChevronDown, Mail, MapPin,
  Award, GraduationCap and FileText, `aria-hidden`, 14–20px.
- A small Vite plugin (`vite.config.ts`) reads `content.meta` and fills the `<title>` and
  description meta of `index.html` at build time.
- No router, no store, no animation library. State: view mode, active track, open playbooks,
  hovered and focused chart column.
- `public/favicon.svg` is a navy rounded tile with a stroked "R" drawn as paths.

## One variant for the ATS document

Define two custom variants in `src/index.css`:

```css
@custom-variant paper {
  &:where([data-mode='ats'], [data-mode='ats'] *) { @slot; }
  @media print { @slot; }
}
@custom-variant ats {
  @media screen {
    &:where([data-mode='ats'], [data-mode='ats'] *) { @slot; }
  }
}
```

The app root carries `data-mode={mode}`. `paper:` therefore covers the on-screen ATS mode **and**
the printed page with a single set of utilities, so the ATS layout is written once. `ats:` is
only for screen presentation of that mode (the hint in the toolbar, the preview sheet's
`max-w-3xl` width and hairline border) and is scoped to `screen` media so it can never override
the printed page — printing from either mode yields the same four pages. The toolbar is the one
element that must stay clickable in both screen modes, so it uses `print:hidden` rather than
`paper:hidden`.

## Design

### Tokens

| Token | Value | Use |
| --- | --- | --- |
| stone | `#F6F5F1` | page surround |
| sheet | `#FFFFFF` | the document, toolbar background |
| ink | `#121417` | headings, figures, print ink, active switch segment |
| body | `#4B5563` | bullets, deal stories, secondary text |
| muted | `#7B828C` | captions, axis labels, icons beside contact details |
| rule | `#E5E2DA` | 1px rules, card and pill borders |
| revenue | `#0F6B4E` | attainment bars, active filter pill and tag, focus ring, outcome icon |
| revenue-soft | `#E9F2EE` | selection background |
| navy | `#1E3A5F` | ARR trajectory (latest bar), target line, monogram tile, focused bar |
| navy-soft | `#EBEFF5` | spare tint |

Type: Fraunces 600 for the name and section headings (tracking −0.02em, 40px on desktop, 36px on
phones), Fraunces 500/600 at 20px for role titles and 18px for the headline; Inter 400–600 for
everything else (body 14px / 1.6); JetBrains Mono 400–600 for the KPI figures (24px), the ARR
headline (20px), tenure stamps, company names, small uppercase labels (11–12px, tracking 0.12–0.18em)
and chart labels.

Radius 4px on buttons and pills, 6px on cards; one hairline rule colour; a soft two-layer shadow
under the sheet. Spacing follows the 4px scale; the sheet is `max-w-4xl` with 48px side padding
from `lg`.

### Layout

- `html` is stone; the sheet is centred with 32px above and below.
- Toolbar: `flex-wrap` container, sticky from `lg`, **56px tall and single-row only from 1440px**
  (`min-[1440px]:h-14 min-[1440px]:flex-nowrap`); below that it wraps — the filter pills take a
  full row and scroll horizontally inside it (`-mx-4 px-4 overflow-x-auto`, wrapper `min-w-0`).
- Masthead: text block left, 64px monogram right, hairline rule under it.
- Summary: two equal columns from `lg`; the right paragraph is padded down to align with the
  first paragraph under the label.
- Scoreboard: `gap-px` grid on a rule-coloured background so the dividers are hairlines;
  `sm:grid-cols-2`, from `lg` `grid-cols-[1.55fr_1fr_1fr_1fr]`.
- Quota chart: a card whose `<svg>` viewBox width equals the measured width of its frame
  (`useElementWidth` + `ResizeObserver`), so labels render at true pixel size at every breakpoint;
  below 560px it switches to a compact geometry (no right-hand target label, 10px type, narrower
  bars). Attainment maps onto a 170% scale so the value label above the tallest bar stays inside.
- Experience: section heading (mono index, icon, Fraunces title) over a 1px ink rule, then roles
  in a `divide-y` list; each role is `lg:grid-cols-[18rem_1fr]` with a 48px column gap — meta on
  the left, lead line and bullets on the right. Bullets use a 4px round marker and `**bold**`
  figures rendered by a tiny `Rich` splitter.
- Credentials: from `lg` a two-column grid with explicit placement — competencies (top left),
  advisory roles (right, spanning both rows, hairline left border), education (bottom left). DOM
  order is competencies, advisory, education.
- Footer: contact line and the inspiration credit link.

### Motion

- 200ms colour transitions on pills, buttons and switch segments; `active:scale-98` on buttons.
- Playbook drawer: `grid-template-rows` animates `0fr → 1fr` over 250ms; the chevron rotates
  180°; the closed drawer is `inert`.
- Role list is keyed on the active filter so remaining roles replay a 260ms fade/settle
  (`.role-enter`).
- Chart: 200ms opacity dim on non-active bars.
- `prefers-reduced-motion: reduce` zeroes every animation and transition duration globally.
- The ATS view has no motion of its own.

## Sections and behaviour

1. **Toolbar** — a radio-group segmented control for the two modes (labels come from content);
   three action buttons; five filter pills with `aria-pressed`; a one-line hint, shown only in
   the on-screen ATS mode, saying the layout is single-column and what is hidden. Filter pills
   disappear in ATS mode and the filter is ignored (every role is shown).
2. **Masthead** — eyebrow, `h1` name, headline, location with MapPin, `mailto:` link with Mail
   (underlined), SVG monogram (navy tile, hairline ring at 35% white, initials in Fraunces).
3. **Executive Summary** — `h2` label and two paragraphs.
4. **Commercial scoreboard** — first cell: ARR headline (`$9M → $47M ARR`, arrow `aria-hidden`),
   caption, a 16-bar ARR trajectory tinted from `#C9D1DB` to navy (last bar navy), start/end
   labels `Q1 · $9M` / `Q16 · $47M`, growth caption. Then three KPI cells: quota average
   (computed: mean of the plotted quarters, rounded — 142%), net dollar retention, org size,
   each with a label and a note.
5. **8-Quarter Quota Attainment** — header with TrendingUp, title, "vs. 100% target", and
   `Avg 142% · 8 of 8 above target`. SVG: gridlines at 0/50/100/150%, dashed navy target line
   with a right-hand label, eight emerald bars with value labels above and quarter labels below.
   Each column is a full-height transparent, focusable rect (`role="img"`, descriptive label);
   the visible bar and labels are `aria-hidden` with `pointer-events: none` so the column
   receives every pointer event. Hover wins over focus; leaving the pointer falls back to the
   focused bar. A polite live region shows `Q5 · 146% of quota · +46 pts`, or an idle hint.
   A `<table>` with the same eight quarters is `sr-only` in Portfolio Mode and becomes visible
   in the ATS document.
6. **01 Leadership Experience** — "Showing all 3 roles" / "Showing 2 of 3 roles" (`aria-live`,
   hidden in the ATS document). Each role: mono company, Fraunces title, product summary,
   tenure pill + region, GTM tags as pills (matching tag emerald when a filter is active).
   `Inspect Flagship Deal Playbook` (`aria-expanded` / `aria-controls`) opens a card with the
   deal name and a two-column definition list — Deal size, Champion strategy, Expansion motion —
   plus an Outcome line with TrendingUp.
7. **02 GTM Methodologies, Advisory & Education** — four numbered competency cards (2×2 from
   `sm`), three advisory roles (role · org, tenure, detail), education line.
8. **Footer** — `Name · Location · Email` and `Template by VibeFather` linking to
   `https://vibefather.ai/t/sales-growth-leader-resume` (new tab, `rel="noopener noreferrer"`).

### Actions

- **Copy Email** copies the bare address; **Copy Markdown CV** copies a Markdown rendering built
  by `src/lib/markdown.ts` (h1 name, headline, contact, `##` sections, KPI and quota tables,
  `###` roles with bullets and playbook lines, no calendar years). Both use
  `src/lib/clipboard.ts` (async Clipboard API on secure contexts, `execCommand` fallback) and a
  `useCopy` hook that resets after 1.8s; a visually hidden `role="status"` announces the result
  or a "blocked" message.
- **Print / Export PDF** awaits `document.fonts.ready`, then calls `window.print()`.

### ATS document (on-screen ATS mode and print)

`paper:` utilities: toolbar and filters hidden; monogram, ARR trajectory, chart card, tag pills
and playbook toggles hidden; summary, scoreboard, roles and credentials become block; scoreboard
cells become single flex rows with hairline dividers; tags become one `GTM tracks: A · B · C`
line; playbooks become always-expanded text with one `Label: text` line per fact; the quota table
is shown (`max-w-sm`); the sheet loses its shadow and gutters in print and, on screen in ATS
mode, narrows to `max-w-3xl` with a hairline border. Page-break control: role header
`break-inside: avoid` + `break-after: avoid`; bullets and playbooks `break-inside: avoid`;
section headings `break-after: avoid`; footer `break-before: avoid`; the right-hand column
wrappers are `display: contents` on paper so a role may break between bullets but not inside
one. `@page { size: Letter; margin: 0.6in 0.7in }`; the sheet sets `print-color-adjust: exact`.
The result is four Letter pages for the sample content.

## Content rules

- Fictional person, employers, advisory companies and school only; no real company or school
  names. Email on the reserved `example.com` domain.
- Every number must be internally consistent (quota average equals the mean of the series; ARR
  headline matches the trajectory's first and last values; tenures sum sensibly).
- Three roles, three or four bullets each, one playbook per role, four competencies, three
  advisory roles, one education entry.
- `src/content.ts` exports `content`, the `Content` / `Role` / `TrackId` / `Mode` types, and the
  helpers `trackLabel()` and `quotaAverage()`.

## Acceptance checks

- `npm run build` passes `tsc --noEmit` with `noUnusedLocals` / `noUnusedParameters` on.
- `npm run validate` passes: no bracket spacing that has a canonical class (`h-8`, `px-3`,
  `scale-98`), preview 1440×900.
- `npm run screenshot -- --slug sales-growth-leader-resume --check` is clean at 1440 / 768 / 390:
  no horizontal overflow (the filter row and nothing else may scroll sideways), no console
  errors, no failed resources.
- At 1440×900 the toolbar is one 56px row; masthead, summary, scoreboard and the top half of the
  chart are above the fold. At 390 the toolbar wraps to three rows and is not sticky; chart
  labels are legible (≥10px).
- Filtering by RevOps leaves two roles and reads "Showing 2 of 3 roles"; the RevOps tag on both
  turns emerald; the drawer state of an open playbook survives a filter change.
- Keyboard: the mode switch responds to arrow keys; filter pills, action buttons and chart
  columns are reachable with Tab and show a visible focus state; the closed drawer is `inert`.
- Copy Email puts the address on the clipboard; Copy Markdown CV produces a Markdown document
  with no calendar year; a status message is announced.
- Printing from either mode yields the same single-column document: no toolbar, charts or
  toggles; playbooks expanded; quota figures in a table; no orphaned footer page.
- With `prefers-reduced-motion: reduce`, nothing animates.
