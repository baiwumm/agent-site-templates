# FieldNote — Birdwatching Microblog

**FieldNote** (`slug: fieldnote`) is a local-first fictional microblog for birdwatchers and field-note keepers — **backyard birders, patch regulars and dawn-chorus listeners** — to share morning sightings, migration counts, call identifications and habitat notes. Its tone follows field ethics: enjoy birds from a distance, limit playback, and leave nests and daytime roosts undisturbed.

Everything runs in the browser with no backend, no accounts and no external API calls. Every account, sighting, comment, follower count and heat score is fictional sample data, and the topic heat movement is explicitly labelled as a local field-heat simulation rather than real network activity.

## Concept and positioning

FieldNote reimagines a trending-topics microblog as a **Field Journal + Ranked Observation Board** instead of a conventional three-column social layout with a narrow left navigation rail:

- A cool, misty eucalyptus canvas (`#EDF3F0`), crisp white cards, deep spruce ink (`#153A32`) and dark forest field banners (`#12332B`), with river-teal (`#197A6E`) primary actions and burnt-amber (`#C96F2B`) specimen numbers and badges.
- Field-guide typography: Newsreader Variable serif for headings, wordmark, author names and italic Latin binomials; Onest Variable sans for readable body copy and controls; JetBrains Mono for timestamps, ranks, heat scores, handles and hashtags.
- Observation entries with naturalist **specimen plates** (double-hairline frame, `PLATE` index, italic Latin binomial caption bar), code-drawn bird illustrations, clickable topic chips and full post interactions.
- A ranked **Live topic board** of horizontal heat-bar rows with follow toggles and smooth FLIP row reordering, both in the right-hand board on home and on the dedicated `#/trends` board page.

## Features

- **Home field-log feed** (`./index.html` or `./index.html#/`):
  - Deep spruce field-dispatch banner with contour SVG accent, mono kicker and ethical birding reminders.
  - **Latest / Most discussed** sort tabs (sorts by `ageMinutes` or combined comment count including visitor replies).
  - 12 seeded birdwatching field notes (4 illustrated specimen plates, 8 text-only entries, 1 repost label, sample comment excerpts and seeded threads) plus visitor-published notes at the front of the feed.
  - Right column shows the prominent **Live topic board** (all six ranked topics with horizontal heat bars, rank numbers, deltas, `HOT` / `NEW` pills and Follow toggles) and the **Field activity** card with its sparkline.
- **"Log a sighting" composer**:
  - Text entry with a 280-character ring (warns at 260, blocks publishing above 280; publish requires non-empty text or an image).
  - Optional local photo upload via `FileReader` to a data URL — PNG, JPEG or WebP up to **1 MB**, with inline and toast feedback for oversized or unsupported files, thumbnail preview, remove button and screen-reader alt-text input.
  - Hashtag topic extraction: typing known hashtags such as `#DawnChorus`, `#MigrationWatch` or `#BackyardBirds` attaches the matching topic IDs (including hashtag spellings that differ from compact topic titles, such as `#BackyardBirds` on `backyard-feeders`). An `Add #DawnChorus` shortcut inserts the featured hashtag at the cursor.
  - On topic pages the composer is prefilled with the topic hashtag and also passes `defaultTopicId`, so notes published there join that topic immediately.
- **Post interactions** (`PostCard.tsx`, all wired to `store.tsx` and persisted):
  - **Like** and **Repost** toggle once per visitor and update displayed counts (`aria-pressed` state).
  - **Bookmark** saves or removes a note from the **Saved posts drawer** and updates the Saved badge in the quick-filter bar.
  - **Comment** expands a field-discussion thread showing seeded replies plus visitor replies, with a working reply form that increments the displayed comment count and persists.
  - **Share** builds a deep link (`index.html#/?post=<id>`) and copies it through `src/lib/clipboard.ts` (async Clipboard API inside `try/catch`, falling back to a hidden-textarea `execCommand('copy')` path inside `try/catch`), then shows a toast confirming copy or explaining fallback. Visiting a shared link highlights and scrolls to that post in the home feed.
- **Follow topics**: `FollowButton` toggles `visitor.follows` via `toggleFollow(topicId)` with `aria-pressed` state. It appears on ranked board rows, topic mastheads and topic about panels; followed counts display `+ you` in the about panel.
- **Full trend board** (`#/trends`):
  - All six topics ranked as horizontal heat-bar rows with rank numerals `01`–`06`, serif title, mono hashtag, short description, proportional heat bar (`style={{ width: ... }}` with 500ms width transition), live heat score, posts label, delta arrow indicator and Follow toggle.
  - **All / Hot / New** filter chips and a **Refresh activity** button (restarts the deterministic sequence immediately, and remains available when reduced motion pauses automatic ticks).
  - Filtering hides non-matching rows without unmounting them so surviving rows glide via FLIP, and a compact **Session summary** card highlights the biggest mover, newest topic and a link to the current leader.
- **Topic pages** (`#/topic` and `#/topic/<slug>`):
  - Masthead card with `TopicContour` habitat contour art, title, hashtag, heat/posts/follower stats, follow toggle and related-topic chips.
  - Filtered feed combining seeded `posts` and `topicOnlyPosts` for that topic with visitor posts for the same topic.
  - Right rail shows a **Topic field guide** about panel and **Field activity** card (no duplicate large trend boards).
- **Live topic search**: header pill search (`/` keyboard shortcut, `Escape` or clear button resets) filters notes by body text, birder name, handle or associated topic, and matches topic titles, hashtags and descriptions. Shows result counts, matching topic chips and an empty state.
- **Bookmarks drawer**: rises from the bottom on mobile and slides from the right on desktop; closes via close button, backdrop or `Escape`, supports reopening a post via deep link and removing bookmarks.

## Topics, accounts and illustrations

Six birdwatching topics (IDs used by routes, `topics` arrays and `activitySteps`):

| Topic ID | Title | Hashtag | Base heat | Badge | Related IDs |
| --- | --- | --- | --- | --- | --- |
| `dawn-chorus` (featured) | Dawn Chorus | `#DawnChorus` | 92 | `HOT` | `migration-watch`, `owl-identification`, `backyard-feeders` |
| `migration-watch` | Migration Watch | `#MigrationWatch` | 86 | — | `winter-waders`, `dawn-chorus`, `kingfisher-patch` |
| `kingfisher-patch` | Kingfisher Patch | `#KingfisherPatch` | 79 | — | `dawn-chorus`, `winter-waders`, `migration-watch` |
| `winter-waders` | Winter Waders | `#WinterWaders` | 72 | `NEW` | `migration-watch`, `kingfisher-patch`, `dawn-chorus` |
| `backyard-feeders` | Backyard Feeders | `#BackyardBirds` | 64 | — | `dawn-chorus`, `owl-identification`, `winter-waders` |
| `owl-identification` | Owl Calls | `#OwlCalls` | 56 | `NEW` | `dawn-chorus`, `backyard-feeders`, `migration-watch` |

Seven fictional birder accounts (`marshwren` / Lena Marsh, `kestrelridge` / Dev Kapoor, `nightjarhour` / Noor Haddad, `ploverpoint` / Sam Whitfield, `eiderdownbay` / Freya Lind, `owlwalks` / Mateo Reyes, `redpollfield` / Aya Mori) plus `youAccount` (`yourpatch` / Your Patch Notes) appear in posts and comment threads. Handles are stored without a leading `@` and displayed as `@handle`.

Four code-drawn illustrations, mapped in `src/components/artwork/Artwork.tsx`:

| Artwork ID | Component | Subject | Plate caption |
| --- | --- | --- | --- |
| `kingfisher-perch` | `KingfisherPerch.tsx` | Cobalt/azure/chestnut kingfisher on a diagonal branch over concentric river ripples | *Alcedo atthis* (`PLATE 01`) |
| `dawn-canopy` | `DawnCanopy.tsx` | Layered oak canopy, apricot sun disc, mist bands and three songbird silhouettes | *Parus major* (`PLATE 02`) |
| `estuary-waders` | `EstuaryWaders.tsx` | Golden-hour tidal channels, ochre sand flats and curlew waders with water reflections | *Numenius arquata* (`PLATE 03`) |
| `migration-sky` | `MigrationSky.tsx` | Indigo-slate sky gradient, crescent moon, star dots, wind arrows, compass ring and nine-bird V flock | *Anser albifrons* (`PLATE 04`) |

All four support `crop?: 'full' | 'top' | 'bottom'` via `CROP_VIEWBOX` in `src/components/artwork/shared.ts`. The four previous baking-themed illustration files were removed.

## Live topic heat simulation

- `store.tsx` starts with an initial deterministic heat state (`deltas: {}`, `applied: 0`, `tick: 0`), so first paint always renders the seeded order (`dawn-chorus` first at heat 92).
- When `prefers-reduced-motion` is **not** enabled and `document.hidden` is false, a `setInterval` applies the next step of `activitySteps` every **`activityIntervalMs` = 8000 ms** until all eight steps are applied, then stops at a stable ranking. Nothing mutates in the first seconds after mount, and hidden tabs skip ticks.
- Steps nudge only valid topic IDs so `winter-waders` climbs, `migration-watch` overtakes `dawn-chorus` and lower-ranked topics swap places. Heat scores are clamped to 0–100 and ties broken by seeded topic order.
- Both the full `TrendBoard` and the right-rail `RisingPanel` use `src/hooks/useFlipList.ts` to animate row reorders with a 260ms transform transition (`useFlipList(!reducedMotion, ...)`).
- Under `prefers-reduced-motion: reduce`, automatic intervals never run, FLIP transform transitions are disabled, all entrance/reveal animations resolve immediately to `opacity: 1` and `transform: none`, and manual **Refresh activity** still works.

## Hash routes

Routing uses hash paths only (`src/lib/router.ts`), so every route resolves from nested static paths with `base: './'`. `hrefFor(path)` returns `./index.html#${path}` and `navigate(path)` sets `window.location.hash`.

| URL | Route | Behaviour |
| --- | --- | --- |
| `./index.html`, `./index.html#/` | `home` | Home field-log timeline |
| `./index.html#/trends` | `trends` | Full ranked trend board |
| `./index.html#/topic` | `topic` (`slug: null`) | Resolves to the featured topic `dawn-chorus` |
| `./index.html#/topic/<slug>` | `topic` (`slug`) | Specific topic page; unknown slugs safely fall back to the featured topic |
| `./index.html#/?post=<postId>` | `home` (`sharedPostId`) | Highlights and scrolls to the post with that alphanumeric ID in the home feed |

## Browser storage and `localStorage` safety

- All visitor state lives in `VisitorState` (`src/visitor.ts`): `liked`, `reposted`, `bookmarks`, `follows`, `userPosts` and `userComments`.
- The single storage key is derived from `brand.slug`: **`fieldnote:v1:visitor`** (`STORAGE_KEY = \`${brand.slug}:v1:visitor\`` in `src/lib/storage.ts`).
- `src/lib/storage.ts` is the **only** module that touches `window.localStorage`:
  - `loadVisitor()` reads inside `try { ... } catch { return null; }`, parses JSON and sanitizes every field through type guards so malformed or partial payloads never crash startup.
  - `saveVisitor()` writes inside `try { ... } catch { ... }`, which absorbs `SecurityError` (for example in `allow-scripts`-only sandboxed iframes or browsers with site storage blocked) and `QuotaExceededError` (for example after several local data-URL photo uploads).
- `store.tsx` initializes visitor state from `loadVisitor() ?? emptyVisitor` and persists changes in a `useEffect`. If reads or writes fail, the demo continues seamlessly with in-memory state for the current session. No other component, store or content file accesses `window.localStorage`.

## Layout and responsive behavior

- **Desktop (`≥1024px`)**: sticky translucent header (binoculars-over-feather wordmark, `FIELD LOG` mono tag, bordered pill search, river-teal `Log a sighting` button) above a two-column grid `lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]` inside `max-w-6xl`. Left column starts with a horizontal quick-filter bar (`Home` / `Trends` tabs, featured `#DawnChorus` shortcut, `Saved` button with live bookmark count) instead of a vertical sidebar; right column is a sticky observation rail tailored per route.
- **Tablet and mobile (`<1024px`)**: columns stack cleanly into one column (feed first, right rail below), a fixed four-item bottom navigation (`Home`, `Trends`, `Saved`, `Log`) appears with `env(safe-area-inset-bottom)` padding, and the main grid has `pb-28` clearance so fixed navigation never covers the last card or footer.
- **Small phones (`<640px`, e.g. 390px)**: header search collapses behind a search icon toggle that expands a mobile search field; `Log a sighting` uses a compact `Log` label with an accessible full label; topic cards, heat-bar rows, composer controls and action buttons wrap or flex within `min-w-0` containers with zero horizontal overflow.
- **Typography and Tailwind rules**: canonical Tailwind utilities only (numeric spacing and slash opacity; brackets reserved for colors, shadows, grid templates, font sizes and percentage/ch measures). `vite.config.ts` sets `base: './'` and replaces the exact `<title></title>` and `<meta name="description" content="" />` placeholders in `index.html` with `brand.pageTitle` and `brand.pageDescription`.

## Run and build

Run commands from this item folder only. Requires Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev       # local Vite dev server
npm run build     # tsc --noEmit && vite build → static dist/
npm run preview   # serve the production build locally
```

`dist/` is fully static and self-contained with relative `./assets/` URLs, so it works at any sub-path. There is no server, database, analytics or third-party network request.

## Module map

| Path | Responsibility |
| --- | --- |
| `index.html` | Document shell, `theme-color` (`#EDF3F0`), favicon link and metadata placeholders |
| `vite.config.ts` | `base: './'`, React + Tailwind v4 plugins, `content-metadata` HTML title/description injection |
| `public/favicon.svg` | FieldNote binoculars-over-feather favicon |
| `src/main.tsx` | React 19 root mount with `StrictMode`, fonts and stylesheet imports |
| `src/fonts.ts` | Fontsource imports for Newsreader Variable (normal + italic), Onest Variable and JetBrains Mono 400/500 |
| `src/index.css` | `@theme` palette and font tokens, base styles, card/chip classes, keyframes and reduced-motion overrides |
| `src/content.ts` | All brand strings, UI copy, accounts, 6 topics, 12 `posts` + 8 `topicOnlyPosts`, `commentThreads`, `activitySteps`, `pulseSeries` and lookup helpers |
| `src/visitor.ts` | `VisitorState` shape and `emptyVisitor` initial state (state shape kept stable for storage sanitization) |
| `src/store.tsx` | Context + reducer store, like/repost/bookmark/follow/post/comment actions, query, composer focus, drawer, toasts, heat simulation and 8s interval lifecycle |
| `src/lib/storage.ts` | Only module touching `window.localStorage`, both `loadVisitor` and `saveVisitor` guarded by `try/catch` |
| `src/lib/router.ts` | `parseHash`, `useHashRoute`, `hrefFor`, `navigate` for home, trends, topic and shared-post hash routes |
| `src/lib/clipboard.ts` | `copyText` with async Clipboard API and legacy fallback inside `try/catch` |
| `src/hooks/useFlipList.ts` | FLIP row-reorder transition hook |
| `src/hooks/useReducedMotion.ts` | Reactive `prefers-reduced-motion` media-query hook |
| `src/App.tsx` | App shell composition per route/search state, `HomeTimeline`, `TopicConversation`, `SearchResults`, `SiteFooter` |
| `src/components/AppShell.tsx` | Sticky header, mobile search panel, horizontal quick-filter bar, 2-column grid, right rail and fixed 4-item bottom nav |
| `src/components/Composer.tsx` | Field-note composer, FileReader image input with 1 MB/type guards and toasts, alt-text input, character ring, hashtag topic extraction |
| `src/components/PostCard.tsx` | Observation entry card, specimen plate frame with Latin caption, uploaded photo frame, topic chips, like/repost/comment/bookmark/share actions and reply thread |
| `src/components/TopicHeader.tsx` | Topic masthead with habitat contour art, stats, follow toggle and related chips |
| `src/components/TrendBoard.tsx` | Full `#/trends` board with horizontal heat-bar rows, FLIP reordering, All/Hot/New filters, Refresh and session summary |
| `src/components/TrendRail.tsx` | `RisingPanel` (Live topic board with FLIP + Follow toggles), `CommunityPulseCard` and `TopicAboutPanel` |
| `src/components/SearchField.tsx` | Live search input, clear button, Escape reset and `/` shortcut |
| `src/components/BookmarksDrawer.tsx` | Slide-over / bottom-sheet saved posts drawer with deep-link open and unsave |
| `src/components/Toast.tsx` | Auto-dismissing status toasts with polite live region |
| `src/components/ui.tsx` | `BrandMark`, `Wordmark`, `Badge`, `DeltaIndicator`, `HeatBar`, `FollowButton`, `SectionHeading`, `Card`, `formatDelta` |
| `src/components/artwork/Artwork.tsx` | `ArtworkId` dispatch to scene component and `ARTWORK_META` (plate index, Latin binomial, common name) |
| `src/components/artwork/KingfisherPerch.tsx` | Kingfisher on branch over river ripples SVG illustration |
| `src/components/artwork/DawnCanopy.tsx` | Dawn chorus oak canopy SVG illustration |
| `src/components/artwork/EstuaryWaders.tsx` | Tidal estuary and curlew waders SVG illustration |
| `src/components/artwork/MigrationSky.tsx` | Night migration sky chart and nine-goose V formation SVG illustration |
| `src/components/artwork/AbstractAvatar.tsx` | Seeded geometric avatars in naturalist tones |
| `src/components/artwork/TopicContour.tsx` | Habitat contour lines and perched songbird SVG motif |
| `src/components/artwork/CommunityPulse.tsx` | Field-activity SVG sparkline from `pulseSeries` |
| `src/components/artwork/shared.ts` | `CROP_VIEWBOX` crop mapping and naturalist SVG color constants |
| `ASSETS.md` | Font, icon and original SVG asset licences (see [ASSETS.md](./ASSETS.md)) |
| `prompt.md` | Standalone positive brief describing this final FieldNote build |

## Known limits

- **Fictional sample world**: all birders, sightings, roost counts, comments, follower numbers and heat scores are invented sample data. The heat simulation is a fixed local sequence, not live community telemetry.
- **Single-browser persistence**: state is saved only in the current browser profile under `fieldnote:v1:visitor`; there is no multi-device sync or account recovery.
- **Storage quota**: local photo uploads are stored as data URLs (capped at 1 MB per image on input), and browser storage quotas (commonly around 5 MB) still apply. Once quota is reached, `saveVisitor` catches the write failure and the session continues in memory without persisting newer changes across reloads.
- **Client-rendered SPA**: content renders in the browser after JavaScript runs; there is no server-side rendering.
- **Seeded comment excerpts**: each seeded card shows a short excerpt from `commentThreads` while its headline count reflects the fictional total plus visitor-added replies.

## Build history

- **Initial draft — 2026-12-22**: created from a third-party commercial-gallery prompt published under a CC BY-NC licence on VibeFather (`https://vibefather.ai/t/trending-topics-microblog`, referenced as text only). Because the prompt licence and repository policy do not permit redistributing that prompt text, the prompt itself was never committed and `prompt.md` was initially written from the implementation. `meta.json` originally used `source.type: "inspired-by"` with that source URL and carried a `CREDITS.md` attribution note. The initial draft used a previous home-baking and fermentation community brand and storage namespace, six fermentation- and baking-related topics, a three-column social shell and a third-party attribution link in the footer. The first brief did not reproduce the third-party prompt text, but the demo and source carried a footer attribution link and `CREDITS.md` metadata.
- **Pure-original rebuild — 2026-12-26**: rebuilt from a self-written original brief (`source.type` set to `"original"` with no URL) as **FieldNote**, a birdwatching and seasonal-migration microblog (`slug: fieldnote`, storage key `fieldnote:v1:visitor`). Introduced six birding topics, seven fictional birders plus the visitor account, new sighting and call-identification posts and comment threads, an eight-step birding heat sequence, and four brand-new illustration components (`KingfisherPerch`, `DawnCanopy`, `EstuaryWaders`, `MigrationSky`) replacing and deleting all four previous baking illustration files and artwork IDs. Replaced the warm beige/coral theme with the cool mist-sage / river-teal palette and Newsreader Variable / Onest Variable / JetBrains Mono typography. Redesigned the shell into a two-column field journal with a horizontal quick-filter bar, deep spruce dispatch banner, specimen-plate post cards and a ranked horizontal-heat-bar Live topic board with Follow toggles on both the right rail and `#/trends`. Removed the `footerCredit` export and footer attribution link and deleted `CREDITS.md` (historical reference only, in backticks). Rewrote `prompt.md` from scratch to describe only the accepted FieldNote implementation, and regenerated `preview.webp` for the new design.
