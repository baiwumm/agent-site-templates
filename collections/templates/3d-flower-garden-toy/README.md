# 3D Flower Garden Toy

A full-viewport, single-page botanical toy built with Vite 5, TypeScript 5.6,
Three.js 0.170.0, and vanilla CSS. Visitors plant six-flower clumps in a seeded
procedural meadow, adjust one shared wind field, orbit the island, and download
a clean PNG postcard.

## Run

```sh
npm install
npm run dev
```

Production:

```sh
npm run build
npm run preview
```

The static build is emitted to `dist/`. Runtime assets are local and use
relative URLs. No backend, API, persistence layer, or analytics is used.

## Controls

- Click or tap open grass to plant the selected flower in a six-bloom clump.
- Drag to orbit; scroll or pinch to zoom.
- Choose Daisy, Tulip, Bluebell, or Cosmos in the dock.
- Move **Wind** from Still to Gusty.
- **Snapshot** downloads only the 3D scene as a PNG.
- Keyboard: `1`–`4` select flowers, arrow keys move the planting ring, and
  `Enter` or `Space` plants while the canvas has focus.

## Implementation

- Fixed mulberry32 seed `1207`; the initial meadow has 18 clumps (108 blooms).
- Capacity for 120 clumps (720 blooms), with instanced pools grouped by flower
  type and plant part.
- Original radial, cup, bell, and star flower geometry families.
- Shared vertex-shader wind, staggered two-stage growth, adaptive pixel ratio,
  and reduced grass density on slower devices.
- Mouse, touch, and keyboard planting with orbit/pinch gesture rejection.
- Native modal dialogs with focus containment and opener focus restoration.
- Reduced-motion behavior in CSS and WebGL; rendering pauses while hidden.
- Responsive dock and intro at desktop and mobile sizes.
- Capacity-aware bloom status: green while planting is open and coral at 720
  blooms, with matching accessible status text.
- Compact top-bar treatment verified down to 320 px without reducing the 44 px
  utility-button targets or clipping the counter.

## Files

- `src/content.ts` — brand, copy, ordered flowers, and botanical colors.
- `src/garden/geometry.ts` — terrain and reusable procedural geometry.
- `src/garden/instances.ts` — instance pools, growth, and shared wind shader.
- `src/garden/Garden.ts` — renderer, scene, state transitions, and lifecycle.
- `src/garden/interactions.ts` — pointer gestures, raycasting, and keyboard.
- `src/garden/snapshot.ts` — clean, size-capped local PNG export.
- `src/ui.ts` and `src/style.css` — accessible DOM controls and responsive UI.
- `ASSETS.md` — procedural asset and third-party package provenance.

## Prompt record

This implementation was produced from a third-party inspired-by brief. The
repository's `prompt.md` is intentionally not a copy or paraphrase of that
source; it is an original engineering brief reconstructed from the accepted
implementation and its browser acceptance checks.

### Prompt revisions

- **2026-12-22:** Replaced the bootstrap placeholder after user acceptance. The
  final brief now records the reviewed mobile framing and grounding, clean
  snapshot cursor handling, reduced-motion behavior, capacity-status indicator,
  and compact 320–380 px header. The official preview was regenerated from this
  accepted version.
