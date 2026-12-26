# Build Brief — Field Ledger: Architectural Conservator Field Dossier Resume

## Goal and Audience

Build a self-contained, single-page web application that presents the curriculum vitae and restoration portfolio of **Maren Solberg**, a fictional architectural conservator specialising in timber and masonry repair. The piece should feel like a working conservator's field ledger and survey dossier brought to screen: warm oat paper, deep forest ink, oxidised copper and rust accents, hairline drafting rules, specimen swatches, graphic scale bars and code-drawn architectural plates. Alongside this tactile folio, provide a clean, single-column plain-text record for applicant tracking systems (ATS) and a crisp A4 print document produced from the same underlying semantic content.

The application must run completely offline once bundled, using only locally installed Fontsource font files, inline SVG artwork drawn in code, and a small set of `lucide-react` icons. It must make zero external network requests at runtime.

## Stack and Project Setup

- Use React 19 with TypeScript in strict mode, Vite 8, and Tailwind CSS 4 through `@tailwindcss/vite`.
- Configure Vite with `base: './'` so the built `dist/` bundle works from any relative sub-path. Inject the document `<title>` and `<meta name="description">` at build time from the shared content module (`content.meta.title` and `content.meta.description`), and include `<meta name="theme-color" content="#F3EFE4">` and a relative favicon link `href="./favicon.svg"` in `index.html`.
- Use a build script of `tsc --noEmit && vite build`. Enable `strict`, `noUnusedLocals` and `noUnusedParameters` in `tsconfig.json` and keep the codebase free of unused imports and variables.
- Use Tailwind canonical numeric spacing utilities and slash opacity values (for example `max-w-340`, `h-2.5`, `pl-4.5`, `bg-sage/10`), reserving bracket notation for colours, font sizes, tracking values, shadows and explicit grid templates where needed.

## Fictional Persona and Content Notice

All people, employers, schools, guilds, locations and project metrics are fictional sample content created for demonstration:

- Candidate name: **Maren Solberg**
- Title: **Architectural Conservator · Timber & Masonry Restoration**
- Location: **Kolvik Harbour District, Bergen & Coastal District**
- Email: `maren.solberg@example.com` linked with `mailto:maren.solberg@example.com`
- Portfolio URL: exact text and link `https://example.com`
- Availability note: booking site campaigns from September 2027, coastal work within 120 km of Kolvik
- Practice statement (around 80–90 words): eleven years of experience repairing pre-1900 timber frames, lime renders and coastal masonry; minimum-intervention repair schedules grounded in measured survey, mortar sampling and moisture diagnostics; working alongside joiners and masons on the scaffold; recording what was retained, spliced and why.
- Organisations referenced in roles and commissions: Fjellvik Restoration Cooperative, Kolvik Maritime Museum, Solstrand Heritage Trust, and school Nordvik Technical College.

## Visual Identity, Palette and Typography

Use warm heritage-paper colours rather than corporate dashboard tones. Define these as theme tokens in CSS so semantic utility classes such as `bg-paper`, `text-ink`, `text-rust` and `border-rule` can be used throughout:

- Warm oat paper background: `#F3EFE4`
- Deeper parchment tint: `#EAE4D4`
- Raised card surface: `#F8F5EC`
- Drawing vellum surface: `#FAF7EE`
- Deep forest ink: `#22332B`
- Softened body ink: `#46584E`
- Oxidised copper / rust accent: `#B4512D` (darker hover rust `#933E1F`)
- Muted sage: `#5C7261`
- Ochre stamp tint: `#D9C59A` (soft ochre fill `#EFE6CF`)
- Crisp hairline rules: `#CFC8B6`

Typography must use three locally bundled Fontsource families, imported from their Latin CSS files so weights load without remote requests:

1. **Source Serif 4** (`@fontsource/source-serif-4`): weights 400, 400 italic, 500, 600 and 700 for the candidate's name, section headings and role or commission titles.
2. **DM Sans** (`@fontsource/dm-sans`): weights 400, 500, 600 and 700 for body copy, bullets, buttons and metadata.
3. **IBM Plex Mono** (`@fontsource/ibm-plex-mono`): weights 400, 500 and 600 for plate codes (`FIELD LEDGER / MS-01`, `PLATE 01`), project codes (`RF-14`), date spans, dimensions, filter counts and labels.

Apply small uppercase letter-spaced mono eyebrow labels above serif headings, hairline borders between ledger entries, generous but disciplined internal padding, and subtle crosshair (`+`) registration marks on plates. Avoid monogram tiles, blueprint grids, neon effects, bar charts and financial line or area charts.

Create `public/favicon.svg` as a standalone SVG (with its standard `xmlns` namespace attribute) showing an original rust triangular truss with internal timber web and a small ochre pin circle inside a forest-ink rounded square frame on warm paper, accented with sage crosshair ticks. In React JSX inline SVGs, omit the `xmlns` attribute.

## Page Structure — Portfolio Folio (Default Screen View)

### 1. Top Ledger Header Strip

Render a clean, non-sticky horizontal bar (`border-b`, vellum background) that never blocks content on small screens. On the left, show a small truss-and-crosshair SVG mark, the mono label `FIELD LEDGER / MS-01` styled in uppercase and the candidate name with a short discipline note.

On the right, group these controls in a wrapping flex row:

- A segmented view switch with two buttons labelled **Portfolio folio** and **Plain record (ATS)**. Implement them as an accessible button group (`role="group"` with an accessible label) where each button carries `aria-pressed`. The active segment uses a deep forest-ink fill with light text.
- **Copy email** button (`Copy` icon) that writes `maren.solberg@example.com` to the clipboard and changes its label to `Copied` with a `Check` icon for about 2.4 seconds. Include a visually hidden `aria-live="polite"` status announcement and a clear fallback behaviour if clipboard writing is rejected.
- **Download vCard** button (`Download` icon) that downloads a `.vcf` file.
- **Print A4** button (`Printer` icon) styled as the primary solid forest-ink action. On click, await `document.fonts.ready` and then call `window.print()`.

Mark all header chrome with a shared chrome class so `@media print` hides it cleanly.

### 2. Asymmetric Two-Column Folio on Desktop (`lg`, ≥1024px)

Use a centred container (`max-w-340`, horizontal responsive padding) with a left rail of 320px and a fluid main column separated by a 30px gap.

**Left rail** (a sticky `<aside>` with `position: sticky` and `top: 22px`, containing warm bordered cards):

1. **Identity card**: mono dossier eyebrow, candidate `<h1>` name in Source Serif 4 at roughly 34px, rust title line, then contact lines with small sage icons (`MapPin`, `Mail`, `ArrowUpRight`) for location, `mailto:` email link and external `https://example.com` link (`target="_blank" rel="noreferrer"`). Below these, an ochre-tinted availability box. In Plain and Print modes the icons, mono eyebrow and availability box disappear and plain text labels (`Location:`, `Email:`, `Portfolio:`) appear so machine readers get explicit labels.
2. **Material & method index card**: four filter buttons (`All work`, `Timber`, `Lime & masonry`, `Survey & records`) stacked as single-line rows with a count badge on the right (`4`, `3`, `2`, `2` for the sample data). Each button uses `aria-pressed` and switches to a solid forest-ink style when active. Below the buttons render a live status line (`aria-live="polite"`) that always reads `Showing X of 4 commissions` and updates immediately on selection. Place this filter card directly below the identity card on desktop so both are visible in the first 1440×900 screen.
3. **Practice statement card**: labelled `Practice statement` on screen (`Summary` in Plain/Print via mode-specific text spans) with the practice paragraph.
4. **Credentials & memberships card**: a semantic `<ul>` with four list items covering a fictional chartered guild membership, a lime technology certificate, heritage site safety certification and a coastal timber study group membership. Format credentials as strings so the same `<ul>` renders cleanly with standard bullets in Plain/Print.
5. **Field scale stamp card**: a code-drawn SVG showing a circular north-arrow rosette (`N` label, rust half-arrow, crosshairs), a graphic scale bar labelled `GRAPHIC SCALE · 1:20` with alternating ink/rust/open segments from 0 to 5, and three specimen material swatches (oak with grain lines, lime with stipple, granite with diagonal hatch) with small mono captions. Mark decorative SVGs `aria-hidden="true"`.

**Main folio column** stacks the hero joinery exhibit, selected commissions, craft proficiency ledger, appointments timeline and education section.

### 3. Hero Exhibit — Interactive Timber Joinery Survey Plate (`PLATE 01`)

This is the visual signature of the page and must be completely visible in the first 1440×900 viewport. Build an original architectural orthographic elevation entirely in inline SVG (viewBox around `0 0 1040 384`) depicting an oak timber frame bay with a stopped-splayed scarf joint on the horizontal mid-rail, pegged mortise-and-tenon joints, a diagonal wind brace, an intermediate stud, and a stepped lime-plastered infill section on a granite plinth with a lime mortar bed.

Include rich drafting detail:

- Double-ruled drawing border, top ruler tick marks, rust crosshair registration ticks in all four corners and a mono elevation title.
- SVG `<pattern>` definitions for horizontal oak grain (rails), vertical oak grain (posts and studs), concentric peg end-grain rings, stippled lime render, lath-and-cavity backing and diagonal-hatched granite plinth.
- Dashed hidden lines for mortise pockets inside posts, projecting tenon tongues on outer post faces, and offset drawbore circles.
- Dimension lines with arrowhead `<marker>` definitions (`orient="auto-start-reverse"`), extension lines and background label breaks (for example `3600` clear bay in millimetres and a rotated `2700` wall height dimension on the right).
- Realistic joinery geometry: draw the left and right mid-rail pieces as complementary polygons sharing a zig-zag stopped-splayed scarf seam (sloped splay, short bearing flat and square vertical stop shoulder) so tension is visibly carried by wood bearing rather than glue.
- Four numbered circular pin badges (`01` to `04`) connected by thin leader lines (broken cleanly around intersecting rails) ending in target dots: `01` above the scarf splice, `02` in the left margin pointing horizontally to the drawbored post peg, and `03` and `04` in the open lower bay pointing upward into the lime render key and ventilated cavity respectively. Clicking a pin badge or leader also selects that callout.

Organise the detail artwork into `<g data-callout="...">` groups for `01` (scarf seam), `02` (oak pegs), `03` (combed lime key grooves) and `04` (lath backing, battens and rust air-flow arrows). Give each group a highlight zone element that transitions to a soft rust wash and dashed rust outline when its group has the active class, and emphasise detail accent strokes and peg rings on the active group. Default the active callout to `01` on load so the first render feels alive. Wrap the drawing in `<svg role="img" aria-labelledby="...">` with a descriptive `<title>` and `<desc>`.

Below the drawing inside the same exhibit card, place a mono caption strip (`FIG. A · TIMBER & LIME BUILD-UP`, scale `1:10`, units and tolerance) and four clickable callout buttons in a responsive grid (`grid-cols-2` on small screens, `md:grid-cols-4` on wider screens): `01 Scarf splice`, `02 Oak peg`, `03 Lime render key`, `04 Ventilated cavity`. Each button sets `aria-pressed` and fills rust when active.

Directly beneath the buttons render an inspection note card on a soft ochre background with `aria-live="polite"`. It shows the active detail reference (for example `DETAIL 01 / STOPPED-SPLAYED SCARF`), a mono specification line (splay ratio, peg diameter, lime mix ratio or cavity gap) and a concise, technically accurate conservation paragraph explaining how the joint or layer works and why the method is reversible or vapour-permeable.

### 4. Selected Restoration Commissions (`PLATE 02`)

Render four fictional commissions as horizontal ledger entry cards on desktop (stacked on narrow phones). Each card pairs a framed SVG detail vignette thumbnail (hidden in Plain/Print) with a project code (`RF-14`, `LM-09`, `HW-22`, `WS-07`) and date span on screen, a serif `<h3>` project title, a client · location · dates metadata line, two concise quantified outcome bullets in a standard `<ul>`, and small outlined material tags (hidden in Plain/Print). Draw four distinct line-art vignettes in rust and forest ink:

1. `RF-14` — Fjellvik Boat Hall Roof Trusses: a king-post truss line drawing with struts, gussets and a rust scarf mark on the tie beam. Tagged `Timber`. Dates `Apr 2022 — Oct 2024`. Mention 14 spliced tie-beam ends, 118 oak pegs, 92% original framing retained, and moisture reduced from 28% to 15%.
2. `LM-09` — Solstrand Chapel Lime Vault Re-plastering: a barrel-vault cross-section with radial voussoir joints and rust lime render coat. Tagged `Lime & masonry` and `Survey & records`. Dates `Mar 2024 — Aug 2025`. Mention 640 m² re-plastered, 14 mortar samples and 19-point relative humidity reduction.
3. `HW-22` — Harbour Warehouse Survey & Sill Splicing: a timber gable over a coursed stone warehouse front with hoist beam and quay waterline. Tagged `Survey & records`, `Lime & masonry` and `Timber`. Dates `Sep 2023 — May 2024`. Mention 1,850 m² surveyed, 42 annotated condition sheets and 88 m of seaward wall retained.
4. `WS-07` — Customs House Window & Shutter Joinery: a two-light casement window with leaded diamond quarries, iron strap hinges and an open boarded shutter. Tagged `Timber`. Dates `May 2021 — Jun 2022`. Mention 48 casements, 24 shutters, 1,260 oak pins and 61% air-tightness improvement.

Material filtering from the left rail hides non-matching cards immediately (matching any of a project's material keys), updates the live count line and reveals an inline clear-filter chip button in the `PLATE 02` header (showing `Filter: <label>` with an `X` icon and an `aria-label` for clearing). Clicking the chip restores all four commissions.

### 5. Craft & Method Proficiency Ledger (`PLATE 03`)

Build a **dot-matrix tally cluster**, never a bar chart. Present five rows inside a bordered card:

1. Traditional timber joinery — score 9 of 10 (`advanced`, 11 years)
2. Lime mortar specification — score 8 of 10 (`advanced`, 10 years)
3. Measured survey & CAD — score 8 of 10 (`advanced`, 9 years)
4. Photogrammetry & records — score 7 of 10 (`proficient`, 6 years)
5. Site conservation planning — score 9 of 10 (`advanced`, 9 years)

Each row is a full-width `<button>` with a descriptive `aria-label` stating name, level, score out of 10 and years. On `sm:` screens use a three-column grid (method name, ten circles of 10px diameter spaced evenly, years right-aligned) with `aria-hidden="true"` on the dot cluster; on phones stack the label, dots and years cleanly. Render filled circles in ink (rust when the row is active) and unfilled circles as open rings. Highlight the active row with a pale ochre background and a 3px rust inset bar.

Hovering, focusing with the keyboard or clicking a row selects it and updates a field-note footer (`aria-live="polite"`) displaying `FIELD NOTE 0X`, the level and fraction, and a one-line conservation field note. In Plain/Print modes the entire dot matrix disappears and is replaced by a plain `<ul>` of explicit lines such as `Traditional timber joinery: advanced (11 years)`.

### 6. Chronology and Education (`PLATE 04` and `PLATE 05`)

Render `Appointments & training` (labelled `Professional experience` in Plain/Print) as a ledger timeline with a date column on the left on `sm:` and wider screens and role details on the right, separated by hairline rules. Include four chronological entries from present back to 2014: Senior Architectural Conservator at Fjellvik Restoration Cooperative (`Jan 2022 — Present`), Project Conservator, Timber & Joinery at Kolvik Maritime Museum (`Mar 2018 — Dec 2021`), Site Mason & Lime Specialist at Solstrand Heritage Trust (`Jun 2016 — Feb 2018`) and Restoration Joinery Trainee at Nordvik Technical College Heritage Workshop (`Aug 2014 — May 2016`). Give each role two or three short quantified achievement bullets in `<ul><li>`.

Render `Education` as its own section with `<h2>Education</h2>` containing the Higher Diploma in Architectural Conservation & Timber Technology from Nordvik Technical College (`2012 — 2016`) and a short thesis/distinction note.

## Single Semantic DOM and Plain Record (ATS) Mode

Implement both modes using **one shared semantic DOM tree** rather than rendering two copies of the resume text:

- Wrap the app in a root element carrying `data-view="portfolio"` or `data-view="plain"` and manage `view` and `filter` in React state in memory. Avoid `localStorage` and `sessionStorage` entirely so the page never throws in sandboxed iframes.
- Inside `<main class="record-sheet">`, lay out a `.folio-layout` wrapper containing two semantic wrappers: a `.left-rail` `<aside>` (holding, in DOM order, identity `<header>`, material filter section, summary `<section>`, plain-only core competencies `<section>`, credentials `<section>` and the scale stamp block) and a `.main-folio` `<div>` (holding hero exhibit section, commissions section, proficiency section, experience section and education section). Include only one `<h1>` and one `<h2>` per content section; where an on-screen heading differs from the plain heading, put two spans inside the same `<h2>` with `display: none` on the inactive mode's span so screen readers and text extractors only read the visible label.
- On Portfolio screens below `lg`, lay out with flex `order` so the reading order is identity, hero joinery plate, practice statement, material filter, commissions, proficiency, experience, education, credentials and scale stamp. On `md` (640–1023px) you may use a two-column grid placing identity and practice statement side by side above the full-width hero plate so the hero drawing still appears above the fold on tablets.
- When `data-view="plain"` (screen) **or** `@media print` applies:
  - Change `.folio-layout` to `display: flex; flex-direction: column` and `.left-rail` and `.main-folio` to `display: contents`. Assign explicit `order` values so the visual and extractable order becomes: identity header, summary, core competencies, professional experience, selected commissions, technical proficiencies, education, credentials, and a brief closing contact/reference line.
  - Hide all `.folio-only` and `.folio-only-inline` elements (material filter, hero exhibit, callout controls, SVG vignettes, tags, scale stamp, decorative eyebrows, colophon) and force every `svg` inside `.record-sheet` to `display: none`.
  - Show `.plain-only` blocks and `.plain-only-inline` spans, including the `Core competencies` section rendered as **one comma-separated plain paragraph** and the plain `<ul>` of explicit skill level lines.
  - Strip all card backgrounds, borders, shadows, border-radius, badges, floats, multi-column grids and layouts so every section is full-width, left-aligned in one column on pure white (`#FFFFFF`) with pure black (`#000000`) text. Use `<ul>` with standard disc bullets and explicit `<h2>`/`<h3>` headings.

On screen in Plain mode, keep a compact top toolbar visible on screen (`print:hidden` and hidden only in print, never hidden in plain screen mode) offering the same `Portfolio folio` / `Plain record (ATS)` switch so users can return to the folio, a **Copy record** button that copies the entire plain-text CV generated from `src/content.ts` to the clipboard with `Copied` feedback, and **Print A4**. Centre the white sheet on a quiet neutral parchment surround (`#E6E2D7`) with `max-width: 210mm`, `min-height: 297mm`, `padding: 14mm 16mm`, a thin neutral sheet border and a subtle soft shadow.

## A4 Print Rules

Define `@page { size: A4 portrait; margin: 14mm 16mm; }` in CSS. Inside `@media print`:

- Force `html`, `body`, the app root and `.record-sheet` to pure white backgrounds and reset `.record-sheet` margins, padding, max-width, min-height, border, border-radius and box-shadow to zero.
- Hide all `.folio-chrome` header toolbars, `.folio-only` exhibits, colophons and all SVGs inside the document.
- Apply the exact same single-column flex layout with `display: contents` wrappers, explicit `order` sequence and plain-only sections as on-screen Plain mode so printing works identically whether the user presses Print while viewing the folio or the plain record.
- Style typography for compact legible print: name at roughly 21pt serif, uppercase section headings at 10.5pt bold, entry headings at 10pt bold, body and bullets at 10pt with line-height around 1.36 and standard disc bullets.
- Use `break-after: avoid` on `h1`, `h2` and `h3` and `break-inside: avoid` on individual role and commission entries and list items so headings never strand at page bottoms and entries do not split across pages. Tune spacing so the sample record fits cleanly onto **2 A4 pages** in Chromium with no orphan third page.

## Utility Modules

- `src/lib/clipboard.ts`: `copyText(text)` tries `navigator.clipboard.writeText` when available in a secure context, wrapped in `try/catch`, and otherwise falls back to an off-screen read-only `<textarea>` selected programmatically and copied with `document.execCommand('copy')`, returning a boolean success flag and always cleaning up the temporary node.
- `src/lib/vcard.ts`: builds a CRLF-delimited vCard 3.0 string (`VERSION:3.0`) with `N`, `FN`, `TITLE`, `ORG`, `EMAIL;TYPE=INTERNET`, `URL`, `ADR;TYPE=WORK` and a short `NOTE` (escaping backslashes, commas, semicolons and newlines). Downloads via a `text/vcard;charset=utf-8` `Blob` and a temporary `<a download="maren-solberg.vcf">` click, then revokes the object URL after a short delay.
- `src/lib/plainText.ts`: composes a clean plain-text representation of the complete CV from the same content object for the Copy record action.

## Responsive Breakpoints, Accessibility and Motion

- At 1440×900, show the ledger header, candidate identity, material filter index, full joinery drawing, callout buttons, inspection note and the `PLATE 02` header above the fold. Horizontal document width must never exceed the viewport width at 1440, 768 or 390 pixels in either view mode.
- At tablet widths (640–1023px), place identity and practice statement side by side above the hero plate and arrange filter buttons in four columns; stack at phones below 640px with a curated vertical order that brings the joinery plate near the top.
- Provide a keyboard-focusable skip link (`Skip to main record`) that jumps to `<main>`, visible `:focus-visible` outlines in rust, `aria-pressed` on all toggle and filter buttons, `aria-live="polite"` regions for copy status, filter counts, joinery inspection notes and proficiency field notes, and decorative `aria-hidden="true"` on ornamental icons and thumbnails.
- Respect `prefers-reduced-motion: reduce` by disabling animations and transitions and keeping all elements fully opaque (`opacity: 1`) and untransformed (`transform: none`). Content must be visible immediately without entrance-animation delays.

## Acceptance Checklist

- Build passes `tsc --noEmit && vite build` with zero TypeScript errors and produces a self-contained `dist/` with bundled fonts and relative asset paths.
- Zero runtime external network requests, zero uncaught page errors and zero console errors on load and interaction.
- Material filters change visible commission cards and live counts; clear chip resets to all four; joinery callouts highlight the matching `<g>` and update the note; proficiency focus updates field notes.
- Copy email works through both the async Clipboard API and fallback path; vCard download emits a valid vCard 3.0 file beginning with `BEGIN:VCARD`.
- Plain record view and `@media print` both render single-column black-on-white text with identical section order, zero visible SVGs or chrome, comma-separated competencies and textual skill levels, and export to 2 clean A4 pages in Chromium.
- The app mounts and remains interactive inside an iframe with `sandbox="allow-scripts"` and no `allow-same-origin`.
