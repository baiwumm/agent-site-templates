# Asset provenance

## Artwork

Every visual in this template is original, code-drawn inline SVG or CSS. The 6 × 6
isometric field, the four crop growth stages for Carrot, Turnip and Strawberry, the
seed-pouch and shop thumbnails, the valley scenery (rounded hills, two round-canopy
trees, short fence, river ribbon, sun, two drifting clouds, meadow tufts, stones and
three night stars), the sunrise illustration, the favicon and every animation effect
are written directly in the React components or in `public/favicon.svg`. No raster
images, sprites, textures, audio, downloaded artwork or generated-image files are
used, and no Lucide icon is used as a crop sprite.

## Fonts

Both families are self-hosted through Fontsource packages and imported from
`src/main.tsx`; the site never contacts a font CDN.

| Package | Weights used | Upstream project | Authors | License |
| --- | --- | --- | --- | --- |
| `@fontsource/fraunces` 5.3.2 — https://www.npmjs.com/package/@fontsource/fraunces | 600, 700 | Fraunces — https://github.com/undercasetype/Fraunces | The Fraunces Project Authors (Undercase Type) | SIL Open Font License 1.1 (OFL-1.1) |
| `@fontsource/nunito-sans` 5.3.1 — https://www.npmjs.com/package/@fontsource/nunito-sans | 400, 600, 700, 800 | Nunito Sans — https://github.com/Fonthausen/NunitoSans | The Nunito Sans Project Authors | SIL Open Font License 1.1 (OFL-1.1) |

Fontsource packages are published by Fontsource (https://fontsource.org/); the font
files are redistributed under the OFL license bundled in each npm package.

## Icons

| Package | Author | License | Source |
| --- | --- | --- | --- |
| `lucide-react` 1.96.0 | Lucide contributors (Eric Fennis) | ISC | https://www.npmjs.com/package/lucide-react · https://lucide.dev/license |

Only twelve tree-shaken icons are imported: Sprout, Shovel, Droplets, Hand, Sunset,
Sun, Check, HelpCircle, RotateCcw, X, Coins and ShoppingBasket.

## Runtime and build libraries

| Package | Version | License | Source |
| --- | --- | --- | --- |
| `react` | 19.3.1 | MIT | https://react.dev/ |
| `react-dom` | 19.3.1 | MIT | https://react.dev/ |
| `vite` | 8.4.5 | MIT | https://vite.dev/ |
| `@vitejs/plugin-react` | 6.4.0 | MIT | https://github.com/vitejs/vite-plugin-react |
| `typescript` | 7.1.2 | Apache-2.0 | https://www.typescriptlang.org/ |

All packages are installed locally with npm and pinned by `package-lock.json`. There
are no analytics, tracking scripts, remote APIs or external requests.
