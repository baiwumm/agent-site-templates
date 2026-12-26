# Build brief — veil-toggle landing page (Mask Theater)

## Goal

Build a single-page, blueprint-light developer-tool landing page for a fictional MIT-licensed library named **veil-toggle** (`npm i veil-toggle`). The library animates light/dark theme switching through fifteen View Transition masks that reveal the incoming theme over the one already on screen instead of performing an instant hard flip.

The page must feel like a modern technical studio blueprint: crisp architectural grid lines, cool porcelain canvas, white surfaces with hairline borders, electric cobalt primary actions, cyan accents and deep indigo console cards for interactive previews and code. It must be entirely self-contained, static-hostable and free of backend services, analytics and runtime requests to third-party servers.

## Package identity, API and links

- Package identity: package name `veil-toggle`, `brandSlug = 'veil-toggle'`, `pkg = 'veil-toggle'`, static install command `npm i veil-toggle`, header/footer version `v0.8.0` (matching the `v0.8.0` changelog entry).
- Library domain and API names:
  - Animated theme switching via View Transition masks over the old theme rather than an instant flip.
  - Core options: `animationType` (`ThemeAnimationType.<CONSTANT>`), `duration` (default `750` ms), `reverse: 'auto'`.
  - Hook/composable name `useThemeAnimation` for React, Vue and Next.js; Svelte primitive is the action `themeAnimation`; Nuxt provides `module + composable` (module registration plus composable auto-import).
  - Controlled mode: consumers pass `isDark` and `onChange` so veil-toggle animates only the transition and never owns or persists theme state.
  - Progressive enhancement: fall back to an instant theme switch when `document.startViewTransition` is unavailable or `prefers-reduced-motion: reduce` is set.
- Import paths used in adapter table and code samples: `veil-toggle/react`, `veil-toggle/vue`, `veil-toggle/svelte`, `veil-toggle/nuxt`, `veil-toggle/next`.
- All external URLs use exact IANA reserved root domains `https://example.com`, `https://example.org`, `https://example.net` or `mailto:` addresses. Centralise them in `src/lib/brand.ts` as exact root strings only:
  - `repoUrl = 'https://example.com'` and `npmUrl = 'https://example.com'`
  - `issuesUrl = 'https://example.org'` and `firstIssuesUrl = 'https://example.org'`
  - `docsUrl = 'https://example.net'`
  - Never append path segments, query strings or fragments to these URLs. External links open in a new tab with `target="_blank" rel="noreferrer"`.
- Clearly present `veil-toggle` in docs/footer copy as a fictional sample package: figures and dates are static sample values.

## Stack, assets and fonts

- React 19 + TypeScript + Vite with `base: './'` in `vite.config.ts`, output to `dist/`.
- Tailwind CSS v4 (`@tailwindcss/vite`) with theme tokens declared in `@theme` in `src/index.css`.
- `motion` (`motion/react`) genuinely used for UI motion (for example a reusable `Reveal` scroll-in component with `useReducedMotion` support).
- `lucide-react` for interface icons (Copy, Check, Sun, Moon, Play) plus original hand-drawn SVG artwork (brand glyph, favicon, 15 mask thumbnails, mock UI geometry and simplified monochrome framework marks).
- Fonts self-hosted locally via Fontsource npm packages:
  - `@fontsource-variable/public-sans` → CSS family `'Public Sans Variable'` (weights 100–900) for `--font-sans` and `--font-display`.
  - `@fontsource/space-mono` `400.css` and `700.css` → CSS family `'Space Mono'` for `--font-mono`.
  - No web-font CDN links and zero external font requests at runtime.
- `index.html` links its icon with `href="./favicon.svg"` and includes a descriptive `<title>`, meta description and `theme-color` (`#F4F6FB`). After build, `dist/index.html` references `./assets/...` bundles and `./favicon.svg`, and `dist/favicon.svg` exists.
- `public/favicon.svg` is an original cobalt/indigo aperture overlap mark on a deep indigo rounded square.

## Visual tokens

Declare clean `@theme` colour and font tokens (use semantic utility names built from them in JSX):

- Cool porcelain background: `#F4F6FB`
- White card surfaces: `#FFFFFF`
- Deep indigo-ink text: `#161B2E`
- Muted text: `#55607A`
- Hairline rules/borders: `#DCE2F0`
- Electric cobalt primary: `#3B5BFF` (hover `#2A46E0`; light tint fills via slash opacity `bg-cobalt/10`)
- Brand indigo: `#2D3580`
- Cyan accent: `#0891B2` on light surfaces, bright cyan `#67E8F9` on dark console surfaces
- Teal patch/success accent: `#0D9488`
- Dark console background: `#131829` (deeper inner surface `#0E1322`, console hairline `#263052`)
- Dark console text: `#E8ECF7` (muted console text around `#9AA6C7`)

Avoid the warm cream / terminal-green palette entirely. Use cool porcelain, indigo, cobalt and cyan.

## Page skeleton and sections

Use `<a className="skip-link" href="#main">Skip to content</a>` (visible on focus, offscreen otherwise) and `<main id="main">`. Wrap content in a centred `mx-auto max-w-7xl px-4 sm:px-6 lg:px-8` container.

### 1. Sticky header (`Header.tsx`, `id="top"`)

- Sticky top with white/95 background (`bg-white/95`), backdrop blur and bottom hairline border.
- Left brand link (`href="#top"`): custom `BrandGlyph` (two overlapping circles — one indigo `#2D3580`, one cobalt `#3B5BFF`, cyan `#67E8F9` intersection lens using an SVG `clipPath` with a `useId`-based unique id), bold sans wordmark `veil-toggle`, and mono version pill `v0.8.0`.
- Center nav (`hidden md:flex`) with five anchor links:
  - `Theater` → `#theater`
  - `Masks` → `#masks`
  - `Adapters` → `#adapters`
  - `Maintainers` → `#maintainers`
  - `Releases` → `#releases`
- Right CTA always visible: `Docs ↗` link to `docsUrl` (`https://example.net`) with `target="_blank" rel="noreferrer"` on cobalt fill. All five anchor target IDs exist on real `<section>` elements, and the header fits within 390px width without overflow.

### 2. Hero / Mask Theater (`#theater`)

Two-column split on desktop (`grid lg:grid-cols-12`, left `lg:col-span-5`, right `lg:col-span-7`, gap `gap-10 lg:gap-12`), with a subtle blueprint grid background.

Left dossier:
- Badge row: `MIT` pill (`bg-cobalt/10` background, cobalt text, mono), mono chip `0 dependencies`, mono chip `v0.8.0`.
- Compact multi-word `<h1>`: `Turn the lights. Keep the frame.` (cobalt period) with natural line breaking and classes along the lines of `font-sans text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.08]` — a single flowing statement, not stacked package-name blocks.
- Fresh pitch paragraph (2–3 sentences) covering the fifteen masks (circle, ripple, blinds, curtain, clock sweep, polygon and nine more), View Transition mask reveals over the previous theme, support across React / Vue / Svelte / Nuxt / Next.js and controlled mode leaving `isDark` state ownership with the user.
- Static copyable install command bar (`InstallCommand.tsx` using `CopyButton`):
  - Rounded-xl dark bar `bg-console` (`#131829`) with a small cyan `npm` label in mono, static command text `npm i veil-toggle` in Space Mono light text and a `Copy` button on the right.
  - `CopyButton` writes the exact text via `await navigator.clipboard.writeText(text)` inside `try/catch` (with a textarea fallback inside its own `try/catch`) and immediately switches its label to `Copied` with a check icon for ~1.8 seconds, exposed via `aria-live="polite"`. Clear the reset timer on unmount and before re-arming on re-click so rapid clicks never reset `Copied` early. Labels switch directly without character-by-character effects.
  - Small mono caption below: `ESM · TypeScript types included · View Transitions API (graceful instant fallback)`.
- Two CTA links: cobalt filled `Read the docs ↗` (`href={docsUrl}`, new tab) and bordered white `Explore all 15 masks` (`href="#masks"`).

Right column — interactive Mask Theater (`MaskTheater.tsx`):
- Self-contained dark console card (`bg-console`, rounded-2xl, hairline border, soft shadow):
  - Header bar: three muted indigo window dots, mono title `live mask preview · sandboxed card`, right live state pill showing `Light` or `Dark` (with `aria-live="polite"`).
  - Mock application viewport (`overflow-hidden`, fixed responsive height such as `h-56 sm:h-64`): a stylised workspace/analytics card rendered in light or dark theme via local state classes, containing a narrow sidebar with bars, a `Theme rollout` mini heading with paragraph skeleton bars, an in-card theme toggle button (sun/moon icon + sliding knob), two metric blocks (`Masks` `15`, `Adapters` `5`) with progress tracks and a 7-bar mini bar chart.
  - Theme transitions are simulated inside ONLY this viewport: clicking the in-card switch (`aria-label="Toggle mock card theme"`) or `Run transition` (`aria-label="Run selected mask transition"`) sets `nextTheme` to the opposite of the current visual theme, increments a `runId` counter and mounts an absolutely positioned overlay (`pointer-events-none`, `aria-hidden="true"`, `key={runId}`) rendering the new theme UI revealed through a CSS animation matching the selected mask (~650 ms via `@keyframes` `clip-path`, slice `clip-path` animations or conic-gradient mask for clock sweep). Implement distinct deterministic animations for all 15 masks (circle expansion, stepped ripple rings, 6 vertical blind slats, centre-out curtain, clockwise conic sweep, hexagon polygon, diagonal wedge, 8-sided iris, 4×4 checker tiles opening from centres, rotating/scaling cross, bottom-left wave arc, spinning star burst, hourglass waist morph, 5-row staircase slide-in reveal, diamond lattice expansion).
  - Overlay cleanup: commit `mockTheme = nextTheme` and clear overlay state on animation end (for single-layer masks) and via a cleaned-up `setTimeout` safety timer (~`durationMs + 25` ms) so rapid clicks restart cleanly without stuck layers and unmount always clears timers. Track the latest animation in a ref so rapid triggers compute the next target from the in-flight visual theme.
  - Reduced motion: read `window.matchMedia('(prefers-reduced-motion: reduce)')` reactively (`useSyncExternalStore`); when enabled, toggle `mockTheme` immediately with NO overlay rendered at all. Add a CSS reduced-motion block that keeps `.reveal` at `opacity: 1` and disables smooth scroll and mask overlay animations.
  - Below viewport: 6 quick selector chips `Circle`, `Ripple`, `Blinds`, `Curtain`, `Clock`, `Polygon` (keys `CIRCLE`, `RIPPLE`, `BLINDS`, `CURTAIN`, `CLOCK_SWEEP`, `POLYGON`) with `aria-pressed` and cobalt fill/ring on the active chip, plus the `Run transition` button. Selected mask key state lives in `Home.tsx` and is passed to both theater and atlas.
  - Bottom mono readout bar updating live with the selected mask: `ThemeAnimationType.{MASK_KEY} · 750 ms · reverse: 'auto'`.

### 3. Mask Atlas (`#masks`, `MaskAtlas.tsx`)

- Mono eyebrow `01 · MASK CATALOGUE`, heading `Fifteen shapes, one API.`, subline `Pick a tile to load it into the live theater above.`
- Filter pill row with `aria-pressed` buttons: `All (15)` plus family filters `Geometric`, `Radial` and `Mechanical`, filtering `familyFilter` state immediately.
- Exact 15 masks with uppercase snake-case `ThemeAnimationType` keys, human names and family membership:

  | Key (`ThemeAnimationType.*`) | Name | Family |
  | --- | --- | --- |
  | `CIRCLE` | `Circle` | `Radial` |
  | `RIPPLE` | `Ripple` | `Radial` |
  | `BLINDS` | `Blinds` | `Mechanical` |
  | `CURTAIN` | `Curtain` | `Mechanical` |
  | `CLOCK_SWEEP` | `Clock` | `Mechanical` |
  | `POLYGON` | `Polygon` | `Geometric` |
  | `DIAGONAL` | `Diagonal` | `Geometric` |
  | `IRIS` | `Iris` | `Radial` |
  | `CHECKER` | `Checker` | `Geometric` |
  | `CROSS` | `Cross` | `Geometric` |
  | `WAVE` | `Wave` | `Radial` |
  | `BURST` | `Burst` | `Radial` |
  | `HOURGLASS` | `Hourglass` | `Mechanical` |
  | `STAIRCASE` | `Staircase` | `Mechanical` |
  | `LATTICE` | `Lattice` | `Radial` |

- Responsive grid `grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4`: each tile is a `<button type="button" aria-pressed={selected}>` with a distinct original inline SVG geometric thumbnail for that mask, human mask name, mono constant key and a `Load in theater` label visible on active and on hover/focus. Active tile has a cobalt border/ring.
- Clicking a tile sets the lifted `selectedKey` and smoothly scrolls to the theater via `document.getElementById('theater')?.scrollIntoView({ behavior: prefersReducedMotionNow() ? 'auto' : 'smooth' })` guarded in `try/catch`.

### 4. Adapter Matrix and Code Lab (`#adapters`)

Two-column layout (`lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]` or `lg:grid-cols-12` equivalent, with `min-w-0` on grid items so content never forces grid tracks wider than the viewport):

Left — `AdapterMatrix.tsx`:
- Semantic `<table>` inside `overflow-x-auto max-w-full` wrapper with columns `Framework`, `Import`, `Primitive`, `Controlled` and 5 exact rows:
  - React | `veil-toggle/react` | `useThemeAnimation` | `Yes` (check icon + text)
  - Vue | `veil-toggle/vue` | `useThemeAnimation` | `Yes`
  - Svelte | `veil-toggle/svelte` | `themeAnimation` | `Yes`
  - Nuxt | `veil-toggle/nuxt` | `module + composable` | `Yes`
  - Next.js | `veil-toggle/next` | `useThemeAnimation` | `Yes`
- Mono note under table: `All adapters fall back to an instant theme switch when document.startViewTransition is unavailable.`
- Small controlled-mode callout card explaining `isDark` and `onChange` integration with external theme managers.

Right — `CodeLab.tsx`:
- Dark console card (`bg-console text-mist rounded-xl`) driven by the external `useCodeTab` store (`src/store/codeTab.ts` using `useSyncExternalStore` for `react | vue | svelte | nuxt | next`).
- Accessible tabs (`TabSwitch.tsx`) with `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls="code-sample"`, roving `tabIndex` and ArrowLeft/ArrowRight/Home/End keyboard navigation; matching `<div id="code-sample" role="tabpanel" aria-labelledby={`tab-${lang}`}>` panel.
- Syntax-coloured snippets stored in `src/content.ts` as `CodeLine` / `Token` arrays using `TokenKind` values `'kw' | 'str' | 'fn' | 'num' | 'com' | 'pln'` rendered by `CodeLine.tsx` into static `<span className="tok-...">` elements. Each sample imports from its matching subpath (`veil-toggle/react`, `veil-toggle/vue`, `veil-toggle/svelte`, `veil-toggle/nuxt`, `veil-toggle/next` respectively) and uses `useThemeAnimation` (or `themeAnimation` in Svelte) and `ThemeAnimationType`. The component renders complete highlighted lines immediately on load and on tab switch.
- `Copy code` button on the right of the tab header copies the plain-text active snippet (each line's token texts joined, lines joined with `\n`) using `CopyButton` / `navigator.clipboard.writeText` in `try/catch` and displays `Copied` feedback.

### 5. Maintainers and Docs (`#maintainers`)

Clean two-column editorial pair (`lg:grid-cols-12`, left `lg:col-span-7`, right `lg:col-span-5`), text-only presentation:

Left — `MaintainerTable.tsx`:
- Semantic typographic table with hairline dividers and columns `Maintainer`, `Focus area`, `Availability / role`:
  - `Alex Rowan` | `Core hook & controlled mode` | `Core maintainer`
  - `Mina Okafor` | `Svelte & Nuxt adapters` | `Framework lead`
  - `Theo Lindqvist` | `View Transition edge cases` | `Browser compat`
  - `June Park` | `Docs, recipes & examples` | `Documentation`
- Small mono handle links (`@alexrowan`, etc.) pointing to `issuesUrl` (`https://example.org` root) and clean pill text badges for roles.

Right — `DocsPath.tsx`:
- White bordered card with mono label `DOCUMENTATION MAP` and five numbered rows (each an `<a href={docsUrl} target="_blank" rel="noreferrer">` to `https://example.net`) showing index, fresh title, mono minutes badge and hover arrow `↗`:
  - `01` `Quickstart & first mask` `4 min`
  - `02` `Anatomy of the 15 masks` `6 min`
  - `03` `Controlled mode & state ownership` `3 min`
  - `04` `Adapters across five frameworks` `5 min`
  - `05` `SSR fallbacks & reduced motion` `7 min`

### 6. Releases Timeline (`#releases`, `ReleaseTimeline.tsx`)

- Mono eyebrow `03 · RELEASES`, title `Changelog without the drama.`, `aria-pressed` filter pills `All` / `Minor` / `Patch` backed by `useState` and a visible count (`{shown} of 4 entries`).
- Four entries with static date strings:
  - `v0.8.0` (`minor`, `Feb 2027`) — `reverse: 'auto'` across all fifteen masks and interrupt-safe reveal cancellation.
  - `v0.7.0` (`minor`, `Dec 2026`) — Nuxt auto-import module and patient controlled-mode sync (`isDark` / `onChange`).
  - `v0.6.2` (`patch`, `Nov 2026`) — rapid-toggle cleanup so interrupted masks never stay half-open.
  - `v0.6.1` (`patch`, `Oct 2026`) — SSR guard for `document.startViewTransition` and reduced-motion fallback.
- Render every filtered entry directly in a vertical timeline (`border-l` hairline rail with left-positioned node dots: cobalt for `minor`, teal for `patch`), showing mono version badge, `Minor` / `Patch` kind pill, date tag, `<h3>` summary and `<p>` body (plain strings).
- Closing mono line linking to `repoUrl` (`https://example.com` root): `Full release notes in repository ↗`.

### 7. Footer (`Footer.tsx`)

- Dark indigo footer (`bg-console text-mist`, `#131829` / `#E8ECF7`).
- Top row: `BrandGlyph` + `veil-toggle` wordmark + tagline `Theme switching, choreographed.` and link row (`Repository` → `repoUrl`, `Issues` → `issuesUrl`, `Docs` → `docsUrl`, all IANA roots in new tabs).
- Bottom hairline row: `MIT license · © The veil-toggle contributors · Fictional sample package` on the left and `Sample figures throughout` on the right.

## Tailwind canonical utility rules

- Use canonical numeric spacing utilities instead of integer-px arbitrary values: `w-px` or `w-0.5` (not `w-[1px]` or `w-[2px]`), `h-1` (not `h-[4px]`), `max-w-7xl` (not `max-w-[1240px]`), `p-0.5` (not `p-[2px]`), `top-2.5` (not `top-[10px]`).
- Use slash opacity with integers (`bg-white/6`, `bg-cobalt/10`, not `/[0.06]`), numeric rotation/scale/z-index (`rotate-45`, `scale-98`, `z-50`, not `rotate-[45deg]` or `z-[50]`).
- Reserve brackets for values without exact utilities: colours (`bg-[#...]`), font sizes (`text-[52px]`, `text-[11px]`), leading (`leading-[1.08]`), grid templates (`grid-cols-[1fr_1.15fr]`) and shadows (`shadow-[0_28px_64px_-36px_#161B2E59]` with underscores).

## Accessibility and reduced motion

- Skip link visible on focus targeting `#main`; keyboard-visible focus outlines (cobalt on light surfaces, bright cyan on `.console-surface` dark cards).
- Proper semantic headings, tables with `scope` attributes, ARIA tabs pattern for the code lab, `aria-pressed` on toggle/filter chips and mask tiles, `aria-live="polite"` on copy feedback, theme state pill and filter counts.
- Overlays in the theater are `pointer-events-none` and `aria-hidden="true"` with non-interactive controls so screen readers and clicks only reach the committed base card.
- Under `prefers-reduced-motion: reduce`, theme changes in the theater switch immediately without an overlay, reveal elements are immediately opaque and scrolling is instant.

## Acceptance criteria

- [ ] `npm run build` in the item folder succeeds (`tsc --noEmit && vite build` exit 0); `dist/index.html` has non-empty `<title>` and meta description, `href="./favicon.svg"`, relative `./assets/` paths, and emitted `.woff2` files only for Public Sans Variable and Space Mono.
- [ ] Tailwind canonical class scanner reports zero issues; no integer-px spacing brackets or decimal slash opacities.
- [ ] At 1440px, 768px and 390px viewports there is zero page-level horizontal overflow and zero console errors or uncaught page errors.
- [ ] All five section anchors `#theater`, `#masks`, `#adapters`, `#maintainers`, `#releases` plus `#main` and `#top` exist and header anchors resolve.
- [ ] Mask Theater: clicking the in-card toggle or `Run transition` animates a mask overlay and settles on the opposite `mockTheme` (`Light` ↔ `Dark`) with overlay elements removed from the DOM after completion; rapid consecutive clicks also settle cleanly; under `prefers-reduced-motion: reduce` the theme switches immediately with no overlay mounted.
- [ ] Theater quick chips and atlas tiles update the shared selected mask and the readout text `ThemeAnimationType.{KEY} · 750 ms · reverse: 'auto'`; clicking an atlas tile scrolls to `#theater`.
- [ ] Atlas `All (15)` / `Geometric` / `Radial` / `Mechanical` filters show 15 / 4 / 6 / 5 tiles respectively and update `aria-pressed`.
- [ ] Adapter code tabs switch snippets through `useCodeTab` with `aria-selected` updated and complete highlighted lines rendered immediately; importing paths match `veil-toggle/<framework>`.
- [ ] Copy install button writes exact string `npm i veil-toggle` to the clipboard and shows `Copied`; `Copy code` button writes the exact active snippet plain text to the clipboard and shows `Copied`.
- [ ] Release filters `All` / `Minor` / `Patch` show 4 / 2 / 2 entries with updated counts (`4 of 4 entries`, etc.) and `v0.8.0` is present in `All`.
- [ ] Every external `href` in rendered DOM is an exact IANA root (`https://example.com`, `https://example.org`, `https://example.net`) or internal `#...` anchor; page makes zero external network requests on load or interaction.
