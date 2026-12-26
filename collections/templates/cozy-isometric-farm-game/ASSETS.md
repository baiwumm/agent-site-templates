# Asset provenance — Skyline Leafworks

## Artwork and icons

Every game visual is original, code-drawn inline SVG or CSS authored for **Skyline
Leafworks — Rooftop Tea Terraces**:

- **Tea cultivar illustrations** (`src/components/CropArt.tsx`): four growth stages
  (rooted cutting, young shoot, established bush, ripe flush) for Silver Needle,
  Iron Goddess and Golden Tips, drawn with parametric lanceolate/serrated leaf paths,
  fuzzy silver bud strokes, woody branching stems, woven harvest baskets, mist
  micro-droplets and sparkles.
- **Tile surfaces and effects** (`src/components/FarmBoard.tsx`): bevelled concrete
  roof pavers with aggregate speckles and expansion joints, mitered cedar planter
  frames with bolt heads and potting soil, tea-token/leaf harvest particles and mist
  spray effects.
- **Rooftop architecture and city diorama** (`src/components/SceneArt.tsx`): three
  depth bands of city towers with phase-dependent windows, sun/moon disc, the
  building's concrete-and-brick slab and facade, weathered brick parapets with
  limestone coping, ribbed glass skylight dome, slate-teal rainwater barrels, bamboo
  tea-drying trays with withering leaves, terracotta pots, bamboo culms, coiled
  hoses, storage crate and warm festoon string lights.
- **Custom inline UI SVG** (`Toolbelt.tsx`, `Header.tsx`): hand-drawn stroke icons
  for Build bed, Plant, Mist and Pluck, isometric inspector swatches, the tea-leaf
  token coin disc and the brand mark (also exported standalone in
  `public/favicon.svg`).

No raster textures, downloaded sprites, third-party illustrations, audio files or
image-generation outputs are used. `preview.webp` is a screenshot captured from the
built demo itself.

### Interface chrome icons

`lucide-react` (Lucide, ISC license, https://lucide.dev/license) provides only UI
chrome icons, tree-shaken at build time. Seven icons are imported: `Store`,
`Sunset`, `HelpCircle`, `RotateCcw`, `Check`, `CloudOff` and `X`. Lucide icons are
never used as tea plant sprites.

## Fonts

Both type families are self-hosted locally through Fontsource npm packages and
imported from `src/main.tsx` so they are bundled into `dist/assets/`. The page makes
zero requests to font CDNs or any external font host. Both families are licensed
under the **SIL Open Font License 1.1 (OFL-1.1)**, as bundled with each Fontsource
package.

| Package (installed) | CSS `font-family` | Weights imported | License | Upstream / Fontsource |
| --- | --- | --- | --- | --- |
| `@fontsource-variable/archivo` 5.3.1 | `'Archivo Variable'` | Variable 100–900 (normal) | SIL Open Font License 1.1 | https://fontsource.org/fonts/archivo · https://github.com/Omnibus-Type/Archivo |
| `@fontsource/dm-mono` 5.3.1 | `'DM Mono'` | 400, 500 | SIL Open Font License 1.1 | https://fontsource.org/fonts/dm-mono · https://github.com/googlefonts/dm-mono |

Fontsource (https://fontsource.org/) repackages the upstream open-source font files
for local npm distribution without modifying their OFL terms.

## Runtime and build libraries

| Package | Version | License | Source |
| --- | --- | --- | --- |
| `react` | 19.3.1 | MIT | https://react.dev/ |
| `react-dom` | 19.3.1 | MIT | https://react.dev/ |
| `lucide-react` | 1.96.0 | ISC | https://www.npmjs.com/package/lucide-react |
| `vite` | 8.4.5 | MIT | https://vite.dev/ |
| `@vitejs/plugin-react` | 6.4.0 | MIT | https://github.com/vitejs/vite-plugin-react |
| `typescript` | 7.1.2 | Apache-2.0 | https://www.typescriptlang.org/ |

All packages are installed locally and locked by `package-lock.json`. There are no
analytics, tracking scripts, remote APIs or external network requests at runtime.
