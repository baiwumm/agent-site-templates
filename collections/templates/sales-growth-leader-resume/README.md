# Sales & Growth Leader Resume — Dual-Mode Executive CV

An editorial one-page resume for a revenue leader that is really two documents in one file. On
screen it is an **Executive Portfolio**: GTM-track filters, a quota-attainment chart, an ARR
trajectory and expandable flagship-deal playbooks. Switch to **ATS-Safe Print Mode** — or just
press print — and the same content becomes a strict single-column document that an applicant
tracking system can parse: no toolbar, no filters, no drawers, every exhibit as plain text.

Copy Email, Copy Markdown CV and Print / Export PDF sit in the toolbar. Every figure on the page
is a placeholder that adds up (the quota average is computed from the plotted quarters).

## What it is for

- Founders, CEOs and executive recruiters who want quantified commercial leadership up front.
- Sales and growth leaders who need one page that reads well in a browser **and** survives an
  ATS upload as PDF.
- A reference for one source tree serving an interactive view and a print-safe view.

It is a single resume for one person: there are no routes, no accounts and no backend.

## Page structure

| Section | Contents | Interactions |
| --- | --- | --- |
| Toolbar (56px from 1440px up, two or three wrapped rows below) | Mode switch (`Executive Portfolio Mode` / `ATS-Safe Print Mode`), `Copy Email`, `Copy Markdown CV`, `Print / Export PDF`, GTM track pills (`All`, `Enterprise Outbound`, `PLG Expansion`, `Channel & Alliances`, `RevOps`) | The switch is a real radio group (arrow keys, one tab stop). Copy writes to the clipboard with a legacy fallback, flips to "Copied" for 1.8 s and announces the result. Print waits for the fonts, then opens the browser dialog. Filter pills scroll inside their row on phones. The toolbar is sticky from `lg` up and never prints |
| Masthead | Eyebrow, name, headline, location, clickable email, geometric monogram | The monogram is drawn in SVG and takes its initials from the name |
| Executive Summary | Two short paragraphs in two columns | — |
| Commercial scoreboard | ARR headline with a 16-quarter trajectory, 8-quarter quota average, net dollar retention, GTM org size | One hairline grid; the first cell is wider |
| 8-Quarter Quota Attainment | Inline SVG bar chart against a dashed 100% target line, with a live readout | Hover or focus a column: the bar turns navy, the others dim, and the readout shows the quarter, attainment and points above target. The same data is a table for screen readers and for the ATS document |
| 01 Leadership Experience | Three roles: company, title, product summary, relative tenure stamp, region, GTM tags, a lead line and three to four quantified bullets | The filter shows matching roles and highlights the matching tag; the count reads "Showing 2 of 3 roles". `Inspect Flagship Deal Playbook` opens a drawer (deal size, champion strategy, expansion motion, outcome) that grows from zero height |
| 02 GTM Methodologies, Advisory & Education | Four competency cards, three startup advisory roles, education | Static |
| Footer | Contact line and the inspiration credit | — |

## Stack

- React 19 + TypeScript 7 (strict), Vite 8, `base: './'` for sub-path hosting; `npm run build`
  runs `tsc --noEmit && vite build`.
- Tailwind CSS 4 (CSS-first): colours and the three font families are `@theme` tokens in
  `src/index.css`; shared control styles are small `@layer components` classes.
- `lucide-react` 1.x for the interface icons, `currentColor` at 14–20px.
- Fonts self-hosted through Fontsource, **Latin subsets only** in the weights the design uses
  (Fraunces 500/600, Inter 400/500/600, JetBrains Mono 400/500/600).
- No animation library, no router, no state library. React state covers exactly: the view mode,
  the active track, which playbooks are open, and the hovered / focused chart column.

## Run it

Requires Node.js 20.19+ (Vite 8 needs `^20.19.0 || >=22.12.0`) and npm.

```bash
cd templates/sales-growth-leader-resume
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

## How the dual mode works

One Tailwind variant drives both views. `src/index.css` defines a `paper:` custom variant that
matches **either** `data-mode="ats"` on the app root **or** `@media print`. Every utility written
as `paper:*` therefore applies to the on-screen ATS-Safe Print Mode and to the printed page at
once, and the ATS layout exists in exactly one place. The `ats:` variant is for screen-only
presentation of that mode (the toolbar hint and the preview sheet's width and border) and is
scoped to `screen` media, so it can never override the printed page; `print:hidden` is used for
the one element that has to stay clickable in both screen modes — the toolbar itself.

What `paper:` does to the document:

- hides the toolbar, the filter pills, the monogram, both SVG charts, the role tags as pills and
  the playbook toggle;
- turns every two-column block into a single column, in DOM order;
- renders each playbook as always-expanded plain text (`Label: text` lines) and each role's GTM
  tracks as one text line;
- shows the attainment table in place of the chart;
- removes the sheet shadow and gutters so the page box controls the margins.

Page breaks are controlled per unit: a role header stays with its lead line, a bullet or a
playbook is never split, section headings never end a page.

## Content and placeholders

Every visible string, figure and link lives in `src/content.ts`, keyed by section, with a
`Content` interface describing the shape. The document title and description are injected into
the static HTML by a small Vite plugin from the same file.

- **Priya Raghavan is fictional.** The email uses the reserved `example.com` domain. The
  employers (Sableforth Systems, Wexcombe Software, Rookmoor Labs), the advisory companies
  (Marlingside, Nettlebrook, Vanebrook Freight) and Kilnworth University are invented names; the
  metrics, deals and tenures are sample data. Replace all of it before pointing the template at a
  real person.
- Tenures are relative (`Present · 4 yrs`, `Prior · 3 yrs`) and quarters are labelled `Q1…Q8`;
  no calendar year appears anywhere on the page or in the Markdown export.
- `**text**` inside a bullet marks a bold figure; the Markdown export passes it through.
- The Markdown CV is generated from the same content by `src/lib/markdown.ts`.

## Build history

The first draft of this template was generated with a coding agent from a prompt copied from a
commercial template gallery (VibeFather), together with reference screenshots of a build made
from that prompt. The prompt is not in this repository: its licence does not allow
redistribution, and the repository's [licensing policy](../../../docs/licensing.md) forbids
committing it. The screenshots were used only to check proportions and typography; no text,
identity or artwork from them is reproduced. The candidate, the employers, the advisory
companies, the school, every figure and every line of copy were authored fresh for this
repository, and the implementation under `src/` was written for this template. `prompt.md` was
written afterwards from the finished implementation so the template can be reproduced without
the third-party prompt. For these reasons `meta.json` declares the template as `inspired-by` the
gallery page rather than `original`.

The build went straight to the current majors in this repository — Vite 8, React 19, TypeScript 7
and Tailwind CSS 4 — rather than to the older stack named in the gallery prompt.

## Assets and credit

- Fonts: Fraunces, Inter and JetBrains Mono via Fontsource (SIL Open Font License 1.1). See
  `ASSETS.md`.
- Icons: Lucide (`lucide-react`, ISC). No brand asset files are bundled.
- Monogram, favicon, ARR trajectory, quota chart and the ATS table are original code for this
  template; there are no photographs or portraits.
- Inspiration credit: the [VibeFather template page](https://vibefather.ai/t/sales-growth-leader-resume)
  is linked in the footer; nothing from it is bundled. The link is an inspiration credit, not a
  licence requirement.
- `preview.webp` is a 1440×900 screenshot of the built page, generated with
  `npm run screenshot -- --slug sales-growth-leader-resume`.

## Known limits

- Client-rendered: content needs JavaScript; there is no SSR or static fallback, so the ATS-safe
  document is the printed PDF, not the HTML source.
- The page box is US Letter. Change `@page` in `src/index.css` for A4 or other paper.
- The clipboard buttons need a secure context for the async API; the legacy fallback covers most
  other cases, and a status message says when copying was blocked.
- The view mode is not persisted: a reload always opens in Executive Portfolio Mode.
- The filter hides non-matching roles rather than dimming them; a track that matches no role
  would leave an empty list (none does with the sample content).
- Print output was verified in Chromium; other engines may paginate slightly differently.
