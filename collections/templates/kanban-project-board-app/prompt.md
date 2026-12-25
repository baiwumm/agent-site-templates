# Build brief — Kettle Launch kanban project board

> **Where this brief comes from.** The first draft of this template was generated with a coding
> agent from a prompt copied from a commercial template gallery (VibeFather "Kanban Project Board
> App"). That prompt is **not** part of this repository: its licence does not allow redistribution,
> and the repository's [licensing policy](../../../docs/licensing.md) forbids committing it. The text
> below was written afterwards, in this repository's own words, from the finished implementation,
> so another agent can rebuild the template without the third-party prompt. The build history is
> recorded in `README.md`.

## What to build

A single-page kanban project board for a fictional small kitchen-goods product launch called
**Kettle Launch**. It should feel like a calm paper notebook: warm board background, off-white
columns, white cards, soft hairline borders, a deep spruce green accent and a display face with
personality. No router, no backend, no accounts, no external API.

The build is successful when a visitor can, without leaving the page:

1. see eleven sample cards spread across four columns (Backlog, This week, In progress, Done);
2. drag a card with a pointer to another column — or on a narrow screen use a column switcher —
   and drop it at a chosen position;
3. open any card into an editing modal and change its title, description, labels, due date and
   checklist (assignees are shown for context but cannot be edited in this demo);
4. search, filter by labels or `Only overdue`, clear the filters and see live counts;
5. add a card from any column, delete one and undo the deletion from the toast;
6. reload and find the board exactly as it was left, or reset it to the seed state.

All demo data is fictional and lives in one typed content file.

## Reader and tone

Small product teams, indie makers and design engineers who want a clean local-first board without
signing up for a service. Copy is short, plain, first person about the product and second person
about actions — no exclamation marks, no growth-hacking jargon.

## Stack and constraints

- Vite 8 + React 19 + TypeScript 7, static output, `base: './'` because the demo is served from
  `/<slug>` on the gallery site.
- Tailwind CSS 4 through `@tailwindcss/vite`, configured entirely in CSS with `@theme` (no
  `tailwind.config.*`, no PostCSS file). Custom radii, colours, fonts and animations use theme
  tokens where possible.
- `motion` (Motion 15, `motion/react`) for enter animations, layout transitions and spring
  physics on cards and placeholders.
- `lucide-react` 1.x for interface icons.
- Fonts self-hosted through Fontsource variable packages: Bricolage Grotesque for display, Inter
  for body.
- No analytics, no tracking, no remote fonts, no API keys, no source maps.
- Every local asset path is relative; every string and seed value comes from `src/content.ts`.

## Content model

One typed file, `src/content.ts`, holding:

| Key | Holds |
| --- | --- |
| `meta` | document title and description (also injected into the built HTML by a Vite plugin) |
| `BOARD`, `PROJECT` | the board name (`Kettle Launch`) and one-line project description |
| `credit` | `{ show, text, url }` inspiration credit ("Template by VibeFather") rendered in the Reset popover footer |
| `teammates` | four people: initials, name, colour (AR, JT, PV, MB) |
| `labels` | four labels: id, name, colour (design / copy / build / ops) |
| types | `ColumnId` `'backlog' \| 'week' \| 'progress' \| 'done'`, `Due` `'today' \| 'tomorrow' \| 'in 3 days' \| 'next week' \| null`, `CheckItem`, `Card`, `ColumnDefinition`, `ColumnState` |
| `columns` | four definitions: id, name, colour dot, WIP value (In progress shows `n / 4`) |
| `seedCards`, `seedColumns` | eleven seed cards and the four column card orderings |
| `dueOptions` | select options for the due field |
| `copy` | every visible string: topbar, filters, board, card, modal, toasts, announcements |

The card shape is `{ id, title, desc, labels: string[], due: Due, overdue: boolean, done: boolean, checks: { text, done }[], assignees: string[] }`; a card's project (`Kettle Launch`) is implicit in the board.

Seed data sketch: eleven cards across Backlog (3), This week (3), In progress (3, including a WIP-heavy card), Done (2, done cards are marked complete). Titles are launch work such as finalising packaging copy, photographing the kettle, capturing the pour-over video, teardown notes, pricing, accessibility pass and shipping the pre-orders page. Every seed person and label is drawn from the four teammates and four labels.

## Layout

- Board shell: `max-w-shell` (a `--container-shell: 1480px` theme token) centred with page padding. Warm board colour `#EFEAE0`, column panels `#FBF9F4`, cards `#FFFFFF`, hairlines `#E2DCCE`.
- **Top bar** — sticky 64px row on a translucent board wash with backdrop blur: board title `h1` and one-line project subtitle on the left; on the right an `overdue: n` pill when any card in the current filter is overdue, a saved indicator (dot, text from 1180px), `Reset board` (opens an inline confirm popover with `Cancel` / `Restore sample` and the small VibeFather credit link in its footer). No second header row.
- **Filters bar** — below the top bar: search field (magnifier icon, placeholder `Search cards…`, clear `×` when non-empty), four label toggle pills each with its colour dot, an `Only overdue` switch, a `Showing X of Y` counter and a `Clear filters` link while filters are active. Sticky-free; wraps gracefully on narrow screens.
- **Board** — four columns with 16px gaps: from 900px wide a four-column grid `minmax(300px, 1fr)` on a horizontally scrollable area; below 900px a row of column pills with counts switches to one visible column at a time. Each column: coloured dot, `h2` name in display/medium type, count chip, WIP pill on In progress, cards, an `Add card` button (plus icon) that expands into an inline composer (input, `Add card` submit, `×` cancel).
- **Card** — 12px radius, 1px line border, soft white surface: title (two-line clamp), label rows, due chip, checklist count (`n/m` with a check icon), overlapping assignee initials discs, a grip handle on hover/coarse pointers and a `ChevronDown` menu (`Open`, `Move left`, `Move right`, `Delete`). Done cards show moss strikethrough chips; overdue clay, due soon ochre, other dates muted.
- **Card modal** — dimmed backdrop (`ink/30`) with a centred 560px panel on white, 12px radius: `TitleField`, `DescField` textarea, `LabelPicker` toggle pills, `DuePicker` select, `CheckList` with add-item input, read-only assignee discs with names, `Delete card` and a saved check mark. Title and description save on blur; labels, due date and checklist items save immediately.
- **Toasts** — bottom-centre ink pill, optional action button (`Undo`), dismiss `×`, 3-second progress bar, pause on hover/focus.

## Colours and type

- Palette tokens in `@theme`: board `#EFEAE0`, panel `#FBF9F4`, card `#FFFFFF`, line `#E2DCCE`, ink `#22201B`, softink `#6B665B`, spruce `#3E6B5A`, spruce-deep `#2F5346`, spruce-mist `#E3EBE6`, clay `#C0603A`, ochre `#C9931B`, plum `#8B5CB8`, moss `#7B8F4A`, slateink `#10201A`, good `#4E8D5B`.
- Display face Bricolage Grotesque Variable for the board title and headings; Inter Variable for UI copy. Body 13–14px, titles 15–17px semibold.
- Radii: cards/columns/inputs 12px (inner controls 10px), chips and toggles fully rounded. Shadows are minimal: cards mostly rely on hairlines and the board colour for separation.

## State and persistence

A tiny external store in `src/store/board.ts` with `useSyncExternalStore`:

- State: `{ columns, cards, filters: { q, labels, overdueOnly } }`. Seed built by `createSeedCards()`/`createSeedColumns()`.
- localStorage key `${boardSlug}:board` (`kettle-launch:board`), guarded reads/writes (`lib/storage.ts`). On load the stored shape is validated field by field (column order, card ids, labels, assignees, due values, checklist items, filters) and ignored when invalid or outdated. Every action writes the whole state, including the current filters; `Reset board` writes the seed state back rather than clearing storage.
- Actions: `moveCard(cardId, targetColumnId, targetIndex?)`, `addCard(columnId, title)`, `updateCard(cardId, updates)`, `deleteCard(cardId)` returning the removed card + its column/index for undo, `restoreCard`, `toggleCheck(cardId, index)`, `setFilters`, `resetBoard`.
- Moving a card to `done` sets `done: true`; moving it back out clears it. Adding a card to Done creates it done.
- `src/lib/dnd.ts`: `hitTestColumn(x, y, draggingCardId)` and `hitTestColumnSwitcher` locate the drop column using `data-column-id` regions (columns and mobile switcher pills); `horizontalAutoScroll(container, pointerX)` scrolls when the pointer is within 56px of an edge. Drop target also accepts a position over cards for ordering.
- `src/lib/filters.ts`: text query matches title, description and label names; every selected label must be present; `overdueOnly` keeps cards where `isOverdue`. `src/lib/due.ts`: demo "today" is a fixed label; `isOverdue` only for undated-today cards that are flagged overdue and not done; `isDueSoon` for today/tomorrow.

## Interactions

- **Drag**: grab the grip (`touch-action: none`) on mouse, touch or pen. A fixed-position ghost copy of the card follows the pointer with a 2° tilt and shadow; a dashed placeholder sized to the card marks the source slot and the drop position inside the target column. `Esc` or dropping outside cancels; dropping inside commits through `moveCard`.
- **Keyboard drag alternative**: card menu `Move left` / `Move right` (in reading order of columns), then focus stays on the moved card so the user can keep moving it. `Esc` closes menus; arrow keys move through menu items.
- **Editing**: clicking the card body opens the modal; focus goes to the title field. Title blur commits a non-empty trimmed title (an empty title reverts); description blur commits. Closing restores the trigger card's focus.
- **Filters**: typing updates the board live; labels toggle; `Only overdue` toggles; `Clear filters` resets q/labels/overdueOnly. Non-matching cards stay in place, dimmed to 22% opacity and nudged 2px down, so the board never reflows while filtering; they remain focusable and clickable. While any filter is active, each column header shows `n of m shown` and the filters bar shows `Showing X of Y` across the whole board.
- **Toasts**: delete shows `Card removed` with `Undo`; undo restores at its column and index with focus returned; reset shows `Sample board restored`; a failed write (storage quota or blocked storage) turns the saved indicator into a `Not saved — retry` button.

## Motion

- `motion/react` with `LayoutGroup` around the board; `AnimatePresence` handles the modal and toasts; card menus render through a portal.
- Card layout transitions use a spring (`stiffness: 320, damping: 28`); columns fade/slide up on mount; modal backdrop fades and panel scales from 0.97 to 1.
- Drop placeholder fades in; dragged ghost tilts 2 degrees with a deeper shadow.
- `prefers-reduced-motion` disables transforms/transitions (the modal animates with duration 0, cards skip layout animation) without hiding any content.
- Reduced motion also stops the toast progress bar and drag tilt while keeping all state changes.

## Accessibility

- Semantic landmarks: `header`, `main`, a `section` per column with `aria-label`, a single `h1`, dialog with `role="dialog" aria-modal="true"` and labelled title.
- Focus trap in the modal, `Esc` closes popovers/menus/modal/drag, focus returns to the trigger; menu items use roving focus; filters are real buttons with `aria-pressed`; switch uses `role="switch"` + `aria-checked`; the composer, search and checklist inputs are labelled.
- Visible focus ring: 2px spruce outline with offset 3; `:focus-visible` only for keyboard users.
- Live regions: the card-move announcement is an `sr-only` region with `aria-live="assertive"`; the toast container and the `Showing X of Y` counter are `aria-live="polite"`. The drag ghost is `pointer-events-none` and contains no interactive elements.
- Targets: interactive controls are at least 32px tall except the card menu trigger (28px) and the drag grip (28×20px, revealed on hover and on coarse pointers); body/secondary text uses softink on panel/card at 4.5:1 or better for body text.
- Pointer dragging is never the only way: menu moves and keyboard opening cover it. `touch-action: none` only on the grip.

## Acceptance checks

- `npm run validate`, `npm run build` and `npm run screenshot -- --slug kanban-project-board-app --check` pass at the repository root.
- The built demo works from `/<slug>` with every asset relative.
- 1440×900, 768 and 390 widths render without horizontal overflow, console errors or failed requests.
- Dragging a card to another column persists across reload; deleting and undoing restores its column and position; reset brings back the eleven seed cards after confirmation.
- Filtering by a query, by two labels and by `Only overdue` dims the non-matching cards and updates the counts; clear restores all.
- Modal saves title/description/labels/due/checklist; assignees are read-only; `Esc` closes and returns focus.
- `prefers-reduced-motion` leaves the board fully usable without transitions.
- `preview.webp` is a 1440×900 screenshot of this build, under 1 MB.