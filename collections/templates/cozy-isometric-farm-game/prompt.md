# Build brief — Skyline Leafworks rooftop tea garden game

## Goal and audience

Build a complete, original, single-page browser game called **Skyline Leafworks — Rooftop Tea Terraces**: a calm isometric urban rooftop tea garden set on **Halcyon Roof · Block 14**, twelve storeys above the morning tram lines. Players convert weathered concrete roof pavers into timber-framed planter beds, cultivate three specialty tea cultivars, mist foliage with fine spray and hand-pluck tender leaf flushes into woven baskets while ordering cuttings in a rooftop **Tea market** and advancing city sky phases.

Audience: someone who wants a quiet two-minute session with mouse, touch or keyboard, and makers who want a self-contained React + TypeScript reference for state-driven inline-SVG game UI. Tone: calm, architectural, tactile and plain-spoken; fictional soft currency only, no pressure, no mascots, no monetisation.

The page opens directly into the playable rooftop — no landing page, router, onboarding wall or login. No backend, no real-time timers, no analytics or tracking, and zero external network requests at runtime.

## Stack and delivery constraints

- Vite 8 + React 19 + TypeScript 7 with strict TypeScript checking: `package.json` `build` script is `tsc --noEmit && vite build`. Vanilla CSS with custom properties, media queries and keyframes (`src/styles.css`), plus original inline SVG. Tailwind is **not** used; no canvas, WebGL, physics or game-engine library.
- Runtime dependencies: `react`, `react-dom`, `lucide-react` (tree-shaken UI chrome icons only), and local Fontsource packages. Custom stroke SVG icons are hand-drawn for the four tools and brand mark.
- Fonts — only these two self-hosted families, bundled locally via imports in `src/main.tsx`:
  - `@fontsource-variable/archivo` via `import '@fontsource-variable/archivo'` → CSS family `'Archivo Variable'`, variable weight 100–900.
  - `@fontsource/dm-mono` via `import '@fontsource/dm-mono/400.css'` and `import '@fontsource/dm-mono/500.css'` → CSS family `'DM Mono'`, weights 400 and 500.
  Both are SIL OFL 1.1 and bundled into `dist/assets/`; never load fonts from a CDN or external URL.
- `vite.config.ts` sets `base: './'`, `build.outDir: 'dist'`, `sourcemap: false`, `assetsInlineLimit: 0`, and a plugin that replaces the literal `<title></title>` placeholder in `index.html` with HTML-escaped `brandConfig.brand` (`<title>Skyline Leafworks</title>` in the build). Keep `<title></title>` in `index.html`, set `<meta name="theme-color" content="#1E2D33">`, add a matching `<meta name="description">` and link `<link rel="icon" type="image/svg+xml" href="./favicon.svg" />`. All local asset URLs in built `dist/index.html` must start with `./`.
- `public/favicon.svg`: original icon — stylised pale tea leaf over a terraced city roofline on a rounded dark-slate (`#1E2D33`) square with ochre roofline and terracotta eave line.
- External links: by default the game renders **no external links at all** (the footer is plain text). If any external link is ever added, its `href` must be a root URL on `https://example.com`, `https://example.org` or `https://example.net` (no subpaths or query strings) or a `mailto:` URL.
- No analytics, tracking pixels, cookies, remote APIs, external image URLs or third-party attribution blocks. Do not depend on root repository packages; install and build only inside the item folder (`npm install --no-audit --no-fund`, then `npm run build`). Node 20.19+ or 22.12+.

## Brand, economy and vocabulary (`src/content.ts`)

`src/content.ts` is the single source of truth for brand names, palette hexes, cultivar balance, initial values and every visible string; React components read labels from `brandConfig`, `tools` and `copy` rather than hardcoding copy.

### `brandConfig` and derived keys

- `brand`: `'Skyline Leafworks'`
- `rooftopName`: `'Halcyon Roof · Block 14'`
- `tagline`: `'Rooftop tea terraces'`
- `setting`: `'twelve storeys above the morning tram lines'`
- `currency`: `'tea tokens'`
- `cropsSpec`: `'Silver Needle, Iron Goddess, Golden Tips'` (split on commas, trim, filter empty, `slugify` each name into `id`: `silver-needle`, `iron-goddess`, `golden-tips`)
- There is no `credit` field on `brandConfig` and no attribution UI anywhere.
- `BRAND_SLUG = slugify(brandConfig.brand)` → `'skyline-leafworks'`.
- `STORAGE_VERSION = 1`; `STORAGE_KEY = `${BRAND_SLUG}-tea-v${STORAGE_VERSION}`` → `'skyline-leafworks-tea-v1'`.
- `formatCoins(amount, currency = brandConfig.currency)`: returns `` `${amount} ${unit}` `` where `unit` drops its trailing `'s'` when `amount === 1` and `currency.endsWith('s')`. Verify `formatCoins(1)` → `'1 tea token'` and `formatCoins(4)` → `'4 tea tokens'`.
- `formatDays(days)` → `'1 day'` for 1 else `` `${days} days` ``.

### Cultivar definitions (shop order index 0, 1, 2)

Each definition supplies `growDays`, `seedCost`, `sellValue` and `colors` `{ leaf, leafLight, produce, produceDark, accent }`:

| Index | Name | `growDays` | `seedCost` | `sellValue` | `leaf` / `leafLight` | `produce` / `produceDark` | `accent` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | Silver Needle | 2 | 4 | 10 | `#7FA896` / `#B7D4C4` | `#F1EFE6` / `#C9CBBD` | `#E2B84B` |
| 1 | Iron Goddess | 3 | 6 | 15 | `#2F6B53` / `#5E9A79` | `#3E8A63` / `#256346` | `#D7A94B` |
| 2 | Golden Tips | 4 | 9 | 24 | `#4B6A4A` / `#8B9F68` | `#D9943B` / `#B06A28` | `#F0D089` |

Cultivar identities: Silver Needle is a white-tea style cultivar with fuzzy silver buds; Iron Goddess is a glossy oolong tea shrub; Golden Tips is a golden-bud black tea.

### Initial values and starting board

- `GRID_SIZE = 6` (36 tiles), `INITIAL_DAY = 1`, `INITIAL_COINS = 32`, `INITIAL_INVENTORY = [2, 1, 1]`, `INITIAL_INSPECTED = 1 * GRID_SIZE + 2` (zero-based index 8, displayed as `R2 · C3`), initial `selectedTool: 'till'`, `selectedSeed: 0`.
- Every tile starts `{ kind: 'grass', crop: null, progress: 0, watered: false }`, then `INITIAL_TILE_OVERRIDES` are applied by `row * GRID_SIZE + col` (zero-based row/column):
  - `(1,1)` `kind: 'tilled'`, `crop: 0`, `progress: 2`, `watered: false`
  - `(1,2)` `kind: 'tilled'`, `crop: 1`, `progress: 1`, `watered: true`
  - `(1,3)` `kind: 'tilled'`, `crop: 0`, `progress: 1`, `watered: false`
  - `(2,1)` `kind: 'tilled'`, `crop: 1`, `progress: 2`, `watered: false`
  - `(2,2)` `kind: 'tilled'`, `crop: 1`, `progress: 3`, `watered: false`
  - `(2,3)` `kind: 'tilled'`, `crop: 2`, `progress: 2`, `watered: true`
  - `(3,1)` `kind: 'tilled'`, `crop: 2`, `progress: 4`, `watered: false`
  - `(3,2)` `kind: 'tilled'`, `crop: 0`, `progress: 1`, `watered: true`
  - `(3,4)` `kind: 'tilled'`, `crop: null`, `progress: 0`, `watered: false`
  - `(4,2)` `kind: 'tilled'`, `crop: null`, `progress: 0`, `watered: false`
- This leaves 26 bare roof pavers, 8 planted beds across sprout/leafy/ripe and misted/dry states, and 2 empty planter beds, so the first screenshot immediately communicates the loop.

### Positive vocabulary mapping

Internal enum strings remain fixed code identifiers — never render them raw as labels:

| Concept | Internal code identifier | Human-visible name / label | Hint or detail |
| --- | --- | --- | --- |
| Build planter tool | `ToolId` `'till'` | **Build bed** | Hint: `Frame a timber planter over a paver.` |
| Plant tool | `ToolId` `'plant'` | **Plant** | Hint: `Set chosen tea cuttings into a planter bed.` |
| Mist tool | `ToolId` `'water'` | **Mist** | Hint: `Mist foliage so leaves unfurl overnight.` |
| Harvest tool | `ToolId` `'harvest'` | **Pluck** | Hint: `Pluck ripe flushes for tea tokens.` |
| Sky phase 0 | `PhaseId` `'morning'` | **First light** | Mood: `Cool mist lifts off the glass towers.` |
| Sky phase 1 | `PhaseId` `'dusk'` | **Golden hour** | Mood: `Amber light warms the brick coping.` |
| Sky phase 2 | `PhaseId` `'night'` | **Blue hour** | Mood: `City windows glow below the tea lights.` |
| Unbuilt tile kind | `Tile.kind` `'grass'` | **Roof paver** | Detail `Bare concrete slab`; a11y fragment `Roof paver, bare concrete slab`; hint `Build a planter bed on this paver first.` |
| Built tile kind | `Tile.kind` `'tilled'` | **Planter bed** | Detail `Timber-framed soil`; a11y fragment `Planter bed, timber-framed soil` |

Other exact labels and copy:

- Tool section: `Tools` (CSS uppercase), meta `4 tools`. Inventory container: `Cutting tray` (section meta `Ready to plant`, counts formatted `×N`, button `aria-label` `` `${name} cuttings, ${amount} in cutting tray` ``). Selected cultivar currently used by Plant shows a small `Planting` tag.
- Tile growing statuses: `Growing · Needs mist`, `Growing · Misted`, `Ready to pluck`; dot separator `' · '`.
- Tile inspector hints:
  - Empty planter with selected stock: `` `Set ${cropName} cuttings into this bed.` ``
  - Empty planter with other stock available: `Choose a stocked cultivar in the cutting tray first.`
  - Empty planter with no stock at all: `Order cuttings in the tea market first.`
  - Dry growing: `` `Mist this ${cropName} so leaves unfurl overnight.` ``
  - Misted: `Misted — new growth arrives when you close the rooftop day.`
  - Ready: `` `Pluck ripe flushes for ${value}.` `` where `value` is `formatCoins(sellValue)`.
- `tileStatus(tile)` joins kind/cultivar name, `' · '` and detail (for unplanted tiles uses `Roof paver · Bare concrete slab` or `Planter bed · Timber-framed soil`). `inspectorPrimary` formats `` `R${row} · C${col} · ${status}` `` (1-based row/column).
- `tileAriaLabel(tile, index)` returns `` `Row ${row}, column ${col}: ${state}` `` where `state` is one of the a11y paver/planter strings or `` `${name}, ready to pluck` ``, `` `${name}, growing, misted` ``, `` `${name}, growing, needs mist` ``. Example: `Row 2, column 3: Iron Goddess, growing, misted`.
- Exact refusal strings (`copy.reasons`):
  - `tillTilled`: `Only a bare roof paver can take a new planter frame.`
  - `plantGrass`: `Build a planter bed on this paver first.`
  - `plantOccupied`: `A tea bush is already growing in this planter.`
  - `plantNoStock`: `Choose a cultivar with cuttings in your tray.`
  - `waterGrass`: `Build a planter bed and plant tea before misting.`
  - `waterEmpty`: `Plant tea cuttings before misting.`
  - `waterAlready`: `This foliage is already finely misted.`
  - `waterReady`: `These flushes are ripe — pluck them instead.`
  - `harvestGrass`: `Only ripe flushes can be plucked.`
  - `harvestEmpty`: `Nothing is planted in this planter yet.`
  - `harvestGrowing`: `Only ripe flushes can be plucked — mist and close the day.`
  - `buyPoor`: `Not enough tea tokens yet.`
- Almanac: kicker `Sky almanac`, day label `DAY 01` (`DAY ${String(day).padStart(2, '0')}`), button `Close rooftop day`, busy `Turning the sky…`, short strip label `Close day`, dock label `End day`, dock busy `Closing…`, note `Misted beds grow overnight.`.
- Shop & sheet: `Tea market`, subtitle `Fresh cuttings delivered by bicycle courier.`, `+1` compact buy label, `Buy 1` full buy label, `buyAria(name, price)` → `` `Buy 1 ${name} cutting for ${price}` ``, market grow label `formatDays(growDays)` and compact `${days}d`, sell label `sells for ${value}` and compact `sells ${value}`, dock note `Market restocks never run out · cuttings stay in your tray` (exact text with `·` separator), stock label `Open tea market`, sheet title `Tea market`, close `Close`, balance `` `${value} on hand` ``, sheet kicker `Halcyon Roof · Block 14 · Courier`.
- Header & HUD: `How to play` (help), `New rooftop` (new game), `Tea market`, `Saved on this device`, `Saving…`, `Local save unavailable`, inspector label `Selected tile`, scene group label `HALCYON ROOF · 6 × 6 TERRACES`, board aria label `Halcyon Roof terraces`, masthead kicker `Rooftop tea terraces` (uppercase via CSS).
- Help dialog: title `A rooftop tea routine`, kicker `Skyline Leafworks`, four numbered steps:
  1. `Build timber planter beds over bare concrete roof pavers.`
  2. `Pick a cultivar in the Cutting tray and plant cuttings into an empty bed.`
  3. `Mist growing foliage so it gains one growth point overnight, then Close rooftop day.`
  4. `Pluck ripe flushes to earn tea tokens and order more cuttings in the Tea market.`
  Controls paragraph: `Mouse or touch: choose a tool and select a roof tile. Keyboard: Tab to a tile and press Enter or Space; Escape closes dialogs.` Primary close button: `Tend the terraces`.
- Reset dialog: title `Start a new rooftop season?`, body `This clears your planter beds, tea tokens, cutting stock and day count on this device.`, keep button `Keep tending`, confirm button `Start new season`.
- Footer (plain text, no anchors): `Skyline Leafworks · A rooftop tea garden game` and `Progress stays in this browser.`
- Notices:
  - Fresh/corrupt fallback: `A fresh rooftop season is ready.` (info tone, 2800 ms).
  - After reset: `Welcome back to Halcyon Roof — Day 1.` (success tone, 2500 ms).
  - Day begins (`dayBegins(day, grown)`, success tone, 3200 ms):
    - `grown <= 0`: `` `Day ${day} begins: no tea bushes grew overnight.` ``
    - `grown === 1`: `` `Day ${day} begins: 1 tea bush grew overnight.` ``
    - otherwise: `` `Day ${day} begins: ${grown} tea bushes grew overnight.` ``

## Game rules and state machine (`src/game/engine.ts`, `src/game/useGame.ts`)

### State shape

Keep the reducer pure and free of DOM/storage access. Internal identifiers that must stay unchanged: `TOOL_IDS = ['till', 'plant', 'water', 'harvest']`, `PHASE_IDS = ['morning', 'dusk', 'night']`, `TileKind = 'grass' | 'tilled'`, `ToolId`, `PhaseId` and `Tile.kind` values.

- Persisted fields on `GameState`: `version` (`STORAGE_VERSION`), `day`, `phase`, `coins`, `tiles` (length 36 of `{ kind, crop, progress, watered }`), `inventory` (length 3 of integers), `selectedTool`, `selectedSeed`.
- Transient UI fields: `dayEnding` (false), `transitionId` (0), `grownOvernight` (null), `inspected` (`INITIAL_INSPECTED`), `seq` (0), `notice` (null), `effect` (null), `delta` (null).
- `Notice`: `{ id, text, tone: 'info' | 'warn' | 'success', duration }`. `Delta`: `{ id, text, tone: 'spend' | 'earn', crop: number | null }` (`crop` is the cultivar index to pulse after a purchase). `BoardEffect`: `{ id, kind: 'till' | 'plant' | 'water' | 'nudge', index }` or `{ id, kind: 'harvest', index, crop }`.
- `isReady(tile)` is true only when `tile.crop !== null && tile.progress >= crops[tile.crop].growDays`.
- `hydrateState(saved, notice = null)`: rebuilds live state from validated saved data, setting `phase` to `'morning'` and `dayEnding` to false regardless of saved phase, `seq` from notice id (0 without notice), transient `effect`/`delta` null.

### Reducer actions

- `select-tool { tool }`: ignored when `dayEnding` or same tool; sets `selectedTool`.
- `select-seed { seed }`: ignored when `dayEnding` or seed not integer `0..2`; sets `selectedSeed` and switches `selectedTool` to `'plant'` only when `inventory[seed] > 0`.
- `inspect { index }`: ignores invalid index; updates `inspected`.
- `tile-action { index }`: ignored when `dayEnding` or invalid index. Runs `checkTileAction` legality:
  - Illegal → increments `seq`, sets warning notice (duration 2500 ms) with the mapped reason string, sets `effect: { id, kind: 'nudge', index }`, clears `delta`, leaves coins/tiles/inventory untouched.
  - Legal Build bed (`'till'`) → tile becomes `{ kind: 'tilled', crop: null, progress: 0, watered: false }`, `effect.kind = 'till'`, clears notice and delta.
  - Legal Plant → decrements `inventory[selectedSeed]` by 1, sets tile `{ kind: 'tilled', crop: selectedSeed, progress: 0, watered: false }`, `effect.kind = 'plant'`, clears notice and delta.
  - Legal Mist → sets tile `watered: true`, `effect.kind = 'water'`, clears notice and delta.
  - Legal Pluck → adds `crops[crop].sellValue` to `coins`, resets tile to empty dry `'tilled'`, sets `effect: { id, kind: 'harvest', index, crop }`, sets `delta: { id, text: '+' + formatCoins(value), tone: 'earn', crop: null }`, clears notice.
- `buy-seed { crop }`: ignored when `dayEnding` or out-of-range crop. If `coins < seedCost`, returns warning notice with `buyPoor` (2500 ms) and no spending. Otherwise subtracts `seedCost` from `coins`, adds 1 to `inventory[crop]`, clears notice, sets `delta: { id, text: '-' + formatCoins(cost), tone: 'spend', crop }`.
- Day rollover actions:
  - `begin-day-end`: ignored if already `dayEnding`; sets `dayEnding: true`, `phase: 'dusk'`, `transitionId + 1`, clears notice, effect, delta and `grownOvernight`.
  - `nightfall`: only while `dayEnding` and `phase === 'dusk'` → `phase: 'night'`.
  - `advance-day`: only while `dayEnding`, `phase === 'night'`, `grownOvernight === null` → runs `growOvernight(tiles)`: each tile with `crop !== null`, `watered === true` and `progress < growDays` gains `+1` progress capped at `growDays` and increments `grown` count; all `watered` flags on misted tiles (including empty beds or ripe bushes) become false; increments `day` by 1; stores `grownOvernight = grown`.
  - `finish-day-end`: only after `grownOvernight !== null` → sets `dayEnding: false`, `phase: 'morning'`, `grownOvernight: null`, emits success `dayBegins(state.day, grownOvernight)` notice (3200 ms) and clears old notice via replacement.
  - `end-day-immediate`: reduced-motion shortcut (when `!dayEnding`) → applies `growOvernight`, increments `day`, sets `phase: 'morning'`, `dayEnding: false`, bumps `transitionId`, clears transient effect/delta/`grownOvernight` and emits the same success notice.
  - `dismiss-notice { id }`: clears `notice` only if ids match.
  - `reset`: returns `createInitialState()` with fresh `seq = oldSeq + 1`, `transitionId + 1` and success notice `Welcome back to Halcyon Roof — Day 1.` (2500 ms).
- `toPersisted(state)` returns only the persisted fields (deep-copied tile objects and inventory slice).

### React hook (`src/game/useGame.ts`)

- Initialises once via `loadGame().state` in `useReducer` initializer; reads `prefers-reduced-motion` via `matchMedia` and subscribes to changes.
- Persists synchronously in `useEffect` on changes to `day`, `phase`, `coins`, `tiles`, `inventory`, `selectedTool` or `selectedSeed`, calling `saveGame(stateRef.current)` and setting `saveOk` to the boolean result; `saving` is toggled true/false around the synchronous commit so it displays `Saving…` only during that write. `saveIndicatorLabel(saving, saveOk)` returns `Local save unavailable` if `!saveOk`, else `Saving…` if saving, else `Saved on this device`.
- Auto-dismisses `state.notice` after `notice.duration` ms via a cleaned-up timeout.
- `endDay` ignores calls while `lockRef` or `dayEnding` is true. With reduced motion it dispatches `end-day-immediate`. Otherwise locks `lockRef`, dispatches `begin-day-end` and schedules `nightfall` at 550 ms, `advance-day` at 725 ms and a callback at 1400 ms that unlocks `lockRef` and dispatches `finish-day-end` (timers tracked in a ref and cleared on unmount/reset).
- `resetGame` clears timers, unlocks `lockRef`, calls `clearGame()` and dispatches `reset`.

## Persistence (`src/game/storage.ts`)

- Storage key is `STORAGE_KEY` (`skyline-leafworks-tea-v1`) — one key per game, nothing else on origin is read or removed by reset.
- Export `type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>` and allow `loadGame(storage = defaultStorage())`, `saveGame(state, storage = defaultStorage())`, `clearGame(storage = defaultStorage())` to receive an injected storage-like object for tests.
- `defaultStorage()` must guard both `typeof window === 'undefined'` and `window.localStorage` getter access **inside `try { ... } catch { return null }`** (sandboxed iframes can throw `SecurityError` on the property getter itself).
- `loadGame`, `saveGame` and `clearGame` wrap every `storage.getItem`, `storage.setItem` and `storage.removeItem` call in its own `try { ... } catch { ... }` so throwing storage implementations never propagate an exception. No other file in `src/` accesses `localStorage`.
- `parsePersisted(raw: string): PersistedGame | null` performs strict validation, returning `null` on any mismatch:
  - `JSON.parse` inside `try/catch`; parsed value is a non-null non-array object.
  - `version === STORAGE_VERSION` (`1`); `day` integer in `1..99999`; `phase` string included in `PHASE_IDS`; `coins` integer in `0..9999999`.
  - `tiles` is an array of **exactly 36** records. Each has `kind` equal to `'grass'` or `'tilled'`, `watered` boolean and `progress` integer in `0..100`, plus:
    - `crop` is `null` or an integer in `0..(crops.length - 1)`.
    - If `kind === 'grass'`: must have `crop === null`, `progress === 0` and `watered === false`.
    - If `kind === 'tilled'` and `crop === null`: must have `progress === 0` and `watered === false`.
    - If planted: `progress <= crops[crop].growDays` and never `watered` when `progress >= growDays` (ripe flushes are never misted).
  - `inventory` is an array of **exactly 3** integers in `0..9999`.
  - `selectedTool` is a string in `TOOL_IDS`; `selectedSeed` is an integer in `0..(crops.length - 1)`.
  - Returns a clean typed object with `version: STORAGE_VERSION` and a fresh `tiles` array of `{ kind, crop, progress, watered }`.
- `loadGame` result `{ state, status }` where `status` is `'empty' | 'restored' | 'corrupt'`:
  - No storage or `getItem` throws → initial state announced with `A fresh rooftop season is ready.` (info, 2800 ms), `status: 'corrupt'`.
  - `getItem` returns `null` → `createInitialState()` with `notice: null`, `status: 'empty'` (no toast on first visit).
  - Invalid payload → same initial fallback with the fresh-season notice, `status: 'corrupt'`, and the next save effect overwrites the bad payload with valid JSON.
  - Valid payload → `hydrateState(parsed)`, `status: 'restored'`.
- `saveGame` serialises `toPersisted(state)` with `JSON.stringify` inside `try/catch` and returns `true` on success, `false` on failure or null storage. `clearGame` calls `removeItem(STORAGE_KEY)` in `try/catch` and returns boolean.

## Isometric geometry, tile surfaces and SVG artwork

Everything is inline SVG; no external images, sprites or canvas. Use stable deterministic geometry (no `Math.random()` during render).

### Projection and layer order (`FarmBoard.tsx`)

- SVG `viewBox="0 0 1000 640"`, `preserveAspectRatio="xMidYMid meet"`, `role="group"`, `aria-label` = `copy.field.label`.
- Projection constants: `HALF_W = 48`, `HALF_H = 24`, `CENTER_X = 500`, `CENTER_Y = 208`. For zero-based row `r` and column `c`: `x = 500 + (c - r) * 48`, `y = 208 + (r + c) * 24` (`tileCenter(row, col)`). Export this helper.
- Rounded-diamond path helper produces quadratic rounded corners on `(0,-hh), (hw,0), (0,hh), (-hw,0)` in tile-local coordinates.
- Paint order is ascending `r + c` (ties broken by ascending `r`) so nearer plants and planter fronts overlap correctly.
- Layer order inside `<svg>`: `<SceneArt phase>` (backdrop and back-walkway props) → `<g className="tiles">` (36 tiles) → `<ForegroundArt phase>` (front parapet curbs and low front-walkway props) → `<g className="fx-layer" pointerEvents="none" aria-hidden="true">` (active tile effect). All scene art and fx groups have `pointerEvents="none"` so props never intercept clicks on tiles.
- Each tile is `<g role="button" tabIndex={0} className="tile ..." aria-label={tileAriaLabel(...)} aria-disabled={dayEnding || undefined} data-tile={index} data-kind={tile.kind} data-crop={tile.crop ?? undefined} data-watered={tile.watered ? 'true' : undefined} data-ready={ready ? 'true' : undefined}>`.
  - Click and `Enter` / `Space` / `Spacebar` (with `event.preventDefault()` on keydown) dispatch `{ type: 'inspect', index }` then `{ type: 'tile-action', index }`.
  - `onFocus` dispatches `{ type: 'inspect', index }` so keyboard inspection never mutates tiles by itself.
  - Focus ring is always visible on `.tile:focus` / `:focus-visible` as a double outline drawn in SVG (`.tile-focus` group, `opacity` 0 → 1): outer diamond (`hw = 49.2, hh = 24.6, r = 4`) stroked `#F7F8F4` width 6 and inner diamond (`hw = 44.6, hh = 22.2, r = 3`) stroked `#C4603E` width 3.2, both `pointerEvents="none"`. CSS `.tile:focus { outline: none; }` is acceptable only with this replacement ring in place.
  - Legal tiles (`isLegalTile`) get `.is-legal` and show on hover/focus a `-3px` lift on highlight + plant group (`.tile-lift`), a soft light highlight diamond (`opacity` 0.3) and a teal `#2C6E66` outline ring (`.tile-legal-ring`). Illegal hover does not lift.

### Tile surfaces — concrete roof pavers and timber planters

Render paver/planter shapes in local `(0,0)` coordinates translated to `(cx, cy)`:

1. **Unbuilt Roof paver (`kind === 'grass'`)** — concrete slab, zero grass blades or green fill:
   - Two front side faces 4.5 units thick for bevelled slab depth: front-left polygon `(-46.6,0) (0,23.3) (0,27.8) (-46.6,4.5)` in `#7A878E`; front-right `(0,23.3) (46.6,0) (46.6,4.5) (0,27.8)` in `#6E7B82`.
   - Top face diamond `hw = 46.6, hh = 23.3, r = 3.4` (slightly narrower than 48 so a dark grey deck mortar bed underneath shows through the gaps as expansion joints), fill `#A7B1B5` or `#9DA8AC` alternating on `(row + col) % 2 === 1`, stroke `#6C7A80` at 0.65 opacity, width 1.05.
   - Far-edge bevel highlight `M-40 -0.6 L0 -20 L40 -0.6` stroke `#DCE4E6` width 1.05, opacity 0.58.
   - Four deterministic speckle patterns (`(x, y, radius, lightFlag)` arrays of 7 tiny aggregate dots in `#7E8C92` at 0.5 opacity and `#C7D0D3` at 0.6 opacity, chosen by `index % 4`), plus a faint hairline expansion/crack polyline on every fourth tile (`index % 4 === 0`, stroke `#748288` at 0.5 opacity).

2. **Built Planter bed (`kind === 'tilled'`)** — cedar timber-framed raised planter over soil:
   - Soft ground shadow ellipse at `(0, 28)` `rx=43 ry=10` (`#1E2D33` at 0.16 opacity).
   - Raised outer walls 8 units deep: front-left `(-46.4,0) (0,23.2) (0,31.2) (-46.4,8)` fill `#8A5A3B`; front-right `(0,23.2) (46.4,0) (46.4,8) (0,31.2)` fill `#744A30`; vertical plank seam lines every 15.5 units along both walls (`#5B3722`, width 0.85, opacity 0.7) and warm wood-grain hairlines (`#C48E63`, opacity 0.38).
   - Recessed potting soil diamond (translated down 1.2 units, `hw = 30.5, hh = 14.8, r = 2`) filled `#4B372C` when dry or `#38281F` when misted with `#2E2018` stroke; 10 small deterministic soil crumb circles in two dark/mid earth tones plus 2 tiny pale perlite specks (`#C9BCA9`); no farm furrow lines.
   - Misted soil state: cool damp sheen overlay on the soil diamond (`#8CC6D4` fill at 0.09 opacity, `#A6DCE8` stroke width 1.1 at 0.34 opacity), 3 tiny glistening elliptical micro-droplets (`#BEE4EC` with white specular pin-dots) on the soil and 2 twinkling glint sparkles (`.tile-glints`, staggered delay) near the rim — sheen and micro-droplets, not puddles.
   - Four mitered top rim boards between outer corners `(0,-23.2), (46.4,0), (0,23.2), (-46.4,0)` and inner soil corners `(0,-15.5), (31.5,0), (0,15.5), (-31.5,0)`:
     - back-left `#B07B52`, back-right `#C08B61`, front-left `#A86F49`, front-right `#9B653F`.
     - Dark miter seam lines from outer to inner corners (`#6B4127`, width 0.85) and inner frame outline (`#5E3922`), plus 6 tiny bolt heads (`#5B3D2A` circle r 1.15 with `#D8C3A5` highlight dot r 0.42) at `(-36,-3.5), (36,-3.5), (-22,6.5), (22,6.5), (-8,19), (8,19)`.
   - Tea plant `<CropArt>` sits above the planter at `translate(cx, cy + 1) scale(1.08)` inside `.tile-lift` so crops lift on hover while beds stay grounded.

### Tea cultivar art (`CropArt.tsx`)

Props: `{ crop: number, stage: 'seed' | 'sprout' | 'leafy' | 'ripe', watered?: boolean, animated?: boolean, bobDelay?: number, justPlanted?: boolean, showBasket?: boolean }`. All plants are drawn around tile-local origin with soil at `y ≈ 0..3` and soft ground shadow ellipse below. Use two reusable leaf geometries:

- Smooth lanceolate pointed leaf path (`C` curves from base `(0,0)` to tip `(0,-length)` and back, `width` controlling breadth) for Silver Needle and Golden Tips, with a lighter central vein stroke (`opacity` ~0.42) and optional leaf-vein colour override.
- Serrated tea leaf path (stepped outward/inward saw-tooth segments along both margins, `serrate: true`) for Iron Goddess, plus a curved white gloss highlight (`opacity` 0.45) so leaves read as thick, glossy oolong foliage.

Four stages per cultivar (distinct silhouettes, not recoloured root/bulb shapes):

1. **Stage `'seed'` (fresh cutting in soil, shared base with cultivar-specific cutting)**:
   - Dark potting-soil mound (`#3E2C22` outer ellipse, `#5C4335` inner mound, tiny soil grit dots) with a diagonal woody tea cutting stem (green-brown `#6B947F` for indices 0–1, woody `#7B583A` for index 2) with pale node ring marks and 2 small emerging cultivar leaves above (serrated wider leaves for Iron Goddess, narrow lanceolate for the other two). Newly planted cuttings play a 220 ms scale-in (`justPlanted` → `.crop-planted`).

2. **Silver Needle (index 0)**:
   - `'sprout'`: single slender silvery-green upright stem with 3 narrow lanceolate pale-jade leaves fanning left/right and a tiny silver terminal bud.
   - `'leafy'`: 3 fanning slender stems with ~9 narrow lanceolate silvery-jade leaves (`leaf` `#7FA896` and `leafLight` `#B7D4C4`) and 4 small fuzzy silver buds at the tips.
   - `'ripe'`: 5 graceful fanning stems carrying 11 narrow silvery-green lanceolate leaves and 9 prominent elongated teardrop silver buds (`#F1EFE6` body, `#C9CBBD` shaded crescent) with delicate fine white hair strokes (5 tiny line strokes per bud in `#FFFFFF`, strokeWidth 0.55) that suggest fuzzy pekoe hairs.

3. **Iron Goddess (index 1)**:
   - `'sprout'`: short dark stem with a whorl of 4 thick serrated oval dark-emerald leaves (`gloss: true`).
   - `'leafy'`: compact rounded shrub — dark green under-mound ellipses, 9 overlapping serrated glossy oval leaves in whorls with `#EAF7EE` specular streaks and central veins, plus one small central lighter-green tea flush.
   - `'ripe'`: dense lush rounded glossy oolong bush (~40 units wide, ~44 units tall) built from 15 serrated oval leaves in layered whorls (deep `#256346` shaded outer leaves, `#2F6B53` body, `#5E9A79` lit leaves, `#3E8A63` young leaves) topped with 5 lighter-green "one bud, two leaves" unfurling tip flushes (two angled plump leaves flanking a pale green central shoot tip).

4. **Golden Tips (index 2)**:
   - `'sprout'`: woody branching brown stem (`#7B583A`) with 3 olive leaves and 1 small amber tip bud.
   - `'leafy'`: taller woody branched stems (`#7B583A`) with olive mature leaves (`#4B6A4A` / `#8B9F68`) lower down and copper-amber young leaves/tips (`#D9943B`) at 3 branch tips.
   - `'ripe'`: tall open woody branching tea bush (~48 units tall) with 12 olive mature leaves on lower/outer branches and prominent unfurling copper-amber tips and golden plump bud clusters (7 `GoldenTipBud` groups: central amber-copper teardrop `#E8A44C` with bright `#F0D089` highlight stripe and flanking `#D9943B` / `#C27A2E` folded leaves) at the upper tips.

Shared ripe and misted treatments:

- Ripe plants draw a golden ground ring ellipse (`rx=19, ry=6.8`, stroke `colors.accent`, width 1.4, opacity 0.7), a sparkle accent cross path plus tiny dot at upper-left (`#E2B84B` / `#D7A94B` / `#F0D089` per cultivar) and — when `showBasket` is true — a small **woven tea basket** at `translate(21, 3)` with arched handle, woven body crosshatch lines (`#8A6232`), pale rim ellipse (`#E2BD80`) and cultivar leaves/buds peeking out of the basket. Ripe bushes bob gently 2px on a staggered 2.8s loop when `animated` and not reduced motion.
- `watered` prop renders 5 tiny perched water micro-droplets on the foliage (positions specific to each cultivar's silhouette, `#BEE4EC` with `#6FB2C2` hairline stroke and white specular dot) for non-`'seed'` stages.
- `CropThumb({ crop, size, className })` renders `<CropArt crop stage="ripe" animated={false} showBasket={false} />` inside an `<svg viewBox="-25 -52 50 60" aria-hidden="true">` for compact cultivar swatches in the Cutting tray and Tea market.

### Rooftop diorama and skyline (`SceneArt.tsx`)

`SceneArt` exports `SceneArt({ phase })`, `ForegroundArt({ phase })`, `NightStars()` and geometry constants (`SCENE_CENTER_X = 500`, `SCENE_CENTER_Y = 208`, `DECK_CENTER_Y = 328`). Everything is pointer-events-none, original SVG and `aria-hidden="true"` (the parent `<svg>` carries the board group label).

1. **Phase sky backdrop and sun/moon**:
   - Vertical linear gradient over a generous rect `x=-420, y=-320, width=1840, height=1320` (covers letterboxed sides seamlessly; the `.scene` container CSS also applies matching gradients per `data-phase`):
     - `'morning'`: `#DCE8EC` (0%) → `#EAEFF0` (55%) → `#F4E8D4` (100%)
     - `'dusk'`: `#EEC38F` (0%) → `#F0D2AE` (55%) → `#B8AEB8` (100%)
     - `'night'`: `#1E2B45` (0%) → `#2B3D5C` (55%) → `#354B6B` (100%)
     - Animate `stop-color` over ~450ms on phase change (instant under reduced motion).
   - Sun/moon disc with radial glow: morning pale gold sun `#F2CF7E` at `(824, 76)`; dusk warm low apricot sun `#F2B26E` at `(804, 118)`; night crescent moon (`#F2EFE4` circle with offset sky-colour cutout circle) at `(824, 72)` plus 10 small pale stars (`#EEF3FF`) scattered in the upper sky. Two soft wide cloud ellipses pairs near the top of the sky (white at 0.5 opacity in day/dusk, `#3C5070` at 0.22 at night).

2. **Three parallax skyline depth bands and lower flanking rooftops**:
   - Generate buildings once at module load with a deterministic seeded LCG using `Math.imul(state, 1664525) + 1013904223` (`>>> 0`, `/ 4294967296`) with fixed integer seeds — stable across renders and reloads. Each building has `x`, `w`, `h`, roof style variant (0–3: flat, stepped top penthouse, thin antenna spire with red beacon tip at night, pitched gable) and precomputed window grid positions (columns every 10 units starting at x+6, rows every 13 units starting at y+12, ~84% cell occupancy).
   - **Far band**: `x` from -140 to 1160, widths 34–66, heights 120–215, baseline `baseY = 292`, colour by phase (`#B6CAD3` morning / `#B59CA4` dusk / `#283A56` night); small window rects (`4 × 6`, rx 0.6) and a soft horizontal atmospheric haze band across y=238–276 (`theme.haze` at low opacity).
   - **Mid band**: over a continuous mid-tone urban base rect from y=348 down to bottom (`fill = theme.mid`), buildings from `x = -160` to 1180, widths 44–82, heights 85–175, baseline `baseY = 356`, colour `#94AFBC` morning / `#917C8C` dusk / `#202E47` night. Extend building bodies and window grids well below their baseline so lower city blocks never end in a floating horizontal cutoff or expose bare sky slits at the bottom of the scene.
   - **Flanking lower rooftops**: left group from `x = -150` to 122 and right group from `x = 886` to 1160, widths 46–78, heights 90–180, baseline `baseY = 610`, in the darkest silhouette tone (`#728D9B` morning / `#6D6174` dusk / `#162237` night) drawn behind the main building's facade and beside its edges.
   - Windows are atmospheric by phase: morning cool glass `#DDE8EC` (opacity 0.68, no warm windows); dusk dusty tint `#CBBBC0` with ~28% warm lit `#F5C86E` windows (opacity 0.85); night ~68% warm glowing `#E8B85C` windows (opacity 0.88, dozens of lit windows across all bands) and remaining unlit windows `#3E5370` at low opacity (0.22). Window brightness never compromises paver/planter legibility because the city sits behind the rooftop deck.

3. **The building's own rooftop slab and brick facade**:
   - Deck outer diamond corners `(500,126), (904,328), (500,530), (96,328)` (deck diamond centre `(500,328)`), filled with a cool grey mortar-bed gradient (`#88959B → #79868D` in day, darker `#5E6B73 → #505D66` at night) so gaps between paver diamonds read as expansion joints.
   - Below the front-left edge `(96,328)→(500,530)` and front-right edge `(500,530)→(904,328)`, draw two tall visible side faces of the building extending **96 units straight down** (bottom apex down to `y = 626`) so the rooftop clearly sits atop a real multi-storey brick building floating above the city:
     - Left wall fill `facadeLeft` (`#8E5240` morning / `#8A4D3C` dusk / `#4B2C2B` night); right wall fill `facadeRight` (`#744032` morning / `#6D3B2F` dusk / `#3A2224` night).
     - Horizontal brick mortar courses every 9 units down from the concrete fascia with staggered vertical brick joint ticks every 24 units (dark mortar lines at ~0.48 opacity, ~0.3 at night).
     - One row of 9 isometric window bays per face positioned at `t = i/10` (`i = 1..9`) along each front edge, drawn with an exact affine shear matrix `transform="matrix(1 0.5 0 1 x y)"` on the left wall and `transform="matrix(1 -0.5 0 1 x y)"` on the right wall: limestone lintel and sill (`#D7D3C8` in day, muted `#7D8387` at night), window surround rect, recessed glass rect (`#2F424B` day, `#162131` unlit night, warm `#E8B85C` lit night on a deterministic subset ~28% dusk / ~68% night), vertical and horizontal mullion bars. Sills and lintels align cleanly with wall perspective — no skewed mismatched polygons.
     - A 14-unit **concrete fascia band** directly under the deck top along both front edges (`#B7C0C3` left, `#9EA9AE` right in day; `#6D7B82` / `#5C6A72` at night), hairline seam lines and a 4-unit dark shadow band directly beneath the fascia (`#1E2D33` at 0.24–0.28 opacity).

4. **Brick parapet walls with limestone coping**:
   - Back-left wall along `(96,328)→(500,126)` (inward offset `ix=14, iy=6`) and back-right wall along `(500,126)→(904,328)` (inward offset `ix=-14, iy=6`), **20 units tall**:
     - Inner-facing brick wall face polygon filled weathered brick `#8E5240` with 3 horizontal mortar courses and staggered vertical mortar ticks in `#5E3127` (`opacity` 0.72–0.75).
     - Pale limestone coping cap quad (`#D7D3C8`, stroke `#B4B0A5` width 0.8) with a 1px bright top highlight line `#F4F1EA` at 0.85 opacity.
   - Front-left and front-right **low parapet curbs** **8 units tall** along `(96,328)→(500,530)` (`ix=14, iy=-6`) and `(500,530)→(904,328)` (`ix=-14, iy=-6`) drawn in `ForegroundArt` **after** tiles, with outer brick faces (`facadeLeft` / `facadeRight` tones), horizontal mortar line and limestone coping caps. Their inner base edges stay outside the playable 6×6 grid (`y_curb_inner_left(x) = 267 + 0.5x`, `y_grid_edge_left(x) = 222 + 0.5x`).

5. **Rooftop architectural props on the perimeter walkway (never overlapping or blocking tiles)**:
   Every prop below sits inside the parapet inner walls and outside the playable grid diamond (verify `|x - 500|/48 + |y - 328|/24 ≥ 6.15` for all footprint corners and `y - footprintHalfHeight` inside inner wall lines; all props are `pointerEvents="none"` so they also never block pointer events even where tall stalks rise in front of background):
   - **Back-walkway props** (drawn in `SceneArt` after back parapets, before tiles):
     - `(320, 244)` **Ribbed glass skylight dome on a dark metal curb**: isometric slate curb box (`#40545E` top, `#33454E` and `#26353D` sides) supporting a rotated translucent pale-cyan barrel vault (`#C9E7EC`, stroke `#547780` width 1.2) with 5 curved cross-ribs (`#5B7F88`), a curved arch line and a crisp white glass reflection streak.
     - `(410, 193)` and `(854, 328)` **Slate-teal rainwater collection barrels** with wall downspout pipe (`#7E8C91`), cylindrical body `#3C7B78` with shaded right half `#2C625F`, rim ellipse `#65A19C` over dark opening `#2B5452`, two metal hoops (`#B7C4C6`) and a brass tap (`#C99A45` spout and `#E0B45E` handle) on the inward side.
     - `(642, 225)` **Wooden tea-drying rack with bamboo trays**: three legs (`#6E492E`), two diamond bamboo trays at heights -15 and -31 (`#C9A86A` and `#D6B679` rims, `#B38E50` / `#C39B5B` weave centres, subtle weave lines) holding clusters of small rotated ellipses of withering leaves in olive tones (`#7E8C4D`, `#626F3D`, `#9AA467`, `#556A3F`, `#76894F`).
     - `(762, 281)` **Stacked terracotta pots** (two smaller pots flanking a larger front pot with `#B95F3E` / `#98472E` bodies, `#CF7350` rims and dark soil tops, plus a small leafy sprout).
     - `(148, 328)` **Terracotta pots with a bamboo cluster** on the left corner: three pots with 4 slender bamboo culms rising 60–88 units straight up (`#6E9357` / `#84A868`) with darker node rings (`#4E6E3C`) and 8 narrow lanceolate bamboo leaves (`#6F9B59` / `#8DB86E`) fanning outward — kept at x ≈ 135 so vertical stalks never cross over grid tiles.
   - **Front-walkway low props** (drawn in `ForegroundArt` after tiles, all very low profile so nothing overlaps tile faces):
     - `(288, 400)` and `(712, 400)` **Coiled hoses**: flat concentric elliptical spiral loops in terracotta red (`#C4603E`, `#A84E32`, `#D47654` stroke rings) with a short hose tail and silver metal coupling.
     - `(176, 345)` **Small terracotta pot trio** with a three-leaf sprig, tucked just outside the grid's left corner.
     - `(500, 496)` **Wooden storage crate** on the front walkway below the bottom grid corner (`y` above 480 stays clear of bottom grid corner at y = 472): isometric plank box (`#9C6B47` / `#7E5336` sides, `#B5825A` top rim) holding withered green leaves.

6. **Festoon string lights between slim rooftop poles**:
   - Three slim dark metal poles (`#2D3C44` stroke width 2.8 with `#6C7F88` highlight line, base plate and finial cap) mounted along the back parapet at `(110, 322)` (height 64), `(500, 130)` (height 66) and `(890, 322)` (height 64).
   - Two quadratic Bézier catenary cables (control point pushed down by `2 * sag` with `sag = 26`) from left pole top `(110, 258)` to back pole top `(500, 64)` and from `(500, 64)` to `(890, 258)`, strung high above the back parapet and well above the grid. Each span carries 10 bulbs along the curve with tiny dark sockets.
   - Bulbs glow softly in day (`#F4E2B8`, faint halo opacity 0.07), warmer in dusk (`#F6CE85`, halo 0.16) and **glow strongly at Blue hour / night**: bright warm cores `#FFD77E` with `#E8B85C` outlines plus two concentric `#FFD57A` halo circles (r 6.5 and r 11) at combined strong warm glow against the indigo sky. Subtle 3.4s breathing opacity loop disabled under reduced motion.

### Effects and interaction feedback (`FarmBoard.tsx`)

- Legal hover/focus lift (`-3px` translate on `.tile-lift`) and teal outline `.tile-legal-ring`; illegal actions re-key `.tile-inner` with `data-nudge="true"` running a 180ms ±4px horizontal shake (`tile-nudge`).
- Build bed (`kind === 'till'`): 5 small cedar timber-chip rectangles (`#B07B52` / `#8A5A3B`) fly outward along deterministic `(dx, dy)` vectors and fade over 420ms.
- Mist (`kind === 'water'`): 5 staggered mist groups of fine pale-cyan droplets (`#BEE4EC` circles with tiny satellite droplets, `#DFF6FA` specks) fall 26 units from above the foliage and dissolve over 460ms (fine spray, not big water drops).
- Pluck (`kind === 'harvest'`): ghost of the harvested ripe bush rises 18px and fades over 320ms while 6 particles burst outward over 600ms — 3 tea leaves in cultivar tones and 3 golden **tea tokens** (`#E0A84B` discs with `#B77E27` stroke and a pale embossed leaf shape inside, custom minted tea tokens).
- During `dayEnding` (normal motion only): a `.scene-wash` overlay cross-fades multiply-tinted warm amber into deep indigo over 1400ms and an overlaid `<svg>` of 8 four-point stars (`NightStars`) fades in around the night midpoint. Both are skipped entirely in reduced motion and never block pointer events.

## Palette and typography

### Palette (`palette` in `src/content.ts` mirrored in `:root` custom properties in `src/styles.css`)

Cool slate-teal + terracotta + crisp stone/porcelain; no warm yellow parchment and no moss-green page chrome.

| Token | Hex | Role |
| --- | --- | --- |
| `ink` | `#1E2D33` | Deep slate-ink text, dark token badge, outer desktop shell background |
| `muted` | `#586B73` | Secondary text, hints, meta lines |
| `panel` | `#F7F8F4` | Warm porcelain off-white cards, HUD and dialogs |
| `panelSoft` | `#EDF2F0` | Cool pale secondary surfaces and compact stage backdrop |
| `hairline` | `#D8E0E0` | Subtle cool slate hairline borders |
| `teal` | `#2C6E66` | Verdigris teal primary accent (active tools, primary buttons, brand mark) |
| `tealDeep` | `#1F514C` | Deep teal hover and text accent |
| `terracotta` | `#C4603E` | Secondary warm accent for market buy buttons and SVG focus inner ring |
| `ochre` | `#E0A84B` | Tea token coin and warm light/window accent (sidebar focus outline too) |
| `slate` | `#34484F` | Secondary label and tool text colour |
| `paver` / `paverAlt` / `paverSide` | `#A7B1B5` / `#9DA8AC` / `#6E7B82` | Concrete paver top and bevelled sides |
| `timber` / `timberTop` | `#8A5A3B` / `#B07B52` | Cedar planter walls and top rims |
| `soil` / `soilWet` | `#4B372C` / `#38281F` | Dry and misted potting soil |
| `brick` / `brickDark` / `coping` | `#8E5240` / `#7A4436` / `#D7D3C8` | Parapet brick and limestone coping |

Additional UI CSS tokens: `--sidebar-bg: #1B2A30`, `--teal-bright: #358278` (hover on dark sidebar), `--danger: #A93F2B` (reset confirm button), `--terracotta-deep: #A64C2F`, `--mint: #9CC5BD` (sidebar section kickers). Shadows are cool slate/ink tinted (`rgba(30,45,51,0.07)` cards, `rgba(20,32,38,0.2)` floating dialogs), never warm brown parchment shadows. Radii: 22px shell/dialogs, 16–18px scene/HUD/dock cards, 11–12px controls, 999px pills. Spacing base 4px with compact 6–12px component gaps.

### Typography and numeric ledger style

- `--font-ui: 'Archivo Variable', 'Segoe UI', system-ui, -apple-system, sans-serif;` for all body text, wordmark (`font-weight: 750–760`, `letter-spacing: -0.025em`), headings, buttons and labels (UI font weights 420–760).
- `--font-mono: 'DM Mono', ui-monospace, SFMono-Regular, Consolas, monospace;` with `font-variant-numeric: tabular-nums` (`.mono` utility) for:
  - Token balance numbers and floating delta pills (`+10 tea tokens`, `-4 tea tokens`)
  - `DAY 01` almanac numbers (27px in sidebar, 15–16px in mobile strip)
  - `R2 · C3` coordinate pills and `R1..` coordinates
  - `×N` cutting tray counts, market unit prices and `2d · sells 10` grow/sell lines
  - Masthead `ROOFTOP TEA TERRACES` kicker, roof name line, `Halcyon Roof · 6 × 6 terrace grid` sidebar note and dialog kickers.
- Large numbers must never break layouts: `.token-count` has `max-width` and `overflow: hidden; text-overflow: ellipsis`, inspector status and hint lines ellipsise inside flex containers (`min-width: 0`), and market card names/meta truncate cleanly rather than pushing buttons out.

## Interface layout and proportions

### Desktop (`min-width: 1100px`)

Overall `.app` is `display: grid; grid-template-columns: 308px minmax(0, 1fr); min-height: 100dvh` on a deep slate `#1E2D33` background. There is no full-width banner header on desktop — the sidebar masthead and floating stage HUD replace it.

1. **Left command sidebar (`.command-sidebar`)**:
   - Sticky `top: 0`, `height: 100dvh` with `overflow-y: auto` fallback for short screens; dark slate gradient (`#1A282E → #1E2D33 58% → #18262B`), porcelain text `#F7F8F4`, padding `20px 18px 16px`, vertical gap `12px`, hairline right border `rgba(247,248,244,0.08)`.
   - **Brand masthead**: 46px inline SVG brand mark (rounded `#2C6E66` teal square with subtle inner stroke, stepped terracotta/ochre roofline and stylised porcelain tea leaf with teal vein) next to `Skyline Leafworks` (19px, weight 760) and mono uppercase `ROOFTOP TEA TERRACES` (9.5px, `#9CC5BD`, `letter-spacing: 0.1em`); below, mono sub-line `Halcyon Roof · Block 14` (`#B8C9CE`, 11px); separated from the next block by a faint bottom hairline.
   - **Sky almanac block**: inset dark translucent card (`rgba(247,248,244,0.045)` fill, `rgba(247,248,244,0.1)` border, 16px radius, 13px padding) containing section header (`Sky almanac` in uppercase mint kicker + mono `6 × 6` meta), a row with large mono `DAY 01` (27px) and phase pill (`First light` / `Golden hour` / `Blue hour` with coloured dot: warm yellow `#E8C468`, amber `#E99B63` or periwinkle `#82A8EE` with soft outer ring), one-line phase mood sentence (`#B6C6CC`), full-width teal **Close rooftop day** button (44px min height, sunset icon, busy label `Turning the sky…`, disabled while `dayEnding` with `aria-busy`) and centered note `Misted beds grow overnight.`.
   - **Tools rack**: matching inset card titled `TOOLS` (`Tools` with CSS uppercase) and meta `4 tools`, a **2 × 2 grid** of 4 tactile tool buttons (min-height 48px, dark glass fill `rgba(247,248,244,0.05)`, subtle border, custom 22px stroke SVG icon + 12.5px label), and a 2-line-reserved hint line below showing the active tool's hint (`aria-live="polite"`). Tool icons are custom hand-drawn stroke SVGs (`viewBox="0 0 24 24"`, strokeWidth 1.65, `currentColor`):
     - Build bed: isometric timber frame top diamond, outer walls and inner soil diamond.
     - Plant: cutting stem with two angled leaves and a ground line.
     - Mist: handheld trigger misting bottle spraying three fine droplet dots.
     - Pluck: one bud two leaves tea sprig above a small trapezoid basket rim.
     Each button is a native `<button type="button">` with `aria-pressed={active}`, `disabled={dayEnding}` and `title={tool.hint}` tooltip. Active state is solid verdigris teal `#2C6E66` with bright mint border `#78C2B6` and soft shadow.
   - **Cutting tray**: matching inset card headed `Cutting tray` (uppercase kicker) and meta `Ready to plant`, containing 3 vertical rows (buttons, min-height 46px): 32px cultivar swatch (`CropThumb` 34px), cultivar name, optional `Planting` tag when this cultivar is selected and Plant tool is active, and mono `×N` stock count at right. Buttons have `aria-pressed={selected}` and `disabled={dayEnding}`; clicking dispatches `{ type: 'select-seed', seed: index }` (engine switches to Plant if stocked). Selected row gets a teal-tinted fill and mint border; the actively planted row also gets a 3px inset left accent bar. After a purchase the bought cultivar's count pulses (`count-pulse` scale 1 → 1.3 → 1 over 280ms).
   - **Sidebar footer note** pinned toward the bottom (`margin-top: auto`): mono `6 × 6 terrace grid` and `Progress stays in this browser.` in muted slate text.

2. **Right main stage (`.stage`)**:
   - `margin: 12px 12px 12px 0`, `min-height: calc(100dvh - 24px)`, border radius 22px, light cool stone/sky gradient (`linear-gradient(180deg, #E2ECEE 0%, #EDF2F0 55%, #E8ECE8 100%)`), hairline border `rgba(30,45,51,0.12)`, `display: flex; flex-direction: column`, padding `13px 15px 8px`, `overflow: hidden`. At 1440 × 900 the page fits in the 900px viewport with no page scrollbar needed, and the central board receives ~695px of height (board + skyline occupy ~70% of stage area).
   - **Top stage HUD strip** (`.stage-hud`): floating porcelain bar (`rgba(247,248,244,0.94)`, border `rgba(30,45,51,0.1)`, radius 16px, padding ~7–12px, `box-shadow` soft slate, margin-bottom 10px, `display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px`) — not a full-bleed page banner.
     - Left: **selected-tile inspector** (`InspectorPill`) with a 32px isometric swatch (paver slab icon or timber planter icon), small uppercase `Selected tile` label, mono teal coordinate badge (`R2 · C3` with `R{row} · C{col}` 1-based formatting), tile status text (`Iron Goddess · Growing · Misted`, etc.) on line 1 and the contextual next-action hint on line 2. Include a visually hidden span with `inspectorPrimary` for extra screen-reader context if helpful.
     - Right (`hud-right`, flex with gap 10px and wrap): **tea token balance badge** (`.token-badge`, dark `#1E2D33` rounded-full pill with a golden tea-leaf coin disc SVG, large mono token count with `aria-label={formatCoins(coins)}`, `tea tokens` unit and an absolutely positioned floating delta pill `.delta` that animates `-4 tea tokens` / `+10 tea tokens` above the badge over 1.6s and fades out), **save status** (`SaveStatus` with `Check` or `CloudOff` Lucide icon and text `Saved on this device` / `Saving…` / `Local save unavailable`, `.is-warn` terracotta styling on failure), and `.hud-actions` buttons (all `min-height: 44px`):
       - `Tea market` — solid verdigris teal button with `Store` icon, `aria-haspopup="dialog"`, opens `ShopSheet`.
       - `How to play` — ghost button with `HelpCircle` icon, opens `HelpDialog`.
       - `New rooftop` — ghost button with `RotateCcw` icon, opens `ResetDialog`.
   - **Central isometric board** (`.board-wrap` → `.board-stage` → `.scene`): `flex: 1 1 auto; min-height: 340px` so the scene fills remaining vertical space; `.scene` has radius 18px, hairline border, matching phase sky gradient and `overflow: hidden` so SVG letterbox sides blend seamlessly. On desktop `.scene-svg` uses `width: 100%; height: 100%` with `preserveAspectRatio="xMidYMid meet"`.
   - **Bottom Tea market dock strip** (`.market-dock`, component `SeedShopCard` from `SeedShop.tsx`): directly visible horizontal bar at the bottom of the stage on `min-width: 1100px` (never hidden behind a modal on desktop) — porcelain surface, radius 16px, padding 9–11px, margin-top 10px.
     - Left lead block (width ~194px, right hairline divider): `Tea market` title (15px bold) and `Market restocks never run out · cuttings stay in your tray` note (10.8px muted, wrapping to ~2–3 lines). Also renders a visually hidden `<p id="market-dock-poor-note">Not enough tea tokens yet.</p>` referenced via `aria-describedby` for unaffordable buy buttons.
     - Three horizontal cultivar cards (`.market-cards` grid `repeat(3, minmax(0, 1fr))`, gap 9px): each card (pale `#EDF2F0` fill, hairline border, radius 12px, padding 5–8px) has a 38px cultivar `CropThumb` swatch, a flexible info column with cultivar name (`Silver Needle` etc.) and mono `2d · sells 10` / `3d · sells 15` / `4d · sells 24` line, and a fixed right buy column with unit price `formatCoins(seedCost)` (`4 tea tokens`, `6 tea tokens`, `9 tea tokens`, mono 10px with full `title`) stacked above a terracotta `+1` buy button (`.btn--buy-plus`, 44 × 44px, white mono `+1`).
     - Insufficient-funds state: when `state.coins < seedCost` the card gets `.is-poor` muted background, the `+1` button is `disabled`, `aria-describedby` points to the poor-note element, and a wrapping `.buy-wrap` span carries `title="Not enough tea tokens yet."` so hovering the disabled button still shows the browser tooltip with the reason. Clicking a valid `+1` dispatches `{ type: 'buy-seed', crop: index }`.
     - Between 1100px and 1280px viewport width: stack `.market-dock-lead` horizontally above the 3 cards (row with title left, note right, bottom hairline) and hide `.save-status` text in the HUD so all three market cards stay wide enough without overflow.
   - **Footer** (`Footer.tsx`, `.site-footer`): quiet compact text row below the dock (`margin-top: 6px`) showing `Skyline Leafworks · A rooftop tea garden game` (left) and `Progress stays in this browser.` (right), 10.8px muted text, **zero links** and no `brandConfig.credit`.

### Tablet (`768px`–`1099px`) and mobile (`<768px`, down to `320px`)

Below 1100px `.command-sidebar`, `.stage-hud` and `.market-dock` are `display: none`, `.app` becomes a flex column on `#EDF2F0`, and the following appear (their display states mutually exclusive with desktop so there are never duplicate visible headings or active tab stops):

1. **Compact top header (`.mobile-header`, `Header` component)** — sticky `top: 0`, `z-index` below toast/dialogs (`30`), porcelain `rgba(247,248,244,0.97)` with blur and bottom hairline, `min-height: 60px`:
   - Left: 36px `BrandMark` SVG (scales to 30px on narrow phones) + `Skyline Leafworks` wordmark (15px weight 750; 13.5px at ≤420px) with mono `Halcyon Roof · Block 14` subline (9.5px, hidden ≤420px).
   - Right: compact `TokenBadge` (`token-badge--compact`, disc + mono count + `tea tokens` unit — unit hidden ≤420px, count width-capped with ellipsis) and 44 × 44px icon buttons (`.icon-btn`, each with `aria-label` and `title`): **Tea market** (`Store` icon, class `.mobile-market-btn` shown at tablet and hidden `<768px` since the bottom dock has Market there), **How to play** (`HelpCircle` icon) and **New rooftop** (`RotateCcw` icon, `aria-label` `New rooftop`).
   - At 320px keep the two Help/Reset icon buttons at full 44px width: they plus compact token badge and 13px-scale brand text must fit inside 320px (`scrollWidth <= innerWidth + 1`) without clipping `Skyline Leafworks` (tune gaps/padding rather than shrinking buttons below 44px).

2. **Stage almanac strip and tool strip (`.stage-strip` inside `<main className="stage">`)**:
   - `.stage` on `<1100px` uses zero outer margin, `padding: 10px 12px calc(var(--dock-h) + 14px)` (`8px 9px` sides at ≤420px) and `overflow: visible`.
   - **Almanac strip** (`DayCard variant="strip"`): porcelain rounded card (radius 14px, padding ~7–10px) with left flex row of mono `DAY NN` (15px), light-surface phase pill (porcelain tint background `#EDF2F0`, hairline border, dark text) and phase mood sentence (hidden below 961px width to keep the row uncluttered); right compact **Close rooftop day** teal button (44px min-height, `Sunset` icon; label text `Close rooftop day` with inner span `.lbl-long` and shorter `Close day` span `.lbl-short` — `.lbl-short` shown below 768px where label is `Close day`, busy label always `Turning the sky…` or full busy string that fits within 390px/320px; verify no button text overflow at 320px).
   - **Tool strip** (`Toolbelt variant="strip"`): porcelain card with a 4-column grid (`.tool-grid--strip`) of 4 tool buttons (min-height 46px, icon + label side by side) and the active tool hint line below. Visible on tablet (`768px`–`1099px`) and `display: none` below 768px because phones have the 4 tools in the bottom dock.

3. **Board and inspector on narrow viewports**:
   - `.board-wrap` is `flex: none; width: 100%` with no min-height constraint; `.scene` radius 16px and `.scene-svg` has `width: 100%; height: auto` so the `1000 × 640` viewBox scales cleanly to full stage width with zero horizontal overflow.
   - Below the scene, `.inspector-pill--mobile` (an `InspectorPill` instance) displays the swatch, coordinate pill and status/hint lines in a porcelain card (margin-top 8px); `.inspector-label` (`Selected tile`) is hidden below 420px so the coordinate and status fit, and hint/status text ellipsise safely.

4. **Bottom control dock (`.mobile-dock`)** — fixed `left: 0; right: 0; bottom: 0`, `z-index: 40`, porcelain `rgba(247,248,244,0.98)` with backdrop blur, top hairline border and upward soft shadow, bottom padding including `env(safe-area-inset-bottom, 0px)`. Inner rows centred with `max-width: 740px`.
   - **Tablet (`768px`–`1099px`)**: `--dock-h: 76px`; `.dock-tools-row` is hidden (tools already in stage `.tool-strip`); single bottom row `.dock-bottom-row` holds `.tray-chips` (3 cultivar chips, `flex: 1`) + `.dock-actions` (`Market` and `End day` buttons). Buttons min-height 52px.
   - **Mobile (`<768px`)**: `--dock-h: 126px`; two-row control dock:
     - **Row 1 (`.dock-tools-row`)**: 4-tool grid `.tool-grid--dock` (4 equal columns, gap 7px). Buttons use vertical layout (20px icon above 11px label), min-height 50px, `aria-pressed` and disabled states matching sidebar tools, active solid teal.
     - **Row 2 (`.dock-bottom-row`)**: flex row with `.tray-chips` (`display: grid; grid-template-columns: repeat(3, minmax(0, 1fr))`, flex 1, gap 6px) and `.dock-actions` (Market + End day, gap 6px).
       - Cultivar chips (`CuttingTray variant="chips"`): two-line compact buttons (`min-height: 50–52px`, padding `4px 5–7px`, radius 11px): top line has 20px cultivar `CropThumb` swatch and mono `×N` count (`tray-count` with pulse on purchase); bottom line shows the cultivar's first word (`Silver`, `Iron`, `Golden` derived via `crop.name.split(' ')[0]`) at ~10.5px. Full `aria-label` is `copy.pouch.chipAria` (full cultivar name and stock) and `aria-pressed` reflects `selectedSeed`; clicking dispatches `select-seed` (selects and switches to Plant if stocked).
       - `Market` button (`.dock-market-btn`): outlined verdigris-teal porcelain button with `Store` icon and `Market` label, `aria-haspopup="dialog"`, opens `ShopSheet`.
       - `End day` button (`.dock-end-btn`): solid verdigris-teal button with `Sunset` icon and `End day` text (`Closing…` when busy — `copy.dayCard.endDayDockBusy` is `'Closing…'`, fits in 50px), `aria-label` set to full `Close rooftop day` (or `Turning the sky…` while busy), disabled and `aria-busy` while `dayEnding`, calls the same `endDay` callback.

5. **Footer and dock clearance on `<1100px`**:
   - Footer stays in normal flow inside `.stage` (non-fixed) so its text is reachable, and `.stage` bottom padding `calc(var(--dock-h) + 12–14px)` plus `html { scroll-padding-bottom: calc(var(--dock-h) + 28px); scroll-padding-top: 76px; }` ensure that scrolling to the bottom leaves the footer above the fixed dock (`footer.bottom <= dock.top`) and that `focus()` / Tab on any tile or button never lands underneath the dock.
   - On `<768px` footer lines stack left-aligned with a 2px gap (`Skyline Leafworks · A rooftop tea garden game` above `Progress stays in this browser.`).

### Modals and sheets (`Dialog.tsx`, `Dialogs.tsx`)

- **`Dialog` wrapper**:
  - Props: `{ labelledBy, onClose, variant?: 'center' | 'sheet', exitMs?: number, reducedMotion: boolean, className?: string, children }` where `children` may be a render function receiving `requestClose`.
  - Renders `.dialog-backdrop` (`position: fixed; inset: 0; z-index: 100; background: rgba(20,32,38,0.56); backdrop-filter: blur(4px)`) containing `.dialog-panel` (`role="dialog"`, `aria-modal="true"`, `aria-labelledby={labelledBy}`, `tabIndex={-1}`, porcelain `#F7F8F4` background, radius 22px, max-height ~88–90dvh with `overflow-y: auto`, slate drop shadow).
  - On mount (`useEffect`): stores `document.activeElement` (if HTMLElement) as opener, focuses `[data-autofocus]` inside panel or the panel itself with `{ preventScroll: true }`, locks `document.body.style.overflow = 'hidden'` (restoring previous value on cleanup), and attaches a document `keydown` listener:
    - `Escape` → `event.preventDefault()` and `requestClose()`.
    - `Tab` / `Shift+Tab` → queries focusable elements (`button:not([disabled])`, `[href]`, enabled inputs/selects/textareas, `[tabindex]:not([tabindex="-1"])` excluding `[hidden]` and `aria-hidden="true"` with visible layout), wraps from last to first (and from panel/outside back to first) or Shift+Tab from first/outside to last; if none exist, focuses panel.
  - Backdrop close: `onMouseDown` on backdrop when `event.target === event.currentTarget` calls `requestClose()`.
  - Animated close for sheets: when `exitMs > 0 && !reducedMotion`, `requestClose()` sets `.is-closing` once (guarded by ref) and calls `onClose` after `exitMs` ms (pass `exitMs={140}` from `ShopSheet`); otherwise calls `onClose()` immediately. On unmount cleanup removes keydown listener, restores body overflow and focuses opener if still in `document` (`opener.focus({ preventScroll: true })`).
- **`HelpDialog`**: center dialog (`max-width` ~480px) with kicker `Skyline Leafworks`, `h2` `A rooftop tea routine`, `X` icon close button (`aria-label="Close"`), 4 numbered steps with small square mono badges (`1`–`4` in mint-tinted squares), bordered controls paragraph and full-width teal primary `Tend the terraces` button carrying `data-autofocus`.
- **`ResetDialog`**: center dialog with kicker `Halcyon Roof · Block 14`, `h2` `Start a new rooftop season?`, body copy, and right-aligned button row: ghost `Keep tending` (`data-autofocus`, calls `requestClose`) and terracotta-red danger `Start new season` (calls `onConfirm`, which runs `resetGame()` and closes the dialog). On phones `<420px` stack action buttons full-width (`flex-direction: column-reverse` so primary keep action is visually on top).
- **`ShopSheet`** (`Dialog` `variant="sheet"` `className="shop-sheet"` `exitMs={140}`): panel width `min(640px, 100%)` centred on `≥768px`; on `<768px` docked to bottom of viewport as a bottom sheet (`border-radius: 22px 22px 0 0`, width 100%, max-height 90dvh, slide-in `sheet-in` animation skipped on reduced motion).
  - Header: kicker `Halcyon Roof · Block 14 · Courier`, `h2` `Tea market`, `CoinsLine` (`${formatCoins(coins)} on hand` in DM Mono plus inline delta span `.delta--inline`), and `Close` ghost button with `X` icon carrying `data-autofocus` (initial focus lands on Close so Escape/Enter is immediately safe).
  - Body (16px top margin, vertical stack gap 16px): `MarketList` (3 full cultivar cards, white fill, `CropThumb` 46px, name 14px bold, meta line with mono `2 days` + `sells for 10 tea tokens` formatted via `copy.shop.sell(formatCoins(crop.sellValue))`, right price `4 tea tokens` mono and terracotta `Buy 1` button; unaffordable `Buy 1` disabled with wrapper `title` reason tooltip and `aria-describedby` to a note below that reads `Not enough tea tokens yet.` when anything is unaffordable or `copy.shop.dockNote` otherwise) followed by `CuttingTray variant="sheet"` on a light `#EDF2F0` inset card with dark text overrides so players can also select which cultivar is active.

### Toast (`Toast.tsx`)

- `.toast-region` fixed near top centre (`top: 18px` on desktop, `top: 68px` below header on `<1100px`, `transform: translateX(-50%)`, `width: max-content; max-width: calc(100vw - 24px)`, `pointer-events: none`, `z-index` above HUD/dock but below dialogs).
- `role="status" aria-live="polite" aria-atomic="true"` wrapper; active notice renders `.toast` dark ink pill (`#1E2D33` bg, porcelain text, radius 999px, padding `10px 15px`, soft shadow, `toast-in` animation) with a coloured status dot (teal-cyan info `#8CC8D4`, ochre warn `#E0A84B`, mint-green success `#6ED0B4`) and `.toast-text` with `overflow-wrap: anywhere`. Never steals focus.

## Accessibility, keyboard and motion requirements

- All interactive HTML controls are native `<button type="button">` elements with accessible names; toggle-style tools and cultivar selectors expose `aria-pressed`; icon-only buttons carry explicit `aria-label` matching their visible purpose (`Tea market`, `How to play`, `New rooftop`, `Close`).
- Touch targets: all HTML buttons have `min-height: 44px` (icon buttons 44 × 44px); never shrink icon buttons below 44 × 44px even at 320px. SVG tiles scale with the responsive viewBox and provide keyboard equivalents.
- Focus styles: HTML controls use a clear 3px `:focus-visible` outline in terracotta (`#C4603E`) on light surfaces and ochre (`#E0A84B`) inside `.command-sidebar` (`outline-offset: 2px`). SVG tiles draw the porcelain + terracotta double ring on `:focus` and `:focus-visible`. Never remove outlines without these visible replacements.
- Reduced motion (`@media (prefers-reduced-motion: reduce)` plus the hook's `matchMedia` check):
  - Apply a blanket near-zero `animation-duration`/`transition-duration` reset (`0.001ms !important`) **and** explicit end-state rules: `.rise { animation: none !important; opacity: 1 !important; transform: none !important; }` so screenshot automation forcing reduced motion sees every panel immediately at full opacity and final position.
  - Disable loops (`.crop-bob`, `.crop-sparkle`, `.tile-glints`, `.festoon-bulb`, `.crop-planted`) and hide transient overlays (`.scene-wash`, `.scene-stars`, `.night-stars`, `.fx-layer`, `.delta`) with `display: none !important` so nothing is frozen half-visible (remember `state.effect` and `state.delta` stay in state until the next action, so hiding them in CSS under reduced motion is essential).
  - Remove hover lift and button press translations; disable dialog/toast entrance animations. `endDay` resolves in one synchronous `end-day-immediate` dispatch.

## Metadata (`meta.json`) and documentation contracts

`meta.json` must satisfy these exact values while keeping `$schema`, `type: "templates"`, `slug: "cozy-isometric-farm-game"`, `category: "interactive"`, `createdAt: "2026-12-23"`, `license: "MIT"`, `entry: "index.html"`, `preview: "preview.webp"`, `buildOutput: "dist"`:

- `"title"`: `"Skyline Leafworks — Rooftop Tea Garden Game"` (38 chars, within 2–80).
- `"description"`: a 20–240 character trimmed English description of isometric rooftop tea garden gameplay — building timber planters on a 6×6 roof, three tea cultivars, misting and plucking, the tea market, sky phases and local saving. (Reference text: `"A calm isometric rooftop tea garden game: frame timber planters on a 6×6 city roof, cultivate three tea cultivars, mist and pluck flushes, trade in the tea market, and advance sky phases with local saving."`)
- `"style"`: `"isometric"`.
- `"tags"`: `["game", "isometric", "svg", "tea-garden", "local-first", "react"]` — all lowercase kebab-case matching `^[a-z0-9]+(?:-[a-z0-9]+)*$`, unique.
- `"stack"`: `["vite", "react", "typescript", "css", "inline-svg"]`.
- `"models"`: exactly `["WorkBuddy:DeepSeek-V4.1-Flash"]`.
- `"source"`: `{ "type": "original" }` with **no `url` key**.
- `"i18n"`: only `{ "zh": { "title": "...", "description": "..." } }` — no extra keys inside `i18n` or `zh`, both values trimmed with no outer whitespace, Chinese title 2–80 chars and description 20–240 chars describing 城市屋顶 6×6 木框种植床、三种茶苗扦插、喷雾养护与采摘鲜叶、茶叶市集、天色阶段与本地存档. Reference values:
  - `title`: `"Skyline Leafworks 屋顶茶园等距小游戏"`
  - `description`: `"宁静的城市屋顶茶园经营小游戏：在 6×6 屋顶水泥砖上搭建木框种植床，扦插三种茶苗，喷雾养护、采摘鲜叶，在茶叶市集交易并推进天色阶段，支持本地自动存档。"`
- `package.json`: `"name"` remains `"cozy-isometric-farm-game"`, scripts/engines/other dependency ranges unchanged except replacing old font packages with `"@fontsource-variable/archivo"` and `"@fontsource/dm-mono"`. Run `npm install --no-audit --no-fund` inside the item folder to sync `package-lock.json` and `node_modules`; never commit `node_modules` or `dist`.

## Acceptance criteria

1. **Build and output**: inside the item folder, `npm install --no-audit --no-fund` succeeds and `npm run build` passes `tsc --noEmit && vite build` with exit code 0 (no unused locals/parameters under strict TypeScript). `dist/index.html` contains `<title>Skyline Leafworks</title>` (non-empty) and relative `./assets/` script and stylesheet URLs; `./favicon.svg` exists in `dist/`. `preview.webp` is a fresh, uncropped 1440 × 900 WebP screenshot of the final build (≤1 MB target, well under 2 MB).
2. **Responsive layout and zero browser errors**: using headless Chromium with reduced motion forced at `1440 × 900`, `768 × 900` and `390 × 900` (also verify `1280`, `1100` and `320` widths):
   - `document.documentElement.scrollWidth <= window.innerWidth + 1` and `document.body.scrollWidth <= window.innerWidth + 1` at every tested width.
   - Zero console errors, zero uncaught `pageerror` exceptions, and zero requests to external origins (only local server origin plus `data:`/`blob:` URLs); no font CDN requests.
   - Fonts render from bundled Fontsource files (`document.fonts.check('16px "Archivo Variable"')` and `document.fonts.check('16px "DM Mono"')` true after `document.fonts.ready`).
   - At 1440px the dark left sidebar, stage top HUD and bottom Tea market dock strip are all visible; at 390px the compact top header, almanac strip, full-width board, inspector pill and two-row bottom dock are visible, and the desktop sidebar/market dock are hidden.
   - After `window.scrollTo(0, document.documentElement.scrollHeight)` on 390px and 320px, the footer rectangle bottom is at or above the fixed dock top (`footer.bottom <= dock.top + 1`); every visible HTML `<button>` has height ≥ 43.5px (44px CSS targets).
3. **Gameplay loop end-to-end** (fresh storage, reduced motion for deterministic steps):
   - Initial screen shows Day 1 (`DAY 01`), 32 tea tokens (`formatCoins(1)` helper also returns `'1 tea token'`), Cutting tray counts `×2`, `×1`, `×1`, inspector `R2 · C3` with `Iron Goddess · Growing · Misted`, and 10 pre-built planter beds among 26 Roof pavers.
   - Build bed on a Roof paver → `data-kind` becomes `'tilled'` and inspector reports `Planter bed`.
   - Select a stocked cultivar in Cutting tray (e.g. Silver Needle `×2`) → Plant tool `aria-pressed` becomes `'true'`; click empty Planter bed → cultivar planted (`data-crop="0"`) and stock decrements by 1.
   - Mist tool on a planted dry non-ripe bush → `data-watered="true"`, soil sheen and micro-droplets appear; misting again raises the exact `waterAlready` warning toast without changing state.
   - Close rooftop day → day increments to `DAY 02`, phase returns to `First light`, misted non-ready tea bushes gain +1 progress, all `watered` flags clear, and toast matches `Day 2 begins: …` with correct 0/1/N grammar. Double-clicking rapidly advances only one day.
   - Pluck on a ripe cultivar (e.g. initial ripe Silver Needle at zero-based `(1,1)` worth 10) → coins increase by 10 (`tea tokens` unit) and tile returns to an empty Planter bed; Pluck on an unripe bush refuses with `Only ripe flushes can be plucked — mist and close the day.`
   - Tea market `+1` on Golden Tips (`seedCost` 9) → coins decrease by 9, Golden Tips stock increases by 1, a negative delta pill renders and the tray count pulses. Unaffordable cultivar (when coins < cost) has disabled buy button with reason tooltip and `aria-describedby` note.
4. **Persistence, corrupt saves and blocked storage**:
   - Reloading after actions restores exact persisted `day`, `coins`, `tiles`, `inventory`, `selectedTool` and `selectedSeed` from `skyline-leafworks-tea-v1` (and settles a mid-transition saved phase back to `First light` / `'morning'`).
   - Writing invalid JSON or schema-breaking data (wrong `version`, `tiles.length !== 36`, a `'grass'` tile with non-zero progress, ripe crop with `watered: true`, out-of-range coin/inventory values) to the key before load starts the exact initial board without throwing and shows `A fresh rooftop season is ready.`
   - Loading the built app inside an iframe with `sandbox="allow-scripts"` (opaque origin where `window.localStorage` throws `SecurityError`) with permissive local module serving mounts `.scene-svg`, throws **zero uncaught errors**, shows `Local save unavailable`, and still advances a day (`End day` works in memory).
   - Confirming `New rooftop` removes only `skyline-leafworks-tea-v1`, restores the exact initial Day 1 board (32 tea tokens, stock 2/1/1) and shows `Welcome back to Halcyon Roof — Day 1.`
5. **Keyboard and modal accessibility**:
   - Tab reaches tool buttons, cutting tray rows, market buttons, HUD buttons and all 36 SVG tiles. Focusing an SVG tile updates the inspector without acting and renders `.tile-focus` at computed opacity `1`. Pressing `Enter` and `Space` on a focused tile activates the selected tool on it and prevents page scroll.
   - `HelpDialog`, `ResetDialog` and `ShopSheet` each: trap `Tab` and `Shift+Tab` inside the dialog across repeated presses (at least 10 cycles), close on `Escape`, close on backdrop click (not inner-panel click), and return focus to the exact opener button on close.
   - Every visible string and ARIA label uses the rooftop tea vocabulary (`Roof paver`, `Planter bed`, `Build bed`, `Plant`, `Mist`, `Pluck`, `Cutting tray`, `Tea market`, `tea tokens`); internal enum keys appear only in code. Footer contains no `<a>` elements. If an external `<a href>` is introduced it must be only root `https://example.com`, `https://example.org`, `https://example.net` or a `mailto:` URL.
6. **Reduced motion**: with `prefers-reduced-motion: reduce` emulated from page load, all `.rise` elements compute `opacity: 1` and `transform: none` immediately on first paint; no `.fx-layer`, `.scene-wash`, `.scene-stars` or `.delta` overlays are displayed; and clicking Close rooftop day reaches Day +1 without entering `dayEnding: true`.
