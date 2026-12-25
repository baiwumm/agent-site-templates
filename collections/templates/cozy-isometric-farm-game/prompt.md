# Build brief — Mossy Acres cozy isometric farm game

> **Provenance.** The first draft of this template started from a third-party prompt
> published on a commercial template gallery (see `meta.json` → `source`, type
> `inspired-by`). That prompt is not redistributed in this repository; the text below
> was written from the finished implementation and its acceptance checks so another
> agent can rebuild the same game without it. Build history is recorded in `README.md`.

## Goal

Ship a single static page that opens straight into a small, calm farming game called
**Mossy Acres** on **Brindlebrook Farm**, set in *a sheltered valley beside a slow
river*. The player tends a 6 × 6 isometric field with four tools, three crops and a
soft currency called **sun coins**, advances time with a player-controlled **End day**
button, buys seeds, and returns later to find everything saved in the browser.

Audience: someone who wants a two-minute quiet session, plus makers who want an
original browser game they can re-skin without a backend. Tone: warm, patient, tactile,
plain-spoken; no pressure, no real-money wording, no mascots.

Success means the whole loop — till → plant → water → end day → harvest → buy seeds —
is playable on first paint with mouse, touch or keyboard, and every meaningful state
change survives a reload. No landing page, no router, no backend, no network calls.

## Stack and files

- Vite 8 + React 19 + TypeScript 7 (strict, `tsc --noEmit` before `vite build`), vanilla
  CSS and inline SVG. `vite.config.ts` sets `base: './'`, `sourcemap: false`, and
  injects the document title from `src/content.ts` so the brand is never duplicated in
  `index.html`.
- Runtime dependencies: `react`, `react-dom`, `lucide-react` (tree-shaken interface
  icons only), `@fontsource/fraunces` (weights 600/700), `@fontsource/nunito-sans`
  (weights 400/600/700/800), imported in `src/main.tsx`. No Tailwind, no game engine,
  no canvas, no external fonts or URLs.
- Output: minified static files in `dist/` (well under 20 MB), relative asset paths.

```
src/
  content.ts            every brand variable, crop definition, palette hex, copy string
  game/engine.ts        types, initial state, legality checks, pure reducer, day rollover
  game/storage.ts       versioned localStorage key, strict parse/validate, save/clear
  game/describe.ts      derived tile status, inspector text, hints, aria labels, crop stage
  game/useGame.ts       React binding: load once, persist on change, timed day end, toast timer
  components/           Header, FarmBoard, SceneArt, CropArt, Toolbelt, DayCard,
                        SeedPouch, SeedShop, Dialog, Dialogs (help / reset / shop sheet),
                        Toast, Footer
  styles.css            tokens, layout, components, keyframes, breakpoints, reduced motion
  App.tsx, main.tsx
public/favicon.svg      original two-leaf mark
```

Rules: no default-specific copy in components; all strings, crop names, prices,
colours, initial values and notices live in `content.ts`. The reducer and storage
helpers never touch React or the DOM.

## Content contract (`src/content.ts`)

- `brandConfig`: `brand` ("Mossy Acres"), `farmName` ("Brindlebrook Farm"), `setting`
  ("a sheltered valley beside a slow river"), `currency` ("sun coins"), `cropsSpec`
  ("Carrot, Turnip, Strawberry"), `credit` `{ show, text, url }`.
- Derived: `BRAND_SLUG = slugify(brand)` → `mossy-acres`; `STORAGE_KEY =
  "${BRAND_SLUG}-farm-v1"`; `crops` parsed from `cropsSpec` in order and merged with
  `CROP_DEFINITIONS`: Carrot 2 days / cost 4 / sells 9, Turnip 3 / 6 / 14, Strawberry
  4 / 9 / 22, each with leaf, leaf-light, produce, produce-shade and accent colours.
- `palette`: parchment `#F6EFD8`, cream `#FFF9EA`, ink `#304032`, pine `#2F5D50`, moss
  `#6E9B61`, new leaf `#A8C686`, earth `#9A6248`, furrow `#6F4336`, brook `#78B7C2`,
  sunbeam `#F3C969`, apricot `#D9825B`, blue hour `#27344B`, plus `grassLight`
  (`#74A067`, moss +4 % white), `mossDeep` (`#5A8250`), `furrowWatered` (`#5D382D`,
  furrow −16 %) and `earthWatered` (`#81523C`).
- Initial values: day 1, 30 sun coins, inventory `[2, 1, 0]`, selected tool `till`,
  selected seed 0, inspector tile index 7 (row 2, column 2). Tile overrides on an
  otherwise grass 6 × 6 grid: (1,1) crop 0 progress 2 dry; (1,2) crop 0 progress 1
  watered; (2,1) crop 1 progress 1 dry; (2,2) crop 2 progress 2 watered; (3,2) empty
  tilled soil. All 36 tiles are stored, the remaining 30 stay grass.
- `copy`: header (help, new game, saved, saving, phase names, day label), field labels,
  tile names/details/a11y fragments, inspector hint builders, every refusal reason,
  day card (title, `A fresh morning in ${setting}.`, three steps, mobile summary, guide
  toggle, end-day labels and note, field notes), pouch, shop, sheet, help dialog
  (title, four steps, controls paragraph, `Let's grow`), reset dialog, footer, toast
  notices, and the day announcement builder (0 / 1 / n crops).
- Helpers `formatCoins` ("30 sun coins", singular "1 sun coin") and `formatDays`.

## Rules and state (`src/game/engine.ts`)

Persisted fields: `version`, `day`, `phase` (`morning | dusk | night`), `coins`,
`tiles[36]` (`{ kind: 'grass' | 'tilled', crop: number | null, progress, watered }`),
`inventory[3]`, `selectedTool`, `selectedSeed`. Transient fields: `dayEnding`,
`transitionId`, `grownOvernight`, `inspected`, `seq`, `notice`, `effect`, `delta`.

Actions and transactions:

| Action | Effect |
| --- | --- |
| `select-tool` | ignored while `dayEnding`; sets the tool |
| `select-seed` | sets the seed; if that seed has stock, also switches to `plant` |
| `inspect` | records the focused/clicked tile for the inspector |
| `tile-action` | resolves the current tool against the tile (table below) |
| `buy-seed` | if coins ≥ cost: coins −= cost, inventory += 1, delta `-<price>`, pulse that crop; otherwise a warning notice, no state change |
| `begin-day-end` | ignored if already ending; sets `dayEnding`, `phase: 'dusk'`, bumps `transitionId`, clears notice/effect/delta |
| `nightfall` | `dusk → night` only while ending |
| `advance-day` | once, only while ending at night and not yet advanced: every watered, not-yet-ready crop gains +1 progress; all watered flags clear; `day += 1`; stores `grownOvernight` |
| `finish-day-end` | only after an advance: clears `dayEnding`, `phase: 'morning'`, raises the announcement notice with the real count |
| `end-day-immediate` | reduced-motion shortcut: rollover + finish in a single call |
| `dismiss-notice` | clears the notice if the id matches |
| `reset` | fresh initial state with the "Welcome back to Day 1." notice |

Tile legality and exact refusal messages (an illegal action never spends anything; it
sets a warning notice for 2.5 s and a nudge effect on that tile):

- **Till** — only `grass`; otherwise *"Only grass can be tilled."*
- **Plant** — needs `tilled` and empty (*"Till this tile before planting."*,
  *"Something is already planted here."*) and stock of the selected seed (*"Choose a
  seed with stock."*). Consumes exactly one seed; crop starts at progress 0, dry.
- **Water** — needs a planted tile (*"Only planted soil can be watered."*, *"Plant a
  seed before watering."*), not already watered (*"This crop is already watered."*),
  and not ripe (*"This crop is ready to harvest."*).
- **Harvest** — needs a ripe crop (*"Only ripe crops can be harvested."*, *"Nothing is
  ready to harvest here."*, *"This crop is still growing."*). Adds the crop's sell
  value, leaves empty tilled soil, shows a `+<value>` delta and the harvest effect.

Crop stage: `progress === 0` → seed mound; `progress ≥ growDays` → ripe; otherwise
`progress / growDays < 0.5` → sprout, else leafy.

Day-end timeline (1400 ms, input locked only while `dayEnding`): 0 ms begin (dusk),
550 ms nightfall, 725 ms advance (night midpoint; growth renders immediately and the
state is persisted), 1400 ms finish (morning + announcement e.g. *"Day 2 begins. 2
crops grew."*, *"…1 crop grew."*, *"…No crops grew overnight."*). Guards in both the
hook (`lockRef`) and reducer make repeated clicks idempotent.

## Persistence (`src/game/storage.ts`)

One key: `mossy-acres-farm-v1`. Saved payload is exactly the persisted fields. On load
the JSON is validated strictly: version match, day 1–99999, valid phase (any
mid-transition phase settles to `morning`), coins 0–9999999, exactly 36 tiles, crop
index in range, progress within that crop's growDays, grass tiles fully empty and dry,
empty tilled tiles at progress 0 and dry, ripe crops never watered, inventory length 3
of integers 0–9999, valid tool and seed. Empty storage starts fresh silently; corrupt
or invalid data starts fresh with the notice *"A fresh farm is ready."* and is
rewritten on the next save. Saves are synchronous (`localStorage.setItem`) inside a
React effect keyed on persisted fields; the header pill reads *"Saving…"* only during
that synchronous commit and *"Saved on this device"* otherwise (a storage failure
shows a plain local-save warning). Reset removes only this game's key, restores the
exact initial board and shows *"Welcome back to Day 1."*

## Field and artwork

- Scene viewBox `0 0 640 430`, `preserveAspectRatio="xMidYMid meet"`. For row `r` and
  column `c` (0-based): `x = 320 + (c − r) × 42`, `y = 102 + (r + c) × 21`; diamond
  half-width 42, half-height 21, corners rounded by 6 units. Tiles render in ascending
  `r + c` so nearer crops cover farther ones.
- Each tile draws a 4-unit lower lip (moss-deep for grass, earth for tilled soil) and a
  top face with a subtle 1.6-unit ink outline (13 % for grass, 24 % for tilled). Grass
  alternates moss and the 4 % lighter tint and carries two tiny new-leaf tufts. Tilled
  soil uses furrow with three curved furrow rows; watered soil switches to the 16 %
  darker face/lip and adds two brook glints with a slow twinkle.
- Crops are original `<g>` groups in tile-local coordinates (origin at tile centre):
  seed mound with two specks; two-leaf sprout; four-leaf plant with a crop-specific
  hint (carrot fronds, turnip shoulder, strawberry buds); ripe art — carrot shoulder
  with six fronds and ridge marks, blush-topped turnip bulb with three leaves and root
  tail, strawberry trio with calyx, stem and seed dots — each with a sunbeam sparkle.
  Ripe crops bob 2 px on a staggered 2.8 s loop.
- Scenery (all `pointer-events: none`, painted behind the tiles): warm sky gradient, a
  rising sun with glow and rays behind the right hill, two small clouds that drift ±12
  px over 18 s, three rounded hill layers with dashed contours, a pale meadow floor,
  a slow brook ribbon on the right with highlight dashes, two round-canopy trees with
  trunks and shadows, a four-post wooden fence behind the field's right-rear edge, a
  soft radial ground shadow, scattered tufts and stones, and three small night stars.
  Background shapes extend past the viewBox so letterboxed sides stay seamless.
- Effect layer above the tiles: till dust puffs (420 ms), three falling water droplets
  (450 ms), harvest ghost crop lifting 16 px and fading (300 ms) with six leaf/coin
  particles (600 ms), and seed-mound scale-in from 0.7 to 1 (220 ms, applied to the
  newly planted mound). A dusk/night wash overlay cross-fades apricot → blue hour and
  back over 1400 ms (`mix-blend-mode: multiply`) with the stars fading in and out.
- Interaction: each tile is a `<g role="button" tabindex="0">` with an accessible name
  such as *"Row 2, column 2: Carrot, ready to harvest"*; Enter/Space activate. Legal
  tiles show a cream highlight and lift the highlight + crop 3 px on hover or keyboard
  focus (120 ms). Keyboard focus draws a cream halo + pine double outline. Illegal
  actions nudge the tile horizontally over 180 ms.

## Interface

Tokens: 4 px spacing base; gutters 24 px desktop / 12 px mobile; panel padding 18 px /
14 px; grid and control gaps 16 px / 8 px; radii 24 px panels, 18 px scene, 14 px
controls, 28 px dialogs, 999 px pills; soft olive-brown shadows; 44 px minimum targets.
Type: Fraunces 700 (−0.02em) for brand, day heading and dialog titles; Nunito Sans
400–800 for everything else. Touch targets ≥ 44 px; tool buttons 56 px.

**Desktop (1440 × 900).** 72 px header (24 px side padding, 1 px ink/10 % bottom line):
sprout badge, brand 26 px + farm name 13 px on the left; on the right the three pills
(pine *Day 1 · Morning*, cream *30 sun coins* with a sunbeam sun disc, *Saved on this
device* with a check) and ghost icon+text buttons *How to play* / *New game*. Below, a
centered grid `240px minmax(480px,1fr) 276px`, max-width 1440, 16 px gaps, areas
`left board right / left tools right`, so both rails align with the board top. The
centre column holds the cream 24 px board panel (16 px padding, `0 18px 50px` 8 % ink
shadow; header row with uppercase *YOUR FIELD* and the instruction *Choose a tool,
then choose a tile.* which switches to *The day is turning over the farm.* during the
transition; scene height `clamp(390px, 51vh, 500px)`, 18 px radius) and the toolbelt
panel (four 56 px buttons with 22 px icons and 13 px labels, a sliding 22 × 3 px
sunbeam underline, contextual hint line, and a 44 px inspector strip with a state
swatch, non-shrinking tile status and ellipsized next-step hint). The left rail stacks
the day card (sunrise SVG, 24 px title *Today on the farm*, intro sentence, three
numbered steps, full-width 48 px pine *End day* button with Sunset icon, note *Watered
crops grow overnight.*) and the *Field notes* card (chips *6 × 6 plots*, *4 tools*,
line *Progress saved locally*). The right rail stacks the *Seed pouch* card (three
48 px selectable chips: 30 px thumbnail, name, `×n` count, radio-style ring; selected
chip gets a pine border and halo) and the *Seed shop* card (title, subtitle *A little
stock for tomorrow.*, three 82 px rows: 44 px thumbnail, name, grow time, sell value,
right-aligned price and 64 × 40 px *Buy 1* button with a 44 px tall invisible hit
area; unaffordable rows disable the button and show *Not enough sun coins yet.*).
Footer: 52 px flex row, 12 px text, *Mossy Acres · A quiet little farming game* left,
*Progress stays in this browser.* and the optional credit link right. Everything fits
within 1440 × 900 without page scroll.

**Mobile (390 × 844, breakpoint ≤ 720 px).** 56 px header: 20 px brand, farm name
hidden, compact two-line pills (day/phase, coins/currency), icon-only 44 px help and
reset buttons with aria-labels, saved pill hidden. Single column order: board (18 px
radius, 14 px padding, scene 330 px tall with full viewBox and meet scaling), toolbelt
as a fixed bottom dock, day card, seed pouch + shop button. The dock is 180 px tall
including its fade lip and safe-area padding, never overlaps the board at 390 × 844,
and the page reserves matching bottom padding so the footer clears it; below 640 px
viewport height the dock falls back to normal flow. The day card shows one summary line
(*Till, plant, water, then end the day.*) with a *How to play* text toggle that expands
the three steps; *End day* stays visible without opening help. The rail shop card is
replaced by a full-width *Seed pouch & shop* button showing the total seed count; it
opens a bottom sheet (≤ 82 vh, live pouch + shop rows + coin balance, visible *Close*
button, 20 px rise + fade in 180 ms, 120 ms exit) with focus trap, Escape dismissal
and focus returned to the trigger.

**Tablet (≤ 1079 px).** Single column max-width 760 px, inline toolbelt, full shop
card; saved pill hides, header button labels hide ≤ 900 px.

**Dialogs.** Centered max 440 px on desktop, bottom sheets on mobile; 35 % ink
backdrop, cream surface, 28 px radius, close button, 10 px rise + fade in 160 ms, focus
trap, Escape, focus restored. *A little routine* help dialog: four steps (*Till a grass
tile.* / *Pick a seed and plant it in soil.* / *Water it, then end the day.* / *Harvest
ripe crops and reinvest in seeds.*), the mouse/touch + keyboard paragraph, and the
primary *Let's grow* button. Reset dialog: *Start a new farm?*, *This clears this
farm's crops, coins, and day count on this device.*, *Keep farming* (default focus)
and *Start over*. Toasts sit top-center in a persistent `role="status"
aria-live="polite"` region, never take focus, and dismiss after 2.5 s (3.2 s for the
day announcement). Resource deltas float under the coin pill (`-4 sun coins`,
`+9 sun coins`) and fade over 1.1 s; the bought crop's count pulses for 240 ms.

## Motion and accessibility

- Intro: header, board, toolbelt and rails fade/rise 8 px over 350 ms with 60 ms
  stagger, no pointer delay. Clouds drift, ready crops bob and sparkle, watered glints
  twinkle, hover/focus raises 3 px, tool underline slides, toast and dialogs animate.
- `prefers-reduced-motion: reduce` (CSS and a `matchMedia` hook): no intro, clouds,
  bobbing, sparkles, glints, nudges, particles, pulses, washes or sheet/dialog
  animations; `End day` resolves in one immediate action and keeps the color/state
  changes.
- Landmarks and one `h1`; every control is a real button with a visible `:focus-visible`
  outline (3 px pine, 2 px offset) except tiles, which use the SVG double ring; dialogs
  are `role="dialog" aria-modal="true"` with labelled titles; body scroll locks while
  a dialog is open; the mobile dock never covers dialog controls (z-index layering);
  the toast region announces refusals and day results; decorative SVG is
  `aria-hidden`/pointer-events none.

## Acceptance checklist

1. First paint at 1440 × 900 and 390 × 844 shows the complete field, tools, day card
   and shop entry with no horizontal overflow and no console errors or external
   requests; all page chrome fits 1440 × 900.
2. Initial inspector reads *Row 2, column 2 · Carrot · Ready to harvest* with hint
   *Harvest for 9 sun coins.*; tile labels match the initial state; pouch shows ×2/×1/×0.
3. Till, plant (seed consumed), water (3 droplets, darker soil), harvest (+9 coins,
   ghost + 6 particles, tile becomes empty tilled), buy (−4 coins, pulse, delta) all
   work by mouse, touch and keyboard (Tab, Enter/Space).
4. Every illegal combination shows its exact message for 2.5 s, nudges the tile, and
   changes no resources; unaffordable purchases are disabled with the poor note.
5. End day runs dusk → night → morning once, disables input only during the 1400 ms,
   grows only watered non-ready crops by one point, clears all watered flags, keeps
   ripe crops ripe, announces the real grown count, and survives double clicks.
6. Reload restores every persisted field; corrupt or invalid storage resets to the
   exact initial board with *A fresh farm is ready.*; reset clears only this game's
   key and shows *Welcome back to Day 1.*
7. Help/reset dialogs and the mobile shop sheet trap focus, close on Escape and their
   buttons, and return focus to their trigger; the mobile sheet respects 82 vh.
8. Reduced-motion mode removes decorative animation and finishes day-end immediately.
9. `npm run build` emits minified static files under 20 MB with relative paths and no
   source maps; the repo's screenshot check passes at 1440 / 768 / 390 px.
