# Build brief — 3D Flower Garden Toy

## Product outcome

Build a quiet, full-window botanical playground for designers, educators, and creative developers. The page should feel like a small living diorama rather than a product site. A new visitor must immediately see an established meadow, choose a flower, and create a visible six-bloom group without reading a tutorial.

Use the default identity **Meadowmint**, set in **Wanderlight Meadow**, with the welcome line **Plant a little joy.** Keep identity, flower names, botanical colors, instructions, dialog copy, feedback messages, and the export filename together in `src/content.ts`. The default flower order is Daisy, Tulip, Bluebell, and Cosmos; their geometry families are respectively radial, cup, bell, and star. Changing that ordered configuration must update the interface and accessible names without requiring component edits.

The accepted implementation is a single-page Vite 5 and TypeScript 5.6 application using vanilla CSS and Three.js 0.170.0. It has no backend, persistence, analytics, runtime network API, router, or marketing sections.

## Experience and composition

The WebGL scene occupies the whole viewport from the first frame. Place a wordmark and compact utility controls across the top, a short text introduction at the upper left, and the main controls in a floating dock near the bottom. The island is the dominant artwork, with its desktop visual weight shifted toward the center-right so it does not compete with the introduction.

The top utility group contains a bloom counter, help, and reset. Put a small circular status indicator immediately before the bloom total. It is green while another clump can be planted and coral at capacity; expose the equivalent `Open for planting` or `Meadow full` text through its accessible name and hover title. Do not add a second visible status label.

The dock has four flower choices with original botanical glyphs, a shared wind slider, and a snapshot action. The active flower uses a warm yellow fill, dark outline, icon rotation, and `aria-pressed`, so selection is not communicated by color alone. Desktop presents these controls in one row. Narrow screens use two rows, hide number-key hints, retain a labeled icon-only snapshot button, and respect safe-area spacing.

Use native dialogs for the field guide and reset confirmation. Both must contain focus and return it to the opening control. Help may dismiss through its close action, Escape, or an outside click. Reset must not dismiss from an outside click. Feedback appears in a polite live region above the dock and never reports continuous wind or animation updates.

## Visual direction

Use original code-drawn art throughout. The visual anchor is an asymmetric, softly scalloped grass island with a layered soil cross-section, subtle elevation changes, angular stones, and soft shadows. Avoid photographs, downloaded models, raster textures, remote environments, character imagery, and brand assets.

The core palette is pale eucalyptus sky `#DDEDE6`, warm cream `#FFFDF4`, deep botanical ink `#1F342B`, moss `#526C59`, meadow green `#84A96B`, earthy brown `#8A6A4F`, and sunflower yellow `#F2C14E`. Coral, lavender, and petal blue distinguish the non-daisy flowers. Use self-hosted Fraunces Variable for display text and DM Sans Variable for interface text, including tabular bloom numerals.

Panels should be opaque cream with thin dark translucent borders, restrained shadows, and generously rounded corners. Avoid stacked blur effects. Intro text may have a localized soft wash for readability and must remain selectable. Keep the single quiet template credit in the configured footer location; on small screens it belongs inside the help dialog.

## Scene engineering

Create the terrain and plants in `src/garden/geometry.ts`. Share one `heightAt(x, z)` function between the terrain, initial arrangement, later planting, grass, and keyboard cursor. Build four genuinely different flower silhouettes from reusable geometry: ten narrow radial petals, a six-petal open cup, a hanging group of five bells, and an eight-point star. Each stem carries two small leaves. Vary height, head angle, and leaf orientation deterministically.

Use a fixed mulberry32 generator for all arrangement decisions. Resetting with seed `1207` must recreate the same 18 clumps and 108 blooms. Every accepted planting creates exactly six flowers: one at the selected point and five nearby with deterministic radial jitter. Keep the outer rim and occupied clump centers unavailable. The meadow holds at most 120 clumps, or 720 blooms.

Implement instanced pools by flower family and plant part, with enough capacity for any one family to fill the garden. Unused instances have zero-scale matrices. Use one additional instanced pool for grass, with 1800 blades on desktop and 900 on mobile. Never create a mesh or JavaScript animation loop for an individual flower.

Wind belongs in the shared vertex shader. Per-instance phase, height, birth, and growth attributes should prevent synchronized rocking. Flowers and grass respond to the same wind value. Growth combines a 480 ms eased stem rise with a 360 ms petal opening and a 55 ms stagger within each clump. Existing plants remain untouched when the selection changes.

Configure the renderer for sRGB output, ACES filmic tone mapping at exposure 1.05, antialiasing, and soft shadow mapping. Use a hemisphere light and one warm shadow-casting directional light. Start the perspective camera at `(10, 8.5, 12)`, aimed at `(0, 0.7, 0)`, with damped OrbitControls, zoom limits, restricted polar angles, and no panning or automatic rotation. Narrow layouts may use camera zoom and distance fitting so the complete island stays visible; do not solve fitting by clipping the artwork. A broad matte plane and distance fog should provide soft grounding without a hard horizon through the introduction.

Cap pixel density at 1.75 on desktop and 1.35 on mobile. After 120 visible frames, reduce density in 0.25 steps when average performance is below 45 fps, stopping at 1; also trim visible grass once. Resize through `ResizeObserver`, stop rendering while the document is hidden, and avoid geometry creation in the frame loop.

## Input, feedback, and state

Keep the selected flower, wind, clumps, camera, dialog visibility, and toast in one in-memory `GardenState`. The initial selection is flower 0 and the initial wind is 35. The current flower affects future clumps only.

Plant through a raycast against the actual grass top. A pointer gesture qualifies only when its travel is below 6 CSS pixels, its duration is below 350 ms, and it is not part of a multi-touch gesture. Orbit and pinch gestures must never produce a clump. Hover and keyboard placement use a projected cream-and-ink ring; valid ground also displays six placement dots, while invalid ground dims the preview.

The canvas is keyboard focusable. Arrow keys move its planting cursor, Enter or Space plants, and number keys 1–4 change the selected family. Global shortcuts must leave buttons, sliders, dialogs, and other form controls alone. Help, reset, snapshot, and wind remain standard DOM controls with visible focus and minimum 44 px interactive targets.

Reject occupied or invalid ground without changing state. At capacity, a valid attempt displays the full-meadow feedback and turns the counter status coral. Reset restores the seed, selection, wind, camera, and original 18 clumps after confirmation.

Honor reduced-motion changes at runtime. In that mode, wind becomes a slight static lean, planting appears fully grown immediately, camera interpolation is disabled, and UI transitions are opacity-only at 100 ms. All actions remain available.

## Snapshot behavior

Export the current WebGL scene only. Temporarily hide the planting ring and six-dot preview before the explicit export render, then restore their previous visibility. Use `toBlob` without enabling `preserveDrawingBuffer`; do not capture DOM overlays. Preserve the camera and garden, cap the longest image side at 2048 pixels, restore the former renderer dimensions and pixel ratio afterward, and show success or failure feedback. Derive the local PNG filename from the configured brand.

## Responsive and accessibility acceptance

The accepted layouts include 1440×900, 768 px tablet width, and 390×844 mobile. Additionally, the compact top bar must remain unclipped at 380, 360, and 320 px. At those smallest widths, reduce wordmark and counter spacing rather than shrinking the 44 px help and reset targets. The counter itself must not flex-shrink enough to clip its text.

Check the following in a real browser:

- The first render shows 108 blooms and no loading interstitial.
- A valid click adds six blooms; a drag or pinch adds none.
- All four selector buttons, wind values, help, reset, and snapshot work with mouse and keyboard.
- Keyboard planting works only with canvas focus, and dialog focus returns correctly.
- Normal and reduced-motion planting both work after changing the media preference at runtime.
- The downloaded image contains neither DOM controls nor the planting preview.
- Reset returns to 108 blooms, Daisy, Breezy at 35%, and the original camera.
- The bloom status is green below capacity, with correct accessible text and a full-state alternative.
- There is no horizontal overflow, clipped counter text, console error, or missing local asset at the tested widths.

## Project and verification requirements

Keep the implementation in the requested modules: content, fonts, composition, styles, geometry, instances, interactions, Garden lifecycle, snapshot, and UI. Bundle Lucide 0.468.0 utility icons and both Fontsource variable packages locally. Include an original SVG favicon and `ASSETS.md` with provenance and licenses.

Use Vite base `./`, target `es2020`, disable source maps, set `assetsInlineLimit` to 0, and emit only static production assets to `dist/`. The template has `dev`, `build` (`tsc --noEmit && vite build`), and `preview` scripts with a committed lockfile.

From the repository root, the accepted change passes `npm test`, `npm run validate`, a full `npm run build`, and `npm run screenshot -- --slug 3d-flower-garden-toy --check`. Regenerate `preview.webp` through the repository screenshot command after the final UI revision; do not crop it manually.
