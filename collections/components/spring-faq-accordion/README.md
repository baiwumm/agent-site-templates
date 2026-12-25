# Kilnfolk — Spring Ticket FAQ Accordion

A tear-off ticket FAQ accordion staged on a dark kiln-green pottery workbench for **Kilnfolk**, a
fictional ceramics studio. Instead of a single boxed SaaS card, each question is its own paper
"kiln ticket" (`K-01`–`K-06`) with a perforated stub column, mini barcode, category tag and a
circular chevron badge that flips open into a two-part answer panel (kiln spec card + prose).

- **Concept:** Kilnfolk Studio firing & booking guide — wheel classes, bisque/glaze schedules, glaze
  testing, kiln care and pickup/shipping.
- **Default state:** category `All tickets` active, first ticket `K-01` open, multi-open mode,
  `Glide` spring preset, stamp-click sound on.
- **Editable copy:** all strings, Q&A entries, categories, control labels and document metadata live
  in `src/content.ts`.

## What it is for

- Studio, workshop, class-booking or craft brand pages that want a tactile FAQ without a generic
  white SaaS accordion card.
- Demonstrating a true `requestAnimationFrame` damped harmonic spring height (measured with
  `ResizeObserver`, resting at `height: auto`) rather than fixed CSS height transitions.
- Shipping a self-contained React component: the **Code** drawer concatenates the actual `.tsx` /
  `.ts` source files into one copyable TSX file with a single import header.

## Stage and components

| Area | Contents | Key interactions |
| --- | --- | --- |
| Kiln bench stage (`App.tsx`) | Full-bleed `#20261F` background with a subtle 1px radial dot grid (22px pitch), centered `max-w-168` accordion, `pt-8 pb-28` mobile / `sm:pt-10 sm:pb-24` desktop reserving bottom clearance for the corner chrome capsule so all six tickets sit above it | Pure CSS background, zero image or external network requests; no horizontal overflow at 390px |
| Kiln control header | Rounded `bg-[#232C25]` header card: `Flame` eyebrow pill + `CONE 04` badge, Space Grotesk `<h1>` and subtitle, live count pill (`{visible} tickets · {open} open`), category pill row (`All tickets`, `Booking`, `Firing`, `Glazing`, `Pickup`, each with item count) plus a `Pull all open` / `Stack closed` bulk button | Category pills use `aria-pressed`; active pill uses terracotta `#E07648` with dark ink `#1B221D` (≥5:1 contrast); bulk button is disabled with `title` and `aria-describedby` hint in single-open mode |
| Ticket rows (`K-01`–`K-06`) | Independent rounded paper cards (`#F6F0E3`, open `#FBF5E7` with `#C4572F` border) with a 56–64px left stub column (`ticketCode` + CSS barcode bars, dashed tear line), question, category chip and circular `ChevronDown` badge (turns terracotta and rotates 180° when open) | Native `<button>` with `aria-expanded` and `aria-controls`; `ArrowUp`/`ArrowDown` move focus across visible tickets, `Home`/`End` jump to first/last visible; answer panel is `role="region"` labelled by its trigger and `inert` while closed |
| Expanded ticket body | Two-column flex row on ≥sm (stacks on mobile): left kiln spec card (`specLabel` mono kicker + `specValue` in Space Grotesk) aligned with the question text via `sm:pl-19`, right answer paragraph | Height animates via `SpringHeight` with optional `40ms × index` cascade delays during bulk-open; resting height is `auto` so wrapping and font swaps never clip |
| Corner chrome (`StageCornerChrome.tsx`) | Fixed `bottom-4 right-4` capsule carrying `data-stage-chrome`, with mute toggle, `Controls` and `Code` triggers | Mute uses `aria-pressed` and swaps `Volume2`/`VolumeX`; `Escape` or outside pointerdown closes popovers and returns focus to the opening trigger |
| Controls popover (`ControlsPopover.tsx`) | Expansion Mode (`Multi-open` / `Single-open`), Spring Feel (`Glide 240/26`, `Crisp 380/32`, `Weighted 150/22`) and `Reset tickets` | Single-open keeps the first open ticket in document order and disables the bulk button; Reset restores multi-open, `Glide`, `All tickets`, `K-01` open |
| Code drawer (`CodeDrawer.tsx`, `lib/exportTsx.ts`) | Right-edge slide-over panel showing `TicketFaqAccordion.tsx` assembled live from `?raw` sources | Copies with `navigator.clipboard` (with fallback) and shows `Copied TSX`; exported code matches the component verbatim and imports only React + `ChevronDown`, `ChevronsDownUp`, `ChevronsUpDown`, `Flame` |

## Filtering and expansion semantics

- Category pills filter by `item.category` against `copy.categories` (plus any extra category found
  in `items` not listed in `copy.categories`, and `All tickets`). Filter counts show total items per
  category regardless of open state.
- Open state is stored by item `id`, so switching categories does not destroy which tickets were
  open; the header count reflects the currently visible tickets.
- **Bulk open** expands every visible closed ticket with a staggered `index × 40ms` delay (`Pull all
  open` becomes `Stack closed` once all visible tickets are open, which closes them immediately and
  lets each spring settle independently).
- In **single-open** mode the bulk button stays visible but natively `disabled` with `Pull all open`
  wording, `title` and hidden description `Bulk expand is unavailable in single-open mode.`, and
  plays no sound when a forced click is attempted.

## Stack

- Vite 8 (`base: './'`, sourcemaps off), React 19, TypeScript strict (`tsc --noEmit && vite build`).
- Tailwind CSS 4 via `@tailwindcss/vite`; font stacks declared in `@theme` in `src/index.css`
  (`--font-serif` maps Space Grotesk for display headings).
- Self-hosted Fontsource fonts imported in `src/main.tsx`: `@fontsource/space-grotesk` (500/600/700),
  `@fontsource/inter` (400/500/600), `@fontsource/jetbrains-mono` (400/500).
- `lucide-react` (ISC). Component uses `Flame`, `ChevronDown`, `ChevronsDownUp`, `ChevronsUpDown`;
  stage chrome uses `SlidersHorizontal`, `Volume2`, `VolumeX`, `Code2`, `X`, `Copy`, `Check`,
  `RotateCcw`.

## Design tokens

| Token | Value | Usage |
| --- | --- | --- |
| Kiln bench | `#20261F` | Page/stage ground, dot-grid base |
| Kiln control panel | `#232C25` | Header card background, empty-state CTA |
| Panel surface / line | `#2C3830` / `#3B4A40` | Inactive filter pills and borders |
| Ticket paper | `#F6F0E3` | Closed ticket surface |
| Ticket open paper | `#FBF5E7` | Expanded ticket surface |
| Ticket stub wash | `#EFE7D6` / `#F5E7D1` | Closed / open perforated stub column |
| Warm ink | `#1F261F` | Question text on tickets |
| Body prose | `#3B4238` | Answer copy on tickets |
| Kiln terracotta | `#C4572F` | Open ticket border, open badge fill, focus ring, brand mark |
| Soft kiln orange | `#E07648` | Active category pill fill (with `#1B221D` text) |

## Run it

Requires Node.js 20.19+ or 22.12+ and npm.

```bash
cd collections/components/spring-faq-accordion
npm install
npm run build    # tsc --noEmit + vite build to dist/
```

From the repository root:

```bash
npm run sync
npm run validate
npm run build -- --slug components/spring-faq-accordion
npm run screenshot -- --slug components/spring-faq-accordion
npm run screenshot -- --slug components/spring-faq-accordion --check --verify-preview
npm run check:gallery
```

## Accessibility

- `<main>` stage landmark, `<section>` labelled by its `<h1>`, `<h3>` ticket triggers and
  `role="region"` answer panels with `aria-labelledby`.
- Visible focus rings on dark header controls (light orange ring with dark offset) and on light
  tickets (inset terracotta ring). Trigger, pill and bulk buttons meet ≥36px pill / ≥44px row height
  targets.
- Closed panels use `inert` and `aria-hidden` through `SpringHeight`; count pill uses
  `aria-live="polite"`.
- `prefers-reduced-motion: reduce` snaps `SpringHeight` instantly, disables the chevron rotation
  transition and popover entrance animation; audio and filtering remain available.
- Web Audio `AudioContext` is created/resumed only inside user gesture handlers; muted or unsupported
  browsers never throw.

## Build history

- **2026-12-24 — initial build (historical record).** Topic and high-level direction came from a
  prompt on the commercial template gallery VibeFather (CC BY-NC 4.0); that prompt was never stored,
  translated or paraphrased in this repository, and the item was recorded as `inspired-by` with its
  source URL. That initial build used a `Vellum Cloud` SaaS concept (billing, SSO, export, SLA Q&A),
  a single warm-ivory card on a `#F6F3EC` stage, Fraunces serif headings, a keyword search input with
  `<mark>` highlighting, plus/minus hairline glyphs (`PlusMinusGlyph.tsx`), and a `data-vf-stage-chrome`
  wrapper attribute.
- **2026-12-25 — full original redesign (current `source.type: "original"`).** Rebuilt from a fresh
  self-authored studio brief into a new concept and visual system: fictional pottery studio
  **Kilnfolk** with six all-new ceramics Q&A entries replacing every SaaS question and answer; dark
  kiln-green dot-grid stage and dark kiln-control header replacing the flat warm-ivory card; tear-off
  ticket rows with stub codes and barcodes replacing numbered hairline rows; category pill filtering
  replacing keyword text search and highlight marks; two-column spec-card + prose panels replacing a
  single indented answer block; circular rotating `ChevronDown` badges replacing `PlusMinusGlyph`
  (file removed); Space Grotesk replacing Fraunces (font package swapped); new kiln-ticket favicon;
  `data-stage-chrome` replacing `data-vf-stage-chrome`. All VibeFather references and links were
  removed from the item, `source` changed to `{ "type": "original" }` (no `url`), `CREDITS.md` (which
  documented the old inspiration link) removed, `prompt.md` rewritten as a pure original brief for
  this build, and `preview.webp` re-captured. Reusable MIT engineering primitives written for this
  repository (`SpringHeight` spring integrator, `useReducedMotion`, `paperAudio` synthesis,
  `?raw` code export) were retained and wired into the new design.

## Assets and licensing

- Template code, copy, SVG favicon and ticket geometry: MIT, original to this repository.
- Fonts: Space Grotesk, Inter, JetBrains Mono via Fontsource (SIL Open Font License 1.1).
- Icons: `lucide-react` (ISC). Details in [ASSETS.md](ASSETS.md).

## Known limits

- `SpringHeight` animates measured panel height per frame while springing; on very low-end devices
  prefer `prefers-reduced-motion: reduce` or fewer simultaneously animating tickets.
- Category filtering narrows by predefined categories rather than free-text keyword search (by
  design for the kiln-ticket bench metaphor).
- Web Audio starts only after a pointer or keyboard gesture; hardened browsers that block audio
  leave the visual interaction unaffected.
- The standalone TSX exported from Code expects `lucide-react` and Tailwind CSS 4 and intentionally
  omits the stage corner chrome (Controls/Code capsule) from its own markup.
