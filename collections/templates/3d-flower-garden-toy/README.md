# Cog & Bloom — Clockwork Conservatory Toy

**Cog & Bloom** is a tabletop clockwork conservatory toy for **The Escapement Conservatory**, presented as an atelier instrument study by the fictional maker **Cog & Bloom Atelier**. On an engraved brass dial plinth set into a turned dark-walnut workbench case, visitors assemble miniature horological blooms, tune a shared workshop draft that sways them together, orbit and zoom around the instrument, and export a clean PNG specimen plate.

The experience is built with Vite (`~8.4.5`), TypeScript (`~7.1.2`), Three.js (`0.188.0`), and hand-written CSS. It runs entirely in the browser with no backend, analytics, or persistence.

## Run and build

Run these commands inside this item folder (`collections/templates/3d-flower-garden-toy`):

```sh
npm install
npm run dev
```

Production build and local preview:

```sh
npm run build
npm run preview
```

`npm run build` runs `tsc --noEmit && vite build` and writes static output to `dist/`. `vite.config.ts` sets `base: './'`, so scripts, styles, fonts, and favicon resolve through relative URLs and work from subpath hosting. There is no server-side component, API key, tracking script, or local storage.

## Controls

- **Choose a mechanism:** click a mechanism row in section `01 · MECHANISM` on desktop, a compact icon button in the bottom console on mobile, or press number keys `1`–`4`.
- **Assemble a cluster:** click or tap open space on the inner dark-bronze dial to place a cluster of six blooms of the selected species. Planting is rejected with a toast if the spot is outside the dial planting boundary, too close to an existing cluster (`1.25` world units minimum spacing), or the plinth is full.
- **Orbit and zoom:** drag to orbit the instrument; scroll or pinch to zoom. Drags and multi-touch gestures never trigger planting.
- **Workshop Draft:** move the Draft slider (`0`–`100`) from `Calm` (`0%`) through `Low draft` (`< 35%`) and `Cross-draft` (`< 70%`) to `High draft` (`70–100%`). Four tick labels (`Calm`, `Low`, `Cross`, `High`) highlight the active band alongside a mono percentage readout and full descriptive `aria-valuetext` (for example, `Low draft · 25%`).
- **Capture plate:** downloads `cog-and-bloom-conservatory.png` — a clean render of the 3D instrument alone at full CSS stage resolution (capped at 2048 px on the long edge), with all panels, reticle rings, and toasts excluded and the plinth centered in the frame.
- **Reset:** opens a native confirmation dialog; confirming restores the original 15-cluster exhibit study, 25% draft, first mechanism selection, and initial camera framing.
- **Guide:** opens the workshop guide in a native modal dialog.
- **Keyboard:** when the plinth canvas has focus, arrow keys move the glowing brass reticle ring in `0.32`-unit steps, and `Enter` or `Space` assembles a cluster at the reticle. `1`–`4` select mechanisms globally when focus is not inside a button, input, or dialog.

## Architecture and modules

| File | Responsibility |
| --- | --- |
| `index.html` | Entry HTML, `#171310` theme color, relative favicon and `./src/main.ts` script. |
| `vite.config.ts` | Relative base `./` and static build to `dist`. |
| `public/favicon.svg` | Original brass gear favicon with ruby hub on dark espresso. |
| `src/main.ts` | Bootstrap, shared `GardenState`, UI/Garden/Interactions wiring, PNG capture flow, non-rethrowing WebGL fallback card, HMR cleanup. |
| `src/content.ts` | Brand (`Cog & Bloom`), maker (`Cog & Bloom Atelier`), `FLOWER_SET` species specs, palette constants, English copy, Draft labels, and `snapshotFilename`. |
| `src/fonts.ts` | Local Fontsource imports for Space Grotesk Variable and JetBrains Mono Variable. |
| `src/ui.ts` | `GardenUI` — cabinet and mobile console DOM, mechanical inline SVG glyphs, counters and status readout, native `<dialog>` modals, focus management, and toasts. |
| `src/style.css` | CSS custom-property tokens, radial espresso vignette and hairline grid stage, walnut cabinet, bottom mobile dock, brass range slider, dialogs, and reduced-motion rules. |
| `src/garden/Garden.ts` | `Garden` class — renderer, procedural PMREM environment, lights, tabletop, camera framing and view offsets, curated initial study, planting rules, adaptive quality, lifecycle. |
| `src/garden/geometry.ts` | Plinth lathe/ring/screw/tick geometry, species stem/head/accent `BufferGeometry` builders, micro-cog and rivet geometry, seeded PRNG and `heightAt`. |
| `src/garden/instances.ts` | Instanced pools (`FlowerInstances`), draft vertex shader, two-stage staggered growth, deterministic micro-cog and rivet scatter (`ScatterInstances`), `createClump`. |
| `src/garden/interactions.ts` | `GardenInteractions` — pointer raycasting, click/drag/pinch rejection, brass reticle ring, keyboard planting and selection, snapshot cursor hiding. |
| `src/garden/snapshot.ts` | Clean PNG download via offscreen-sized render and `canvas.toBlob`, restoring live render state afterward. |
| `meta.json` | Item manifest (`source.type: "original"`, style `tactile`, localized Chinese card copy). |
| `ASSETS.md` | Provenance and licenses for fonts, icons, library, and procedural assets. |

### Instancing, growth, and shared draft

- Capacity is **120 clusters × 6 blooms = 720 blooms** (`MAX_CLUMPS = 120`, `FLOWERS_PER_CLUMP = 6`).
- Each of the four species owns three `THREE.InstancedMesh` pools — `stem`, `head`, and `accent` — giving 12 instanced draw pools total. Multi-part heads (12 gear teeth, 12 dome flutes, 5 fan paddles, 3 armillary rings) are merged into a single geometry per pool with `mergeGeometries` so parts cannot separate.
- Pools allocate contiguous slots per species and set `InstancedMesh.count` to the active slot count, so empty capacity is never drawn.
- Growth runs on CPU instance matrices in two staggered stages: stem/coil extension with `easeOutCubic` over ~520 ms and head/cap expansion with capped `easeOutBackCapped` over ~420 ms after a 420 ms delay. Cluster members receive staggered `birth` timestamps.
- Shared draft sway runs in a vertex shader (`onBeforeCompile` injecting `uTime`, `uWind`, `uReducedMotion`) after `instanceMatrix` is applied. Displacement depends only on world height above the dial (`smoothstep(0.02, 1.45, y)`), so every vertex of stem, head, and jewel at the same height shifts identically and nothing detaches during sway.

### Curated initial study

First paint is pre-populated with **15 deterministic clusters (90 blooms)** arranged in three concentric rings at radii `2.35`, `4.65`, and `6.9` around a central brass medallion inlay, mixing all four species (`[3, 1, 0, 2]`, `[0, 2, 1, 3, 0]`, `[1, 3, 2, 0, 1, 3]`). Cluster geometry uses `mulberry32` seed `41226`; the 102 micro-cogs and 72 rivets use seed `88421` with golden-angle distribution.

## Palette and material system

CSS variables in `src/style.css` mirror `palette` in `src/content.ts`:

- **Surfaces:** `espresso #171310`, `panel #211A15`, `panelRaised #2B221B`, `hairline #473929`, `muted #A8967F`, `ink #F1E7D6`, `porcelain #F3ECE0`.
- **Metals and signals:** `brass #C89B54`, `brassBright #E3BE78`, `copper #C46F45`, `bluedSteel #4E6E8C`, `signal #D96B43` (warnings, full-status dot, invalid reticle), `okLamp #C89B54` (ready lamp).
- **Mechanical species:**
  1. **Escapement Wheel** (`gear`) — 12-tooth brass wheel (`#C89B54`) with five lightening holes and hub bezel, tilted face-up on a blued-steel stem (`#4E6E8C`) with a ruby-copper jewel (`#C84B31`).
  2. **Porcelain Regulator** (`dome`) — taller fluted bell with a 12-lobed scalloped lip in glazed porcelain (`#F3ECE0`, `MeshPhysicalMaterial` clearcoat) topped by a brass hex finial (`#C89B54`) on a copper stem with two wire-loop leaves (`#C46F45`).
  3. **Mainspring Coil** (`helix`) — a 7-turn copper helical coil stem (`#C46F45`) crowned by a merged horizontal 5-paddle copper fan rosette and bright brass hex cap (`#E3BE78`).
  4. **Orrery Armillary** (`armillary`) — three mutually tilted thin brass rings (`#D8AE64`) and a tilted polar axis pin on a dark-brass stalk (`#8C6A34`), encircling an emissive amber cabochon core (`#E0913A`).

Metallic parts use `metalness` between `0.85` and `0.94` and `roughness` between `0.22` and `0.34`; porcelain uses `metalness: 0.05` and `roughness: 0.18` with clearcoat. Reflections come from a runtime PMREM map baked from six warm tungsten and cool steel area-light panels inside a dark room. Direct lighting combines a warm tungsten `SpotLight` (`#FFD8A0`, 2048 px desktop / 1024 px compact soft shadows), a cool rim `DirectionalLight` (`#9CC0E8`), a warm fill `DirectionalLight`, and a soft hemisphere fill under ACES Filmic tone mapping.

## Typography and icons

- **Space Grotesk Variable** (`'Space Grotesk Variable'`, package `@fontsource-variable/space-grotesk`) for brand display, exhibit title, mechanism names, and buttons.
- **JetBrains Mono Variable** (`'JetBrains Mono Variable'`, package `@fontsource-variable/jetbrains-mono`) for section kickers, counters, sub-labels, percentage output, slider ticks, and status strip.
- **Lucide** icons (`lucide` `1.94.0`, ISC) are used only for utility buttons and toast hints. Mechanism icons and brand emblems are original inline SVG line art.

## Accessibility, reduced motion, and WebGL fallback

- **Native dialogs:** `Guide` and `Reset` use `<dialog>.showModal()`. Escape and backdrop clicks close them, a keydown handler wraps `Tab` / `Shift+Tab` within the open dialog, `helpOpen` / `resetOpen` flags suppress canvas keyboard shortcuts, and closing restores focus to the exact opener button. Dialogs never contain external links.
- **Reduced motion:** `prefers-reduced-motion: reduce` is read at startup and listened to live for runtime changes. Under reduced motion, growth completes immediately, vertex-shader sway is zero (`uReducedMotion` zeroes lean and freezes `uTime`), orbit damping is off, and CSS animations/transitions are disabled. Consecutive idle frames are pixel-identical.
- **Lifecycle and adaptive quality:** rendering pauses via `requestAnimationFrame` cancellation when `document.hidden` becomes true and resumes when visible again. Frame rate is sampled every ~1.6 s; below 45 fps, pixel ratio steps down toward `0.65` and decorative micro-cog/rivet counts are reduced.
- **WebGL fallback:** before constructing `THREE.WebGLRenderer`, a probe checks for a WebGL 2 context. If unavailable (or construction throws), `main.ts` catches the failure without rethrowing, removes the canvas, and shows a styled walnut-and-brass fallback card (`Inspection lamp unlit`) while keeping the interface usable without uncaught or console errors.

## Known limitations

- **Capacity cap:** at most 120 clusters / 720 blooms can exist at once; reaching capacity switches the readout to `Plinth at capacity` and further planting shows a reset toast.
- **No persistence:** arrangements, draft setting, and camera angle reset to the initial study on page reload or `Reset`. Only downloaded PNGs persist on your device.
- **WebGL 2 required:** hardware acceleration is required; without it the static fallback card is shown instead of the 3D plinth.
- **No backend or sharing:** PNG capture downloads locally through a temporary object URL; there is no cloud upload or gallery sync.

## Asset and font credits

Full provenance and license details are in [ASSETS.md](./ASSETS.md). Space Grotesk Variable and JetBrains Mono Variable are self-hosted via Fontsource under SIL OFL 1.1; Lucide icons are ISC; Three.js is MIT. All plinth, bloom, scatter, emblem, and favicon geometry is original procedural or hand-authored code. Repository licensing guidance is also available in [docs/licensing.md](../../../docs/licensing.md).

## Build history

- **2026-12-22 — initial first draft:** the first draft of this item was generated from a third-party VibeFather CC BY-NC template prompt (reference URL: `https://vibefather.ai/t/3d-flower-garden-toy`). That prompt text was never committed, and the item was initially declared with `source.type: "inspired-by"`. A botanical garden study was built and accepted that day.
- **2026-12-22 — prompt acceptance revision:** after initial acceptance, `prompt.md` was revised to document the reviewed mobile framing, clean snapshot cursor handling, reduced-motion behavior, capacity indicator, and compact narrow-screen header for that first draft.
- **2026-12-26 — pure-original rebuild:** rebuilt from a self-written original brief (`source.type: "original"`, no source URL) with an entirely new brand and narrative (`Cog & Bloom`, `Cog & Bloom Atelier`, `The Escapement Conservatory`), dark espresso/brass/copper/porcelain palette, metallic and glazed porcelain materials, tungsten/cool-rim studio lighting and PMREM environment, new font families (Space Grotesk Variable and JetBrains Mono Variable), a left instrument cabinet layout skeleton that collapses into a bottom console dock, four mechanical bloom geometry families (`gear`, `dome`, `helix`, `armillary`), and a brass-and-walnut engraved dial plinth replacing the botanical meadow. Removed the third-party attribution link and all derived expressions. `prompt.md` was rewritten from scratch for the final original work, and `preview.webp` regenerated from the rebuilt implementation.
