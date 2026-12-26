# Airwave Desk — Podcast Pipeline Kanban

**Airwave Desk** is a local-first editorial kanban for **Signal & Static**, a fictional independent weekly narrative tech and culture podcast produced at **Airwave Studio**. It tracks Season 04 work from the first story spark to the scheduled RSS release across five stages, with pointer drag-and-drop, an episode brief editor, production checklists, label and crew filters, undo toasts, and automatic browser persistence.

It is built as a single static page: React 19, TypeScript, Vite 8 (`base: './'`), Tailwind CSS 4 (`@tailwindcss/vite` with CSS-first `@theme`), Motion (`motion/react`), and `lucide-react`. There is no backend, account system, analytics, tracking, or remote font request — every asset is bundled locally into `dist/` with relative `./assets/` URLs.

## Run and build (item-local)

Requires Node.js `^20.19.0 || >=22.12.0` and npm. Run all commands inside this item's folder (`collections/templates/kanban-project-board-app`):

```bash
npm install
npm run dev       # start Vite dev server
npm run build     # tsc --noEmit + vite build -> dist/
npm run preview   # serve the production dist/ build locally
```

`dist/` is self-contained: JavaScript, CSS, SVG favicon, and local `.woff2`/`.woff` font files use relative paths so the page works from a subpath such as `/templates/kanban-project-board-app/`. `vite.config.ts` keeps `base: './'`, disables source maps, and replaces the exact `<title></title>` and `<meta name="description" content="" />` placeholders in `index.html` with `meta.title` and `meta.description` from `src/content.ts`. `preview.webp` at the item root is the gallery preview generated with the repository screenshot script.

## Pipeline stages and sample content

`src/content.ts` is the single source of truth for document metadata, brand names, crew, labels, stage definitions, due options, interface strings (`copy`), and seed data. Five fixed stages are defined by `ColumnId` and `columns` (`color` is the stage accent):

| Stage index | `ColumnId` | Display name | Accent | Stage hint | Seed cards |
| --- | --- | --- | --- | --- | --- |
| `01` | `pitch` | Pitch inbox | `#64748B` | Angles & story sparks | 3 |
| `02` | `research` | Research & book | `#2B4CFF` | Sources, guests & facts | 3 |
| `03` | `recording` | In the booth | `#D97706` | Tape, ambience & reads | 2 |
| `04` | `edit` | Edit & mix | `#9333EA` | Cuts, masters & promos | 4 |
| `05` | `scheduled` | Scheduled | `#0E9F8A` | Locked for release | 2 |

- **Labels (5):** `interview` (`#2B4CFF`), `field-tape` (`field tape`, `#0E9F8A`), `script` (`#D97706`), `mix` (`#9333EA`), and `sponsor` (`#E5484D`). Cards render labels as compact tinted pills with legible darkened text.
- **Crew (4):** Maya Chen `MC` (`#2B4CFF`), Tomas Lind `TL` (`#0E9F8A`), Bea Okafor `BO` (`#D97706`, dark initials `#1A1205`), and Rafa Ortiz `RO` (`#9333EA`). Teammate objects keep the exact `{ initials, name, color, textColor }` shape.
- **14 sample cards:** all five stages are populated (3 / 3 / 2 / 4 / 2), including `Book acoustics researcher on urban bee hum`, `Record dawn market street ambience`, `Draft 60-word cold-open narration`, `Master final mix to -16 LUFS`, and `Write show notes with chapter markers`. Two cards are past airdate (`Fact-check ferry noise figures` and `Edit interview tape: 32 min down to 18`, both `due: 'today'` with `overdue: true`), and two cards in `Scheduled` (`Schedule Tuesday 06:00 feed drop` and `Publish trailer into RSS feed`) have `done: true`.
- **Card shape (`Card`):** `{ id, title, desc, labels: string[], due: Due, done?: boolean, overdue?: boolean, assignees: string[], checks: CheckItem[] }`, where `Due` is `'today' | 'tomorrow' | 'in 3 days' | 'next week' | null` (displayed as `Today`, `Tomorrow`, `In 3 days`, `Next week`) and `CheckItem` is `{ text: string, done: boolean }`.
- **Completion and overdue rules:** `COMPLETED_COLUMN_ID` is `'scheduled'`. Moving a card into `Scheduled` sets `done: true`; moving it to any earlier stage sets `done: false`. New cards added directly to `Scheduled` are created done. `isOverdue` in `src/lib/due.ts` is true only when a card has `overdue: true`, `due === 'today'`, and is not `done` — dates are fixed relative labels so the demo never drifts with the real calendar.
- **Episode codes:** `cardCode` in `src/lib/brand.ts` hashes the card `id` into a stable `SIG-xxx` code (for example `SIG-412`). Codes stay attached to a card when it changes stages and require no extra field in persisted cards.

## Page layout

- **Dark editorial masthead (`Topbar.tsx`):** full-width non-sticky `bg-masthead` (`#141B2D`) band with inner `max-w-shell` container (`--container-shell: 90rem`, `1440px`). On `lg` and up it is one horizontal row (`lg:flex-row lg:items-center lg:justify-between`) about 120px tall; below `lg` it stacks cleanly. Left side: a 52px cobalt podcast cover tile (inline SVG microphone capsule, concentric soundwave arcs, coral recording dot), mono kicker `AIRWAVE STUDIO · SEASON 04 PIPELINE`, `<h1>` `Signal & Static`, and subtitle `Weekly narrative tech & culture show · 5-stage editorial pipeline`. Right side: a coral `N past airdate` badge when unscheduled overdue cards exist (computed across all cards, independent of filters), four overlapping crew initials with a `4 crew` mono chip, a saved indicator or `Not saved — retry` button, and a dark-outline `Reset board` button with confirmation popover. No links or attribution footer appear in the popover.
- **Two-tier toolbar (`BoardPage.tsx` + `FiltersBar.tsx`):** inside `max-w-shell` (`px-4 sm:px-6 lg:px-8`).
  - Row 1 is a white wrapping filter bar (`flex flex-wrap`) with growing search input (`sm:max-w-xs`), `All labels` plus five label chips with active rings, `Assignees` crew initials toggles, a `Past airdate only` switch, a live `Showing X of Y cards` counter, and `Clear filters` while any filter is active.
  - Row 2 is a slim pipeline summary strip (`mt-3`) with per-stage color dot, stage name, and live mono count separated by chevrons, plus a teal progress bar (`aria-hidden="true"` decorative track, `progress-fill` width transition) and visible mono text `X of Y episodes scheduled` (`2 of 14 episodes scheduled` at seed).
- **Five-stage board (`Board.tsx`, `Column.tsx`, `ColumnHeader.tsx`):** `grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5`. One stacked column list below 768px, two columns from 768px (`md`), three columns from 1024px (`lg`), and five equal columns in one row from 1280px (`xl`, ~262px wide at a 1440px viewport). There is no column switcher and no horizontal page scroll (`overflow-x: clip` on `body`); every stage stays visible and touch-friendly on a 390px screen. Each column panel is `#F8FAFC` with a 4px stage accent top bar, mono stage number `01`–`05`, stage name, count pill (`shown/total` when filtered), stage hint line, header `+` composer toggle, cards, stage-specific empty state, and drop highlight ring when hovered during a drag.
- **Card (`CardTile.tsx`):** crisp white `rounded-xl` card with 1px `border-line`, `shadow-sm` (`hover:shadow-md`), a colored left accent strip, `SIG-xxx` mono code (plus a teal `Scheduled` badge when `done`), two-line bold title, tinted label pills, target-date chip (coral when past airdate, amber when due today/tomorrow, teal strikethrough when done, muted otherwise), `n/m` checklist count, overlapping crew initials, pointer grip handle, and dropdown menu.
- **Footer:** a slim plain-text line reading `Airwave Studio · Fictional podcast production board` on the left and `Saved locally in this browser` (or the storage-unavailable memory note) on the right. It contains no external links.

## Interactions

- **Pointer drag and drop:** press and hold the grip handle (`touch-action: none`, mouse left button, touch, or pen). `Board.tsx` captures the pointer on the board container, renders a lifted fixed-position ghost card at the pointer offset, and marks insertion slots with dashed placeholders sized to the dragged card. `hitTestColumn` in `src/lib/dnd.ts` locates the target `[data-column-id]` section from viewport coordinates and computes the insertion index among `[data-card-id]` tiles by comparing against each tile's vertical midpoint, so same-column reordering and cross-column drops work on single-row (`xl`) and wrapped (`md`/`lg`) grids alike. Near the top or bottom 64px of the viewport, `verticalAutoScroll` scrolls the window so wrapped rows and long mobile columns are reachable. Dropping inside a column calls `boardActions.moveCard`, persists the board, shows a `Moved to <stage>` toast, and announces the move in the assertive live region. Pressing `Escape`, cancelling the pointer, hiding the tab, or releasing outside every column cancels the drag without moving the card.
- **Keyboard and button moves without dragging:**
  - Card menu (`CardMenu.tsx`, rendered in a body portal): `Open episode brief`, `Move left`, `Move right`, five `Move to stage` entries (the current stage is checked and disabled), and `Delete`. Supports `ArrowDown`/`ArrowUp` (including from the trigger), `Home`/`End`, `Escape` (closes and refocuses the trigger), and `Tab` (closes cleanly). The menu measures itself and clamps its fixed position inside the viewport. Menu moves place the card at the end of the target stage, keep focus on the moved card's open button, show a toast, and announce the change.
  - Episode brief modal: the `Production stage` select moves the card to any stage immediately (including `Scheduled` and back) with the same `done` synchronization and live announcement.
- **Quick composer (`Composer.tsx`):** each column header's `+` button (`aria-expanded`) opens an inline composer directly under the header and focuses its input (`New pitch or production task…`). Pressing `Enter` or clicking `Add card` prepends a new card to the top of that stage, shows a `Pitch added` toast and live announcement, clears the input, and keeps the composer open for the next entry. `Escape` or the close button discards the draft, closes the composer, and returns focus to the header `+` button.
- **Episode brief modal (`CardModal.tsx`):**
  - Edits title (`TitleField`, non-empty trimmed) and episode brief (`DescField`, multiline). Both commit on blur and flush any pending change when the dialog closes (including `Escape`); an empty title reverts to the previous title on blur.
  - Immediately saves production stage, target date (`DuePicker`), labels (`LabelPicker` multi-select), production checklist (`CheckList`), and crew assignment (`Assign crew` toggle buttons for all four crew members, `aria-pressed`). A `Saved` confirmation tick appears briefly in the header.
  - Checklist items toggle with `role="checkbox"` and `aria-checked`, can be added with the input (`Enter` or `Add`) or removed with their per-row `×` button, and drive a live progress bar plus `N of M steps complete` text.
  - Accessibility: `role="dialog" aria-modal="true"` labelled by the `Episode brief` heading, initial focus on the title input, full `Tab`/`Shift+Tab` focus containment, backdrop click or `Escape` or `Done` to close, and focus restoration to the card's open button (or an adjacent card's button when the card was deleted from the modal).
- **Live filters (`src/lib/filters.ts` + `store/board.ts`):** filter state `{ q, labels, assignees, overdueOnly }` is stored in board state. Text search matches title, brief, label names, and crew names or initials. Every selected label must be present on a card (AND); crew dots match cards assigned to at least one selected crew member (OR); `Past airdate only` keeps overdue unscheduled cards. Matching is non-destructive: non-matching cards stay in place dimmed to 25% opacity so columns never reflow, and remain clickable and focusable. `Clear filters` resets all four facets. Note that the masthead `past airdate` badge and summary strip report whole-pipeline totals while column headers and `Showing X of Y cards` reflect active filters.
- **Undo toasts (`Toasts.tsx`):** bottom-centre dark notification cards auto-dismiss after 3 seconds, show a shrinking cobalt progress bar, pause both their timer and progress animation while hovered or keyboard-focused (resuming with remaining time), and can be dismissed manually. At most three toasts stay visible at once. Deleting a card shows `Card removed` with an `Undo` action that restores the exact card, column, and original index and focuses it. Adding, moving, and resetting also show short confirmation toasts.

## Persistence, Reset board, and storage failure handling

- All browser storage access goes through `safeGet` and `safeSet` in `src/lib/storage.ts`, which wrap `window.localStorage.getItem`/`setItem` and JSON parsing/serialization in `try/catch`. Nothing else in `src/` touches `localStorage` directly.
- `src/lib/brand.ts` derives `boardSlug` from `BOARD` (`Signal & Static`) by lowercasing, expanding `&` to `and`, and hyphenating non-alphanumeric runs into `signal-and-static`, then builds `storageKey` = `signal-and-static:board`.
- The external store in `src/store/board.ts` (`useSyncExternalStore`) writes the whole board (`columns`, `cards`, `filters`) on every committed change and on load validates the restored value in `isValidState`:
  - exactly five unique known column IDs and every card ID placed in exactly one column covering the entire `cards` map;
  - card `id` matching its map key, non-blank title, string `desc`, `due` equal to `null` or a `dueOptions` value, boolean optional flags, `labels` as unique IDs from the five label allowlist, `assignees` as unique initials from the four crew allowlist, and `checks` of `{ text: string, done: boolean }`;
  - `done` consistent with membership in `scheduled` (`COMPLETED_COLUMN_ID`);
  - valid `filters` (`q` string, `overdueOnly` boolean, unique allowlisted `labels` and `assignees`).
  Any malformed JSON, old four-column shape, unknown label/assignee/column, duplicate card placement, or mismatched `done` flag fails validation and safely falls back to the seed board without throwing.
- If browser storage is blocked or quota is exceeded, `safeSet` returns `false`: the board continues working in memory, `useBoardPersistence()` reports `'error'`, the masthead shows a `Not saved — retry` button (which calls `retryPersist`), and the footer switches to the memory-only note.
- **Reset board popover:** `Reset board` opens an inline `role="dialog"` confirmation (`Restore the sample episode pipeline?`) positioned below the button on white. Opening focuses `Cancel`; `Escape` or `Cancel` closes and restores focus to the `Reset board` trigger; clicking outside dismisses without stealing focus. `Restore sample` writes a fresh deep copy of seed columns, cards, and empty filters back to storage and shows a confirmation toast. Reset is not undoable.

## Motion, accessibility, and reduced motion

- Motion (`motion/react`) powers card layout position transitions, modal entrance/backdrop, saved indicator, and toasts. Every entrance sets `initial={reduceMotion ? false : ...}` via `useReducedMotion()` so reduced-motion renders never pass through `opacity: 0` or transform states.
- A global `@media (prefers-reduced-motion: reduce)` rule in `src/index.css` collapses transition and animation durations, explicitly disables `.animate-placeholder` and `.toast-progress` animations, and turns off `.progress-fill` width transitions.
- Semantic landmarks (`header`, `main`, `section` per column with `aria-label`, `footer`), a single `h1`, visible labels on modal fields, `aria-pressed` on filter/composer toggles, `role="switch"` for the past-airdate filter, and visible cobalt `:focus-visible` outlines (lighter periwinkle `#9DB0FF` outlines inside `.masthead-band`).
- Live regions: `aria-live="assertive"` for card moves and additions, `aria-live="polite"` on the toast container and `Showing X of Y cards` counter. The drag ghost, drop placeholders, and summary progress track are `aria-hidden="true"` and pointer-events-none.

## Palette, typography, and assets

CSS-first design tokens live in `@theme` in `src/index.css`:

| Token | Utility prefix | Hex | Use |
| --- | --- | --- | --- |
| `--color-canvas` | `bg-canvas` | `#F2F4F8` | Cool studio mist page background |
| `--color-surface` | `bg-surface` | `#FFFFFF` | Cards, toolbar bars, modal, popovers |
| `--color-subtle` | `bg-subtle` | `#F8FAFC` | Column body panels and quiet fills |
| `--color-line` | `border-line` | `#DCE2EC` | Hairline borders |
| `--color-ink` / `--color-masthead` | `text-ink` / `bg-masthead` | `#141B2D` | Primary ink, masthead band, toast surface |
| `--color-muted` | `text-muted` | `#5A6478` | Secondary text |
| `--color-cobalt` / `--color-cobalt-deep` / `--color-cobalt-mist` | `bg-cobalt`, etc. | `#2B4CFF` / `#1F3AD6` / `#EEF2FF` | Primary accent, hover, soft tint |
| `--color-coral` / `--color-coral-deep` | `bg-coral`, `text-coral-deep` | `#E5484D` / `#B4232A` | Past-airdate signal, destructive actions |
| `--color-teal` / `--color-teal-deep` | `bg-teal`, `text-teal-deep` | `#0E9F8A` / `#0B6E62` | Scheduled progress and completion |
| `--color-amber` / `--color-amber-deep` | `bg-amber/10`, `text-amber-deep` | `#D97706` / `#92400E` | Due-soon chips and recording accent |
| `--color-violet` | `bg-violet` | `#9333EA` | Edit & mix accent |

- **UI and display font:** Plus Jakarta Sans (`--font-sans` and `--font-display` = `'Plus Jakarta Sans Variable', ui-sans-serif, system-ui, sans-serif`), self-hosted from `@fontsource-variable/plus-jakarta-sans` (`5.3.1`, weight axis 200–800), imported in `src/fonts.ts` via `@fontsource-variable/plus-jakarta-sans`. Font license: SIL Open Font License 1.1 (OFL-1.1).
- **Mono font:** Space Mono (`--font-mono` = `'Space Mono', ui-monospace, SFMono-Regular, monospace`), self-hosted from `@fontsource/space-mono` (`5.3.1`), imported in `src/fonts.ts` via `@fontsource/space-mono/400.css` and `@fontsource/space-mono/700.css` (regular 400 and bold 700). Used for episode codes, kickers, counts, due chips, and summary statistics. Font license: SIL Open Font License 1.1 (OFL-1.1).
- **Icons:** `lucide-react` (`1.94.x`, ISC license).
- **Cover mark and favicon:** original hand-authored SVG artwork (microphone capsule, soundwave arcs, cobalt tile, coral recording dot) inlined in `Topbar.tsx` and written to `public/favicon.svg`; no third-party artwork is bundled.

## Source module map

| File(s) | Responsibility |
| --- | --- |
| `index.html`, `vite.config.ts`, `tsconfig.json` | HTML shell with metadata placeholders, `base: './'` and `content-metadata` plugin, strict TypeScript config |
| `package.json`, `package-lock.json` | Item-local scripts and dependencies (fonts, React, Motion, Lucide, Vite, Tailwind) |
| `public/favicon.svg` | Original cobalt microphone favicon |
| `src/main.tsx`, `src/fonts.ts`, `src/vite-env.d.ts` | React root mount, local Fontsource imports, Vite client types |
| `src/index.css` | Tailwind v4 `@theme` tokens, base focus/typography styles, drag/check/progress/toast CSS, reduced-motion rules |
| `src/content.ts` | `meta`, `BOARD`, `STUDIO`, `SEASON`, `PROJECT`, types, `COMPLETED_COLUMN_ID`, crew, labels, columns, 14 seed cards, `seedColumns`, `dueOptions`, `copy`, seed clone helpers |
| `src/store/board.ts` | External store (`useSyncExternalStore`), `BoardFilters`/`BoardState`, persisted-shape validation, CRUD/move/filter/reset/persistence actions and hooks |
| `src/lib/brand.ts` | Board slug, `storageKey` (`signal-and-static:board`), deterministic `cardCode` |
| `src/lib/storage.ts` | `try/catch`-guarded `safeGet` / `safeSet` localStorage wrappers |
| `src/lib/color.ts` | `accentTextColor` (darkened accent for small text contrast) and `accentTintStyle` tinted pill styles |
| `src/lib/dnd.ts` | `DragSession`/`ColumnHit` types, `hitTestColumn` DOM geometry, `verticalAutoScroll` |
| `src/lib/due.ts` | Relative due ranking (`dueSort`) and `isOverdue` / `isDueSoon` helpers |
| `src/lib/filters.ts` | `cardMatches` combining query, label AND, crew OR, and past-airdate matching |
| `src/pages/BoardPage.tsx` | Page shell, masthead + two-tier toolbar + summary strip + board + footer composition, modal selection and opener focus ref, toast timers/pause-resume, undo delete and reset handlers, `aria-live` announcements |
| `src/components/Topbar.tsx` | Dark masthead, cover SVG, stats, crew cluster, persistence status, Reset board confirmation popover |
| `src/components/FiltersBar.tsx` | Search, label pills, crew toggles, past-airdate switch, result count, clear filters |
| `src/components/Board.tsx` | Five-column responsive grid, pointer drag session/capture/cancel/auto-scroll, ghost card, menu move actions |
| `src/components/Column.tsx` | Stage panel, accent top bar, composer toggle state, drop placeholders, empty/filter notes |
| `src/components/ColumnHeader.tsx` | Mono stage index, stage title, count pill, `+` composer toggle |
| `src/components/Composer.tsx` | Inline quick-add input with Enter submit and Escape/Cancel focus return |
| `src/components/CardTile.tsx` | Card article, `SIG` code, label pills, due/checklist/crew footer, drag grip, open button, `CardMenu` |
| `src/components/CardMenu.tsx` | Portalled accessible dropdown menu with move left/right, stage targets, delete, roving focus |
| `src/components/CardModal.tsx` | Focus-trapped episode brief dialog with stage, due, label, checklist, crew editors and delete |
| `src/components/TitleField.tsx`, `src/components/DescField.tsx` | Blur-saving title input and brief textarea with controlled drafts |
| `src/components/DuePicker.tsx`, `src/components/DueChip.tsx` | Target date select control and compact card due badge |
| `src/components/LabelPicker.tsx`, `src/components/LabelDot.tsx` | Modal label toggle buttons and card tinted label pill |
| `src/components/CheckList.tsx` | Interactive checklist with progress bar, toggle, add, and remove controls |
| `src/components/AssigneeDots.tsx` | Overlapping crew initials discs with accessible group label |
| `src/components/Toasts.tsx` | Animated notification stack with hover/focus pause, action button, dismiss, and progress bar |

## Known limits

- State is stored per browser profile and per origin in one `localStorage` key. Clearing site data, using private browsing with storage disabled, or opening the demo on another host starts a fresh seed board; there is no multi-device or multi-user sync.
- There is no backend, authentication, audit history, or real RSS feed integration — publishing and scheduling are represented as board stages only.
- Pointer drag is initiated from the grip handle (not by pressing card text, which opens the brief). Keyboard-only users move cards through the card menu or the modal `Production stage` select.
- Column stages and the label/crew vocabularies are fixed in `src/content.ts`; there is no in-app column or label creator.
- Dates are relative demo labels anchored to a fixed `'today'` token rather than real calendar dates; `overdue` is an explicit flag for sample cards and does not auto-expire as real days pass.
- Browser `localStorage` quotas (typically around 5 MB) cap how many cards and notes can be saved; exceeding the quota switches the app to in-memory operation until storage is available again. Reset restores sample content but cannot be undone.

## Build history

- **2026-12-20 — initial first draft.** The first version of this item was generated from a third-party VibeFather CC BY-NC template prompt (`https://vibefather.ai/t/kanban-project-board-app`). That prompt and its associated third-party files were never committed here, in line with the repository's [licensing policy](../../../docs/licensing.md). At that stage `meta.json` declared `source.type: "inspired-by"` with that source URL, the board had kitchen-launch demo content on a warm beige paper palette with four product-launch columns, and it carried a third-party attribution link in a footer area of the Reset popover configuration.
- **2026-12-26 — pure-original rebuild.** The item was rebuilt from a self-written pure-original brief and `source.type` is now `"original"`. It is a new podcast production product, `Signal & Static` on `Airwave Desk` (`Airwave Studio`), not a recolor: it replaces the old four columns with the five-stage `pitch` / `research` / `recording` / `edit` / `scheduled` pipeline and new `ColumnId` keys, replaces the labels, crew, sample cards (now 14), and all interface strings, adopts a cool slate/cobalt/coral palette with Plus Jakarta Sans and Space Mono, and introduces a dark studio masthead, stage summary strip, and responsive `xl:grid-cols-5` skeleton. The attribution link and its content configuration were removed everywhere. `prompt.md` was rewritten from scratch to describe only the final accepted board, and `preview.webp` was regenerated for this build.
