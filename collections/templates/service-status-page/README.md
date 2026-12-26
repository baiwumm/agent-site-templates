# Pelagic Array — Buoy Telemetry Status Page

A single-page status demo for **Pelagic Array**, a fictional open-water buoy telemetry network operated by the invented **Helwick Marine Observatory** across six coastal sensor moorings in fictional **Helwick Bay**. The page pairs a hand-drawn nautical chart with a network transmission console, per-station environmental readouts and 90-day histories, a filterable event log, and an honest local-only subscription preview.

Every figure is a fixed sample snapshot committed in `src/content.ts`. There is no backend, no live monitoring, no clock read, no randomness, and no network fetch.

## What it is for

- Demonstrating how a status page can feel domain-specific — nautical survey cartography, sonar-teal signals, and mono telemetry values — rather than a generic SaaS component list.
- Showing an accessible way to present 90-day histories at a glance without turning 90 daily marks into 90 keyboard tab stops.
- Serving as a clean reference for React 19 + TypeScript + Tailwind CSS v4 interactive client state (selection, filtering, timeline expansion, range scrubbing, and form validation) with zero storage or network side effects.

## Page structure and interactions

| Section | Contents | Interactions and accessibility |
| --- | --- | --- |
| Header (`Header.tsx`, `BrandMark.tsx`) | Deep chart navy `#0B2534` band, original SVG buoy mark with radio arcs above a waterline, `Pelagic Array` wordmark, mono bay snapshot sub-label (`brand.chartSubLabel`: `'Helwick Bay'.split(' ')[0].toUpperCase() + ' BAY TELEMETRY · SAMPLE SNAPSHOT'`), anchor links `Network` (`#network`), `Stations` (`#stations`), `Log` (`#log`), `Updates` (`#updates`), mint status pill `All 6 buoys transmitting` | Pure anchor links to existing section ids; visible mint focus rings on dark navy; brand, pill, and nav wrap cleanly on narrow screens |
| Hero lead (`Hero.tsx`) | Subtle 48px lat/lon grid on cool foam `#F2F6F7`, mono eyebrow `OCEAN OBSERVATION STATUS · STATIC DEMO SNAPSHOT`, fixed window note `Sep 14 – Dec 12, 2026`, `All 6 buoys transmitting.` headline, fictional-network summary, two anchor CTAs (`Inspect station histories`, `Read event log`), summary meta row | Smooth anchor scrolling only when reduced motion is not requested; entrance rise animation disabled and forced fully opaque under reduced motion |
| Coastal array map (`NetworkMap.tsx`) | Inline SVG nautical chart (`viewBox="0 0 640 400"` in an `aspect-[16/10]` stage): hatched landmass `#E4ECEE` and coastline, 4 dashed isobath contours (`20 m`, `50 m`, `100 m`, `200 m`) with water-halo labels, lat/lon frame and fictional degree labels, `Shore relay HQ` icon on the coast, dashed cyan telemetry links to 6 buoy positions, and a compact selected-station readout panel | Six real HTML `<button>` markers overlaid in percentage coordinates with `aria-pressed` and selected ring highlight. Click, tap, or pointer hover selects a station and updates the `aria-live="polite"` readout (code, region, state, name, role, 2 metric values, and 90-day mean uptime); selected link turns solid teal. `View card` anchor scrolls to `#station-st-01` (or the selected card id) |
| Network telemetry console (`TelemetryConsole.tsx`) | Deep navy card with computed `99.87%` aggregate uptime (`90-day aggregate transmission uptime`), legend, **30×3 square heat-tape** (`grid-cols-[repeat(30,minmax(0,1fr))]`, `aspect-square` tiles in mint `#5EEAD4`, amber `#F59E0B`, red `#DC2626`), month boundary ruler (`Sep 14`, `Oct 1`, `Nov 1`, `Dec 12`), day range scrubber, `aria-live` readout strip, 4 event-day quick-jump buttons, footer stats, and an off-screen 90-row `<table>` | Heat-tape tiles respond to click and hover (`tabIndex={-1}` so they do not create 90 tab stops); the single `<input type="range" min="0" max="89">` is the keyboard tab stop with arrow-key support, `<output>` date label, and `aria-valuetext`. Initial day is index `50` (Nov 3) so the readout is populated on load. Format: `Nov 3 · Degraded signal · 97.08% sample uptime` |
| Monitoring stations (`StationsSection.tsx`) | `Monitoring stations` heading, region filter pills (`All` 6, `North transect` 3, `South shelf` 2, `Coastal` 1) with counts and `aria-pressed`, responsive 3×2 card grid (`grid-cols-1 md:grid-cols-2 xl:grid-cols-3`). Each card has `id="station-<id>"` (e.g. `station-st-01`), code badge, region tag, `Transmitting` chip, name, role, 2-column mono metric readouts, slim 90-segment SVG ribbon, range labels, and bottom uptime + event-day count | Region filter buttons actually filter the card grid. Each ribbon is one `<svg>` of 90 `<rect>` segments with native `<title>` tooltips (`Oct 14 · Signal lost · 95.00%`) and a `sr-only` prose summary per station — zero horizontal overflow even at 390px |
| Event log (`IncidentsSection.tsx`) | `Signal & maintenance log` heading, filter pills `All` (4), `Signal events` (`incident`, 3), `Maintenance` (`maintenance`, 1) with counts and `aria-pressed`. Desktop two-column timeline items on a continuous vertical spine: `w-28` left date rail (mono date, year, `Day n / 90`) plus spine node and white card on the right with kind pill (`Signal event` / `Maintenance`), status chip, resolution badge + duration, `h3` title, affected station scope, summary, and expandable timestamped updates | Each card has a native toggle button with `aria-expanded` and `aria-controls` (`View response timeline` / `Hide response timeline`) and `role="region"` panel. Newest event (Nov 3, index 50) starts expanded by default; multiple events can be open; state persists across filter changes |
| Updates / Subscribe (`SubscribeSection.tsx`) | Two-column layout: left white card with `Incident alerts` / `Monthly array digest` native radio cards, email input with `aria-invalid` and `role="alert"` inline error text, submit button, mono demo disclaimer, and confirmation card with reset button. Right deep-navy methodology card explains the fixed window, worst-of-buoys rule, mean uptime formula, and non-SLA disclaimer, plus `mailto:watchdesk@example.com` | Honest local-only demo: regex email validation runs in browser memory only. On valid submit the confirmation explicitly states that the sample address was **not stored or sent anywhere** and **no network request was made**. Code never touches `localStorage`, `sessionStorage`, cookies, or `fetch` |
| Footer (`Footer.tsx`) | Light hairline-bordered footer with buoy mark and `Pelagic Array` wordmark, `Pelagic Array · Fictional buoy telemetry demo`, `Data is a static 90-day sample snapshot · Helwick Marine Observatory (fictional)`, internal section anchors, IANA root link `https://example.org`, and `mailto:watchdesk@example.com` | No attribution credit links and no third-party outbound links |

## Stack

- **React 19 + TypeScript** (strict, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`) and **Vite 8** with `base: './'` so `dist/index.html` references `./assets/...` and `./favicon.svg` relatively and works under sub-path hosting. Build script runs `tsc --noEmit && vite build` and outputs to `dist/`.
- **Tailwind CSS v4** via `@tailwindcss/vite`, CSS-first `@theme` tokens and `@utility` helpers in `src/index.css`. Only canonical utilities are used for spacing, opacity, rotation, and z-index.
- **Icons:** `lucide-react` (`ArrowDown`, `Radio`, `ChevronDown`, `Bell`, `CircleAlert`, `CircleCheck`, `Mail`, `RotateCcw`). Brand mark, favicon, nautical chart, buoy glyphs, and station ribbons are original inline SVG.
- **Fonts (self-hosted via Fontsource, bundled locally):** `Hanken Grotesk Variable` (`@fontsource-variable/hanken-grotesk`) for `--font-sans` and `--font-display`, and `Fira Mono` weights 400 and 500 (`@fontsource/fira-mono/400.css`, `500.css`) for `--font-mono`. See [ASSETS.md](./ASSETS.md) for licences and full asset credits.
- **State:** local `useState` only — no router, global store, analytics, cookies, or persistent storage.

## Run and build (item-local)

Requires Node.js 20.19+ or 22.12+ and npm. Run all commands inside `collections/templates/service-status-page` (this item folder); it never depends on root packages.

```bash
cd collections/templates/service-status-page
npm install --no-audit --no-fund
npm run dev       # Vite dev server for local editing
npm run build     # tsc --noEmit && vite build -> dist/
npm run preview   # serve the production dist/ locally
```

The production build in `dist/` is fully static: `index.html` plus locally bundled JS, CSS, and `.woff2` font files in `dist/assets/` (using relative `./assets/` paths), and `favicon.svg`. Serve `dist/` from any static host or sub-path; no backend is required.

## Data model and 90-day computation rules

Everything lives in `src/content.ts` as the single source of truth:

- **Fixed window:** `DAY_COUNT = 90`, `WINDOW_START_ISO = '2026-09-14'`, `WINDOW_END_ISO = '2026-12-12'`, `WINDOW_YEAR = 2026`. `sampleWindow` exposes start/end labels (`Sep 14`, `Dec 12`); `dayLabel(index)` and `dayISO(index)` derive labels purely from `Date.UTC` arithmetic on `WINDOW_START_ISO` (`T00:00:00Z`, `getUTCMonth`, `getUTCDate`) — never the local clock.
- **Deterministic series:** `series(overrides)` returns 90 entries, defaulting to `'operational'` with literal index overrides only. `DayStatus` values are `'operational' | 'degraded' | 'outage'`, mapped by `statusLabels` to `Transmitting`, `Degraded signal`, `Signal lost`.
- **Daily uptime:** `dayUptime(status, index)` returns `'100.00%'` for operational days and `dayUptimeNotes[index]` for interrupted days (`98.61%` at index 16, `95.00%` at index 30, `97.36%` at index 43, `97.08%` at index 50).
- **Six stations:** `stations` holds `id` (`st-01`…`st-06`), `code` (`ST-01`…`ST-06`), `name`, `role`, `region` (`North transect`, `South shelf`, `Coastal`), `readings` (two metric/value pairs), current `status` (all six `'operational'` → `Transmitting`), 90-day `days`, computed `uptime` (`meanDailyUptime(days)`), computed `eventDays`, and percentage `map` coordinates in water. Each station's overrides touch only the 4 event days:
  - index 16 (Sep 30, maintenance): `ST-01`, `ST-02`, `ST-06` degraded
  - index 30 (Oct 14, outage): `ST-05` outage
  - index 43 (Oct 27, degraded): `ST-02`, `ST-03` degraded
  - index 50 (Nov 3, degraded): `ST-04`, `ST-06` degraded
- **Aggregate series (`aggregateDays`):** for each day index, the worst state across all six station series (`outage` > `degraded` > `operational`), computed with a pure `reduce`. Because station overrides occur only on `{16, 30, 43, 50}`, the aggregate has exactly 86 operational days, 3 degraded days, and 1 outage day.
- **Computed aggregate uptime:** `meanDailyUptime(aggregateDays)` averages `Number.parseFloat(dayUptime(status, index))` over all 90 days and formats with `.toFixed(2)` + `'%'`, yielding `99.87%` (`100 - (1.39 + 5.00 + 2.64 + 2.92) / 90`). `healthPanel.headline`, `hero.title`, `header.statusPill`, and methodology copy all derive from these computations rather than hardcoded strings.
- **Incident alignment:** `noteDayIndexes` (`maintenance: 16`, `batteryIsolation: 30`, `highSwell: 43`, `relayStorm: 50`) drive both station series overrides and `incidents[].dayIndex`. Each incident's `date`, `isoDate`, and `year` are computed from `dayLabel(dayIndex)`, `dayISO(dayIndex)`, and `WINDOW_YEAR`, and its event day matches the aggregate heat-tape status on that index.

## Module map

| File | Responsibility |
| --- | --- |
| `index.html` | Document head: title `Pelagic Array — Buoy Telemetry Status`, meta description, `theme-color` `#0B2534`, relative `./favicon.svg` icon, `#root` mount |
| `vite.config.ts` | Vite config with React, Tailwind v4 plugin, `base: './'`, `dist` output |
| `public/favicon.svg` | Original buoy mark on a navy rounded square |
| `src/fonts.ts` | Local Fontsource imports for Hanken Grotesk Variable and Fira Mono 400/500 |
| `src/index.css` | Tailwind v4 import, `@theme` palette/font/shadow/animation tokens, base styles, reduced-motion overrides, `chart-grid` and `focus-navy` utilities |
| `src/content.ts` | Single source of truth for brand, window helpers, deterministic series, stations, aggregate, section copy, and events |
| `src/App.tsx` | Skip link plus page composition of header, main sections, and footer |
| `src/components/BrandMark.tsx` | Original hand-drawn SVG buoy brand glyph |
| `src/components/Header.tsx` | Deep navy header band, wordmark/sub-label, anchor nav, transmitting pill |
| `src/components/Hero.tsx` | `#network` band: hero lead + asymmetric map/console Row A |
| `src/components/NetworkMap.tsx` | `#network` left card: SVG Helwick Bay chart, HTML buoy buttons, selected-station readout |
| `src/components/TelemetryConsole.tsx` | `#network` right card: aggregate console, 30×3 heat-tape, range scrubber, event jumps, `sr-only` table |
| `src/components/StationsSection.tsx` | `#stations` region filter pills and 3×2 station cards with 90-segment ribbons |
| `src/components/IncidentsSection.tsx` | `#log` filterable vertical-spine event timeline with expandable response updates |
| `src/components/SubscribeSection.tsx` | `#updates` honest non-persisting form and methodology side panel |
| `src/components/Footer.tsx` | Footer with brand, snapshot note, internal anchors, IANA root link, and mailto link |
| `meta.json` | Gallery metadata (`source.type: "original"`, tags, models, Chinese `i18n`) |
| `prompt.md` | Standalone self-contained reproduction brief for the final accepted implementation |
| `ASSETS.md` | Font, icon, library, and original-SVG asset credits and licences |
| `preview.webp` | 1440×900 screenshot of the built page |

## Palette and typography

- Surfaces: cool foam `#F2F6F7`, white cards `#FFFFFF`, hairlines `#CFDCE1`, land tint `#E4ECEE`, water tint `#EAF4F7`.
- Ink and accents: deep marine ink `#0D2A3A`, muted slate `#54707D`, sonar teal `#0F8B7E`, dark accessible teal `#0A6B61` (for small text on light surfaces), bright cyan `#1695B5`, deep chart navy `#0B2534`, navy-soft `#13374B`, mint `#5EEAD4` (high-contrast accents and heat-tape tiles on navy).
- Status colors: amber `#D97706` / `#F59E0B` (degraded) and coral red `#DC2626` (outage/signal lost).
- Typography: `Hanken Grotesk Variable` for display and body, `Fira Mono` (400/500) for telemetry figures, coordinates, dates, and code badges. Fonts are bundled from local Fontsource packages — zero CDN requests.

## Accessibility and reduced motion

- Semantic landmarks (`header`, `main`, `section` with `aria-labelledby`, `footer`), skip link to `#network`, native `<button>` and `<input type="radio">` / `<input type="range">` controls, and `aria-pressed` on filter and selection toggles.
- Focus-visible outlines are teal on light surfaces and mint (`#5EEAD4`) on navy bands. Small teal text uses `#0A6B61` for AA contrast against foam/white.
- Heat-tape keeps one keyboard tab stop (the range scrubber with arrow keys and `aria-valuetext`) while still exposing every one of the 90 days in an off-screen `<table>` and announcing selection changes via `aria-live="polite"`.
- Station ribbons expose native `<title>` hover tooltips per segment and `sr-only` per-station summaries.
- `prefers-reduced-motion: reduce` disables all animations and transitions, resets animated elements to `opacity: 1` and `transform: none`, and disables smooth scrolling — initial render is fully visible under forced reduced motion.

## Known limits

- **Static fixed snapshot:** the window never advances past Dec 12, 2026 and never refreshes. Nothing measures a real buoy, website, or API.
- **Fictional geography and organization:** Helwick Bay, its depth contours (`20 m`–`200 m`), degree labels, buoy names, station coordinates, sensor readings, and Helwick Marine Observatory are invented for design demonstration. The map explicitly notes `Fictional chart · Not for navigation`.
- **No persistence or delivery:** the subscription form stores nothing (not even in browser storage), sends no email, and makes no network request. Reloading resets every filter, map selection, scrubber position, and expanded panel to its deterministic initial state.
- **Hover affordances:** heat-tape hover preview and ribbon `<title>` tooltips are pointer conveniences; keyboard and assistive-technology users have the range scrubber, event-day jump buttons, live readout, off-screen table, and station summaries.

## Build history

- **Initial draft (`2026-12-22`):** generated with a coding agent from a third-party CC BY-NC prompt originating on VibeFather (`https://vibefather.ai/t/service-status-page`, listed in code formatting rather than linked). That prompt is not committed here because its licence does not permit redistribution and the repository's [licensing policy](../../../docs/licensing.md) forbids committing third-party prompt text. `meta.json` originally declared `source.type: "inspired-by"` pointing at that gallery page. The early page was branded `Fernline` as a customer support platform and paired a left text column with a dark vertical-bar aggregate box, six full-width component uptime strips, an accordion-style incident list, and a third-party attribution credit link in the footer. Its `prompt.md` and preview described that earlier draft.
- **Pure-original rebuild (`2026-12-26`):** rebuilt from a self-written brief as **Pelagic Array**, a fictional Helwick Bay buoy telemetry network, and switched `meta.json` to `source.type: "original"` with no source URL. The layout skeleton and visual system were replaced from scratch: marine chart palette and Hanken Grotesk / Fira Mono typography, deep navy header band with an original buoy mark, interactive SVG coastal map with clickable/focusable HTML buoy markers and a selected-station readout, a 30×3 square heat-tape console with a single range scrubber, `aria-live` readout, event-day quick jumps and `sr-only` table, a region-filtered 3×2 station card grid with 90-segment SVG ribbons, a left-date-rail vertical-spine event log with filters and expandable updates, a non-persisting subscribe preview beside a methodology panel, and a clean footer with the third-party attribution credit link removed. Fonts were replaced with Hanken Grotesk Variable and Fira Mono, the 90-day fixed-window mechanism (`series`, `dayLabel`, `dayUptime`, worst-of-units daily aggregation) was retained and re-pointed to the six buoy station series with computed mean uptime, `prompt.md` was written from scratch for this final implementation, and `preview.webp` was regenerated from the rebuilt page. Licensing terms are documented in [ASSETS.md](./ASSETS.md).
