# Reproduction Brief — Copper Needle 88.4 Vinyl Radio Launch Countdown

Build a complete, single-page launch countdown website for a fictional independent, vinyl-only community radio station called **Copper Needle** broadcasting on **88.4 FM** from **Basement Studio B**. The page is an original editorial hardware study: warm dark espresso ground, brushed bronze-anodized console plates, cream label paper, analog VU meters, copper controls and mono technical typography. It must feel tactile, warm, restrained and editorial — like a piece of mid-century broadcast hardware photographed under a single tungsten bench lamp — not a generic software landing page.

## 1. Goal and audience

- **Audience:** vinyl collectors, community-radio listeners, local selectors and early supporters of an independent basement radio booth waiting for its first transmission.
- **Goal:** communicate one launch moment (`20 February 2027 · 20:00 UTC`), make the station's identity memorable through a working-looking broadcast console, collect optional email addresses for a single launch dispatch stored locally in the visitor's browser, and preview three opening-week radio shows.
- **Tone:** warm, human, mechanical and unhurried. Use analogue broadcast metaphors (warm wax, first signal, pressing list, carrier lock, phono stage). Never use SaaS growth language, feature icon cards, subscription tiers or marketing popups.

## 2. Stack, architecture and technical constraints

- **Stack:** Vite 8 + React 19 + TypeScript 7 (strict mode, `noUnusedLocals`, `noUnusedParameters`) + Tailwind CSS 4 via `@tailwindcss/vite` using CSS-first `@theme` in `src/index.css` (no `tailwind.config.*` or PostCSS config) + Motion 15 (`motion/react`) + `lucide-react` icons.
- **Item scripts:** project item with `package.json` (`dev: "vite"`, `build: "tsc --noEmit && vite build"`, `preview: "vite preview"`) and a matching `package-lock.json`. Output directory `dist/`.
- **Relative base path:** set `base: './'` in `vite.config.ts` and `assetsInlineLimit: 0`, `sourcemap: false` so the built `dist/` runs from any subfolder. Favicon link in `index.html` is `./favicon.svg` (`type="image/svg+xml"`).
- **HTML metadata injection:** `index.html` contains exact `<title></title>` and `<meta name="description" content="" />` placeholders plus `<meta name="theme-color" content="#1A1614" />`. A small Vite plugin (`content-metadata`) replaces those two placeholders from `content.meta.title` and `content.meta.description` imported from `./src/content.ts` (HTML-escaped), so every page string and meta tag comes from one typed content module.
- **Fonts — self-hosted only, zero external requests:**
  - Install npm packages `@fontsource/bebas-neue` (6.x), `@fontsource/source-serif-4` (6.x) and `@fontsource/ibm-plex-mono` (6.x), and remove any other font packages.
  - In `src/fonts.ts` import only existing local CSS files: `@fontsource/bebas-neue/400.css`, `@fontsource/source-serif-4/400.css`, `@fontsource/source-serif-4/600.css`, `@fontsource/ibm-plex-mono/400.css`, `@fontsource/ibm-plex-mono/500.css`, `@fontsource/ibm-plex-mono/600.css`. Verify every imported path exists on disk before building.
  - Font-family strings inside `@theme`:
    - `--font-display: 'Bebas Neue', Impact, sans-serif;`
    - `--font-serif: 'Source Serif 4', Georgia, serif;`
    - `--font-mono: 'IBM Plex Mono', ui-monospace, monospace;`
  - Set `body { font-family: var(--font-serif); }` in `@layer base` and `:root { color-scheme: dark; background: #1A1614; color: #F3E9D2; }`.
- **Zero runtime external dependencies:** no CDN links, no remote images, no audio files, no external API calls, no analytics, no tracking. All fonts must be emitted as local `.woff2` files under `dist/assets/`.
- **Tailwind canonical utility discipline:**
  - Spacing uses numeric Tailwind multipliers (`px-6`, `py-4`, `p-3.5`, `mt-2.5`, `h-11`, `w-8`, `max-w-7xl` for 1280px, `max-w-125` for 500px, `w-px`, `-translate-x-1/2`), never bracket pixel spacing.
  - Opacity modifiers use slash integer percentages (`bg-copper/10`, `text-muted/85`, `border-copper/40`, `border-hairline/70`), never decimal values inside square brackets.
  - Rotation, scale and z-index use numeric utilities (`rotate-12`, `-rotate-4`, `scale-98`, `z-50`).
  - Square-bracket arbitrary values are reserved for font sizes (`text-[72px]`, `text-[10px]`), line-height (`leading-[0.95]`, `leading-[1.5]`), letter-spacing (`tracking-[0.16em]`), character measures (`max-w-[54ch]`), grid templates (`grid-cols-[54px_150px_minmax(0,1fr)]`) and shadows (`shadow-[inset_0_2px_8px_rgba(0,0,0,0.55)]`).
  - Complex metallic, radial and conic gradients, grid-template-areas and keyframes live in plain CSS classes in `src/index.css` rather than long arbitrary Tailwind strings.
- **Storage safety (critical):** NEVER read or write `window.localStorage` outside a `try { ... } catch { ... }` block anywhere in the app. Sandboxed iframes with scripts enabled but no same-origin permission throw a `SecurityError` on any `localStorage` access. All access goes through `safeGet`, `safeSet` and `safeRemove` in `src/lib/storage.ts`.

## 3. Palette (`@theme` tokens)

Define these exact color tokens in `src/index.css` and use semantic utilities (`bg-console`, `text-cream`, `text-copper`, `border-hairline`, etc.) throughout components:

| Token | Hex | Role |
| --- | --- | --- |
| `--color-console` | `#1A1614` | Page ground, input dark text, active speed-button text |
| `--color-chassis` | `#27211C` | Chassis cards, badges, status pills, secondary buttons |
| `--color-recess` | `#120F0D` | Recessed countdown wells, email input fill, saved banner |
| `--color-copper` | `#D97742` | Primary copper accent, overlines, active controls, focus accents |
| `--color-copper-bright` | `#F08A4B` | Button hover, standby lamp text, inline error text |
| `--color-copper-deep` | `#A94E24` | Label inner rings and catalogue number ink |
| `--color-cream` | `#F3E9D2` | Headlines, primary text, vinyl paper label, VU dial ink accents |
| `--color-muted` | `#B3A48F` | Lead paragraph, secondary labels, lock note |
| `--color-hairline` | `#3E342B` | 1px hairline borders and rules |
| `--color-live` | `#E04836` | Live red status dot and ON AIR accents |
| `--color-good` | `#8CB369` | Saved-state check icon |

Additional rule and material details:
- `--radius: 8px;` and `--ease-out: cubic-bezier(0.22, 1, 0.36, 1);` in `@theme`; mirror `EASE = [0.22, 1, 0.36, 1]` in `src/lib/motion.ts`.
- `button, input { font: inherit; }`, `button { cursor: pointer; }`.
- Global focus visibility: `:focus-visible { outline: 2px solid var(--color-copper-bright); outline-offset: 3px; }`.

## 4. Content model and exact copy (`src/content.ts`)

Put all copy in `src/content.ts` exported as a typed `content` constant (`as const` with small interfaces for schedule items and footer links):

- **Metadata:**
  - `meta.title`: `Copper Needle 88.4 — Vinyl Radio Launch Countdown`
  - `meta.description`: `Copper Needle 88.4 FM, an independent vinyl-only radio station: a live countdown to first transmission with a broadcast turntable and VU console, programme ledger and local-only pressing list.`
- **Brand:**
  - `name`: `Copper Needle`, `wordmark`: `COPPER NEEDLE`, `frequency`: `88.4 FM`
  - `tagline`: `INDEPENDENT VINYL BROADCAST`
  - `taglineFull`: `INDEPENDENT VINYL BROADCAST · 88.4 FM`
  - `booth`: `Basement Studio B · Live on 88.4 FM`
- **Launch date and headline:**
  - `launchDate`: `'2027-02-20T20:00:00Z'` (fixed ISO UTC string, parsed with `new Date(value)` — never a locale-dependent date string)
  - `launchHuman`: `20 February 2027 · 20:00 UTC`
  - `launchStamp`: `20 FEB 2027 · 20:00 UTC`
  - `overline`: `VOL. 01 — FIRST TRANSMISSION`
  - `headline.lead`: `Warm wax.` and `headline.accent`: `First signal.` (rendered in uppercase via CSS `uppercase`)
  - `lead`: `An independent, vinyl-only radio booth spinning deep cuts, field recordings and local selectors from first light. One community frequency, zero algorithm playlists.`
- **Header status labels:** `localSuffix: 'LOCAL'`, `standby: 'STANDBY'`, `onAir: 'ON AIR'`, `clockLabel: 'Studio local wall-clock time'`.
- **Countdown:**
  - `regionLabel`: `Time to first transmission`, `headerLabel`: `TIME TO FIRST TRANSMISSION`
  - `labels`: `{ days: 'Days', hours: 'Hours', minutes: 'Min', seconds: 'Sec' }` (uppercase via CSS)
  - `liveBadge`: `ON AIR`, `done`: `We are live on 88.4 FM.`
  - `carrierLabel`: `CARRIER LOCKED`, `liveCarrierLabel`: `TRANSMITTER ACTIVE`
- **Pressing-list capture:**
  - `title`: `Join the pressing list`, `eyebrow`: `JOIN THE PRESSING LIST`, `noteTag`: `ONE DISPATCH · ZERO NOISE`
  - `description`: `Leave an email for one dispatch at launch — stored locally in this demo.`
  - `label`: `Email address for the pressing list` (if a sr-only label is used; a visible label showing `JOIN THE PRESSING LIST` linked with `htmlFor` is preferred)
  - `placeholder`: `selector@example.org`, `submit`: `Notify my dial`
  - `invalid`: `Enter a complete email address, such as selector@example.org.`
  - `smallPrint`: `Saved in this browser only — this demo sends nothing.`
  - `storageBlocked`: `Browser storage is blocked here, so nothing was saved.`
  - `storageBlockedInline`: `Local storage is unavailable in this browser. Nothing was saved — note the launch time above.`
  - `savedLead`: `On the pressing list:`, `forget`: `Forget this address`, `removed`: `Address removed from this browser.`
- **Programme schedule:**
  - Section `label`: `OPENING WEEK PROGRAMME`, `timeNote`: `ALL TIMES LOCAL`
  - Items:
    1. `06:00` · `Dawn Crackle` · `Needle-drop ambience and dawn field recordings.`
    2. `14:00` · `Basement Selectors` · `Local selectors dig deep soul, jazz and dub plates.`
    3. `21:00` · `Night Wax Library` · `After-hours electronic oddities and quiet storm LPs.`
- **Deck labels:**
  - `model`: `MODEL CN-884 · BELT-DRIVE PHONO UNIT`
  - `rpm33Label`: `33⅓ RPM`, `rpm45Label`: `45 RPM`, `speedGroupLabel`: `Platter speed`, `speed33`: `33⅓`, `speed45`: `45`
  - `cue`: `Cue`, `park`: `Park`, `cueAria`: `Cue tonearm onto the record`, `parkAria`: `Park tonearm on its rest`
  - `lampStandby`: `STANDBY`, `lampStandbySub`: `WARMING UP`, `lampLive`: `ON AIR`, `lampLiveSub`: `TRANSMITTING`
  - `specLine`: `STEREO · 33⅓ / 45 RPM · WARM PHONO STAGE`
  - `caption`: `ANALOG BENCH TEST · MODEL CN-884`
  - `hint`: `Select 33⅓ or 45 RPM to switch platter speed.`
  - `vuLeft`: `L`, `vuRight`: `R`
- **Footer:**
  - `copyright`: `© Copper Needle Radio Collective · Fictional station demo`
  - `privacy`: `Emails stay in this browser.`
  - `newWindowNote`: `(opens in a new tab)`
  - Links (exact root domains only, no subpaths):
    - `{ label: 'Signal charter', href: 'https://example.com', external: true }`
    - `{ label: 'Frequency map', href: 'https://example.org', external: true }`
    - `{ label: 'studio@example.com', href: 'mailto:studio@example.com', external: false }`
  - If a third external link is ever added, only `https://example.net` root or another IANA reserved root is allowed. Never use subpaths on external sample links.

## 5. Layout skeleton, proportions and responsive stacking

- **Outer page:** `relative isolate min-h-dvh overflow-x-clip bg-console font-serif text-cream`. Inside, place a fixed decorative backdrop layer (`position: fixed; inset: 0; z-index: 0; pointer-events: none`) with:
  - A restrained monochrome warm tungsten radial glow positioned behind the right-hand console (ellipse ~38% × 48% at ~77% x / 46% y, `#D97742` at 0.11 → 0.05 → 0 opacity). Warm amber monochrome only — never blue, violet or multi-hue gradients.
  - Very faint acoustic-panel texture from two overlapping repeating linear gradients (vertical hairline streaks at ~0.028 opacity every 7px and horizontal dark lines every 4px).
  - All content inside a `relative z-10 flex min-h-dvh flex-col` wrapper.

- **Containers:** every full-width band (header inner, main, footer inner) uses `mx-auto w-full max-w-7xl px-6 lg:px-10` (24px side padding on mobile, 40px from 1024px up; max content width 1280px, so ~1200px inner width at 1440px).

- **Top studio header** (`border-b border-hairline`):
  - Inner container is `flex flex-wrap items-center justify-between gap-x-5 gap-y-3 py-4 lg:py-3.5`.
  - Left: `BrandMark` — a ~36px hand-drawn inline SVG emblem (dark vinyl circle with copper rim and two faint cream groove rings, copper centre label, S-curved copper tonearm with pivot ring and cream headshell) beside a stacked lockup: `COPPER NEEDLE` in `font-display` 25–27px `leading-none tracking-[0.1em] text-cream`, and below it `mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted` showing `INDEPENDENT VINYL BROADCAST · 88.4 FM` at ≥380px and `INDEPENDENT VINYL BROADCAST` below 380px so it never overflows narrow phones.
  - Right cluster (`flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-4`):
    1. Live wall clock `<time>` with a small copper `Clock` Lucide icon, formatted with manual `padStart(2, '0')` 24-hour digits `HH:MM:SS` plus ` LOCAL` in `text-muted` (`font-mono text-[11px] tabular-nums`). Driven by `useClock()` ticking every 1000ms aligned to the second boundary via a short timeout + interval, always active regardless of reduced motion.
    2. Brass-bordered frequency badge: `rounded border border-copper/50 bg-chassis px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.1em] text-copper` reading `88.4 FM`.
    3. Status pill: rounded-full border `border-hairline bg-chassis` with a 8px glowing dot (`bg-copper-bright` with warm amber box-shadow glow during countdown, `bg-live` with red glow when live) and mono uppercase text `STANDBY` or `ON AIR` (`font-mono text-[10px] tracking-[0.14em] text-cream`).
  - At 390px the header wraps into two tidy rows (brand row, then clock/badge/pill row) with zero horizontal overflow.

- **Main asymmetric studio grid** (`.studio-layout` in `src/index.css`, placed inside `<main className="mx-auto w-full max-w-7xl flex-1 px-6 py-7 lg:px-10 lg:py-4">`):
  - Use CSS `grid-template-areas` with five named area classes: `.studio-area-intro`, `.studio-area-deck`, `.studio-area-countdown`, `.studio-area-capture`, `.studio-area-ledger`.
  - Below 1024px (mobile and tablet): single column `minmax(0, 1fr)`, `row-gap: 2rem`, `align-items: start`, and **explicit stacking order**:
    1. `intro` (overline, headline, lead paragraph)
    2. `deck` (broadcast turntable console)
    3. `countdown` (countdown console)
    4. `capture` (pressing-list email block)
    5. `ledger` (opening-week programme)
  - From 1024px (`@media (min-width: 1024px)`): `grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr)`, `column-gap: 3rem`, `row-gap: 0.85rem`, `align-content: center`, `height: 100%`, and areas:
    - `'intro deck'`
    - `'countdown deck'`
    - `'capture deck'`
    - `'ledger deck'`
    So the left stack (`intro`, `countdown`, `capture`, `ledger`) forms four rhythmically spaced rows in a ~1.08fr column while `deck` spans all four rows in the 0.92fr right column with `align-self: center`.
  - At 1440×900 the entire page (header + main + footer) must fit inside one 900px-tall viewport with no cut-off elements and no awkward empty gaps.

- **Left stack details (top to bottom on desktop):**
  1. **Intro:** overline `p` with a 32px × 1px copper rule (`h-px w-8 bg-copper`) + `VOL. 01 — FIRST TRANSMISSION` in `font-mono text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.18em] text-copper`. Headline `<h1 className="mt-2.5 font-display uppercase text-[56px] sm:text-[64px] xl:text-[72px] leading-[0.95] tracking-[0.01em] text-cream">` with two block lines: `WARM WAX.` in cream and `FIRST SIGNAL.` in `text-copper` (include whitespace between block spans so the accessible name reads naturally). Lead paragraph `mt-3.5 max-w-[54ch] font-serif text-[16px] sm:text-[17px] leading-[1.5] text-muted`.
  2. **Countdown console** (`Countdown.tsx` + `CountCell.tsx`):
     - Outer `<section aria-label="TIME TO FIRST TRANSMISSION">` styled as a machined bronze housing (`.console-plate`: vertical linear gradient `#2C251F → #27211C → #211B16`, inset top highlight, soft drop shadow) with `rounded-lg border border-hairline p-3.5`.
     - Header row (`flex flex-wrap justify-between gap-x-3 gap-y-1 pb-2.5`): left `<h2 className="font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.16em] text-copper">TIME TO FIRST TRANSMISSION</h2>`, right `20 FEB 2027 · 20:00 UTC` in `font-mono text-[10px] tracking-[0.08em] text-muted`.
     - Counting state: `<div role="timer" aria-label="Time to first transmission" className="grid grid-cols-4 gap-2 sm:gap-3">` containing four `CountCell`s. Each cell: `rounded-md border border-hairline bg-recess px-1 py-2.5` with inset dark shadow, large `font-mono font-medium tabular-nums text-cream leading-none text-[28px] sm:text-[32px] xl:text-[34px]` digits formatted `String(value).padStart(2, '0')`, and below (`mt-2`) `font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.16em] text-muted` label (`DAYS`, `HOURS`, `MIN`, `SEC`).
     - Done state (`left.done === true`): crossfade to a centered recessed panel (`min-h-21`, `border-copper/40`, `bg-recess`) with a `Radio` Lucide icon and `ON AIR` in `font-display text-[30px] tracking-[0.08em] text-copper-bright` plus `We are live on 88.4 FM.` in `font-serif text-[15px] text-cream`. Keep min-height close to the four-cell grid height so the page does not jump.
     - Add a visually hidden `<p className="sr-only" role="status">` that is empty while counting and contains `We are live on 88.4 FM.` once done (polite announcement once, not every second).
     - Bottom row inside chassis (`mt-2.5 border-t border-hairline/70 pt-2`): left `Basement Studio B · Live on 88.4 FM` in `font-serif text-[13px] text-muted`; right (hidden below 640px, inline-flex from `sm` up) small copper/red dot + `CARRIER LOCKED` (or `TRANSMITTER ACTIVE` when done) in `font-mono text-[9px] tracking-[0.14em] text-muted`.
     - Compute remaining time with pure helpers in `src/lib/countdown.ts`: `parseLaunchDate(value)` (`new Date(value)`) and `timeLeft(target, now)` returning `{ days, hours, minutes, seconds, done }` (`done: true` with zeros when `remaining <= 0`).
  3. **Pressing-list email block** (`EmailCapture.tsx`): exact behavior specified in section 8.
  4. **Programme ledger** (`ProgrammeLedger.tsx`):
     - `<section aria-labelledby="programme-ledger-title">` with a header flex row (`mb-1.5 flex flex-wrap items-baseline justify-between`): `<h2 id="programme-ledger-title" className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-cream">OPENING WEEK PROGRAMME</h2>` and `ALL TIMES LOCAL` in `font-mono text-[9px] tracking-[0.14em] text-copper/90`.
     - `<ul className="border-b border-hairline">` of three `<li>` rows separated by `border-top: 1px solid var(--color-hairline)` (`border-hairline` Tailwind borders are also fine).
     - Row grid (`.ledger-row` in CSS): below 1200px `grid-template-columns: 52px minmax(0, 1fr)` with `column-gap: 0.75rem` and `padding-block: 0.5rem`, where the mono copper time sits in column 1 spanning rows 1–2 (`align-self: baseline`), the show title sits in column 2 row 1 (`font-serif text-[15px] font-semibold text-cream`) and the description sits in column 2 row 2 (`mt-0.5 font-serif text-[13px] text-muted`). From 1200px up switch to three columns `54px 150px minmax(0, 1fr)` with time in row 1 column 1, title in column 2 and description in column 3 (`sm` or desktop font size `14px`) all on one baseline.
     - Pure typographic guide — no icons, no cards, no shadows.

- **Footer** (`MicroFooter.tsx`): hairline top border `border-t border-hairline`, `mt-auto` inside the page flex column, inner `flex flex-col items-start justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center lg:px-10 text-xs text-muted`:
  - Left block: copyright line `© Copper Needle Radio Collective · Fictional station demo` and below it (`mt-1 font-mono text-[10px] text-muted/85`) `Emails stay in this browser.`
  - Right `<ul>` (`flex flex-wrap items-center gap-x-5 gap-y-2`):
    - `Signal charter` (`https://example.com`) and `Frequency map` (`https://example.org`) with `target="_blank" rel="noreferrer"`, a small copper `ArrowUpRight` Lucide icon and `<span className="sr-only"> (opens in a new tab)</span>`.
    - `studio@example.com` as a plain `mailto:studio@example.com` anchor with a small copper `Mail` icon (no `target="_blank"`).
    - Links use `text-muted underline-offset-4 hover:text-cream hover:underline` with visible keyboard focus outlines. No attribution credits anywhere in the page.

## 6. Visual centerpiece — broadcast turntable and monitoring console (`TurntableDeck.tsx` + `VuMeter.tsx`)

Build a code-drawn SVG equipment chassis with real HTML buttons overlaid in its bottom control strip. It must scale fluidly (`w-full max-w-125 mx-auto` with `<svg viewBox="0 0 560 660" className="block h-auto w-full">` so aspect ratio is preserved and width:height stays proportional at 342px, 500px and every intermediate width). Put zero images and zero external assets inside it.

### Chassis and materials

- Wrap everything in a `<div className="relative w-full">` containing the SVG, the specular sheen div and the HTML bottom-band controls as siblings.
- Use `<svg ... role="img" aria-label="...">` on the artwork SVG (aria-label describes the console and whether the signal lamp is in `standby` or `ON AIR`); keep interactive `<button>` elements in HTML outside the SVG.
- SVG `<defs>` with unique `cn-` prefixed gradients and patterns:
  - Brushed bronze chassis plate (`#4D3E30` → `#3B3026` → `#362B22` → `#26201A` diagonal/vertical linear gradient) over a bevelled outer metal rim (`#7A644C` → `#4B3C2E` → `#3A2E23` → `#5A4938`), rounded corners (`rx=20` outer, `rx=16` inner plate at `x=11 y=11 width=538 height=638` inside `560×660`), plus a `<pattern>` of horizontal 3px-period lines at ~4% cream opacity for brushed metal grain and a 9% cream inner highlight stroke.
  - Soft drop shadow under chassis via `<filter>` `feGaussianBlur` (`stdDeviation="11"`) on a dark offset rounded rect.
  - Four corner slotted machine screws near `(24,24)`, `(536,24)`, `(24,636)`, `(536,636)`: 7px radial-gradient brass/steel circle with a dark 1.7px slot line rotated to deterministic angles (`32`, `-18`, `54`, `12` degrees).
  - Top serial strip (`y≈19–39`): left riveted dark plate (`#221B15`, `x=40 width=272 height=20`) with tiny rivet dots and centered mono text `MODEL CN-884 · BELT-DRIVE PHONO UNIT` (~8.6px, letter-spacing 1, `#D8C4A4`); right-aligned copper mono stencil `88.4 FM` in `font-weight 600` (`#D97742`).

### Vinyl platter and record

- Recessed circular well centered at `(222, 366)` radius `184` (`r=186` dark rim shadow, radial gradient `#080706` → `#14110E` → `#050404`, faint outer cream rim highlight).
- Platter + record rotating group `<g className="platter-rotor">` styled in CSS with:
  - `transform-box: view-box; transform-origin: 222px 366px;`
  - `animation: platter-spin var(--spin-duration, 3.6s) linear infinite;` and `@keyframes platter-spin { to { transform: rotate(360deg); } }`.
  - Inline `--spin-duration` set from state: `'3.6s'` for 33⅓ and `'2.7s'` for 45 RPM (4:3 speed ratio, visually calm).
  - Platter rim circle `r=171` dark machined gradient and **96 strobe dots** at radius `166` (`r=1.15`, cream at 0.26 opacity) distributed evenly around `(222, 366)` so they rotate with the platter.
  - Vinyl disc circle `r=160` filled with a radial gradient (`#1D1A17` → `#171412` → `#0C0B0A` → `#13100E` → `#1B1714` → `#0A0908`) and a thin `0.16` opacity cream outer edge stroke.
  - **34 concentric groove `<circle>` rings**: radii starting at `70` incrementing by `2.2` with a slightly wider `4.1` step every 8th ring to suggest track bands (max radius ~153, leaving a lead-in margin before 160). Give them deterministic `stroke="#E9DCC2"` `stroke-opacity` values varying between `0.06` and `0.22` (for example `0.06 + ((i * 11) % 17) / 100`) and stroke widths `1` on every 5th ring, `0.65` otherwise.
  - **Cream paper center label** inside a nested `<g transform="translate(222 366)">` so label coordinates are local and upright at 0°:
    - Circle `r=58` filled with warm cream radial gradient (`#F8F0DC` → `#F3E9D2` → `#E6D7B8`), copper inner ring `r=51.5` (`#D97742`, 1.2px) and hairline rings `r=55.5` and `r=58` in deep copper `#A94E24`.
    - Stacked IBM Plex Mono label text centered on x=0: `COPPER NEEDLE` at `y=-27` (9.6px, weight 600, letter-spacing 1.2, fill `#1A1614`), copper hairline divider at `y=-19`, `SIDE A` at `y=-8` (8px, letter-spacing 2, `#7A4322`), small side texts `88.4` (`x=-28, y=4`, 6.5px, `#6B533F`) and `STEREO` (`x=29, y=4`, 6px) flanking the spindle, dynamic RPM text (`33⅓ RPM` or `45 RPM`) at `y=23` (10.5px, weight 600, fill `#1A1614`), and catalogue number `CN-001` at `y=35` (7.5px, letter-spacing 2, `#A94E24`).
    - Center spindle hole circle `r=4.5` (`#120F0D`).
  - **Stationary silver spindle cap** outside the rotating group at `(222, 366)` (`r=6.5` radial chrome gradient `#FFFDF7` → `#CFC7BA` → `#7D7468` plus a tiny specular dot) so the spindle highlight stays lit from above while the label rotates beneath it.
- **Conic-gradient specular sheen overlay** (HTML div positioned over the vinyl circle, sibling above the SVG):
  - Positioned with percentages relative to the `560×660` box so it aligns at any rendered width: `left: 39.6429%` (`222/560`), `top: 55.4545%` (`366/660`), `width: 57.1429%` (`320/560`), `aspect-square`, `-translate-x-1/2 -translate-y-1/2`, `rounded-full`, `pointer-events-none`.
  - Background `conic-gradient` with two opposing soft cream light wedges (~`rgb(243 233 210 / 0.16)` peaking at ~20° and ~`0.14` at ~202°, falling to transparent by 74° and 256°), radial `mask-image` (and `-webkit-mask-image`) making the inner label area transparent (`transparent 36%, #000 37.5%, #000 98.5%, transparent 100%`) so sheen appears only on grooves, with `mix-blend-mode: screen`.

### S-shaped tonearm assembly (right side)

- Pivot/gimbal center at `(484, 258)`.
- Counterweight extending up-right from pivot toward `(514, 235)` inside `<g transform="rotate(-21 514 235)">`: rounded brass cylinder rect (`34×20`, `rx=5`) with knurling lines and a chrome stub shaft connecting to pivot.
- Gimbal stack at `(484, 258)`: `r=28` brass outer bearing ring, `r=21` dark inner ring with cream hairline, `r=13` chrome cap, soft offset drop shadow.
- Wrap the arm tube and headshell (everything that swings, counterweight can stay inside or move with it) in `<g className="tonearm-pivot" style={{ transform: parked ? 'rotate(-65deg)' : 'rotate(0deg)' }}>` where `.tonearm-pivot` has `transform-box: view-box; transform-origin: 484px 258px; transition: transform 680ms var(--ease-out);` (`transition: none` under reduced motion).
- S-curved metallic tube path (stroke `url(#cn-arm-tube)` gradient, width 8.5, `stroke-linecap="round"`, with a soft dark drop shadow stroke width 11 underneath and a 1.4px cream highlight path offset 1.5px up):
  `M 484 258 C 490 306, 458 326, 422 316 C 402 310, 388 296, 368 293`
  This curves down out of the gimbal and sweeps left-up so the arm tube itself stays just outside the vinyl outer edge while the headshell overhangs the outer grooves.
- Headshell polygon near `(368,284) (343,295) (347,308) (372,297)` in dark charcoal with a warm border stroke, small silver bayonet line, copper cartridge accent polygon (`#D97742`) under the front edge, cream stylus tip line reaching `(340.5, 313)` (which lands on the outer groove area at ~130px from record center) and a curved chrome finger-lift hook `M 369 286 L 379 278`.
- Armrest fork on the right bench strip below the pivot (`x≈457–469`, `y≈398–422`): dark/bronze post with a small U-shaped chrome/brass fork opening upward at the top. With default position `0deg` the stylus rests on the outer grooves and the armrest is empty; clicking the `Park` button sets `parked` true, rotating the arm to `-65deg` so the headshell swings off the record and comes to rest above the fork and the button label becomes `Cue`. Clicking `Cue` returns it to `0deg`. In the `Cue`/`Park` button set an `aria-label` describing the action (`Park tonearm on its rest` when playing, `Cue tonearm onto the record` when parked).

### Two analog VU meters (`VuMeter.tsx`)

- Render each meter as a reusable React component returning an SVG `<g transform={`translate(${x} ${y})`}>` in a `236×100` local box, with unique ID prefixes per meter (`left`, `right`) so gradient and clipPath IDs never collide.
- Place a dark meter-bridge housing on the chassis (`x=32 y=48 width=496 height=120 rx=10`, `#1B1612` with inner highlight) and render left meter at `(40, 55)` and right meter at `(284, 55)` with tiny engraved captions below them (`LEFT · PHONO STAGE` and `RIGHT · MONITOR`, 7px mono `#B3A48F`).
- Inside each VU meter:
  - Dark rounded bezel (`236×100`, fill `#14100D`, 2px near-black stroke) with a subtle copper inner trim line (`strokeOpacity 0.25`).
  - Cream dial face `x=5 y=5 width=226 height=88 rx=4` with warm cream linear gradient (`#F6ECD6` → `#EFE3C8` → `#E2D0AE`) and a warm amber radial backlight glow overlay (`#F5B14C` at ~34% opacity at bottom center fading to 0).
  - All scale graphics inside a `<g clipPath="url(#...)">` clipped to the cream face rectangle:
    - Scale geometry: pivot at `(118, 134)` below the visible window. Helper `polar(radius, deg)` maps angles clockwise from straight up (`0deg` = up, negative = left, positive = right).
    - Scale arc at radius `106`: black segment from `-46deg` to `+22deg` (`stroke="#1A1614"`, width 1.2) and **red peak arc** from `+22deg` to `+46deg` (`#D94836`, stroke-width `3.4`).
    - 25 minor ticks from `-46deg` to `+46deg` (r=100 to r=106, thin, 0.55 opacity).
    - Seven major dB ticks with mono labels at radius `84` (8px, weight 600):
      `-20` at `-46deg`, `-10` at `-31deg`, `-7` at `-20deg`, `-5` at `-10deg`, `-3` at `2deg`, `0` at `+22deg` (red `#C73725` for `0` and `+3`), `+3` at `+46deg`. Major ticks run from r=95 to r=106 in black (or red in the peak zone).
    - `VU` lettering at `(118, 72)` (`font-family: 'Source Serif 4', Georgia, serif`, 15px, weight 600, letter-spacing 1, fill `#1A1614`) and `dB` below at `(118, 82)` (7px mono, letter-spacing 1.2, `#5C4A38`).
    - Small channel tag box top-left (`L` or `R` inside a 14×13 rounded rectangle outline at `(11, 12)`) and a small red peak LED dot with faint halo at top-right `(220, 18.5)`.
    - Needle `<g className="vu-needle">` pointing straight up from pivot before rotation (`path` from `(PIVOT_X - 1.2, 138)` to tip `(PIVOT_X, 31)` and back to `(PIVOT_X + 1.2, 138)`, fill `#1A1614`), styled via inline CSS custom properties `--rest-angle` (`'-8deg'` for L, `'4deg'` for R) and `--vu-period` (`'2.6s'` / `'2.1s'`). CSS `.vu-needle` uses `transform-box: view-box; transform: rotate(var(--rest-angle)); animation: vu-sway var(--vu-period) ease-in-out infinite alternate;` where `@keyframes vu-sway` oscillates between `rotate(calc(var(--rest-angle) - 3.5deg))` and `rotate(calc(var(--rest-angle) + 4deg))`. Add a small brass pivot cap circle at `(118, 94)` (`r=5.5`).
    - Subtle diagonal glass reflection polygon across the cream face (`#FFFDF5` at 16% opacity) and a faint 8px inner top shadow gradient.

### Backlit jewel lamp, knobs, toggles and bottom controls

- **Rotary knobs and toggle switches** on the right bench strip below the tonearm:
  - Three small brushed-brass rotary knobs centered at `(436, 458)`, `(480, 458)` and `(524, 458)` with radius `r=13`: ring of 11 radial tick lines around the knob (from `-135deg` to `+135deg` every 27°), radial brass body gradient, darker inner cap circle, cream indicator notch line at deterministic angles (`-42deg`, `8deg`, `36deg`), and tiny mono labels `GAIN`, `BASS`, `TONE` below each knob.
  - Two small toggle switches below them (`cx=458` and `cx=502`, `cy≈513`): dark mounting plate (`22×22`, `rx=4`), hex brass nut circle, chrome lever pointing up (left switch on) or down (right switch off), tiny labels `PHONO` and `MONO` below.
- **Bottom control band** (`y=562` to `y=642`): recessed dark band plate (`x=32 width=496 height=80 rx=9`, fill `#1A1511`) containing:
  - **Jewel signal lamp** drawn in SVG at `(62, 602)`: soft outer radial halo circle (`r=35`, warm amber gradient `#F08A4B` at 0.6 opacity fading out when `live === false`, bright copper-red `#E04836` halo at 0.8 when `live === true`), brass bezel ring (`r=22.5` metallic brass gradient), dark inner ring (`r=18`) and domed jewel lens (`r=15.5` radial gradient — warm amber `#FFE8B8 → #F2A94B → #B86A22 → #7A4114` during countdown; bright copper-red `#FFD6C8 → #E04836 → #A82719 → #6E170E` when `live` — pass `live={left.done}` from the page). Add subtle cut-glass highlight arcs and a cream specular ellipse.
  - **Real HTML interactive controls** in an absolutely positioned flex overlay aligned to that band (`top: 85.2%; height: 12%`, `inset-x-3 sm:inset-x-5`, `flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5`):
    - Left status text group (padded left so it sits cleanly right of the jewel lens, e.g. `pl-11 sm:pl-14`): `STANDBY` in `text-copper-bright` (or `ON AIR` in `text-live` when live) in `font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.16em]`, plus a sub-label `WARMING UP` (or `TRANSMITTING` when live) in `text-muted` visible from `md` up.
    - Right controls (`flex flex-wrap items-center gap-2`):
      1. Speed selector `<div role="group" aria-label="Platter speed" className="flex items-center gap-0.5 rounded border border-hairline bg-console p-0.5">` with two real `<button type="button">` buttons labelled `33⅓` and `45`. Each has `aria-pressed={rpm === ...}`: active button gets `bg-copper font-semibold text-console rounded-sm px-2 py-1.5 font-mono text-[11px] leading-none` (dark `#1A1614` text on bright copper `#D97742` for >5.5:1 contrast), inactive gets `bg-transparent text-muted hover:text-cream` with identical sizing. Clicking sets RPM state, switches rotation duration (`3.6s` ↔ `2.7s`) and updates the vinyl label text (`33⅓ RPM` ↔ `45 RPM`) and `aria-pressed`. Under reduced motion the disc does not spin, but label text and `aria-pressed` still update cleanly.
      2. Cue/Park `<button type="button">` (`rounded border border-hairline bg-chassis px-2 sm:px-2.5 py-1.5 font-mono text-[10px] sm:text-[11px] text-cream hover:border-copper/60 hover:text-copper-bright`) with a small `Disc3` icon and label `Park` (when playing) or `Cue` (when parked) plus descriptive `aria-label`.
- **Below the chassis** (HTML centered captions):
  - Spec line: `STEREO · 33⅓ / 45 RPM · WARM PHONO STAGE` in `font-mono text-[10px] sm:text-[11px] tracking-[0.12em] text-muted` (`leading-relaxed`, wraps safely if ever needed).
  - Bench caption: `ANALOG BENCH TEST · MODEL CN-884` in `font-mono text-[10px] tracking-[0.12em] text-copper/90`.
  - Small hint: `Select 33⅓ or 45 RPM to switch platter speed.` in `font-mono text-[11px] text-muted/85`.

## 7. Pressing-list email capture behavior

Implement a small `useSyncExternalStore` store in `src/store/waitlist.ts` and guarded storage helpers in `src/lib/storage.ts`.

- **Storage helpers (`src/lib/storage.ts`):**
  - Derive `brandSlug` in `src/lib/brand.ts` from `content.brand.name` lowercased with runs of non-alphanumeric characters replaced by `-` and trimmed of leading/trailing hyphens (`Copper Needle` → `copper-needle`).
  - `storageKey = `${brandSlug}:waitlist`` → `copper-needle:waitlist`.
  - `safeGet<T>(key): T | null` wraps `window.localStorage.getItem(key)` and `JSON.parse` in `try { ... } catch { return null }`.
  - `safeSet<T>(key, value): boolean` wraps `window.localStorage.setItem(key, JSON.stringify(value))` in `try { ... return true } catch { return false }`.
  - `safeRemove(key): void` wraps `window.localStorage.removeItem(key)` in `try { ... } catch { }`.
- **Store (`src/store/waitlist.ts`):**
  - State shape `{ email: string, saved: boolean }`, initial `EMPTY = { email: '', saved: false }`.
  - On module init, `readStored()` calls `safeGet(storageKey)` and returns `{ email: raw.email, saved: true }` only if the parsed value is a non-array object with `raw.saved === true` and a non-empty trimmed string `raw.email`; otherwise returns `EMPTY`.
  - `save(email: string): boolean` builds `{ email, saved: true }`, calls `safeSet` first — if `safeSet` returns `false`, return `false` immediately without mutating store state; if `true`, update module `state` and notify all listeners and return `true`.
  - `clear(): void` calls `safeRemove(storageKey)` and **always** sets `state = EMPTY` and notifies listeners, even when `localStorage.removeItem` throws.
  - `useWaitlist()` returns `useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)` with `getServerSnapshot` returning `EMPTY`.
- **Form UI (`EmailCapture.tsx`):**
  - Visible `<label htmlFor="pressing-list-email" className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-copper">JOIN THE PRESSING LIST</label>` with right-aligned tag `ONE DISPATCH · ZERO NOISE` (`text-[9px] text-muted`), and below it copy `Leave an email for one dispatch at launch — stored locally in this demo.` in `font-serif text-[13.5px] text-muted` (give it `id="pressing-list-hint"`).
  - Form has `noValidate` and `onSubmit`. Row layout: `flex flex-col gap-2.5 sm:flex-row` (stacked input over full-width button on narrow screens, horizontal row from 640px up). Input classes include `capture-input h-11 min-w-0 flex-1 rounded px-3.5 font-mono text-[13px]` (custom CSS in `index.css`: `1px` `hairline` border, `recess` background, `cream` text, placeholder `rgb(179 164 143 / 0.58)`, hover border copper 0.45, focus copper border with `0 0 0 2px console, 0 0 0 4px rgb(217 119 66 / 0.5)` ring, `[aria-invalid='true']` border in copper-bright).
  - Input attributes: `id="pressing-list-email"`, `name="email"`, `type="email"`, `inputMode="email"`, `autoComplete="email"`, `spellCheck={false}`, `placeholder="selector@example.org"`, controlled `value`, `aria-invalid={invalid || undefined}` and `aria-describedby` pointing to hint id plus message id when an error is shown (hint id only otherwise).
  - Submit button: `type="submit"` with classes `h-11 shrink-0 whitespace-nowrap rounded bg-copper px-4 font-mono text-[12px] font-semibold text-console transition-colors hover:bg-copper-bright` reading `Notify my dial`.
  - Validation: on submit prevent default, `value = draft.trim()`, test `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`. If invalid: `setInvalid(true)`, clear `blocked`, focus `inputRef.current`, render `<p role="alert" className="mt-2 font-mono text-xs leading-snug text-copper-bright">` with `content.capture.invalid`. Clear `invalid` as soon as the user edits the input.
  - Valid submit: call `waitlistActions.save(value)`. If it returns `false` (storage blocked), keep form mounted, leave `saved === false`, set local `blocked` state `true` (which renders the inline `role="alert"` `storageBlockedInline` message linked via `aria-describedby`) and call `onNotice(content.capture.storageBlocked)` to show the toast. If it returns `true`, clear `blocked` and `invalid`.
  - Saved state (`saved === true`): crossfade (220ms, duration 0 when reduced motion) to a confirmation banner (`rounded-md border border-copper/40 bg-recess px-3.5 py-2.5`) with a circular green-tinted `Check` badge (`bg-good/15 text-good`), `On the pressing list:` small mono label, the real saved email (`break-all font-mono text-[13px] font-medium text-cream`) and a secondary `Forget this address` button (`rounded border border-hairline bg-chassis px-2.5 py-1.5 font-mono text-[11px] text-cream hover:border-copper hover:text-copper-bright`).
  - `Forget this address` handler: remember current saved email, set a `focusNext` ref flag `true`, call `waitlistActions.clear()` (works even if storage throws), pre-fill local draft with the remembered email, clear `invalid`/`blocked`, fire `onNotice(content.capture.removed)` toast, and in a `useEffect` on `saved` focus the input once it remounts when `focusNext.current` is true (then reset the flag).
  - Below either state always show a lock line: `Lock` Lucide icon (12px, copper, `strokeWidth={1.75}`) + `Saved in this browser only — this demo sends nothing.` in `font-mono text-[11px] text-muted`.

## 8. Toast, motion and reduced-motion specification

- **Toast (`Toast.tsx`):**
  - Fixed container `pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4` with `role="status"` and `aria-live="polite"`. Never use `window.open` or browser `alert()`.
  - Uses `AnimatePresence` from `motion/react`: inner plate is `pointer-events-auto max-w-md rounded-md border border-copper/50 bg-chassis px-4 py-2.5 text-center font-mono text-xs leading-relaxed text-cream` with a soft dark shadow. Non-reduced motion: enters from `{ opacity: 0, y: 8 }` to `{ opacity: 1, y: 0 }` over ~0.22s, exits over 0.2s; reduced motion: `initial: false` and duration `0`.
  - `useEffect` sets a `window.setTimeout(onDismiss, 4500)` timer whenever `message` is non-null and clears it on cleanup or when message changes — auto-dismiss after ~4.5 seconds, no focus theft.
- **Page entrance choreography (`Soon.tsx`):**
  - Use a local `enter(delay, { y = 10, duration = 0.55 })` helper with `useReducedMotion()` from `motion/react`:
    - When `reduce` is true: return `{ initial: false, animate: { opacity: 1, y: 0 } }` so elements render immediately at full opacity and final position.
    - Otherwise return `{ initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { duration, delay, ease: EASE } }`.
  - Suggested delays: header `0.02s` (y=0, 0.45s), intro `0.06s`, console deck `0.14s`, countdown `0.18s`, email capture `0.24s`, programme ledger `0.30s`. All content is visible and interactive immediately under reduced motion.

## 9. Accessibility and reduced-motion rules

- `html lang="en"`, one `h1` for the headline, semantic `header`, `main`, labelled `section` blocks and `footer`.
- Every interactive control is reachable by keyboard and shows a 2px copper-bright focus outline with 3px offset. Input errors are announced (`role="alert"`) and linked with `aria-describedby` + `aria-invalid`.
- `role="timer"` with `aria-label` on the live countdown; separate `sr-only` `role="status"` for the single transition announcement at zero. Toast is a persistent `role="status"` `aria-live="polite"` region.
- Under `@media (prefers-reduced-motion: reduce)` in `src/index.css`:
  - `.platter-rotor` and `.vu-needle` set `animation: none !important`.
  - `.vu-needle` sets `transform: rotate(var(--rest-angle, 0deg)) !important`.
  - `.tonearm-pivot` and `.capture-input` set `transition: none !important` (tonearm snaps instantly to cued or parked position).
  - Motion library entrances and crossfades use `useReducedMotion()` to render `initial: false` / duration `0`.
  - Wall clock and countdown continue updating every second because they convey time information.

## 10. Favicon and repository metadata

- `public/favicon.svg`: original 64×64 rounded dark espresso (`#1A1614`) square with a subtle hairline inner border, a copper-rimmed vinyl record with cream centre label, and a copper tonearm arcing down to a cream headshell. No third-party logos.
- `meta.json` for a gallery item entry:
  - Keep the existing `$schema` field referencing the repository's `schema/template.schema.json` file, plus `type` `"templates"`, `slug` matching its containing folder, `category` `"landing-page"`, `createdAt` `"2026-12-21"`, `license` `"MIT"`, `entry` `"index.html"`, `preview` `"preview.webp"`, `buildOutput` `"dist"`, `models` `["WorkBuddy:DeepSeek-V4.1-Flash"]` (when preserving the original initial-build model attribution), and `stack` `["vite", "react", "typescript", "tailwindcss", "motion"]`.
  - `title`: `Copper Needle 88.4 — Vinyl Radio Launch Countdown` (2–80 chars); `description`: 20–240 character English summary of the vinyl radio countdown, console, local-only signup and programme ledger.
  - `style`: `"tactile"`, `source`: `{ "type": "original" }` (no `url`), `tags`: `["coming-soon", "countdown", "vinyl", "radio", "retro-console", "dark"]`.
  - `i18n` contains only `zh` with `title` and `description` (Chinese card title `Copper Needle 88.4 黑胶电台开播倒计时` and a 20–240 character trimmed Chinese description about the fictional 88.4 FM vinyl radio console, countdown, local pressing list and schedule — no extra keys).

## 11. Acceptance criteria checklist

Verify each item before accepting:

- [ ] `npm run build` (running `tsc --noEmit && vite build`) succeeds with exit 0 inside the item folder.
- [ ] `dist/index.html` has a non-empty `<title>` matching `Copper Needle 88.4 — Vinyl Radio Launch Countdown`, non-empty `<meta name="description" content="...">`, `<meta name="theme-color" content="#1A1614">` and relative `./assets/...` asset paths; local font `.woff2` files exist in `dist/assets/`.
- [ ] Tailwind canonical class scan over `.html`, `.css`, `.js`, `.ts` and `.tsx` files reports zero non-canonical utilities (no bracket integer `px` spacing, no bracket decimal opacity, no bracket `deg` rotation, scale or z-index brackets).
- [ ] No external network requests at runtime in headless browser checks; zero console errors, zero uncaught page errors and zero failed resource loads.
- [ ] Zero horizontal overflow at viewport widths 1440, 1024, 768, 390 and 320 (`document.documentElement.scrollWidth <= window.innerWidth`).
- [ ] At 1440×900 with `prefers-reduced-motion: reduce` and `colorScheme: 'light'` emulated, header, full two-column main grid (`1.08fr` left / `0.92fr` right) and footer are all visible inside the 900px viewport with entrance elements at `opacity: 1` and the turntable label upright.
- [ ] Desktop grid is asymmetric (`1.08fr` editorial/countdown/capture/ledger on the left, `0.92fr` turntable console on the right), never a centered hero column; there are no feature icon chips anywhere.
- [ ] Mobile stacking order at 390px is: intro (overline/headline/lead), turntable deck, countdown, pressing-list capture, programme ledger, then footer; header wraps cleanly.
- [ ] Speed buttons `33⅓` and `45` are real `<button type="button">` elements with `aria-pressed`; clicking `45` sets `aria-pressed="true"` on `45` and `"false"` on `33⅓`, changes vinyl label text to `45 RPM` and changes `--spin-duration` to `2.7s` (clicking `33⅓` restores `33⅓ RPM` and `3.6s`). With reduced motion the record never rotates; without reduced motion it rotates continuously around `(222, 366)`.
- [ ] Cue/Park button swings the tonearm between record outer grooves (`0deg`, stylus over grooves) and armrest fork (`-65deg`) instantly under reduced motion and smoothly otherwise, updating its label between `Park` and `Cue`.
- [ ] VU meters show cream dials, `-20 -10 -7 -5 -3 0 +3` scale ticks, red peak arc, `VU`/`dB` text and needles; under reduced motion needles are static at `-8deg` and `4deg`.
- [ ] Countdown shows four two-digit padded values counting down to `2027-02-20T20:00:00Z` with `Basement Studio B · Live on 88.4 FM` and `20 FEB 2027 · 20:00 UTC` visible. When system time is past that date, countdown, header status pill and jewel lamp all switch cleanly to `ON AIR` without layout jump.
- [ ] Email validation: submitting `not-an-email` keeps the form open, focuses the input, sets `aria-invalid="true"`, links the error via `aria-describedby` and renders a `role="alert"` message.
- [ ] Saving a valid email (e.g. `selector@example.org`) shows the saved confirmation banner containing that exact address, persists `{"email":"selector@example.org","saved":true}` in `localStorage` under `copper-needle:waitlist`, restores it on reload, and `Forget this address` clears both `localStorage` and in-memory state, returns the form and focuses the input. With `localStorage.setItem` forced to throw, the form stays visible, nothing is marked saved, and both an inline error and a `role="status"` toast appear; `Forget this address` still resets state cleanly when `localStorage` throws.
- [ ] Programme ledger shows `OPENING WEEK PROGRAMME`, `ALL TIMES LOCAL` and the three specified time/title/description rows without horizontal overflow.
- [ ] Footer shows `© Copper Needle Radio Collective · Fictional station demo` and `Emails stay in this browser.` and links only to `https://example.com`, `https://example.org` and `mailto:studio@example.com` (no subpaths, no other external domains in `src/` or `index.html` apart from the standard `http://www.w3.org/2000/svg` XML namespace if emitted).
- [ ] `localStorage` appears in `src/` only inside `try/catch` blocks (in `src/lib/storage.ts`) and comments.
- [ ] `meta.json` has `source: { "type": "original" }`, `style: "tactile"`, no old concept tags, and valid trimmed `i18n.zh` card strings.
