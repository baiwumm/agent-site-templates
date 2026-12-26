# Build brief — rowanmercer Systems & Interfaces Portfolio

Build a single-page developer portfolio in Vite 8 + React 19 + TypeScript (strict) + Tailwind CSS 4
(via `@tailwindcss/vite`) + `motion` (`motion/react`), with `lucide-react` icons. The page is a wide,
gallery-grade editorial layout on a `max-w-6xl` (1152px) container: terracotta and olive accents on
warm mineral stone in light mode, and deep charcoal-olive in dark mode.

## Persona, links and content safety

- Fictional persona: developer name `rowanmercer`, wordmark `rowanmercer.dev`, handle
  `@rowanmercer`, email `rowan@example.com`. Never use a real maintainer's name or personal links.
- Avatar: `./images/avatar.svg` (an original code-drawn terminal-prompt monogram SVG stored at
  `public/images/avatar.svg` with a `#FBFAF7` ground, ink chevron and orange underscore; keep this
  file unchanged). Display it with `<img src={intro.portrait} alt="..." />` on a warm `#FAF8F3` inner
  mat in both light and dark themes so its light background reads intentionally.
- Outbound links: every external URL in `src/content.ts` and components must be an exact
  IANA-reserved root URL — `https://example.com`, `https://example.org` or `https://example.net`
  (no subpaths) — or `mailto:` (specifically `mailto:rowan@example.com`). Never use placeholder
  hash-only link targets with no element behind them. Internal navigation uses section anchors (`#work`, `#oss`, `#writing`,
  `#contact`, `#main`, `#top`) and every referenced `id` must exist in the rendered DOM.

## Stack and project structure

- Vite with `base: './'` in `vite.config.ts` so the built site works from any sub-path. Production
  build script: `tsc --noEmit && vite build` outputting to `dist/` (no source maps). TypeScript
  strict mode with `noUnusedLocals` and `verbatimModuleSyntax` enabled.
- Tailwind CSS 4 CSS-first config in `src/index.css`, plus class-based dark variant
  `@custom-variant dark (&:where(.dark, .dark *));`. Theme colors live in CSS custom properties on
  `:root` and `.dark` mapped through `@theme inline` so semantic utilities adapt automatically.
- `src/content.ts` holds all typed strings, tags, links and sample data keyed by section (`header`,
  `intro`, `projects`, `oss`, `writing`, `now`, `footer`). Components hold no hardcoded marketing
  copy and no credit/attribution object.
- Fonts self-hosted through Fontsource and imported in `src/fonts.ts` (imported by `src/main.tsx`
  before `./index.css`). `lucide-react` icons at stroke width 1.75–2. No CDN links, no external font
  or image requests at runtime, no analytics, no tracking scripts, no API calls.

## Palette and theming tokens

Define raw custom properties in `:root` and `.dark` and map them in `@theme inline` to Tailwind
color tokens (`--color-canvas: var(--c-bg)` etc.) so utilities like `bg-canvas`, `bg-surface`,
`bg-tint`, `text-ink`, `text-muted`, `border-line`, `bg-accent`, `text-accent`, `bg-olive`,
`text-on-accent`, `fill-accent` and `stroke-line` switch cleanly when `.dark` is toggled on `<html>`.

| Token | Light (`:root`) | Dark (`.dark`) | Usage |
| --- | --- | --- | --- |
| canvas (`--c-bg` / `canvas`) | `#F3EFE7` | `#161917` | Page canvas, translucent header base, diagram background |
| surface (`--c-surface` / `surface`) | `#FAF8F3` | `#1F2420` | Cards, identity plate, outlined buttons |
| tint (`--c-tint` / `tint`) | `#EAE5DA` | `#283029` | Selector rail, chips, contact band, diagram fills |
| ink (`--c-ink` / `ink`) | `#1D211E` | `#EDE9DF` | Primary text, icon and diagram strokes |
| muted (`--c-muted` / `muted`) | `#5B615A` | `#A5ABA2` | Descriptions, captions, mono metadata |
| line (`--c-line` / `line`) | `#D8D2C5` | `#363D36` | Hairline borders and dividers |
| accent (`--c-accent` / `accent`) | `#B84A28` | `#E56B44` | Terracotta primary accent and focus outline |
| accent-hover (`--c-accent-hover` / `accent-hover`) | `#983A1D` | `#EE7D58` | Filled primary button hover state |
| on-accent (`--c-on-accent` / `on-accent`) | `#FFFFFF` | `#1D211E` | High-contrast text on filled terracotta buttons |
| olive (`--c-olive` / `olive`) | `#4E6E53` | `#8DB28F` | Status dot, secondary accents, SVG accents |

Also set `body` background/color from `var(--c-bg)`/`var(--c-ink)` with a 220ms color transition,
and `::selection` using a subtle accent mix.

## Typography

- Serif display (`--font-serif` and `--font-display`): `'Instrument Serif'`, Georgia, serif.
  Install `@fontsource/instrument-serif` and import `@fontsource/instrument-serif/400.css` and
  `@fontsource/instrument-serif/400-italic.css` in `src/fonts.ts` (CSS family `'Instrument Serif'`,
  weight 400 only — never fake bold on serif headings). Use for hero `h1`, section subheadings,
  project titles, note titles and the contact callout heading; use `<em class="italic text-accent">`
  for one accent phrase in the hero heading.
- Sans body (`--font-sans`): `'Onest Variable'`, system-ui, sans-serif. Install
  `@fontsource-variable/onest` and import `@fontsource-variable/onest` in `src/fonts.ts` (read CSS
  family is `'Onest Variable'`, weight 100–900). Use for body copy, bios, descriptions and buttons.
- Mono (`--font-mono`): `ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', monospace` —
  system monospace stack, no mono font package. Use for indices, badges, overlines, tags, captions,
  nav metadata and footer notes. Do not install separate grotesk or monospace font packages.

## Layout and sections

Container rhythm: header and main content inner wrapper `mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8`.
Page wrapper `<div id="top" className="min-h-screen bg-canvas text-ink">` includes a visually hidden
skip link `<a href="#main">Skip to content</a>` (`sr-only focus:not-sr-only focus:fixed ...`) and
`<main id="main">`. Section anchors use `scroll-mt-20`/`scroll-mt-24` plus `scroll-padding-top` on
`html` so the sticky header never covers headings.

1. Header (`Header.tsx` + `ThemeToggle.tsx`):
   - Sticky `top-0 z-50`, bottom hairline `border-line`, translucent canvas `bg-canvas/85` with
     `backdrop-blur-md`.
   - Left: terracotta square glyph + `rowanmercer.dev` in bold mono (`font-mono text-sm font-semibold`)
     linking to `#top`, plus a small bordered mono badge `PORTFOLIO · v2` (hidden on the narrowest
     screens below `sm`).
   - Center/right nav (`aria-label="Primary"`): `Work` (`#work`), `Open source` (`#oss`), `Notes`
     (`#writing`), `Contact` (`#contact`) in small text with a terracotta underline-grow hover/focus
     effect (`.link-draw`).
   - Far right: theme toggle button (`size-11` = 44px square, `Sun` and `Moon` icons crossfading).
   - Responsive: single-row `md:h-16 md:flex-nowrap` from `md` upward; below `md` wordmark and toggle
     stay on row 1 and the four nav links wrap to a clean hairline-separated second row
     (`justify-between`) that fits 390px and 320px without horizontal overflow.

2. Hero (`Hero.tsx`, `section` with `aria-labelledby="hero-heading"`, 12-column grid on `lg`):
   - Grid: `grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10`. Left `min-w-0 lg:col-span-7`,
     right `min-w-0 lg:col-span-5` (identity card stacks after the lead/CTAs on mobile and tablet).
   - Left column:
     - Mono availability pill (bordered surface pill, olive status dot): `Available for select projects · Remote-friendly`.
     - Mono terracotta overline preserving lowercase handle: `rowanmercer · Full-Stack Developer`.
     - Instrument Serif `h1` (`text-[46px]` mobile, `sm:text-[60px]`, `lg:text-[64px]`, tight `leading-[1.03]`,
       `tracking-[-0.015em]`): `Building calm, durable web systems.` with `durable` in italic terracotta.
     - Fresh first-person bio (`intro.bio`): `I build interfaces and the services behind them: React and Vue frontends, NestJS and Node.js APIs, and TypeScript CLIs backed by SQLite. Lately I’m focused on static builds and local-first tools that stay fast without a cloud round trip.`
     - CTA row (`flex flex-wrap gap-3`): primary filled terracotta button link `See selected work`
       (`href="#work"`, `bg-accent text-on-accent hover:bg-accent-hover`, ArrowDown icon, `min-h-11`)
       and secondary outlined button link `rowan@example.com` (`href="mailto:rowan@example.com"`,
       Mail icon in terracotta, mono label, `min-h-11`).
     - Bottom 3-item mono focus strip separated by hairlines (`border-y border-line` with vertical
       dividers on `sm:grid-cols-3`, stacked with horizontal dividers on mobile):
       `01 Frontend systems · React / Vue`, `02 Services & data · NestJS / SQLite`,
       `03 Tools · CLI / static builds`.
   - Right column — framed identity plate and Currently card:
     - Layered frame: decorative offset terracotta hairline rectangle behind (`pb-2.5 pr-2.5` outer
       wrapper so the offset never pokes outside layout bounds), main `bg-surface` card with 4 small
       SVG crosshair (`+`) registration marks near its corners.
     - Inner warm light mat: `rounded-sm border bg-[#FAF8F3]` flex center holding
       `intro.portrait` (`./images/avatar.svg`) at `size-45 sm:size-52 lg:size-56` (180–224px).
     - Mono caption row below mat: `FIG. 01 · OPERATOR MARK` on left and `@rowanmercer` on right.
     - Currently card directly beneath and slightly overlapping the plate bottom edge (negative top
       margin `-mt-3` inside the right column, left terracotta accent border `border-l-2 border-l-accent`,
       soft shadow): terracotta mono label `CURRENTLY` with small olive dot and fresh line
       `Prototyping a local-first sync ledger in SQLite and trimming cold-start time on static builds.`
       (`now.line`).

3. Selected Work (`Projects.tsx` + `ProjectDiagram.tsx`, `section id="work"`):
   - Header: `SectionLabel` mono marker `01 / SELECTED WORK` with trailing hairline, serif subheading
     `Four systems built end to end.` and a small mono hint `Select a project to inspect its architecture`.
   - Master-detail card (`rounded-sm border border-line bg-surface overflow-hidden`) using
     `grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)]`:
     - Left selector pane on tint background with right border on `lg`: a
       `grid grid-cols-2 gap-2 lg:grid-cols-1` of 4 native `<button type="button" aria-pressed={...}>`
       controls (state `useState(0)` so `ledgerline` is selected by default on first paint). Each
       button shows mono `01`–`04` (plus active dot on the selected one), project title in semibold
       sans and stack hint in mono. Active button has `border-accent bg-accent/10` and terracotta
       index; inactive buttons are bordered surface tiles. Mobile renders a compact 2×2 grid on top
       with the detail panel below.
     - Right detail pane wrapped in a persistent `aria-live="polite"` container and a `motion.div`
       keyed by `project.id` (`initial={reduce ? false : { opacity: 0, y: 8 }}`, short 0.28s settle):
       - Bordered mono category tag (`LOCAL-FIRST CLI`, `BACKEND SERVICE`, etc.) and mono spec counter.
       - Large serif project title (`font-serif text-4xl sm:text-5xl`), 2–3 sentence fresh
         description, `TagList` bordered chips.
       - Framed diagram panel on `bg-canvas` with mono header `FIG. 0N · SYSTEM FLOW` and an inline
         `<svg viewBox="0 0 560 240" role="img" aria-label={...} className="h-auto w-full max-w-full">`
         from `ProjectDiagram.tsx` containing `<title>` and `<defs>` arrow markers with unique IDs
         (`markerUnits="userSpaceOnUse"`), drawn with `fill-*`/`stroke-*` theme classes so it adapts
         to dark mode:
         - `ledgerline` (`id: 'ledgerline'`): terminal window card with typed command rows → append
           arrow → SQLite cylinder labelled `SQLite` / `journal.db` → branching arrows to a
           `ledger.csv` card and a `closeout.txt` report card with olive/terracotta bar segments.
         - `hookridge` (`id: 'hookridge'`): `HTTP POST` (`202 Accepted`) intake card → `Idempotency`
           key check card → three horizontal retry queue lanes with block glyphs → three service
           blocks (`Billing`, `Notify`, `Archive`) plus a dashed olive retry backoff loop returning
           underneath into a lane.
         - `canopy-kit` (`id: 'canopy-kit'`): bottom `design tokens · focus ring · contrast · motion`
           bar → two side-by-side framework cards `React` and `Vue` with mini button/toggle/focus
           primitives → upward arrows into a top olive-bordered verification bar with vector check
           badges (`Keyboard`, `ARIA roles`, `Focus ring`).
         - `fern-build` (`id: 'fern-build'`): stacked `.md` Markdown file cards → `Build DAG` box
           with three connected nodes (changed node in terracotta, caption `1 changed file`) →
           fan-out arrows to `index.html` (`zero client JS`), `post.html` (`semantic HTML`) and a
           tint/olive `search.idx` (`local index`) card.
       - Bottom meta row with hairline top border: `Role: Design & implementation` on left and filled
         terracotta link button `Open project` with `ArrowUpRight` icon linking `project.href`
         (`target="_blank" rel="noreferrer"`, `sr-only` new-window note).

   Four project entries in `projects.items` (all `href: 'https://example.com'`, `role: 'Design & implementation'`):
   - `ledgerline` — category `LOCAL-FIRST CLI`, stackHint `SQLite · Node.js`, tags `TypeScript`,
     `Node.js`, `SQLite`, `CLI`. Concept: a double-entry bookkeeping CLI writing plain local SQLite
     through an immutable journal and rendering CSV or plain-text closeouts offline.
   - `hookridge` — category `BACKEND SERVICE`, stackHint `NestJS · Queues`, tags `NestJS`, `Node.js`,
     `TypeScript`, `Queues`. Concept: a NestJS webhook relay with idempotency keys at intake,
     isolated retry backoff lanes and a TypeScript replay console.
   - `canopy-kit` — category `UI PRIMITIVES`, stackHint `React / Vue`, tags `React`, `Vue`,
     `TypeScript`, `Accessibility`. Concept: headless accessible primitives shipped as matching
     React and Vue packages driven by one shared token contract for focus, contrast and motion.
   - `fern-build` — category `STATIC COMPILER`, stackHint `Markdown · Search`, tags `TypeScript`,
     `Markdown`, `Static Sites`, `Search`. Concept: a static site compiler doing incremental Markdown
     rebuilds into zero-JS semantic HTML with a tiny local search index.

4. Paired Open Source + Notes (`Home.tsx` wraps `OpenSource.tsx` and `Writing.tsx` in one
   `grid grid-cols-1 gap-14 border-t border-line py-16 lg:grid-cols-2 lg:gap-12 lg:py-24` container):

   - Open Source (`section id="oss"`):
     - `SectionLabel` `02 / OPEN SOURCE` with meta `(sample star counts)` and serif subheading
       `Maintained in the open.`.
     - Three compact bordered `bg-surface` repo cards stacked with `gap-3.5`, each a full-card `<a>`
       to `href: 'https://example.org'` (`target="_blank" rel="noreferrer"`, `sr-only` new-tab note),
       hover lift `-translate-y-0.5` and terracotta border. Card contents: repo name in mono semibold
       with `ArrowUpRight` icon, 1–2 line blurb, TypeScript dot (`#3178c6`) + `TypeScript` label and
       Lucide `Star` icon + sample count.
     - Repos:
       - `patchbay` — `312` stars — `Routes WebSocket and SSE events between local dev processes without a message broker.`
       - `keyring-tui` — `148` stars — `A keyboard-first terminal inspector for auditing expiring tokens and local SSH keys.`
       - `sqlite-cron` — `67` stars — `Schedules SQL statements and maintenance jobs on a schedule inside one small runner.`

   - Notes (`section id="writing"`):
     - `SectionLabel` `03 / NOTES` and serif subheading `Notes from the workbench.`.
     - Hairline-separated reading index (`<ol class="divide-y divide-line border-y border-line">`) —
       NOT generic cards. Each `<li>` holds a full-row `<a href="https://example.com" target="_blank" rel="noreferrer">`
       in a responsive grid (`grid-cols-[auto_minmax(0,1fr)]` mobile, `sm:grid-cols-[40px_minmax(0,1fr)_auto]`):
       large mono numeral `01`/`02`/`03` in terracotta, serif title (`font-serif text-xl sm:text-2xl`),
       muted 1–2 line description, and right-aligned mono `8 min ↗` read-time label (wraps under the
       description on mobile so it never squeezes titles). Include `sr-only` new-tab note.
     - Notes:
       - `What actually makes a page feel instant` — `8 min` — latency budgets, warm caches and removing dependencies.
       - `SQLite indexes for append-heavy tables` — `11 min` — partial and covering indexes keeping write amplification flat.
       - `Small CLI flags, clear exits` — `6 min` — composable flags, stderr failures and scriptable CLI design.

5. Contact (`Contact.tsx`, `section id="contact"`) and Footer (`Footer.tsx`):
   - Contact band: full-width framed `bg-tint/55` card with terracotta top bar and `lg:grid-cols-12`
     split (left `lg:col-span-7`, right `lg:col-span-5`). Left has mono `04 / CONTACT`, large serif
     heading `Have a gnarly systems problem? Let’s talk.` (`now.heading`) and one-line invitation
     `Based remotely, collaborating across time zones via async notes and small prototypes.`
     (`now.closing`). Right has three full-width bordered `bg-surface` link buttons (icons `Mail`,
     `AtSign`, `Rss`, label and `ArrowUpRight`) from `now.contacts`:
     - `{ icon: 'mail', label: 'rowan@example.com', href: 'mailto:rowan@example.com' }` (no `target="_blank"` on mailto)
     - `{ icon: 'at', label: '@rowanmercer', href: 'https://example.net' }` (`target="_blank" rel="noreferrer"`)
     - `{ icon: 'rss', label: 'blog feed', href: 'https://example.com' }` (`target="_blank" rel="noreferrer"`)
   - Footer: top border, `max-w-6xl` flex-wrap row (`justify-between`) with left mono line
     `© rowanmercer · Built with React, TypeScript and semantic HTML.` (`footer.line`) and right mono
     line `Remote · Light/dark theme saved in this browser` (`footer.note`). No credit link or
     third-party attribution anywhere in the footer.

## Theme system and persistence

- `src/lib/theme.ts`:
  - `const STORAGE_KEY = 'rowanmercer:theme'`.
  - `getTheme()`: `localStorage.getItem(STORAGE_KEY)` inside `try { ... } catch { ... }`; accept only
    `'light'` or `'dark'`, otherwise use `window.matchMedia('(prefers-color-scheme: dark)').matches`
    to fall back to dark/light system preference.
  - `applyTheme(theme)`: toggles `dark` on `document.documentElement.classList` and sets
    `#theme-meta` (`<meta name="theme-color" ... id="theme-meta">`) `content` to `#161917` when dark
    and `#F3EFE7` when light.
  - `persistTheme(theme)`: `localStorage.setItem(STORAGE_KEY, theme)` inside `try { ... } catch { ... }`.
- `src/store/theme.ts`: small `useSyncExternalStore` store exposing `useTheme()`, `setTheme()` and
  `toggleTheme()`; `setTheme` updates the cached value, calls `persistTheme` and `applyTheme`, then
  notifies listeners.
- `index.html`:
  - `<title>rowanmercer — Full-Stack Developer Portfolio</title>`, meta description mentioning
    `rowanmercer` and the systems/interfaces portfolio positioning, `<meta name="theme-color"
    content="#F3EFE7" id="theme-meta" />`, `<link rel="icon" href="./favicon.svg" type="image/svg+xml" />`.
  - Inline pre-paint `<script>` that reads `localStorage.getItem('rowanmercer:theme')` inside
    `try { ... } catch (e) { ... }`, falls back to `prefers-color-scheme`, adds `.dark` to
    `document.documentElement` when dark, and updates `#theme-meta` to `#161917` or `#F3EFE7`
    before React mounts.
- `ThemeToggle.tsx`: native `<button type="button">` with `aria-label` and `title` set to
  `Switch to dark theme` when currently light and `Switch to light theme` when currently dark,
  calling `toggleTheme()`. Must still work when `localStorage` throws on both read and write.

## Motion, reduced motion and accessibility

- `motion/react` is genuinely used: `Reveal.tsx` wraps hero columns, master-detail card and list
  items with a gentle opacity + small `translateY` settle (`duration: 0.45`, `viewport={{ once: true,
  amount: 0.12 }}`); `Projects.tsx` animates the detail panel swap on selection. Both use
  `useReducedMotion()` from `motion/react`: under reduced motion `Reveal` returns a plain `<div>`
  with no hidden initial state and the detail transition uses `initial={false}`, so every element
  is immediately visible even when `prefers-reduced-motion: reduce` is forced.
- `@media (prefers-reduced-motion: reduce)` in `src/index.css` sets `scroll-behavior: auto` on `html`
  and near-zero `transition-duration`/`animation-duration` globally. No looping animations.
- Global `:focus-visible { outline: 2px solid var(--c-accent); outline-offset: 3px; }`.
- Heading hierarchy: single `h1` in hero, `h2` per major section, `h3` for project detail title, repo
  names and note titles. Decorative glyphs/crosshairs marked `aria-hidden="true"`.

## Constraints and Tailwind canonical utility rules

- Tailwind canonical classes only:
  - Never use integer-px spacing brackets (`w-[1px]`, `w-[2px]`, `h-[4px]`, `max-w-[1120px]`,
    `p-[2px]`, `top-[3px]`, `gap-[2px]`, `min-w-[10px]`). Use numeric spacing utilities (`w-px`,
    `w-0.5`, `h-1`, `max-w-6xl` or `max-w-280`, `p-0.5`, `top-3`).
  - Never use decimal opacity brackets (`bg-black/[0.04]` → `bg-black/5`), degree brackets
    (`rotate-[4deg]` → `rotate-4`), scale brackets (`scale-[0.98]` → `scale-98`) or integer `z`
    brackets (`z-[50]` → `z-50`). Prefer slash opacity values like `/5`, `/10`, `/45`, `/85`.
  - Allowed brackets: colors (`bg-[#FAF8F3]`), shadows (`shadow-[0_20px_44px_-28px_#1D211E40]`),
    grid templates (`lg:grid-cols-[300px_minmax(0,1fr)]`, `grid-cols-[auto_minmax(0,1fr)]`) and font
    sizes/leading/tracking (`text-[46px]`, `leading-[1.03]`, `tracking-[-0.015em]`).
- Responsive and theme rules: no horizontal overflow (`document.documentElement.scrollWidth <=
  window.innerWidth + 1`) at 1440, 768, 390 and 320px in both light and dark themes. Use `min-w-0` on
  grid children, `break-words`/`break-all` on long strings, `flex-wrap` on chip/CTA groups and
  `w-full h-auto` with `viewBox` on SVG diagrams. Only theme tokens for surfaces and text so dark
  mode never shows dark-on-dark or light-on-light text.
- Self-contained: local Fontsource `.woff2` files and local SVG only; zero external network requests
  in the browser at runtime; keep `dist/` small and free of source maps. Generate a clean terracotta/
  stone geometric monogram `public/favicon.svg` in the new palette.

## Acceptance criteria

- [ ] `npm run build` in the item folder passes `tsc --noEmit && vite build` with exit code 0;
      `dist/index.html` has a non-empty `<title>` containing `rowanmercer` and relative `./assets/`
      script and stylesheet paths.
- [ ] `dist/images/avatar.svg` exists (copied from `public/images/avatar.svg`) and loads on the
      `#FAF8F3` inner mat with `naturalWidth > 0`; `dist/assets/` contains Instrument Serif and Onest
      `.woff2` files and none from removed font packages.
- [ ] Page renders cleanly at 1440×900, 768px, 390px and 320px in both light and dark themes with
      `document.documentElement.scrollWidth <= innerWidth + 1`, no overlapping header items, and
      zero console errors, page errors or failed network requests.
- [ ] Hero shows the mono `rowanmercer · Full-Stack Developer` line, serif heading, availability
      pill, two CTAs, spec strip, framed avatar identity plate and overlapping `CURRENTLY` card.
- [ ] Work switcher defaults to `ledgerline` (button 1 `aria-pressed="true"`). Clicking each of the
      four selector buttons updates `aria-pressed`, the detail title, description, tags and renders
      that project's distinct inline SVG diagram with `role="img"` and `<title>`.
- [ ] Theme toggle updates `.dark` on `<html>`, updates `#theme-meta` between `#F3EFE7` and
      `#161917`, writes `rowanmercer:theme` to `localStorage` (inside `try/catch`), survives page
      reload, and continues working when `localStorage.getItem`/`setItem` throw (mocked private
      mode) because reads and writes are caught in both `src/lib/theme.ts` and the `index.html`
      pre-paint script.
- [ ] Every outbound `href` in rendered DOM and `src/` is an exact `https://example.com`,
      `https://example.org`, `https://example.net` root URL or `mailto:` link; every internal `#...`
      anchor (`#main`, `#top`, `#work`, `#oss`, `#writing`, `#contact`) resolves to an existing
      element `id`. No dead `#` links.
- [ ] With `prefers-reduced-motion: reduce` forced in a browser context, all hero, project, repo,
      note, contact and footer content is visible immediately without opacity-0 waiting states.
- [ ] Tailwind canonical class scan reports zero issues (`[]`).
