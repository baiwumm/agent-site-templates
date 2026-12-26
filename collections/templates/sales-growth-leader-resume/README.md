# Field Ledger — Architectural Conservator Resume

A warm-paper field dossier CV and restoration portfolio for **Maren Solberg**, a fictional architectural conservator specialising in timber and masonry repair. On screen it presents an archival survey folio — an interactive oak scarf-splice and lime-infill drawing plate, material-index filtering, specimen vignettes and a dot-matrix proficiency tally — alongside a single machine-readable Plain record and an A4 print layout generated from the exact same semantic document.

Metadata declares `source.type: "original"`, `category: "portfolio"`, `style: "warm-paper"` and `license: "MIT"`.

## What it is for

- Demonstrates a distinctive, non-dashboard portfolio/resume aesthetic inspired by conservation condition registers, drafting sheets and material specimen cards.
- Pairs a visually rich recruiter-facing folio with an ATS-friendly linear text view so one codebase serves both human and machine readers.
- Serves as a reference implementation for building two genuinely different visual presentations from **one shared semantic DOM tree** using flex `order`, `display: contents` and `@media print` rules.

## Structure and modules

All paths below are relative to `collections/templates/sales-growth-leader-resume/` and correspond to files present in this item:

| File | Role |
| --- | --- |
| `index.html` | HTML shell with relative favicon link (`./favicon.svg`), `#F3EFE4` theme colour, empty title/description placeholders filled by Vite, and `/src/main.tsx` entry (rewritten to relative paths by `base: './'`). |
| `public/favicon.svg` | Original standalone SVG mark: rust king-post truss and ochre pin inside a forest-ink frame with sage crosshair ticks on warm paper. |
| `vite.config.ts` | Vite config (`base: './'`, React plugin, Tailwind CSS plugin, metadata plugin) that injects `content.meta.title` and `content.meta.description` from `src/content.ts` into `<title>` and `<meta name="description">`. |
| `tsconfig.json` | TypeScript config (`strict`, `noUnusedLocals`, `noUnusedParameters`, bundler resolution, `react-jsx`, includes `src` and `vite.config.ts`). |
| `package.json` | Scripts (`dev`, `build` = `tsc --noEmit && vite build`, `preview`) and dependencies (`package-lock.json` kept in sync). |
| `src/main.tsx` | React 19 root mount in `StrictMode`, imports `./fonts` and `./index.css`. |
| `src/fonts.ts` | Imports Latin subsets of Source Serif 4, DM Sans and IBM Plex Mono from Fontsource at the weights used by the UI. |
| `src/index.css` | Tailwind 4 `@theme` tokens (paper, vellum, forest ink, rust, sage, ochre, rules; three font stacks), `@page` A4 portrait rule, folio responsive grid/sticky rail, plain-mode and `@media print` overrides, reduced-motion handling and SVG callout highlight transitions. |
| `src/content.ts` | Single typed content source: candidate details, summary, core competencies, material filters and labels, 4 commissions, 5 proficiency rows, 4 roles, education, credentials and 4 joinery callout notes. Also exports `meta` used by `vite.config.ts`. |
| `src/App.tsx` | Root state (`view`, `filter` in React memory only), skip link, conditional header chrome, shared semantic `<main>` with `<aside>` left rail and `.main-folio` column, folio colophon and plain closing line. |
| `src/components/LedgerHeader.tsx` | Portfolio top strip, reusable `ViewSwitch` (`aria-pressed` pair), `useCopyFeedback` hook (2.4 s feedback with cleanup) and `printRecord` helper awaiting `document.fonts.ready` before `window.print()`. |
| `src/components/ProfileRail.tsx` | Named blocks for identity `<header>`, summary section, plain-only core competencies section, interactive material filter card (live `Showing X of 4 commissions` line), credentials list and scale-stamp block. |
| `src/components/JoineryPlate.tsx` | Self-contained `JoineryExhibit` with state (default callout `01`), inline orthographic joinery SVG (`role="img"`, patterns, hidden dashed lines, dimension markers, `<g data-callout>` groups, clickable numbered pins), 4 callout buttons and live inspection note card. |
| `src/components/CommissionList.tsx` | Selected commissions section with dual-mode `<h2>`, inline clear-filter chip button, filtered `<article>` ledger entries, vignettes, quantified outcome bullets and folio-only material tags. |
| `src/components/ProficiencyLedger.tsx` | Craft proficiency section with accessible dot-matrix tally buttons (hover, focus or click updates the `aria-live` field note) and the plain `<ul>` of explicit skill levels shown in Plain/Print. |
| `src/components/Timeline.tsx` | `ExperienceSection` (appointments & training / professional experience timeline with 4 roles) and `EducationSection` (Nordvik Technical College diploma entry). |
| `src/components/PlainRecord.tsx` | Screen-only Plain Record toolbar (`folio-chrome`, hidden in print) with view switch back to Portfolio folio, Copy record button and Print A4 button. |
| `src/components/SurveyArtwork.tsx` | Code-drawn SVG artwork: `CrosshairMark` header icon, `ScaleStamp` (north rosette, 1:20 graphic scale bar, oak/lime/granite swatches) and four `CommissionVignette` line drawings (`truss`, `vault`, `gable`, `casement`). |
| `src/lib/clipboard.ts` | `copyText` helper: async Clipboard API on secure contexts with `try/catch` and off-screen `<textarea>` + `document.execCommand('copy')` fallback. |
| `src/lib/vcard.ts` | Builds vCard 3.0 text (CRLF line endings, escaped values) and triggers a `Blob` download as `maren-solberg.vcf` with delayed object-URL revocation. |
| `src/lib/plainText.ts` | Builds a plain-text CV string from `src/content.ts` for the Copy record action in Plain mode. |
| `meta.json`, `prompt.md`, `ASSETS.md` | Item metadata, standalone reproducible brief and asset/font licence inventory. |

## Stack

- **React 19** (`^19.3.1`) and **React DOM 19**, function components with hooks only.
- **TypeScript** (`^7.1.2`) in strict mode (`strict`, `noUnusedLocals`, `noUnusedParameters`), checked via `tsc --noEmit`.
- **Vite 8** (`^8.4.5`) with `@vitejs/plugin-react` (`^6.4.0`) and `base: './'`.
- **Tailwind CSS 4** (`^4.3.5`) via `@tailwindcss/vite`.
- **Fonts** (self-hosted through Fontsource `^6.0.0`, SIL Open Font License 1.1, bundled locally with zero network requests):
  - `@fontsource/source-serif-4` — Latin weights 400, 400 italic, 500, 600, 700
  - `@fontsource/dm-sans` — Latin weights 400, 500, 600, 700
  - `@fontsource/ibm-plex-mono` — Latin weights 400, 500, 600
- **Icons**: `lucide-react` (`^1.95.0`, ISC licence) — only `ArrowUpRight`, `Check`, `Copy`, `Download`, `Mail`, `MapPin`, `Printer` and `X` are imported.
- See `ASSETS.md` for the complete asset table, and the repository's [licensing policy](../../../docs/licensing.md) for licensing context.

## Run it

From inside this item directory (`collections/templates/sales-growth-leader-resume/` from the repository root):

```bash
npm install
npm run dev
npm run build
npm run preview
```

`npm run build` runs `tsc --noEmit && vite build` and writes the static production bundle to `dist/`.

From the repository root (useful for gallery and preview workflows):

```bash
npm run build -- --slug templates/sales-growth-leader-resume
npm run screenshot -- --slug templates/sales-growth-leader-resume
npm run validate
```

Run `npm install` once at the repository root before using the screenshot or gallery browser-check scripts (`playwright-core` drives an installed Chrome or Edge).

## How the two document modes work

### Portfolio folio (default)

- Root `<div data-view="portfolio">`. A non-sticky ledger header strip offers the view switch, Copy email, Download vCard and Print A4.
- At `lg` (≥1024px) the folio is a two-column CSS grid: a 320px sticky `<aside>` rail on the left (identity card, material & method index, practice statement, credentials & memberships, graphic scale/north stamp) and the main folio column on the right (interactive joinery plate `PLATE 01`, selected commissions `PLATE 02`, dot-matrix proficiency ledger `PLATE 03`, appointments timeline `PLATE 04` and education `PLATE 05`).
- At 640–1023px (`md`), identity and practice statement sit side by side above the full-width hero joinery plate so the drawing still appears early on tablets; filter buttons become a four-column row and credentials and scale stamp pair at the bottom.
- Below 640px a curated flex `order` sequence shows identity first and the joinery plate immediately after so the signature drawing appears in the opening phone screen.

### Plain record (ATS) and A4 print

- Selecting **Plain record (ATS)** sets `data-view="plain"`. No text sections are duplicated: `.left-rail` and `.main-folio` switch to `display: contents` inside a single-column flex `.folio-layout`, and explicit `order` values arrange the shared sections into linear order:
  1. Identity header (name, title, location, email inside `mailto:` link, `https://example.com`)
  2. Summary
  3. Core competencies (one comma-separated paragraph)
  4. Professional experience (`<h2>` + `<h3>` + `<ul><li>`)
  5. Selected commissions
  6. Technical proficiencies (`<ul><li>` with explicit levels such as `Traditional timber joinery: advanced (11 years)`)
  7. Education
  8. Credentials & memberships
- All `.folio-only` content (material filter controls, hero SVG plate and callouts, commission vignettes and tags, scale stamp, colophon, decorative eyebrows) and every `svg` inside `.record-sheet` are set to `display: none`. All backgrounds, borders, shadows, badges and multi-column layouts are stripped inside the record so text is `#000` on a white `#fff` sheet.
- On screen, the white sheet is centred at `max-width: 210mm`, `min-height: 297mm`, `padding: 14mm 16mm` with a subtle shadow on a neutral parchment surround, and a slim top toolbar (`Print A4`, view switch and Copy record) stays reachable so the user can switch back.
- Print CSS declares `@page { size: A4 portrait; margin: 14mm 16mm; }` and applies the same single-column plain record under `@media print` **regardless of which view is currently on screen**. Headers get `break-after: avoid`; individual role and commission entries and list items get `break-inside: avoid`. In Chromium the sample record prints to **2 A4 pages** (`594.96 × 841.92 pt`).

## Content and placeholders

- **Fictional person and organisations**: Maren Solberg, Fjellvik Restoration Cooperative, Kolvik Maritime Museum, Solstrand Heritage Trust, Nordvik Technical College, the Nordic Guild of Building Conservators and the Coastal Timber Heritage Study Group are all invented for this template. Kolvik Harbour District, Bergen & Coastal District, Solstrand, Saltnes and Nordvik are fictional place names used in the sample.
- **Sample metrics**: figures such as 92% retained framing, 118 oak pegs, 640 m² re-plastering, 19-point humidity reduction, 1,850 m² survey area and 61% air-tightness improvement are illustrative sample copy, not claims about a real practitioner.
- **Contact placeholders**: the email uses the reserved documentation domain `maren.solberg@example.com` (`mailto:maren.solberg@example.com`), and the only external website link is the exact URL `https://example.com`. Replace these and all content values in `src/content.ts` when adapting the template.

## Accessibility, sandbox and motion notes

- Keyboard support includes a skip link to `<main id="record-main">`, visible rust focus outlines, native `<button>` controls with `aria-pressed` for view switching, material filters, joinery callouts and proficiency rows, and polite live regions for copy status, filter counts, inspection notes and proficiency field notes.
- SVG artwork uses `<title>`/`<desc>` on the main `role="img"` plate and `aria-hidden="true"` on decorative vignettes and icons.
- `localStorage` and `sessionStorage` are never accessed, so the app mounts and remains fully interactive inside a gallery iframe with `sandbox="allow-scripts"` (opaque origin, no storage access).
- Under `prefers-reduced-motion: reduce` all animations and transitions are disabled and elements stay at `opacity: 1` and `transform: none`.

## Known limits

- **Client-rendered body**: the static `index.html` shell receives its title and description at build time from `src/content.ts`, but the body content mounts when the JavaScript bundle executes (there is no server-side HTML rendering).
- **Print pagination variance**: pagination was verified in Chromium at default 100% scale with the declared A4 `@page` margins (2 pages). Other browser print engines, custom page margins or manual scaling settings can shift page breaks slightly. `window.print()` opens the native dialog; saving as PDF relies on the browser's PDF destination.
- **State not persisted**: view mode, active material filter, active joinery callout and active proficiency row live only in React component state and reset on page reload.
- **Clipboard context**: the async Clipboard API requires a secure context (`https` or `localhost`); outside it or when permission is denied, copying falls back to `execCommand('copy')`, which some browser configurations restrict. A fallback status message shows the email address to select manually if copying fails.
- **Placeholder external link**: clicking `https://example.com` opens the IANA example domain in a new tab; the demo itself never requests it automatically.

## Build history

- **Early first draft (`2026-12-22`)**: the original first draft of this repository item was generated with a coding agent from a commercial VibeFather prompt (licensed CC BY-NC 4.0, which does not permit redistribution) **together with reference screenshots of a build generated from that prompt** — an input practice that violated the repository's current screenshot licensing rule and was previously disclosed in this README. That draft carried an inspiration-credit footer link back to the commercial gallery and `inspired-by` metadata.
- **December 2026 compliance rebuild (original-brief refactor batch 4)**: both the commercial prompt and every reference screenshot were set aside. The entire visual language, fictional persona, copy, layout skeleton, visual exhibits (replacing the former quota and ARR charts with original architectural joinery and conservation plates), typography (Source Serif 4 / DM Sans / IBM Plex Mono replacing Fraunces / Inter / JetBrains Mono), colour palette (warm paper / forest ink / rust replacing stone / navy / emerald) and feature modules were designed and coded fresh from a self-written original brief. Only two generic capabilities were kept in principle — A4 paper print styling and a machine-readable single-column text view — reimplemented cleanly here. Reference to the commercial prompt and generated screenshots is recorded in this section solely as historical provenance; no screenshot-derived or prompt-derived expression remains.
- **Metadata and documentation cleanup**: all gallery attribution footer links and `source.url` were removed, `source.type` is now `"original"`, `style` is `"warm-paper"`, `title`, `description`, `tags` and `i18n.zh` were rewritten for the conservation concept, and `meta.models` is unchanged. `prompt.md` was regenerated from the finished implementation and verified acceptance criteria as a standalone original brief after acceptance of the rebuild.
