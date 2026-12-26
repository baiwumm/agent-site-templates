# Skyline Leafworks — Rooftop Tea Garden Game

**Skyline Leafworks** is a calm, single-page isometric rooftop tea garden game set
on **Halcyon Roof · Block 14**, twelve storeys above the morning tram lines. On a
6 × 6 deck of weathered concrete roof pavers you frame timber planter beds,
cultivate three specialty tea cultivars, mist foliage with fine spray and hand-pluck
ripe flushes into woven baskets while trading cuttings in the **Tea market** and
advancing through city sky phases.

It opens straight into the game — no landing page, account, backend, timer pressure
or network dependency — and saves automatically in the browser.

## Who it is for

- Players who want a quiet two-minute session with mouse, touch or keyboard.
- Makers looking for a clean state-driven SVG game architecture: a pure reducer,
  validated local persistence, formula-based isometric projection, accessible SVG
  tiles and responsive HUD/sidebar/dock layouts.
- Customisers: brand names, palette, cultivar balance, starting board and every
  visible string live in `src/content.ts`.

## Gameplay and economy

### Tools

The internal `ToolId` values (`'till'`, `'plant'`, `'water'`, `'harvest'`) stay fixed
in the engine so reducer and storage invariants stay solid; only human-visible names
and hints are rooftop tea vocabulary.

| Visible tool | Internal `id` | Legal target | Effect | Hint |
| --- | --- | --- | --- | --- |
| **Build bed** | `'till'` | Bare Roof paver | Frames a cedar planter bed over the concrete slab (`kind` becomes `'tilled'`). | Frame a timber planter over a paver. |
| **Plant** | `'plant'` | Empty Planter bed with a stocked selected cultivar | Consumes one cutting from the Cutting tray and sets progress 0, unmisted. | Set chosen tea cuttings into a planter bed. |
| **Mist** | `'water'` | Growing, unmisted, not-yet-ripe tea bush | Marks foliage misted (`watered: true`) so it can grow overnight. | Mist foliage so leaves unfurl overnight. |
| **Pluck** | `'harvest'` | Ripe tea bush (`progress >= growDays`) | Adds its `sellValue` in tea tokens and leaves an empty, dry Planter bed. | Pluck ripe flushes for tea tokens. |

Illegal actions never spend tokens or change tiles: they nudge the tile for 180 ms
and show a polite warning toast for 2.5 s with the exact reason, such as:

- Build bed on a bed: *Only a bare roof paver can take a new planter frame.*
- Plant on a paver / occupied / no stock: *Build a planter bed on this paver first.* / *A tea bush is already growing in this planter.* / *Choose a cultivar with cuttings in your tray.*
- Mist on paver / empty / already misted / ripe: *Build a planter bed and plant tea before misting.* / *Plant tea cuttings before misting.* / *This foliage is already finely misted.* / *These flushes are ripe — pluck them instead.*
- Pluck unbuilt / empty / growing: *Only ripe flushes can be plucked.* / *Nothing is planted in this planter yet.* / *Only ripe flushes can be plucked — mist and close the day.*

### Cultivars and Tea market prices

| Cultivar | Grow days | Cutting cost | Pluck value | Net margin | Visual character |
| --- | --- | --- | --- | --- | --- |
| **Silver Needle** | 2 days | 4 tea tokens | 10 tea tokens | +6 | Upright silvery-jade stems, narrow lanceolate leaves, fuzzy ivory-silver terminal buds |
| **Iron Goddess** | 3 days | 6 tea tokens | 15 tea tokens | +9 | Compact rounded glossy oolong shrub, serrated dark-emerald leaves, plump tip flushes |
| **Golden Tips** | 4 days | 9 tea tokens | 24 tea tokens | +15 | Woody branching stems, olive mature leaves, copper-amber unfurling buds and tips |

Growth stages derived from `progress`:

- `progress === 0` → rooted tea cutting stage (`'seed'` stage key).
- `0 < progress < growDays` → `'sprout'` when `progress / growDays < 0.5`, else `'leafy'`.
- `progress >= growDays` → `'ripe'`, with a golden ground ring, tiny woven harvest
  basket and sparkle. Ripe flushes never need misting and stay ripe overnight.

In the **Tea market**, buying one cutting costs `seedCost` tea tokens, adds `+1` to
that cultivar's Cutting tray stock, pulses the count and shows a floating negative
token delta. Plucking shows a positive delta of the cultivar's sell value. Selecting
a cultivar in the Cutting tray sets it as the active cutting and switches to the
**Plant** tool automatically if at least one cutting is in stock.

### Phases and closing the rooftop day

Sky phases map internal `PhaseId` values to city sky labels:

| Internal `phase` | Visible label | Rooftop mood |
| --- | --- | --- |
| `'morning'` | First light | Cool mist lifts off the glass towers. |
| `'dusk'` | Golden hour | Amber light warms the brick coping. |
| `'night'` | Blue hour | City windows glow below the tea lights. |

Clicking **Close rooftop day** (busy label *Turning the sky…*) plays a 1400 ms
transition in normal motion: phase becomes `'dusk'` at 0 ms, `'night'` at 550 ms,
overnight growth advances at 725 ms, and morning returns at 1400 ms with a polite
announcement. Under `prefers-reduced-motion: reduce` it resolves immediately in a
single `end-day-immediate` step.

Overnight rules: every misted, not-yet-ripe tea bush gains **+1** progress (capped at
`growDays`) and every tile's `watered` flag clears; dry bushes do not grow; the day
counter increases by 1; phase returns to **First light**. Notices read naturally for
0, 1 and N growths (for example *Day 2 begins: 4 tea bushes grew overnight.* or *Day 2
begins: no tea bushes grew overnight.*). Both a hook-level lock ref and reducer guards
prevent double-advancing, and inputs are disabled only while the transition runs.

### Initial board

Day 1 (**First light**), **32 tea tokens**, Cutting tray stock **`[2, 1, 1]`** (Silver
Needle ×2, Iron Goddess ×1, Golden Tips ×1), **Build bed** selected and inspector on
**R2 · C3**. Ten planters are pre-built over the concrete pavers so growth stages,
misted sheen and ripe harvest states are all visible on first paint, leaving 26 bare
roof pavers:

- `(row 1, col 1)` Silver Needle progress 2/2 ripe, dry; `(row 1, col 2)` Iron Goddess
  progress 1/3, misted; `(row 1, col 3)` Silver Needle progress 1/2, dry.
- `(row 2, col 1)` Iron Goddess progress 2/3, dry; `(row 2, col 2)` Iron Goddess
  progress 3/3 ripe, dry; `(row 2, col 3)` Golden Tips progress 2/4, misted.
- `(row 3, col 1)` Golden Tips progress 4/4 ripe, dry; `(row 3, col 2)` Silver Needle
  progress 1/2, misted.
- `(row 3, col 4)` and `(row 4, col 2)` are empty, dry Planter beds.

(Row and column coordinates above are zero-based indices into the 6 × 6 array; the
inspector displays 1-based labels such as `R2 · C3`.)

## Layout and responsive structure

### Desktop (≥1100px)

A full-viewport app shell (`min-height: 100dvh`) on deep slate `#1E2D33` with two
columns: a **308px dark command sidebar** and a **light sky stage**.

| Region | Contents | Key interactions |
| --- | --- | --- |
| Left command sidebar | Brand masthead (custom geometric tea-leaf-over-roofline SVG mark, `Skyline Leafworks` wordmark, mono `ROOFTOP TEA TERRACES` kicker, `Halcyon Roof · Block 14` subline); Sky almanac card (`DAY 01` mono, phase pill with sky dot, mood line, **Close rooftop day**, note); **Tools** rack (2 × 2 tactile buttons with custom stroke icons, active hint); **Cutting tray** (3 rows with cultivar swatch, name, mono `×N`, optional `Planting` tag); bottom grid/local-save note | All controls keyboard focusable with ochre `:focus-visible` rings and `aria-pressed` on tools and cultivars |
| Stage top HUD strip | Floating porcelain bar at top of stage: left selected-tile inspector (swatch, `SELECTED TILE`, mono `R2 · C3` pill, tile/cultivar status and next-step hint); right tea token balance badge (mono count + unit + floating delta pill), `Saved on this device` / `Saving…` / `Local save unavailable` status, **Tea market**, **How to play**, **New rooftop** buttons | Token count has an ellipsis guard for very large totals; delta pill is absolutely positioned so layout never shifts |
| Central SVG scene | Large `1000 × 640` inline SVG city rooftop diorama filling flex-1 stage space (~695px scene height at 1440 × 900) | 36 keyboard-focusable SVG tiles; decorative skyline, parapets and props ignore pointer events |
| Bottom Tea market dock | Slim horizontal bar visible directly on desktop: lead title and restock note plus 3 cultivar market cards (thumbnail, name, mono grow/sell line, price and terracotta `+1` button) | `+1` disabled with reason tooltip (`Not enough tea tokens yet.`) when unaffordable; between 1100px and 1280px the lead stacks above the cards to preserve card widths |
| Footer | Text-only `Skyline Leafworks · A rooftop tea garden game` and `Progress stays in this browser.` | Contains zero external links |

**Tea market modal:** clicking **Tea market** in the HUD (or `Market` in compact
docks) opens `ShopSheet` with balance, three full market cards (`Buy 1` buttons) and
the Cutting tray so stock can be chosen while shopping.

### Tablet (768px–1099px)

- Sticky compact top header: brand mark, `Skyline Leafworks` + roof subline, compact
  token badge, and 44px icon buttons for Tea market, How to play and New rooftop with
  `aria-label` attributes.
- Stage almanac strip (`DAY NN`, phase pill, mood line when ≥961px, compact **Close
  rooftop day**) and a 4-column tool strip with the active tool hint.
- Full-width `width: 100%; height: auto` SVG board, inspector pill below and compact
  footer, all clearing a slim fixed single-row bottom dock holding the 3 cutting
  chips plus **Market** and **End day**.

### Phones (<768px, down to 320px)

- Compact top header: brand mark, `Skyline Leafworks`, token count badge and Help /
  New rooftop 44px icon buttons (Market lives in the bottom dock).
- Almanac strip with `DAY NN`, phase pill and **Close day** (**Turning the sky…**
  while busy).
- Board scales cleanly below the strip at `width: 100%; height: auto`, followed by
  the inspector pill and compact left-aligned text footer.
- Fixed two-row bottom control dock: row 1 has the 4 tools (icon over label); row 2
  has 3 cultivar chips (swatch + mono count + short cultivar name such as `Silver`,
  with full cultivar ARIA labels) plus prominent **Market** and **End day** buttons.
- `scroll-padding-bottom` on `html` and matching stage bottom padding guarantee that
  keyboard-focused tiles and the footer are never trapped behind the fixed dock.

## Run and build

Requires Node.js 20.19+ or 22.12+ and npm. All commands below run inside this item's
own folder:

```bash
cd collections/templates/cozy-isometric-farm-game
npm install
npm run dev       # local Vite dev server
npm run build     # tsc --noEmit && vite build -> dist/
npm run preview   # serve the built dist/ locally
```

`npm run build` produces static files in `dist/` with `base: './'` so scripts,
stylesheets, fonts and `favicon.svg` load via relative `./assets/` / `./favicon.svg`
paths from any subfolder. `index.html` keeps an empty `<title></title>` placeholder
that `vite.config.ts` fills with `brandConfig.brand` (`Skyline Leafworks`).
`public/favicon.svg` is copied to `dist/favicon.svg`. There is no backend, no router
and no environment configuration.

## Code map

| File | Role |
| --- | --- |
| `src/content.ts` | Brand variables, palette hexes, cultivar balance and colour tokens, `GRID_SIZE`, initial coins/inventory/tile overrides, `BRAND_SLUG` and versioned `STORAGE_KEY`, `formatCoins` / `formatDays`, tool and phase labels and every visible string, refusal reason and notice |
| `src/game/engine.ts` | Pure types and reducer, `TOOL_IDS` / `PHASE_IDS` / `TileKind` internal enums, legality checks, tile transactions, overnight growth and `toPersisted` / `hydrateState` |
| `src/game/storage.ts` | Versioned key `skyline-leafworks-tea-v1`, strict `parsePersisted` validation, `loadGame` / `saveGame` / `clearGame` with `try/catch` fallbacks and injectable `StorageLike` |
| `src/game/describe.ts` | Growth stage selection, tile status, `R# · C#` inspector labels, contextual hints and tile `aria-label` strings |
| `src/game/useGame.ts` | Loads once, persists on meaningful state changes, runs the 1400 ms day-end timeline (or immediate reduced-motion path), auto-dismisses notices, exposes `reducedMotion`, `saving` and `saveOk` |
| `src/App.tsx` | Shell composition: mobile/tablet `Header`, desktop `command-sidebar`, `stage` with HUD / strip / board / inspector / market dock / `Footer`, fixed `mobile-dock`, `Toast` and modal state |
| `src/components/Header.tsx` | `BrandMark` SVG logo, `TokenBadge` with delta pill, `SaveStatus`, and compact `Header` bar for `<1100px` |
| `src/components/DayCard.tsx` | `DayCard` in `sidebar` almanac card or `strip` almanac bar variant (unique heading ids via `useId`) |
| `src/components/Toolbelt.tsx` | Custom `ToolIcon` SVGs, `ToolGrid` (`aria-pressed` buttons), sidebar/strip `Toolbelt` and `InspectorPill` |
| `src/components/SeedPouch.tsx` | Exports `CuttingTray` in `sidebar`, mobile `chips` or modal `sheet` variant (cultivar swatches, stock counts, `select-seed` dispatch) |
| `src/components/SeedShop.tsx` | Exports `SeedShopCard` (desktop horizontal Tea market dock), `MarketList` (modal market cards) and `CoinsLine` |
| `src/components/FarmBoard.tsx` | Isometric projection math, paver and timber planter tile rendering, hover/lift/focus rings, tile effects and night transition overlay |
| `src/components/CropArt.tsx` | Original four-stage tea cultivar SVG artwork, mist droplets, woven harvest baskets and `CropThumb` swatches |
| `src/components/SceneArt.tsx` | `SceneArt` backdrop (phase sky, sun/moon, 3-band skyline, building facade and slab, parapets, festoon lights, back-walkway props), `ForegroundArt` front curbs and low props, `NightStars` |
| `src/components/Dialog.tsx` | Accessible modal wrapper: focus trap, initial focus, Escape and backdrop close, body scroll lock, opener focus restoration |
| `src/components/Dialogs.tsx` | `HelpDialog` (`A rooftop tea routine`), `ResetDialog` (`Start a new rooftop season?`) and `ShopSheet` |
| `src/components/Toast.tsx` | `role="status"` `aria-live="polite"` toast region |
| `src/components/Footer.tsx` | Text-only brand tagline and local-save note |
| `src/main.tsx` / `src/styles.css` | Fontsource imports (`Archivo Variable`, `DM Mono` 400/500) and the complete architectural design system, responsive breakpoints and reduced-motion overrides |

## Rules in brief

- **Build bed** only on `'grass'` (presented as Roof paver); **Plant** only on empty
  `'tilled'` (Planter bed) with stocked selected cultivar; **Mist** only on planted,
  unmisted, non-ripe bushes; **Pluck** only ripe flushes.
- Growth points accumulate 1 per misted overnight only; misted flags always clear at
  rollover; ripe tea is never misted (`watered` stays false once ready).

## Persistence and storage safety

- Single key: **`skyline-leafworks-tea-v1`**, derived as
  `` `${BRAND_SLUG}-tea-v${STORAGE_VERSION}` `` (`BRAND_SLUG = 'skyline-leafworks'`,
  `STORAGE_VERSION = 1`).
- Persisted payload: `version`, `day`, `phase`, `coins`, all 36 `tiles`,
  `inventory[3]`, `selectedTool` and `selectedSeed`. Saves happen synchronously in a
  React effect keyed on persisted fields only (transient notices/effects are not
  persisted).
- `window.localStorage` access in `defaultStorage()` is wrapped in `try/catch`, and
  `getItem` in `loadGame`, `setItem` in `saveGame` and `removeItem` in `clearGame`
  are each wrapped in their own `try/catch`. No other module touches storage. When
  storage is blocked (for example inside a sandboxed iframe without a same-origin
  flag), the game still mounts and plays entirely in memory and the indicator shows
  **Local save unavailable**.
- Strict validation (`parsePersisted`): valid JSON plain object; `version === 1`;
  integer `day` 1–99999; valid `phase` (`morning`/`dusk`/`night` — any mid-transition
  saved phase settles to `'morning'` on hydrate with `dayEnding: false`); integer
  `coins` 0–9,999,999; exactly 36 tiles; `'grass'` tiles must have `crop: null`,
  `progress: 0`, `watered: false`; empty `'tilled'` tiles must have `progress: 0` and
  `watered: false`; planted `crop` index 0–2 with integer `progress` in `0..growDays`
  and `watered: false` when ripe; `inventory` array of three integers 0–9999; valid
  `selectedTool` and integer `selectedSeed` 0–2.
- Empty storage starts cleanly (`status: 'empty'`). Corrupt or invalid data starts
  the exact initial board with *A fresh rooftop season is ready.* (`status: 'corrupt'`)
  and is overwritten on the next save.
- **New rooftop** confirmation removes only this key, cancels pending day timers and
  restores the exact initial board with *Welcome back to Halcyon Roof — Day 1.*

## Accessibility, keyboard and motion

- **Keyboard:** all 36 tiles are `<g role="button" tabindex="0">` elements with
  descriptive ARIA labels (e.g. `Row 2, column 3: Iron Goddess, growing, misted`).
  `Tab` moves through tiles in paint order and UI controls; `Enter`, `Space` or
  `Spacebar` activates a focused tile; focusing a tile also updates the inspector.
  Focused SVG tiles display a double outline (6-unit porcelain halo + 3.2-unit
  terracotta inner ring); HTML buttons use a clear 3px `:focus-visible` outline
  (terracotta on light surfaces, ochre in the dark sidebar).
- **Dialogs:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus moved
  to `[data-autofocus]` (or panel), `Tab` and `Shift+Tab` wrapped inside the panel,
  `Escape` closes, backdrop pointer-down closes, body scroll locked while open, and
  focus restored to the opener element when closed. All touch buttons are at least
  44px tall (icon buttons 44 × 44px on mobile). SVG tiles scale proportionally with
  the board viewBox on small screens.
- **Motion:** subtle 320ms entrance fade/translate (`rise`), 3px hover/focus tile lift,
  planting scale-in, cedar chip burst for Build bed, fine mist droplets for Mist, leaf
  and golden tea-token burst for Pluck, pulsing cutting counts, floating token deltas
  and a 1400ms dusk/night wash with stars. Ready tea bushes bob gently on a staggered
  loop.
- **`prefers-reduced-motion: reduce`:** entrance animations resolve immediately to
  `opacity: 1` and final position, decorative loops and transitions stop, particle /
  wash / delta overlays are hidden, hover transforms are removed, and Close rooftop
  day resolves immediately.

## Palette and typography

Cool slate-teal, terracotta and crisp porcelain off-white — deliberately architectural
rather than warm parchment:

| Token / CSS variable | Hex | Use |
| --- | --- | --- |
| `ink` (`--ink`) | `#1E2D33` | Primary text, dark token badge, outer app shell |
| `muted` (`--muted`) | `#586B73` | Secondary text and hints |
| `panel` (`--panel`) | `#F7F8F4` | Porcelain card and dialog surfaces |
| `panelSoft` (`--panel-soft`) | `#EDF2F0` | Recessed strips, hover fills and compact stage background |
| `hairline` (`--hairline`) | `#D8E0E0` | Crisp slate hairline borders |
| `teal` (`--teal`) / `tealDeep` (`--teal-deep`) | `#2C6E66` / `#1F514C` | Verdigris teal primary actions and active tools |
| `terracotta` (`--terracotta`) | `#C4603E` | Buy/pluck accent, focus inner ring, roofline accent |
| `ochre` (`--ochre`) | `#E0A84B` | Tea token disc, night windows and sidebar focus ring |
| `slate` (`--slate`) | `#34484F` | Tool button text and secondary labels |
| `paver` (`--paver`) | `#A7B1B5` (alt `#9DA8AC`, side `#6E7B82`) | Concrete roof paver slabs |
| `timber` (`--timber`) / timber top `#B07B52` | `#8A5A3B` / `#B07B52` | Cedar planter walls and rim boards |
| `soil` (`--soil`) | `#4B372C` (wet `#38281F`) | Potting soil dry/misted tones |
| Brick `#8E5240` / dark `#7A4436` / coping `#D7D3C8` | — | Parapet brick courses and limestone coping caps |

Typography (self-hosted Fontsource, no CDN requests):

- **`'Archivo Variable'`** (`@fontsource-variable/archivo` 5.3.1, variable weights
  100–900) for wordmark, headings, body copy, buttons and labels.
- **`'DM Mono'`** (`@fontsource/dm-mono` 5.3.1, weights 400 and 500, tabular numbers)
  for token amounts, `DAY 01`, phase/coordinate tags, prices, masthead kicker and
  counts — a crisp architectural ledger feel.

## Assets and fonts

All tea plants, concrete pavers, timber planters, rooftop architecture, city skyline
bands and animation effects are original inline SVG or CSS code; interface chrome
icons come from Lucide (ISC). Fonts are bundled locally from Fontsource under SIL
OFL 1.1. Full provenance, package versions and links are listed in
[ASSETS.md](./ASSETS.md).

## Known limitations

- Fixed **6 × 6** grid (36 tiles), **three** tea cultivars and **four** tools; there
  are no levels, expansion roofs, weather events, random pests, audio or real-time
  growth timers — time advances only when you close the rooftop day.
- Progress lives **only in this browser's `localStorage`** under one versioned key
  and remains subject to browser storage policy (private browsing quotas, storage
  blocking, clearing site data, switching browser or changing origin). There is no
  cloud sync, account or export/import.
- On narrow phones the `1000 × 640` isometric viewBox scales to the screen width so
  individual SVG tiles become compact visual targets; every tile is also reachable
  and activatable by keyboard with full ARIA labels, and cutting/market controls keep
  44px-plus touch buttons.
- Internal state enum strings (`till`/`plant`/`water`/`harvest`,
  `morning`/`dusk`/`night`, `grass`/`tilled`) intentionally retain their original
  identifier names for engine and validator stability; they never appear as visible
  labels. Tailwind is not used.

## Build history

- **2026-12-23 — initial draft.** The first draft was built from a third-party
  VibeFather CC BY-NC template prompt published at
  `https://vibefather.ai/t/cozy-isometric-farm-game`. That prompt text was never
  committed to this repository. At that time `meta.json` declared
  `source.type: "inspired-by"` with the source URL and the interface carried the
  third-party attribution link in the footer.
- **Toolchain and early revisions.** During that era the implementation was migrated
  to the repository's current toolchain — Vite 8, React 19 and TypeScript 7 — and
  `prompt.md` was originally reconstructed after acceptance from the finished build
  rather than copied or paraphrased from the third-party prompt. That reconstruction
  recorded the fixed mobile dock (with safe-area padding and scroll padding keeping
  focused content clear of it), compact shop metadata, ellipsis guards for large
  header day and currency values, and subsequent prompt wording polish; the original
  `preview.webp` was captured from that accepted build.
- **2026-12-26 — pure-original rebuild.** Rebuilt from a self-written pure-original
  brief; `meta.json` now declares `source.type: "original"` with no source URL. The
  work introduces a new brand (`Skyline Leafworks` on `Halcyon Roof · Block 14`) and
  a rooftop tea concept with three tea cultivars (Silver Needle, Iron Goddess,
  Golden Tips) and tea tokens; a cool slate-teal, terracotta and porcelain
  architectural palette with Archivo Variable and DM Mono fonts; brand-new concrete
  paver, timber planter, tea cultivar, brick parapet, rooftop prop and three-band city
  skyline inline SVG artwork; and a re-skeletonized layout (dark left command sidebar
  plus stage top HUD plus bottom tea market dock replacing the old cream three-column
  farm layout, with top-header and bottom-control-dock layouts on tablet and mobile).
  All third-party attribution links and derived visual and copy expressions were
  removed. `prompt.md` was rewritten from scratch for the final work and
  `preview.webp` was regenerated at 1440 × 900 from the final production build. Only
  the internal engine enum strings were intentionally retained so state and storage
  invariants remain unchanged.
