# Build Brief: Pelagic Array — Buoy Telemetry Status Page

Build a single-page, purely front-end service status template in **React 19 + TypeScript (strict) + Vite 8 + Tailwind CSS v4** (`@tailwindcss/vite`) for **Pelagic Array**, a fictional open-water buoy telemetry network operated by the fictional **Helwick Marine Observatory** in fictional **Helwick Bay**. It reports network-wide transmission health over a fixed 90-day sample window, per-buoy sample environmental readings and histories, and a filterable event log.

Every number, coordinate, station name, and event is static sample data from one content module (`src/content.ts`). Never read the wall clock (`Date.now()`, `new Date()` with no arguments), never call `Math.random()`, never use `fetch` or any remote API, and never claim live monitoring.

## 1. Stack, Project Setup, and Hard Constraints

- Project files live in the item folder (`package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `public/favicon.svg`, `src/`, `meta.json`, `README.md`, `ASSETS.md`).
- `package.json` scripts: `"dev": "vite"`, `"build": "tsc --noEmit && vite build"`, `"preview": "vite preview"`.
- Dependencies: `react`, `react-dom`, `lucide-react`, `@fontsource-variable/hanken-grotesk`, `@fontsource/fira-mono`. Dev dependencies: `typescript`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `@types/react`, `@types/react-dom`.
- `vite.config.ts` sets `base: './'` so production assets resolve from `./assets/` on any sub-path. `build.outDir` is `'dist'`.
- `index.html` includes `<meta charset="UTF-8">`, viewport meta, `<meta name="description" content="...">`, `<meta name="theme-color" content="#0B2534">`, `<link rel="icon" href="./favicon.svg" type="image/svg+xml">`, `<title>Pelagic Array — Buoy Telemetry Status</title>`, and `<script type="module" src="/src/main.tsx"></script>`.
- Fonts are self-hosted locally through Fontsource imports in `src/fonts.ts` (`@fontsource-variable/hanken-grotesk`, `@fontsource/fira-mono/400.css`, `@fontsource/fira-mono/500.css`), bundled into `dist/assets`. Zero external runtime requests for fonts, scripts, images, or styles.
- Allowed external URLs in markup are only IANA example roots (`https://example.com`, `https://example.org`, `https://example.net`), `mailto:` addresses (use `watchdesk@example.com`), and standard SVG namespaces. All other links are internal `#anchor` links that resolve to real element ids on the page.

## 2. Canonical Tailwind CSS v4 Utility Rules

Use exact canonical Tailwind v4 utilities whenever one exists:

- Numeric spacing scale only: `w-px`, `w-0.5`, `h-1`, `size-9`, `max-w-310` (= 1240px container), `p-5`, `gap-0.5`, `top-5.5`, `-left-36`, `ring-offset-2`. Never put integer `px` values in spacing brackets (no `w-[2px]`, `h-[4px]`, `max-w-[1200px]`, `max-w-[1240px]`, `p-[2px]`).
- Integer slash opacity: `bg-white/10`, `bg-mint/10`, `text-white/70`, `bg-hairline/60` — never decimal opacity brackets like `/[0.06]`.
- Numeric utilities for transforms and stacking: `rotate-180`, `scale-98`, `z-10`, `z-50` — never `rotate-[4deg]`, `scale-[0.98]`, `z-[20]`.
- Brackets are reserved for colors, font sizes (`text-[36px]`, `text-[11px]`), aspect ratios (`aspect-[16/10]`), and grid templates (`grid-cols-[repeat(30,minmax(0,1fr))]`).

## 3. Palette, Typography, and Material Language

Crisp scientific nautical chart aesthetic: cool foam background, white cards with hairline borders, deep chart navy header/console surfaces, sonar teal accents, and mono numeric readouts. Avoid pastel SaaS gradients, heavy glassmorphism, and oversized rounded pills on cards (use `rounded-lg` / `rounded-xl` and hairline `1px` borders).

Tailwind `@theme` tokens in `src/index.css`:

| Token | Value | Role |
| --- | --- | --- |
| `--color-foam` | `#F2F6F7` | Page canvas |
| `--color-surface` | `#FFFFFF` | Card surface |
| `--color-hairline` | `#CFDCE1` | Card borders and dividers |
| `--color-ink` | `#0D2A3A` | Primary deep marine text |
| `--color-muted` | `#54707D` | Secondary text and axis labels |
| `--color-sonar` | `#0F8B7E` | Sonar teal accent (dots, links, selected rings) |
| `--color-sonar-deep` | `#0A6B61` | Darker teal for small text on light backgrounds (AA contrast) |
| `--color-sonar-soft` | `#E2F4F1` | Soft teal chip background |
| `--color-cyan` | `#1695B5` | Bright cyan for radio link lines and maintenance accents |
| `--color-navy` | `#0B2534` | Deep chart navy for header, console, badges, primary buttons |
| `--color-navy-soft` | `#13374B` | Inset panel fill on navy consoles |
| `--color-mint` | `#5EEAD4` | Mint accents and operational heat-tape tiles on dark navy |
| `--color-degraded` / `--color-degraded-bright` / `--color-degraded-soft` | `#D97706` / `#F59E0B` / `#FEF3C7` | Degraded signal text / tile / chip background |
| `--color-outage` / `--color-outage-soft` | `#DC2626` / `#FEE2E2` | Signal lost red and soft red chip background |
| `--color-land` | `#E4ECEE` | Chart landmass and alternating event-log band |
| `--color-water` | `#EAF4F7` | Chart sea background |

Typography tokens (verify family names against installed Fontsource CSS):
- `--font-sans` and `--font-display`: `'Hanken Grotesk Variable', ui-sans-serif, system-ui, sans-serif` — used for headings and body.
- `--font-mono`: `'Fira Mono', ui-monospace, SFMono-Regular, Menlo, monospace` — used for telemetry numbers, coordinates, dates, codes, and eyebrow labels.

Subtle chart grid: a reusable CSS utility `chart-grid` drawing `1px` grid lines at `rgb(15 139 126 / 0.05)` in a `48px × 48px` square pattern over `#F2F6F7`, applied to the network hero band.

Content container: centered `mx-auto max-w-310 px-5 sm:px-8` (max width 1240px). Cards use white `bg-surface`, `border border-hairline`, `rounded-xl`, and a crisp low-elevation shadow (`--shadow-card: 0 1px 2px rgb(13 42 58 / 0.05), 0 10px 28px rgb(13 42 58 / 0.05)`).

## 4. Content Model and Deterministic 90-Day Computation (`src/content.ts`)

Keep `src/content.ts` as the single source of truth for all copy and records.

- Types and constants:
  - `export type DayStatus = 'operational' | 'degraded' | 'outage'`.
  - `DAY_COUNT = 90`, `WINDOW_START_ISO = '2026-09-14'`, `WINDOW_END_ISO = '2026-12-12'`, `WINDOW_YEAR = 2026`.
  - `windowStart = new Date(`${WINDOW_START_ISO}T00:00:00Z`).getTime()`.
  - `dayLabel(index)` returns `"Sep 14"`-style strings using `getUTCMonth()` and `getUTCDate()` on `windowStart + index * 86_400_000`.
  - `dayISO(index)` returns `YYYY-MM-DD` for `<time dateTime>` attributes.
  - `sampleWindow` holds `startISO`, `endISO`, `year`, `startLabel` (`'Sep 14'`), `endLabel` (`'Dec 12'`), `days` (`90`).
- Deterministic series generator:
  - `export function series(overrides: Record<number, DayStatus>): DayStatus[]` returns `Array.from({ length: DAY_COUNT }, (_, index) => overrides[index] ?? 'operational')`.
- Status labels and daily sample uptime:
  - `statusLabels`: `{ operational: 'Transmitting', degraded: 'Degraded signal', outage: 'Signal lost' }`.
  - `noteDayIndexes = { maintenance: 16, batteryIsolation: 30, highSwell: 43, relayStorm: 50 } as const` (offsets from Sep 14: Sep 30, Oct 14, Oct 27, Nov 3).
  - `dayUptimeNotes`: index `16` → `'98.61%'`, index `30` → `'95.00%'`, index `43` → `'97.36%'`, index `50` → `'97.08%'`.
  - `dayUptime(status, index)` returns `'100.00%'` when `status === 'operational'`, otherwise `dayUptimeNotes[index] ?? '99.99%'`.
  - Pure helper `meanDailyUptime(days)` sums `Number.parseFloat(dayUptime(status, index))` over the array and formats `(sum / days.length).toFixed(2) + '%'`.
- Brand block:
  - `name: 'Pelagic Array'`, `service: 'open-water buoy telemetry network'`, `collective: 'Helwick Marine Observatory'`, `bay: 'Helwick Bay'`, `supportEmail: 'watchdesk@example.com'`, `docTitle: 'Pelagic Array — Buoy Telemetry Status'`.
  - Chart sub-label string: `'Helwick Bay'.split(' ')[0].toUpperCase() + ' BAY TELEMETRY · SAMPLE SNAPSHOT'` (takes the first word `'Helwick'`, uppercases it to its 7-letter uppercase form, and appends `' BAY TELEMETRY · SAMPLE SNAPSHOT'` with a single space before `BAY`).
- Six stations (`stations`), all currently `status: 'operational'` (`Transmitting`) with deterministic 90-day `days` from `series(...)`, computed `uptime` (`meanDailyUptime(days)`), computed `eventDays` count, `readings` pair `[{ metric, value }, { metric, value }]`, and percentage chart coordinates `map: { x, y }` over a `640 × 400` map:

| id | code | name | role | region | reading 1 | reading 2 | `days` overrides (index: status) | `map` x, y (%) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `st-01` | `ST-01` | Mermaid Shoal Array | Surface wave & current mooring | `North transect` | Wave height `1.4 m` | Sea temp `11.6 °C` | `16: degraded` | `39, 20` |
| `st-02` | `ST-02` | Skerries Deep Mooring | Deep-water thermistor & swell buoy | `North transect` | Swell period `8.6 s` | Sea temp `10.8 °C` | `16: degraded`, `43: degraded` | `64, 16` |
| `st-03` | `ST-03` | Gullwing Bank Relay | Metocean & acoustic telemetry buoy | `North transect` | Wind speed `6.2 m/s` | Sea temp `11.2 °C` | `43: degraded` | `81, 32` |
| `st-04` | `ST-04` | Kelp Reach Mooring | Nearshore turbidity & current buoy | `Coastal` | Turbidity `3.8 NTU` | Sea temp `12.1 °C` | `50: degraded` | `31, 52` |
| `st-05` | `ST-05` | Brineglass Trench Buoy | Open-water wave & battery buoy | `South shelf` | Wave height `1.8 m` | Sea temp `11.0 °C` | `30: outage` | `61, 58` |
| `st-06` | `ST-06` | Salicorn Shoal Mooring | Salinity & surface drift mooring | `South shelf` | Surface current `0.6 m/s` | Sea temp `11.9 °C` | `16: degraded`, `50: degraded` | `79, 78` |

- Network aggregate (`aggregateDays`): for each day `0..89`, compute worst-of-stations state with a pure `reduce` (`outage` beats `degraded` beats `operational`). With the overrides above this produces exactly 86 operational days, 3 degraded days (16, 43, 50), and 1 outage day (30).
- Computed headline uptime: `networkAggregateUptime = meanDailyUptime(aggregateDays)` (`'99.87%'` for this dataset), never a hardcoded string. Also derive `networkEventDayCount` (`4`) from `aggregateDays`, `transmittingNow` from station current statuses, `hero.title` (`'All 6 buoys transmitting.'`), and `header.statusPill` (`'All 6 buoys transmitting'`) from those computed values. Export `initialSelectedDay = Math.max(...eventDayIndexes)` (`50`, Nov 3).
- Four events (`incidents`, newest first, filter `kind` is `'incident'` or `'maintenance'`, filter ids `'all' | 'incident' | 'maintenance'`). Compute each `date` from `dayLabel(dayIndex)`, `isoDate` from `dayISO(dayIndex)`, `year` from `WINDOW_YEAR`, so log dates always match the heatmap. Fields: `id`, `kind`, `badge` (`'Resolved'` or `'Completed'`), `dayIndex`, `status` (`'degraded'` or `'outage'`), `title`, `shortTitle` (concise label for console quick jumps), `summary` (2-line marine narrative), `date`, `isoDate`, `year`, `duration` (`'42 min'`, `'38 min'`, `'1 hr 12 min'`, `'20 min'`), `durationNote`, `stationScope`, and `updates` (4 entries `{ time, state, text }`):
  1. Index 50 (Nov 3, 2026), `kind: 'incident'`, `status: 'degraded'`, title `'Shore relay reconnect storm'`, `shortTitle: 'Relay reconnect storm'`, durationNote `'42 min modem reconnect loops'`, stationScope `'ST-04 · ST-06'`, daily uptime note `'97.08%'`: sticky shore modem carrier NAT binding cycles sessions every 55 s; updates `09:12 Investigating`, `09:27 Identified`, `09:39 Monitoring`, `09:54 Resolved` (backlog backfilled from onboard loggers, day sample uptime 97.08%).
  2. Index 43 (Oct 27, 2026), `kind: 'incident'`, `status: 'degraded'`, title `'High-swell packet loss on northern moorings'`, `shortTitle: 'High-swell packet loss'`, durationNote `'38 min intermittent burst retries'`, stationScope `'ST-02 · ST-03'`, daily uptime note `'97.36%'`: steep swell faces shadow low-gain radio along grazing shore path; updates `14:05 Investigating`, `14:18 Identified`, `14:31 Monitoring` (switch to swell-trough burst scheduling), `14:43 Resolved` (97.36%).
  3. Index 30 (Oct 14, 2026), `kind: 'incident'`, `status: 'outage'`, title `'ST-05 wave buoy battery isolation fault'`, `shortTitle: 'ST-05 battery isolation'`, durationNote `'72 min telemetry gap · backup engaged'`, stationScope `'ST-05'`, daily uptime note `'95.00%'`: salt moisture trips primary battery ground-fault isolator and cuts telemetry until sealed backup lithium pack takes over; updates `06:48 Investigating`, `07:15 Identified`, `07:42 Monitoring` (automatic backup pack changeover), `08:00 Resolved` (95.00%, field service booked to reseal bay).
  4. Index 16 (Sep 30, 2026), `kind: 'maintenance'`, `status: 'degraded'`, title `'Scheduled shore-link firmware window'`, `shortTitle: 'Shore-link firmware'`, durationNote `'20 min buffered sampling'`, stationScope `'ST-01 · ST-02 · ST-06'`, daily uptime note `'98.61%'`: planned shore antenna controller firmware switchover to backup directional link; updates `21:55 Scheduled`, `22:00 In progress`, `22:12 Monitoring`, `22:20 Completed` (queued local logger samples upload intact, 98.61%).

## 5. Section-by-Section Layout and Behavior

### A. Header (`Header.tsx` on deep navy `#0B2534`)

- Brand block linking to `#network`: custom original `BrandMark` inline SVG (buoy hull, mast/beacon, two radio wave arcs above a curved waterline, drawn in mint/cyan/teal) + `Pelagic Array` wordmark + mono sub-label (`brand.chartSubLabel` from `content.ts`, shown from `sm` upward so mobile stays compact).
- Right status pill: mint border/background tint (`border-mint/25 bg-mint/10 text-mint`), mint dot, text `All 6 buoys transmitting`.
- Second nav row separated by `border-t border-white/10`: anchor links `Network` (`#network`), `Stations` (`#stations`), `Log` (`#log`), `Updates` (`#updates`), plus a hidden-on-small mono note (`Helwick Marine Observatory · Fictional sample network`) on large screens.
- Wraps cleanly at 390px with no overflow. Provide mint focus-visible outlines on dark navy links.

### B. Network Band (`#network`) — Hero Lead + Row A (`Hero.tsx`, `NetworkMap.tsx`, `TelemetryConsole.tsx`)

Outer `<section id="network" aria-labelledby="hero-title" className="chart-grid border-b border-hairline">`:

1. Compact hero lead:
   - Mono eyebrow row: sonar dot + `OCEAN OBSERVATION STATUS · STATIC DEMO SNAPSHOT` in dark teal uppercase, plus mono note `Fixed 90-day sample window · Sep 14 – Dec 12, 2026`.
   - `h1` (`id="hero-title"`): `{hero.title}` → `All 6 buoys transmitting.`, large (`text-[36px] sm:text-[48px] lg:text-[56px]`), `font-display font-semibold tracking-tight leading-tight`.
   - Intro paragraph (1–2 sentences): describes the fictional cooperative `Pelagic Array` run by `Helwick Marine Observatory` with six moorings in fictional `Helwick Bay`, explicitly stating all readings and daily states are committed sample data, never a live feed.
   - Two anchor buttons: primary solid navy `Inspect station histories` → `#stations`; secondary white hairline-bordered `Read event log` → `#log` with a `Radio` icon.
   - Small mono meta list: `6 / 6 buoys transmitting`, `4 event days in window`, `Fictional coordinates`.
2. Row A — asymmetric 2-column grid (`mt-10 grid items-stretch gap-6 lg:grid-cols-12`, map `lg:col-span-7`, console `lg:col-span-5`, both equal height on desktop):

   **Left — Interactive Coastal Array Map card:**
   - White card with header (mono uppercase eyebrow `Helwick Bay · Survey chart`, title `Coastal buoy array & shore link`, right mono note `6 buoys · 1 shore relay`).
   - Chart stage `relative aspect-[16/10] w-full overflow-hidden bg-water`:
     - Full-bleed inline SVG with `viewBox="0 0 640 400"`:
       - `<pattern>` 48px teal grid lines at low opacity and `<pattern>` diagonal land hatch (`#CFDCE1`).
       - Hand-coded coastline polygon/path along the left/top-left (roughly `M 0 0 L 262 0 C 246 38 224 66 204 98 C 184 130 176 158 158 188 C 138 220 126 248 102 278 C 78 308 64 338 38 366 L 0 400 Z`) filled `#E4ECEE` with hatch overlay and `#9AB6C1` coast stroke. Keep all 6 buoy positions in open water to the right/below of the coastline.
       - 4 curved dashed isobath contours roughly paralleling the coast (`20 m`, `50 m`, `100 m`, `200 m`), each labelled with tiny mono depth text with a water-colored `paintOrder="stroke"` halo so dashes never strike through text.
       - Thin lat/lon tick frame (`rect` inset 10 units) with tick lines and fictional degree labels (`54°10′N`, `54°04′N`, `53°58′N` along left; `02°14′E`, `02°22′E`, `02°30′E` along top), placed clear of buoy buttons.
       - `Shore relay HQ` marker at `(96, 148)` on land near the coast (navy rounded square icon with tiny mast + arc, haloed label `Shore relay HQ` above it).
       - Dashed cyan (`#1695B5`) telemetry link lines from Shore relay HQ to each buoy's SVG pixel position (`x% * 640`, `y% * 400`). Selected buoy's link becomes solid, thicker sonar teal `#0F8B7E` and gets a highlighted range ring on the chart.
     - Six overlaid **real HTML `<button type="button">`** markers positioned with `style={{ left: `${station.map.x}%`, top: `${station.map.y}%` }}` and `-translate-x-1/2 -translate-y-1/2` (`flex-col items-center w-14`):
       - Circular white buoy badge (`size-9 rounded-full bg-surface border shadow-card`) containing a mini buoy SVG glyph in sonar teal (amber if degraded), and below it a mono code chip `ST-01` (navy background, teal-dark background when selected).
       - `aria-pressed={isSelected}`, descriptive `aria-label`, selected marker gets a visible bright ring (`ring-2 ring-sonar ring-offset-2`).
       - Clicking or hovering (`onClick`, `onPointerEnter`) updates `selectedId` state (default `stations[0].id`).
   - Caption strip under map: `Select a buoy to inspect its sample readout.` and `Fictional chart · Not for navigation`.
   - Selected-station readout panel below map with `aria-live="polite"`:
     - `Selected station` micro-label, code badge + region + teal `Transmitting` status, station `h3` name, role, and a right-aligned navy anchor button `View card` with down-arrow icon pointing to `#station-${selected.id}` (e.g. `#station-st-01`).
     - 3-column `<dl>` strip: primary metric label + mono value, secondary metric label + mono value, and `90-day mean` + computed station uptime.

   **Right — 90-Day Network Aggregate Telemetry Console card (deep navy `#0B2534`):**
   - Top mono eyebrow `NETWORK TELEMETRY CONSOLE` (or `Network telemetry console` styled uppercase) with `Radio` icon, heading `90-day transmission record`.
   - Large mono aggregate number `{healthPanel.headline}` (`99.87%`, computed via `meanDailyUptime(aggregateDays)`) and label `90-day aggregate transmission uptime`.
   - Legend row with 10px square swatches: mint `Transmitting`, amber `Degraded signal`, red `Signal lost`.
   - **30×3 square heat-tape**: `grid grid-cols-[repeat(30,minmax(0,1fr))] gap-0.5` of 90 `<button type="button" tabIndex={-1}>` tiles, each `aspect-square w-full rounded-xs`:
     - Colors: `bg-mint` operational, `bg-degraded-bright` degraded, `bg-outage` outage.
     - The 4 interrupted days get a subtle inner ring accent when not selected; selected day gets `ring-2 ring-white ring-offset-1 ring-offset-navy`.
     - Clicking, pointer hover, or focus on a tile sets `selectedDay`. Tiles have native `title` and `aria-label` strings (`date · status · uptime sample uptime`).
   - Month boundary ruler directly under heat-tape (`flex justify-between font-mono text-white/60`, `aria-hidden="true"`): `Sep 14`, `Oct 1`, `Nov 1`, `Dec 12`.
   - Day scrubber inset box (`bg-navy-soft rounded-lg border border-white/10`):
     - `<label htmlFor="day-scrubber">Inspect day in 90-day window</label>` + `<output htmlFor="day-scrubber">` showing `{dayLabel(selectedDay)}, 2026`.
     - `<input id="day-scrubber" type="range" min={0} max={89} value={selectedDay}>` with `accent-mint`, `aria-valuetext` including date, state, and sample uptime — **the single keyboard tab stop for day inspection** (arrow keys naturally scrub).
     - `aria-live="polite"` readout strip showing dot + date + status label + mono uptime: e.g. initial render `Nov 3 · Degraded signal · 97.08% sample uptime` (initial `selectedDay` = `50`).
   - `Jump to event day` compact list of 4 native buttons (chronological: Sep 30, Oct 14, Oct 27, Nov 3), each with `aria-pressed`, mono date, truncated `shortTitle`, status dot, and mono uptime — clicking selects that `dayIndex` in the heat-tape and scrubber.
   - Footer stats row: `90 days sampled` and `4 event days`.
   - Off-screen `<div className="sr-only"><table>…` containing all 90 rows (`Date`, `State`, `Sample uptime`) with `<caption>`, so screen readers can read every day without 90 tab stops.

### C. Stations Section (`#stations`) — Region-Filtered 3×2 Grid (`StationsSection.tsx`)

- `id="stations"`, eyebrow `Mooring register`, `h2` `Monitoring stations`, intro explaining fixed-position sensor buoys with sample readings and 90-day histories.
- Filter pill group (`role="group" aria-label="Filter stations by region"`) with buttons `aria-pressed`: `All` (count `6`), `North transect` (`3`), `South shelf` (`2`), `Coastal` (`1`). Filter by `station.region`; selected pill is navy with white text and mint count.
- Grid `grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5` (3×2 on extra-large screens). Each `<li>` holds `<article id={`station-${station.id}`}>` (so `#station-st-01` etc. exist, with `scroll-mt-8`) containing:
  - Top row: `ST-0X` navy mono code badge + region tag on left; `Transmitting` soft-teal chip with teal dot on right.
  - `h3` station name and `role` subtitle.
  - Two-column sample telemetry readout box (`grid-cols-2` on `bg-foam/70` hairline box): large mono value (`1.4 m`, `11.6 °C`) with small metric label underneath (`Wave height`, `Sea temp`).
  - Slim dense 90-segment ribbon: render one `<svg viewBox="0 0 900 24" preserveAspectRatio="none" aria-hidden="true" className="h-6 w-full rounded-xs">` containing 90 `<rect>` elements (`x = index * 10 + 0.8`, `width = 8.4`, `height = 24`) colored `#0F8B7E` / `#F59E0B` / `#DC2626` by status, each `<rect>` with a child `<title>` so hovering any segment natively shows `Oct 14 · Signal lost · 95.00%` (use `dayLabel(index)`, `statusLabels[status]`, `dayUptime(status, index)`). Zero DOM flex overflow at 390px. Include an `sr-only` paragraph with a prose summary of station name, uptime, event-day count, and current state.
  - Range labels `Sep 14` and `Dec 12` at ends.
  - Bottom row (`mt-auto` pinned to card bottom): `90-day mean uptime` + mono uptime value on left, mono event-day count (`1 event day`, `2 event days`) on right.

### D. Event Log (`#log`) — Vertical Spine Timeline Cards (`IncidentsSection.tsx`)

- `id="log"` on a slightly cooler band (`bg-land` with `border-y border-hairline`), `h2` `Signal & maintenance log`, intro noting event dates match marked days in the 90-day heat-tape.
- Filter pills (`role="group"`, `aria-pressed`) with counts: `All` (`4`), `Signal events` (`id: 'incident'`, count `3`), `Maintenance` (`id: 'maintenance'`, count `1`). Filtering updates visible timeline items immediately.
- Desktop vertical spine timeline: container `relative mt-10 sm:pl-36` (144px left gutter on desktop) with a continuous vertical hairline (`left-32` = 128px, `w-px bg-hairline`) and `gap-6` between items. On mobile (`< sm`) date rail stacks above each card so cards get full width and never squeeze.
- Each event `<li>`:
  - Left date rail `sm:w-28` (`sm:absolute sm:-left-36`): `<time dateTime={incident.isoDate}>` mono date (`Nov 3`), mono year `2026`, and small `Day 51 / 90` (`dayIndex + 1`) note.
  - Spine node dot on the vertical line at `-left-4` (red for outage day, amber for degraded days).
  - Right white card (`rounded-xl border-hairline bg-surface shadow-card`):
    - Badge row: kind pill `Maintenance` (cyan-tinted) or `Signal event` (amber-tinted), status chip (`Degraded signal` or `Signal lost` with dot), and right-aligned mono `{badge} · {duration}` (`Resolved · 42 min`).
    - `h3` title, mono metadata line `{durationNote} · Affected: {stationScope}`, summary paragraph.
    - Native `<button type="button">` toggle with `aria-expanded={open}`, `aria-controls={panelId}`, `id={buttonId}`, rotating chevron (`rotate-180` when open), and label `View response timeline` / `Hide response timeline`.
    - Expanded panel `<div id={panelId} role="region" aria-labelledby={buttonId}>` conditionally rendered when open, listing the 4 timestamped updates (`<time>` mono time column + left colored border with uppercase state label `Investigating` / `Identified` / `Monitoring` / `Resolved` or `Scheduled` / `In progress` / `Completed` + narrative text).
  - Initial state: `openIds` initialized to `new Set([incidents[0].id])` so the first (newest, Nov 3) event is expanded on load while others start collapsed; users can toggle any number open/closed.

### E. Updates / Subscribe + Methodology (`#updates`) (`SubscribeSection.tsx`)

- `id="updates"`, two-column grid on desktop (`lg:grid-cols-12`: form card `lg:col-span-7`, methodology card `lg:col-span-5`).
- Left white card: eyebrow `Sample dispatch desk`, `h2` `Preview array updates`, honest intro.
  - `<form noValidate onSubmit={...}>` with:
    - `<fieldset>` channel picker using two native `<input type="radio" name="channel">` options styled as selectable bordered cards: `Incident alerts` (default checked) and `Monthly array digest`, each with a short detail line.
    - Email `<input type="email" id="subscribe-email">` with `Mail` icon, placeholder `observer@example.com`, controlled `email` state. On submit, trim and validate with `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`:
      - Empty or invalid: set an error message, show `<p role="alert" id="subscribe-email-error">` with alert icon, and set `aria-invalid={true}` and `aria-describedby` pointing to the error element on the input. Clear error when the user edits the input.
      - Valid: clear errors and set `confirmed = true` in React state only. Editing email or channel afterwards resets `confirmed` to `false`.
    - Submit button `Preview confirmation` (solid navy) and mono note: `Demo form only. No network request is made and nothing is written to browser storage.`
    - Confirmation card (`role="status"`, soft teal background) when `confirmed` is true: title `Sample confirmation ready` with check icon and explicit body text stating that the sample address was **not stored or sent anywhere** and **no network request was made**, plus a `Reset form` button that clears email, resets channel to `alerts`, clears errors, and hides the confirmation.
  - Hard rule: no `localStorage`, `sessionStorage`, IndexedDB, cookies, `fetch`, `XMLHttpRequest`, or beacon APIs anywhere in the form or app code.
- Right deep-navy methodology card (`bg-navy text-white`):
  - Eyebrow `Methodology note`, heading `How the sample numbers are computed`.
  - Four numbered notes (`01`–`04` mono badges): `Fixed 90-day window` (Sep 14 – Dec 12, 2026, no clock/random/feeds), `Worst-of-buoys daily state` (explains `Signal lost` / `Degraded signal` / `Transmitting` aggregation rule), `Computed mean uptime` (explains arithmetic mean of the 90 daily sample availability values rounded to 2 decimals, showing the computed `99.87%` dynamically), and `Sample figures, not an SLA` (fictional buoys, coordinates, bathymetry, and uptime figures).
  - Bottom contact line with `Mail` icon: `Sample watchdesk contact` and `<a href="mailto:watchdesk@example.com">watchdesk@example.com</a>`.

### F. Footer (`Footer.tsx`)

- Light hairline-topped footer containing:
  - `BrandMark` + `Pelagic Array` wordmark linking to `#network`.
  - `Pelagic Array · Fictional buoy telemetry demo` tagline and mono `Data is a static 90-day sample snapshot · Helwick Marine Observatory (fictional)`.
  - Internal anchor nav (`#network`, `#stations`, `#log`, `#updates`), one IANA root link `https://example.org`, and `mailto:watchdesk@example.com` with mail icon.
  - Footer presents clean demo notes, internal section links, and the listed IANA root / mailto links.

## 6. Accessibility and Reduced Motion Requirements

- Add a keyboard-accessible skip link (`sr-only focus:not-sr-only ...`) to `#network`.
- All interactive controls are native `<button>`, `<input type="radio">`, `<input type="range">`, or `<a href="#...">`. Every `#...` `href` in the app must match an existing `id` on the page.
- Filter and selection toggle buttons expose `aria-pressed`; timeline toggles expose `aria-expanded` and `aria-controls`; form errors use `aria-invalid` and `role="alert"`; dynamic map selection and day selection readouts use `aria-live="polite"`.
- Global `:focus-visible` outline is `2px` solid sonar teal with `2px` offset; on dark navy surfaces use a `focus-navy` utility setting `outline-color: var(--color-mint)`. Small teal text on light backgrounds uses `#0A6B61` for sufficient contrast.
- In `src/index.css`:
  - Enable `scroll-behavior: smooth` on `html` only inside `@media (prefers-reduced-motion: no-preference)`.
  - Inside `@media (prefers-reduced-motion: reduce)` set `animation: none !important` and `transition: none !important` on `*`, `::before`, `::after`, set `scroll-behavior: auto !important`, and force any entrance-animated classes (`.animate-rise`, `.animate-fade`) to `opacity: 1 !important` and `transform: none !important` so nothing ever renders invisible when reduced motion is forced. Do not put `animate-*` classes on positioning wrappers that rely on transforms.

## 7. Metadata and Documentation Files

- `meta.json`:
  - Keep `"$schema": "../../../schema/template.schema.json"`, `"type": "templates"`, `"slug": "service-status-page"`, `"category": "saas"`, `"style": "minimal"`, `"createdAt": "2026-12-22"`, `"license": "MIT"`, `"entry": "index.html"`, `"preview": "preview.webp"`, `"buildOutput": "dist"`, `"stack": ["vite", "react", "typescript", "tailwindcss"]`, `"models": ["ZCode:GLM-5.3-Flash"]`.
  - `"source": { "type": "original" }` (no `url`).
  - `"title": "Pelagic Array — Buoy Telemetry Status Page"` (2–80 chars) and a 20–240 character description mentioning the coastal map, 90-day aggregate heat-tape with scrubber, station cards, and event log.
  - `"tags"`: `["status-page", "telemetry", "oceanography", "uptime", "dashboard", "tailwindcss"]` (unique kebab-case).
  - `"i18n"`: only `"zh": { "title": "Pelagic Array 观测浮标遥测网络状态页", "description": "虚构近海浮标遥测网络状态演示页：可点选的近海观测海图、支持日期滑块检视的 90 天聚合热格带、按海区筛选的站点历史卡片与可展开的事件时间线日志。" }`.
## 8. Acceptance Criteria

- [ ] `npm run build` inside the item folder completes `tsc --noEmit && vite build` with exit code 0 and emits `dist/index.html` with a non-empty Pelagic Array `<title>` and relative `./assets/...` paths.
- [ ] Only Hanken Grotesk Variable and Fira Mono font files are emitted in `dist/assets` (no Inter, Manrope, or IBM Plex Mono files) and no external font or script URLs exist at runtime.
- [ ] Page renders cleanly at **1440×900**, **768×900**, and **390×900** with **zero horizontal document overflow** (`document.documentElement.scrollWidth <= window.innerWidth`), **zero console errors or page errors**, and **zero external network requests** (fonts, icons, and styles all local).
- [ ] Reduced motion forced (`prefers-reduced-motion: reduce`) leaves every heading, card, map, and console element fully visible (`opacity` 1, no off-screen animation transforms).
- [ ] Header, hero CTAs, map `View card` link, skip link, and footer anchors all point to ids that exist (`network`, `stations`, `log`, `updates`, and `station-st-01` through `station-st-06`).
- [ ] Clicking or hovering buoy markers on the Helwick Bay map updates the selected readout (name, metrics, 90-day mean) and highlights the selected link and ring; `View card` scrolls to the matching station card.
- [ ] Heat-tape shows 90 square cells in a 30×3 grid on desktop (86 mint, 3 amber, 1 red); clicking/hovering tiles updates the `aria-live` readout; the range scrubber (one tab stop, arrow keys work) updates the same `selectedDay`, readout, `<output>` label, and highlighted tile; initial day is Nov 3 (`97.08%`); event-day quick-jump buttons select their matching day; the `sr-only` table contains all 90 rows.
- [ ] Aggregate headline (`99.87%`), station `90-day` percentages, `hero.title`, and `header.statusPill` are computed from series data via `dayUptime` and `aggregateDays` rather than hardcoded strings.
- [ ] Station region filters (`All`, `North transect`, `South shelf`, `Coastal`) show 6, 3, 2, and 1 cards respectively with correct `aria-pressed`, and each card keeps all 90 ribbon segments without overflow.
- [ ] Log filters (`All`, `Signal events`, `Maintenance`) show 4, 3, and 1 events respectively; the first event starts expanded; toggling buttons expands/collapses response updates with synchronized `aria-expanded`; every log date matches its `dayIndex` (`Sep 30`, `Oct 14`, `Oct 27`, `Nov 3` of `2026`).
- [ ] Subscription form shows an inline accessible error on empty or malformed email without confirming; a valid email shows the honest confirmation stating nothing was stored or sent and no network request was made; reset clears it; `localStorage` remains untouched and no `fetch` occurs.
