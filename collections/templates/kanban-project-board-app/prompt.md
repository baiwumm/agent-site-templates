# Build brief — Airwave Desk: Signal & Static podcast pipeline board

Build a complete, production-quality single-page kanban web application called **Airwave Desk** for the fictional weekly narrative tech and culture podcast **Signal & Static**, produced by **Airwave Studio**. The board tracks **Season 04** production from an unpolished story pitch all the way to a scheduled RSS release. It should look like a crisp modern newsroom production desk: cool slate-mist canvas, white surfaces with hairline borders, a deep ink editorial masthead, cobalt primary actions, and coral reserved for past-airdate and destructive signals.

Everything runs client-side in one browser with local persistence. There is no backend, login, multi-user sync, analytics, tracking, or external API.

## 1. Stack, structure, and delivery constraints

- Stack: **Vite 8**, **React 19**, **TypeScript 7** (strict, `noUnusedLocals`, `noUnusedParameters`), **Tailwind CSS v4** through `@tailwindcss/vite` configured only with CSS-first `@theme` in `src/index.css` (no `tailwind.config.*` and no PostCSS config), **Motion 15** (`motion/react`) for layout/enter/dialog/toast motion, and **lucide-react** 1.x for UI icons.
- `package.json` `"name"` stays `"kanban-project-board-app"` and defines `"build": "tsc --noEmit && vite build"`. Commit a synced `package-lock.json`.
- `vite.config.ts` must set `base: './'` and `assetsInlineLimit: 0` and disable source maps so the built `dist/` folder works from any subpath with relative `./assets/` and `./favicon.svg` URLs. Keep a small Vite `transformIndexHtml` plugin (`content-metadata`) that replaces `<title></title>` and `<meta name="description" content="" />` from `meta.title` and `meta.description` imported from `src/content.ts`.
- Keep these exact strings in `index.html`:
  - `<title></title>`
  - `<meta name="description" content="" />`
  - `<meta name="theme-color" content="#141B2D" />`
  - `<link rel="icon" type="image/svg+xml" href="./favicon.svg" />`
  - `<script type="module" src="/src/main.tsx">`
- Every interface string, brand label, seed card, crew member, label, and column definition lives in `src/content.ts`. All runtime assets (fonts, icons, SVG artwork) are local or inline; a production browser load must make **zero external network requests**.
- Any external link anywhere in the product (none are required by the UI) must point only to an IANA reserved documentation domain root — `https://example.com`, `https://example.org`, or `https://example.net` — or be a `mailto:` address. The Reset popover and footer contain plain text only, with no links.

## 2. Fonts and iconography (local only)

Install and self-host two font packages:

- `@fontsource-variable/plus-jakarta-sans` (`^5.3.1`, weight axis 200–800) imported as `@fontsource-variable/plus-jakarta-sans` in `src/fonts.ts`. Verified family name in its CSS: `'Plus Jakarta Sans Variable'`.
- `@fontsource/space-mono` (`^5.3.1`) importing `@fontsource/space-mono/400.css` and `@fontsource/space-mono/700.css` in `src/fonts.ts`. Verified family name: `'Space Mono'`.

In `src/index.css` `@theme` set:

- `--font-sans: 'Plus Jakarta Sans Variable', ui-sans-serif, system-ui, sans-serif;`
- `--font-display: 'Plus Jakarta Sans Variable', ui-sans-serif, system-ui, sans-serif;`
- `--font-mono: 'Space Mono', ui-monospace, SFMono-Regular, monospace;`

Use Plus Jakarta Sans for all headings and UI copy, and Space Mono (regular 400 and bold 700) for the masthead kicker, `SIG-xxx` card serials, stage indices `01`–`05`, count pills, target-date chips, summary counts, and footer storage text. Both typefaces are licensed under SIL Open Font License 1.1 (OFL-1.1). Icons come from `lucide-react` (ISC). The podcast cover mark and `public/favicon.svg` are original inline SVG drawings: a rounded cobalt square containing a white microphone capsule with small grille lines, concentric soundwave arcs above and around it, and one coral recording dot at the bottom-right.

## 3. Content model and domain data (`src/content.ts`)

Export `meta` (`title: 'Airwave Desk — Podcast Pipeline Kanban'` and a 20–240 character English description mentioning the five-stage podcast board, pointer drag-and-drop, brief/checklist editing, label/crew filters, and local saving), `BOARD = 'Signal & Static'`, `STUDIO = 'Airwave Studio'`, `SEASON = 'Season 04'`, and a short `PROJECT` description.

### Column stages

`ColumnId` is the union `'pitch' | 'research' | 'recording' | 'edit' | 'scheduled'`. `COMPLETED_COLUMN_ID` is `'scheduled'`. `ColumnDefinition` is `{ id: ColumnId, name: string, color: string, hint: string }`. Define `columns` in this exact order:

| `id` | `name` | `color` (stage accent) | `hint` |
| --- | --- | --- | --- |
| `pitch` | Pitch inbox | `#64748B` | Angles & story sparks |
| `research` | Research & book | `#2B4CFF` | Sources, guests & facts |
| `recording` | In the booth | `#D97706` | Tape, ambience & reads |
| `edit` | Edit & mix | `#9333EA` | Cuts, masters & promos |
| `scheduled` | Scheduled | `#0E9F8A` | Locked for release |

`ColumnState` is `{ id: ColumnId, cardIds: string[] }`.

### Labels

Define exactly five labels as `{ id, name, color }`:

- `{ id: 'interview', name: 'interview', color: '#2B4CFF' }`
- `{ id: 'field-tape', name: 'field tape', color: '#0E9F8A' }`
- `{ id: 'script', name: 'script', color: '#D97706' }`
- `{ id: 'mix', name: 'mix', color: '#9333EA' }`
- `{ id: 'sponsor', name: 'sponsor', color: '#E5484D' }`

### Crew (`teammates`)

Define four fictional crew members with the exact four-key shape `{ initials, name, color, textColor }`:

- `{ initials: 'MC', name: 'Maya Chen', color: '#2B4CFF', textColor: '#FFFFFF' }`
- `{ initials: 'TL', name: 'Tomas Lind', color: '#0E9F8A', textColor: '#FFFFFF' }`
- `{ initials: 'BO', name: 'Bea Okafor', color: '#D97706', textColor: '#1A1205' }`
- `{ initials: 'RO', name: 'Rafa Ortiz', color: '#9333EA', textColor: '#FFFFFF' }`

### Cards and seed distribution

`Due` is `'today' | 'tomorrow' | 'in 3 days' | 'next week' | null`. `dueOptions` maps those four non-null values to title-case labels `Today`, `Tomorrow`, `In 3 days`, `Next week`. `CheckItem` is `{ text: string, done: boolean }`. `Card` is:

`{ id: string, title: string, desc: string, labels: string[], due: Due, done?: boolean, overdue?: boolean, assignees: string[], checks: CheckItem[] }`

Write **14 original podcast production seed cards** with varied brief descriptions (`desc`), lowercase production checklist steps (`checks`, 2–5 items each, partially ticked for active work and fully ticked for completed scheduled work), valid label IDs (1–2 per card), and valid crew initials (1–2 per card). Include these titles distributed exactly as follows:

- **Pitch inbox (3):** `Pitch episode: tidal energy myths`, `Design Night Trains episode cover`, `Draft 60-word cold-open narration`.
- **Research & book (3):** `Book acoustics researcher on urban bee hum`, `Fact-check ferry noise figures` (`due: 'today'`, `overdue: true`), `Confirm harbor guest travel window`.
- **In the booth (2):** `Record dawn market street ambience` (`due: 'today'`, not overdue — shows due-soon styling) and `Record pre-roll member drive read` (also `due: 'today'` without `overdue`).
- **Edit & mix (4):** `Edit interview tape: 32 min down to 18` (`due: 'today'`, `overdue: true`), `Master final mix to -16 LUFS`, `Cut 20s audiogram for socials`, `Write show notes with chapter markers`.
- **Scheduled (2):** `Schedule Tuesday 06:00 feed drop` and `Publish trailer into RSS feed`, both with `done: true` and all checklist items done.

Exactly two seed cards have `overdue: true` (`Fact-check ferry noise figures` and `Edit interview tape: 32 min down to 18`, both with `due: 'today'`), so the masthead badge reads `2 past airdate` at seed, while both `In the booth` cards keep `due: 'today'` without `overdue` so due-soon amber styling is visible too.

`copy` holds every visible UI string grouped by area (`topbar`, `summary`, `filters`, `board`, `card`, `modal`, `toasts`, `announcements`, `footer`), including:

- Topbar planning subtitle `Weekly narrative tech & culture show · 5-stage editorial pipeline`, overdue label formatter `${count} past airdate`, `Reset board`, reset title `Restore the sample episode pipeline?`, `Filter by label`, `All labels`, `Assignees`, search placeholder `Search episodes, scripts, guests…`, modal headings/labels `Episode brief`, `Production checklist`, `Assign crew`, `Target date`, composer placeholder `New pitch or production task…`, per-column empty hints (Pitch inbox uses `Drop a pitch here`), toast strings `Pitch added`, `Moved to <stage>`, `Card removed` with `Undo`, `Sample episode pipeline restored`, saved label `Saved in this browser`, and save failure label `Not saved — retry`.

Export deep-cloning `createSeedCards()` and `createSeedColumns()` so Reset never mutates shared seed arrays.

## 4. State, persistence, validation, and `done` semantics

Build a tiny external store in `src/store/board.ts` using `useSyncExternalStore` with shape:

`BoardState = { columns: ColumnState[], cards: Record<string, Card>, filters: BoardFilters }` where `BoardFilters` is `{ q: string, labels: string[], assignees: string[], overdueOnly: boolean }`.

- Storage key: `src/lib/brand.ts` lowercases `BOARD`, maps `&` to ` and ` so `Signal & Static` becomes `signal and static`, replaces non-alphanumeric runs with `-`, and trims leading/trailing dashes to form `boardSlug` (`signal-and-static`). It exports `storageKey` equal to `boardSlug` plus `:board` (producing `signal-and-static:board`). `brand.ts` also exports `cardCode(cardId)` hashing the card ID to a stable `SIG-100`–`SIG-999` code so serials never change when cards move.
- **Storage safety:** `src/lib/storage.ts` exports `safeGet<T>(key)` and `safeSet<T>(key, value)`. These are the **only** places in the codebase that reference `window.localStorage`, and each `getItem`/`setItem` plus `JSON.parse`/`JSON.stringify` must sit inside a `try { ... } catch { ... }` block (`safeGet` returns `null` on failure; `safeSet` returns `boolean`). When storage is blocked or quota is exceeded, state continues mutating in memory without throwing, persistence status becomes `'error'`, the masthead shows a `Not saved — retry` button (`retryPersist`) and tooltip explaining changes are memory-only, and the footer shows a memory-only status line instead of `Saved locally in this browser`.
- **Load validation (`isValidState`):** validate the restored unknown JSON before accepting it; otherwise start from a fresh seed state. Require:
  - `columns` has length 5, every `id` in `validColumnIds` (`pitch`, `research`, `recording`, `edit`, `scheduled`) with no duplicates;
  - `cards` is a plain object whose entries all pass `isValidCard`: `card.id === key`, non-blank trimmed `title`, string `desc`, `due` is `null` or one of `dueOptions` values, `done`/`overdue` absent or boolean, `labels` unique strings from the 5 label IDs, `assignees` unique strings from the 4 crew initials, and `checks` array of `{ text: string, done: boolean }`;
  - every `cardIds` entry exists in `cards`, no card ID appears twice, and the union of `cardIds` equals all keys of `cards`;
  - `Boolean(card.done)` equals whether the card sits in `COMPLETED_COLUMN_ID` (`scheduled`);
  - `filters` has string `q`, boolean `overdueOnly`, unique allowlisted `labels`, and unique allowlisted `assignees`.
- **Actions:**
  - `moveCard(cardId, targetColumnId, targetIndex?)` returns `boolean` (true when state commits). Remove from source, clamp insertion index into target (default end), insert, and set `done = (targetColumnId === COMPLETED_COLUMN_ID)` so entering `Scheduled` marks a card done and moving it out clears `done`. Return `false` without committing on invalid IDs or a true no-op (same position and unchanged `done`).
  - `addCard(columnId, title)` trims non-empty titles, creates a card with `id` from `crypto.randomUUID()` (with counter/random fallback), empty `desc`/`labels`/`assignees`/`checks`, `due: null`, and `done` matching whether `columnId` is `scheduled`. Prepend it to the stage's `cardIds` so it appears immediately at the top of the column.
  - `updateCard(cardId, updates)` merges updates while preventing `id` changes and recomputing `done` from the card's current column so it can never drift out of sync.
  - `deleteCard(cardId)` returns `{ card, columnId, index } | null`; `restoreCard(payload)` re-inserts at the original index (`Math.min(index, length)`) without duplicating IDs; `toggleCheck(cardId, checkIndex)` flips one checklist step; `setFilters(partial)` merges filter state; `resetBoard()` writes fresh seed state; `retryPersist()` retries `safeSet` on current state. All mutating actions persist the whole state (including filters) through `safeSet`.

## 5. Palette and Tailwind tokens

Define these exact tokens in `@theme` in `src/index.css` (no warm beige paper backgrounds or paper grain textures):

- `--color-canvas: #F2F4F8` (page background, cool studio mist)
- `--color-surface: #FFFFFF` (cards, toolbars, modal, menus, popover)
- `--color-subtle: #F8FAFC` (column panel surface and quiet fills)
- `--color-line: #DCE2EC` (1px borders)
- `--color-ink: #141B2D` and `--color-masthead: #141B2D` (dark masthead and toast surfaces, primary text)
- `--color-muted: #5A6478` (secondary text)
- `--color-cobalt: #2B4CFF`, `--color-cobalt-deep: #1F3AD6`, `--color-cobalt-mist: #EEF2FF`
- `--color-coral: #E5484D`, `--color-coral-deep: #B4232A`
- `--color-teal: #0E9F8A`, `--color-teal-deep: #0B6E62`
- `--color-amber: #D97706`, `--color-amber-deep: #92400E`
- `--color-violet: #9333EA`
- `--container-shell: 90rem` (1440px container -> `max-w-shell`) and `--ease-out: cubic-bezier(0.22, 0.61, 0.36, 1)`.

Base CSS: white/ink antialiased typography, `min-width: 320px` on `html`/`body`, `overflow-x: clip` on `body` so the page never scrolls horizontally, `::selection` white on cobalt, visible `:focus-visible` outline `2px solid #2B4CFF` with 2px offset (and lighter `#9DB0FF` outline inside `.masthead-band`), native search cancel button hidden, `.drag-handle { touch-action: none; user-select: none; }`, smooth checklist strikethrough color transition, `.progress-fill` width transition, `.animate-placeholder` fade from opacity 0.35 to 1 (never from 0), and `.toast-progress` `scaleX(1)` to `scaleX(0)` over 3 seconds with left origin and pausable `animation-play-state`.

## 6. Layout skeleton

### Dark editorial masthead (`Topbar.tsx`)

Full-width non-sticky `<header className="masthead-band relative z-30 bg-masthead text-white">`, inner container `mx-auto max-w-shell px-4 py-5 sm:px-6 lg:px-8 lg:py-6`, flex column below `lg` and `lg:flex-row lg:items-center lg:justify-between` at desktop (~110–124px tall at 1440px).

- Left: 52px square (`h-13 w-13`) rounded-xl podcast cover SVG on cobalt with microphone capsule, soundwave rings, and coral dot; beside it a mono uppercase kicker (`AIRWAVE STUDIO · SEASON 04 PIPELINE` in light periwinkle `#9DB0FF`), `<h1>` `Signal & Static` (Plus Jakarta Sans extrabold, 24px / 32px leading, tight tracking), and the planning subtitle.
- Right (`flex flex-wrap items-center gap-2.5`): coral past-airdate badge (`bg-coral/15 border-coral/40 text-[#FF9E9E]`, mono `${count} past airdate`) shown when total overdue count > 0; a dark translucent `4 crew` pill containing four overlapping crew initials discs with border-masthead rings; a saved indicator (teal dot + `Saved in this browser` text on wide screens) or a coral `Not saved — retry` button when persistence status is `'error'`; and a dark-outline `Reset board` button (`border-white/20 bg-white/6 hover:bg-white/12`) with a RotateCcw icon.
- Reset popover: anchored below the button (`absolute right-0 top-11 z-50 w-72 rounded-xl border border-line bg-surface p-4 text-ink shadow-xl`), `role="dialog"` with `aria-labelledby` pointing to `Restore the sample episode pipeline?`, short explanation, `Cancel` and cobalt `Restore sample` buttons, and **no links or footer attribution area**.

### Two-tier toolbar inside `max-w-shell`

`<main>` uses `mx-auto w-full max-w-shell flex-1 px-4 pb-8 pt-4 sm:px-6 lg:px-8`.

- **Tier 1 — filter bar (`FiltersBar.tsx`):** white `rounded-xl border border-line bg-surface p-3 shadow-xs` card with a `flex flex-wrap items-center gap-x-3.5 gap-y-3` row containing:
  - Search input (`type="search"`, growing `min-w-52 flex-1 sm:max-w-xs`, magnifier icon, `X` clear button when non-empty, placeholder `Search episodes, scripts, guests…`).
  - `Filter by label` group (`role="group"`): `All labels` chip (active when no labels selected, clears label filter) plus five label chips with colored dots and lowercase names; active chips use inline tinted background, colored border, darkened text, and a subtle ring. Label filtering uses `aria-pressed` buttons.
  - `Assignees` group: label plus the four crew initials discs as `aria-pressed` toggle buttons with `ring-2 ring-cobalt ring-offset-2` when active.
  - `Past airdate only` switch (`role="switch"`, `aria-checked`).
  - Right-aligned (`ml-auto`) mono `Showing X of Y cards` counter with `aria-live="polite"` and a cobalt `Clear filters` button whenever any filter facet is non-default.
- **Tier 2 — pipeline summary strip:** white slim card `mb-4 mt-3 rounded-xl border border-line bg-surface px-4 py-3 shadow-xs` with `flex-col xl:flex-row xl:items-center xl:justify-between` layout: per-stage mini counts in stage order (colored dot + stage name + mono count, separated by small chevrons on `sm`+) and a right-side block with mono `X of Y episodes scheduled` and a teal progress bar whose width is `Math.round((scheduledCount / total) * 100)%` (track `aria-hidden="true"`, inner `.progress-fill`).

### Five-stage board (`Board.tsx`, `Column.tsx`, `ColumnHeader.tsx`, `CardTile.tsx`)

- Grid: `grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5` — 1 column stacked below 768px, 2 columns at `md`, 3 at `lg`, and 5 equal columns across the container at `xl` (~262px each at 1440px). Render **all five columns at every breakpoint** (no mobile column switcher and no horizontal board scroll strip).
- Column panel: `<motion.section data-column-id={...}>` `rounded-xl border border-line bg-subtle shadow-xs` (`border-cobalt/60 bg-cobalt-mist/50 shadow-md` when hovered during drag), a 4px top accent bar in the stage color, then:
  - `ColumnHeader`: tinted mono index square `01`–`05`, bold `h2` stage name, count pill (`n` normally, `shown/n` when filtered, with descriptive `aria-label`), and a `+` header button (`h-7 w-7`, `aria-expanded`) that toggles the inline composer. Second line shows the stage `hint`.
  - Cards stack with `gap-2.5` inside a `min-h-20` drop region. True empty columns show a dashed per-column hint box; non-empty columns where all cards are filtered out show a small `No cards match the active filters` note.
- Card (`CardTile`): `rounded-xl border border-line bg-surface p-3 pl-3.5 shadow-sm hover:shadow-md` with a thin colored left accent strip in the column color. Top row (`h-7`) has `SIG-xxx` mono code, a teal `Scheduled` uppercase badge when `done`, and on the right a grip drag handle (`GripVertical`) plus the `CardMenu` chevron trigger. Below is a full-width open `<button>` with descriptive `aria-label` containing a 2-line clamped bold title, flex-wrap tinted label pills (soft hex-alpha background + darkened accent text computed in `src/lib/color.ts`), and a footer with due chip (`CalendarClock` icon; coral with `Flag` icon when past airdate, amber for today/tomorrow when not overdue, muted otherwise, teal with strikethrough when `done`), `n/m` checklist count with a check icon, and overlapping crew initials discs.
- Footer: slim white surface with top border inside `max-w-shell`, left plain text `Airwave Studio · Fictional podcast production board` and right mono `Saved locally in this browser` (or memory-only note on storage error). No external links.

## 7. Interaction specifications

### Pointer drag-and-drop (`Board.tsx` + `src/lib/dnd.ts`)

- Drag starts from the grip handle's `onPointerDown` (`touch-action: none`); ignore non-left mouse buttons. Measure the card tile's bounding rect, capture the pointer on the board container (`board.setPointerCapture`), record pointer offset, card width/height, source column, and index, and call `event.preventDefault()`/`stopPropagation()` so text/buttons do not activate.
- While dragging, exclude the dragged card from its column's rendered card list and render:
  - a fixed, `pointer-events-none`, high-z (`z-70`) ghost card following the pointer with slight scale (`1.02`) and tilt (`1.5deg`) when motion is allowed;
  - dashed cobalt-tinted `DropPlaceholder` divs at the exact `dropIndex` among remaining cards in the hovered column (both source and target columns).
- `hitTestColumn(x, y, draggingCardId)` in `src/lib/dnd.ts` scans visible `[data-column-id]` elements by `getBoundingClientRect`, finds which section contains the pointer, collects its `[data-card-id]` tiles excluding `draggingCardId`, and returns `{ columnId, index }` where `index` is the first tile whose vertical midpoint is below `y` (or the tile count for the end of the column). This works identically for 5-across, wrapped `md`/`lg` grids, and stacked mobile sections.
- During an active drag, run a `requestAnimationFrame` loop calling `verticalAutoScroll(pointerY)` which scrolls the window when the pointer is within 64px of the viewport top or bottom. Cancel on `Escape`, `pointercancel`, window `blur`, `visibilitychange` when hidden, or lost pointer capture (guarded so releasing capture on drop does not re-cancel).
- On `pointerup`, run `hitTestColumn` again at release coordinates. Only commit if a column contains the release point — releasing outside any column cancels cleanly. When `boardActions.moveCard` returns true, show `Moved to <stage>` toast and set `aria-live="assertive"` text `<title> moved to <stage>`.

### Accessible card moves without dragging (`CardMenu.tsx` and modal stage select)

- `CardMenu` portals to `document.body` with `role="menu"` (`w-56`, `max-h-[calc(100vh-2rem)] overflow-y-auto`, fixed positioning clamped within an 8px viewport margin and flipping above the trigger when there is insufficient space below). Update position on window resize and capture-phase scroll.
- Menu items (`role="menuitem"` buttons): `Open episode brief`; a `Move to stage` section label followed by `Move left`, `Move right` (disabled at first/last stage) and all five stage names (current stage disabled with a teal check icon); divider; coral `Delete` item.
- Keyboard support: `ArrowDown`/`ArrowUp` on trigger opens and focuses first/last enabled item; `ArrowDown`/`ArrowUp` wrap through enabled items inside the menu; `Home`/`End` jump to first/last; `Escape` closes and focuses the trigger; `Tab` closes cleanly; pointer down outside closes without focus theft.
- Menu `Move left`/`Move right`/stage moves and modal stage select all append the card to the end of the target stage via `boardActions.moveCard`, keep or move focus to the moved card's open button (menu moves), show a `Moved to …` toast (menu moves), and announce via `aria-live="assertive"`.

### Quick add composer (`Composer.tsx`)

Header `+` expands `Composer` directly under the column header. On mount focus its input (placeholder `New pitch or production task…`). `Enter` or `Add card` calls `onAdd(title)`; when a card is created, clear the input, keep the composer open and focused for more entries, show `Pitch added` toast, and announce `<title> added to <stage>`. `Escape` (stop propagation so nothing else closes) or the `×` cancel button clears the draft, collapses the composer, and restores focus to the header `+` button via `requestAnimationFrame`.

### Episode brief modal (`CardModal.tsx` + field components)

- Controlled drafts for `title` and `desc` inside the modal; commit non-empty trimmed title (empty title reverts on blur) and `desc` on blur, and flush pending changes when closing via `Escape`, backdrop pointer down, close `×`, or `Done`. Show a brief teal `Saved` check indicator whenever a field saves.
- Fields in order: `Title`, `Episode brief` textarea, two-column row (`sm:grid-cols-2`) with `Production stage` select (calls `onMoveStage` immediately + saved tick) and `Target date` select (`DuePicker`), `Labels` toggle pills (`LabelPicker`, `aria-pressed`, immediate save), `Production checklist` (`CheckList` with progress bar, `N of M steps complete` text, `role="checkbox"` `aria-checked` toggle rows, per-row remove button with item-specific `aria-label`, and input + `Add` with Enter support), and `Assign crew` 4-button grid (`sm:grid-cols-2`) toggling crew initials in `card.assignees` with `aria-pressed` and immediate save. Footer has coral-outline `Delete card` and primary cobalt `Done`.
- Modal behavior: `role="dialog" aria-modal="true" aria-labelledby="card-dialog-title"` over a `bg-ink/45 backdrop-blur-xs` fixed backdrop (`z-50`). Focus title input on open, trap `Tab` and `Shift+Tab` among visible enabled controls, handle `Escape` once (flush drafts and close), and on cleanup return focus to the element that opened it (or the first card button if it was deleted). Deleting from the modal closes it, deletes the card, focuses a sibling card button (next or previous in that column), and offers Undo.

### Live filters (`src/lib/filters.ts`)

- Text query (trimmed, case-insensitive) matches title, `desc`, label names, or crew names/initials.
- Labels use AND semantics (`filters.labels.every(id => card.labels.includes(id))`); `All labels` clears label selection.
- Crew filter uses OR semantics across selected crew (`assignees.length === 0` or some selected initials in `card.assignees`).
- `overdueOnly` keeps cards where `isOverdue(card)` is true: `Boolean(card.overdue && !card.done && card.due === 'today')`. `isDueSoon(card)` is true for non-done, non-overdue cards with `due` `'today'` or `'tomorrow'`.
- Non-matching cards remain mounted in place at `opacity: 0.25` (matching cards at `1`) so filtering never reflows columns; they remain clickable and keyboard-focusable. `Clear filters` resets `{ q: '', labels: [], assignees: [], overdueOnly: false }`.

### Toasts (`Toasts.tsx` + timer state in `BoardPage.tsx`)

- Bottom-center fixed stack (`z-70`, max width `max-w-105`, centered with `-translate-x-1/2`, `aria-live="polite"`), dark ink rounded-xl cards with text, optional cobalt action button, circular `×` dismiss button (`Dismiss notification`), and a bottom 2px cobalt `.toast-progress` bar.
- Each toast auto-dismisses after 3000ms using tracked timers storing `{ remaining, started, paused }`. Hovering (`onMouseEnter`/`onMouseLeave`) or focusing within (`onFocus`/`onBlur` when focus leaves the card) pauses both the remaining timeout and the CSS progress animation (`animation-play-state: paused`) and resumes both on exit. Show at most three toasts by slicing older ones when adding a fourth.
- Deleting a card passes `Undo` as the toast action; clicking Undo restores the card to its original column and index and focuses its button. Reset clears existing toast timers, restores seed state and default filters, and shows `Sample episode pipeline restored`.

## 8. Reset popover focus handling

- Toggle `confirming` state in `Topbar`. When it opens, focus the `Cancel` button on the next animation frame. Register a `window` keydown listener for `Escape` (close popover and focus the `Reset board` trigger button) and a `window` `pointerdown` listener that closes without stealing focus when the click target is outside the popover wrapper; clean up listeners and the animation frame on close/unmount.
- `Cancel` closes and focuses the trigger. `Restore sample` closes and focuses the trigger, then calls `onReset()` from `BoardPage`.

## 9. Motion and `prefers-reduced-motion`

- Use `useReducedMotion()` from `motion/react` in every animated component (`Board`, `Column`, `CardTile`, `CardModal`, `Toasts`). Set `initial={reduceMotion ? false : { ... }}` on all entrances and `exit={reduceMotion ? undefined : { ... }}` on exits so no element ever renders stuck at `opacity: 0` under reduced motion. Disable layout transitions (`layout={reduceMotion ? false : 'position'}`, `layoutId` undefined when reduced) and ghost tilt when `reduceMotion` is true.
- Add a global `@media (prefers-reduced-motion: reduce)` block in `src/index.css` collapsing animation/transition durations to `0.01ms`, explicitly setting `.animate-placeholder` and `.toast-progress` to `animation: none !important`, and `.progress-fill` to `transition: none !important`. Progress bars and state updates still work instantly without motion.

## 10. Canonical Tailwind CSS v4 utility rules

All utility classes in `.html`, `.css`, `.js`, `.jsx`, `.ts`, and `.tsx` must use canonical Tailwind v4 forms:

- Spacing and sizing use numeric spacing multiples (where `1` unit = 4px): write `w-px`, `w-0.5`, `h-1`, `h-0.5`, `h-1.5`, `h-4.5`, `h-5.5`, `h-13`, `p-0.5`, `gap-4`, `top-2.5`, `max-w-80`, `max-w-140`, `max-w-shell`, `-space-x-1.5` instead of arbitrary integer-pixel brackets such as `w-[1px]`, `w-[2px]`, `h-[4px]`, `max-w-[1200px]`, `p-[2px]`, `top-[10px]`, `gap-[16px]`, `min-h-[64px]`, or `-left-[1px]`. Prefer `calc()` with `rem` units (e.g. `max-h-[calc(100vh-2rem)]`) whenever a bracket calc is needed.
- Opacity uses integer slash modifiers without brackets: `bg-cobalt/10`, `bg-white/6`, `bg-white/12`, `text-white/70`, `ring-cobalt/20`, never forms like `bg-white/[0.06]` or `/[0.1]`.
- Transforms and z-index use numeric utilities: `rotate-6`, `-rotate-4` (never `rotate-[6deg]` or `rotate-[-4deg]`), `scale-98` (never `scale-[0.98]`), `z-50`, `z-70` (never `z-[70]`).
- Keep brackets for values without exact canonical utilities: colors (`bg-[#141B2D]` — prefer theme tokens), custom shadows, `grid-cols-[...]` templates, font sizes (`text-[10px]`, `text-[11px]`), and `calc(...)` with rem. Prefer built-in utilities such as `line-clamp-2`, `rounded-xl`, `rounded-lg`, `shadow-xs`, `shadow-sm`, `shadow-md` rather than arbitrary variants or radius brackets.
- Dynamic colors from data (label tints, crew disc fills, stage accent bars) must be applied via inline `style={{ backgroundColor, borderColor, color }}` so Tailwind's static scanner always sees complete literal class names (never interpolate partial class names like `` `bg-${color}` ``).

## 11. `meta.json` and gallery metadata

`meta.json` must validate against `schema/template.schema.json` with:

- `"$schema": "../../../schema/template.schema.json"`, `"type": "templates"`, `"slug": "kanban-project-board-app"`, `"category": "dashboard"`, `"createdAt": "2026-12-20"`, `"license": "MIT"`, `"entry": "index.html"`, `"preview": "preview.webp"`, `"buildOutput": "dist"`.
- `"title": "Airwave Desk — Podcast Pipeline Kanban"` and the same 20–240 character English `"description"` as `meta.description` in `src/content.ts`.
- `"style": "editorial"`, `"tags"` of six unique lowercase kebab-case tags (`kanban`, `podcast`, `editorial`, `drag-and-drop`, `project-board`, `localstorage`), `"stack": ["vite", "react", "typescript", "tailwindcss", "motion"]`.
- `"models"` exactly `["DeepSeek Harness:loomy/deepseek-v4.1-flash-1214", "WorkBuddy:DeepSeek-V4.1-Flash"]`.
- `"source": { "type": "original" }` with no `url` field.
- `"i18n"` containing only `"zh"` with `title` `Airwave Desk 播客选题流水线看板` and a 20–240 character Chinese description about the five-stage podcast pipeline from pitch inbox through research/booking, booth recording, edit/mix, and scheduling, with drag-and-drop, card brief/checklist editing, label and producer filtering, and local auto-save (trimmed, no extra keys).

## 12. Acceptance criteria

- [ ] `npm run build` (`tsc --noEmit && vite build`) exits 0 from the item directory; `dist/index.html` contains the non-empty `Airwave Desk — Podcast Pipeline Kanban` title, the meta description, `theme-color` `#141B2D`, `./assets/` script/style URLs, and locally bundled Plus Jakarta Sans and Space Mono `.woff2` files.
- [ ] Tailwind canonical class scanner reports `[]` across `.html`, `.css`, `.js`, `.jsx`, `.ts`, and `.tsx` sources.
- [ ] All five stages render in order with exact names, accent hexes, `01`–`05` mono indices, and 3 / 3 / 2 / 4 / 2 sample cards (14 total); every seed card label ID, crew initial, and `seedColumns` `cardIds` reference resolves and each card appears in exactly one column.
- [ ] Exactly two seed cards are past airdate (`due: 'today'`, `overdue: true`, not done) and masthead badge reads `2 past airdate`; the two seed `Scheduled` cards have `done: true` and `2 of 14 episodes scheduled` appears beside the summary progress bar.
- [ ] Dark masthead, white filter toolbar, summary strip, and responsive board render without horizontal overflow at 1440px (`xl:grid-cols-5`, five columns in one row), 1024–1279px (`lg:grid-cols-3`), 768px (`md:grid-cols-2`), and 390px (`grid-cols-1` with all five stage sections stacked and visible).
- [ ] Pointer dragging by the grip handle moves and reorders cards within and between stages on both single-row and wrapped grids, shows the ghost card and insertion placeholder, scrolls the page vertically near viewport edges, cancels on `Escape` or release outside columns, and persists after reload.
- [ ] Card menu moves left/right/to any stage with keyboard navigation, keeps focus on the moved card, and announces moves in the live region; modal `Production stage` select moves cards both into and out of `Scheduled` and syncs `done`.
- [ ] Quick composer `+` toggles from column headers, focuses its input, prepends new cards at the top of the stage, shows `Pitch added`, and closes on `Escape` returning focus to the `+` trigger.
- [ ] Episode brief modal edits title, brief, stage, target date, labels, checklist (toggle/add/remove and progress), and crew assignment; traps `Tab`, closes on `Escape` while saving pending drafts, and restores focus to the opener card.
- [ ] Search, label AND filters (`All labels` clears), crew OR filters, and `Past airdate only` switch update `Showing X of Y cards` and dim non-matching cards to 25% without removing them; `Clear filters` restores all cards to full opacity.
- [ ] Deleting from a card menu or modal shows an `Undo` toast; Undo restores the card to its exact stage and index. Toasts pause countdown and progress bar on hover/focus and dismiss automatically after 3 seconds otherwise.
- [ ] Reset board popover focuses Cancel on open, closes and refocuses `Reset board` on `Escape`/`Cancel`, restores the exact 14-card seed board and clears filters on confirm, and contains no external links.
- [ ] Corrupt JSON, old column IDs, unknown label IDs or crew initials, duplicate/missing card placements, and mismatched `done` flags in stored JSON all reset safely to seed state; simulated `localStorage` `getItem`/`setItem` exceptions never crash the app and surface the `Not saved — retry` button and memory-only footer text.
- [ ] No code outside `src/lib/storage.ts` references `localStorage`, and `src/lib/storage.ts` accesses `window.localStorage` only inside `try/catch`.
- [ ] `prefers-reduced-motion: reduce` (forced or OS setting) leaves every card, modal, and placeholder fully visible with no entrance opacity-0 flash, no layout motion, and no infinite or running toast-progress animation.
- [ ] Production page load issues zero external network requests; all fonts, icons, scripts, styles, and favicon are local or inline.
