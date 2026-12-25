# Aurora Coming Soon — Ferrywheel Launch Page

A single-screen coming-soon page for a fictional product called **Ferrywheel**: a deep-indigo night ground lit by three drifting CSS aurora glows, a live countdown, a local-only email capture, three compact feature pills and a hairline micro-footer. One page, no backend, no images.

The demo runs with the default content — brand `Ferrywheel`, promise `handoff notes that write themselves while you ship`, and a countdown that runs to January 14, 2027. The date is never printed; every visible string lives in `src/content.ts`.

## What it is for

- A pre-launch holding page for a small product that wants one promise, one countdown and one email field instead of a full marketing site.
- A reference for an ambient background built from CSS alone: a warm apricot glow, a deep blue glow and a violet glow drifting on independent loops over a lifted night base, finished with a static `feTurbulence` grain — no image files at all.
- A starting point to re-skin: change the brand, promise, date, feature list and footer in `src/content.ts`; the slug, sample email domain, `localStorage` key and document title follow from it.

It is not a signup service. There is no backend, no form submission, no analytics and no cookies: the email stays in this browser's `localStorage` and the page says so.

## Page structure

| Section | Contents | Interactions |
| --- | --- | --- |
| Aurora backdrop | Fixed Night ground with three radial-gradient layers — warm Apricot glow upper centre-left, deep blue glow lower right, violet glow lower left — plus a static SVG-noise grain at 7% | Layers drift ±4% and scale 1 → 1.06 on 34s / 27s / 39s alternate loops, staggered with negative delays; paused under reduced motion; the warm layer brightens one step over 600ms when the countdown ends |
| Mark | Drawn 28px ferris-wheel glyph (ring, six dots, Apricot cab at ten o'clock with a soft glow) beside the `Ferrywheel` wordmark in Sora 700 20px | Fades in over 400ms |
| Headline | `Almost there.` in Sora 700 `clamp(34px, 5vw, 56px)`, with the promise as a two-line second paragraph in Inter 400 17px Mist at 92% | Rises 10px over 600ms |
| Countdown | Four compact cells — Days, Hours, Minutes, Seconds — with 40px tabular Sora 700 digits, 11px uppercase labels and 2px × 56px Line separators (338px on phones, 390px from 640px up) | Ticks every second on the wall clock; digits swap without animation; the seconds label pulses to 96% opacity once a minute; at zero the row crossfades in 300ms to the launch line with a Good check |
| Launch note + capture | `Launching soon` in semibold Bone followed by the Mist note; a 420px row with a 52px input and Apricot `Notify me` button; a left-aligned sample-form note with a small lock icon | Inline Mist validation, Night-to-Panel input fill with an Apricot focus ring, 260ms crossfade to the Good saved line, saved state restored from `localStorage` on reload |
| Features | Three horizontal pills — Night icon well with a Mist Lucide icon, Inter 600 title and 12.5px Mist promise — in a 280px-column row from 960px up, stacked as centred pills below | Hover warms the border to Apricot at 35%; 80ms entrance stagger |
| Micro-footer | Hairline top border, three inert sample social chips (AtSign `Contact`, Globe `Website`, Mail `Email`), `© Ferrywheel` and a muted `Template by VibeFather` credit link | Chips are `href="#"` anchors titled `Demo link (sample)` that never navigate; the credit link opens in a new tab; the footer is pinned to the bottom with `mt-auto` |
| Toast | Panel-coloured notice centred 96px above the bottom edge | Appears when `localStorage` refuses the save; dismisses after 4.2 seconds |

## Stack

- React 19 + TypeScript 7, built with Vite 8 (`base: './'` so the demo runs from `/aurora-coming-soon/`).
- Tailwind CSS 4 through `@tailwindcss/vite`; colours, fonts, the 10px default radius, the 720px shell width and the shared `--ease-out` curve live in one `@theme` block in `src/index.css`. No `tailwind.config.*` or PostCSS file.
- Motion 15 (`motion/react`) for the entrance choreography, the countdown and capture crossfades and the toast; `useReducedMotion` drops every non-essential animation.
- `lucide-react` 1.x for the interface icons (stroke width 1.75).
- Fonts self-hosted with Fontsource variable packages: Sora for display, Inter for text and UI.
- No backend, no router, no external requests, no API keys and no source maps. `dist/` is about 0.7 MB.

## Run it

Requires Node.js 20.19+ (Vite 8 needs `^20.19.0 || >=22.12.0`) and npm.

```bash
cd templates/aurora-coming-soon
npm install
npm run dev      # local preview
npm run build    # typecheck + production build to dist/
```

From the repository root:

```bash
npm run validate
npm run build                                  # gallery + every template
npm run screenshot -- --slug aurora-coming-soon
npm run preview
```

## Content and data

`src/content.ts` is the single typed source for everything the visitor reads: document metadata, brand name, headline, promise, launch date, countdown labels and done line, launch-note lead and rest, capture copy, the three features and the footer. `vite.config.ts` injects the title and meta description from the same file.

- `src/lib/brand.ts` derives `brandSlug` (`ferrywheel`) and `emailDomain` (`ferrywheel.com`).
- `src/lib/storage.ts` wraps `localStorage` reads and writes in `try/catch` and owns the key `ferrywheel:waitlist`.
- `src/lib/countdown.ts` parses the launch date with `new Date` and returns `{ days, hours, minutes, seconds, done }`.
- `src/store/waitlist.ts` is a small `useSyncExternalStore` store holding `{ email, saved }`, validated on load and persisted on save.
- `src/hooks/useClock.ts` ticks once per second, aligned to the second boundary; it keeps running under reduced motion because the countdown is information.

The email is stored as `{"email":"…","saved":true}` in `localStorage` and never leaves the browser. If storage is blocked, the form stays in place and a toast explains that nothing was saved. A corrupted or partial stored value is ignored.

## Layout notes

- The shell is a 720px column with 24px side padding. The mark sits at `12vh`; below it the headline, countdown, note and capture flow with fixed desktop gaps (64 / 36 / 32 / 28 / 30 / 42px), and the footer is pushed to the bottom with `mt-auto`, so the space between the feature pills and the footer is the flexible one.
- The feature row is allowed to grow to 936px (888px of content) from 960px up because Ferrywheel's promises are longer than a typical one-line label: at 280px per pill every title and promise stays on one line, matching the compact 60px pill shape of the reference design. Below 960px the pills stack in a centred 420px column.
- At 1440×900, 768×900 and 390×844 the resting page is exactly one viewport tall. On phones the countdown stays on one row (338px), the capture row keeps the input and button side by side, and the footer stacks into two rows.

## Motion

- Easing everywhere is `cubic-bezier(0.22, 0.61, 0.36, 1)`; only hover and focus colours are shorter than 500ms, apart from the 400ms mark fade and the specified 160–300ms state transitions.
- Entrance order: mark fade 400ms, headline and promise 10px rise over 600ms, countdown group fade over 600ms delayed 150ms, capture fade over 600ms delayed 250ms, feature pills 550ms with an 80ms stagger from 380ms, footer fade 550ms last at 620ms.
- Countdown digits never animate; the seconds label pulses to 96% opacity for 900ms when the minute rolls over. At zero the row crossfades (300ms) to the launch line and `.aurora--live` brightens the warm layer's overlay (600ms).
- The email form and saved line crossfade over 260ms; the toast fades and rises 8px over 240ms.
- `prefers-reduced-motion: reduce`: the aurora layers keep rendering but their keyframes are paused (`animation-play-state: paused`), the label pulse is removed, every Motion entrance and crossfade uses duration 0, and the countdown keeps ticking.

## Accessibility

- Landmarks: `header`, `main`, `section` (features) and `footer`; one `h1` holding the headline and promise; `html lang="en"`.
- The email field has a visually hidden label, `aria-invalid` and `aria-describedby` when invalid, and the validation line uses `role="alert"`. The error is a calm Mist line, not a red alert.
- The countdown is a `role="timer"` group with an accessible label; a separate `role="status"` line announces the launch message once when the countdown finishes.
- Focus is always visible: 2px Apricot outline with 3px offset on buttons, chips and links; the input uses an Apricot border with a 2px-offset ring and a Night → Panel fill transition.
- The three social chips are real keyboard-focusable anchors with `title="Demo link (sample)"`; activating them does nothing.
- The toast is a polite live region and does not steal focus.

## Build history

This template was built for this repository from the VibeFather "Coming Soon Page" prompt (`https://vibefather.ai/t/coming-soon-page`). The VibeFather prompt, `DESIGN.md` and any downloaded template files are not committed here — the repository's [licensing policy](../../../docs/licensing.md) forbids redistributing third-party prompts, and `source.type` in `meta.json` is therefore `inspired-by` the gallery page rather than `original`. The implementation under `src/` was written for this template on the repository's current stack: Vite 8, React 19, TypeScript 7, Tailwind CSS 4 with CSS-first `@theme` (no `tailwind.config.ts` or PostCSS file), Motion 15, `lucide-react` 1.x and Fontsource variable fonts.

After the first visual pass the layout and styling were tuned against the public VibeFather demo screenshot: the aurora was re-centred and brightened (warm glow upper centre-left, blue lower right, violet lower left, grain raised to 7%); the mark became a 28px glyph with the Apricot cab at ten o'clock and a soft glow; the promise wraps as two lines (224px measure); the countdown was tightened to 390px with 56px separators; `Launching soon` is a semibold Bone lead-in; the small print is left-aligned with a lock icon 30px under the capture row; the feature chips became compact horizontal pills; and the footer became a single row (`Contact` / `Website` / `Email`, `© Ferrywheel`, muted `Template by VibeFather`) with the separate contact line and "Built with a VibeFather template" link removed to match the demo. `prompt.md` and `preview.webp` describe this final state.

The footer keeps the `Template by VibeFather` credit link as an inspiration credit because the brief asked for it; it is not a licence requirement.

## Assets and credit

See [`ASSETS.md`](./ASSETS.md) for the full list. In short:

- Fonts: Sora and Inter via Fontsource variable packages (SIL Open Font License 1.1).
- Icons: Lucide (`lucide-react`, ISC) — `AtSign`, `BookOpen`, `Check`, `Globe`, `Lock`, `Mail`, `PenLine`, `Sparkles`, all drawn generic; no platform logos.
- Aurora layers, grain, brand glyph and favicon are drawn in code for this template; no image files are bundled.
- Ferrywheel, its promise, features, sample social labels and `hello@ferrywheel.com` are fictional. The launch date is an invented future default.
- Inspiration credit: [VibeFather — Coming Soon Page](https://vibefather.ai/t/coming-soon-page).
- `preview.webp` is a 1440×900 screenshot of the built page, generated with `npm run screenshot -- --slug aurora-coming-soon`.

## Known limits

- The saved email lives in this browser only; clearing site data, using another browser or serving from another origin starts from the empty form.
- The countdown reads the visitor's local clock, and `new Date("January 14, 2027")` resolves to local midnight on that date in the visitor's timezone.
- Social chips are inert sample placeholders and there are no real social profiles behind them; the only live external link is the `Template by VibeFather` credit.
- The launch line and aurora brightening only appear once the countdown reaches zero; they are not triggered by the email form.
- At 390×844 the resting layout fits the viewport; showing the validation line adds about 2px of vertical scroll.
