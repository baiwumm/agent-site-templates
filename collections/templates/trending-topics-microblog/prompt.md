# Proofpost — a trending-topics microblog you can rebuild from this brief

Build an original static microblog called **Proofpost** for a sample community of home bakers,
sourdough keepers, and fermentation tinkerers. The first screen must be a complete, polished app
workspace: navigation, a short-post composer, a media-rich timeline, and a ranked trend panel.
Add a full trending board and a focused topic page. Every account, conversation, count, and heat
score is fictional sample data, and the changing heat scores are clearly labeled as a local
simulation that runs in the browser. No backend, no accounts, no remote APIs; visitor
interactions persist in `localStorage`.

## Stack

- Vite 8 + React 19 + TypeScript (strict), Tailwind CSS 4 via `@tailwindcss/vite`.
- `vite.config.ts`: `base: './'`, `build.sourcemap: false`, and a tiny `transformIndexHtml`
  plugin that injects the page title and description from the content module.
- `npm run build` runs `tsc --noEmit && vite build` and produces a static `dist/`.
- Icons from `lucide-react` (currentColor, 14–20px, `aria-hidden` on decorative uses).
- Fonts self-hosted through Fontsource: Bricolage Grotesque Variable (display, 600–800),
  Inter Variable (interface, 400–700), IBM Plex Mono 500/600 (scores, counts, timestamps,
  rank numbers).
- No router, animation, state, or charting library. Hash routing, FLIP transitions, toasts,
  and the sparkline are implemented in-repo. React state lives in one context store
  (`src/store.tsx`) with a `localStorage` namespace derived from the brand slug
  (`proofpost:v1:visitor`).
- Keep every brand value, label, account, post, comment, topic, count, and artwork choice in
  `src/content.ts` so the sample world can be swapped without touching components.

## Pages

The app has three hash routes, all resolvable from any nested demo path:

- `./index.html` — home timeline.
- `./index.html#/trends` — the full trend board.
- `./index.html#/topic` — the featured topic, `#/topic/<slug>` — any other topic. An unknown
  slug falls back to the featured topic; the bare route never shows a not-found state.

### Shared shell

Sticky header (68px, 60px under 720px) with the Proofpost wordmark (a speech bubble with three
culture bubbles rising inside — also the favicon), a centered search field with a `/` shortcut
hint, and a dark pill "Write a post" button that focuses the composer. The header's bottom
border strengthens after 8px of scroll. Left rail: Home / Trends / Saved navigation as pills
(the active route fills dark), a sage community card for the community topic and audience, and
the note "Fictional people, posts, and counts · Local demo". Right rail on home: "Rising now"
(the top five topics: rank, hashtag, post volume, delta, heat bar, under a flame badge and a
"Local live simulation" label) and "Community pulse" (a sage card with an SVG sparkline plotted
from the fixed activity series). Below 1024px the left rail disappears and the rails stack under
the feed; below 720px the search collapses behind an icon toggle that expands downward, and a
fixed bottom navigation offers Home, Trends, Saved, and Write.

Search filters post text, author names, handles, and topic titles while typing, shows a clear
button, a result count, matching topics as chips, and an empty state. Saved opens a working
bookmarks drawer: it rises from the bottom on mobile, slides from the right on desktop, closes
via button/backdrop/Escape, and every saved post can be reopened (deep link) or unsaved.

### Home timeline

Open-canvas introduction (mono eyebrow, display H1, one support line naming the audience), then
the composer as a surface card: seeded geometric avatar, 76px-min borderless textarea with the
prompt "What's rising in your kitchen today?", a local-image region, and an action row with
Image, an "Add #SourdoughStarters" shortcut that inserts the featured hashtag at the cursor, a
character ring, and a Post button that is disabled while empty or over the limit. The 280-char
ring turns coral at 260 and dark red past 280. Image picking uses `FileReader` only: PNG/JPEG/
WebP up to 1 MB, with a 160×110 preview, a labeled remove button, an alt-text input, inline
validation errors, and local persistence; nothing uploads.

The feed offers "Latest" and "Most discussed" tabs (underline style). Six seeded posts mix four
code-drawn illustrations with two text-only posts; one arrives through a compact "Reposted by"
label. Every card shows Like / Repost / Comment / Bookmark / Share with live counts. Reactions
toggle once per visitor and persist. Comment expands a left-ruled thread with two seeded replies
and a working reply field; visitor replies animate in and persist. Share copies a local URL that
contains the post id (`index.html#/?post=<id>`) and toasts; the home feed highlights and scrolls
to that post. Hashtags inside bodies link to their topic pages.

### Trend board

Three-column shell (left navigation, board, right rail with the Community pulse card). The page
opens with the heading block and a titled heat legend ("How heat works…") in a 220px side note,
then All / Hot / New filter chips and a Refresh activity button. A mono column-label row
(Rank / Topic / Posts / Heat / Change) heads the board, which lists all six topics —
#SourdoughStarters (92 · 15.2K · HOT), #WildYeasts (85 · 11.6K), #NoKneadNotes (78 · 9.1K · NEW),
#OvenDiaries (71 · 7.4K), #FermentationLab (64 · 6.2K), #CrumbStructure (57 · 4.8K · NEW) — as
88px rows on desktop (rank, topic + description, post count, heat track with the live value
above it, delta, follow) that collapse to two lines on mobile. The top three ranks use larger
mono numerals. A deterministic eight-step activity sequence nudges one to three topics by one
to three points every eight seconds, reorders rows with a 260ms FLIP transition, animates
heat-bar widths over 500ms with cubic-bezier(0.22,1,0.36,1), tints changed deltas for 600ms,
announces updates through a polite live region, then stops at a stable ranking. Switching
All / Hot / New reruns the same FLIP pass, so remaining rows glide to their new slots. Refresh
restarts the sequence manually — it stays available under reduced motion, where automatic ticks
never run and the tab being hidden always pauses the timer. Every row links to its topic page;
Follow toggles independently and persists. A "Heat by topic" panel follows the board: all six
topics with full-width tracks and live values, plus "Biggest mover" and "Newest" summary chips
recomputed from the sequence so every refresh shows a change, and a closing row with "Activity
stays in this browser" and a link to the leading conversation.

### Topic conversation

Masthead card for the featured topic: back link, mono eyebrow, H1 hashtag, description, a
three-column stat row (heat, sample posts, fictional followers) with a live heat value, a Follow
button that flips between an outlined-plus and a sage-check state, and three related-topic
chips. An abstract coral-to-sun contour drawing with a wheat spike fills the right third on
desktop and hides on mobile. Below it the full composer appears with the featured hashtag
prefilled and the placeholder "Add to this conversation…", followed by a result count and only
the posts belonging to the selected topic (three seeded entries for the featured one, including
two detail crops of the shelf illustration). Related chips swap the masthead and filter the feed;
newly published posts join the current topic feed immediately and survive a reload. The right
rail shows an "About this trend" panel with stats and related links instead of the full ranking.

## Design

- Canvas `#F3F0E8` with a 3%-opacity dot texture; surfaces `#FFFCF6`; ink `#20231F`;
  muted `#6F7269`; line `#D9D6CC`; coral `#E86A4A`; coral-dark `#A63F2A`; sage `#DCE8D8`;
  forest `#285846`; sun `#F1C75B` (badges and artwork fields only, never body text).
- 4px spacing system; shell max-width 1360px with 216px / 660px / 312px columns and 24px
  gutters; 18px card radius, 14px artwork radius, 12px inputs and buttons, 999px pills.
- Borders carry the layout; the only shadow is a soft `0 10px 30px rgba(32,35,31,0.05)` on the
  drawer and the focused composer (2px coral-dark ring with a 3px offset).
- First load staggers shell, composer, first post, and trend panel by 40ms with a 240ms
  opacity/12px reveal. New posts drop in from -12px over 280ms; toasts fade up for 180ms and
  live 2.5s without covering the composer or bottom navigation; reactions transition colors in
  160ms; hash-route changes and the Latest/Most-discussed tabs crossfade the main column over
  240ms with a gentle 8px rise, and route changes jump scroll to the top.
- All imagery is drawn in code: four original 16:9 flat-geometric SVG scenes (a shelf of starter
  jars by a morning window; an abstract neighborhood oven map with a dashed walking route; a
  dusk kitchen with a glowing oven and a peel of scored loaves; a cutaway fermentation crock
  with brine layers and a stone weight), detail crops of the same scenes via viewBox shifts,
  seeded geometric avatars assembled from circles/arcs/offset blocks (never initials-only), and
  the community sparkline. No photographs, no external images, no text inside artwork.
- Respect `prefers-reduced-motion`: reveals, FLIP movement, smooth scrolling, and automatic
  activity are removed; the Refresh button replaces timed updates. Touch targets are at least
  44px, focus indicators are visible, controls are semantic buttons with accessible names, and
  the layout must not overflow horizontally at 1440×900 or 390×844.

## Constraints

- No real social platform names, logos, mascots, or brand palettes; no real posts or likenesses.
- No backend, authentication, analytics, tracking, API keys, uploads, or third-party requests;
  label the simulation honestly and keep all state in the browser.
- Self-hosted fonts only; no CDN, no source maps, `base: './'`, no bare-directory links.
- Plain document title derived from the brand; a simple original favicon; no SEO/OG metadata.
- Relative-time labels only — no calendar dates, no real-popularity claims.
