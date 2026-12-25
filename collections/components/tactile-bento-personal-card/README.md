# Milo Sato — Field Recordist Bento Card

A field-notebook bento personal card for **Milo Sato**, a fictional field recordist and sound
cartographer. Birch-paper canvas (`#E7E3D4`) with subtle contour lines, cream paper tiles, tape-tab
details and deep forest-moss accents (`#3B5D43`) frame a **live synthesized nature soundscape
mixer** built entirely on Web Audio — zero audio files.

## What it is for

- A personal / creator bento card where the centerpiece is an instrument people can actually play
  rather than static screenshots: mix rain, creek and cricket textures with faders, or recall a
  habitat preset with one click.
- Reference patterns for gesture-gated procedural Web Audio, an external audio store wired with
  `useSyncExternalStore`, accessible drag-and-tap tag ordering, RFC 2426 vCard folding and an
  A4 `@media print` field CV.

## Grid and components

| Area | Contents | Key interactions |
| --- | --- | --- |
| Utility bar (`App.tsx`) | Handle anchor, availability pill, sound-click toggle (`Sound` SFX only), `Field CV` print button and moss `vCard` button | Sound toggle persists only in memory (off by default); vCard downloads `milo-sato.vcf` |
| Field identity card (`Portrait.tsx`) | Masking-tape tab on a cream paper tile, original SVG portrait of Milo (olive cap, monitoring headphones, ridge contours, sun) with ochre sticker, Lora name heading, bio, two actions and 3-column recording spec strip (`48k/32f`, `2× OMNI`, `184 h`) | `Plan a field session` opens the session drawer; `Copy email` copies `milo@example.com` with clipboard API + textarea fallback and toast confirmation |
| Field Soundscape Mixer (`SoundscapeDeck.tsx` + `src/lib/soundscapes.ts`) | Deep moss recorder console (`#1E2B22`) with LCD status bar (`STANDBY` / `MONITORING`, `48 kHz · 32-BIT`, live JST station clock), `<canvas>` real-time 28-band spectrum analyzer, 3 channels (`RAIN`, `CREEK`, `CRICKET`) and `Stop all` transport | Each channel has an `aria-pressed` Play/Pause button and a 0–100 level slider; faders cross-start/stop smoothly with exponential gain taper and DynamicsCompressor protection. AudioContext is created/resumed strictly inside user gestures; unmount disposes context |
| Synthesis engine (`src/lib/soundscapes.ts`) | `SoundscapeEngine` singleton exposing `useSyncExternalStore`-compatible `subscribe`/`getSnapshot`, `toggleChannel`, `setLevel`, `applyMix`, `stopAll`, `dispose` | Seamless-looping circular-crossfaded pink/white noise buffers (seeded LCG); rain = pink noise through HP/LP filters + 0.11 Hz LFO swell; creek = dual drifting bandpass formants with frequency/gain LFOs; crickets = 4.2 kHz pulse triplets via 120 ms lookahead scheduler with stereo panning. Master chain has compressor → analyser → destination |
| Habitat presets (`ExpeditionPresets.tsx`) | Three location cards with generated contour-map SVG stamps (`Kiri Cedar Valley`, `Taki Moss Gorge`, `Kaori Highland`), altitude/weather metadata and short notes | `Recall mix` applies the location's 3-channel mix to the engine in one click; the matching card displays an `ON DECK` badge (`aria-pressed` reflects whether current mixer levels match) |
| Field Notes log (`FieldLogCard.tsx`) | Four expandable take entries with ledger date stamps, duration, habitat title and expandable notes + mic rig metadata | Single-open accordion (`aria-expanded`, `aria-controls`) with smooth CSS grid-row height transition |
| Field Resume (`App.tsx`) | Four-stage field career path with moss node markers and dashed footer rule | Matches A4 print CV experience entries |
| Field kit tags (`SkillPlayground.tsx`) | Ten earth-tone field skill/equipment tags + `IN BAG` callout | HTML5 drag-to-reorder, tap/click to bring tag to front, `Alt + Arrow` keyboard reordering; `didDrag` guard prevents post-drop accidental click |
| Licensing & contact card (`App.tsx`) | Moss-green card with four links (IANA-reserved `example.com` / `example.org` / `example.net` roots + `mailto:`), plus three quick topic buttons | Clicking a topic opens the session drawer pre-set to that topic |
| Session drawer (`SessionDrawer.tsx`) | Right slide-over form (`role="dialog"`, `aria-modal`) with name, email, inquiry type, date, time and context fields | Submitting formats the inquiry locally and copies it to the clipboard, then shows an inline selectable preview + confirmation. Never auto-navigates to `mailto:`; an explicit `Open email app instead` anchor is offered. Focus trap, `inert` when closed, Escape, focus return and body scroll lock |
| A4 print CV (`PrintSheet.tsx`) | Dedicated print-only layout with profile, featured sound libraries (`recordings`), field experience, kit skills and contact | Activated via top-bar `Field CV` button → `window.print()`; screen-only UI hidden by `@media print` |

## Stack

Vite 8, React 19, TypeScript, Tailwind CSS 4, `lucide-react` icons (bundled SVGs).
Self-hosted Fontsource packages: **Lora** (`@fontsource/lora`, Latin 500/600/700 + 400 italic),
**Inter** and **JetBrains Mono** — no external font or asset CDNs.

```bash
npm ci
npm run dev
npm run build
```

`vite.config.ts` uses `base: './'` and injects `content.meta.title` and `content.meta.description`
into `index.html` at build time.

## Licensing & build history

- Current brand concept (`Milo Sato`, fictional field recordist), visual system, layout,
  soundscape synthesis engine, habitat presets, field log, portrait illustration and `prompt.md`
  are original work in this MIT repository.
- Icons: `lucide-react` (ISC). Fonts: Lora, Inter and JetBrains Mono via Fontsource (SIL OFL 1.1).
  All ambient audio and interface click sounds are synthesized at runtime; no audio files or
  third-party photographs are bundled.
- Historical record: an earlier draft (created 2026-12-19, persona `Nora Lindholm`, Portland
  designer) used a third-party commercial gallery prompt (`tactile-bento-personal-card` from
  VibeFather, CC BY-NC 4.0) as inspiration and disclosed both `meta.source.url` and a
  `Template by VibeFather` footer link. On 2026-12-25 the item was rebuilt from an original brief
  into the field-recordist notebook: Nora Lindholm identity, Portland city map, ChromaGrid and
  PulseTimer widgets, cobalt/tangerine palette, Plus Jakarta Sans font, mailto-only booking flow
  and VibeFather footer credit were removed. `meta.source` is now `{ "type": "original" }`.
  External links in the demo point only to IANA-reserved example domains or `mailto:`.

## Known limits

- Ambient soundscapes are procedural syntheses meant as interactive textures, not field
  recordings themselves; browser autoplay policy requires a click before audio can start.
- Clipboard copy requires a secure context (HTTPS or localhost); when blocked, the drawer still
  shows the full selectable brief preview for manual copying.
- In gallery hover-preview iframes (`sandbox="allow-scripts"` without `allow-same-origin`), audio
  still unlocks on direct user clicks inside a pinned live preview; automatic preview stays silent.
