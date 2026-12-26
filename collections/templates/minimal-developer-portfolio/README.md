# rowanmercer — Full-Stack Developer Portfolio

A gallery-grade editorial single-page portfolio for a full-stack developer who works across
interfaces, services and command-line tools. Instead of a narrow centered column, it uses a wide
`max-w-6xl` 12-column editorial grid, terracotta and olive accents on warm mineral stone, large
Instrument Serif headings paired with Onest body copy, and an interactive master-detail work
showcase with custom SVG architecture schematics. Both light and dark themes are first-class.

## Fictional persona and sample content

- The developer identity is fictional: `rowanmercer`, wordmark `rowanmercer.dev`, handle
  `@rowanmercer`, email `rowan@example.com` (`mailto:rowan@example.com`), avatar
  `public/images/avatar.svg` (an original code-drawn terminal-prompt monogram SVG).
- Projects (`ledgerline`, `hookridge`, `canopy-kit`, `fern-build`), open-source repositories
  (`patchbay`, `keyring-tui`, `sqlite-cron`) and notes are sample concepts written for layout
  preview. Star counts are sample figures labelled `(sample star counts)` on the page, and note
  read times are static estimates.
- Every external link uses an IANA-reserved root URL with no subpath — exact `https://example.com`,
  `https://example.org` or `https://example.net` — or `mailto:rowan@example.com`. Internal links are
  section anchors (`#work`, `#oss`, `#writing`, `#contact`, `#main`, `#top`) whose target IDs all
  exist on the page. Replace `src/content.ts` with your own details before publishing real work.

## Run and build

Requires Node.js 20.19+ (or 22.12+) and npm. Run commands from the item directory:

```bash
cd collections/templates/minimal-developer-portfolio
npm install
npm run dev       # local Vite dev server
npm run build     # tsc --noEmit && vite build -> dist/
npm run preview   # serve the built dist/ locally
```

`vite.config.ts` sets `base: './'`, so `dist/index.html` references hashed JS and CSS bundles via
relative `./assets/` paths, fonts are emitted as local `.woff2` files in `dist/assets/`, the favicon
is `./favicon.svg`, and `public/images/avatar.svg` is copied verbatim to `dist/images/avatar.svg`
and referenced at runtime as `./images/avatar.svg`. No `dist/` or `node_modules/` files belong in
version control.

## Page structure and interactions

| Section | Contents | Interactions |
| --- | --- | --- |
| Skip link | Visually hidden "Skip to content" anchor (`#main`) | Appears fixed at the top-left on keyboard focus |
| Header | Sticky translucent bar with bottom hairline and backdrop blur: terracotta square + `rowanmercer.dev` wordmark (`#top`), `PORTFOLIO · v2` mono badge, nav links (`Work` `#work`, `Open source` `#oss`, `Notes` `#writing`, `Contact` `#contact`), `ThemeToggle` | Desktop single-row layout from `md`; below `md` the nav wraps cleanly onto a second hairline-separated row so 390px and 320px never overflow horizontally. Links grow a terracotta underline on hover/focus |
| Hero (`#top` target on page wrapper) | Asymmetric `lg:grid-cols-12` layout: left `lg:col-span-7` has olive-dot availability pill, `rowanmercer · Full-Stack Developer` mono overline, Instrument Serif `h1` ("Building calm, *durable* web systems." with italic terracotta emphasis), fresh first-person bio (`intro.bio`), primary terracotta CTA "See selected work" (`#work`) and outlined mail icon CTA (`mailto:rowan@example.com`), plus a 3-cell mono spec strip with hairline dividers (index + label on line 1, stack line below) | Left column settles once on view via `Reveal`; primary CTA hover darkens (`hover:bg-accent-hover`), buttons have 44px minimum touch height and visible focus rings. Spec strip stacks on mobile and becomes 3 hairline-divided columns on `sm+` |
| Identity plate + Currently card (right `lg:col-span-5`) | Layered plate with an offset terracotta hairline frame, four SVG crosshair registration marks, and a warm `#FAF8F3` inner mat in both themes framing `intro.portrait` (`./images/avatar.svg`) at 180–224px; mono caption row `FIG. 01 · OPERATOR MARK` + `@rowanmercer`. Directly beneath, slightly overlapping, a compact bordered card with terracotta `CURRENTLY` label and `now.line` | Avatar uses `<img src="./images/avatar.svg">` (`intro.portrait`); warm mat keeps the monogram's light ground crisp against dark surfaces |
| Selected Work (`#work`) | `01 / SELECTED WORK` marker, serif subheading "Four systems built end to end.", and a master-detail container (`lg:grid-cols-[300px_minmax(0,1fr)]`). Left pane: 4 selector buttons showing mono `01`–`04`, project title and stack hint. Right pane: live detail panel (`aria-live="polite"`) with category tag, serif project title, three-sentence description, stack chips (`TagList`), custom inline SVG system-flow diagram, `Role:` line and "Open project" button | Selector controls are native `<button type="button" aria-pressed>` elements (4th button etc. toggle state `useState`, default `0` selects `ledgerline`). On mobile the selector is a 2×2 button grid above the detail panel. Clicking a selector swaps detail text, tags, link and diagram with a short `motion` fade/rise (skipped under reduced motion). "Open project" opens `project.href` (`https://example.com`) in a new tab (`target="_blank" rel="noreferrer"`) with an `sr-only` new-window note |
| Open Source (`#oss`) + Notes (`#writing`) | Shared `lg:grid-cols-2` wrapper in `Home.tsx`. Left (`OpenSource`): `02 / OPEN SOURCE` with `(sample star counts)` meta, serif subheading and 3 bordered surface repo cards (mono name, blurb, TypeScript dot, star count with Lucide `Star`). Right (`Writing`): `03 / NOTES`, serif subheading and a hairline-separated numbered reading index (`01`/`02`/`03` mono numerals, `text-xl` Instrument Serif titles, 1–2 line descriptions, right-aligned mono read-time `8 min ↗` links) | Repo cards lift slightly and brighten their border to terracotta on hover; all three link to `https://example.org`. Note rows highlight titles and read times in terracotta on hover; all three link to `https://example.com` (no `#` dead links) in a new tab with `sr-only` new-window labels |
| Contact (`#contact`) | Full-width framed band on tint surface with terracotta top bar: `04 / CONTACT` mono marker, large Instrument Serif heading (`now.heading`), one-line invitation (`now.closing`) and 3 bordered contact link buttons from `now.contacts` with Lucide icons (`Mail`, `AtSign`, `Rss`) | `rowan@example.com` uses `mailto:`; `@rowanmercer` (`https://example.net`) and `blog feed` (`https://example.com`) open in a new tab with `rel="noreferrer"` and `sr-only` new-window notes |
| Footer | Border-top bar with `footer.line` ("© rowanmercer · Built with React, TypeScript and semantic HTML.") left and `footer.note` ("Remote · Light/dark theme saved in this browser") right | Static; flex-wraps cleanly on narrow screens; no attribution or credit links |

### Content model (`src/content.ts`)

All copy, tags, links and URLs live in typed exports so the page can be re-skinned or personalized
without editing components:

- `header`: `wordmark`, `href`, `badge`, `nav` array.
- `intro`: `portrait` (`./images/avatar.svg`), `portraitAlt`, `name`, `role`, `handle`, `overline`,
  `availability`, `headlineStart`/`headlineAccent`/`headlineEnd`, `bio`, `primaryCta`,
  `secondaryCta`, `specs` (3 items), `plateCaption`.
- `projects`: `id` (`'work'`), `index`, `label`, `heading`, `hint`, and `items` — four objects with
  `id` (`'ledgerline' | 'hookridge' | 'canopy-kit' | 'fern-build'`), `category`, `title`,
  `stackHint`, `description`, `tags`, `role`, `href`, `diagramLabel` (accessible SVG description).
- `oss`: `id` (`'oss'`), `index`, `label`, `caption`, `heading`, `repos` (3 items).
- `writing`: `id` (`'writing'`), `index`, `label`, `heading`, `items` (3 items).
- `now`: `id` (`'contact'`), `index`, `label` (`'CURRENTLY'`), `line` (hero Currently card),
  `heading`, `closing`, `contacts` (3 items used in the Contact band).
- `footer`: `line`, `note` — no `credit` field.

`ProjectDiagram.tsx` maps each `Project.id` to one of four hand-drawn inline SVG diagrams sharing a
`560×240` `viewBox`, unique SVG marker IDs, `role="img"`, `<title>` and `aria-label`:

1. `ledgerline`: terminal CLI input → SQLite cylinder journal → CSV and closeout report cards.
2. `hookridge`: HTTP POST intake → idempotency key check → three parallel retry queue lanes →
   three downstream service blocks, with a dashed olive exponential-backoff loop arrow.
3. `canopy-kit`: bottom design-token bar → parallel React and Vue primitive cards → top olive
   verification bar with Keyboard, ARIA and Focus check badges.
4. `fern-build`: stacked Markdown source files → incremental build DAG node (one changed module
   highlighted) → static HTML page cards plus a local search index node.

## Theme system and persistence

- `src/lib/theme.ts` exports `getTheme`, `applyTheme` and `persistTheme` and defines
  `STORAGE_KEY = 'rowanmercer:theme'`. Both `localStorage.getItem` and `localStorage.setItem` are
  wrapped in their own `try { ... } catch { ... }` blocks, so private mode or blocked storage never
  throws; the theme choice still applies in memory for the current page view.
- `getTheme()` returns stored `'light'`/`'dark'` when valid and otherwise falls back to
  `window.matchMedia('(prefers-color-scheme: dark)')`.
- `applyTheme(theme)` toggles `.dark` on `document.documentElement` and updates
  `<meta name="theme-color" id="theme-meta">` to `#161917` (dark) or `#F3EFE7` (light).
- `src/store/theme.ts` wraps those helpers in a `useSyncExternalStore` external store (`useTheme`,
  `setTheme`, `toggleTheme`) so the toggle button stays in sync without a context provider.
- `index.html` contains an inline pre-paint script reading `localStorage.getItem('rowanmercer:theme')`
  inside `try { ... } catch (e) { ... }`, falling back to `prefers-color-scheme`, applying `.dark`
  and setting `#theme-meta` before first paint to prevent a theme flash. Its storage key is scoped
  to this persona so multiple demos on one origin do not collide.

## Palette and typography

Colors are defined as CSS custom properties on `:root` and `.dark` and mapped to semantic Tailwind
v4 tokens via `@theme inline` (`--color-canvas: var(--c-bg)`, etc.), so `bg-canvas`, `bg-surface`,
`bg-tint`, `text-ink`, `text-muted`, `border-line`, `bg-accent`, `text-accent`, `bg-olive`,
`fill-accent`, `stroke-line` and their slash-opacity variants (`bg-canvas/85`, `bg-accent/10`)
adapt automatically when `.dark` flips on `<html>`. `@custom-variant dark` is also configured for
explicit `dark:` utilities. Full asset licences and sources are listed in [ASSETS.md](./ASSETS.md).

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `canvas` (`--c-bg`) | `#F3EFE7` | `#161917` | Page background, diagram mat background |
| `surface` (`--c-surface`) | `#FAF8F3` | `#1F2420` | Cards, identity plate, buttons |
| `tint` (`--c-tint`) | `#EAE5DA` | `#283029` | Selector column, tag chips, contact band, diagram fills |
| `ink` (`--c-ink`) | `#1D211E` | `#EDE9DF` | Primary text, diagram outlines and labels |
| `muted` (`--c-muted`) | `#5B615A` | `#A5ABA2` | Secondary text and captions |
| `line` (`--c-line`) | `#D8D2C5` | `#363D36` | Hairlines and card borders |
| `accent` (`--c-accent`) | `#B84A28` | `#E56B44` | Terracotta primary accent, focus ring, active selectors |
| `accent-hover` (`--c-accent-hover`) | `#983A1D` | `#EE7D58` | Filled button hover background |
| `on-accent` (`--c-on-accent`) | `#FFFFFF` | `#1D211E` | Readable text on filled terracotta buttons in each theme |
| `olive` (`--c-olive`) | `#4E6E53` | `#8DB28F` | Availability dot, secondary accents, diagram lanes |

The avatar's inner mat intentionally stays `#FAF8F3` (`bg-[#FAF8F3]`) in both themes to match the
`#FBFAF7` ground of `public/images/avatar.svg`. Repo language dots keep the TypeScript color
`#3178c6` from `src/content.ts`.

Fonts (imported in `src/fonts.ts` and mapped in `@theme`):

- Display / serif (`font-serif`, `font-display`): `'Instrument Serif'` from
  `@fontsource/instrument-serif` (`400.css` and `400-italic.css`, weight 400 normal and italic) —
  used for the hero `h1`, section subheadings, project titles and note titles.
- Body sans (`font-sans`): `'Onest Variable'` from `@fontsource-variable/onest` (variable weight
  100–900) — used for UI labels, descriptions and buttons.
- Mono (`font-mono`): system stack `ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', monospace`
  — no third font download; used for indices, badges, captions, tags and code-like metadata.

Stack: Vite 8, React 19, TypeScript (strict), Tailwind CSS 4 via `@tailwindcss/vite`, `motion`
(`motion/react` for `Reveal` and the selected-project detail transition) and `lucide-react`.

## Module map

| File | Responsibility |
| --- | --- |
| `index.html` | Document metadata, `./favicon.svg`, `#theme-meta`, inline pre-paint theme script |
| `src/main.tsx` | React 19 root; imports `./fonts` and `./index.css` and renders `Home` |
| `src/fonts.ts` | Fontsource imports for Instrument Serif 400/italic and Onest Variable |
| `src/index.css` | Palette custom properties, `@theme inline` color tokens, `@theme` font/ease tokens, base styles, `.link-draw`, reduced-motion overrides |
| `src/content.ts` | All typed copy, links and sample data (no illustration or attribution fields) |
| `src/lib/theme.ts` | `getTheme`, `applyTheme`, `persistTheme` with `try/catch` storage |
| `src/store/theme.ts` | `useSyncExternalStore` theme store (`useTheme`, `toggleTheme`, `setTheme`) |
| `src/pages/Home.tsx` | Skip link, sticky header, `max-w-6xl` main container (`Hero`, `Projects`, paired `OpenSource` + `Writing` grid, `Contact`), `Footer` |
| `src/components/Header.tsx` | Sticky blurred header with wordmark, badge, section nav and toggle |
| `src/components/ThemeToggle.tsx` | 44px Sun/Moon crossfade button (`aria-label` `Switch to dark theme` / `Switch to light theme`) |
| `src/components/Hero.tsx` | Asymmetric 12-column hero, identity plate with crosshairs and avatar mat, Currently card |
| `src/components/Projects.tsx` | Master-detail switcher with `aria-pressed` buttons, `aria-live="polite"` detail panel and project CTA |
| `src/components/ProjectDiagram.tsx` | Four per-project geometric inline SVG architecture diagrams |
| `src/components/OpenSource.tsx` | Left column of paired grid: three repo cards |
| `src/components/Writing.tsx` | Right column of paired grid: numbered notes index |
| `src/components/Contact.tsx` | `#contact` callout band and three contact link buttons |
| `src/components/Footer.tsx` | Bottom footer bar |
| `src/components/Reveal.tsx` | `motion` scroll-reveal wrapper that renders a plain visible `div` when `useReducedMotion()` is true |
| `src/components/SectionLabel.tsx` | Mono numbered section eyebrow (`01 / SELECTED WORK`) with optional meta and hairline |
| `src/components/TagList.tsx` | Bordered mono technology chips |
| `public/images/avatar.svg` | Original terminal-prompt monogram avatar SVG |
| `public/favicon.svg` | Original terracotta/stone geometric monogram favicon |

## Accessibility, responsiveness and reduced motion

- Semantic landmarks (`header`, `nav` with `aria-label`, `main id="main"`, labelled `section`s,
  `footer`), skip link to `#main`, and a clean heading outline (one `h1`, section `h2`s, item `h3`s).
- All interactive controls are native `<a>` or `<button>` elements with a global `:focus-visible`
  2px terracotta outline and 3px offset. The theme toggle is `size-11` (44×44px) and CTA buttons
  have `min-h-11`.
- Project selector buttons use `aria-pressed`; the detail wrapper uses `aria-live="polite"`;
  decorative marks are `aria-hidden="true"`; external new-tab links carry `sr-only` notes; SVG
  diagrams expose `role="img"` and accessible titles/labels.
- Reduced motion: `useReducedMotion()` makes `Reveal` render static content immediately and sets
  `initial={false}` on the project detail transition; `@media (prefers-reduced-motion: reduce)`
  disables smooth scrolling, transitions and animations in CSS. Nothing blinks or loops.
- Overflow safety: containers use `max-w-6xl mx-auto px-4 sm:px-6 lg:px-8`, grid children use
  `min-w-0`, long mono strings use `break-words`/`break-all`, chip and CTA rows `flex-wrap`, and SVG
  diagrams use `w-full h-auto max-w-full` with `viewBox="0 0 560 240"`.

## Known limits

- Persona, projects, repositories, star counts and note read times are fictional sample data; there
  is no live GitHub or analytics fetch.
- Outbound links are IANA placeholder roots (`https://example.com`, `https://example.org`,
  `https://example.net`) — replace them in `src/content.ts` before real use.
- Theme preference is stored only in the browser's `localStorage` under `rowanmercer:theme` and is
  subject to browser privacy settings; when storage is blocked the selection lasts for the current
  page view only.
- Static single page with no router, backend, forms backend, cookies, analytics or external
  network requests at runtime.
- Architecture diagrams are schematic illustrations of the sample concepts, not live telemetry.

## Build history

- **2026-12-21 — initial draft**: generated from a third-party VibeFather CC BY-NC template prompt
  (`https://vibefather.ai/t/minimal-developer-portfolio`). That prompt is not committed here because
  its licence does not permit redistribution and the repository's
  [licensing policy](../../../docs/licensing.md) forbids committing it. The item initially declared
  `source.type: "inspired-by"` and used a narrow single-column layout with a blinking-caret intro,
  four project rows, a night-desk illustration, and a third-party attribution credit link in the
  footer. `prompt.md` was originally reconstructed after acceptance.
- **2026-12-26 (earlier pass) — fictional persona & placeholder links**: first compliance pass
  replaced the real maintainer identity with the fictional persona `rowanmercer`, replaced a
  personal photo with the original code-drawn `public/images/avatar.svg` SVG avatar, and moved
  external links to IANA-reserved root domains while keeping the original page skeleton, night-desk
  illustration, caret intro and third-party attribution credit link at that stage.
- **2026-12-26 — pure-original rebuild**: rebuilt from a self-written original brief
  (`source.type: "original"`) keeping the `rowanmercer` fictional identity, `avatar.svg` and IANA
  links, replacing the narrow layout, blinking-caret intro, four static project rows and night-desk
  illustration with a wide editorial grid hero with avatar identity plate and currently card,
  interactive master-detail project showcase with per-project SVG diagrams, paired
  open-source/numbered notes grid and terracotta/olive dual-theme system with Instrument Serif +
  Onest typography; removed `footer.credit` and the footer attribution link; `prompt.md` rewritten
  from scratch and `preview.webp` regenerated.
