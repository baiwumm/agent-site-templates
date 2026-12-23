# SystemsGuild — Interactive Engineering Workshop Deck

A classroom-ready, 12-slide 16:9 interactive workshop deck for **SystemsGuild — _Resilient APIs &
Distributed Reliability_**, led by **Priya Nair · Principal Engineer**. It pairs a crisp
blueprint-instructional visual system with real classroom interactions: two clickable knowledge-check
polls with simulated room votes and per-option explanations, a deterministic reliability trade-off
simulator, a breakout countdown clock that keeps ticking while the instructor moves between slides,
an instructor facilitation drawer with a live session clock, a 4×3 slide overview grid, and a clean
one-slide-per-page 16:9 PDF handout export.

## What it is for

- Staff engineers, developer advocates, corporate trainers, university lecturers, and bootcamp
  instructors running live reliability or systems-design workshops.
- Teams that want a self-contained deck (no backend, no external API calls, self-hosted fonts) that
  works projected in a classroom, shared on a tablet, or printed as participant handouts.
- Customizers who want to swap the brand, course title, instructor, contact email, quiz questions, or
  facilitation notes in one place (`src/content.ts`).

## Slide plan and interactions

| # | Slide | Highlights & interactions |
| --- | --- | --- |
| 01 | Workshop Title & Learning Objectives | Blueprint-grid cover with brand monogram, 3-hour agenda badge, chip topics, 4 numbered outcomes and instructor card |
| 02 | Session Agenda & Live Lab Rules | Four timed modules totaling 180 minutes (Foundations 45m, Failure Modes 40m, Hands-On Breakout 50m, Production Checklist 45m), live elapsed-time cursor, click-to-jump module buttons, lab rules rail |
| 03 | Anatomy of a Resilient API Request | Code-drawn SVG request lifecycle (Edge → Rate Limiter → Idempotency Key → Worker → Store), clickable stages that update an inspector, and three guardrail principles |
| 04 | Knowledge Check #1: Retry Storms | Four-option poll with simulated room vote bars (your vote nudges the tally live), per-option diagnostic feedback, "Reveal rationale" callout with answer key and retry budget math, and Reset |
| 05 | Idempotency & Exactly-Once Semantics | Side-by-side SVG sequence diagrams comparing Naive Retry (timeout after commit, duplicate charge) with Idempotent Ledger (duplicate suppressed, stored result replayed) |
| 06 | Architecture Trade-Off Simulator | Toggle Synchronous Direct, Async Queue Buffer, and Adaptive Circuit Breaker while sweeping Traffic Spike 1×–10× (slider + quick presets); SVG arc gauges for P99 latency, error rate, and queue depth plus an offered-vs-served trace chart respond in real time |
| 07 | Timed Breakout Exercise | Real in-slide countdown with 5m / 10m / 15m presets, Start / Pause / Reset, an SVG progress ring, end-of-round cue, and a 3-step partner design prompt |
| 08 | Common Pitfalls & Anti-Patterns | Four high-signal failure/fix card pairs: Unbounded Retries, Missing Timeouts, Shared Pools, Blind Caches |
| 09 | Knowledge Check #2: Half-Open Probing | Independent second poll on circuit-breaker half-open behavior with its own vote tally, per-option feedback, and rationale reveal |
| 10 | Observability Golden Signals | Latency, Traffic, Errors, and Saturation cards with sparklines, SLO targets and burn alerts, plus an SLO error-budget SVG bar for a 43.2 min/month budget |
| 11 | Production Readiness Cheat-Sheet | Compact 8-point checklist grid (click items to toggle completion state and progress), formatted cleanly for printing |
| 12 | Closing Q&A, Lab Repo & Takeaways | Contact email with one-click copy and `mailto:` link, downloadable Markdown lab pack modal (starter repo README, adapter interface, runbook skeleton, 3 post-lab tasks), and prominent "Print Takeaway Handout PDF" button |

## Presentation controls

- **Keyboard**: `←` / `→` (and `PageUp` / `PageDown`) step through slides; `Space` advances
  (`Shift+Space` goes back); `Home` / `End` jump to first / last slide; `G` opens or closes the
  4×3 overview grid; `N` opens or closes the instructor facilitation drawer (notes, session clock,
  and 180-minute pacing bar); `F` toggles fullscreen; `Esc` closes any open overlay. After a mouse
  click on a progress segment, option, or mode button, focus is released so a Spacebar clicker still
  advances slides; keyboard-Tabbed focus is preserved for native button activation.
- **Touch**: horizontal swipe on the stage moves between slides; wide SVG diagrams scroll
  horizontally inside their own containers (`data-no-swipe`) without accidentally changing slides.
- **Chrome**: top instructor bar with brand, live session clock and shortcut buttons; bottom bar with
  previous/next buttons, 12 clickable progress segments, `01/12` counter, and an indigo progress rail.
- **State across slides**: all 12 slides stay mounted in the DOM (inactive slides are hidden with
  `display: none`), so the breakout countdown keeps running while you jump elsewhere and every
  handout page renders when printing.
- **Responsive layout**: `≥1024px` uses a centered 1440×810 logical 16:9 canvas scaled uniformly into
  the available stage area; `<1024px` switches to a flowing, touch-friendly single-column card layout.

## Stack

- React 19 + TypeScript 7 (strict), Vite 8 with `base: './'`, `sourcemap: false`, and a small
  `transformIndexHtml` plugin that writes `<title>` and meta description from `src/content.ts`.
- Tailwind CSS 4 via `@tailwindcss/vite` (CSS-first `@theme` tokens in `src/index.css`), plus a small
  set of unlayered structural classes for the fixed 16:9 canvas, desktop grids, and print overrides.
- `lucide-react` 1.x icons; Space Grotesk (500/600/700), Inter (400/500/600), and JetBrains Mono
  (400/500/600) self-hosted via `@fontsource/*` Latin subset imports in `src/main.tsx`.
- All copy, slide metadata, quiz options and explanations, simulator physics (`computeReliability`),
  breakout prompts, pitfall pairs, golden-signal data, checklist items, facilitation notes, lab-pack
  file contents, and UI labels live in `src/content.ts`.

## Run it

Requires Node.js 20.19+ or 22.12+ (Vite 8) and npm.

From this template folder:

```bash
npm install
npm run dev       # Vite dev server
npm run build     # tsc --noEmit && vite build → static dist/
npm run preview   # serve the production build locally
```

From the repository root (automated workflow):

```bash
npm run sync          # regenerate README tables from meta.json
npm run validate      # schema, content scan, Tailwind canonical-class, license & README checks
npm run build         # clean install + build all templates into _site/
npm run screenshot -- --slug workshop-training-course-slide-deck
npm run screenshot -- --slug workshop-training-course-slide-deck --check
npm run preview       # serve _site/ at http://127.0.0.1:4173/workshop-training-course-slide-deck
```

### Printing the handout

Click **Print handout** in the top bar, **Print Takeaway Handout PDF** on slide 12, or press
`Ctrl/Cmd+P`. Print styles set `@page { size: 16in 9in; margin: 0; }` (landscape 16:9), hide all
interactive chrome/overlays via `.no-print`, show all 12 `.slide-page` sections one per page with
exact page breaks, scale the 1440×810 canvas to fill the 16in×9in page without distortion, and reveal
`.print-only` answer keys on the two quiz slides. In the browser print dialog, enable background
graphics for full blueprint colors.

## Build history

The first draft of this template was produced with a coding agent from a prompt shared on a third-party
template gallery (VibeFather, `workshop-training-course-slide-deck`). That prompt is labeled
CC BY-NC 4.0, so its text (and translations or close paraphrases of it) is **not** bundled in this
repository under the repository's licensing policy. The React implementation, brand copy, SVG
diagrams, physics model, styles, and `prompt.md` brief are original work written around the built
result. Because the prompt's own `Don'ts` section prohibited displaying a VibeFather watermark or
credit line, its conflicting credit-variable line was intentionally not rendered; the inspiration
source URL is recorded in `meta.json`, `CREDITS.md`, and this file instead.

During pre-acceptance review and polish, interactive density and layout gaps were refined (simulator
diagnostic cards, idle poll facilitator guide, pitfall watch/target tags, exact timer milestone
windows, pointer-click focus release for Spacebar clickers, and mobile single-column grid widths).
After functional acceptance sign-off, `prompt.md` was regenerated against the final accepted
implementation and `preview.webp` regenerated from the final build so the brief, screenshot, and
code stay in sync.

## Assets and licensing

- Template code and original SVG artwork: MIT (see repository root license).
- Fonts via Fontsource (`@fontsource/space-grotesk`, `@fontsource/inter`, `@fontsource/jetbrains-mono`):
  SIL Open Font License 1.1.
- Interface icons via `lucide-react`: ISC.
- Full asset inventory in `ASSETS.md` and provenance notes in `CREDITS.md`. Every figure is drawn in
  code with SVG/CSS; no photographs, stock illustrations, or third-party logos are bundled.

## Known limits

- Client-rendered only: JavaScript is required; there is no SSR or static HTML fallback.
- Simulated poll tallies start from seeded classroom baselines and are intentionally labeled as
  simulated room votes, not connected to a live voting server.
- The trade-off simulator uses a transparent deterministic teaching model (queue buffering capacity,
  drain-limited clearance, circuit-breaker thresholds and recovery windows), not a load-test
  benchmark of any specific product; it is clearly labeled as a classroom model.
- The top session clock and checklist/quiz states live in memory and reset when the page reloads;
  this keeps classroom projection state predictable and avoids cross-session leakage.
- Browser fullscreen requests can be denied by embedded iframes or strict browser policies; the deck
  ignores such rejections gracefully and keeps keyboard/pointer navigation working.
