# Trending Topics Microblog — Local-First Sample Community

A complete microblog workspace for a fictional community — **Proofpost**, a corner of the web
for home bakers, sourdough keepers, and fermentation tinkerers. The first screen is a full app:
sticky navigation, a short-post composer with a local image, a media-rich timeline with working
reactions and replies, and a ranked trend panel. A full trend board ranks six fictional topics
while a deterministic heat simulation reorders it live, and a focused topic page collects one
conversation. Everything runs in the browser: likes, reposts, bookmarks, follows, comments, new
posts, and uploaded images persist in `localStorage` under a brand-derived namespace, and the
heat scores are labeled as a local simulation, not real network data.

## What it is for

- Product designers and community builders who need a convincing social-community prototype
  that works entirely offline in the browser.
- A reference for hash routing without a router, FLIP row reordering, localStorage state, and
  honest "sample data" labeling.
- A starting point that can be re-skinned for another subject: every label, account, post,
  topic, and count lives in `src/content.ts`.

## Page structure

| Page | Contents | Interactions |
| --- | --- | --- |
| Shared shell | Sticky header (wordmark, centered search with `/` shortcut, dark Write-a-post pill), left rail (Home / Trends / Saved pills, sage community card, fiction note), right rail, fixed bottom navigation on mobile | Search filters posts, authors and topics live with a clear button and result counts; Saved opens the bookmarks drawer (bottom sheet on mobile, right drawer on desktop, Escape/backdrop close); Write focuses the composer; the header border strengthens after 8px of scroll |
| Home timeline | Intro heading, composer, Latest / Most discussed tabs, six seeded posts (four illustrated, two text-only, one repost), Rising now panel, Community pulse card | Composer publishes to the top of the feed with an optional local image (PNG/JPEG/WebP ≤ 1 MB via FileReader, alt text, preview, remove); Like/Repost/Bookmark toggle and persist; Comment expands seeded replies plus a working reply field; Share copies a deep link and toasts; hashtags link to topic pages |
| `#/trends` | Column labels, All / Hot / New filters, ranked table of six topics with live heat values, "Heat by topic" panel with summary chips | A deterministic eight-step simulation adjusts heat every 8s and reorders rows with FLIP transitions; switching filters reruns the same FLIP pass; Refresh activity replays it (and replaces the timer under reduced motion); rows and the panel link to topics; Follow toggles persist |
| `#/topic` | Masthead with contour artwork, stats and related chips; prefilled composer; filtered feed; About-this-trend side panel | The bare route resolves to the featured topic; unknown slugs fall back to it; related chips swap the masthead and filter the feed; publishing from the topic composer joins that topic immediately |

## Stack

- React 19 + TypeScript 7 (strict), Vite 8, `base: './'` for sub-path hosting; `npm run build`
  runs `tsc --noEmit && vite build`.
- Tailwind CSS 4 (CSS-first): palette and font families are `@theme` tokens in `src/index.css`;
  shared control styles are small `@layer components` classes.
- `lucide-react` 1.x for interface icons at 14–20px in `currentColor`.
- Fonts self-hosted through Fontsource, Latin subsets in the weights the design uses:
  Bricolage Grotesque Variable (display), Inter Variable (interface), IBM Plex Mono 500/600
  (scores, counts, timestamps, ranks).
- No router, animation, state, or charting library: hash routes, the FLIP list, toasts, the
  character ring, and the sparkline are implemented in-repo (see `src/lib`, `src/hooks`).
- All sample data — accounts, posts, comments, topics, activity steps, pulse series — sits in
  `src/content.ts`; the visitor slice persists via `src/lib/storage.ts` under `proofpost:v1:visitor`.

## Run it

Requires Node.js 20.19+ (Vite 8 needs `^20.19.0 || >=22.12.0`) and npm.

```bash
npm install
npm run dev       # local dev server
npm run build     # type-checks, then builds static dist/
npm run preview   # serve the production build
```

The build works from any nested path (all asset references are relative).

## Build history

The first draft of this template was generated with a coding agent from a prompt copied from a
commercial template gallery (VibeFather, "trending topics microblog"). The prompt is not in this
repository: its license does not allow redistribution, and the repo's licensing policy forbids
committing it. The implementation here is original — different brand, sample world, copy,
artwork and code — and `prompt.md` was written from the final implementation, not from that
prompt. The gallery page is credited with a footer link only.

## Known limits

- Client-rendered: content needs JavaScript; there is no SSR or static fallback.
- The simulation is a fixed eight-step sequence by design; it stops at a stable board and waits
  for Refresh rather than running forever.
- Composer images are stored as data URLs in `localStorage`, so very large libraries of saved
  images can hit the ~5 MB storage quota; the app keeps working in memory if a write fails.
- Comment threads show two seeded replies per post; the displayed count includes off-thread
  replies, matching how the counts are labeled as fictional sample data.
