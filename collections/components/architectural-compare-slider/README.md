# ProofPress — Letterpress & Riso Compare Slider

A printmaker proofing bench for comparing an ink key block against a multi-colour overprint.
One cream press docket (`#EFE6D2`, 2 px ink border, hard offset shadow) sits on a dark dotted
workbench (`#211D19`) with zero page navigation, hero banners or footers. A vernier ruler strip,
cinnabar cut rule, brass crosshair carriage and ink-stamp tags frame the 16:10 print bed.

## What it is for

- Demonstrating print processes (key block vs spot-colour riso, sumi linework vs flooded indigo
  ground, contour survey vs relief map) or any before/after visual transformation.
- Reference implementation of spring-smoothed `clip-path` scrubbing in `requestAnimationFrame`
  with direct DOM writes, accessible `role="slider"` keyboard control and collision-aware tags.
- Reusable starting point where artwork layers are plain React nodes and all copy lives in
  `src/content.ts`.

## Stage and components

| Area | Contents | Key interactions |
| --- | --- | --- |
| Bench stage (`App.tsx`) | Dotted dark workbench (`Press Walnut #211D19` default; `Inked Steel #15171A` and `Kraft Board #A88962` in Controls) centering one sharp-cornered cream job docket (`max-w-200` = 800 px, hard `10px 12px` shadow) | Top strip shows press mark, `PROOFPRESS` wordmark, bench tag, paper stock and active job number; bottom reserves clearance for the floating corner chrome |
| Registration carriage viewport (`RegistrationCompareSlider.tsx`) | `aspect-[16/10]` viewport with top millimeter ruler (0–100 every 10, minor ticks at 5), cinnabar rule flanked by ink hairlines, triangular ruler pointer and brass crosshair carriage (`h-14 w-11`, knurled side bars); two bottom-corner registration crosshairs | Pointer capture drag on carriage or anywhere in the bed (grab offset preserved), canvas click springs to point, `←`/`→` (1%, Shift 5%), `Home` (4%), `End` (96%), `Space` toggles a pendulum sweep |
| Ink-stamp tags | Square-cornered cream docket tags at upper left (`KEY BLOCK · 50%`, dark square chip) and upper right (`3-INK RISO · 50%`, vermilion square chip), positioned below the ruler | Complementary rounded integers sum to 100%; collision fade computed from measured pill bounds so tags fade out before the rule touches them; `Shown`/`Stamped` toggle in Controls |
| Proof docket bar | Vermilion plate index square + Archivo title (`01 Key Block to Three-Ink Overprint`), press note, live two-colour **ink coverage bar** whose segment widths track the split, and three rectangular plate buttons showing their 3-ink recipe dots | Switching plates crossfades both layers over 260 ms while keeping divider position, and plays a soft synthesized press click; keyboard `←`/`→` hint shown under the meter |
| Three SVG proof pairs (`PrintArtworks.tsx`) | (1) Shade Fern: carbon-black serrated frond linework, hatching and lantern pods on cotton rag vs moss/vermilion/ochre riso overprint with multiply blend; (2) Pond Koi: sumi key outlines, scale arcs and hatching vs deep indigo pond with vermilion-and-black and ivory-and-vermilion koi; (3) Post Route: contour survey with 5 switchback stages, grid crosses and compass vs slate-blue/pine/ochre/terracotta relief map with cobalt river | Every pair shares exact module geometry (`makeFrond`, `buildKoi`, `PASS_RIDGES`, `RIVER_POINTS`, `TRAIL_WAYPOINTS`, `PASS_PINES`); bridge position is computed from the real intersection of trail and river; seeded LCG only, `memo`-ized SVG trees |
| Corner chrome (`StageCornerChrome.tsx`) | Fixed `bottom-4 right-4` dark walnut capsule (`#241F1A`, 2 px border) with Sound (`Volume2`/`VolumeX`), `Controls` and `Code` buttons | Outer wrapper carries `data-stage-chrome` so host galleries can hide chrome in thumbnails; Controls and Code never open at once |
| Controls popover (`ControlsPopover.tsx`) | Cream press docket card (`Press settings`): carriage spring (`Damped`, `Tight`, `Direct`), plate tags (`Stamped`/`Clean`), bench surface swatches with hex readouts, `Pull proof` sweep and `Register 50%` actions, paper stock footer line | Closes on Escape (restores focus) or outside pointerdown; no external links |
| Code drawer (`CodeDrawer.tsx`, `codeExport.ts`) | Right slide-over with syntax-highlighted TSX and `Copy TSX` → `Copied TSX` | Embeds `RegistrationCompareSlider.tsx` and `compareAudio.ts` verbatim via Vite `?raw` imports plus `ExampleProofStage` (includes inline SVG sample plates so it renders with zero external image files); Escape/backdrop/`X` close with focus trap |

## Stack

Vite 8, React 19, TypeScript, Tailwind CSS 4, `lucide-react` (stage chrome and popover icons only —
the exported slider has zero icon-package dependency), `lucide-react` icons compiled into bundle.
Fonts are self-hosted Fontsource packages (`@fontsource/archivo`, `@fontsource/inter`,
`@fontsource/jetbrains-mono`).

```bash
npm ci
npm run dev
npm run build
```

`vite.config.ts` injects `content.meta.documentTitle` and `content.meta.description` into
`index.html` and uses relative `base: './'` asset paths.

## Code export

`src/lib/codeExport.ts` concatenates raw imports of `RegistrationCompareSlider.tsx` and
`compareAudio.ts` with a small `ExampleProofStage` wrapper that receives the current damping
preset, tag visibility, split percentage and label strings. Because both modules only import
from `react`, the copied file typechecks standalone under `tsc --strict` with Tailwind CSS 4 in
the host project.

## Licensing & build history

- Current implementation, brand (`ProofPress`), all copy, all six SVG proof compositions, press
  layout and `prompt.md` are original work in this MIT repository.
- Fonts: Archivo, Inter and JetBrains Mono via Fontsource (SIL Open Font License 1.1). Icons from
  `lucide-react` (ISC). All sound is synthesized at runtime by `compareAudio.ts` (no audio files).
- Historical record: an earlier draft (created 2026-12-24 as `Casa Meridiana`, an architectural
  before/after study) used a third-party commercial gallery prompt (VibeFather, CC BY-NC 4.0)
  as inspiration and disclosed a source link. On 2026-12-25 the item was rebuilt from an
  original brief into the ProofPress printmaking concept: the architecture SVG scenes, Casa
  Meridiana identity, Cormorant serif styling, museum mount layout, inspiration link and
  `CREDITS.md` link record were removed, and `meta.source` is now `original`.

## Known limits

- The three plates are vector print illustrations; swapping in photographic layers is a matter
  of passing two aligned `<img>` nodes to `RegistrationCompareSlider`.
- Procedural Web Audio ticks stay silent until a trusted pointer or keyboard gesture calls
  `unlock()`, per browser autoplay policy.
