# Reading the Understory — Field Observation Fundamentals

A classroom-ready, **12-slide 16:9 interactive slide deck** for **Fernhollow Field School**, taught by
**Wren Halvorsen · Field Botanist & Educator** (`wren.halvorsen@example.org`). Titled **Reading the
Understory — Field Observation Fundamentals**, it teaches beginners how to look closely at woodland
and meadow life: leaf architecture, tracks, quadrat sampling, seasonal timing, field sketching,
look-alike hazards, weather judgement, kit weight and repeatable notebook habits.

The visual language is a **tactile herbarium specimen sheet and field notebook**: warm cream and
manila paper grain, deep forest moss and fern greens, lichen sage, berry terracotta and pollen ochre,
washi-tape strips, brass-rimmed loupes and hand-stamped labels. All botanical plates, tracks, clouds,
dials, scales and maps are original vector illustrations drawn in code with inline SVG and CSS.
Course copy is in English; localized gallery card text is provided in `meta.json` (`i18n.zh`).

## What it is for

- Field-school instructors, museum educators, nature-centre guides, university field-course
  demonstrators and outdoor clubs leading a half-day naturalist observation workshop (180 minutes).
- Educators who want live classroom participation (track and weather polls, a quadrat sampling
  experiment, a sketching countdown, look-alike reveals and kit weighing) that works offline in a
  single static build with self-hosted fonts and zero external network requests.
- Presenters who need both a projector deck and a clean 16:9 PDF participant handout with quiz
  answer keys printed automatically, plus a downloadable Markdown field-journal starter pack.
- Customizers who want to adapt course copy, objectives, quiz items, phenology events, kit weights
  and facilitator notes in one content module (`src/content.ts`).

## Slide plan and interactions

| # | Slide (component) | Composition and interactions |
| --- | --- | --- |
| 01 | Cover — Herbarium Specimen Sheet (`SpecimenCoverSlide.tsx`) | Two-column specimen cover: school lockup, `Field Intensive` stamp, `Half-day field intensive · 180 minutes` tag, big Spectral title, 4 numbered learning-objective cards and Wren Halvorsen instructor card with `mailto:` link; right-hand code-drawn fern plate with two Bézier fronds, sori dots, tied manila label on string, scale bar and brass loupe showing enlarged venation and sori. Visible immediately under `prefers-reduced-motion: reduce`. |
| 02 | Field Walk Route & Timing (`TrailAgendaSlide.tsx`) | Hand-drawn trail map with organic contour loops, tree clusters, meadow wash, creek ribbon, compass rose and 4 clickable SVG waypoint markers plus 4 waypoint cards. Modules total 180 minutes: `01 Basecamp Orientation` 25m (slides 1–2), `02 Canopy & Leaf Keys` 45m (slides 3–4), `03 Meadow Transect Lab` 65m (slides 5–8), `04 Field Notes & Synthesis` 50m (slides 9–12). Clicking a marker or card jumps to its first slide. Side rail: 4 `Field ethics & safety` rules, meet-point note and segmented 180-minute pacing bar. |
| 03 | Leaf Architecture & Venation Key (`LeafKeySlide.tsx`) | Five original leaf silhouettes (Entire, Serrate, Lobed, Pinnately compound, Palmate). Clicking a card selects it and updates margin, arrangement, habitat clue, venation and field tip. Header `Show venation overlay` toggle draws high-contrast terracotta midrib and lateral veins with cream halos over all five leaves. Includes `Margin key` legend and a bottom opposite/alternate/bud-test twig comparison strip. |
| 04 | Field Quiz #1 — Track & Sign Identification (`TrackQuizSlide.tsx`) | SVG mud impression with 4 asymmetric toe pads, no claw marks, 4.5 cm measurement arrow and 10 cm ruler plus field context. Four-option poll (Red fox, European wildcat, Eurasian otter, Raccoon) with seeded simulated tally (92 votes) labeled as simulated: your click moves your single vote, updates bars and reveals per-pick feedback. `Reveal field key` shows correct rationale; `Reset poll` restores seed. `.print-only` answer key line included. |
| 05 | Transect Quadrat Survey (`QuadratSurveySlide.tsx`) | Deterministic ecological model `computeQuadratSurvey` on a 20 m × 20 m meadow (400 1 m² cells with seeded Poisson daisy counts and path trampling, plus 64 fixed botanical cluster markers). Method selector (`Random points`, `Systematic grid`, `Path-edge biased`), quadrat count slider `2`–`24` (`step=2`) and preset chips `6`, `12`, `24`. Highlighted quadrat squares show counted daisies; readouts show mean vs true mean (2.45), bias %, and a fixed-scale number line with dashed true-mean tick and 95% margin-of-error whisker (`1.96 × SE`) that narrows as count grows. Path-edge method demonstrates biased-low estimates with narrow intervals. Labeled `Classroom teaching model — simulated meadow`. |
| 06 | Phenology Wheel & Two Ways of Looking (`PhenologyWheelSlide.tsx`) | Large SVG 12-month wheel with seasonal segments and 6 concentric indicator-species event arcs (frog chorus, wood anemone, birch budburst, willow warbler, rowan berries, bracket fungi). 12 clickable month buttons (`Jan`–`Dec`, default fixed at `May`) highlight the month and update an active-signs observation card and field prompt. Beside it, two notebook mockups contrast `Quick glance` (`some yellow flowers`) with a `Structured field note` (drawn flower sketch, 2 cm scale bar, arrangement, margin, habitat, weather and next-look note). |
| 07 | Timed Field Sketching Breakout (`FieldTimerSlide.tsx`) | Brass-and-enamel SVG timer dial with bezel screws, minute ticks, terracotta progress arc, rotating leaf pointer and an enamel inset window with tabular `MM:SS`. Presets `5 min`, `10 min` (default), `15 min`, `Start` / `Pause` / `Reset`. Fixed-height status area shows `Time's up — put pencils down and compare sketches!` at zero. A 3-step sketch protocol updates its steps and focus line for the chosen duration. Timer uses wall-clock deadlines, is lifted to `App` and keeps ticking across slides. |
| 08 | Look-Alike Pairs & Common Traps (`LookalikesSlide.tsx`) | Four comparison cards with original paired A/B SVG illustrations: Queen Anne's lace vs Poison hemlock, Chanterelle vs False chanterelle, Haircap moss vs Common liverwort, Stinging nettle vs White dead-nettle. Default state shows both illustrations, names, Latin names and an observation hint. `Reveal the tell` / `Hide the tell` toggles the decisive field distinction and berry safety rule. All tells are visible in print. |
| 09 | Field Quiz #2 — Reading the Sky Before a Creek Crossing (`WeatherQuizSlide.tsx`) | SVG cross-section of an anvil-top cumulonimbus with dark base, rain shaft, updraft arrows, ridges, a lone pine lightning-risk marker and a rising creek. Independent four-option weather-safety poll (`Cross now quickly`, `Delay crossing and move to high ground` [correct], `Shelter under lone tall pines`, `Follow dry streambed downward`) with its own seed tally (98 votes), feedback, `Reveal field key`, `Reset poll` and `.print-only` answer key. State is independent from slide 4. |
| 10 | Field Kit Load Planner (`KitLoadSlide.tsx`) | Three kit pouch groups with 9 illustrated item cards and gram weights (compass 45 g, whistle 12 g, first-aid 280 g, binoculars 540 g, hand lens 35 g, steel rule 60 g, notebook 110 g, pencils 18 g, plant press 620 g). Clicking toggles packed state (default 5 items = 0.99 kg). Right: SVG hanging spring scale with rotating needle, hanging pan of packed-item silhouettes, `kg` readout, weight-band badge (`< 0.8 kg Ultralight`, `0.8–1.8 kg Day-standard`, `> 1.8 kg Heavy haul`), segmented capacity bar and pouch gram breakdown. Warns if compass, whistle or first aid is unpacked. Print shows `PACKED` / `NOT PACKED` text. |
| 11 | The Six-Field Observation Log (`FieldLogSlide.tsx`) | Unfolded notebook spread with binder holes and margin rule holding 6 cards (`01 When & weather` through `06 Uncertainty & next look`) with prompt and three example lines. Clicking toggles a rotated `PRACTISED` stamp and updates `N of 6 field habits stamped` and a progress bar (starts at 3 of 6). Bottom `Observer's pledge` strip. All six cards and status text show in print. |
| 12 | Closing Field Pledge & Starter Pack (`ClosingHandoutSlide.tsx`) | Split folio: moss left panel with pressed-leaf bookmark and tied tag illustration plus pledge; cream right panel with 3 takeaways, journal contents preview, contact block (`Copy email` with `aria-live` feedback, `mailto:wren.halvorsen@example.org`, `https://example.org` labelled `example.org`), `Download field journal starter (.md)` opening `JournalPackModal` (Markdown preview, `Download .md` via Blob, `Copy Markdown`, close button / `Esc` / backdrop) and `Print field handout PDF` (`window.print()` after `document.fonts.ready`). |

## Presentation controls

### Bottom field-tray dock (`.no-print`)

One cohesive moss-and-pollen bottom bar replaces any top instructor bar:

- Left: fern mark and `Fernhollow Field School` label.
- `Prev` and `Next` arrow buttons with a `01 / 12` Courier Prime counter (`aria-live="polite"`).
- 12 clickable specimen-leaf tabs with tooltips and accessible labels such as `Slide 3: Leaf Architecture`,
  `aria-current="step"` on the current tab and terracotta active highlight.
- Right utility buttons: `Overview` (`G`), `Facilitator notes` (`N`), `Fullscreen` (`F`) and `Print handout`.

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `ArrowRight`, `PageDown` | Next slide |
| `ArrowLeft`, `PageUp` | Previous slide |
| `Space` | Next slide (`Shift+Space` for previous slide when focus is not on an interactive control) |
| `Home` / `End` | Jump to slide 1 / slide 12 |
| `G` | Toggle the 4×3 overview specimen index |
| `N` | Toggle the facilitator notes drawer |
| `F` | Toggle fullscreen (rejections from browser or iframe policy are caught and ignored) |
| `Escape` | Close journal modal first, then overview, then facilitator drawer; overlays also trap `Tab` and restore focus on close |

Focus and input safeguards:

- Keys are never hijacked inside `<textarea>`, `<select>`, contentEditable elements, or text inputs.
- When the slide 5 range slider is focused, `ArrowLeft`/`ArrowRight` and `Home`/`End` adjust the slider
  instead of changing slides. While overview or the journal modal is open, paging keys do not move
  the background deck.
- Pointer clicks (`event.detail > 0`) release button focus via `releasePointerFocus`, so pressing
  Space on a clicker afterwards advances slides rather than re-clicking the focused button. Keyboard
  clicks (`detail === 0`) keep focus for Tab navigation.

### Touch and mouse

- Clicking `Prev`/`Next`, specimen tabs or overview cards changes slides.
- Horizontal swipe on `.stage-viewport` with `|deltaX| > 50` and `|deltaX| > |deltaY|` changes slides;
  touches starting inside `data-no-swipe` regions (modals, drawers, scrollable panels) are ignored.

### State persistence and responsive behavior

- All 12 `<section className="slide-page">` elements stay **mounted in the DOM**; inactive slides are
  hidden via CSS class rules (`display: none`), never inline `display: none`. The countdown timer is
  additionally lifted into `App` with wall-clock deadlines, so both timer and per-slide interaction
  states survive navigation until reload.
- At `>=1024px`: fixed `1440×810` logical canvas scaled uniformly by `useStageScale` (ResizeObserver
  plus window resize and `fullscreenchange` listeners) to fit the stage area above the dock. At
  `1440×900` the entire slide and dock fit in the viewport with no page scrollbar.
- Below `1024px`: active slide reflows to natural-height single-column content with native vertical
  scrolling; the bottom dock stays sticky at the bottom and wraps into two compact rows on phones
  (icon-only utility buttons with `aria-label`s). Verified `scrollWidth <= innerWidth` on all 12 slides
  at 1440 px, 768 px and 390 px.
- `vite.config.ts` enables `server.cors` and `preview.cors` with `{ origin: '*' }` to match production
  `Access-Control-Allow-Origin: *` headers, allowing the demo to load inside `sandbox="allow-scripts"`
  iframes both under `vite preview` and on static hosting.

## Stack

- **React 19** and **TypeScript** in strict mode (`noUnusedLocals`, `noUnusedParameters`); build script
  is `tsc --noEmit && vite build`.
- **Vite 8** with `@vitejs/plugin-react` and `base: './'`, `build.sourcemap: false`, `build.outDir: 'dist'`.
  A small `transformIndexHtml` plugin injects `brand.pageTitle` and `brand.pageDescription` from
  `src/content.ts` into `<title>` and `<meta name="description">`.
- **Tailwind CSS 4** via `@tailwindcss/vite` with botanical `@theme` tokens in `src/index.css`
  (`--color-parchment`, `--color-cream`, `--color-manila`, `--color-moss`, `--color-fern`, `--color-lichen`,
  `--color-berry`, `--color-pollen`, `--color-ink`, `--color-rule`, etc.) and canonical utility classes.
- **`lucide-react`** (v1.95) for interface icons.
- **Fontsource** self-hosted Latin subsets: **Spectral** (500, 600, 700 normal and 400 italic) for display
  serif and Latin names, **Atkinson Hyperlegible** (400, 700) for body and UI, **Courier Prime** (400, 700)
  for specimen labels, counters and timer digits.

## Run it

Node.js 20.19+ or 22.12+ and npm are required.

### Inside the item folder (`templates/workshop-training-course-slide-deck`)

```bash
npm install
npm run dev       # local Vite dev server
npm run build     # tsc --noEmit && vite build -> dist/
npm run preview   # preview dist/ locally
```

### From the repository root

```bash
npm run build -- --slug workshop-training-course-slide-deck
npm run screenshot -- --slug workshop-training-course-slide-deck
```

(`npm run screenshot` writes `preview.webp` at 1440×900 and updates the gallery preview copy; the item's
preview is not cropped by hand.)

## Printing the handout

- Click **Print handout** in the bottom dock or **Print field handout PDF** on slide 12. Both wait for
  `document.fonts.ready` before calling `window.print()` so serif, body and mono fonts are embedded.
- In the browser print dialog choose **Save as PDF** (or paper size 16×9 in if printing to paper),
  enable **Background graphics / Background colors**, and keep default margins (the stylesheet
  already sets `@page { size: 16in 9in; margin: 0; }`).
- Output is **exactly 12 pages of `1152 × 648` pt** (16 in × 9 in), one `1440×810` canvas scaled by
  `1.0666666667` per page (`16in = 1536px`).
- `.no-print` hides the dock, overview, drawer, modals and interactive-only buttons. `.print-only`
  blocks become visible, including **quiz answer key lines** for slides 4 and 9, `PACKED` / `NOT PACKED`
  labels and load summary on slide 10, and packed-state text on interactive cards. All four
  look-alike `tell` panels are expanded on slide 8 via print CSS regardless of on-screen state.

## Module map

All paths below are relative to this item's folder and exist in the repository.

| File | Responsibility |
| --- | --- |
| `index.html` | HTML shell with relative `./favicon.svg`, theme color `#223A2C` and metadata placeholders |
| `vite.config.ts` | Vite config (`base: './'`), metadata transform plugin, dev/preview CORS headers |
| `public/favicon.svg` | Original fern-on-moss SVG favicon |
| `src/main.tsx` | React entry point and Fontsource Latin font imports (Spectral, Atkinson Hyperlegible, Courier Prime) |
| `src/index.css` | Tailwind 4 `@theme` tokens, paper grain, washi/stamp styles, logical canvas rules, dock and overlay styles, responsive screen flow, reduced-motion and `@page` print rules |
| `src/content.ts` | Single source for brand, 12 slide metas, objectives, waypoints, field ethics, leaf specimens, both quizzes, months, phenology events, timer protocols, look-alike pairs, kit items, log fields, facilitator notes and Markdown journal starter text |
| `src/App.tsx` | Deck shell, slide index and overlay state, lifted countdown timer, keyboard/touch handlers, fullscreen handling and bottom field-tray dock |
| `src/lib/quadrat.ts` | Deterministic seeded meadow generator, candidate quadrats per method and pure `computeQuadratSurvey` model |
| `src/lib/format.ts` | `clamp`, `formatMS`, `releasePointerFocus`, sandbox-safe `copyTextToClipboard` and `printWhenFontsReady` |
| `src/hooks/useCountdown.ts` | Wall-clock deadline countdown hook (`ready` / `running` / `paused` / `done`, presets, start/pause, reset) |
| `src/hooks/useSessionClock.ts` | Elapsed session clock in whole seconds since mount for facilitator notes |
| `src/hooks/useStageScale.ts` | ResizeObserver-driven `1440×810` stage scale hook and desktop breakpoint detection |
| `src/components/SlideChrome.tsx` | Shared folio frame: kicker, Spectral title, header tag slot, body, `.print-only` note and folio footer |
| `src/components/QuizPollPanel.tsx` | Reusable four-option poll panel with independent `useState` per mounted instance, seeded simulated tallies, feedback, reveal and reset |
| `src/components/OverviewGrid.tsx` | 4×3 specimen index overlay with focus trap, `Esc`/backdrop close and focus restoration |
| `src/components/FacilitatorDrawer.tsx` | Right-side facilitator notes drawer with session elapsed clock, 180-minute pacing bar and per-slide talking points |
| `src/components/JournalPackModal.tsx` | Field journal starter modal with Markdown preview, Blob download and clipboard copy |
| `src/components/art/CoverPlateArt.tsx` | `CoverPlateArt` hero fern specimen sheet (fronds, sori, tied label, loupe venation inset) and `FernMark` brand SVG |
| `src/components/art/FieldArt.tsx` | `LeafDrawing` (5 leaves and vein overlays), `TrackImpressionArt`, `WeatherSkyArt`, `LookalikeArt` (4 pairs) and `BookmarkTagArt` |
| `src/components/art/Thumbs.tsx` | `SlideThumb` — 12 distinct mini SVG motifs for overview cards |
| `src/components/slides/SpecimenCoverSlide.tsx` | Slide 1 specimen cover composition |
| `src/components/slides/TrailAgendaSlide.tsx` | Slide 2 SVG trail map and timed waypoint cards |
| `src/components/slides/LeafKeySlide.tsx` | Slide 3 leaf specimen cards, venation toggle, margin key and twig strip |
| `src/components/slides/TrackQuizSlide.tsx` | Slide 4 mud track plate and Quiz #1 panel |
| `src/components/slides/QuadratSurveySlide.tsx` | Slide 5 meadow plot map, method/slider controls and number-line whisker readouts |
| `src/components/slides/PhenologyWheelSlide.tsx` | Slide 6 phenology wheel, month buttons, month signs card and notebook comparison |
| `src/components/slides/FieldTimerSlide.tsx` | Slide 7 brass timer dial SVG, controls and duration-specific sketch protocol |
| `src/components/slides/LookalikesSlide.tsx` | Slide 8 four look-alike comparison cards with reveal toggles |
| `src/components/slides/WeatherQuizSlide.tsx` | Slide 9 cumulonimbus cross-section plate and Quiz #2 panel |
| `src/components/slides/KitLoadSlide.tsx` | Slide 10 kit pouch item cards and hanging spring scale SVG |
| `src/components/slides/FieldLogSlide.tsx` | Slide 11 six-field notebook spread, `PRACTISED` stamps and pledge strip |
| `src/components/slides/ClosingHandoutSlide.tsx` | Slide 12 closing folio, contact actions and journal/print buttons |

## Known limits

- **Client-rendered SPA**: the presentation is rendered entirely in the browser by React into `dist/`;
  there is no server-side rendering and no backend API.
- **Simulated tallies**: poll tallies on slides 4 and 9 are seeded, simulated group votes (explicitly
  labelled `Simulated field-group tally`), not a networked audience-voting system.
- **Classroom model**: the slide 5 quadrat survey uses a deterministic simulated meadow and simplified
  sample standard error formula (`1.96 × SE`) for teaching bias vs sample size; it is not a substitute
  for ecological survey software or field data.
- **In-memory state resets on reload**: quiz votes and reveals, quadrat method/count, selected leaf and
  venation toggle, selected phenology month, timer state, kit packing and field-log stamps are held in
  memory only (no `localStorage` or `sessionStorage`) and reset when the page reloads. Poll and kit
  defaults are intentionally pre-set so the opening view of each exhibit is informative.
- **Fullscreen policy**: `F` or the Fullscreen button may be denied inside cross-origin or sandboxed
  iframes; `requestFullscreen()` / `exitFullscreen()` promises are caught and ignored so no unhandled
  rejection occurs.
- **Font readiness before printing**: fonts are bundled locally via Fontsource, but first-time printing
  should still follow `document.fonts.ready` (all built-in print buttons do this) and print with
  background graphics enabled.
- **Downloads in sandboxed iframes**: the `.md` Blob download and Clipboard API work in a normal tab;
  sandboxed iframes without download or clipboard permissions may block them, in which case the modal
  stays open and offers selectable preview text plus status feedback.

## Assets and licensing

- Code and all SVG artwork in this item: **MIT** (see repository root `LICENSE`). Asset inventory is
  listed in `ASSETS.md`.
- Fonts via Fontsource (`@fontsource/spectral`, `@fontsource/atkinson-hyperlegible`,
  `@fontsource/courier-prime`): **SIL Open Font License 1.1**.
- Interface icons via `lucide-react`: **ISC**.

## Build history

An early first draft of this item was produced on `2026-12-23` with a coding agent starting from a
third-party commercial template prompt shared on VibeFather (`workshop-training-course-slide-deck`,
licensed CC BY-NC 4.0 and never bundled in this repository). That earlier engineering version recorded
inspiration credit in `meta.json` (`source.type: "inspired-by"` with the gallery URL
`https://vibefather.ai/t/workshop-training-course-slide-deck`), in a `CREDITS.md` file, and in a README
provenance paragraph rather than as an on-slide watermark. Its prompt carried conflicting credit
expectations — its attribution/credit-variable instructions pointed toward source credit while its
visual `Don'ts` section forbade rendering a gallery credit line or badge in the UI — so credit was
kept in repository metadata and prose instead of rendered slide chrome.

During the life of that earlier engineering deck there was also a pre-acceptance polish pass (tuning
simulator cards, poll guidance, timer milestone windows, pointer-click focus release and mobile grid
widths) and a post-acceptance regeneration of `prompt.md` against that then-accepted implementation, with
`preview.webp` re-captured to match it. Those steps are recorded here for completeness of the item's
history; none of that earlier topic, copy or artwork is part of the current build.

In the December 2026 original-brief rebuild (batch 4), the **SystemsGuild** engineering workshop topic,
its **blueprint** grid styling and palette, its **Space Grotesk / Inter / JetBrains Mono** typography,
and **all 12 slide compositions and domain exhibits** were discarded and rebuilt from scratch from a
self-written naturalist field-observation brief. The new implementation is **Fernhollow Field School —
Reading the Understory** by Wren Halvorsen, with a tactile herbarium paper palette, Spectral / Atkinson
Hyperlegible / Courier Prime fonts, a fern-and-loupe cover specimen sheet, a trail-map agenda, a leaf-key
plate with venation overlays, two field-safety/track quizzes, a deterministic transect quadrat sampling
model, a phenology wheel, a brass-and-enamel sketch timer, paired look-alike illustrations, a hanging
spring-scale kit planner, a six-field notebook spread and a Markdown field-journal starter modal. Only
generic presentation mechanisms were kept: 16:9 `1440×810` stage scaling, keyboard/touch paging with
mounted-slide state persistence, overview/facilitator overlays and 16:9 PDF print CSS.

As part of this rebuild, `CREDITS.md` was **deleted**, all gallery inspiration links and watermarks were
removed, and `meta.json` was updated to `source: { "type": "original" }` and `style: "tactile"`, with
`title`, `description`, `tags` and `i18n.zh` rewritten for the naturalist course. `prompt.md` was
rewritten from the final accepted build so the brief and implementation describe the same deck.
