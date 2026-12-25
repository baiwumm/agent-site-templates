# Kettle Launch — Kanban Project Board

A calm, paper-toned kanban project board for a small kitchen-goods product launch. Four columns, eleven sample cards, pointer drag-and-drop with a floating ghost card, quick card editing in a modal, live search and label filters, checklist progress, due chips, local persistence and an undo toast for deletions — all in a single static page.

## What it is for

- Small product teams that want a clean project board without signing up for a service.
- A reference for client-side board interactions: pointer-based drag-and-drop, keyboard move menus, optimistic local storage, focus-trapped editing, accessible toasts.
- A starting point to re-skin: all board copy, people, labels and seed cards live in one typed content file.

It is not a collaborative tool. There is no backend, no accounts, no sync and no analytics; every change is saved to this browser's `localStorage`.

## Page structure

| Section | Contents | Interactions |
| --- | --- | --- |
| Top bar | Board name, `Reset board` popover, overdue pill, saved indicator, credit link | Sticky 64px header; reset asks for confirmation in a popover and restores the seed board; credit opens in a new tab |
| Filters bar | Search input, four label pills, `Only overdue` switch, result count, `Clear filters` | Dims non-matching cards across all columns as you type (they stay in place and remain clickable); label pills combine (cards must carry every selected label); clear resets everything |
| Board | Backlog, This week, In progress and Done columns | Four-column grid from 900px wide (`minmax(300px, 1fr)`), scrolls horizontally on narrower desktops; below 900px a column switcher shows one column at a time |
| Column | Colour dot, name, card count, WIP pill on In progress (`n / 4`), empty state | `Add card` (plus icon) opens an inline composer; Enter or `Add card` creates the card and keeps the composer open |
| Card | Title, label rows, due chip, checklist progress, assignee discs, menu | Drag by the grip handle to any column; the menu opens the card, moves it left/right or deletes it with undo; tick a checklist item directly from `CardModal` |
| Card modal | Title, description, labels, due date, checklist, read-only assignees | Focus-trapped dialog with `Esc` to close, save-on-blur title and description, immediate-save labels/due/checklist, delete card; changes persist immediately |
| Toasts | Bottom-centre pill with optional action | Auto-dismiss after 3 seconds, pause on hover or focus, dismissible; delete offers `Undo` and restores the card to its original column and position |

## Stack

- React 19 + TypeScript 7, built with Vite 8 (`base: './'` so the demo runs from `/kanban-project-board-app/`).
- Tailwind CSS 4 through `@tailwindcss/vite`; the palette, fonts and 1480px container are defined in one `@theme` block in `src/index.css`. No `tailwind.config.*` or PostCSS file.
- Motion 15 (`motion/react`) for card layout transitions, modal entrance, drop placeholders and reduced-motion-aware springs.
- `lucide-react` 1.x for interface icons.
- Fonts self-hosted with Fontsource variable packages: Bricolage Grotesque for display, Inter for body.
- No backend, no routing, no API keys and no source maps.

## Run it

Requires Node.js 20.19+ (Vite 8 needs `^20.19.0 || >=22.12.0`) and npm.

```bash
cd templates/kanban-project-board-app
npm install
npm run dev      # local preview
npm run build    # typecheck + production build to dist/
```

From the repository root:

```bash
npm run validate
npm run build                                  # gallery + every template
npm run screenshot -- --slug kanban-project-board-app
npm run preview
```

## Content and data

`src/content.ts` is the single place to change what the board is about: document `meta`, `BOARD`, `PROJECT`, `credit`, `teammates`, `labels`, column definitions, `dueOptions`, the copy table for every visible string, and the eleven seed cards. `src/lib/brand.ts` derives the `localStorage` key from the board name. The document title and description are injected into the built HTML by a small Vite plugin from the same file.

`Kettle Launch` is a fictional demo board: the team members are sample initials with brand colours, the seed cards describe a sample launch plan and all dates are relative labels (`today`, `tomorrow`, `in 3 days`, `next week`). Overdue is computed by comparing a card's due label with the demo "today", so the demo never drifts with the real calendar.

- Saved state is validated on load; a corrupted or outdated shape is ignored and the seed board is shown.
- `Reset board` restores the seed columns, cards and filters but keeps no history — the reset itself cannot be undone.
- Deleting a card shows an `Undo` toast for 3 seconds.

## Motion

- Cards animate layout changes with a spring (`stiffness: 320`, `damping: 28`); dragging uses a lifted ghost card with a slight tilt and a dashed placeholder in the target column.
- Modal backdrop and panel fade/scale in; columns fade up on first render.
- `prefers-reduced-motion` is honoured by the Motion config and by CSS: durations collapse to zero, and the modal renders with duration 0.
- Focus rings use the spruce accent with a 3px offset; hover and pressed states are visible on every interactive control.

## Accessibility

- Landmarks, a single `h1`, labelled inputs and buttons, `aria-expanded` on the composer, `aria-modal` and `role="dialog"` on the card modal.
- The modal traps `Tab`, closes on `Esc` and restores focus to the card that opened it.
- Every card can be moved without dragging through its menu (`Move left`, `Move right`) and opened with the keyboard; drag and drop announces each move through an `aria-live="assertive"` region.
- Toast messages are announced and the progress bar is decorative.

## Build history

This template was built for this repository from the VibeFather "Kanban Project Board App" template prompt (`https://vibefather.ai/t/kanban-project-board-app`). The VibeFather prompt, `DESIGN.md` and other downloaded template files are not committed here — the repository's [licensing policy](../../../docs/licensing.md) forbids redistributing third-party prompts, and `source.type` in `meta.json` is therefore `inspired-by` the gallery page rather than `original`. The implementation under `src/` was migrated to this repository's current stack: Vite 8, React 19, TypeScript 7, Tailwind CSS 4 with CSS-first `@theme`, Motion 15 and `lucide-react` 1.x, with the Vite/Motion/font imports updated and the Tailwind v3 config files removed. `prompt.md` and `preview.webp` describe this final state. The credit link to the VibeFather template page in the reset popover footer is kept as an inspiration credit because the prompt asked for it; it is not a licence requirement.

Prompt revisions: after the first push, `prompt.md` and this README were corrected against the shipped code (read-only assignees, dimming filters, `aria-live` regions, toast copy, reset semantics, ghost and placeholder details). No UI or interaction code changed in that revision.

## Assets and credit

- Fonts: Bricolage Grotesque and Inter via Fontsource (SIL Open Font License 1.1).
- Icons: Lucide (`lucide-react`, ISC).
- Favicon is an original SVG kettle mark written for this template; no third-party artwork is bundled.
- Inspiration credit: [VibeFather — Kanban Project Board App](https://vibefather.ai/t/kanban-project-board-app).
- `preview.webp` is a 1440×900 screenshot of the built page, generated with `npm run screenshot -- --slug kanban-project-board-app`.

## Known limits

- Persistent state is per-browser and per-origin; clearing site data or opening the demo from a different host starts from the seed board.
- Drag-and-drop is pointer-based (mouse, touch, pen); keyboard users move cards through the card menu.
- The modal edits the title and description on blur rather than per keystroke; closing with `Esc` commits any pending change.
- There is no card reordering inside the same column beyond dropping on a position; the menu only moves between columns.
- The demo has fixed columns and WIP limit (4 on In progress, shown as a counter only — it does not block drops).