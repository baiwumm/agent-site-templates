# Build brief — Aurora coming soon (Ferrywheel)

> **Where this brief comes from.** The first draft of this template was generated with a coding
> agent from a prompt copied from a commercial template gallery (VibeFather "Coming Soon Page").
> That prompt is **not** part of this repository: its licence does not allow redistribution, and
> the repository's [licensing policy](../../../docs/licensing.md) forbids committing it. The text
> below was written afterwards, in this repository's own words, from the finished implementation,
> so another agent can rebuild the template without the third-party prompt. The build history is
> recorded in `README.md`.

## Goal

Build a one-screen pre-launch page for a fictional product, **Ferrywheel**, whose promise is
"handoff notes that write themselves while you ship". A visitor arriving from a single link should
understand within a few seconds what is coming, see how long is left, and be able to leave an email
without wondering whether it costs anything. The page is successful when it looks finished at
1440×900 and 390×844, the countdown visibly ticks, and submitting a valid email swaps the form for
a calm confirmation while an invalid one gets a quiet inline hint.

There is exactly one HTML page. No router, no backend, no form endpoint, no analytics, no cookies,
no remote requests. The email capture is a local demo and the copy says so.

## Audience and voice

A curious visitor who followed one link and will give the page a few seconds. The tone is quiet
confidence: one promise, short sentences, no exclamation marks, no hype adjectives, and no claim
stronger than the countdown itself. Everything is sample-honest: the form says it only saves in
this browser, and the social chips are labelled as demo links.

## Stack and project shape

- Vite 8 + React 19 + TypeScript 7, static output in `dist/`, `base: './'` because the demo is
  served from `/<slug>` on the gallery site.
- Tailwind CSS 4 through `@tailwindcss/vite`, configured entirely in CSS. One `@theme` block in
  `src/index.css` defines the palette, the two font families, the 10px default radius
  (`--radius`), the 720px shell container (`--container-shell`) and `--ease-out:
  cubic-bezier(0.22, 0.61, 0.36, 1)`. No `tailwind.config.*`, no PostCSS file.
- `motion` 15 (`motion/react`) for entrance choreography, crossfades and the toast, plus
  `useReducedMotion`.
- `lucide-react` 1.x for all interface icons at stroke width 1.75.
- Fonts self-hosted via Fontsource variable packages: Sora (`Sora Variable`, weights 600/700) for
  display, Inter (`Inter Variable`, 400/500/600) for text and UI. Both are imported once in
  `src/fonts.ts`.
- `npm run build` runs `tsc --noEmit && vite build`. Minified output, no source maps, no `src/`
  copied into `dist/`, `assetsInlineLimit: 0`. `dist/` must stay under 2 MB (it is about 0.7 MB).
- `vite.config.ts` also injects the document title and meta description from `src/content.ts`
  into `index.html` at build time.

Suggested file tree:

```text
index.html                 lang="en", theme-color #0B1023, favicon ./favicon.svg, empty title/description filled by Vite
public/favicon.svg         32×32 rounded Night square with the ferris-wheel glyph
src/main.tsx               imports fonts.ts and index.css, renders <Soon />
src/fonts.ts               Sora Variable + Inter Variable
src/index.css              Tailwind import, @theme tokens, base layer, aurora CSS, countdown separator/pulse, input states, reduced motion
src/content.ts             every string, typed
src/lib/brand.ts           brandSlug, emailDomain
src/lib/storage.ts         storageKey, safeGet, safeSet
src/lib/countdown.ts       parseLaunchDate, timeLeft
src/lib/motion.ts          EASE tuple [0.22, 0.61, 0.36, 1]
src/store/waitlist.ts      useSyncExternalStore store for { email, saved }
src/hooks/useClock.ts      second-aligned wall-clock ticker
src/components/*.tsx       Aurora, BrandMark, Countdown, CountCell, EmailCapture, FeatureRow, FeatureChip, MicroFooter, SocialChip, Toast
src/pages/Soon.tsx         page composition and entrance orchestration
```

## Content model

All copy lives in one typed object in `src/content.ts`, so the page can be re-branded without
touching a component. Defaults:

| Key | Default |
| --- | --- |
| `brand` | `Ferrywheel` |
| `headline` | `Almost there.` |
| `promise` | `handoff notes that write themselves while you ship` |
| `launchDate` | `January 14, 2027` — parsed with `new Date`, never printed on the page, no year anywhere on screen |
| `countdown.labels` | `Days`, `Hours`, `Minutes`, `Seconds` (rendered uppercase by CSS) |
| `countdown.done` | `We're live — check your inbox first.` |
| `countdown.regionLabel` | `Time until launch` |
| `launchNote.lead` | `Launching soon` — rendered semibold in Bone |
| `launchNote.rest` | ` — no newsletter, one email, then silence` — rendered regular in Mist |
| `capture.label` | `Email address` (visually hidden) |
| `capture.placeholder` | `you@somewhere.com` |
| `capture.submit` | `Notify me` |
| `capture.invalid` | `That email looks unfinished` |
| `capture.saved(domain)` | `Saved in this browser — the demo sends nothing. Real launch notes come from hello@${domain}` |
| `capture.smallPrint` | `Sample form: saved in this browser only.` |
| `capture.storageBlocked` | `This browser blocked local storage — nothing was saved.` |
| `featuresLabel` | `What Ferrywheel will do` |
| `features` | 1. `pen` / `Writes while you work` / `captures decisions as they happen`; 2. `book` / `Reads like you wrote it` / `in your tone, not a template's`; 3. `sparkles` / `Never a blank page` / `drafts wait pre-filled, you edit` |
| `footer.socials` | `at` / `Contact`, `globe` / `Website`, `mail` / `Email` — each `href: "#"`, `title: "Demo link (sample)"` |
| `footer.copyright` | `© Ferrywheel` |
| `footer.credit` | `Template by VibeFather` → `https://vibefather.ai/t/coming-soon-page` |
| `meta.title` | `Ferrywheel — coming soon` |
| `meta.description` | Short description naming the product and its promise and inviting an email. |

Derived values:

- `brandSlug`: brand lowercased, every run of non-alphanumerics collapsed to one hyphen, edge
  hyphens trimmed → `ferrywheel`.
- `emailDomain`: slug without hyphens plus `.com` → `ferrywheel.com`.
- `storageKey`: `${brandSlug}:waitlist` → `ferrywheel:waitlist`.
- If any of brand, promise or date changes, rewrite the headline promise, the three feature
  chips and the sample footer labels to fit the new product; keep three features and three
  social chips.

## Screen layout

One centred 720px column with 24px side padding on a `100dvh` flex column, Night ground, Bone
text, Inter base font. Desktop rhythm is tuned so the whole page is one viewport tall at
1920×863, 1440×900 and 768×900, and the resting state also fits 390×844.

1. **Mark** — centred, top padding `12vh`. A 28px inline-SVG ferris-wheel glyph (Bone ring
   `r=11.2` in a 28×28 viewBox, stroke 1.4; six dots on the ring, five Bone `r=1.9` and the
   ten-o'clock dot Apricot `r=2.5` with a soft radial glow) beside the wordmark `Ferrywheel` in
   Sora 700 20px Bone, 16px gap.
2. **Headline block** — centred, 32px below the mark on phones and 64px from 960px up.
   - `h1` (max-width 20ch, centred): `Almost there.` in Sora 700 `clamp(34px, 5vw, 56px)`,
     line-height 1.08, tracking -0.025em, Bone.
   - Promise as its second paragraph: block, Inter 400 17px, line-height 1.6, Mist at 92%,
     max-width 224px, centred, 12px below the headline. With the default copy it wraps into two
     balanced lines (`handoff notes that write` / `themselves while you ship`).
3. **Countdown group** — 24px below the headline block on phones, 36px from 960px up; column
   centred with 14px / 32px gap to the launch note.
   - Countdown row: four cells (68px wide on phones, 78px from 640px up) separated by three
     2px × 56px Line bars with 10px / 12px side margins — total 338px on phones, 390px from
     640px up. Each cell: 40px-high line of Sora 700 40px Bone `tabular-nums` digits zero-padded
     to two characters, 10px gap, then an 11px Inter 500 uppercase Mist label with 0.14em
     (phones) / 0.18em tracking.
   - Launch note: 12.5px Inter, line-height 1.5, centred; `Launching soon` is semibold Bone and
     the rest is Mist.
4. **Email capture block** — 16px below the note on phones, 28px from 960px up; max-width 420px,
   centred.
   - A `noValidate` form with a visually hidden label, a 52px input (flex-1, min-width 0, 10px
     radius, 16px Bone text, placeholder Mist at 72%) and a 52px primary button (`Notify me`,
     Apricot fill, Slate Ink text, Inter 600 14px, 10px radius, 24px horizontal padding), 8px
     gap. The input rests on Night with a 1px Line border; on focus it transitions over 160ms to
     Panel fill with an Apricot border and a 2px-offset ring (2px Night gap then a 2px
     Apricot-tinted ring), with no default outline. The button deepens to Apricot Deep over
     160ms on hover and press.
   - Under the form, 14px (phones) / 30px (desktop) below: a left-aligned 12.5px Mist line at
     85% opacity with a 12px Lucide `Lock` icon, `Sample form: saved in this browser only.`,
     always visible in both form and saved states.
5. **Feature pills** — 24px below the small print on phones, 42px from 960px up.
   - Below 960px: a centred column of three full-width pills (up to 420px container, 8px gaps).
   - From 960px up: one row in a 936px-wide container (888px of content, 24px gaps), each pill
     280px wide so the longer Ferrywheel promises stay on one line. Each pill is ~62px tall.
   - Pill: full-radius capsule, Panel fill, 1px Line border at 80%, hover border Apricot at 35%
     (160ms), 10px vertical padding, 10px left padding, 12px right padding, 10px gap. Left: a
     34px circular well with Night fill, 1px Line border at 60% and a 16px Mist Lucide icon
     (`PenLine`, `BookOpen`, `Sparkles`, stroke 1.75). Right: a column with the title in
     Inter 600 14px Bone (line-height 20px) and the promise in Inter 400 12.5px Mist
     (line-height 1.4), left-aligned.
6. **Micro-footer** — 24px bottom padding on the pills section, then a footer pushed to the
   bottom with `mt-auto`; the flexible space therefore sits between the pills and the footer.
   Inside the 720px shell a 1px Line top border at 80% spans the content width. Padding: 16px
   top / 20px bottom on phones, 20px / 24px from 640px up. From 640px up it is one row: social
   chips on the left (10px gaps) and a single line on the right with 20px gap — `© Ferrywheel`
   in Mist and `Template by VibeFather` in Mist at 70% (no underline, warms to Bone on hover,
   opens in a new tab). Below 640px it stacks, left-aligned, with 12px gap. Text is 12.5px
   Inter 400, line-height 1.5. Social chips are 26px-tall full-radius pills with Panel fill,
   1px Line border at 70%, 10px horizontal padding, 6px gap, a 13px Lucide icon (`AtSign`,
   `Globe`, `Mail`) and a 12px Inter 500 Mist label; hover border Apricot at 35% and text Bone.
   Their click handler prevents default so `href="#"` never navigates or changes the hash.

Measured result at 1920×863: mark top 105, headline 204, countdown 361, launch note 454,
capture 498–550, small print 583, pills 638–700, footer hairline 792, footer pills 821–831.
At 1440×900 the gap between pills and footer grows to about 124px; at 768×900 the pills stack and
the page still fits 900px; at 390×844 everything fits with the footer at the bottom.

## Components and behaviour

- **Aurora** (`Aurora.tsx`) — `position: fixed; inset: 0; overflow: hidden; pointer-events: none`
  with a lifted night base, three absolutely positioned gradient layers and a grain layer. Purely
  CSS, no canvas, no images. Accepts a `live` flag that adds `.aurora--live` to the root.
- **BrandMark** (`BrandMark.tsx`) — the inline SVG glyph and wordmark described above.
- **Countdown** (`Countdown.tsx`) — receives `{ days, hours, minutes, seconds, done }` and the
  current minute key. Renders a `role="timer"` row with four `CountCell`s and three separator
  bars. A visually hidden `role="status"` paragraph announces `countdown.done` once when the
  countdown finishes.
  - While counting, digits are plain text and change instantly; the row only animates for the
    done crossfade.
  - A minute-rollover effect increments a pulse counter; the Seconds cell receives it and
    restarts a 900ms CSS animation that dips the label to 96% opacity (a 4% pulse) and returns.
  - When `done` becomes true the counting row and the launch line overlap in the same CSS grid
    cell inside `AnimatePresence`, crossfading over 300ms. The launch line is 17px Inter 500
    Bone with a 24px Good-tinted circle holding a 15px Lucide `Check`, centred.
- **CountCell** (`CountCell.tsx`) — fixed-width column (`68px` on phones, `78px` from 640px up)
  with the 40px tabular digits, 10px gap and 11px uppercase label.
- **EmailCapture** (`EmailCapture.tsx`) — reads `{ saved }` from the waitlist store and calls
  `waitlistActions.save(email)`.
  - Invalid: submitting a value that does not match `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/` keeps
    focus on the input, sets `aria-invalid="true"` and `aria-describedby`, and renders a 12.5px
    Mist line, `That email looks unfinished`, under the field (left-aligned, `role="alert"`, no
    red). Typing again clears the error.
  - Saved: the form and the Good line crossfade over 260ms inside a single-column CSS grid
    (`grid-cols-1`), overlapping in one cell. The saved line is left-aligned: a 16px Lucide
    `Check` followed by 13.5px Good text with the `capture.saved(emailDomain)` sentence,
    `text-balance`, minimum height 52px. The lock-icon small print stays underneath.
  - Storage blocked: if `localStorage.setItem` throws, the store returns false, the form stays in
    place and the page shows the toast with `capture.storageBlocked`.
- **Waitlist store** (`store/waitlist.ts`) — module-level state `{ email, saved }`, listeners set,
  `useSyncExternalStore`. On load it reads `ferrywheel:waitlist` via `safeGet`; a stored object is
  restored only when `saved === true` and `email` is a non-empty string. `save(email)` writes
  `{ email, saved: true }` via `safeSet`, updates state and notifies only when the write succeeds.
- **FeatureRow / FeatureChip** (`FeatureRow.tsx`, `FeatureChip.tsx`) — `section` with an
  accessible label and a `ul`; layout and pill styling as described under layout.
- **MicroFooter / SocialChip** (`MicroFooter.tsx`, `SocialChip.tsx`) — described under layout.
- **Toast** (`Toast.tsx`) — fixed, horizontally centred, 96px above the bottom edge, z-50, inside
  a `role="status" aria-live="polite"` wrapper. Panel fill, 1px Line border, 10px radius, 13px
  Bone text, 16px/10px padding and a deep soft shadow. Enters with opacity + 8px rise over 240ms;
  exits over 200ms; auto-dismisses after 4.2s via a timer reset only when the message changes.
- **Soon** (`pages/Soon.tsx`) — computes `timeLeft(launchAt, now)` from the clock hook, renders
  Aurora, the 720px column (header mark, main, then FeatureRow and MicroFooter as full-width
  siblings so the pills can exceed the shell width on desktop), and Toast; owns the toast message
  state with a stable dismiss callback and orchestrates the entrance variants.

## Visual language

| Token | Value | Use |
| --- | --- | --- |
| `night` | `#0B1023` | Page ground, input rest fill, aurora base |
| `panel` | `#131A36` | Input focus fill, chip/pill fills, toast |
| `line` | `#28305A` | All 1px borders, separators, hairlines, underline decoration |
| `bone` | `#EFF1F6` | Headline, digits, wordmark, feature titles, primary small text, launch-note lead |
| `mist` | `#98A0BC` | Promise, labels, notes, validation line, footer, social chips, pill icons and promises |
| `apricot` | `#E8A26B` | Primary button, focus rings, brand cab, aurora warm layer, hover accents |
| `apricot-deep` | `#C9844F` | Button hover and pressed |
| `apricot-mist` | `#3A2E33` | Warm end of the aurora warm layer |
| `slateink` | `#1A1006` | Text on Apricot fills |
| `good` | `#69C08C` | Saved line, done check, done check tint |

Aurora CSS in `src/index.css`:

- Base `.aurora`: Night `#0B1023` with a soft centre lift,
  `radial-gradient(ellipse 56% 56% at 54% 58%, #0f152c 0%, #0c1127 55%, #0b1023 100%)`.
- Each layer is `inset: 0` (gradient coordinates map 1:1 to the viewport), stacked in the same
  element with two or three radial gradients whose alpha is baked into the stops:
  - **Warm** — core `ellipse 29% 32% at 43% 14.5%` (Apricot `rgb(232 162 107 / 0.5)` → warm
    tans → `rgb(58 46 51)` → transparent), a lower tail `ellipse 32% 34% at 43% 32%`
    (`rgb(120 88 74 / 0.34)` → transparent) so the glow reaches down behind the countdown, and
    a broad halo `ellipse 58% 54% at 44% 25%` (`rgb(58 46 51 / 0.3)` → transparent). Runs
    `aurora-warm 34s ease-in-out -9s infinite alternate` from translate -4%/-3% scale 1 to
    4%/3% scale 1.06. Its `::after` carries the live overlay `ellipse 30% 36% at 41.5% 14%`
    (Apricot 0.42 → 0.2 at 36% → 0), opacity 0 → 1 over 600ms when `.aurora--live` is set.
  - **Blue** — core `ellipse 38% 44% at 75% 78%` (`rgb(62 94 168 / 0.44)` → `rgb(48 76 140)` →
    `rgb(34 56 110)` → `rgb(27 37 71 / 0.1)` → transparent) plus a wide wash
    `ellipse 72% 80% at 75% 64%` (`rgb(27 37 71 / 0.5)` → 0.27 at 48% → 0). Runs
    `aurora-blue 27s ease-in-out -15s infinite alternate` from translate 4%/2% scale 1.06 to
    -4%/-3% scale 1.
  - **Violet** — core `ellipse 36% 44% at 27% 96%` (`rgb(80 66 140 / 0.34)` →
    `rgb(62 52 118)` → `rgb(48 40 92)` → `rgb(42 35 80 / 0.08)` → transparent) plus a broad
    wash `ellipse 72% 62% at 38% 78%` (`rgb(42 35 80 / 0.46)` → 0.26 at 50% → 0). Runs
    `aurora-violet 39s ease-in-out -4s infinite alternate` from translate -3%/4% scale 1 to
    3%/-4% scale 1.06.
- Grain layer: static full-size overlay at 7% opacity with an inline data-URI SVG using
  `feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"`,
  desaturated by `feColorMatrix`, tiled at 180px.

Radii: 10px on input, buttons and toast (`rounded` uses the 10px `--radius` token); 999px on
feature and social chips. Buttons and input are 52px tall. Global `:focus-visible` is a 2px
Apricot outline with 3px offset; the input replaces it with its own border-and-ring treatment.

## Motion

- Shared easing `[0.22, 0.61, 0.36, 1]` (`EASE` in `src/lib/motion.ts`, `--ease-out` in CSS).
  Apart from the mark fade and hover/focus colour transitions, nothing is shorter than 500ms.
- Entrance sequence (opacity + optional rise, using Motion):
  1. mark fades in over 400ms after 50ms;
  2. `h1` and promise rise 10px over 600ms after 100ms;
  3. countdown group (row and launch note) fades over 600ms after 150ms;
  4. email capture block fades over 600ms after 250ms;
  5. feature pills rise 8px over 550ms each, starting at 380ms with an 80ms stagger;
  6. footer fades over 550ms after 620ms, last.
- Countdown digits swap instantly; the seconds label pulse is a 900ms CSS animation to 96%
  opacity restarted by a React key when the minute changes.
- Done state: 300ms row crossfade to the launch line plus the 600ms `.aurora--live` warm-layer
  brighten.
- Email capture: 260ms form/saved crossfade; input and button colour transitions 160ms.
- Toast: 240ms fade-and-rise.
- `prefers-reduced-motion: reduce`:
  - CSS pauses the aurora keyframes with `animation-play-state: paused` (gradients still render,
    static), removes the label pulse animation and the warm-layer transition.
  - Motion's `useReducedMotion` makes every entrance render at rest (`initial={false}`) and every
    crossfade/toast transition use duration 0.
  - The clock hook keeps ticking and the capture stays fully usable; colour hovers remain.

## Accessibility

- Semantic landmarks (`header`, `main`, `section`, `footer`), a single `h1`, `html lang="en"`,
  descriptive `title` and meta description.
- Every interactive element is reachable and operable by keyboard in a sensible order: email
  input → `Notify me` → three social chips → credit link. Focus rings are visible on all of
  them; the input shows an Apricot border plus ring.
- Invalid email state uses `aria-invalid`, `aria-describedby` and `role="alert"` on the inline
  hint; focus stays in the input.
- The countdown exposes `role="timer"` with an accessible label and does not announce each tick;
  the done message is announced once through a `role="status"` line.
- Decorative SVG, separators, dots, the lock icon and the aurora are `aria-hidden`.
- Text contrast: Bone and Mist on Night/Panel, Slate Ink on Apricot, Good on Night all meet or
  exceed 4.5:1 for body text.
- Reduced-motion behaviour as described above.

## Acceptance checks

- `npm run validate`, `npm run build` and
  `npm run screenshot -- --slug aurora-coming-soon --check` pass at the repository root.
- The built demo works from `/aurora-coming-soon/` with every asset path relative; `dist/`
  contains `index.html`, hashed JS/CSS, the woff2 font files and `favicon.svg`, totals under
  2 MB, and has no source maps or copied `src/`.
- 1440×900, 768×900 and 390×844 render with no horizontal overflow, no console errors and no
  failed requests, and each resting layout is one viewport tall.
- 1440×900 and 1920×863 visually match the reference composition: warm aurora glow upper
  centre-left, blue lower right, violet lower left, 28px mark with the Apricot cab at ten
  o'clock, two-line promise, 390px countdown with 56px separators, semibold `Launching soon`,
  left-aligned lock small print, three horizontal 280px feature pills (936px row), and a
  single-row footer with `Contact` / `Website` / `Email`, `© Ferrywheel` and a muted
  `Template by VibeFather`.
- The countdown shows days, hours, minutes and seconds for `January 14, 2027`, ticks once per
  second, never prints the date or a year, and pulses the seconds label when a minute rolls over.
- With the clock at or past the launch time, the row crossfades to
  `We're live — check your inbox first.` with a Good check and the warm aurora layer brightens.
- Submitting an empty or malformed email shows `That email looks unfinished` in Mist and focuses
  the input; a valid email crossfades to the left-aligned Good saved line, writes
  `{"email":"…","saved":true}` to `localStorage["ferrywheel:waitlist"]`, and survives a reload.
- When `localStorage.setItem` throws, the form remains and the toast explains that nothing was
  saved.
- Clicking any social chip leaves the URL unchanged; its `title` is `Demo link (sample)`.
- With `prefers-reduced-motion: reduce`, the aurora layers report `animation-play-state: paused`,
  entrance content is at rest immediately, the seconds pulse is absent, and the countdown still
  ticks.
- `preview.webp` is a 1440×900 screenshot of this build, under 1 MB.
