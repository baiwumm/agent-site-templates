# SystemsGuild — Interactive Engineering Workshop Deck (rebuild brief)

Create a classroom-ready single-page web application that presents a **12-slide 16:9 engineering
workshop deck** for a fictional training collective called **SystemsGuild**. The course is
**"Resilient APIs & Distributed Reliability"**, led by **Priya Nair · Principal Engineer** (contact
email `workshops@systemsguild.example`). It should feel like a top-tier staff-engineer workshop
manual: bright, technical, uncluttered on every slide, with no dense paragraphs and no photographs —
all figures are crisp vector diagrams drawn in SVG. No real cloud vendors, product companies, or
technology brand names may appear anywhere, and no calendar years may appear on slides, handouts, or
footers. Do not render third-party gallery credits, watermarks, or footer badges.

## Stack and architecture

- Vite 8, React 19, strict TypeScript 7, and Tailwind CSS 4 via `@tailwindcss/vite`. Build script is
  `tsc --noEmit && vite build` producing static files in `dist/`. Set `base: './'` and
  `build.sourcemap: false` in `vite.config.ts`. Use a small `transformIndexHtml` plugin to fill in
  `<title>` and `<meta name="description">` from the shared content module so the brand name is only
  defined once.
- Icons come from `lucide-react` (navigation chevrons, grid, file-text, maximize/minimize-2, printer,
  check-circle, timer, play, pause, rotate-ccw, sliders, plus small functional icons). Fonts are
  self-hosted by importing Fontsource Latin subsets in `src/main.tsx`: Space Grotesk weights
  500/600/700, Inter weights 400/500/600, and JetBrains Mono weights 400/500/600.
- Keep **all** editable content in `src/content.ts`: brand values, navigation/UI labels, all 12
  slide metadata records (number, id, kind, short title, full title, subtitle, and instructor
  facilitation note), agenda modules and lab rules, quiz definitions (question, scenario, four
  options, per-option feedback, rationale, takeaway rule, simulated baseline votes), reliability
  simulator modes/thresholds/presets and the deterministic `computeReliability(mode, multiplier)`
  model, breakout copy and 3-step partner prompt, four pitfall/fix pairs, four golden signals and
  SLO budget numbers, eight readiness checklist items, and closing/lab-pack downloadable file
  contents. Components should render from this module rather than hardcoding slide copy.
- No backend, router, or remote APIs. Every font, icon, and script must be bundled locally and work
  when hosted from a nested subpath.

## Visual system

- Palette: blueprint drafting paper `#F8F9FC` for slide canvases, pure white `#FFFFFF` for diagram
  cards and prompt boxes, blueprint indigo `#2A45D4` for instructional accents and active progress,
  slate carbon ink `#131722` for headlines and diagram strokes, diagnostic emerald `#059669` for
  healthy states and correct answers, and breakout amber `#D97706` for timer badges and warnings.
  Use a soft indigo/slate stage surround (`#EDF0F8` range) outside the slide card with thin `#DCE2F0`
  rules so the white slide frame lifts subtly off the backdrop.
- Typography roles: Space Grotesk for slide headings, numerals, and big labels; Inter for bullets,
  explanations, and facilitation notes; JetBrains Mono for countdown digits, latency/error readouts,
  percentages, shortcut keycaps, and the `01/12` counter.
- Instructional cards use 6px–8px corner radius and crisp 1px blueprint/slate borders. Motion is
  restrained (200ms slide fade/slide-up, smooth bar width transitions) and must be disabled or
  minimized under `@media (prefers-reduced-motion: reduce)`.

## Presentation shell, navigation, and responsive behavior

- Top instructor bar (white, bottom rule, hidden when printing): left side has a small indigo
  brand monogram square, bold brand name, and a muted course title separated by a vertical rule;
  right side has a light monospace session elapsed-time pill (`HH:MM:SS` with a status dot),
  buttons for Overview (`G` keycap), Instructor notes (`N` keycap), Fullscreen (`F` keycap), and
  Print handout with a printer icon.
- Centered classroom stage between the bars: on viewports `>=1024px` wide, scale a fixed logical
  `1440 × 810` (exact 16:9) canvas uniformly with CSS `transform: scale(...)` so each slide fills the
  available stage height without distortion or internal scrolling.
- Below `1024px`, switch to a flowing mobile/tablet layout (`width: 100%`, natural height, single
  column grids) so nothing overflows horizontally at 390px or 768px. Place wide diagrams inside
  horizontally scrollable containers marked with `data-no-swipe` so panning a diagram does not
  trigger slide changes. Support horizontal touch swipe on the stage to change slides.
- Bottom bar (hidden in print): previous chevron button, 12 clickable progress segments (current
  segment highlighted indigo, earlier segments filled or softly filled indigo), monospace `01/12`
  counter, and next chevron button; add a slim continuous indigo progress rail along the very bottom
  edge of the viewport. Show a subtle brand/course label and `01 / 12` inside each slide's own
  bottom-left/right corners.
- Keyboard support: `ArrowLeft`/`ArrowRight` navigate; `Space` advances (`Shift+Space` goes back);
  `Home`/`End` jump to first and last slide; `G` toggles overview; `N` toggles instructor drawer;
  `F` toggles fullscreen; `Escape` closes overlays. Do not hijack keys with Ctrl/Meta/Alt modifiers,
  arrow keys while a range slider has focus, or Space when a button, link, checkbox, or role-button
  element is focused via keyboard (let native activation happen). Because instructors often click a
  progress segment or poll option with the mouse and then press a Spacebar presentation clicker,
  release focus on those buttons after pointer clicks (`event.detail > 0` calls `blur()`) while
  keeping focus on keyboard activations (`event.detail === 0`). Handle fullscreen promise rejections
  quietly and track `fullscreenchange` so the icon stays in sync.
- Mount all 12 slides in the DOM at all times, hiding inactive slides with `display: none` and
  marking them `aria-hidden`. This ensures the breakout timer keeps ticking when instructors jump to
  another slide and that printing exports all 12 pages. Add a polite `aria-live` region announcing
  the current slide number and title.

## Slide-by-slide requirements

1. **Cover**: blueprint grid background, brand eyebrow with monogram and workshop label, large
   course title headline, concise framing sentence, an amber `3-HOUR AGENDA` badge beside four
   monospace topic chips, and a right-hand white card headed `BY THE END YOU CAN` listing four
   numbered learning outcomes plus a divider and an `LED BY` instructor block with Priya Nair's name
   and role.
2. **Session Agenda & Live Lab Rules**: four horizontal timed module rows — Foundations (45 min,
   `00:00–00:45`, Slides 01–04), Failure Modes (40 min, `00:45–01:25`, Slides 05–06), Hands-On
   Breakout (50 min, `01:25–02:15`, Slides 07–09), Production Checklist (45 min, `02:15–03:00`,
   Slides 10–12). Show each module's minute count, color accent bar, description, deliverable tag,
   and a `startSlideIndex` jump button that navigates to its first slide. Show a live elapsed-time
   cursor against the 180-minute plan driven by the session clock. Beside them, a dark-ink or
   blueprint-tinted lab-rules card with 4–5 crisp working agreements (e.g. pair up, use simulated
   budgets, narrate failure assumptions, checkpoint at timer cues) and a module time-summary bar.
3. **Anatomy of a Resilient API Request**: large white SVG card showing the lifecycle
   `Edge → Rate Limiter → Idempotency Key → Worker → Store` with left-to-right request arrows,
   dashed response/acknowledgment arrows, a retry loop back toward the rate limiter guarded by a
   backoff/jitter budget, and an edge throttle-drop branch. Each of the five nodes is keyboard- and
   mouse-activatable (`<g role="button" tabIndex={0}>`) and updates an inspector panel beneath or
   beside the diagram explaining that stage's budget and failure mode. Below, three principle cards
   (budgets, idempotency, graceful shedding — with concrete numbers).
4. **Knowledge Check #1 — Retry Storms & Exponential Backoff**: a clickable 4-option multiple-choice
   poll (four radio-like option buttons with letter badges A–D). Scenario: a downstream store slows
   from 40ms to 900ms P99 and 2,400 callers immediately retry on fixed 300ms timeouts with 5 retries
   each and zero jitter. Selecting an option marks it as the user's vote, increments that option's
   simulated room tally by 1 relative to its seeded baseline, recalculates percentages, and displays
   inline per-option feedback (correct in emerald, incorrect in amber/ink explaining why that policy
   fails). Bars animate smoothly. Include a `Reveal Rationale` button that opens a crisp callout
   with the correct answer highlighted in emerald, the full technical rationale (exponential
   backoff with full jitter plus a retry budget, not blind retries), and a `Reset poll` button.
   While neither a vote nor a reveal is active, show a dashed-border `How this live poll runs` card
   with three short facilitator steps (cast vote → compare bars → or reveal cold for discussion)
   between the vote bars and the Reveal button so the right card has no dead gap. Clicking an option
   also reveals the rationale callout and marks the option with a `YOUR VOTE` badge and swaps the
   button label to Hide Rationale. In print, all four options and a `.print-only` answer key appear
   cleanly with buttons hidden.
5. **Idempotency & Exactly-Once Semantics**: two side-by-side white sequence cards, each with header
   dot, title (`Naive Retry` amber vs `Idempotent Ledger` emerald), monospace tag (`NO KEY · DUPLICATE
   EFFECT` vs `DURABLE KEY · ONE EFFECT`), and an SVG sequence diagram with three lifelines
   (`Client`, `API / Worker`, `Store`) and numbered message labels beside the arrows. Left shows
   `POST /charge ($50) · no key` → `INSERT ledger row` → `COMMIT ok · row #1` → dashed amber
   `201 response lost (timeout)` → amber `RETRY POST /charge ($50)` → `INSERT ledger row again`,
   ending in an amber outcome box (`Duplicate write committed twice` + detail that the commit
   succeeded and only the 201 response was lost). Right shows `POST + Idempotency-Key: k_91f` →
   `Atomic insert key k_91f + hash` → `COMMIT ok · store response` → dashed `201 response lost
   (timeout)` → `RETRY + same key k_91f` → `Lookup k_91f → unique hit`, ending in an emerald outcome
   box (`One stored effect, same 201 replayed` + detail that the unique key hit skips the write).
   Below the two cards place a 3-column row of numbered semantic rule cards (durable keys, atomic
   constraint, TTL scope).
6. **Interactive Architecture Trade-Off Simulator**: two-column lab module. Left control card: three
   large selectable mode pills — **Synchronous Direct**, **Async Queue Buffer**, **Adaptive Circuit
   Breaker** — each with a one-line mechanism summary; a large monospace Traffic Spike Multiplier
   readout with a `1×`–`10×` range slider (step `0.5`) and preset chips (`1×`, `2×`, `4×`, `10×` or
   normal/busy/surge/meltdown labels); and a "What changes here" explanation box specific to the mode.
   Right panel: three live SVG arc gauges for **P99 Latency (ms)**, **Error Rate (%)**, and **Queue
   Depth (requests)** whose arc fills, tick scales, numeric values, and health colors
   (emerald → amber → red/ink critical) transform immediately as mode or multiplier changes. Below
   the gauges, an SVG offered-vs-served request trace chart with shaded queue/buffer or shed area,
   and a status banner describing the active regime. Under the status banner, place a 3-column row
   of compact white diagnostic readout cards computed from `computeReliability`:
   `PRIMARY BOTTLENECK`, `WHAT PAYS THE PRICE`, and `NEXT KNOB TO TUNE` (blueprint-tinted third card),
   so the simulator bench fills the 16:9 height with actionable engineering context. The deterministic
   `computeReliability` model (baseline 1× = 1,000 rps offered) should behave sensibly:
   - `sync`: baseline P99 ~100ms at 1×, little headroom above 1.5× service capacity, then P99 climbs
     steeply (quadratic+ power term) toward multi-second timeouts (~9,800ms at 10×) and error rate
     climbs up to ~58% at 10×; unbuffered socket backlog grows and caps at 1,800 sockets, labelled
     plainly as socket backlog (`Socket backlog (hard cap 1,800)`).
   - `queue`: absorbs bursts into a bounded buffer (e.g. capacity 20,000); queue depth grows with
     offered-minus-drain rate, P99 grows smoothly with drain time while buffer holds, error rate
     stays very low until buffer saturation, where excess overflows fail cleanly. Label buffer
     capacity plainly.
   - `breaker`: below failure threshold (~2.5×–3×) behaves near baseline with small latency rise;
     past threshold opens the breaker to shed load fast (fast-fail 503 responses in a few ms, P99
     stays low on served requests or clearly labeled including fast-fails, error rate reflects
     **intentional fast-fail shedding** with an explicit caption so learners understand shedding vs
     crashes); show circuit state pill (`CLOSED`, `HALF-OPEN`, or `OPEN`) and recovery probing note.
7. **Timed Breakout Exercise Countdown**: real working countdown timer in a white card (left column
   ~420px wide on desktop) with a large monospace `MM:SS` readout inside an SVG progress ring and a
   status pill (`READY TO START`, `BREAKOUT IN PROGRESS`, `PAUSED`, `TIME'S UP — PENS DOWN`). Directly
   beneath the ring show a 3-box phase milestone strip (Map / Numbers / Stress with exact minute
   windows derived from the active preset so the windows always sum to the selected duration, e.g.
   `0–3m`, `3–7m`, `7–10m` at 10m). Group ring and milestones into one centered unit so there is no
   dead gap above or below. Three preset buttons **5m**, **10m**, **15m** (10m default active); **Start /
   Pause** toggle button (swaps icon and label) and **Reset** button. Preset changes reset and pause
   to the new duration. Use a wall-clock deadline (`Date.now()` delta, `Math.ceil` for display) rather
   than counting interval ticks so background-tab throttling never slows the workshop clock, and keep
   the timer ticking when navigating away to another slide and back (slides stay mounted). Right/beside
   card: 3-step partner design prompt with numbered steps, concrete deliverable chips per step, and a
   3-box format/artifact/share-out strip.
8. **Group Debrief: Common Pitfalls & Anti-Patterns**: 2×2 grid of four card pairs (each pairing an
   amber/warning "Anti-pattern" half with an emerald "Ship instead" half): **Unbounded Retries**,
   **Missing Timeouts**, **Shared Pools**, **Blind Caches**. Each half gives a short concrete monospace
   snippet or failure chain (`retries: Infinity // no backoff, no jitter` vs
   `max 3 tries · backoff+jitter · budget ≤10%`) and a specific rule, plus a bottom-pinned
   `Watch:` (anti-pattern side) or `Target:` (fix side) metric tag chip so both halves align cleanly.
9. **Knowledge Check #2 — Circuit Breaker Half-Open Probing**: second independent quiz instance on
   the same poll mechanics and print behavior as slide 04. Scenario: a circuit breaker tripped OPEN
   after 42% failures over 30s, its 20s cool-down just elapsed, and it is ready to enter HALF-OPEN
   (`Which probing policy lets traffic recover without re-tripping the breaker?`). Correct answer:
   allow a small bounded number of trial requests (probe budget) through and close only after
   consecutive successes, re-opening immediately on failure — with distractors about releasing
   100% of buffered traffic on first 200 OK, sending real traffic with 30s timeouts, or never
   closing the breaker. Provide instant technical explanation on reveal.
10. **Observability Golden Signals Matrix**: four metric cards (Latency, Traffic, Errors,
    Saturation) in a row on desktop, each with a small SVG sparkline, unit-tagged target/SLO value,
    and a crisp alert hint. Below the cards, a full-width SLO error-budget SVG bar for a 99.9%
    availability target showing the monthly budget (43.2 minutes of allowed downtime/bad-event
    budget out of 30 days), consumed vs remaining segments, burn-rate markers, and 2–3 short policy
    notes explaining how teams act when burn rate spikes.
11. **Production Readiness Cheat-Sheet**: an 8-item grid (`repeat(4, minmax(0, 1fr))` × 2 rows on
    desktop AND print via `.checklist-grid`, 2 columns on tablets, 1 column on phones) covering timeouts, bounded retries with jitter and budgets, idempotency keys on writes,
    circuit breakers + load shedding, bounded queues with backpressure, connection/worker pool
    isolation with bulkheads, golden-signal alerts tied to SLO burn, and load + chaos game days with
    rollback runbooks. Each item shows a number badge, short title, and one-sentence actionable rule.
    On screen items can be clicked to toggle a checked state (with progress counter and bar); in
    print render them all cleanly with crisp checkbox squares.
12. **Closing Q&A, Lab Repo & Takeaway Handout**: left block with closing takeaway headline, three
    short recap points, contact block showing `workshops@systemsguild.example` as a working
    `mailto:workshops@systemsguild.example` link plus a copy-to-clipboard button (with graceful
    fallback and "Copied" confirmation), and a link `href="#lab-pack"` that opens an in-page lab
    pack modal offering downloadable client-generated `.md` files (starter README, reliability
    adapter interface sketch, incident runbook skeleton, three post-workshop lab exercises) created
    via `Blob` URLs with no network calls. Right/beside block features a prominent indigo
    **Print Takeaway Handout PDF** button calling `window.print()` plus brief print instructions
    (landscape 16:9, background graphics on).

## Overlays: Overview Grid (G) and Instructor Drawer (N)

- **Overview (`G`)**: light/slate backdrop overlay (`role="dialog"`, `aria-modal="true"`, Escape or
  backdrop click closes) containing a clean **4×3 grid** on desktop (`grid-cols-4` at large widths,
  collapsing to 3 and 2 columns on smaller screens) of all 12 slides. Each tile shows slide number,
  short title, and a small code-drawn SVG thumbnail representing that slide's layout. Clicking a
  tile jumps to that slide and closes the overlay. Highlight the current slide with an indigo ring.
- **Instructor drawer (`N`)**: right-side light drawer (`sm:w-102.5` = 410px on desktop, full width
  on narrow phones, hidden in print) with:
  - Live session clock in large monospace (`HH:MM:SS`) with Pause/Resume and Reset buttons, plus a
    180-minute pacing progress bar and text indicating which agenda module the clock currently falls
    in.
  - Current slide's facilitation note from `content.ts`: suggested minutes for this slide and target
    window label, one-line key message, 2–3 concise talking points, a question to ask the room, and
    a "watch for" common misconception. Include Prev/Next buttons at the bottom of the drawer.
  - Drawer slides with the deck or jumps slides without closing itself, and closes via `N`, `Esc`,
    or its close button.

## Print handout rules (`src/index.css`)

- `@page { size: 16in 9in; margin: 0; }`. (16in is 1536px at 96dpi, so a 1440×810 canvas scaled by
  `1536 / 1440` fills every page exactly with no white margin.)
- Hide top bar, bottom bar, continuous progress rail, overlays, and all in-slide interactive control
  buttons via `.no-print` (`display: none !important`).
- Override screen `display: none` on `.slide-page`: force every `.slide-page` to `display: block
  !important`, `break-after: page` (and `page-break-after: always`), with `:last-child` avoiding an
  extra blank trailing page.
- In print, each `.slide-canvas` returns to fixed `1440px × 810px` with
  `transform: scale(1.0666666667)` (`transform-origin: top left`, `!important`) regardless of
  viewport width, and inner scroll containers show full diagrams without scrollbars.
- Add a `.print-only` class (`display: none` on screen, `display: block !important` in print) to
  reveal quiz correct-answer keys and any essential static summary that screen-only controls
  otherwise provide. Set `print-color-adjust: exact` on body so indigo/emerald/amber fills print
  faithfully.

## Quality constraints

- No console errors, uncaught promise rejections, failed asset requests, or horizontal page overflow
  at 1440×900, 768×1024, or 390×844.
- Internal anchor links use real section hashes (such as `href="#lab-pack"`), never bare `./` links.
- Keep slide content within the 16:9 frame on desktop with comfortable breathing room — verify every
  slide at 1440×900 with nothing clipped below the bottom of the card.
