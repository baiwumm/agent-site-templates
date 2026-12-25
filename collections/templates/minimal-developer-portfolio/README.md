# Minimal Developer Portfolio

A one-page portfolio for a developer who wants to be judged on substance: an intro, four selected projects, one wide visual breath, three writing entries, three open-source repo cards, a now line, and a light/dark toggle that respects the system preference on first visit. Everything else is deliberately absent — no nav, no cards around projects, no dates.

The demo is filled with a fictional developer identity (`rowanmercer`) and placeholder links to IANA-reserved `example.com` / `example.org` / `example.net` roots, so previews never point at anyone's real accounts. Swap `src/content.ts` to make it yours.

## What it is for

- A personal index page for engineers and hiring managers who arrive from a link and decide in ninety seconds.
- Anyone who wants a portfolio that reads like documentation: narrow column, mono labels, hairlines instead of decoration.

It is not a blog (the writing entries are teasers, not articles), not a résumé, and not a multi-route site — there is no router and no backend.

## Page structure

| Section | Contents | Interactions |
| --- | --- | --- |
| Header | Wordmark (`rowanmercer.dev`), theme toggle | Sticky; transparent until scrolled 24px, then 80% background + blur + 1px rule. No nav — section labels carry ids for deep links |
| Intro | 88px circular avatar (an original SVG monogram placeholder; users swap it), mono name, role line with blinking caret, two-sentence bio, availability line | The name rises 12px once; the caret blinks on a 1.2s loop |
| Selected work | Four hairline-separated project rows with stack tags | Hover indents the title 4px, nudges the arrow 2px, brightens the tag dots |
| Night desk | A 16:9 illustrated developer desk drawn entirely in code (two monitors in terminal green, keyboard, headphones, desk lamp) with a mono caption | Dims to 85% brightness in dark mode automatically |
| Writing | Three post rows, no dates: title, one-liner, read time | Titles grow a 1px accent underline on hover/focus |
| Open source | Three repo cards on faint surfaces with language dots and star counts | Hover lifts 2px, the star count ticks to accent, the language dot pulses once |
| Now + contact | The now-line, three mono contact rows (mail, handle, feed), closing line | Links grow accent underlines; rows are 32px lines with 20px icon-text gaps |
| Footer | © line, location, inspiration credit | Static |

## Stack

- React 19 + TypeScript, Vite, `base: './'` for sub-path hosting.
- Tailwind CSS 4 (CSS-first config): the two-value palette (paper/ink/rule/faint) lives in custom properties that flip under `.dark`, so the theme swap is a 220ms color transition with no layout animation.
- Motion for the scroll reveals (400ms, 40ms stagger, once) and the intro name rise; `useReducedMotion` renders everything at rest.
- `lucide-react` for the seven interface icons (Sun, Moon, ArrowUpRight, Mail, AtSign, Rss, Star), stroke width 1.75. Stars, language dots and the night desk are drawn in code.
- Fonts self-hosted through Fontsource: IBM Plex Mono 400/600, Schibsted Grotesk 400/500.

## Run it

Requires Node.js 20.19+ (Vite 8 needs `^20.19.0 || >=22.12.0`) and npm.

```bash
cd templates/minimal-developer-portfolio
npm install
npm run dev      # local preview
npm run build    # typecheck + production build to dist/
```

From the repository root:

```bash
npm run validate  # schema + structural checks
npm run build     # gallery + every template
npm run preview   # serve _site/
```

## Content and placeholders

- Every string, tag, star count and link lives in `src/content.ts`, keyed by section. Nothing in the components holds copy.
- The demo identity (`rowanmercer`, `rowan@example.com`, `@rowanmercer`) is fictional, and external links point to IANA-reserved `https://example.com`, `https://example.org` and `https://example.net` root URLs. Star counts are sample placeholder numbers, not live data.
- Post read times are estimates, and the three writing links are `#` placeholders.
- The intro avatar is an original SVG monogram drawn for this template (`public/images/avatar.svg`) — swap it for your own 88px+ square image via `intro.portrait` in `src/content.ts`.
- The theme toggle persists to `localStorage` key `theme` and follows `prefers-color-scheme` on first visit; an inline pre-paint script in `index.html` prevents a theme flash.

## Build history

The first draft of this template was generated with a coding agent from a prompt copied from a
commercial template gallery (VibeFather). That prompt is not in this repository: its licence does
not allow redistribution, and the repository's [licensing policy](../../../docs/licensing.md) forbids
committing it. The implementation under `src/` was written for this template, and no source, copy,
screenshot or artwork from the gallery is bundled; the night-desk photograph the brief called for
was replaced with original SVG artwork drawn for this template; the initial build used the author's
own avatar as a placeholder, since replaced by an original SVG monogram (see `ASSETS.md`). `prompt.md` was
written afterwards from the finished implementation so the template can be reproduced without the
third-party prompt. For these reasons `meta.json` declares the template as `inspired-by` the
gallery page rather than `original`.

## Assets and credit

- Fonts: IBM Plex Mono and Schibsted Grotesk via Fontsource (SIL Open Font License 1.1).
- Icons: Lucide (`lucide-react`, ISC).
- Portrait monogram (`public/images/avatar.svg`) and night-desk illustration (`src/components/NightArt.tsx`): original SVG drawn for this template (MIT, this repository). See `ASSETS.md`.
- Inspiration credit: the [VibeFather template page](https://vibefather.ai/t/minimal-developer-portfolio) is linked in the footer; nothing from it is bundled.
- `preview.webp` is a 1440×900 screenshot of the built page.

## Known limits

- Single page, no router; the writing links are placeholders, so they go nowhere.
- Repo star counts and read times are static; there is no API call and no date is shown anywhere.
- The night desk is an illustration, not a photo — by design (licensing-safe, and it keeps the template self-contained).
- Below 768px the repo cards stack; between 640px and 768px the row padding is tighter but nothing reflows dramatically.
