# Asset provenance

## Original code-drawn assets

The meadow island, cut-earth bands, terrain colors, grass blades, four flower
geometries, stones, lighting, and contact shadows are generated entirely by the
Three.js code in `src/garden/`. The four selector silhouettes and wordmark are
original inline SVG paths in `src/ui.ts`. `public/favicon.svg` is an original
four-petal geometric mark. No photographs, image textures, downloaded models,
environment maps, or generated-image files are used.

## Fonts

- **Fraunces Variable**, self-hosted through
  `@fontsource-variable/fraunces` — SIL Open Font License 1.1 (OFL-1.1).
  Font project: https://github.com/undercasetype/Fraunces
- **DM Sans Variable**, self-hosted through
  `@fontsource-variable/dm-sans` — SIL Open Font License 1.1 (OFL-1.1).
  Font project: https://github.com/googlefonts/dm-fonts

Both packages are installed locally and imported from `src/fonts.ts`; the site
does not contact a font CDN. Package license texts are included in their npm
packages.

## Icons

- **Lucide 0.468.0** — ISC License. https://lucide.dev/license
- Used for HelpCircle, RotateCcw, Camera, X, Check, MousePointer2, and Wind.
  These icons are bundled locally through the `lucide` npm package.

## Rendering library

- **Three.js 0.170.0** — MIT License. https://github.com/mrdoob/three.js

Three.js is bundled locally by Vite. All geometry placed in the scene is
constructed by this template rather than loaded from external model files.
