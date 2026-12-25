# Mossy Acres — Cozy Isometric Farm Game

A single-page, offline-first browser farming game. The first screen is the game: a
code-drawn 6 × 6 isometric field in a sheltered valley, four tools (Till, Plant, Water,
Harvest), three crops (Carrot, Turnip, Strawberry), a seed pouch and shop, a
player-controlled day cycle and automatic local saving.

## What it is for

- Casual players who want a calm two-minute farming session with no account, timer or
  backend.
- A reference for a state-driven SVG game in React: a pure reducer, validated
  `localStorage`, an isometric projection built from formulas, keyboard-focusable SVG
  tiles, and a bottom dock / bottom-sheet mobile layout.
- A re-skin starting point: every name, price, colour, initial tile and string lives in
  `src/content.ts`.

## Page structure

| Area | Contents | Key interactions |
| --- | --- | --- |
| Header | Sprout badge, **Mossy Acres** (Fraunces 700, 26 px), *Brindlebrook Farm*, pills *Day 1 · Morning*, *30 sun coins*, *Saved on this device*, buttons *How to play* and *New game* | Help opens the routine dialog; New game asks before clearing the farm; the coin pill shows floating `-4 sun coins` / `+9 sun coins` deltas |
| Board panel | *YOUR FIELD* label, instruction line, 640 × 430 inline-SVG valley scene with 36 interactive tiles | Click/tap or focus + Enter/Space to act; legal tiles highlight and lift 3 px on hover/focus; focus shows a cream + pine double outline; illegal actions nudge the tile and raise a toast |
| Toolbelt | Till, Plant, Water, Harvest buttons, contextual hint, 44 px inspector strip | Selected tool is pine with a sliding underline; inspector reports the last focused/selected tile and the most useful next step; becomes a fixed bottom dock on mobile |
| Day card + Field notes | *Today on the farm*, setting-derived intro, three steps, *End day*, *Watered crops grow overnight.*, *6 × 6 plots*, *4 tools*, *Progress saved locally* | End day plays the 1400 ms dusk → night → morning wash, grows watered non-ready crops by one point, clears watered flags, announces the result; on mobile the steps collapse into a summary with a *How to play* toggle |
| Seed pouch + Seed shop | Three seed chips with counts, three shop rows (thumbnail, name, grow days, sell value, price, *Buy 1*) | Choosing a stocked seed switches to Plant; buying pulses the count and shows a negative delta; unaffordable rows disable and show *Not enough sun coins yet.*; on mobile the shop card becomes a *Seed pouch & shop* button opening a bottom sheet |
| Dialogs | *A little routine* help, *Start a new farm?* confirmation, mobile shop sheet | 160 ms rise/fade, focus trap, Escape to close, focus restored to the trigger; bottom sheets on mobile |
| Toast | Top-centre `aria-live="polite"` status pill | Refusals stay 2.5 s, the day announcement 3.2 s, never steals focus |
| Footer | *Mossy Acres · A quiet little farming game*, *Progress stays in this browser.*, optional credit link | Quiet 52 px row; stacks on mobile and clears the dock |

Initial state: Day 1, 30 sun coins, seed stock 2 / 1 / 0, Till selected, inspector on
row 2, column 2. Five tiles are pre-set to make every visual state discoverable — a
ripe dry Carrot, a watered growing Carrot, a dry Turnip sprout, a watered Strawberry
and one empty tilled plot — leaving 30 grass tiles to till.

## Stack

- Vite 8 + React 19 + TypeScript 7, built with `tsc --noEmit && vite build`; `base:
  './'` so the demo runs from `/cozy-isometric-farm-game/`.
- Vanilla CSS (custom properties, keyframes, `prefers-reduced-motion` overrides) and
  original inline SVG — no Tailwind, canvas, physics or 3D library.
- `lucide-react` 1.96 for the twelve interface icons; `@fontsource/fraunces`
  (600/700) and `@fontsource/nunito-sans` (400/600/700/800) self-hosted; no external
  requests, no source maps, no backend.

## Run it

Requires Node.js 20.19+ or 22.12+ and npm.

```bash
cd templates/cozy-isometric-farm-game
npm install
npm run dev      # local dev server
npm run build    # type-check + production build to dist/
```

From the repository root:

```bash
npm run validate
npm run build -- --slug cozy-isometric-farm-game
npm run screenshot -- --slug cozy-isometric-farm-game
npm run preview
```

## Code map

| File | Role |
| --- | --- |
| `src/content.ts` | Brand variables, palette, crop definitions parsed from `[CROPS]`, initial state values, `BRAND_SLUG` / `STORAGE_KEY`, every visible string and notice |
| `src/game/engine.ts` | Typed state, legal checks, pure reducer, day rollover, persisted-slice conversion |
| `src/game/storage.ts` | Versioned `localStorage` key (`mossy-acres-farm-v1`), strict validation, load/save/clear with corrupt-data fallback |
| `src/game/describe.ts` | Tile status, inspector text and hints, accessible tile names, crop stage selection |
| `src/game/useGame.ts` | Loads once, persists on meaningful changes, runs the 1400 ms day-end timeline, dismisses toasts, exposes reduced-motion state |
| `src/components/` | `Header`, `FarmBoard` (tile geometry + effects), `SceneArt`, `CropArt`, `Toolbelt`, `DayCard`, `SeedPouch`, `SeedShop`, `Dialog`, `Dialogs`, `Toast`, `Footer` |
| `src/styles.css` | Design tokens, layout, components, keyframes, 1440 / 768 / 390 layouts, reduced-motion rules |

## Rules in brief

- **Till** only grass; **Plant** only empty tilled soil with a stocked selected seed
  (consumes one); **Water** only a growing, dry crop; **Harvest** only a ripe crop
  (adds its sell value and leaves empty tilled soil).
- **End day**: 0 ms dusk, 550 ms night, 725 ms advance (watered non-ready crops +1,
  all watered flags cleared, day +1), 1400 ms morning + announcement. Ripe crops stay
  ripe; dry crops do not grow; input is disabled only during the transition and
  double clicks cannot double-advance.
- **Persistence**: version, day, phase, coins, all 36 tiles, inventory, selected tool
  and selected seed are written synchronously after every change. Invalid JSON, wrong
  versions, wrong tile counts, out-of-range values or impossible tile combinations
  start a fresh farm with *A fresh farm is ready.*
- **Reset** removes only this game's key, restores the exact initial board and shows
  *Welcome back to Day 1.*

## Motion and accessibility

- Intro rises header, board, toolbelt and rails by 8 px over 350 ms (60 ms stagger).
- Tiles lift 3 px on hover/keyboard focus (120 ms); plants scale the seed mound from
  0.7 to 1 (220 ms); watering drops three droplets (450 ms); harvesting lifts a ghost
  crop 16 px and fades it (300 ms) with six leaf-and-coin particles (600 ms); buying
  pulses the count (240 ms) and shows a floating delta; clouds drift ±12 px over 18 s;
  ready crops bob 2 px on a staggered 2.8 s loop.
- `prefers-reduced-motion: reduce` disables all decorative motion and resolves End day
  immediately while keeping color and state changes.
- Tiles are keyboard-focusable `role="button"` SVG groups with descriptive names;
  dialogs trap focus, close on Escape and restore focus; toasts are polite live
  regions; controls meet 44 px targets and have visible focus rings.

## Content and data

`src/content.ts` is the single place to re-skin the template: brand, farm name,
setting sentence, currency label, comma-separated crop names (matched in order to the
three crop definitions and palettes), prices, grow days, starting coins/stock/tiles and
the full copy table. `BRAND_SLUG` and the storage key derive from the brand, so a new
brand gets its own save slot without touching components. `index.html` keeps an empty
`<title>` that `vite.config.ts` fills from the same file. Crop artwork is keyed by crop
position (root, bulb, berry) and recoloured from each crop definition.

## Build history

- **2026-12-23 — initial build.** The first draft was generated from a third-party
  VibeFather template prompt (`https://vibefather.ai/t/cozy-isometric-farm-game`). That
  prompt is not committed here; per the repository's [licensing policy](../../../docs/licensing.md)
  `meta.json` declares `source.type: "inspired-by"` with the gallery URL, and
  `prompt.md` is an original brief written from the finished implementation and its
  acceptance checks rather than a copy or paraphrase of the source prompt.
- **Stack.** The implementation uses the repository's current toolchain — Vite 8,
  React 19, TypeScript 7, vanilla CSS and inline SVG — rather than the older
  Vite 5 / React 18 / TypeScript 5 versions named in the source prompt.
- **Prompt revisions.** Before acceptance, `prompt.md` was written from the final
  implementation, including the fixed mobile toolbelt dock (180 px with safe-area
  padding and a short-screen fallback), the 12 px shop metadata, the header's
  ellipsis guard for very large day/coin values, and the scroll padding that keeps
  focused content above the dock. `preview.webp` is captured from the same build.

## Assets and credits

- All game artwork is original code-drawn inline SVG/CSS; no external image files are
  used. See `ASSETS.md` for fonts, icons and library licences.
- Fonts: Fraunces (600/700) and Nunito Sans (400/600/700/800) via Fontsource, SIL Open
  Font License 1.1.
- Icons: Lucide (`lucide-react`, ISC) — interface icons only, never crop sprites.
- Inspiration credit: [VibeFather — Cozy Isometric Farm Game](https://vibefather.ai/t/cozy-isometric-farm-game)
  in the footer (toggle with `brandConfig.credit.show` in `src/content.ts`).
- `preview.webp` is a 1440 × 900 screenshot of the built demo, generated with
  `npm run screenshot -- --slug cozy-isometric-farm-game`.

## Known limits

- Progress lives in this browser's `localStorage`; clearing site data, using another
  browser or another origin starts a fresh farm. There is no cloud sync or export.
- The field is fixed at 6 × 6 with three crops and four tools; there are no levels,
  random events, weather, audio or real-time timers.
- On a 390 px phone the inspector's secondary hint is ellipsized beside the full tile
  state, and the 330 px-tall scene letterboxes the 640 × 430 viewBox to keep the whole
  field visible.
- Crop artwork is designed for a root, a bulb and a berry; renaming crops keeps those
  three silhouettes with the palette supplied in `src/content.ts`.
