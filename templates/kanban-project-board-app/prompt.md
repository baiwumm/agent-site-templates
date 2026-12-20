# Build brief — Kettle Launch kanban project board

> **Where this brief comes from.** The first draft of this template was generated with a coding
> agent from a prompt copied from a commercial template gallery (VibeFather "Kanban Project Board
> App"). That prompt is **not** part of this repository: its licence does not allow redistribution,
> and the repository's [licensing policy](../../docs/licensing.md) forbids committing it. The text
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
3. open any card into an editing modal and change its title, description, labels, due date,
   checklist and assignees;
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
| `credit` | `{ show, text, url }` footer/inspiration credit: "Template by VibeFather" linking to the gallery page |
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

- Board shell: `max-w-[1480px]` centred with page padding. Warm board colour `#EFEAE0`, column panels `#FBF9F4`, cards `#FFFFFF`, hairlines `#E2DCCE`.
- **Top bar** — sticky white/panel-strip 64px row: kettle/brand mark and board title on the left; on the right an `overdue` pill when any filtered card is overdue, a saved indicator, `Reset board` (opens an inline confirm popover with `Keep board` / `Reset board`) and the small VibeFather credit link in the popover footer. No second header row.
- **Filters bar** — below the top bar: search field (magnifier icon, placeholder, clear `×` when non-empty), a `Labels` cluster of four toggle pills each with its colour dot, an `Only overdue` switch with the count, a `Showing X of Y cards` line, and `Clear` when filters are active. Sticky-free; wraps gracefully on narrow screens.
- **Board** — four columns with 16px gaps: from 900px wide a four-column grid `minmax(300px, 1fr)` on a horizontally scrollable area; below 900px a row of column pills with counts switches to one visible column at a time. Each column: coloured dot, name in display/medium type, count chip, WIP pill on In progress, cards, an `Add card` button (plus icon) that expands into an inline composer (input with `data-autofocus`, `Add card` submit, `×` cancel).
- **Card** — 12px radius, 1px line border, soft white surface: title (two-line clamp), label rows, due chip with calendar icon, checklist progress bar/`n/m`, overlapping assignee initials discs, a grip handle on hover/coarse pointers and a `ChevronDown` menu (`Open`, `Move left`, `Move right`, `Delete`). Done cards show moss strikethrough chips; overdue clay, due soon ochre, other dates muted.
- **Card modal** — dimmed backdrop (`ink/30`) with a centred 560px panel on white, 12px radius: `TitleField`, `DescriptionField` textarea, label multi-select, due select, checklist with add-item input, assignee discs with names, `Delete card` and a saved check mark. Fields save on blur.
- **Toasts** — bottom-centre ink pill, optional action button (`Undo`), dismiss `×`, 3-second progress bar, pause on hover/focus.

## Colours and type

- Palette tokens in `@theme`: board `#EFEAE0`, panel `#FBF9F4`, card `#FFFFFF`, line `#E2DCCE`, ink `#22201B`, softink `#6B665B`, spruce `#3E6B5A`, spruce-deep `#2F5346`, spruce-mist `#E3EBE6`, clay `#C0603A`, ochre `#C9931B`, plum `#8B5CB8`, moss `#7B8F4A`, slateink `#10201A`, good `#4E8D5B`.
- Display face Bricolage Grotesque Variable for the board title and headings; Inter Variable for UI copy. Body 13–14px, titles 15–17px semibold.
- Radii: cards/columns/inputs 12px (inner controls 10px), chips and toggles fully rounded. Shadows are minimal: cards mostly rely on hairlines and the board colour for separation.

## State and persistence

A tiny external store in `src/store/board.ts` with `useSyncExternalStore`:

- State: `{ columns, cards, filters: { q, labels, overdueOnly } }`. Seed built by `createSeedCards()`/`createSeedColumns()`.
- localStorage key `${boardSlug}:board` (`kettle-launch:board`), guarded reads/writes (`lib/storage.ts`). On load the stored shape is validated field by field (column order, card ids, labels, assignees, due values, checklist items, filters) and ignored when invalid or outdated. Persisted state is removed when the board matches the seed.
- Actions: `moveCard(cardId, targetColumnId, targetIndex?)`, `addCard(columnId, title)`, `updateCard(cardId, updates)`, `deleteCard(cardId)` returning the removed card + its column/index for undo, `restoreCard`, `toggleCheck(cardId, index)`, `setFilters`, `resetBoard`.
- Moving a card to `done` sets `done: true`; moving it back out clears it. Adding a card to Done creates it done.
- `src/lib/dnd.ts`: `hitTestColumn(x, y, draggingCardId)` and `hitTestColumnSwitcher` locate the drop column using `data-column-id` regions (columns and mobile switcher pills); `horizontalAutoScroll(container, pointerX)` scrolls when the pointer is within 56px of an edge. Drop target also accepts a position over cards for ordering.
- `src/lib/filters.ts`: text query matches title, description and label names; every selected label must be present; `overdueOnly` keeps cards where `isOverdue`. `src/lib/due.ts`: demo "today" is a fixed label; `isOverdue` only for undated-today cards that are flagged overdue and not done; `isDueSoon` for today/tomorrow.

## Interactions

- **Drag**: grab the grip (`touch-action: none`) on mouse, touch or pen. A portal ghost card follows the pointer with a small tilt and shadow; a dashed placeholder animates into the target column and tracks the card under the pointer. `Esc` or dropping outside cancels; dropping inside commits through `moveCard`. The source card dims while dragging.
- **Keyboard drag alternative**: card menu `Move left` / `Move right` (in RTL reading order of columns), then focus stays on the moved card so the user can keep moving it. `Esc` closes menus; arrow keys move through menu items.
- **Editing**: clicking the card body opens the modal; focus goes to the title field. Title blur/Enter commits non-empty trimmed title; description blur commits. Closing restores the trigger card's focus.
- **Filters**: typing updates the board live; labels toggle; `Only overdue` toggles; `Clear` resets q/labels/overdueOnly. Board shows filtered cards but card counts in column headers show the filtered count (or the visible count) consistently, and `Showing X of Y` reflects the totals.
- **Toasts**: delete shows `Card deleted` with `Undo`; undo restores at its column and index with focus returned; reset shows a confirmation toast; errors (storage quota) show a plain message.

## Motion

- `motion/react` with `LayoutGroup` around the board; `AnimatePresence` handles modal, toast, menus and placeholders.
- Card layout transitions use a spring (`stiffness: 320, damping: 28`); columns fade/slide up on mount; modal backdrop fades and panel scales from 0.97 to 1.
- Placeholder fades/scales in; dragged ghost tilts around 3 degrees with a deeper shadow.
- `prefers-reduced-motion` disables transforms/transitions (modal renders without animation, cards skip layout animation) without hiding any content.
- Reduced motion also stops the toast progress bar and drag tilt while keeping all state changes.

## Accessibility

- Semantic landmarks: `header`, `main`, `section` per column with `aria-labelledby`, a single `h1`, dialog with `role="dialog" aria-modal="true"` and labelled title.
- Focus trap in the modal, `Esc` closes popovers/menus/modal/drag, focus returns to the trigger; menu items use roving focus; filters are real buttons with `aria-pressed`; switch uses `role="switch"` + `aria-checked`; the composer and search inputs are labelled (visually hidden labels allowed).
- Visible focus ring: 2px spruce outline with offset 3; `:focus-visible` only for keyboard users.
- Live regions: polite status for moves/deletes/filters (`aria-live="polite"`), toast container is a status region; drag ghost is `aria-hidden`.
- Targets: interactive controls at least 32px tall, grips at least 24px but larger hit area on touch; body/secondary text uses softink on panel/card at 4.5:1 or better for body text.
- Pointer dragging is never the only way: menu moves and keyboard opening cover it. `touch-action: none` only on the grip.

## Acceptance checks

- `npm run validate`, `npm run build` and `npm run screenshot -- --slug kanban-project-board-app --check` pass at the repository root.
- The built demo works from `/<slug>` with every asset relative.
- 1440×900, 768 and 390 widths render without horizontal overflow, console errors or failed requests.
- Dragging a card to another column persists across reload; deleting and undoing restores its column and position; reset brings back the eleven seed cards after confirmation.
- Filtering by a query, by two labels and by `Only overdue` yields the expected cards and counts; clear restores all.
- Modal saves title/description/labels/due/checklist/assignees; `Esc` closes and returns focus.
- `prefers-reduced-motion` leaves the board fully usable without transitions.
- `preview.webp` is a 1440×900 screenshot of this build, under 1 MB.