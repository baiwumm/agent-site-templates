# Copper Needle 88.4 — Vinyl Radio Launch Countdown

A single-page launch countdown for **Copper Needle 88.4 FM**, a fictional independent, vinyl-only community radio station broadcasting from **Basement Studio B** under the tagline **INDEPENDENT VINYL BROADCAST**. The visual language is mid-century broadcast hardware: dark espresso ground, brushed bronze-anodized plates, cream label paper and analog VU dials, copper accents and mono technical typography. Everything visual is drawn in inline SVG and CSS — no images, no audio, no backend.

The countdown targets a fixed UTC instant, `2027-02-20T20:00:00Z` (`20 February 2027 · 20:00 UTC`), shown in copy alongside `Basement Studio B · Live on 88.4 FM`.

## What it is for

- A pre-launch holding page for an independent radio station, record label listening party, community broadcast booth or vinyl release countdown that wants one tactile instrument panel instead of a conventional centred marketing hero.
- A reference for a code-drawn analog hardware illustration (vinyl with grooves and conic specular sheen, S-shaped tonearm, twin VU meters and jewel signal lamp) that stays responsive at any width and respects reduced-motion settings.
- A content-driven template: all visible copy, metadata, launch date, schedule rows and footer links live in `src/content.ts`.

It is not a mailing-list service. There is no backend, no network submission, no analytics and no cookies: an entered address is stored only in this browser's `localStorage`, and the page states this explicitly.

## Run and build

Run inside this item's directory with Node.js `^20.19.0 || >=22.12.0` and npm:

```bash
npm install
npm run dev      # Vite dev server
npm run build    # tsc --noEmit + vite build -> dist/
npm run preview  # serve the built dist/ locally
```

- Vite is configured with `base: './'`, so all scripts, styles, favicon and font URLs in `dist/index.html` are relative (`./assets/...`) and work from any subpath.
- `vite.config.ts` includes a `content-metadata` plugin that fills `<title></title>` and `<meta name="description" content="" />` in `index.html` from `content.meta.title` and `content.meta.description` in `src/content.ts`. Keep those exact placeholder tags in `index.html` if you edit them.
- Output goes to `dist/`, including self-hosted `.woff2` font files under `dist/assets/` and the copied `favicon.svg`. Serve `dist/` from any static file host or subfolder; no server runtime is required.

## Page sections and interactions

| Section | Contents | Interactions and states |
| --- | --- | --- |
| Top studio header | Vinyl-and-tonearm SVG emblem, `COPPER NEEDLE` display wordmark and `INDEPENDENT VINYL BROADCAST · 88.4 FM` mono micro tag (shortened tagline below 380px); manual-padded `HH:MM:SS LOCAL` wall clock; brass-bordered `88.4 FM` badge; status pill with glowing dot | `useClock()` ticks every second aligned to the second boundary and keeps running under reduced motion. Status pill reads `STANDBY` during countdown and flips to `ON AIR` with a red glowing dot when `left.done` is true |
| Editorial intro | Copper-ruled overline `VOL. 01 — FIRST TRANSMISSION`; two-line Bebas Neue headline `WARM WAX.` / `FIRST SIGNAL.` (second line copper); Source Serif 4 two-sentence lead about deep cuts, field recordings, local selectors and zero algorithm playlists | Left-aligned entrance rise (Motion `y` 10 → 0 over 550ms with shared ease); instant visible render under reduced motion |
| Countdown console | Inset `console-plate` chassis labelled `TIME TO FIRST TRANSMISSION` with launch stamp `20 FEB 2027 · 20:00 UTC`; four recessed meter windows for Days / Hours / Min / Sec with two-digit `padStart(2, '0')` tabular mono digits; footer line `Basement Studio B · Live on 88.4 FM` and `CARRIER LOCKED` tag | `role="timer"` region with accessible label, instant digit swaps without layout jitter and a polite `sr-only` `role="status"` line. At zero (`left.done`) it crossfades to `ON AIR` and `We are live on 88.4 FM.` in a matching min-height box (no layout jump) and the carrier tag changes to `TRANSMITTER ACTIVE` |
| Broadcast turntable console (`TurntableDeck`) | Bevelled brushed bronze SVG chassis with four slotted corner screws and riveted `MODEL CN-884 · BELT-DRIVE PHONO UNIT` serial plate; recessed well with strobe-dot platter rim, radial-gradient vinyl, 34 groove rings (`0.06–0.22` stroke opacity), masked conic-gradient sheen wedges, cream paper label (`COPPER NEEDLE`, `SIDE A`, RPM, `CN-001`) and silver spindle cap; S-shaped tonearm with gimbal ring, counterweight, headshell, finger lift and copper cartridge; three brass rotary knobs (`GAIN`, `BASS`, `TONE`) and two toggle switches (`PHONO`, `MONO`); brass-bezel jewel lamp; spec line and bench caption below | **Speed selector** (`33⅓` / `45` real `<button type="button">` with `aria-pressed`) switches platter rotation duration (`3.6s` ↔ `2.7s` linear loop) and label text (`33⅓ RPM` ↔ `45 RPM`). **Cue / Park** button swings the tonearm between outer grooves (`0deg`) and the armrest fork (`-65deg`), updating its label (`Park` ↔ `Cue`) and accessible action label. **Jewel lamp** glows warm amber during countdown and switches to bright copper-red with `ON AIR` / `TRANSMITTING` text when `live` (`left.done`) is true |
| Twin VU meters (`VuMeter`) | Meter bridge above the platter with two cream-dial VU meters: `-20 -10 -7 -5 -3 0 +3` scale marks, red peak arc (`#D94836`) from 0 to +3, warm amber backlight, `VU` / `dB` labels, L/R tags and brass cap | Needles rest at `-8deg` (L) and `4deg` (R) and sway gently (`±3.5deg` / `4deg` alternate loops, 2.6s / 2.1s) only when motion is allowed; completely static at their rest angles under reduced motion |
| Pressing-list capture (`EmailCapture`) | `JOIN THE PRESSING LIST` label, `ONE DISPATCH · ZERO NOISE` tag and one-line copy (`Leave an email for one dispatch at launch — stored locally in this demo.`); `type="email"` input with placeholder `selector@example.org` and `Notify my dial` button; lock icon note `Saved in this browser only — this demo sends nothing.` | Client-side validation with `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/` on the trimmed value: invalid input sets `aria-invalid="true"`, `aria-describedby` pointing to the hint and error line, a `role="alert"` message and returns focus to the input. Valid submit calls `waitlistActions.save(email)` |
| Programme ledger (`ProgrammeLedger`) | `OPENING WEEK PROGRAMME` with `ALL TIMES LOCAL` mono tag and three hairline-separated rows: `06:00` **Dawn Crackle**, `14:00` **Basement Selectors**, `21:00` **Night Wax Library**, each with a short one-line description | Pure typographic guide (no icon cards). Three-column row (`54px 150px 1fr`) from 1200px up; below 1200px time sits in a left column spanning two rows beside stacked title and description so text wraps without horizontal overflow |
| Footer (`MicroFooter`) | Hairline rule, `© Copper Needle Radio Collective · Fictional station demo`, mono note `Emails stay in this browser.` and three links | `Signal charter` → `https://example.com` and `Frequency map` → `https://example.org` open with `target="_blank" rel="noreferrer"` and an `sr-only` new-tab note; `studio@example.com` is a `mailto:studio@example.com` link. Only IANA reserved root domains are used — no subpaths and no third-party credits |
| Toast (`Toast`) | Machined bronze notice plate fixed near bottom centre | `role="status"` with `aria-live="polite"`, never steals focus and auto-dismisses after 4500ms (~4.5s) |

### Saved, changed and blocked email states

- **Save flow:** `waitlistActions.save(value)` writes `{ email, saved: true }` via `safeSet` under key `copper-needle:waitlist` (derived from `brandSlug`, itself derived from `content.brand.name`). On success, the store flips to `{ email, saved: true }` via `useSyncExternalStore`, and the form crossfades to a confirmation banner showing the actual saved address (`break-all` for long strings) plus a green check icon.
- **Restore on reload:** initial store state reads `safeGet(storageKey)` and validates that it is a plain object with `saved === true` and a non-empty string `email`; corrupted or partial values fall back to the empty form.
- **Forget this address:** the `Forget this address` button calls `waitlistActions.clear()`, which calls `safeRemove(storageKey)` and **always** resets in-memory state to `{ email: '', saved: false }` and notifies listeners — even if `localStorage` throws. The previous address pre-fills the input for easy editing and focus returns to the input via an effect after the form remounts. A toast confirms removal.
- **Storage blocked (for example a sandboxed iframe without `allow-same-origin`):** every `window.localStorage` access is wrapped in `try/catch` inside `src/lib/storage.ts` (`safeGet`, `safeSet`, `safeRemove`). If `save` returns `false`, `saved` stays `false`, the form stays visible, an inline error explanation with `role="alert"`, linked from the input via `aria-describedby`, appears below the row **and** a polite toast announces `Browser storage is blocked here, so nothing was saved.`

## Module map

| File | Role |
| --- | --- |
| `index.html` | Document shell (`lang="en"`, `theme-color` `#1A1614`, empty `<title></title>` and description placeholders for Vite injection, `./favicon.svg`) |
| `vite.config.ts` | Vite config (`base: './'`, React and Tailwind plugins, `content-metadata` HTML transform, `dist/` output without sourcemaps and with `assetsInlineLimit: 0`) |
| `src/main.tsx` | Mounts `<Soon />` inside `StrictMode` and imports `./fonts.ts` and `./index.css` |
| `src/fonts.ts` | Local Fontsource CSS imports (Bebas Neue 400; Source Serif 4 400/600; IBM Plex Mono 400/500/600) |
| `src/index.css` | Tailwind v4 `@theme` tokens, base styles (`color-scheme: dark`, serif body, copper focus outline), `.studio-backdrop`, `.studio-layout` named-area grid, `.ledger-row` responsive ledger grid, `.console-plate`, `.capture-input`, `.vinyl-sheen`, platter/VU/tonearm motion rules and `prefers-reduced-motion` overrides |
| `src/content.ts` | Typed content model holding every string on the page plus launch date and structured programme and footer link arrays |
| `src/pages/Soon.tsx` | Page composition: backdrop, studio header with clock/badge/status, `.studio-layout` grid areas, entrance helper and toast notice state |
| `src/components/BrandMark.tsx` | Vinyl-and-tonearm SVG emblem with stacked wordmark and responsive tagline |
| `src/components/TurntableDeck.tsx` | Broadcast turntable and monitoring console SVG chassis, rotating platter group, tonearm assembly, knobs, toggles, jewel lamp and HTML speed/cue controls |
| `src/components/VuMeter.tsx` | Reusable SVG VU meter group with dB scale, peak arc, needle and glass highlight |
| `src/components/Countdown.tsx` | Countdown console chassis, `role="timer"` cells, polite status line and `done` ON AIR panel |
| `src/components/CountCell.tsx` | Single recessed countdown meter window (padded tabular digits over unit label) |
| `src/components/EmailCapture.tsx` | Validated local-only signup form, saved confirmation, forget action and storage-blocked fallback |
| `src/components/ProgrammeLedger.tsx` | Typographic three-row opening-week programme guide |
| `src/components/MicroFooter.tsx` | Hairline footer with copyright, browser-storage note and IANA-only links |
| `src/components/Toast.tsx` | Polite live-region toast with 4.5s auto-dismiss |
| `src/hooks/useClock.ts` | `useClock()` second-aligned wall clock hook (runs regardless of reduced motion) |
| `src/lib/countdown.ts` | `parseLaunchDate(value)` (`new Date(value)`) and `timeLeft(target, now)` returning `{ days, hours, minutes, seconds, done }` |
| `src/lib/brand.ts` | `brandSlug` derived from the brand name (`copper-needle`) |
| `src/lib/storage.ts` | `storageKey`, `safeGet`, `safeSet` and `safeRemove` — all `localStorage` calls isolated in `try/catch` |
| `src/lib/motion.ts` | Shared `EASE` cubic-bezier tuple (`[0.22, 1, 0.36, 1]`) |
| `src/store/waitlist.ts` | `useSyncExternalStore` pressing-list store with `save` and `clear` actions |
| `public/favicon.svg` | Original vinyl-and-tonearm favicon on a rounded espresso square |
| `meta.json` | Gallery metadata (`category: "landing-page"`, `style: "tactile"`, `source.type: "original"`, `i18n.zh` card copy) |
| `ASSETS.md` | Asset and package licence inventory |

## Palette and font system

Tailwind CSS v4 tokens in `@theme` (`src/index.css`) — no `tailwind.config.ts`:

| Token | Hex | Use |
| --- | --- | --- |
| `--color-console` | `#1A1614` | Page ground, dark text on copper buttons |
| `--color-chassis` | `#27211C` | Instrument housings, badges and pills |
| `--color-recess` | `#120F0D` | Recessed meter wells and input background |
| `--color-copper` | `#D97742` | Primary copper accent, overlines, active speed button |
| `--color-copper-bright` | `#F08A4B` | Hover fill, warm lamp text and error text accent |
| `--color-copper-deep` | `#A94E24` | Deep copper label ink and rings |
| `--color-cream` | `#F3E9D2` | Primary display text and vinyl label paper |
| `--color-muted` | `#B3A48F` | Secondary text (>6:1 contrast on `#1A1614`) |
| `--color-hairline` | `#3E342B` | Hairline rules and borders |
| `--color-live` | `#E04836` | Live red dot and ON AIR lamp accents |
| `--color-good` | `#8CB369` | Saved confirmation check |

Fonts are local Fontsource packages (SIL Open Font License 1.1), imported in `src/fonts.ts` and mapped in `@theme`:

- `--font-display: 'Bebas Neue', Impact, sans-serif` — Bebas Neue 400 for the big uppercase headline and wordmark (`--font-display` utility `font-display`).
- `--font-serif: 'Source Serif 4', Georgia, serif` — Source Serif 4 weights 400 and 600 for body copy, lead paragraph, show titles and `VU` dial lettering; `body` uses `font-family: var(--font-serif)`.
- `--font-mono: 'IBM Plex Mono', ui-monospace, monospace` — IBM Plex Mono weights 400, 500 and 600 for countdown digits, clock, technical labels, buttons, input and vinyl label copy.

Contrast checks: `#1A1614` dark text on the `#D97742` copper submit button is about 5.7:1 (passes WCAG AA), and `#B3A48F` muted text on `#1A1614` is above 6:1. Full asset and licence details are in [ASSETS.md](./ASSETS.md).

## Accessibility and reduced motion

- Landmarks and headings: `header`, `main`, labelled `section` elements (countdown, capture, programme) and `footer`, with a single `h1` whose accessible name reads `Warm wax. First signal.`. `html lang="en"`.
- Form labelling: a visible `<label htmlFor="pressing-list-email">` sits above the email input (no placeholder-only labelling); invalid and storage-blocked states set `aria-invalid` and `aria-describedby` and render `role="alert"` text.
- Countdown announcements: the ticking timer has `role="timer"` and a localized-free accessible label from `content.countdown.regionLabel`; a visually hidden `role="status"` element announces the launch line once when the countdown reaches zero so screen readers are not spammed every second.
- Hardware controls: speed buttons expose `aria-pressed` inside a labelled `role="group"`; the cue/park button exposes a descriptive `aria-label` of the action it will perform; HTML controls sit outside the `<svg role="img">` so assistive technology and keyboard focus reach them reliably.
- Visible focus: global `:focus-visible` gives a 2px copper-bright outline with 3px offset on links and buttons; the text input shows a copper border with a double ring on focus.
- Reduced motion (`prefers-reduced-motion: reduce`):
  - Platter rotation animation is disabled (`.platter-rotor { animation: none !important }`) so the record and label sit crisp and upright. The 33⅓ / 45 buttons still update the label text and `aria-pressed` state.
  - VU needles have `animation: none` and a fixed `transform: rotate(var(--rest-angle))`, and the tonearm position change is instant (`transition: none`).
  - Motion entrances use `initial: false` with `animate: { opacity: 1, y: 0 }` and crossfades use duration `0`, so every element is immediately visible (important for screenshot verification with forced reduced motion).
  - The wall clock and countdown **continue to tick**, because time information is functional content rather than decoration.

## Known limitations

- **Fictional brand and demo links:** Copper Needle 88.4 FM, the schedule and copy are invented. External footer links point to IANA reserved documentation domains (`https://example.com`, `https://example.org`) and `mailto:studio@example.com`; replace them in `src/content.ts` for a real deployment.
- **Fixed UTC launch instant:** the countdown targets `2027-02-20T20:00:00Z` and compares it against the visitor's system clock. Once that instant passes, the page remains in its `ON AIR` state until `launchDate` in `src/content.ts` is updated to a future ISO date.
- **Local-only email storage:** addresses live only in `localStorage` under `copper-needle:waitlist` in one browser and origin. Clearing site data, switching browsers or changing origin starts from an empty form; no email is ever transmitted, so wiring a real newsletter service would require adding a backend endpoint. Strict privacy settings or sandboxed iframes can block `localStorage`; the page handles this gracefully with inline and toast notices.
- **Visual mechanical controls only:** RPM speed and tonearm cue/park states animate or reposition SVG artwork and update text; there is no audio playback or tone synthesis.
- **Compact page height:** at 1440×900 the entire layout (header, main grid and footer) fits within one viewport; narrower screens stack in editorial order (`intro`, deck, countdown, capture, ledger) and scroll vertically without horizontal overflow (verified down to 320px width).

## Build history

- **2026-12-21 — initial first draft (`source.type: "inspired-by"`).** Generated on `2026-12-21` from a third-party VibeFather CC BY-NC "Coming Soon Page" prompt (`https://vibefather.ai/t/coming-soon-page`). Per the repository's [licensing policy](../../../docs/licensing.md), that third-party prompt and related source files were not committed to this repository. `meta.json` initially declared `source.type: "inspired-by"` with that source URL. Honest historical note: early layout and styling of that first concept were also tuned against a public VibeFather demo screenshot of the previous aurora concept (centred glow layout, light-centre countdown, compact feature pills and single-row footer), and the old footer carried a third-party attribution link. The stack used Vite 8, React 19, TypeScript 7, Tailwind CSS 4 and Motion 15, with Sora and Inter variable fonts and an apricot-on-indigo palette.

- **2026-12-26 — pure-original rebuild (`source.type: "original"`).** Rebuilt from a self-written, pure-original brief for an independent vinyl radio launch. `meta.json` now declares `source.type: "original"` (no source URL) and `style: "tactile"`. The page uses an entirely new fictional brand (`Copper Needle 88.4` on `88.4 FM`, tagline `INDEPENDENT VINYL BROADCAST`), concept, launch date (`2027-02-20T20:00:00Z`), 100% new English copy, warm espresso/bronze/cream material palette and typography (`Bebas Neue` + `Source Serif 4` + `IBM Plex Mono`, replacing the previous variable fonts). The visual centre is a new code-drawn mid-century broadcast turntable, S-shaped tonearm, twin VU meters, rotary knobs, toggle bank and jewel lamp console with working RPM speed and cue/park controls. The layout is now an asymmetric two-column studio split (`1.08fr` editorial/countdown/capture/ledger stack beside `0.92fr` console deck, with explicit mobile stacking order) and the former three feature chips are replaced by a typographic opening-week programme ledger. All screenshot-derived layout and styling expressions of the earlier concept, all aurora background layers and keyframes, and all third-party attribution links were removed. `prompt.md` was rewritten from scratch to describe only this final original work, and `preview.webp` was regenerated at 1440×900.
