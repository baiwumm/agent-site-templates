# Build prompt: Cog & Bloom — Clockwork Conservatory Toy

## 1. Goal and audience

Build a single-page interactive 3D toy in Vite + TypeScript + Three.js with plain CSS: a tabletop brass-and-walnut clockwork conservatory named **The Escapement Conservatory**. It is aimed at visitors who enjoy horology, kinetic desk sculptures, and hands-on procedural miniatures. Within a few seconds of first paint they should see a richly populated brass dial plinth carrying miniature mechanical blooms, assemble more clusters of four mechanism species, adjust workshop draft, orbit the instrument, and download a clean PNG specimen plate.

## 2. Brand and fictional maker voice

- Brand: `Cog & Bloom`. Fictional maker / atelier: `Cog & Bloom Atelier`.
- Exhibit name: `The Escapement Conservatory`.
- Page `<title>` set from content module to `Cog & Bloom — The Escapement Conservatory` (static HTML `<title>` can be `Cog & Bloom — The Escapement Conservatory` escaped as needed).
- Voice: precise, warm, workshop-technical. Short labels in tracked uppercase mono (`COG & BLOOM`, `01 · MECHANISM`, `02 · WORKSHOP DRAFT`), instrument-like counters (`90 / 720`), and concise instructions (`Select a mechanism below, then click open dial space to mount a six-bloom cluster on the brass plinth.`).
- Cabinet footer carries plain muted provenance text `Cog & Bloom Atelier · Procedural study` and a small mono key legend (`KEYS 1–4 · ARROWS · ENTER`). There are no external attribution links or credit links anywhere in the UI or dialogs.

## 3. Palette, materials, and lighting

Define palette constants in a content module and mirror them as CSS custom properties in `:root`:

| Token | Hex | Usage |
| --- | --- | --- |
| `espresso` | `#171310` | Page/stage base, dialog backdrop tint, fog, theme-color meta |
| `panel` | `#211A15` | Cabinet, mobile console, status strip, dialog surfaces |
| `panelRaised` | `#2B221B` | Selected mechanism row, secondary buttons, hint chip |
| `brass` | `#C89B54` | Primary brass accent, active borders, slider fill, glyph tint, ready lamp |
| `brassBright` | `#E3BE78` | Highlights, output text, reticle ring, focus outline, cap nuts |
| `copper` | `#C46F45` | Copper stems, coils, fan paddles, inner reticle ring |
| `porcelain` | `#F3ECE0` | Glazed porcelain bell domes |
| `bluedSteel` | `#4E6E8C` | Blued-steel gear stems and dark ticks (ticks may use deeper `#33506E`) |
| `ink` | `#F1E7D6` | Primary light text on dark panels |
| `muted` | `#A8967F` | Secondary copy, sub-labels, provenance |
| `hairline` | `#473929` | 1 px borders and dividers |
| `signal` | `#D96B43` | Full-capacity lamp, invalid reticle tint, warning toasts |
| `okLamp` | `#C89B54` | Ready status dot |
| Accent extras | `#C84B31` (ruby), `#E0913A` (amber) | Gear jewel and armillary core |

CSS stage background (visible behind the alpha-cleared WebGL canvas): deep espresso walnut with a subtle radial workshop vignette from `#2A2018` in the upper-center/right work area to `#171310` and `#110D0B` at the edges, layered with a very understated brass hairline grid (`1px` lines at ~4–4.5% alpha on a `48px` grid).

### Materials

- Use `MeshStandardMaterial` and `MeshPhysicalMaterial` with real metalness values: brass/copper/dark-brass `metalness` `0.85–0.94`, `roughness` `0.22–0.34`; blued steel `metalness: 0.85`, `roughness: 0.3`; porcelain enamel `metalness: 0.05`, `roughness: 0.18` with `clearcoat` (`0.65–0.85`, clearcoat roughness `0.14–0.16`) and `DoubleSide`; ruby jewel with small warm emissive (`~0.45` intensity); amber cabochon with warm emissive (`#E0913A`, intensity `~0.75`) so it glows inside the rings.
- Environment reflections: generate a procedural `THREE.PMREMGenerator` environment map at runtime from a small custom studio scene (a dark room box plus warm tungsten and cool blue area-light panels at varied angles) — no external HDRI or texture files. Use `scene.environmentIntensity` around `1.0–1.1`.
- Lighting rig: warm tungsten key `SpotLight` (`#FFD8A0`, casting soft `PCFSoftShadowMap` shadows, 2048 px map desktop / 1024 px compact) from above-left, cool rim `DirectionalLight` (`#9CC0E8`, intensity ~2.2) from back-right for metallic edge highlights, a gentle warm fill `DirectionalLight` (`#F0C78E`, ~0.7), and a soft `HemisphereLight` (`#F5E6CF` sky / `#261B12` ground, ~0.65). ACES Filmic tone mapping, exposure ~1.05, sRGB output. Subtle espresso fog scaled relative to fit distance so distant tabletop edges melt into the background without hazing the instrument.

## 4. Typography and icons

- Install `@fontsource-variable/space-grotesk` and `@fontsource-variable/jetbrains-mono` locally and import both in `src/fonts.ts`. Do not use any other font packages or remote font URLs.
- Exact CSS font-family strings:
  - Sans / display: `'Space Grotesk Variable', 'Space Grotesk', system-ui, -apple-system, 'Segoe UI', sans-serif` — for exhibit title, mechanism names, button labels, dialog headings.
  - Mono / instrument readouts: `'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` — for kickers, counters, sub-labels, percentage output, tick labels, status strip, key legends.
- Use `lucide` (ISC) bundled locally for utility icons only (`Camera`, `HelpCircle`, `RotateCcw`, `Wind`, `X`, `Check`, `MousePointer2`). Draw all mechanism glyphs and the brand escapement emblem as original inline SVG line art in brass tints.

## 5. Layout skeleton and proportions

Full-viewport fixed layout (`html, body, #app` height 100%, overflow hidden, `body` min-width 320px). Keep `document.documentElement.scrollWidth <= window.innerWidth + 1` at every width down to 320 px. Put `pointer-events: none` on the overlay root (`overflow: hidden`) and restore `pointer-events: auto` on the cabinet, interactive bars, and open dialogs so the canvas receives orbit and planting gestures everywhere else.

### Desktop (`> 900px`)

- **Left fixed instrument cabinet:** `left: 24px; top: 24px; bottom: 24px; width: 310px`, dark walnut `#211A15`, `1px solid #473929` border, subtle 2px brass corner brackets, dark drop shadow, internal vertical scroll only if height is very small (`min-height: 0` flex child). Contents top to bottom:
  1. **Masthead:** brass escapement gear emblem SVG + tracked mono `COG & BLOOM` label + small `NO. 04` plate tag; exhibit title `The Escapement Conservatory` in Space Grotesk (~25px); one-sentence workshop instruction in muted text.
  2. **`01 · MECHANISM` section:** mono kicker left, mono counter `XX / 720` right (zero-padded below 100, e.g. `90 / 720`), and four full-width horizontal mechanism rows, each `min-height: 56px` (>= 44px), `aria-pressed` toggling: left brass-tinted mechanical SVG glyph (34px), mechanism name + tiny mono sub-label, right number `kbd` and selection dot. Selected row shows a 3px brass left accent bar and warm `#2B221B` background.
  3. **`02 · WORKSHOP DRAFT` section:** label kicker left, mono `<output>` showing percentage (e.g. `25%`) and draft word (`Low draft`) right; custom brass range slider (`0`–`100`, 4px brass track with progress fill and square brass-rimmed thumb, focus-visible ring, 44px input hit height); four small mono tick labels `Calm`, `Low`, `Cross`, `High` below with active tick highlighted in bright brass.
  4. **Actions stack (pinned near bottom via `margin-top: auto`):** full-width brass primary button `Capture plate` (camera icon, `min-height: 48px`); secondary row with `Reset` and `Guide` buttons side by side (`min-height: 44px`).
  5. **Footer:** muted provenance `Cog & Bloom Atelier · Procedural study` and mono key legend.
- **Right stage:** occupies `calc(100% - 334px)` to the right of the cabinet. Keep the WebGL canvas full-viewport and shift optical centering with `camera.setViewOffset(width, height, -155, 0, width, height)` so the plinth orbits and renders centered in the right stage (`x = width/2 + 155`) without hiding under the cabinet.
- **Top-right slim floating status strip:** brass-hairline pill at `top: 24px; right: 24px` (`pointer-events: none`, dark walnut translucent background) with a glowing status dot (brass `okLamp` when open, `signal` orange when full), status text (`Ready to assemble` / `Plinth at capacity`), divider, mono counter `XX / 720 mechanisms` (e.g. `90 / 720 mechanisms`), and a hint chip `Drag to orbit · Scroll to zoom`. Ensure it never overlaps the cabinet at 901 px width.

### Mobile and small phones (`<= 900px`, down to 320px)

- Cabinet collapses into a **bottom control console dock**: `left: 12px; right: 12px; bottom: max(10px, env(safe-area-inset-bottom)); max-height: calc(230px + env(safe-area-inset-bottom))` (compact ~184–210 px actual height), walnut surface with brass hairline border, rounded corners, 10–12px padding.
  - Top row: 4-column grid (`repeat(4, minmax(0, 1fr))`) of compact mechanism buttons (`min-height: 58px`) showing glyph + short label (`Gear`, `Bell`, `Coil`, `Orrery`), selected button with brass top accent bar and `#2B221B` fill.
  - Middle row: compact Draft slider line (`Draft` mono label left, flexible range input middle with 44px height, mono `XX%` output right).
  - Bottom row: primary `Capture plate` button (`flex: 1`, `min-height: 44px`) plus compact `Reset` and `Guide` buttons (`min-height: 44px`) — all text labels legible at 320 px (drop inner button icons below 350 px if needed).
  - Reuse the same DOM buttons for desktop and mobile (restyle with CSS and toggle `.mechanism-copy` vs `.mechanism-short`); do not leave unbound duplicate controls. Hide masthead, section headings except compact `Draft` label, ticks, sub-labels, and footer on mobile.
- **Slim top overlay bar on mobile:** fixed `top: max(12px, env(safe-area-inset-top)); left: 12px; right: 12px` flex row: left dark walnut chip with mini emblem + `COG & BLOOM` + counter `XX / 720`; right `Guide` button (44px min height/width, icon + `Guide` label, icon-only below 350px). Hide the desktop right status strip.
- **Camera framing on narrow viewports:** widen vertical FOV to ~50° (desktop 38°), elevate camera slightly more (~41° above dial plane vs ~35.5° desktop), compute fit distance from available stage width/height so the whole circular plinth fits between top bar and bottom console without edge clipping, and use `setViewOffset` `offsetY = +78` (positive Y shifts scene up on screen) so target projects around `height/2 - 78`.

## 6. Dial plinth, micro-scatter, and four mechanical bloom species

Build everything procedurally in Three.js with `mergeGeometries` helpers that normalize to non-indexed geometries with matching `position`/`normal`/`uv` attributes before merging. Use a seeded PRNG (`mulberry32`).

### Brass-and-walnut circular dial plinth

- Turned dark-walnut drum (`LatheGeometry` profile with chamfered bottom/top edges, satin clearcoat walnut material around `#3B2A1C`), sitting on a dark espresso tabletop plane (`y = -0.95`) with two faint brass workbench inlay rings on the tabletop outside the plinth.
- Bright brass waist band and upper trim bead around the drum, brass foot bead near the base.
- **Inner dark-bronze dial disc** (`#503B23`, metalness ~0.78, roughness ~0.36) slightly raised at `y = 0` (world radius ~`8.4`), with a dedicated flat `CircleGeometry` top mesh used as the raycast target (`plinth.top`), a bevelled brass step ring around it down to the tick annulus (`y = -0.06`), and a satin/golden brass tick annulus plate out to the outer rim.
- On the dial disc: concentric engraved dark groove rings paired with thin brass inlay hairlines, central double brass medallion rings, and 12 subtle radial guilloché gilt hairlines.
- **72 instanced thin radial tick marks** in dark blued steel on the golden brass annulus, longer every fifth tick (`index % 5 === 0`, roughly double length). Instanced 6-tooth micro-cogs along the dial's outer border lane (outside planting bounds) plus a few larger loose micro-cogs scattered on the tabletop around the plinth, and 72 tiny domed brass rivets in a clean inner annulus lane — all deterministically seeded, static (no sway on plinth metalwork), flush with their surface heights.
- **12 small slotted brass screw heads** (instanced lathe heads + instanced dark slot strips at varied rotation angles) evenly spaced around the outer brass rim, which itself is a bright bevelled brass bezel ring.
- `heightAt(x, z)` returns `0` across the flat inner dial and a tiny linear bevel (`0` to `-0.06`) over the outer step — deterministic, flat, clean.

### Four species (`FLOWER_SET` with `family` `'gear' | 'dome' | 'helix' | 'armillary'`)

1. **Type 0 — Escapement Wheel** (`name: 'Escapement Wheel'`, `shortName: 'Gear'`, `subLabel: '12-tooth brass · ruby pivot'`, `family: 'gear'`, `petal: '#C89B54'`, `accent: '#C84B31'`):
   - One merged `head` geometry: extruded 12-tooth brass gear wheel with 5 circular lightening holes and center bore, bevelled, hub boss and brass bezel setting.
   - Stem pool: blued-steel tapered stem with base socket, top collar, and small bridge bar. Tilt gear head slightly face-up (resting tilt ~0.68 rad around X with varied yaw) so its face reads clearly.
   - Accent pool: ruby cabochon sphere sitting flush in the brass bezel setting on the gear face, oriented with the gear's quaternion.
2. **Type 1 — Porcelain Regulator** (`name: 'Porcelain Regulator'`, `shortName: 'Bell'`, `subLabel: 'Fluted glaze · wire stem'`, `family: 'dome'`, `petal: '#F3ECE0'`, `accent: '#C89B54'`):
   - One `head` geometry: tall bell dome `LatheGeometry` (flared scalloped skirt lip at bottom, narrow neck at top) modulated per vertex with 12 flutes (`cos(12 * angle)` radius modulation) and lip scallops, welded with `mergeVertices` and smooth recomputed normals for glazed porcelain.
   - Stem pool: copper stem with base socket and two curved copper wire branches ending in tiny wire loop leaves (merged into the copper stem geometry).
   - Accent pool: small brass hex finial nut with button knob seated at the dome neck top.
3. **Type 2 — Mainspring Coil** (`name: 'Mainspring Coil'`, `shortName: 'Coil'`, `subLabel: '7-turn helix · 5-paddle fan'`, `family: 'helix'`, `petal: '#C46F45'`, `accent: '#E3BE78'`):
   - Stem pool itself is a **7-turn copper helical coil** (`TubeGeometry` along a smooth helix curve over unit height, tube radius ~0.0175) with copper top and bottom collars — scales cleanly in Y during stem growth.
   - Head pool: horizontal **5-paddle copper fan rosette** — five rounded flattened paddle blades pitched around X (~0.46 rad), spaced at 72° intervals, merged with a copper hub into one head `BufferGeometry`.
   - Accent pool: bright brass hex cap nut and button seated on the fan hub top.
4. **Type 3 — Orrery Armillary** (`name: 'Orrery Armillary'`, `shortName: 'Orrery'`, `subLabel: 'Triple rings · amber core'`, `family: 'armillary'`, `petal: '#D8AE64'`, `accent: '#E0913A'`):
   - Head pool: **3 mutually tilted concentric thin brass rings** (`TorusGeometry` clones with distinct `.rotateX()` / `.rotateY()` angles and radii ~0.30, 0.25, 0.21) plus a tilted polar axis pin and tiny end finials, merged into one head `BufferGeometry`.
   - Stem pool: slender dark-brass stalk (`#8C6A34`) with base socket and small cradle cup at top.
   - Accent pool: warm glowing amber cabochon sphere positioned at the exact geometric center of the tilted rings, with ring center height above stalk tip computed so the bottom pin/finial rests on the stalk cradle throughout growth.

### Instanced pooling, growth, draft sway, and initial study

- Keep `MAX_CLUMPS = 120`, `FLOWERS_PER_CLUMP = 6` (720 blooms max). Maintain 3 `InstancedMesh` pools per species (`stem`, `head`, `accent` — 12 pools total), each with capacity `720` and dense per-species slot indices with `mesh.count` set to active slot count. Unused slots are never drawn.
- Two-stage staggered growth from a `birth` timestamp attribute on `InstancedBufferAttribute` sets (`aBirth`, `aPhase`, `aHeight`, `aGrowth`): stem/coil growth via `easeOutCubic` (~520 ms), head/cap growth via capped `easeOutBackCapped` (~420 ms starting at ~420 ms), with per-flower `birth` offsets (~55 ms step per member of a cluster). Cluster placement puts one taller center bloom and five ring blooms at radius ~0.48–0.60 with per-bloom height variation.
- Shared vertex-shader draft sway injected via `onBeforeCompile` using uniforms `uTime`, `uWind`, `uReducedMotion`: compute `windWeight = smoothstep(0.02, 1.45, max(worldY, 0.0))` after applying `instanceMatrix` and displace `(x, z)` by a shared wave/lean formula scaled by `windWeight` and `uWind`. Because displacement depends only on final world `y`, all parts of a bloom at the same height receive identical offsets and never detach. Keep `uTime` frozen and lean zeroed when `uReducedMotion` is 1.
- Initial state pre-populates a curated deterministic composition of **15 clusters (90 blooms)** at three concentric radii (~2.35, ~4.65, ~6.9) with mixed species so the first frame already looks like a rich horological sculpture. Minimum center-to-center planting spacing `1.25` keeps user clusters distinct while still allowing all 120 clusters to fit on the `PLANTING_RADIUS ~7.9` dial.

## 7. Interactions, state, keyboard, dialogs, PNG export, lifecycle

- **Planting pointer flow:** raycast pointer coordinates against `plinth.top` (or dial surface). Click/tap plants the selected species only for a single primary pointer with non-pinch gesture and total movement `< 6px` between down and up. Drag-to-orbit (>6px) and two-finger pinch/orbit never plant. Reject out-of-bounds (`r > PLANTING_RADIUS`) or too-close spots (`< 1.25` units from an existing cluster center) with a warning toast, and show a capacity toast at `MAX_CLUMPS`. Do not impose a tight sub-350 ms duration cutoff that rejects clicks when frames are slow.
- **Brass reticle ring:** on hover/focus show a glowing brass dial ring (outer bright-brass ring, soft glow ring, inner copper ring, and 6 small copper preview dots matching cluster layout) sitting ~0.014 units above the dial surface. When position is invalid, tint rings signal orange, lower opacity, and hide preview dots. Hide reticle during PNG capture and restore previous visibility afterward.
- **Orbit / zoom:** `OrbitControls` with damping (off under reduced motion), `enablePan = false`, polar angle clamp (~0.26 to ~1.32 rad so camera never dips under tabletop), distance limits scaled to fit distance.
- **Keyboard:**
  - `1`–`4` select species globally when no dialog is open and event target is not an interactive form/button element.
  - When canvas has focus (`tabindex="0"` with descriptive `aria-label`), arrow keys move the reticle by `0.32` units inside planting boundary and show it; `Enter` or `Space` plants at the reticle (ignoring auto-repeat). On canvas focus, if current reticle position is invalid, search concentric rings near center for a valid open point.
- **Native dialogs (`Guide` and `Reset`):**
  - Open via `<dialog>.showModal()`, track `helpOpen` / `resetOpen` in state so canvas keyboard input is suppressed while open.
  - `cancel` event (Escape) prevented and routed through animated close; backdrop click (click target is dialog and coordinates outside its bounding rect) also closes.
  - Explicit `keydown` Tab handler wraps focus between first and last focusable control inside the open dialog so focus never escapes.
  - On `close` event, clear open flag and restore focus (`focus({ preventScroll: true })`) to the exact opener element stored from `event.currentTarget`. Bind open triggers via `querySelectorAll` so multiple visible triggers (cabinet and mobile top bar) all work.
  - Reset confirmation restores the original 15-cluster study, draft `25`, species `0`, and resets camera framing, then shows a toast.
- **Draft slider and status:**
  - Slider `0`–`100` updates `uWind` (`wind / 100`), mono percentage output, active tick (`Calm` index 0, `Low` index 1, `Cross` index 2, `High` index 3), and `aria-valuetext` exactly in the forms `Calm · 0%` (0), `Low draft · 25%` (1–34), `Cross-draft · 55%` (35–69), `High draft · 90%` (70–100).
  - Counters and status strip update on every plant/reset: `XX / 720` pair format, `XX / 720 mechanisms` in strip, status text `Ready to assemble` or `Plinth at capacity`.
  - Toasts use `aria-live="polite"` in a pointer-events-none region and auto-hide after ~2.5 s.
- **PNG snapshot export:**
  - `Capture plate` downloads `cog-and-bloom-conservatory.png` using a `snapshot.ts` helper that saves current renderer size/pixel ratio, renders synchronously, captures `canvas.toBlob(..., 'image/png')`, and always restores live size, pixel ratio, and live view in `finally`, then triggers an `<a download>` with a temporary object URL revoked after a delay.
  - During capture render only: temporarily clear `camera` view offset (so plinth is centered in export), set an opaque espresso scene background (`#171310`), render at full CSS stage pixel resolution (`pixelRatio = 1`, capped at 2048 px max edge), and exclude UI (HTML overlay is naturally excluded; also hide the 3D reticle). Restore live view offset and transparent clear afterward so live canvas continues showing the CSS vignette stage.
- **WebGL fallback:**
  - Probe for a WebGL 2 context before instantiating `THREE.WebGLRenderer` (releasing probe context via `WEBGL_lose_context` extension when available) so Three never logs a console error on unsupported browsers.
  - Wrap `new Garden(canvas, state)` in `try/catch`. On failure, remove canvas, prepend a styled dark walnut / brass-bordered fallback card (`role="status"`, brass emblem, title `Inspection lamp unlit`, concise WebGL requirement message) into the right stage area, keep the cabinet usable with null-safe callbacks, and never rethrow. Must produce zero uncaught exceptions and zero console errors.

## 8. Accessibility, reduced motion, and performance lifecycle

- All interactive buttons have accessible names and `aria-pressed` on mechanism selectors; minimum button and slider hit height `44px` (mechanism rows `56px+` desktop, `58px` compact); visible brass `:focus-visible` outlines with dark halo; counters use `font-variant-numeric: tabular-nums`; status strip uses `role="status"` / polite announcements without spamming focus.
- `prefers-reduced-motion: reduce` respected live via `matchMedia` change listener: switch damping off, zero draft lean and freeze `uTime`, complete all in-progress growth instantly, and render immediately. In CSS `@media (prefers-reduced-motion: reduce)` disable all animations and transitions (`animation: none !important; transition: none !important`); use a minimal (~20 ms) dialog close timeout. Consecutive idle frames under reduced motion are pixel-identical.
- Pause `requestAnimationFrame` loop when `document.hidden` is true (on `visibilitychange`) and restart cleanly when visible. Cap initial pixel ratio (`min(devicePixelRatio, 1.75)` desktop, `1.35` compact) and adapt downward toward `0.65` with reduced scatter count when measured frame rate stays below ~45 fps. Dispose geometries, materials, environment render target, controls, observers, and media/visibility listeners on teardown (including Vite HMR `import.meta.hot.dispose`).

## 9. Constraints

- Use Vite + vanilla TypeScript (strict mode, `noUnusedLocals` and `noUnusedParameters` clean) + Three.js (`0.188.x`) + plain CSS. Do not use Tailwind or add CSS frameworks; express design tokens as plain CSS custom properties in `:root` and constants in `src/content.ts`.
- Keep `vite.config.ts` with `base: './'` unchanged in spirit and build with `tsc --noEmit && vite build` to `dist/`. Reference favicon as `./favicon.svg` and entry script as `./src/main.ts`.
- Self-host fonts only through `@fontsource-variable/space-grotesk` and `@fontsource-variable/jetbrains-mono` (SIL OFL 1.1). Keep Lucide (`lucide`) bundled locally. Use no external images, textures, HDRIs, models, or web fonts.
- Zero external network requests at runtime (no font CDNs, analytics, tracking, telemetry, or API calls). No cookies, localStorage/sessionStorage persistence, accounts, or backend.
- All links/hrefs in source must be local relative, `mailto:`, or IANA reserved root domains (`https://example.com`, `https://example.org`, `https://example.net`) — in practice use plain text provenance with no external `<a>` elements. SVG `xmlns` namespace is fine.
- `meta.json` uses `source: { "type": "original" }` (no `url`), `style: "tactile"`, tags `["three-js", "interactive", "procedural", "clockwork", "webgl"]`, stack `["vite", "typescript", "three.js", "css"]`, Chinese card copy in `i18n.zh` only, and `theme-color` `#171310`.

## 10. Acceptance criteria

1. `npm install` succeeds with lockfile in sync, and `npm run build` (`tsc --noEmit && vite build`) passes with zero TypeScript errors. Built `dist/index.html` references `./assets/...` relative paths.
2. At `1440×900`, `768×900`, and `390×900` (and down to `320px` width), the page renders the 3D plinth and interface with zero uncaught exceptions, zero console errors, and zero external network requests. `document.documentElement.scrollWidth` is `<= window.innerWidth + 1` at each size.
3. First paint under `prefers-reduced-motion: reduce` already shows a rich, populated plinth (15 clusters / 90 blooms of mixed mechanical species) with visible golden brass tick annulus, 72 radial ticks, concentric engraving, micro-cogs, and walnut case — and remains completely motionless across consecutive frames.
4. Pointer click plants 6 blooms on open dial space; repeated click at the same point is rejected with an informative toast and does not increase count; orbit drag >6px never plants; scroll/pinch zoom and orbit rotation work.
5. Keyboard `1`–`4` selects species, canvas focus + arrow keys moves the brass reticle, and `Enter` / `Space` plants. Mechanism rows reflect `aria-pressed` accurately.
6. Draft slider updates percentage output, active tick highlight, and exact `aria-valuetext` strings (`Calm · 0%`, `Low draft · 25%`, `Cross-draft · 55%`, `High draft · 90%`), and draft visibly sways stems/coils/rings together in non-reduced-motion mode.
7. `Guide` and `Reset` open as native modal dialogs with working Tab focus containment, Escape and backdrop close, and focus restored to the opener button on close. Reset restores the initial 15-cluster study and 25% draft.
8. `Capture plate` downloads `cog-and-bloom-conservatory.png` — a valid PNG at full stage resolution with only the 3D instrument on an espresso background, no UI, no reticle, centered plinth — and live rendering framing remains intact afterward.
9. Toggling `prefers-reduced-motion` at runtime updates sway/growth/damping behavior live without errors. Hiding the document pauses rendering and becoming visible resumes it. When WebGL is unavailable, the styled fallback card renders with zero uncaught exceptions and zero console errors.
10. All links in source (if any beyond relative or `mailto:`) are restricted to exact IANA root domains `https://example.com`, `https://example.org`, `https://example.net` with no subpaths. Any external link in the page DOM is likewise limited to those roots or `mailto:`.
