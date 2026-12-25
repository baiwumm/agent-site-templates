# Reproducible brief — Vellum Cloud Spring Expandable FAQ Accordion

> Written from the final accepted implementation for this MIT repository. It is a fresh brief,
> not a transcript: the original source prompt is not reproduced, translated or paraphrased here.
> Another agent should be able to rebuild the shipped template from this document alone.

## 1. Outcome and audience

Build a single-screen, gallery-quality FAQ card for a fictional editorial SaaS workspace called
**Vellum Cloud**. The page is a pure studio specimen: an endless warm archival-paper backdrop
(`#F6F3EC`) with one centered matte-ivory card. There are no navigation bars, marketing headlines,
sidebars, page footers, credit badges or logos outside the card. The card is the hero.

Audience: product designers, SaaS founders and frontend engineers evaluating a ready-to-lift FAQ
accordion for pricing or landing pages. They should read, within the first second, calm editorial
typography, a clearly expanded first question and restrained motion; on interaction they should
notice measured spring physics, a crisp plus-to-minus morph, live filtering, and quiet tactile
audio.

The delivered template must be an original implementation: new brand, five original Q&A entries,
new copy, original physics/audio/export code, and no raster imagery. Declare
`source.type: "inspired-by"` and the inspiration URL in `meta.json`, but never commit a
third-party prompt or screenshots.

## 2. Project shape and build

- Vite 8 + React 19 + TypeScript 7 (strict, `tsc --noEmit && vite build`) + Tailwind CSS 4 via
  `@tailwindcss/vite`, plus `lucide-react`.
- `vite.config.ts`: `base: './'`, `plugins: [react(), tailwindcss()]`,
  `build: { sourcemap: false, outDir: 'dist' }`. A tiny `transformIndexHtml` plugin injects
  `content.meta.title` and `content.meta.description` into the HTML placeholders.
- Package scripts: `dev` → vite, `build` → `tsc --noEmit && vite build`, `preview` → vite preview.
  Commit `package-lock.json`; never commit `node_modules/`, `dist/` or logs.
- Import self-hosted font CSS in `src/main.tsx`: Fraunces 400/500/600, Inter 400/500/600,
  JetBrains Mono 400/500 from `@fontsource/*`. No CDN, no external URL at runtime, no raster or
  audio assets, no backend, analytics or network calls.
- Suggested modules:
  `src/content.ts`, `src/types/faq.ts`, `src/lib/paperAudio.ts`, `src/lib/exportTsx.ts`,
  `src/hooks/useReducedMotion.ts`, `src/components/SpringHeight.tsx`,
  `src/components/PlusMinusGlyph.tsx`, `src/components/SpringFaqAccordion.tsx`,
  `src/components/StageCornerChrome.tsx`, `src/components/ControlsPopover.tsx`,
  `src/components/CodeDrawer.tsx`, `src/App.tsx`, `src/main.tsx`, `src/index.css`.
- `index.html` contains an empty `<title></title>` and an empty description meta tag that the Vite
  plugin fills. Add a small original SVG favicon; no other assets are needed.
- Font stacks live in Tailwind's `@theme`: `--font-serif` Fraunces (with graceful local serif
  fallbacks), `--font-sans` Inter, `--font-mono` JetBrains Mono. Base CSS makes `html`/`body`
  `#F6F3EC`, hides horizontal overflow, and enables antialiased text.

## 3. Content (all in `src/content.ts`, keyed by section)

Export a `content` object and typed `FaqItem[]` / `FaqCopy`. The component receives items and copy
as props and contains no literal FAQ copy.

- Document title: `Vellum Cloud — Frequently Asked Questions`.
- Card heading: `Frequently Asked Questions`.
- Subtitle: `Pricing clarity, workspace permissions, and data portability`.
- Filter placeholder: `Filter questions...`; the field has an accessible label such as
  “Filter frequently asked questions”.
- Empty state: `No matching questions`, helper text inviting a shorter phrase or clearing the
  filter, and a `Clear filter` button.
- Bulk labels: `Expand All` / `Collapse All`. Count templates: `{open} of {total} open`; empty
  count: `No matches`. Single-mode hint (`copy.singleModeHint`): “Expand All is unavailable in
  single-open mode.” The single-open Controls helper reads: “Opening an answer folds the previous
  one away. Expand All is disabled.”
- Five rows, ids `faq-1` … `faq-5`, indices `01` … `05`, categories `Billing`, `Access`, `Export`,
  `Publishing`, `Support`:

| # | Question | Answer substance (write ~3–5 sentences, 55–70 words) | Keywords to include |
| --- | --- | --- | --- |
| 01 | How does seat-based billing handle seasonal team changes? | Seats metered by the day; a three-week contractor is billed only for those days; removing a seat credits the unused balance on the next statement; admins can set a usage notice and a hard ceiling that pauses metered work for approval. | seat billing, seasonal teams, contractor, proration, credit, usage notice, spending ceiling, overages |
| 02 | Can we enforce SSO and role-scoped review approvals? | SAML 2.0 and OIDC SSO, optionally mandatory for every role; approval scope by team, client folder or campaign; a second approver for sensitive changes; SCIM keeps membership aligned and removes access when a role closes. | single sign-on, sso, saml, oidc, scim, roles, permissions, review approvals, rbac |
| 03 | How clean is full workspace export if we ever migrate? | One archive with originals, folder hierarchy, comments, approval history and a JSON manifest with stable IDs; Markdown and CSV copies too; large exports prepared in the background; download link valid for seven days; no proprietary lock-in. | data export, migration, portability, workspace backup, json manifest, csv, markdown, download, offboarding |
| 04 | Do staging previews support password gates and custom domains? | Each preview branch gets a shareable address with optional passphrase and expiry; custom preview domain; access limited by a client email-domain allowlist; promote the reviewed build to a numbered release; rollback repoints live without rebuilding. | staging, preview, password gate, passphrase, custom domain, versioned publish, rollback, release, environments |
| 05 | What uptime guarantee and direct support response do we receive? | 99.9% monthly uptime commitment with service credits tied to the affected period; severity-one incidents pull in an on-call engineer within 15 minutes with written updates every 30 minutes; other questions go to `hello@vellumcloud.example`, routine replies within one business day. | uptime, sla, support, response time, service credits, incident, on-call, email |

Hard copy rules:

- Never display a calendar year or absolute date anywhere in the UI or answers.
- Invent the brand, do not mention real SaaS companies or trademarks.
- Mention the support address only in answer 05; it is a fictional `.example` domain.
- Do not render a “Template by VibeFather” or similar credit link in the page or chrome.
- Chrome labels live in content too: mute/unmute titles, `Controls`, `Code`, expansion-mode
  labels, preset names/notes/physics readouts, `Reset Default`, code drawer strings such as
  `Copy-ready TSX`, `SpringFaqAccordion.tsx`, `Copy TSX`, `Copied TSX`, `Copy unavailable`,
  `Close code drawer`, `Close controls`, `Expansion Mode`, `Spring Feel`.

## 4. Visual tokens

| Token | Hex | Where |
| --- | --- | --- |
| Warm archival paper | `#F6F3EC` | Whole stage and `html`/`body` — one uniform solid fill with no gradient, texture, border or vignette |
| Matte ivory folio | `#FCFBF8` | Card, focused filter, chrome capsule base, popover, drawer, code buttons |
| Soft linen wash | `#F7F3EA` | Expanded row tint, filter input well, hover fills, count pill background |
| Warm limestone rule | `#E4DDD0` | 1 px card border, row dividers, input/chrome borders, drawer hairline |
| Espresso editorial ink | `#1E1B18` | Heading, question titles, active text, primary copy button surface |
| Muted umber ink | `#5E574E` | Answer prose, subtitle, inactive controls and metadata |
| Burnt sienna accent | `#B84A27` | Active 3 px rule, open glyph + open index, focus rings, highlighted query terms |
| Terracotta blush | `#F3E4DC` | Expanded-row category badge, `<mark>` background, active preset row |
| Archival stone index | `#8B8276` | `01`–`05`, closed glyph, search and close icons, muted metadata |
| Botanical sage confirm | `#2E6F56` | `Copied TSX` state, audio-on dot |

- Heading uses Fraunces 600, tight tracking around `-0.022em`, roughly `1.65rem` mobile and
  `2.05rem` desktop. Subtitle ~13/14 px Inter, umber.
- Questions Inter 500, ~14.5 px mobile / 15.5 px desktop, line-height ~1.46.
- Answers ~13.5 px mobile / 14.2 px desktop, line-height ~1.72, max ~57ch.
- Indices/badges/count/code use JetBrains Mono at 9.5–11 px with modest tracking.
- Outer card: 20 px radius, 1 px `#E4DDD0` border, width `min(100%, 660px)` and shadow
  `0 28px 70px -34px rgba(74,54,33,0.30), 0 2px 5px rgba(74,54,33,0.04)`. No card offset glows or
  gradients. Outer stage padding `p-3` (mobile) / `sm:p-8`; at 1440×900 the card is centered with
  plenty of paper showing.
- Filter input and bulk button: 12 px radius, `h-11` (44 px). Input uses the linen well, 1 px
  limestone border, `Search` at 15 px on the left, padding-left ~2.5 rem, 13.5 px medium text.
  Focus: border sienna/50, ring 2 px sienna/30. Show an `X` clear button inside the right edge
  (44×44 hit target) only when the query is non-empty.
- Category badge: 6 px radius, 20–22 px high, mono 9.5 px; on an open row use blush background and
  a warm sienna ink; closed rows use a neutral ivory/stone badge. “Billing” etc. never wrap away
  from the question: keep the question column flexible and the badge non-shrinking.
- Accent rule: 3 px wide, `inset-y-3 left-0`, **fully rounded both ends**, sienna. It scales from
  `scaleY(0)` to `scaleY(1)` with origin center over 240 ms
  `cubic-bezier(0.22, 1, 0.36, 1)` as the row opens.
- Expanded row background is the linen wash and transitions over 200 ms. Closed rows may warm
  their background on hover only.

## 5. Layout and responsive behaviour

Root structure:

```tsx
<main className="relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden bg-[#F6F3EC] p-3 sm:p-8">
  <SpringFaqAccordion ... />
</main>
```

- Card width: full width inside the padded stage, capped at 660px (i.e. at desktop roughly
  `clamp(540px, 46vw, 660px)`). At 390×844 it spans `calc(100vw - 24px)` = 366px and must have 0 px
  horizontal overflow. The page may scroll vertically on mobile because the five-row card is taller
  than the viewport; that is expected.
- Header padding: 18 px horizontal on mobile (`px-4.5`), 28 px from the `sm` breakpoint
  (`sm:px-7`), top 24 px / bottom 20 px mobile, top/bottom 28/20 px desktop. Rows share the 18 →
  28 px side insets.
- Header layout: top row pairs the heading/subtitle block (flex 1, min-width 0) with the compact
  count pill. On mobile use a column-reverse so the count sits above the title, aligned to the end;
  on `sm+` the pill sits at the top-right next to the heading. The pill: 28–30 px high,
  rounded-full, 1 px limestone border, linen background, mono ~10 px, `aria-live="polite"`.
- Toolbar below: one row on `sm+` (filter flex-1, bulk auto width) with a 10 px gap; on mobile
  stack the filter above a full-width bulk button. Margin-top ~16–20 px.
- Each row: relative, padding `py-4` (mobile, min-height 44 px) to `sm:py-4.5`; inner flex with
  a mono index (~24 px wide mobile / 28 px desktop), a question+badge column, and the 20 px glyph.
  On mobile the badge sits beneath the question start; on desktop it aligns mid-row. The glyph is
  centered for single-line questions and top-aligned for wrap. Rows are divided by
  `divide-y divide-[#E4DDD0]`. The list has no rounded corners inside the card (the card's
  overflow-hidden supplies corners).
- Answers hang below the question button inside the same row, indented to align with the question
  text: ~36 px mobile (`pl-9`), 44 px desktop (`sm:pl-11`), with 20–24 px bottom padding.
- Keep every trigger, filter clear, bulk toggle, chrome trigger and empty-state button at a
  minimum 44 px hit height. Use canonical Tailwind numeric spacing/slash-opacity utilities rather
  than bracket arbitrary values when an exact utility exists — the repository validator rejects
  e.g. `h-[44px]`, `w-[296px]`, `max-w-[540px]`, `bg-white/[0.95]` (use `h-11`, `w-74`,
  `max-w-135`, `bg-[#FCFBF8]/95` — note colours still use brackets).
- No horizontal overflow at 390, 768 or 1440 px. Only the 1440×900 first frame becomes
  `preview.webp`.

## 6. `SpringFaqAccordion` behaviour

Props: `items: FaqItem[]`, `copy: FaqCopy`, optional `expansionMode = 'multi' | 'single'`,
`preset = 'silk' | 'snappy' | 'editorial'`, `soundEnabled = true`, `resetToken = 0`, `className`.
Do not import stage chrome, content data, or the audio engine into this component.

**Initial state:** `openIds = ['faq-1']`, `query = ''`, expansion mode multi by default. Item 01 is
already measured and fully open on first paint — no mount animation, no flash of collapsed height.

**Filtering**

- Normalize query and haystack (NFKD, strip combining marks, lower-case, collapse whitespace).
- A row matches when every whitespace-separated token appears in the concatenation of its
  question, answer, category tag and keywords. This handles terms like “SSO”, “proration” and
  “export”. Empty query returns all rows.
- Visible rows are the matches only; use the visible subset for the count pill, the bulk button's
  state and keyboard navigation. Keep original `openIds` state for hidden matches so clearing the
  filter restores them.
- Count text uses `copy.countTemplate` with the visible open count and visible total; when there
  are zero matches show `copy.noMatches`. Highlight all query terms in the question and answer
  with `<mark>` (`bg-[#F3E4DC]`, tiny horizontal padding, inherit text) using a case-insensitive
  regex built from escaped terms sorted longest-first. Do not highlight keywords, indices or tags.
- Empty state replaces the `<ul>`: centered column with a 44 px roundel holding a `Search` icon,
  serif `No matching questions`, short helper copy, and an outlined `Clear filter` button. The list
  header stays; the bulk button becomes disabled (`opacity ~45%`). The same disabled styling
  applies in single-open mode.
- The inline clear `X` and the empty-state `Clear filter` both reset the query and move focus back
  to the input. `Clear filter` inside the empty state is labelled the same as the input's
  accessible “clear” label only if that doesn't create ambiguity — make sure tests can find the
  visible button by text.

**Expanding**

- Trigger is a real `<button>` inside an `<h3>` wrapped in the row's `<li>`. It has
  `aria-expanded={open}`, `aria-controls={panelId}`, an id, and handles click.
- Multi mode: toggle inserts or removes just that id. Single mode: opening an id replaces the open
  set with `[id]`; closing removes it. Switching from multi to single in the popover keeps the
  first open row in document order (if several were open).
- Bulk action exists only in multi-open mode. Define `bulkLocked = expansionMode === 'single'`,
  `bulkDisabled = bulkLocked || filtered.length === 0`, `allVisibleOpen = filtered.length > 0 &&
  visibleOpenCount === filtered.length` and `bulkIsCollapse = !bulkLocked && allVisibleOpen`.
  - Bind `disabled={bulkDisabled}` on the bulk button. In single-open mode the button stays
    disabled even when a row is open, and keeps the resting `copy.expandAll` label (never
    `Collapse All`). Give it `title={copy.singleModeHint}` and `aria-describedby` pointing at a
    hidden `sr-only` span with the same hint while in single mode.
  - Guard `handleBulkToggle` with `if (bulkDisabled) return;` before any state, cascade or sound
    work, so no click or programmatic call can act. There is no single-mode bulk branch: Expand
    All must neither open the first match nor collapse the visible open row.
  - Collapse (multi, every visible row open): remove every visible id from the open set; play
    `collapseAll`.
  - Expand (multi): open every visible row, and pass a delay for each **newly opened** row equal
    to its index in the visible list × 35 ms; play `expandAll`.
  - The bulk label flips between `copy.expandAll` and `copy.collapseAll` based on
    `bulkIsCollapse`, so it only reads `Collapse All` in multi-open mode when all visible rows
    are open. Empty-filter disabling keeps its own reduced-opacity treatment.
- `resetToken`: when the prop changes after mount, clear the query, restore `['faq-1']`, and clear
  any pending cascade. Do not reset on first render.
- Any manual row/bulk action or filter change clears the cascade delay map.

**Keyboard**

- Native button activation covers Enter and Space.
- On a trigger's `onKeyDown`, handle `ArrowDown`, `ArrowUp`, `Home`, `End` over the visible
  (filtered) item list: clamp at the ends instead of wrapping, preventDefault, and focus the
  matching trigger via a `Map<id, HTMLButtonElement>` ref. Do not trap Tab.
- Arrow navigation does not change open state. Filtering changes the tabbable rows naturally
  because hidden rows unmount. Set `ref` callbacks to add/remove rows from the map.

**Panel and accessibility details**

- Wrap each answer in `SpringHeight` rendered as a `<div role="region" aria-labelledby={triggerId}
  id={panelId}>`. Closed panels must get `aria-hidden` and `inert` so their text is not reachable
  or focusable while collapsed; the measured content stays mounted (do not unmount) for height
  animation.
- Header uses a semantic `<section aria-labelledby>` with an `<h1>` card title. Give the filter a
  hidden `<label htmlFor>` and `aria-controls` pointing at the list body. Count pill and copy
  button are polite live regions. Decorative icons have `aria-hidden="true"`.
- `useReducedMotion` reads `window.matchMedia('(prefers-reduced-motion: reduce)').matches` in the
  initial state function (SSR-safe guard) and adds a `change` listener in an effect, returning the
  cleanup. Components receive the boolean.
- Use `useId()` to namespace ids (strip non-alphanumerics) because the card may be mounted twice.

## 7. `SpringHeight` — measured rAF spring

Props: `open`, `preset`, `reducedMotion`, optional `delayMs = 0`, `id`, `role`, `labelledBy`,
`className`, `children`.

- Structure: outer `<div>` with `overflow-hidden`, the id/role/labelledby/aria-hidden/inert and
  inline styles for height/opacity/transform; inner `<div>` measured with
  `getBoundingClientRect().height`; children inside the inner div. The outer also gets
  `will-change: height, opacity, transform`.
- Presets: `silk { stiffness: 240, damping: 26 }`, `snappy { 380, 32 }`, `editorial { 150, 22 }`.
  Unit mass. Semi-implicit Euler: `acceleration = -k(h - target) - c·v`; clamp frame delta to
  **32 ms** and subdivide so no integration step exceeds **8 ms**. Floor height at 0.
- Settle when `|h - target| < 0.35 px` and `|v| < 3 px/s`; snap: set the ref's height to the
  measured target, zero velocity, and write the resting styles directly:
  - open → `height: auto`, `opacity: 1`, `transform: translateY(0)`;
  - closed → `height: 0px`, `opacity: 0`, same zero transform.
- First layout effect (mount only): if open, measure immediately and set height to `auto`; else 0.
  This prevents any initial animation. Guard later effects with a mounted ref.
- On the effect for `[open, preset, reducedMotion, delayMs]`: cancel any previous rAF/timeout,
  compute destination = current inner height when opening else 0, set target. If reduced motion,
  snap immediately (also after clearing styles). Otherwise read current computed outer height
  when it is not `auto`; set spring range to the measured open height (or current height) and
  animate. Opening starts from the current height (0 for a closed panel); closing starts from the
  measured open height.
- Per frame: advance the spring; progress = clamp(h / range, 0, 1); write
  `height = h px`, `opacity = progress`, `translateY(8 × (1 - progress) px)`. Satisfy fresh start
  conditions with `performance.now()` time. When settled, snap and stop scheduling.
- Opening `delayMs > 0` is honoured by launching the loop from a `window.setTimeout`; closing
  never delays. Clear both timeout and rAF on cleanup and unmount.
- `ResizeObserver` on the inner wrapper: if the panel is open and idle (`height: auto`), update the
  stored height and keep `auto`; otherwise update the target and range so a growing line (font
  swap, zoom, width change) retargets the spring. The observer runs while open and is disconnected
  when closed/unmounted.
- The final open state must be `height: auto`; never leave a hard px height on an open panel. Body
  text must never clip at 390, 768 or 1440 px.

## 8. `PlusMinusGlyph` — geometric indicator

A 20×20 px inline SVG (`viewBox="0 0 20 20"`, two 1.5 px rounded lines) inside a
`size-5 inline-flex shrink-0` span with `aria-hidden`. The horizontal stroke stays fixed from
`(3.25, 10)` to `(16.75, 10)`. The vertical stroke (y 3.25 → 16.75) is wrapped in a group that
rotates `rotate-0` → `rotate-90`; the line itself goes from `scale-y-100` to `scale-y-0`. This
folds the cross into a clean horizontal minus. Both transform transitions use **260 ms**
`cubic-bezier(0.22, 1, 0.36, 1)` and `transform-origin: center`; pass an `instant`/reduced flag
that removes the transition classes. Colour is inherited (`currentColor`), stone when closed,
burnt sienna when open; hover on a closed row darkens it slightly. Compound growth in CSS is fine —
write `duration-[260ms]`, which Tailwind recognizes as an arbitrary value.

## 9. Paper-click audio (`src/lib/paperAudio.ts`)

No imports, no files, no network. `export type PaperSound = 'expand' | 'collapse' | 'expandAll' |
'collapseAll'`; `export function unlockPaperAudio(): void`; `export function
playPaperClick(sound?: PaperSound): void`.

- Lazily create a single `AudioContext` (in a try/catch; return null if unavailable or closed) and a
  ~60 ms pink-noise `AudioBuffer` generated once with the Kellet filter coefficients. Never
  construct anything at module import time.
- `unlockPaperAudio()` is called from trusted gesture handlers (the card's `onPointerDownCapture`
  and `onKeyDownCapture` when sound is enabled; the mute button when enabling). It resumes a
  suspended context; if resume rejects, ignore.
- `playPaperClick(sound)` schedules the gesture; if the context is suspended, resume then play in
  the `.then(perform)` (swallowing rejections). If running, play immediately. Mute is enforced by
  the caller (accordion passes no sound when disabled) rather than by the audio module.
- Start all nodes at `context.currentTime + 0.008`; disconnect nodes in `onended`; wrap scheduling
  in try/catch so audio problems never block state changes.
- **Expand:** a band-passed noise source reading 18 ms from the pink buffer, center 2400 Hz,
  Q 0.95, envelope from 0.0001 → peak 0.032 in 1.7 ms → 0.0001 in 18 ms; plus a sine tap at
  520 Hz, peak 0.022, 2.5 ms attack, decaying over 0.07 s (exponential frequency drop ×0.94).
- **Collapse:** same grain at center 2100 Hz, Q 1.05, peak 0.022, plus a warmer 390 Hz tap, peak
  0.024, 0.095 s decay.
- **Expand All:** two noise grains at 2650 Hz (0.026, 18 ms) and, 42 ms later, 3250 Hz (0.018,
  16 ms, Q 1.15), plus a 470 Hz tap (peak 0.012, 0.06 s decay).
- **Collapse All:** two grains at 3000 Hz then 2350 Hz 48 ms later (peaks 0.024 / 0.018, 16 ms),
  plus a 390 Hz tap (peak 0.014, 0.075 s decay).
- Verify the sound only starts after a user gesture. In the stage, sound is on by default; the
  mute button flips `aria-pressed`, the icon (`Volume2` / `VolumeX`), the tooltip/label and the
  small sage/grey status dot. The mute button also calls `unlockPaperAudio()` when enabling.

## 10. `StageCornerChrome`, `ControlsPopover`, `CodeDrawer`

**Outer wrapper is non-negotiable:** a single fixed element at `bottom-4 right-4 z-30` containing
the capsule, the optional controls popover and the code drawer, with the exact attribute
`data-vf-stage-chrome` on that outer wrapper. It must stay interactive and collapsed by default.
Do not put this attribute on an inner pill. Do not put credit text in the chrome or elsewhere on
the page.

- Capsule: ~38 px tall (`h-9.5`), `rounded-full`, 1 px limestone border, ivory at 95% opacity with
  `backdrop-blur-md`, soft small shadow, 2 px inner padding. Three triggers in order:
  1. icon-only mute (`size` ~32 px wide within the 38 px pill; 44 px target is not required here if
     capsule proportions demand 38 px, but keep it comfortably clickable) with `aria-pressed` and
     an `aria-label` that changes between mute and unmute; absolute 4 px status dot inside the
     button at the top-right;
  2. `Controls` with `SlidersHorizontal`, `aria-expanded`, `aria-haspopup="dialog"`;
  3. `Code` with `Code2`, same aria pattern.
  Hairline dividers between triggers (`h-4 w-px bg-[#E4DDD0]`). Triggers share `text-[11.5px]`,
  medium weight, `h-full`, gap 1.5, focus-visible inset ring in sienna/40. The active trigger is
  tinted linen/sienna.
- State is `panel: 'controls' | 'code' | null`. Clicking the active trigger closes it. Escape
  closes the open panel and returns focus to the trigger that opened it. An outside `pointerdown`
  capture listener closes only the controls popover (not when the point is inside the popover or
  on the Controls trigger). When the code drawer opens, lock `document.body.style.overflow =
  'hidden'` and restore it on cleanup; return focus to the Code trigger on close. The drawer
  initially focuses its close button with a `requestAnimationFrame` after opening.
- **Controls popover:** a local non-portalled div `fixed bottom-15.5 right-4 z-40`
  `w-74 max-w-[calc(100vw-24px)] rounded-2xl border border-[#E4DDD0] bg-[#FCFBF8] p-4` with
  warm shadow and a 180 ms `stage-popover` scale(0.97→1)/translateY(6→0)/fade keyframe (origin
  bottom-right; `animation: none` under reduced motion). Header: serif `Controls` title, small
  description, 32 px `X` close. Sections (mono uppercase 9.5 px labels, wide tracking):
  - *Expansion Mode*: a 2-column segmented control on a linen track with 1 px border; buttons
    `Multi-open` / `Single-open`, `aria-pressed`, active is ivory with subtle shadow. Under it a
    one-line helper describing the active mode.
  - *Spring Feel*: mono label left, `Stiffness / damping` right; three full-width option rows,
    each with a radio dot, label, mono `240 / 26 | 380 / 32 | 150 / 22` readout, and one-line note
    (“A long, softly settled glide.”, “A brisk unfold with a quick settle.”, “A slow, weighty
    page turn.”). Active row: sienna/40 border and blush-tinted background; `aria-pressed`.
  - Full-width bordered `Reset Default` button with a `RotateCcw` icon. Reset: set mode multi,
    preset silk, bump `resetToken`, clear filter and open item 01, close the popover. Sound state
    stays as the visitor left it.
- **Code drawer:** backdrop div `fixed inset-0 z-40 bg-[#2B241D]/22` that fades opacity 0↔1 over
  240 ms and is pointer-inert when closed; click closes. The `<aside role="dialog" aria-modal="true"
  aria-labelledby="stage-code-title" aria-hidden={!open} inert={!open}>` is
  `fixed inset-y-0 right-0 z-50 flex w-full max-w-135 flex-col border-l border-[#E4DDD0]
  bg-[#FCFBF8]` with a left shadow only while open (`shadow-none` when closed, so the off-screen
  drawer cannot bleed a shadow onto the right page edge) and `translate-x-0` / `translate-x-full`
  transitions over 240 ms. It must remain in the DOM (inert when closed) so it can slide, and must
  not create horizontal scroll or darken the pure paper stage when closed.
  - Header: mono eyebrow `Copy-ready TSX` in sienna with wide tracking, `SpringFaqAccordion.tsx`
    mono filename, a 1–2 line description, mono stack line `React 19 · Tailwind CSS 4 ·
    lucide-react`, and an `X` close button with 32 px target.
  - Body: `<pre tabIndex={0} aria-label>` with `h-full overflow-auto whitespace-pre-wrap
    wrap-anywhere`, 10.8 px mono, line-height 1.62, umber ink, linen panel, 12 px radius, 1 px
    border and a thin custom scrollbar. Code text is displayed as plain text (no HTML injection).
    Because lines wrap, the closed drawer and open drawer never cause horizontal overflow.
  - Footer: line count (e.g. `1017 lines`) at left; right is an espresso dark button with `Copy`
    icon and `Copy TSX`, 36 px high, 12 px radius. On success it turns sage border/10% tint with a
    `Check` icon and `Copied TSX` for 2.2 s (clear previous timeout, clean up on unmount); on
    failure `Copy unavailable`. Use `navigator.clipboard.writeText` inside try/catch, falling back
    to a fixed invisible textarea + `document.execCommand('copy')`. `aria-live` on the label.
- **Export source (`src/lib/exportTsx.ts`):** import each implementation module with `?raw`
  (types, paperAudio, useReducedMotion, SpringHeight, PlusMinusGlyph, SpringFaqAccordion),
  remove top-level module imports, and join the modules in dependency order under one header
  import block for React hooks/types and the four Lucide icons used by the accordion. Put a
  doc-comment header on top with usage and optional props. Add short ASCII section rules labelled
  Types / Paper-click audio / Reduced-motion preference / SpringHeight / PlusMinusGlyph /
  SpringFaqAccordion. The output must type-check with `tsc --strict` standalone, contain no
  relative imports, no stage chrome, no content data, no external URLs, and must equal what the
  drawer copies byte-for-byte (line endings aside). Header code should show only imports the file
  actually uses (ChevronsDownUp, ChevronsUpDown, Search, X).

## 11. App wiring and page title

`App.tsx` owns state: `expansionMode` default `multi`, `preset` default `silk`, `soundEnabled`
default true, `resetToken` starting at 0. Pass `content.faq.items`, `content.faq.copy` and these
values to `SpringFaqAccordion`; pass `content.chrome`, `content.controls`, `content.code`, the
handlers and `standaloneAccordionSource` to `StageCornerChrome`. Enabling sound calls
`unlockPaperAudio()` before setting state. Reset bumps the token and also sets the parent mode
back to multi and preset to silk (the popover's own close happens there). Do not render anything
else on the page.

`index.html` has `lang="en"`, a viewport meta, the title/meta placeholders for the plugin, the
favicon link and `<div id="root"></div>` with the module entry.

## 12. Acceptance checks

- `npm run build` is clean (`tsc --noEmit` + Vite production build, no external requests in the
  output, fonts emitted locally under `dist/assets`).
- Root gates: `npm run validate`, root test suite, full `npm run build`, `npm run sync`,
  `npm run build -- --slug spring-faq-accordion` then `npm run screenshot -- --slug
  spring-faq-accordion` (1440×900 WebP preview under 1 MB) and `npm run screenshot -- --slug
  spring-faq-accordion --check` (1440 / 768 / 390, zero console/page errors, no failed resources,
  no horizontal overflow).
- Runtime smoke path: initial count `1 of 5 open`, title `Vellum Cloud — Frequently Asked
  Questions`; open row 02 → `2 of 5 open`; Expand All → `5 of 5 open` and the label
  reads `Collapse All`; keyboard ArrowDown×3 lands on the fourth visible trigger, Home + Enter
  collapses the first row to `4 of 5 open`; typing `export` leaves one row, highlights the word
  twice, shows `1 of 1 open`; typing `zzz` reveals the empty state; Clear filter restores five
  rows; Controls → Single-open leaves `1 of 5 open`, the bulk button becomes disabled (native
  `disabled`, ~45% opacity, `cursor: not-allowed`), still reads `Expand All` and exposes the
  hint “Expand All is unavailable in single-open mode.”; clicking it leaves the count at `1 of 5
  open` and plays no bulk sound; opening another row still swaps the open answer so exactly one
  row stays open; Escape closes the popover and returns focus to its trigger; Code opens a
  dialog named by the filename, shows source with no relative imports and the same bulk guard,
  copies exactly the displayed text and shows `Copied TSX`; Escape sets the drawer
  `aria-hidden="true"`.
- Reduced-motion emulation: clicking a closed row leaves its panel at `height: auto`,
  `opacity: 1` within one frame; accent and glyph have no transition classes.
- 390×844: card is 366 px wide, x=12, page scrollWidth equals 390; the chrome capsule remains
  within the viewport bottom-right at a 16 px inset. At 1440×900 all five rows plus open answer
  fit without page scroll on the default state.
- Background audit: `html`, `body` and `main` all compute to `rgb(246, 243, 236)` with
  `background-image: none`; no gradients, noise textures or vignettes touch the viewport edges.
- Copy audit: no calendar year, no VibeFather/credit text, no real brand names, no external URLs
  in the DOM. `data-vf-stage-chrome` exists on the single fixed wrapper at bottom-4 right-4.
