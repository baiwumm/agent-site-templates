# Vellum Cloud — Spring Expandable FAQ Accordion

A single editorial FAQ card on a pure warm archival-paper stage, built for product designers,
SaaS founders and frontend engineers who need a calm, tactile FAQ for a pricing or landing page.
The whole page is one centered matte-ivory card (`#FCFBF8`) over an unbroken `#F6F3EC` canvas —
no navbar, marketing hero, sidebar or footer. Everything else (mute, controls, copyable code) lives
in one collapsed capsule pinned to the bottom-right corner.

- **Brand:** Vellum Cloud, a fictional workspace-publishing SaaS used across the FAQ copy.
- **Default state:** item 01 is open, the filter is empty, the card is in multi-open mode, the
  spring preset is Silk, and paper-click sound is on.
- **Everything editable lives in `src/content.ts`:** questions, answers, keywords, section labels,
  control strings and the document title/description.

## What it is for

- Dropping a production-ready FAQ accordion onto a pricing page without pulling in a component
  library or a design system.
- Demonstrating height animation driven by an actual damped spring rather than a fixed CSS
  transition, including a measured content height that follows font loading and reflow.
- An accessible, keyboard-first filtering pattern with a standalone copy of the component that can
  be lifted out of the demo stage verbatim.

## Stage and components

| Area | Contents | Key interactions |
| --- | --- | --- |
| Studio stage (`App.tsx`) | Full-bleed solid `#F6F3EC` flex stage (`min-h-dvh`, `p-3` mobile / `p-8` desktop) with one 20 px-radius card, `max-w-[660px]`, 1 px `#E4DDD0` border and a soft warm elevation shadow | Pure solid background with no gradient, texture or vignette; the card fills `calc(100vw - 24px)` on a 390 px viewport with zero horizontal overflow |
| Editorial card header | Fraunces heading, muted Inter subtitle, monospace open/matched count pill, then one toolbar row: filter input with a `Search` icon and an `X` clear button beside the `Expand All` / `Collapse All` button (`ChevronsUpDown` / `ChevronsDownUp`) | Live filtering against question, answer, category and keywords; all whitespace-separated tokens must match (case- and diacritic-insensitive); matches get a terracotta-blush `<mark>`; the count reads `{open} of {visible} open`, or `No matches`; in multi-open mode the bulk button toggles to `Collapse All` when every visible row is open, while in single-open mode it stays `Expand All` and is disabled with an explanatory hint; on mobile the count sits above the heading and the toolbar stacks |
| Five FAQ rows | Rows `01`–`05` with mono index, question, topic badge (`Billing`, `Access`, `Export`, `Publishing`, `Support`) and a 20 px hairline plus/minus glyph; each row has a `#B84A27` 3 px vertical accent bar and `#F7F3EA` wash when expanded | Native button trigger (44 px+ target): Enter/Space toggles; `ArrowUp`/`ArrowDown` move focus, `Home`/`End` jump to first/last visible row; `aria-expanded`, `aria-controls`, `role="region"` panel labelled by its trigger, `inert` on closed panels; body copy is never clipped |
| Empty filter state | Inline empty-state panel with a small search roundel, serif `No matching questions` heading, short helper copy and a `Clear filter` button | One click restores all five rows and returns focus to the input; bulk toggle is disabled with reduced opacity while nothing matches |
| Corner chrome (`StageCornerChrome.tsx`) | Outer fixed wrapper `fixed bottom-4 right-4 z-30` carrying the exact attribute **`data-vf-stage-chrome`**; inside sits the collapsed 38 px capsule (`h-9.5`, `rounded-full`, ivory/95 with `backdrop-blur-md`) holding the mute toggle, `Controls` and `Code` | Fully interactive in the live demo; mute/unmute (`aria-pressed`) swaps `Volume2`/`VolumeX` plus a sage/grey status dot; while panels are open the matching trigger is tinted terracotta; Escape closes a panel and returns focus to its trigger |
| Controls popover (`ControlsPopover.tsx`) | Archival popover (`w-[296px]`, `max-w-[calc(100vw-24px)]`, `fixed bottom-[62px] right-4 z-40`) with Expansion Mode (`Multi-open` / `Single-open`), Spring Feel (`Silk 240 / 26`, `Snappy 380 / 32`, `Editorial 150 / 22`), a one-line description per choice, and `Reset Default` | Scale-fade in 180 ms; outside pointerdown or Escape closes it; Single-open keeps the first open row in document order, opening another folds the previous one, and the card's `Expand All` button is disabled; Reset returns to multi-open + Silk + empty filter + item 01 open |
| Code drawer (`CodeDrawer.tsx`, `lib/exportTsx.ts`) | Right-edge slide-over `fixed inset-y-0 right-0 z-50 w-full max-w-[540px]` with an ivory code panel, an 88%-opacity ink backdrop, line count, and a dark `Copy TSX` button that flashes sage `Copied TSX` for 2.2 s | 240 ms slide; clicking Code opens it, Escape, the `X` or the backdrop closes it and focus returns to the Code trigger; body scroll locks while open; `<pre>` wraps long lines so nothing is clipped horizontally; the snippet is assembled from the live source files and contains only React + Lucide imports |

### Filtering and expansion semantics

- Opening starts from `openIds = ['faq-1']`; the default mode is multi-open, so a second row is
  added to the open set. Switching to single-open in Controls keeps only the first open row.
- **Expand All** opens every matching row with a staggered cascade of 35 ms per row. **Collapse
  All** closes every matching row immediately (the spring then settles each panel on its own).
  With a filter active, only matching rows are affected; open rows hidden by the filter stay open
  in state and reappear expanded when the filter is cleared.
- In single-open mode the bulk button is disabled and keeps the `Expand All` label: one answer
  open at a time makes "expand all" meaningless. Its tooltip, `aria-describedby` hint and the
  Controls helper line all explain that `Expand All` is unavailable; clicking it changes nothing
  and plays no sound. Rows still open one at a time by click or keyboard.
- Type a query and the pill becomes `{open} of {matched} open`; `No matches` replaces the count and
  the empty state replaces the list. The clear `X` inside the field is shown only while there is
  text.

## Stack

- **Vite 8.4** (Rolldown build, `base: './'`, `build.sourcemap: false`)
- **React 19.3** + **TypeScript 7.1** (`tsc --noEmit && vite build`, strict)
- **Tailwind CSS 4.3** through `@tailwindcss/vite`; design tokens and font stacks are declared in
  `@theme` inside `src/index.css`
- `lucide-react` 1.96 (ISC): `Search`, `X`, `ChevronsUpDown`, `ChevronsDownUp`,
  `SlidersHorizontal`, `Volume2`, `VolumeX`, `Code2`, `Copy`, `Check`, `RotateCcw`
- Self-hosted Fontsource packages, imported in `src/main.tsx` — zero external font requests:
  - `@fontsource/fraunces` 400 / 500 / 600
  - `@fontsource/inter` 400 / 500 / 600
  - `@fontsource/jetbrains-mono` 400 / 500

## Design tokens

| Token | Value | Usage |
| --- | --- | --- |
| Warm archival paper | `#F6F3EC` | Solid stage canvas, page background |
| Matte ivory folio | `#FCFBF8` | Card surface, chrome capsule, filter focus, drawer surface |
| Soft linen wash | `#F7F3EA` | Expanded row wash, filter well, hover fill, inactive count pill |
| Warm limestone rule | `#E4DDD0` | Card/chrome hairlines, row dividers, control borders |
| Espresso editorial ink | `#1E1B18` | Heading, questions, active controls, primary copy button |
| Muted umber ink | `#5E574E` | Answer prose, subtitle, secondary metadata |
| Burnt sienna accent | `#B84A27` | Active accent rule, open glyph, focus ring, matched term highlight/badge |
| Terracotta blush | `#F3E4DC` | Open-row category badge, `<mark>` highlight, active preset row |
| Archival stone index | `#8B8276` | Row indices, closed glyph, search/muted icons, empty-state chrome |
| Botanical sage confirm | `#2E6F56` | `Copied TSX` confirmation, live audio status dot |

Type: Fraunces for the card heading; Inter for questions, answers, filter and controls; JetBrains
Mono for the `01`–`05` indices, count pill, category badges and code.

## Physics and motion

- **`SpringHeight`** measures an inner wrapper with `ResizeObserver` and interpolates the outer
  height in `requestAnimationFrame` with a damped harmonic spring
  (`acceleration = -k·(height − target) − c·velocity`). Presets: `silk` 240/26, `snappy` 380/32,
  `editorial` 150/22. Frame delta is clamped to 32 ms; integration uses substeps of at most 8 ms.
  The loop stops once distance `< 0.35 px` and velocity `< 3 px/s`. In the open resting state the
  height is `auto`, so wrapping, zoom and late font swaps can never clip the last line; the
  `ResizeObserver` retargets the spring when an open panel changes height.
- Opening and closing share one normalized progress value: opacity runs 0→1 and the panel lifts
  `translateY(8px → 0)`. Opening also carries the animating content slightly; the final resting
  transform is zero.
- **Bulk cascade:** in multi-open mode, when Expand All opens several rows, each newly opened row receives a
  `delayMs` of `index × 35` before its spring starts; collapse and ordinary row toggles start
  immediately.
- **`PlusMinusGlyph`:** a 20 px SVG with 1.5 px strokes. The horizontal line is fixed; the
  vertical line sits in a group that rotates 90° while the line itself scales its Y length to 0,
  folding into the horizontal bar. 260 ms `cubic-bezier(0.22, 1, 0.36, 1)`; colour morphs from
  stone to burnt sienna via the parent `currentColor`.
- **Accent rule:** 3 px, always rounded on both ends, centered origin; `scale-y-0` → `scale-y-100`
  in 240 ms `cubic-bezier(0.22, 1, 0.36, 1)`; the row wash transitions over 200 ms.
- **Reduced motion:** the hook reads `prefers-reduced-motion: reduce` on first render and listens
  for live changes. With it on, `SpringHeight` snaps to `auto`/`0` with no transition, the
  accent rule and glyph skip transforms, the popover animation is disabled and the drawer
  backdrop/slide use `motion-reduce:transition-none`. Audio and filtering still work.

## Paper-click audio (`src/lib/paperAudio.ts`)

Pure Web Audio API, no files and no network. The `AudioContext` is constructed lazily and is only
created/resumed from real gesture handlers: pointer/key capture on the card, the accordion toggle
handlers, and the corner mute button when it is being switched on. Nothing is created at import
time.

| Gesture | Synthesis |
| --- | --- |
| Expand | 18 ms band-passed pink/white noise grain around 2.4 kHz plus a small 520 Hz sine tap (decays over 0.07 s) |
| Collapse | Darker grain around 2.1 kHz, quieter, plus a 390 Hz tap with a longer 0.095 s decay |
| Expand All | Two slightly different noise grains 42 ms apart with a 470 Hz tap — the double-leaf rustle |
| Collapse All | The same two-grain idea, warmer and lower, grains 48 ms apart with a 390 Hz tap |

Noise comes from a short looping pink-noise buffer generated once at first unlock; each grain reads
a random offset. Muting stops all scheduling and unmuting resumes the context inside the click.

## Code map

| File | Role |
| --- | --- |
| `src/content.ts` | Brand, document metadata, five FAQ items (id, index, category, question, answer, keywords) and every chrome/controls/code label |
| `src/types/faq.ts` | `SpringPreset`, `ExpansionMode`, `FaqItem`, `FaqCopy` types |
| `src/components/SpringFaqAccordion.tsx` | The card: header, filter, bulk toggle, list, keyboard navigation, highlight helper, empty state and focus behaviour; decoupled from the stage chrome |
| `src/components/SpringHeight.tsx` | `ResizeObserver` + rAF spring height controller with presets, cascade delay, reduced-motion snap, `inert`/`aria-hidden` while closed |
| `src/components/PlusMinusGlyph.tsx` | 20 px geometric plus/minus SVG with the rotating/contracting vertical hairline |
| `src/components/StageCornerChrome.tsx` | Fixed `bottom-4 right-4` chrome on the outer `data-vf-stage-chrome` wrapper, panel state, Escape and outside-click handling |
| `src/components/ControlsPopover.tsx` | Expansion mode, spring feel presets and reset |
| `src/components/CodeDrawer.tsx` | Accessible slide-over with the copy-ready TSX, clipboard fallback and copy feedback |
| `src/lib/paperAudio.ts` | Gesture-gated Web Audio synthesis for the four paper gestures |
| `src/lib/exportTsx.ts` | Concatenates verbatim `?raw` sources into one standalone `SpringFaqAccordion.tsx` (strips module imports, prepends a single React/Lucide import block) |
| `src/hooks/useReducedMotion.ts` | Reactive `prefers-reduced-motion` hook |
| `src/App.tsx` | Composes the stage, card state (mode, preset, sound, reset token) and corner chrome |
| `src/main.tsx` | Font imports, `index.css`, React root in `StrictMode` |
| `src/index.css` | Tailwind import, `@theme` font stacks, page chrome reset, popover keyframe, code scrollbar styling |
| `vite.config.ts` | React + Tailwind plugins, relative base, sourcemaps off, document title/description from `src/content.ts` |

### Copy-ready TSX

The Code drawer ships the real implementation, not a hand-written summary. `lib/exportTsx.ts`
imports the types, audio, reduced-motion hook, `SpringHeight`, `PlusMinusGlyph` and
`SpringFaqAccordion` with `?raw`, removes their top-level `import` statements and prefixes one React
import (including the hooks and `AriaRole`/`CSSProperties`/`ReactNode` types) plus the Lucide
icons. The result is written to the drawer, copied by `navigator.clipboard.writeText` with a
`textarea` + `execCommand` fallback, and has been checked against `tsc --strict` as a standalone
module. It has no dependency on the stage chrome, `content.ts` or CSS beyond Tailwind utilities.

## Run it

Requires Node.js 20.19+ or 22.12+ and npm.

```bash
cd templates/spring-faq-accordion
npm install
npm run dev      # Vite dev server
npm run build    # tsc --noEmit + vite production build into dist/
npm run preview  # serve dist/ locally
```

From the repository root:

```bash
npm run validate
npm run build -- --slug spring-faq-accordion
npm run screenshot -- --slug spring-faq-accordion
npm run screenshot -- --slug spring-faq-accordion --check
npm run preview
```

## Accessibility

- One `<main>` landmark, a card `<section>` labelled by its `<h1>`, question triggers wrapped in
  `<h3>`, and a labelled `role="region"` panel per answer.
- Every interactive element has a visible `focus-visible` ring in the burnt-sienna accent (30–55%
  ring, with offset on the primary buttons). Triggers, filter clear, bulk toggle, chrome triggers
  and `Clear filter` all have a ≥44 px touch height.
- Opened/closed panels toggle `aria-expanded` on the trigger and `inert` + `aria-hidden` on the
  panel; the count pill and `Copy TSX` label use live regions.
- Icon-only buttons (mute, filter clear, popover close, drawer close) have explicit `aria-label`s;
  all decorative SVG/icons are `aria-hidden`.
- Escape closes the controls popover and code drawer and returns focus to the opening trigger.
  Outside pointerdown closes the popover. The drawer locks body scroll and sets `aria-modal`.

## Build history

- **2026-12-24 — initial build.** The topic and high-level direction came from a prompt on a
  third-party commercial template gallery (`https://vibefather.ai/t/spring-expandable-faq-accordion`,
  CC BY-NC 4.0). Following this repository's [licensing policy](../../../docs/licensing.md), that
  prompt is **not** stored here in original, translated or paraphrased form; `meta.json` declares
  `source.type: "inspired-by"` with its URL rather than `original`.
- **Independent implementation.** The fictional brand (`Vellum Cloud`), all five question/answer
  pairs, the complete visual system, `SpringHeight` integrator, audio synthesis parameters,
  clipboard code-export pipeline, labels and `prompt.md` were written fresh for this MIT
  repository.
- **Stack choice.** Vite 8 with the Rolldown pipeline, React 19, TypeScript 7 and Tailwind CSS 4
  via `@tailwindcss/vite`, with Fontsource packages for Fraunces, Inter and JetBrains Mono.
- **Integration hook.** The corner chrome keeps the brief's exact `data-vf-stage-chrome` attribute
  on its outer fixed wrapper so a gallery can hide the capsule in thumbnails while it stays
  interactive in the live demo. Its own close buttons still work.
- **Pre-acceptance polish.** After checking at 1440 / 768 / 390 and with reduced motion:
  - the code `<pre>` now wraps long lines (`whitespace-pre-wrap wrap-anywhere`) and export section
    rules were shortened to 60 characters so they fit without an orphaned dash line;
  - mobile card padding was tightened to 18 px while desktop keeps 28 px header and row insets;
  - reduced-motion transitions were added to the drawer and backdrop, and the mute status dot was
    repositioned inside the icon button;
  - the accent rule got both ends rounded to match the 3 px rounded cap spec;
  - the code drawer's left shadow is applied only while open, so the off-screen drawer no longer
    bleeds a dark gradient onto the right paper edge of the otherwise solid stage;
  - arbitrary spacing values with an exact Tailwind equivalent were replaced with canonical
    utilities (`max-w-165`, `max-w-135`, `w-74`, `w-0.75`, `size-3.75`, `py-4.5`, `bottom-15.5`,
    `right-1.75`, `top-1.75`) so the repository validator passes without exceptions.
- **Review revision — single-open bulk button.** During acceptance review the user asked that
  `Expand All` be non-clickable in Single-open mode. The bulk control is now disabled whenever
  `expansionMode === 'single'`, keeps its `Expand All` label, exposes the hint “Expand All is
  unavailable in single-open mode.” through `title` and `aria-describedby`, and ignores handler
  calls without playing a sound. The Controls helper line mentions the disabled bulk button, and
  the copied TSX from the Code drawer contains the same guard because it is built from source.
  Browser acceptance checks confirmed the native disabled state with zero, one, and swapped rows,
  the tooltip and hidden description, no action on forced clicks, Reset restoring multi-open, and
  the updated copied snippet.
- **Prompt revision.** After the final visual and interaction pass, `prompt.md` was rewritten from
  the shipped implementation and its acceptance checks (including the single-open bulk-button
  revision), so it describes this build rather than an earlier draft. `preview.webp` is captured
  from the same final build by `npm run screenshot`.

## Assets and licensing

- Template code and copy: MIT (`meta.json` → `"license": "MIT"`), consistent with the repository
  root licence.
- Fonts: `@fontsource/fraunces`, `@fontsource/inter`, `@fontsource/jetbrains-mono` — SIL Open Font
  License 1.1, self-hosted from `node_modules` into the bundle.
- Icons: `lucide-react` — ISC.
- Audio: entirely synthesized with the Web Audio API; there are no audio files.
- No photographs, illustrations, raster images, external fonts, CDN links, analytics or backend.
  See [CREDITS.md](CREDITS.md) and [ASSETS.md](ASSETS.md).

## Known limits

- The spring animates the panel's `height` (plus opacity and a subtle transform); this is
  intentional for smooth measured content height, but on very low-end devices height animation
  triggers layout every frame. Reduced motion snaps immediately and is the recommended fallback.
- Web Audio only starts after a pointer or keyboard gesture by browser policy. Until the first
  gesture the stage is intentionally silent; if the browser blocks `AudioContext`, the card still
  works and no error is shown.
- In single-open mode, filtering to rows that do not include the open item can leave that hidden
  item as the remembered open row; opening a visible row replaces it. This is by design (state is
  not destroyed by a query) but may surprise someone expecting the question to re-open on clear.
- The exported component intentionally has no built-in controls popover, stage chrome, persistence
  or external state management: consumers pass `items`, `copy` and optionally `expansionMode`,
  `preset`, `soundEnabled`, `resetToken` and `className`. Copy itself is data, so swapping the
  brand only touches `content.ts`.
- Clipboard writes from the code drawer may be refused by hardened browser profiles; the drawer
  falls back to a hidden `textarea` copy and shows `Copy unavailable` if both fail. The code is
  always selectable from the `<pre>`.
