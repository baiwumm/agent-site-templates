# veil-toggle — Open Source Project Homepage

A blueprint-light developer-tool landing page for **veil-toggle** (`npm i veil-toggle`), a fictional MIT-licensed library for animated theme switching with View Transition masks. The page is themed around fifteen masks that reveal a new theme over the old one instead of flipping instantly: circle, ripple, blinds, curtain, clock sweep, polygon and nine more.

`veil-toggle` is a **fictional demo package** created so the page is internally consistent without pointing at any real author's repository, npm package or documentation site. Import paths (`veil-toggle/react`, `veil-toggle/vue`, `veil-toggle/svelte`, `veil-toggle/nuxt`, `veil-toggle/next`), hooks (`useThemeAnimation`), Svelte action (`themeAnimation`) and constants (`ThemeAnimationType`) describe a plausible API shape. Version labels (`v0.8.0`), release dates and star/download or metric figures are static sample values. Every external link points to an IANA-reserved root domain (`https://example.com`, `https://example.org` or `https://example.net`).

## Stack

- React 19 + TypeScript + Vite 8, configured with `base: './'` for relative sub-path hosting.
- Tailwind CSS 4 via `@tailwindcss/vite` with design tokens declared in `@theme` (`src/index.css`).
- Motion (`motion/react`) for `Reveal` scroll-in transitions, with `useReducedMotion` and CSS reduced-motion fallbacks.
- `lucide-react` interface icons plus hand-drawn SVG marks (brand glyph, favicon, 15 mask thumbnails and five framework marks).
- Self-hosted Fontsource fonts (`@fontsource-variable/public-sans` and `@fontsource/space-mono`). No backend, router, analytics or external runtime network requests.

## Run and build (item folder)

Requires Node.js `^20.19.0 || >=22.12.0` and npm. Run commands from this item directory:

```bash
npm install
npm run dev      # local Vite dev server
npm run build    # tsc --noEmit && vite build -> dist/
npm run preview  # serve the built dist/ locally
```

The production build outputs `dist/` with `dist/index.html` referencing `./assets/...` bundles and `./favicon.svg` (relative to `base: './'`). Fonts are emitted locally under `dist/assets/` and copied favicon is written to `dist/favicon.svg`. Only local static assets are loaded at runtime; no backend or analytics service is contacted.

## Page sections and interactions

| Section (anchor) | Contents | Interactions |
| --- | --- | --- |
| Skip link + Header | `Skip to content` link (`#main`); sticky white/95 blurred header with overlap `BrandGlyph`, `veil-toggle` wordmark, mono `v0.8.0` pill, five section anchors (`Theater`, `Masks`, `Adapters`, `Maintainers`, `Releases`) and a cobalt `Docs ↗` link to `docsUrl` | Skip link slides into view on keyboard focus. Center nav hides below `md` while the `Docs ↗` CTA stays visible on mobile, keeping 390px layouts free of horizontal overflow. |
| Hero / Mask Theater (`#theater`) | Left dossier (`lg:col-span-5`): cobalt-tinted `MIT` pill plus mono `0 dependencies` and `v0.8.0` chips, compact statement headline `Turn the lights. Keep the frame.` with cobalt period, pitch paragraph, static `InstallCommand` bar and two CTAs (`Read the docs ↗` to `docsUrl`, `Explore all 15 masks` to `#masks`). Right (`lg:col-span-7`): `MaskTheater` console card. | `InstallCommand` shows static Space Mono text `npm i veil-toggle` on a dark console bar with a cyan `npm` label and `CopyButton` (`Copy` → check icon + `Copied` for ~1.8s via `navigator.clipboard.writeText` inside `try/catch` with a fallback copy path and `aria-live="polite"` feedback). Below it sits the caption `ESM · TypeScript types included · View Transitions API (graceful instant fallback)`. |
| Mask Theater (`MaskTheater`) | Console header (3 muted indigo dots, mono title `live mask preview · sandboxed card`, live `Light` / `Dark` pill), sandboxed mock workspace card (sidebar bars, theme toggle pill, 2 metric blocks, headline and paragraph skeletons, 7-bar chart), 6 quick mask chips (`Circle`, `Ripple`, `Blinds`, `Curtain`, `Clock`, `Polygon`), `Run transition` button and mono readout `ThemeAnimationType.{KEY} · 750 ms · reverse: 'auto'`. | Clicking the in-card theme switch or `Run transition` reveals the opposite mock theme over the current one using CSS `@keyframes` `clip-path` / `mask-image` / slice animations matching the selected mask. State lifts to `Home.tsx` (`selectedKey`), shared with the atlas. `onAnimationEnd` and a cleaned-up safety timeout commit `mockTheme` and remove the overlay so no layer lingers; unique `key={runId}` restarts rapid clicks cleanly and timers clear on unmount. Under `prefers-reduced-motion: reduce`, theme state flips immediately with zero overlay. |
| Mask Atlas (`#masks`) | `01 · MASK CATALOGUE` eyebrow, `Fifteen shapes, one API.` heading, `All (15)` / `Geometric` / `Radial` / `Mechanical` family filter buttons and 15 mask tiles (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-5`), each with an original SVG mini icon, human name and uppercase `ThemeAnimationType` key (`CLOCK_SWEEP` labelled `Clock`). | Family filters use `aria-pressed` and filter tiles immediately. Each tile is a `<button aria-pressed>`; clicking sets the shared `selectedKey` (updating the theater readout and next run) and calls `#theater.scrollIntoView` with `smooth` behaviour (`auto` when reduced motion is preferred). Active tiles show `Load in theater` in cobalt, which also appears on hover/focus. |
| Adapter Matrix & Code Lab (`#adapters`) | Left: semantic 4-column table (`Framework`, `Import`, `Primitive`, `Controlled`) with 5 rows (React, Vue, Svelte `themeAnimation`, Nuxt `module + composable`, Next.js), `Yes` + check icons in `Controlled`, instant-fallback mono note and a controlled-mode card. Right: `CodeLab` dark console card with 5 framework tabs and `Copy code` button. | Adapter table wrapper uses `overflow-x-auto max-w-full` so narrow viewports never overflow the page. `CodeLab` reads tab state from the external `useCodeTab` store (`src/store/codeTab.ts`), exposes `role="tablist"` / `role="tab"` / `role="tabpanel"`, `aria-selected`, `aria-controls` and roving `tabIndex` with ArrowLeft/ArrowRight/Home/End support. Snippets render complete syntax-coloured `CodeLine` token spans immediately on load and tab switch. `Copy code` writes the active snippet's exact plain text (lines joined with `\n`) to the clipboard and shows `Copied`. |
| Maintainers & Docs (`#maintainers`) | Left (`lg:col-span-7`): `MaintainerTable` typographic roster table (columns `Maintainer`, `Focus area`, `Availability / role`) for `Alex Rowan`, `Mina Okafor`, `Theo Lindqvist` and `June Park`, with mono handle links to the issues root and text role badges. Right (`lg:col-span-5`): documentation reading path card (`DOCUMENTATION MAP`, five numbered steps with mono minute badges). | Text-only roster (no avatar circles). Handle links open `issuesUrl` (`https://example.org`) in a new tab; every reading-path step and `Open full documentation ↗` open `docsUrl` (`https://example.net`) with `target="_blank" rel="noreferrer"`. |
| Releases Timeline (`#releases`) | `03 · RELEASES` eyebrow, `Changelog without the drama.` heading, `All` / `Minor` / `Patch` filter pills, live count (`4 of 4 entries`), vertical hairline rail timeline with cobalt (minor) and teal (patch) node dots, and four entries: `v0.8.0` (minor), `v0.7.0` (minor), `v0.6.2` (patch) and `v0.6.1` (patch). | `aria-pressed` filter buttons filter by release kind immediately; both `Minor` (2 entries) and `Patch` (2 entries) return non-empty lists. Every filtered entry is rendered directly with version badge, kind pill, static date tag, summary and plain-text body. Closing mono link opens the repository root (`https://example.com`). |
| Footer | Dark indigo (`#131829`) band with `BrandGlyph`, `veil-toggle`, tagline `Theme switching, choreographed.`, links (`Repository` → `repoUrl`, `Issues` → `issuesUrl`, `Docs` → `docsUrl`) and bottom hairline row (`MIT license · © The veil-toggle contributors · Fictional sample package` and `Sample figures throughout`). | All three outbound links open exact IANA root domains in new tabs with `rel="noreferrer"`. |

## Source module map

| File | Responsibility |
| --- | --- |
| `index.html` | Document shell, meta description, `theme-color` (`#F4F6FB`), relative `./favicon.svg` icon and page `<title>` |
| `vite.config.ts` | Vite config (`base: './'`, React and Tailwind plugins, `dist` output, `assetsInlineLimit: 0`) |
| `public/favicon.svg` | Deep indigo favicon with aperture overlap geometry |
| `src/main.tsx` | React root mount, imports `fonts.ts`, `index.css` and `Home` |
| `src/fonts.ts` | Local Fontsource imports (`@fontsource-variable/public-sans`, Space Mono `400.css` and `700.css`) |
| `src/index.css` | `@theme` colour and font tokens, base styles, skip link, blueprint grid, code token colours, 15 mask and slice `@keyframes`, reduced-motion overrides |
| `src/content.ts` | Typed copy, 15 mask definitions (`MaskKey`, `MaskFamily`, slice/fx metadata), adapter rows, 5 framework `CodeLine` samples, maintainer roster, docs steps, 4 release entries and footer data |
| `src/lib/brand.ts` | `brandSlug` / `pkg` (`veil-toggle`) and IANA root URLs (`repoUrl`, `issuesUrl`, `firstIssuesUrl`, `docsUrl`, `npmUrl`) |
| `src/lib/motion.ts` | Shared easing tuples (`EASE_OUT`, `EASE_IO`) |
| `src/lib/useReducedMotion.ts` | `matchMedia('(prefers-reduced-motion: reduce)')` hook and synchronous snapshot helper |
| `src/store/codeTab.ts` | `useSyncExternalStore`-backed external store (`useCodeTab`, `getLang`, `setLang`) for the selected `CodeFramework` tab |
| `src/pages/Home.tsx` | Single-page composition, shared `selectedKey` mask state (`Home` ↔ theater ↔ atlas), section IDs and skip link |
| `src/components/Header.tsx` | Sticky header, overlap glyph, wordmark, version pill, five section anchors and `Docs ↗` CTA |
| `src/components/BrandGlyph.tsx` | Original overlapping indigo/cobalt circles SVG with cyan lens and per-instance `useId` clip path |
| `src/components/InstallCommand.tsx` | Static `npm i veil-toggle` dark console bar, cyan `npm` label, `CopyButton` and capability caption |
| `src/components/CopyButton.tsx` | Reusable clipboard button with `try/catch` + textarea fallback, `Copied` state (~1.8s) and `aria-live="polite"` label |
| `src/components/MaskTheater.tsx` | Interactive mock theme card, mask overlay layers, reduced-motion instant flip, timer cleanup and live `ThemeAnimationType` readout |
| `src/components/MaskGlyph.tsx` | 15 original geometric SVG thumbnail icons keyed by `MaskKey` |
| `src/components/MaskAtlas.tsx` | Family filter state and 15 interactive mask tiles that load into the theater and scroll to `#theater` |
| `src/components/AdapterMatrix.tsx` | Semantic 5-row adapter compatibility table, fallback note and controlled-mode callout card |
| `src/components/CodeLab.tsx` | Dark tabbed snippet console using `useCodeTab`, immediate `CodeLine` rendering and `Copy code` button |
| `src/components/TabSwitch.tsx` | Accessible `role="tablist"` / `role="tab"` framework buttons with arrow/Home/End keyboard navigation |
| `src/components/CodeLine.tsx` | Static token-coloured line renderer (`tok-kw`, `tok-str`, `tok-fn`, `tok-num`, `tok-com`, `tok-pln`) and `lineText` helper |
| `src/components/FrameworkGlyphs.tsx` | Hand-drawn monochrome marks for the five framework tabs |
| `src/components/MaintainerTable.tsx` | Text-only maintainer roster table with handles and role badges |
| `src/components/DocsPath.tsx` | `DOCUMENTATION MAP` reading-path card with five linked numbered steps and minute badges |
| `src/components/ReleaseTimeline.tsx` | `All` / `Minor` / `Patch` filter state and vertical node-dot release timeline |
| `src/components/Reveal.tsx` | Motion `motion.div` scroll reveal using `EASE_OUT` and `useReducedMotion` |
| `src/components/Footer.tsx` | Dark indigo footer with brand, tagline, IANA links and bottom notes |

## Palette and typography

| Token (`@theme`) | Hex / value | Usage |
| --- | --- | --- |
| `--color-porcelain` | `#F4F6FB` | Page background and subtle fills |
| `--color-card` | `#FFFFFF` | Card and table surfaces |
| `--color-ink` | `#161B2E` | Primary deep indigo-ink text and light mock surfaces |
| `--color-muted` | `#55607A` | Secondary text |
| `--color-line` | `#DCE2F0` | Hairline borders and rails |
| `--color-cobalt` / `--color-cobalt-deep` | `#3B5BFF` / `#2A46E0` | Primary accent, active chips, minor release dots and buttons |
| `--color-indigo-brand` | `#2D3580` | Brand glyph indigo circle and icon/badge accents |
| `--color-cyan-signal` / `--color-cyan-bright` | `#0891B2` / `#67E8F9` | Cyan accent on light surfaces / bright cyan prompt, strings and focus on dark console |
| `--color-teal-accent` | `#0D9488` | `Yes` checks and patch release accents |
| `--color-console` / `--color-console-deep` / `--color-console-line` | `#131829` / `#0E1322` / `#263052` | Dark console surfaces and hairlines |
| `--color-mist` / `--color-mist-muted` | `#E8ECF7` / `#9AA6C7` | Light text on dark console surfaces |

Typography uses **Public Sans Variable** (`'Public Sans Variable'`, weights 100–900) for UI, body and headings (`--font-sans`, `--font-display`) and **Space Mono** (`'Space Mono'`, weights 400 and 700) for commands, code, labels and readouts (`--font-mono`), both self-hosted locally via Fontsource. Full asset provenance and licences are listed in [ASSETS.md](./ASSETS.md).

## Accessibility and reduced motion

- `Skip to content` link targets `#main` and becomes visible on keyboard focus; interactive elements show `:focus-visible` outlines (cobalt on light surfaces, cyan on `.console-surface` dark cards).
- Code tabs follow the ARIA tabs pattern (`role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`, roving `tabIndex`) with ArrowLeft, ArrowRight, Home and End keyboard handling.
- Filter buttons (atlas families, release kinds), quick mask chips and all 15 atlas tiles expose `aria-pressed`. Copy buttons announce `Copied` through `aria-live="polite"`; the theater theme pill and release/family result counts also use polite live announcements.
- Both data tables use `<table>` semantics with column `scope="col"` headers and row `scope="row"` headers and sit inside horizontal-overflow guards.
- Under `prefers-reduced-motion: reduce`, `html` smooth scrolling switches to auto, `.reveal` elements render at full opacity without transforms, CSS mask overlay animations are disabled, `MaskTheater` flips `mockTheme` immediately without mounting an overlay, and atlas tile clicks scroll with `behavior: 'auto'`.

## Known limits

- **Fictional package:** `veil-toggle` is a demo identity. `npm i veil-toggle` is static demo text on a clipboard-copyable bar; the page never executes a package install, and the package is not published from this repository.
- **Simulated preview masks:** `MaskTheater` simulates mask geometry on a mock workspace card using CSS `clip-path` overlays, slice elements and a conic-gradient mask rather than invoking the browser's native `document.startViewTransition` API, so the preview behaves consistently in every browser.
- **IANA placeholder links:** repository, issues, npm and docs links point to exact IANA root domains (`https://example.com`, `https://example.org`, `https://example.net`). Replace them in `src/lib/brand.ts` before using this template for a real project.
- **Static sample data:** versions (`v0.8.0`), dates, minute estimates and metrics are fixed sample values with no registry or GitHub API calls.
- **No persisted state:** the mock preview theme resets to `Light` on reload and no theme preference is written to browser storage.
- **Single-page anchors:** there is no router; navigation is in-page anchors plus external root links.

## Build history

- **2026-12-18 — initial draft:** generated with a coding agent from a third-party VibeFather CC BY-NC template prompt (`https://vibefather.ai/t/open-source-project-homepage`, plain URL rather than a Markdown link). That prompt was not committed because its licence does not permit redistribution under the repository's [licensing policy](../../../docs/licensing.md). `meta.json` initially declared `source.type: "inspired-by"` with that source URL, and the footer carried a third-party attribution credit link to it. The initial skeleton had an oversized two-line split hero title, a character-by-character typed install strip, code output lines that typed in after tab swaps, a six-card feature grid, count-up counters, a maintainer avatar wall, docs and sponsor price cards and a changelog accordion. The early `prompt.md` was reconstructed after acceptance from the finished draft.
- **2026-12-26 (earlier pass) — package and links generalization:** replaced the original package naming with the fictional `veil-toggle` identity (`brandSlug` and `pkg` `veil-toggle`, `npm i veil-toggle`, imports `veil-toggle/react`, `veil-toggle/vue`, `veil-toggle/svelte`, `veil-toggle/nuxt`, hook `useThemeAnimation` and `ThemeAnimationType`) and renamed the first maintainer to `Alex Rowan`, moving external URLs to IANA-reserved root domains in `src/lib/brand.ts`. That pass retained the original hero, typed install and code output animations, avatar wall, sponsor cards, accordion changelog and the footer's third-party attribution credit link.
- **2026-12-26 — pure-original rebuild:** rebuilt from a self-written original brief (`source.type: "original"`) while keeping the fictional `veil-toggle` package identity, API domain, `Alex Rowan` and IANA root links. Replaced the split-line hero, typed install strip, character-typed code output, feature grid, counters, avatar wall, docs/sponsor cards and accordion changelog with a static copyable install bar, interactive Mask Theater, 15-mask filterable atlas, adapter matrix plus tabbed copyable code lab, typographic maintainer roster and docs reading path, and a filterable release timeline. Swapped the palette to cool porcelain with indigo/cobalt accents and dark console surfaces and swapped fonts to Public Sans Variable and Space Mono. Removed `footer.credit` and its footer link, deleted obsolete components and rewrote `ASSETS.md` and `prompt.md` from scratch. `preview.webp` is regenerated from the rebuilt page.
