# Build Brief: Milo Sato — Field Recordist Bento Card with Live Soundscape Mixer

Build a single-page **field-notebook bento personal card** for a fictional field recordist,
**Milo Sato**, using **Vite + React 19 + TypeScript strict mode + Tailwind CSS 4**. The signature
piece is a **live nature soundscape mixer** that synthesizes rain, creek and insect night chorus
entirely with Web Audio — zero audio files — sitting alongside habitat presets that recall mixer
settings, expandable field tape notes, draggable field-kit tags, a vCard download, a formatted
field inquiry drawer and a print-ready A4 field CV.

## 1. Stack, fonts, asset and link rules

- Vite with `base: './'`, React 19, TypeScript strict (`tsc --noEmit` must pass in build), Tailwind
  CSS v4 via `@import 'tailwindcss'` and `@theme` tokens. Use only canonical Tailwind utility
  classes (`npm` spacing scale, no arbitrary `px` width/position values).
- Self-host fonts via Fontsource **Latin subsets only**:
  - `@fontsource/lora` (`latin-500.css`, `latin-600.css`, `latin-700.css`, `latin-400-italic.css`)
    for headings and name (`--font-display`).
  - `@fontsource/inter` (400/500/600) for body (`--font-body`).
  - `@fontsource/jetbrains-mono` (400/500) for mono metadata and instrument readouts
    (`--font-mono`).
- `lucide-react` for icons (tree-shaken imports). No external images, no photographs, no audio
  files, no CDN URLs, no analytics. All illustrations are inline SVG and all sound is synthesized
  at runtime.
- No `localStorage` or cookies (remember state in React/refs only; sound starts muted/off until
  user interaction).
- Put every visible string, persona fact, link and preset value in `src/content.ts` and inject
  `content.meta.title` / `content.meta.description` into `index.html` with a small Vite plugin.
- Persona facts (all fictional except place names and the timezone): name `Milo Sato`, role
  `Field Recordist & Sound Cartographer`, location `Kamakura, Japan`, timezone `Asia/Tokyo`, handle
  `@milo.fieldnotes`, email `milo@example.com`, website `https://example.com`, availability
  `Booking autumn field trips`. All non-email hyperlinks must point only to IANA-reserved roots
  (`https://example.com`, `https://example.org`, `https://example.net`) or `#top` anchors — never
  real personal/social accounts and never third-party template galleries.

## 2. Theme tokens and notebook atmosphere

Define Tailwind v4 `@theme` tokens:
- `--color-canvas: #E7E3D4` (birch paper background), `--color-porcelain: #F7F3E7` (cream card paper),
  `--color-ink: #202A22` (deep moss ink), `--color-moss: #3B5D43`, `--color-moss-dark: #2B4733`,
  `--color-ochre: #C4793B`, `--color-lichen: #84925A`, `--color-stone: #D3CEBC`.
- `--radius-bento: 16px`, `--radius-control: 10px`, `--container-bento: 1180px` (`max-w-bento`).
- `.bento-tile` component class: relative overflow-hidden rounded-bento, 1 px `border-stone`,
  `bg-porcelain` background, soft two-layer paper shadow, smooth 300 ms transition; on hover
  (`@media (hover: hover)`) lift `translateY(-2px)` (disabled under `prefers-reduced-motion`).
- Fixed background layer `.topo-bg` drawing subtle inline `data:image/svg+xml` contour curves
  (sage stroke at ~0.24 opacity) over the birch canvas; pointer-events none.
- Focus-visible outlines `2px solid #3B5D43` with 3 px offset; `body` has `overflow-x: hidden` and
  `min-width: 320px`.

## 3. Layout and row composition

Container `max-w-bento mx-auto px-3.5 sm:px-6 xl:px-0`.

1. **Utility header (`min-h-14`)**:
   - Left: `Compass` lucide icon + mono handle `@milo.fieldnotes` anchor to `#top`, plus a moss
     availability pill (`hidden sm:flex`, tiny moss dot + `Booking autumn field trips` in mono).
   - Right nav (`aria-label="Field notebook utilities"`): click-sound toggle button
     (`Volume2`/`VolumeX`, `aria-pressed`, labelled `Click sounds on` / `Clicks muted`), `Field CV`
     print button (`Printer`), and solid moss `vCard` download button (`Download`,
     `shadow-[0_2px_0_#243d2b]`, hover lift). On `<420px` utility buttons collapse to square
     36×36 icon buttons without text.
2. **Row 1 (`grid grid-cols-1 gap-4 lg:grid-cols-12`)**:
   - **Field identity card** (`lg:col-span-5 bento-tile`, with a decorative masking-tape strip
     `.field-tape::before` at top-left rotated `-5deg` in translucent tan):
     - Inner grid `min-[420px]:grid-cols-[132px_1fr]`: left is the portrait framed in rounded-xl
       border `#BFC9B2` with an ochre rotated sticker badge `Wild track · 32-bit`; right is mono
       eyebrow `Field notebook · Entry 04`, Lora bold `h1` `Milo Sato` (34–38 px), moss role line,
       2-sentence manifesto (~11 px, line-height 1.62), and two buttons: primary moss
       `Plan a field session` (`ArrowUpRight`) and secondary `Copy email` (`Copy`).
     - Bottom 3-column spec strip separated by vertical `border-stone` lines: `48k/32f` Tape format,
       `2× OMNI` Matched AB pair, `184 h` Raw field tapes (mono bold values).
   - **Field Soundscape Mixer card** (`lg:col-span-7`, dark recorder console: background
     `#1E2B22`, border `#152018`, cream text, shadow). Contents detailed in §4.
3. **Row 2 (`grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-12`)** — **every**
   tile must carry `lg:col-span-4` (three equal 4-column tiles; second one `md:col-span-1` and third
   `md:col-span-2 lg:col-span-4` so tablet 2-col wraps cleanly):
   - Tile A: `Habitat presets` kicker → `Recall a Field Mix` Lora title → preset cards (§5).
   - Tile B: `Tape log · Latest takes` kicker + `Field Notes` title + a small mono timezone badge
     (`GMT+9` or `JST` derived from `Intl` for `Asia/Tokyo`) → expandable field log (§5).
   - Tile C: `Field path` kicker + `Field Resume` title + small ochre-tinted `Leaf` icon tile →
     4-item left-border timeline with moss node dots (first node solid moss, others muted), mono
     year ranges (`2023—NOW` etc.), Lora role titles and company names; dashed footer note.
4. **Row 3 (`grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12`)**:
   - Tile A (`lg:col-span-7`): `What’s in the Bag` heading + subtitle `Drag or tap to prioritize` +
     field-kit tag playground (§6).
   - Tile B (`lg:col-span-5`, solid moss `#3B5D43` card, white text, decorative thin ring circles
     top-right): eyebrow `Licensing & commissions`, Lora title `Need a quieter place?`, short copy,
     rotated ochre stamp badge `Tape ready`, a 2×2 grid of 4 link cards (`Field Archive` →
     `https://example.com`, `Listening Journal` → `https://example.org`, `Web Home` →
     `https://example.net`, `Direct Email` → `mailto:milo@example.com`; external links use
     `target="_blank" rel="noreferrer"`), and an inner cream box `Start a field inquiry` with three
     stacked-or-3-col topic buttons (`Track Licensing`, `Custom Recording`,
     `Soundwalk Workshop`) that open the inquiry drawer pre-selected to that topic.
5. **Footer**: hairline top border, copyright line `© 2026 Milo Sato — fictional field recordist
   profile. Wild places, recorded with care.` on left and `Back to trailhead` anchor (`#top`) with
   `ArrowUp` on right. Keep the footer limited to these original notebook lines with no external credit links.

## 4. Field Soundscape Mixer (signature interactive instrument)

Create `src/lib/soundscapes.ts` exporting a singleton `soundscapeEngine` with an external-store API
compatible with React `useSyncExternalStore`:
- `subscribe(listener): () => void` and `getSnapshot(): { levels: { rain, creek, crickets }, anyPlaying: boolean, revision: number }`
  (`levels` are 0..1 numbers; a channel is active when `level > 0.01`). `getSnapshot` must return a
  cached object reference, replaced only on state changes.
- Actions: `toggleChannel(id)`, `setLevel(id, level01)`, `applyMix({ rain, creek, crickets })`,
  `stopAll()`, `dispose()`, `getAnalyser()`.

Web Audio synthesis contract:
- **Gesture gating**: create `new AudioContext()` and call `resume()` **only** inside action
  methods invoked from click or slider user events. Never create an AudioContext on module import
  or mount. `dispose()` closes the context and stops all nodes/timers; call it on component
  unmount.
- **Noise buffers**: generate pink noise (Paul Kellet filter) and white noise buffers (8 s and 7 s)
  with a deterministic LCG, applying a **circular crossfade** of ~0.35 s on the seam so loops have
  zero click (`out[i] = raw[N+i]*(1-t) + raw[i]*t` for `i < fade` against an extended raw array of
  length `N + fade`).
- **Master chain**: `masterGain (0.9)` → `DynamicsCompressorNode` (threshold -16 dB, ratio 4) →
  `AnalyserNode` (`fftSize = 128`, `smoothingTimeConstant = 0.82`) → `destination`.
- **Channel synthesis** (each routed through a per-channel `GainNode` to master; fader maps
  `level` to perceptual gain `level² * headroom`, headroom ≈ 0.52 rain / 0.46 creek / 0.44 crickets;
  smooth changes via `gain.setTargetAtTime(..., ctx.currentTime, 0.06)` and fade-out over ~220 ms
  before disconnecting stopped node graphs):
  1. **Rain**: looping pink noise → `highpass` 240 Hz → `lowpass` 1850 Hz (Q 0.6) → modulated gain
     (base 0.88 + 0.11 Hz sine LFO depth 0.12) → channel gain.
  2. **Creek**: looping white noise feeding two parallel `bandpass` branches (540 Hz Q 1.6 gain
     0.62 and 1320 Hz Q 2.4 gain 0.4), each with slow frequency LFO (0.17 Hz ±190 Hz and 0.29 Hz
     ±340 Hz) and gentle gain LFO modulation → channel gain.
  3. **Crickets**: 120 ms lookahead scheduler (`setInterval`) scheduling 0.35 s ahead on
     `AudioContext.currentTime`: recurring every ~1.32 s a cluster of 3 short sine pulses at
     ~4150 Hz (±180 Hz drift), each pulse 27 ms with 5 ms attack and exponential decay, separated
     by 43 ms, routed through a `StereoPannerNode` whose pan alternates slowly (±0.55); optionally
     add an echoing 2-pulse cluster 0.34 s later. Clear interval and stop scheduling immediately
     when channel stops.

Deck UI (`SoundscapeDeck.tsx`, receives `now: Date` ticking once per second from App):
- Header: mono eyebrow `Live Web Audio synthesis · No audio files` with `Radio` icon, bold title
  `Field Soundscape Mixer`, and a `Stop all` square button (`disabled={!anyPlaying}` with muted
  styling when idle).
- LCD spectrum panel (`bg-[#131E17]`, rounded-xl, border): mono status row showing dot +
  `MONITORING` (pulsing dot) or `STANDBY`, `48 kHz · 32-BIT`, and live `Station time HH:MM:SS` in
  `Asia/Tokyo`. Below it a `<canvas role="img">` (height ~88 px) drawing 28 rounded vertical bars on
  faint horizontal graticule lines via `AnalyserNode.getByteFrequencyData` (group bins
  logarithmically, palette: moss `#A7C796` bars 0–9, water `#8CC6CE` bars 10–19, ochre `#E6B35A`
  bars 20–27). Run `requestAnimationFrame` only while `anyPlaying && !document.hidden`; draw a
  static flat baseline of low ticks when idle. Pause/cleanup rAF on visibility change and unmount.
- Three channel cards in `sm:grid-cols-3`: mono short code (`RAIN` / `CREEK` / `CRICKET`), live
  integer percentage, tiny detail caption, full-width `aria-pressed` transport button showing
  `Play` or `Pause` icon + channel name (`Canopy Rain` / `Creek Flow` / `Night Crickets`, active
  button background = channel accent color `#A7C796` / `#8CC6CE` / `#E6B35A` with dark text),
  and a `<input type="range" min=0 max=100>` with `aria-label` and `style={{ accentColor }}`.
- Small mono footer note explaining sound is synthesized in-browser.

## 5. Habitat presets and Field Notes log

- **Habitat presets** (`ExpeditionPresets.tsx`, subscribes to the same store): three horizontal
  preset cards, each with a 52×52 inline SVG contour stamp (6 concentric wobbly polygons derived
  from a numeric seed; moss-tinted paper background normally, solid habitat accent color with
  cream contours when active), title, mono region/altitude + weather line (`640 m`, `1,120 m`,
  `890 m`), 2-line note, and a `Recall mix` button (`aria-pressed`):
  1. `Kiri Cedar Valley` — mix `{ rain: 0.78, creek: 0.42, crickets: 0 }` (`#3B5D43`).
  2. `Taki Moss Gorge` — mix `{ rain: 0.06, creek: 0.82, crickets: 0.48 }` (`#3F6E73`).
  3. `Kaori Highland` — mix `{ rain: 0, creek: 0.26, crickets: 0.86 }` (`#B9782F`).
  Clicking a button calls `soundscapeEngine.applyMix(item.mix)` (user gesture unlocks audio and
  starts non-zero channels). When current mixer levels match a preset (±0.015 tolerance), highlight
  its card border in moss, show an `ON DECK` badge and change button label to `Mix on deck`.

- **Field Notes log** (`FieldLogCard.tsx`): single-open accordion of 4 field take entries (first
  open by default). Each header `<button>` has `aria-expanded` and `aria-controls`, a small cream
  date stamp tile (`04` over `14` etc.), Lora bold take title, location subtitle, mono duration
  (`18:42`, `24:15`, `31:08`, `15:30`) and a `ChevronDown` rotating 180° when open. Expanded panel
  uses a `grid-rows-[0fr]` → `grid-rows-[1fr]` transition with `overflow-hidden` inner wrapper
  showing a 2–3 sentence field note plus mono rig info (`Mic` icon + rig + take code). No external
  media.

## 6. Field kit tags (`SkillPlayground.tsx`)

- Ten earth-toned rectangular tag `<button>`s (`rounded-md`, soft border colors from green/teal/
  lime/stone/amber/cyan/orange/indigo/yellow 50 shades with 800–900 text) with a `GripVertical` icon;
  first tag also shows a small `Tag` icon in moss.
- Interactions: HTML5 drag & drop reordering (`draggable`, `onDragStart` records index and sets
  `dataTransfer.setData('text/plain', name)` with `effectAllowed = 'move'`, `onDragOver`
  `preventDefault()`, `onDrop` splices item into new position, `onDragEnd` clears state and
  suppresses the trailing click via a `didDrag` ref); plain click/tap moves that tag to index 0;
  `Alt + ArrowLeft/ArrowUp` and `Alt + ArrowRight/ArrowDown` move the focused tag one slot left/up
  or right/down (`event.preventDefault()`). Each tag's `aria-label` includes its current 1-based
  priority position.
- Below tags: hint line with `MousePointer2` icon (`Drag to reorder, tap a tag to bring it to the
  front, or press Alt + arrow keys.`) and a dashed `IN BAG` callout box with ochre mono badge.

## 7. vCard download, copy email and click sounds

- Keep a dedicated RFC 2426 vCard builder (`src/vcard.ts`): `VERSION:3.0`, `N` (family;given) and
  `FN` fields, `TITLE`, `EMAIL`, `URL` (CR/LF stripped), `ADR;TYPE=WORK` with locality, `NOTE` for
  handle, `REV` ISO timestamp, escaping `\`, `\n`, `;`, `,` in text fields and **75-octet UTF-8
  line folding** (continuation lines start with a space and count toward 75 octets, max 74 new
  octets after it). Download via `Blob` (`text/vcard;charset=utf-8`), `URL.createObjectURL` and an
  `<a download="milo-sato.vcf">` clicked programmatically, revoking object URL in `finally`.
- Click-sound module (`src/sound.ts`): separate lightweight oscillator-only engine for UI clicks,
  **disabled by default**, enabled only via the header toggle (`setSoundEnabled(true)` inside the
  click handler); silent when disabled or AudioContext not running.
- Toast notifications at bottom-center use `role="status" aria-live="polite"`, auto-dismiss after
  ~3.6 s and never trap focus.

## 8. Field session inquiry drawer (`SessionDrawer.tsx`)

- Fixed right slide-over (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`), dark blurred
  backdrop that closes on click, slide transition 500 ms (`cubic-bezier(.22,1,.36,1)`). When
  closed: `inert` attribute set on panel and `pointer-events-none` on outer wrapper.
- Accessibility: on open store `document.activeElement`, lock `document.body.style.overflow =
  'hidden'`, focus close button after ~80 ms; Escape closes; Tab/Shift+Tab wrap focus within panel's
  visible focusable elements; on close unlock body scroll and return focus to the trigger element
  if still connected.
- Form fields: name (required), email (`type="email"`, required), inquiry `<select>` (4 topics,
  synced from `initialTopic` whenever drawer opens), date (`type="date"`, default = next weekday,
  `min` = next weekday), time `<select>` (`09:00`, `10:30`, `14:00`, `16:00` JST) and optional
  textarea for habitat/project context.
- **Submit behavior (important)**: do **not** auto-navigate to `mailto:` on form submit. Instead,
  format a clean plain-text brief (greeting, topic sentence, labeled Name / Reply-to / Preferred
  date in readable English format / Preferred time JST / optional Context) and copy it to clipboard
  (`navigator.clipboard.writeText` with hidden textarea + `execCommand('copy')` fallback). Set a
  local `prepared` state (cleared whenever a field changes or drawer reopens) that renders an
  inline confirmation box (`role="status"`) containing a selectable `<pre>` preview of the exact
  brief and an explicit `<a href={mailtoUrl}>` link labelled `Open email app instead`. Submit
  button label changes to `Copy brief again` once prepared. This keeps the flow working inside
  sandboxed iframes where external protocol navigation may be blocked.

## 9. Printable A4 field CV (`PrintSheet.tsx` + `@media print`)

Render a `<main className="print-sheet">` sibling to the screen-only wrapper (which gets
`.screen-only`). On screen `.print-sheet { display: none; }`. Under `@media print`:
- `@page { size: A4; margin: 14mm 15mm; }`, body white `#111` text, Inter body + Lora headings +
  JetBrains Mono kickers.
- Hide `.screen-only`, show `.print-sheet` in block layout: header with eyebrow, name (28 pt Lora
  bold), role and right-aligned mono contact block; Profile summary + availability; Featured Sound
  Libraries in a 2-column grid (two library entries with title/subtitle, description and metric);
  Field Experience timeline matching the 4 career roles; bottom 2-column Kit & Craft Skills
  (names joined by ` · `) and Contact; centered mono footer. Sections use `break-inside: avoid`.

## 10. Original portrait illustration (`Portrait.tsx`)

Draw an original `viewBox="0 0 210 240"` SVG with `<title>` and `<desc>` referenced by
`aria-labelledby` (using `useId()`-scoped ids): pale sage sky gradient, warm ochre sun circle at
upper right, two small bird strokes, three layered sage mountain ridge paths with subtle cream
contour lines and dark pine silhouettes, and a stylized illustrated portrait of Milo (olive field
cap with ochre patch, over-ear monitoring headphones in dark green with brass band accents, warm
skin-tone face with simple friendly eyes/smile, olive canvas jacket with lapels, ochre pocket
button and a small field recorder clipped on a strap at chest).

## 11. Acceptance checks

- `meta.source.type` is `"original"`. Only original fictional field-recording branding and
  IANA-reserved example links appear in source, rendered DOM, print sheet and metadata (no
  third-party gallery credits or links).
- No console errors on load; no horizontal page overflow at 1440×900, 768×1024 or 390×844.
- Clicking a habitat preset recalls its levels into all three faders, starts non-zero channels,
  updates the LCD status to `MONITORING` and animates canvas spectrum bars; `Stop all` fades all
  channels to 0% and disables the Stop button.
- Before any user gesture, zero `AudioContext` instances exist (test by checking silence/no audio
  nodes and absence of autoplay console warnings on page load).
