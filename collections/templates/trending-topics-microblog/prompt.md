# FieldNote — Birdwatching and Birding Log Microblog

Build a complete, polished, local-first fictional microblog called **FieldNote** (`slug: 'fieldnote'`) for a community of birdwatchers and field-note keepers: backyard birders, patch regulars and dawn-chorus listeners. The product feels like a blend of a field journal and a ranked observation board — not a generic three-column social feed. Every birder, sighting, count, comment, follower number and heat score is fictional sample data, and the changing topic heat must be clearly labelled as a local simulation that runs in the browser.

Follow ethical birding tone throughout the interface: enjoy birds from a distance, limit playback, never disturb nests or daytime roosts, and avoid playback along crowded riverside territories. Include a concise ethics line in the home banner and footer.

## Stack and hard technical rules

- Vite 8 + React 19 + TypeScript (`strict`, `noUnusedLocals`, `noUnusedParameters`) + Tailwind CSS v4 via `@tailwindcss/vite`, plus `lucide-react` icons (`currentColor`, decorative icons `aria-hidden="true"`). No router library, animation library, state library or charting library: implement hash routing, FLIP list transitions, context/reducer state, toasts and SVG sparklines in-repo.
- `vite.config.ts` must set `base: './'` and `build.sourcemap: false`, and include a small `transformIndexHtml` plugin that replaces the exact `<title></title>` and `<meta name="description" content="" />` placeholders in `index.html` with `brand.pageTitle` and `brand.pageDescription`. Keep both placeholders verbatim in `index.html`, set `<meta name="theme-color" content="#EDF3F0" />`, and reference `./favicon.svg`.
- `npm run build` runs `tsc --noEmit && vite build` and emits static `dist/` with relative `./assets/` URLs and self-hosted `.woff2` fonts. Zero external network requests at runtime: no CDN fonts, remote images, analytics, tracking, API keys or external scripts.
- Self-host fonts through Fontsource packages imported in `src/fonts.ts`:
  - `@fontsource-variable/newsreader` — CSS family `'Newsreader Variable'` (normal and italic variable weights), used for headings, wordmark, author names and italic Latin binomials.
  - `@fontsource-variable/onest` — CSS family `'Onest Variable'`, clean sans body and interface font.
  - `@fontsource/jetbrains-mono` — CSS family `'JetBrains Mono'`, weights 400 and 500 (`latin-400.css` and `latin-500.css`), used for timestamps, counts, handles, hashtags, rank numerals and mono metadata.
  - Configure `--font-display`, `--font-sans` and `--font-mono` in Tailwind `@theme` accordingly.
- Tailwind canonical utilities only: use numeric spacing (`w-px`, `w-0.5`, `h-1`, `h-1.5`, `size-4.5`, `max-w-6xl`, `pl-7`, `ring-offset-2`, `z-70`) and integer slash opacity (`bg-teal/10`, `border-line/70`, `text-sage/85`). Never use integer-pixel spacing brackets such as `w-[1px]`, `p-[2px]` or `max-w-[1200px]`, decimal opacity brackets such as `/[0.06]`, or bracketed transforms/z-index with exact utilities (`rotate-4`, `scale-98`, `z-70`). Brackets are fine for hex colors, shadows, grid templates (`lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]`), font sizes (`text-[15px]`) and non-pixel measures (`max-w-[56ch]`). Use `width: '${pct}%'` inline style for proportional heat bars.
- Under `prefers-reduced-motion: reduce`, every element must be fully visible at `opacity: 1` and `transform: none` (disable entrance/reveal animations in CSS and pass `enabled = false` to FLIP).
- All browser storage and clipboard access must be exception-safe so `allow-scripts`-only sandboxed iframes (where `window.localStorage` getters throw `SecurityError`) never produce an uncaught error.

## Brand, copy and palette

`brand` object in `src/content.ts`:
- `name: 'FieldNote'`, `slug: 'fieldnote'`
- `communityTopic: 'birdwatching and seasonal migration'`
- `audience: 'birders, patch regulars and dawn-chorus listeners'`
- `pageTitle: 'FieldNote — a sample microblog for birders'`
- `pageDescription: 'A fictional local-first birdwatching microblog where field notes rise through topic heat, migration trends and local community discussion.'`
- `composerPrompt: 'What did you spot on your patch today?'`
- `fictionNote: 'Fictional birders, records, and counts · Local-first demo'`
- `simulationLabel: 'Local field-heat simulation'`
- `tagline: 'Quiet mornings, sharp eyes, good company.'`

Cool misty morning field palette in `src/index.css` `@theme`:
- `canvas` `#EDF3F0` (cool eucalyptus mist background with subtle low-opacity dot texture)
- `surface` `#FFFFFF`, `surface-soft` `#F6FAF8`
- `ink` `#153A32` (deep spruce), `muted` `#5B726B`, `line` `#D3E0DA` hairline
- `teal` `#197A6E` (primary river-teal accent), `teal-dark` `#125E55` (hover / readable teal text)
- `amber` `#C96F2B` (burnt amber accent), `amber-dark` `#934813` and `amber-soft` `#F8E9DA` for legible `HOT` badges and `PLATE` indices
- `sage` `#DCEAE3` (cool mint-sage tint and heat-bar tracks)
- `forest` `#12332B` (dark forest banner and primary active tab fill)

## Sample world and referential integrity

Keep every string, account, post, comment, topic and activity step in `src/content.ts`.

### Accounts

`Account` is `{ handle: string; name: string; seed: number }` with lowercase handles stored without `@` and rendered as `@handle` in the UI:
- `youAccount`: `{ handle: 'yourpatch', name: 'Your Patch Notes', seed: 97 }`
- Seven fictional birders in `accounts`: `marshwren` / Lena Marsh, `kestrelridge` / Dev Kapoor, `nightjarhour` / Noor Haddad, `ploverpoint` / Sam Whitfield, `eiderdownbay` / Freya Lind, `owlwalks` / Mateo Reyes, `redpollfield` / Aya Mori (each with a unique numeric `seed`).
- `accountByHandle` accepts handles with or without `@`, `topicById` looks up topic IDs, and `topicByHashtag` matches both the exact hashtag (`#BackyardBirds` → `backyard-feeders`) and the compact lowercase title.

### Topics

Six `Topic` items with keys `id, title, hashtag, description, heat, postsLabel, badge?: 'HOT'|'NEW', delta, followers, related`:
1. `dawn-chorus` — `Dawn Chorus` / `#DawnChorus` — heat 92, `HOT`, `delta: 3`, related `['migration-watch', 'owl-identification', 'backyard-feeders']`
2. `migration-watch` — `Migration Watch` / `#MigrationWatch` — heat 86, `delta: 2`, related `['winter-waders', 'dawn-chorus', 'kingfisher-patch']`
3. `kingfisher-patch` — `Kingfisher Patch` / `#KingfisherPatch` — heat 79, `delta: 1`, related `['dawn-chorus', 'winter-waders', 'migration-watch']`
4. `winter-waders` — `Winter Waders` / `#WinterWaders` — heat 72, `NEW`, `delta: 4`, related `['migration-watch', 'kingfisher-patch', 'dawn-chorus']`
5. `backyard-feeders` — `Backyard Feeders` / `#BackyardBirds` — heat 64, `delta: -1`, related `['dawn-chorus', 'owl-identification', 'winter-waders']`
6. `owl-identification` — `Owl Calls` / `#OwlCalls` — heat 56, `NEW`, `delta: 2`, related `['dawn-chorus', 'backyard-feeders', 'migration-watch']`

Set `featuredTopicId = 'dawn-chorus'`. Every `related` array must contain only valid topic `id` strings.

### Posts and comment threads

- `posts`: 12 seeded home timeline entries mixing four code-drawn specimen illustrations with eight text-only notes; realistic relative `time` strings (`'12m'`, `'38m'`, `'1h'`, `'2h'`, etc.) paired with ascending `ageMinutes`, plausible `likes`, `reposts`, `comments` counts, one `repostedBy` handle and naturalist prose (kingfisher at the millpond sluice at 06:40, curlew high-tide roost count of 214 birds, first redwing of winter under hawthorn, night-flight redwing call log, dawn blackbird phrase overlap, three-note crossbill call ID, 18 goldfinches on nyjer feeders, high-tide wader roost etiquette, nuthatches on an oak, tawny owl dusk duet timing, grey wagtail and river playback note).
- Distribute the four `ArtworkId` values across four of those 12 posts with descriptive `imageAlt` strings; other home posts are text-only.
- `topicOnlyPosts`: 8 additional seeded posts rendered only inside topic conversations (1–2 per topic), including two detail crops (`crop: 'top'` and `crop: 'bottom'`) that reuse illustrations to show the crop contract working.
- Every post's `topics` array contains only valid topic `id` strings, and every `authorHandle` (and `repostedBy` when present) matches `youAccount` or an entry in `accounts`.
- `commentThreads`: a `Record<string, Comment[]>` keyed by post ID providing 1–2 vivid fictional replies for seeded posts, using valid account handles (`Comment` = `{ id, authorHandle, body, time }`).

### Four code-drawn specimen illustrations

`ArtworkId` union: `'kingfisher-perch' | 'dawn-canopy' | 'estuary-waders' | 'migration-sky'`, with `ArtworkCrop = 'full' | 'top' | 'bottom'`.

Each artwork component lives in its own file in `src/components/artwork/` and accepts `{ crop?: ArtworkCrop; alt?: string; className?: string }`. Draw on a `320×180` viewBox mapped through `CROP_VIEWBOX` (`full: '0 0 320 180'`, `top: '40 0 240 135'`, `bottom: '40 45 240 135'`) with `preserveAspectRatio="xMidYMid slice"` and default `className` of `aspect-video w-full`; use `role="img"` and `aria-label={alt}` when `alt` is passed, otherwise `aria-hidden`. Use `useId()` for `<linearGradient>` / `<mask>` / `<marker>` IDs so multiple instances never collide. Render a tasteful italic SVG Latin label (`fontStyle="italic"`, around 10–11px serif) in a small corner plaque inside each scene:
1. `KingfisherPerch.tsx` (`kingfisher-perch`): vivid kingfisher profile facing left on a diagonal brown willow branch over water with concentric elliptical river ripples; cobalt/turquoise wing (`#1B8AB5`) with pale spangled dashes, electric azure back (`#2E6FE8`), chestnut-orange belly (`#D97538`), white throat and neck patches, dark long dagger bill with warm lower mandible, small bright eye; warm cream sky gradient. Latin *Alcedo atthis*.
2. `DawnCanopy.tsx` (`dawn-canopy`): dawn chorus woodland canopy with layered oak branches and foliage silhouettes in deep spruce, mid teal-sage and misty sage, warm apricot-gold rising sun disc with halo, horizontal cream mist bands and three small perched songbird silhouettes (round body, head, tail, beak, legs) with delicate song-phrase arcs. Latin *Parus major*.
3. `EstuaryWaders.tsx` (`estuary-waders`): golden-hour tidal estuary with winding water channels in teal-blue, organic sand flats in ochre/sand, distant low mudbank contour lines, low golden sun and a group of long-legged waders with downcurved bills standing on flats and in shallow water with soft upside-down reflections; tiny distant flight silhouettes. Latin *Numenius arquata*.
4. `MigrationSky.tsx` (`migration-sky`): blue-hour / night migration sky chart with deep indigo-to-slate sky gradient, crescent moon (SVG mask), faint star dots, concentric dashed altitude arcs, sweeping wind/current contour curves with arrowheads, a compass tick ring, and a loose V-formation of **nine** migrating goose silhouettes. Latin *Anser albifrons*.

`Artwork.tsx` switches `id` to the matching component and exports `ARTWORK_META` mapping each `ArtworkId` to its `plate` (`'01'`–`'04'`), `latin` binomial and common name. Also keep geometric avatars (`AbstractAvatar.tsx`, seeded naturalist tones), `TopicContour.tsx` (teal/spruce/ochre topographic contour loops with a perched songbird on a reed stem — no food or baking motifs or text) and `CommunityPulse.tsx` (river-teal sparkline path with soft area fill plotted from `pulseSeries`).

## Visitor state, interactions and `localStorage` safety

`VisitorState` in `src/visitor.ts` has exact keys `liked`, `reposted`, `bookmarks`, `follows` (all `string[]`), `userPosts` (`Post[]`, newest first) and `userComments` (`Record<string, Comment[]>`), with `emptyVisitor` defaults.

- **Storage safety**: `src/lib/storage.ts` is the only file allowed to reference `window.localStorage`, and every property access and method call must sit inside `try { ... } catch { ... }`.
  - `STORAGE_KEY = \`${brand.slug}:v1:visitor\`` evaluates to `fieldnote:v1:visitor`.
  - `loadVisitor()` wraps `window.localStorage.getItem` and `JSON.parse` in `try/catch` (returning `null` on any error, including `SecurityError`) and validates each field with type guards (`strings`, `posts`, `commentLists`) so corrupt or partial JSON is safely sanitized.
  - `saveVisitor()` wraps `window.localStorage.setItem` and `JSON.stringify` in `try/catch` that silently ignores `QuotaExceededError` and blocked-storage errors so in-memory state continues working.
  - `store.tsx` reads initial visitor state via `loadVisitor() ?? emptyVisitor` inside the reducer initializer and calls `saveVisitor(state.visitor)` in a `useEffect` whenever the visitor slice changes.
  - Nowhere else — not `store.tsx`, `Composer.tsx`, `PostCard.tsx` or any hook — may access `window.localStorage` (mentions in `//` or `/* */` comments are fine). Grep `src/` to verify every code occurrence is inside `try/catch` in `src/lib/storage.ts`.
- Store actions (`useStore()`): `toggleLike(postId)`, `toggleRepost(postId)`, `toggleBookmark(postId)`, `toggleFollow(topicId)`, `addPost(post)`, `addComment(postId, body)` (creates a `Comment` with `authorHandle: youAccount.handle`, `time: 'now'` and a unique ID), `setQuery(query)`, `focusComposer()`, `setDrawer(open)`, `refreshActivity()`, `pushToast(message)`, `dismissToast(id)` plus selectors `heatOf(topicId)`, `ranking`, `deltas`, `changedAt`, `tick`, `sequenceDone`, `query`, `drawerOpen`, `composerFocusTick`, `lastPublishedId` and `toasts`.

## Deterministic heat simulation and FLIP reordering

- Initial heat state is deterministic on every fresh load (`deltas: {}`, `applied: 0`, `tick: 0`), so first paint shows topics in their seeded heat order (`dawn-chorus` 92 first, `owl-identification` 56 last). Never mutate ranks or heat in the first seconds after mount.
- `activitySteps` is an array of 8 deterministic steps (`Array<Array<{ slug: string; delta: number }>>`) referencing only the six topic IDs above, chosen so cumulative heat shifts reorder multiple ranks over the sequence (`winter-waders` climbs past `kingfisher-patch` and back, `migration-watch` overtakes `dawn-chorus`, lower topics trade places). Export `activityStepCount = activitySteps.length` and `activityIntervalMs = 8000`.
- `store.tsx` runs a `window.setInterval` only when `!reducedMotion` and `state.heat.applied < activityStepCount`, dispatching `apply-step` every 8000 ms when `!document.hidden`, and clearing the interval on cleanup. Heat values clamp to 0–100; ties break by original topic array index. After the last step the board stays stable until `refreshActivity()` resets and applies step 0.
- `pulseSeries` is a fixed array of 12 integers whose sum matches the numeric prefix of `activityCopy.pulseValue` (e.g. `[7, 10, 8, 11, 13, 9, 12, 14, 10, 12, 15, 10]` sums to 131 for `'131 local observations this session'`).
- Both the right-rail Live topic board and the full `#/trends` `TrendBoard` must use `useFlipList(!reducedMotion, orderKey)` so row order changes glide with a 260ms transform transition (`enabled === false` under reduced motion means positions update without transforms). On `#/trends`, filtering to All / Hot / New hides non-matching rows via `display: none` (`hidden` class) rather than unmounting them, keeping DOM nodes and FLIP positions stable.

## Hash routes

`src/lib/router.ts` provides `Route`, `parseHash(hash)`, `useHashRoute()`, `hrefFor(path)` (`./index.html#${path}`) and `navigate(path)` (sets `window.location.hash`):
- Home: `./index.html` or `./index.html#/` (or any non-matching hash root). `?post=<id>` query in the hash (`./index.html#/?post=<postId>`) sets `sharedPostId` when `<id>` matches `/^[a-z0-9]+$/i`, highlighting and scrolling that card into view on home.
- Full trends board: `./index.html#/trends`.
- Featured topic: `./index.html#/topic` (`slug: null`), resolved to `featuredTopicId` (`dawn-chorus`).
- Specific topic: `./index.html#/topic/<slug>` — unknown slugs resolve `slug` to `null`, falling back to the featured topic with no not-found page.
- Post links copied by Share use `new URL('index.html#/?post=' + post.id, window.location.href).toString()`, and every topic link uses `hrefFor('/topic/' + topic.id)` which yields `./index.html#/topic/<id>`.

## Shell, layout and pages

### Header and shell (`AppShell.tsx`, `ui.tsx`)

- Sticky top header (`top-0 z-50`) on translucent `bg-canvas/90 backdrop-blur-md` with bottom hairline `border-line` (strengthens slightly after 8px of scroll).
- Left: custom `FieldNote` wordmark — inline SVG binoculars-over-feather emblem (`BrandMark`: spruce rounded square, mint feather shape with amber shaft, cream binocular barrels with teal objective lenses; also used in `public/favicon.svg`) + `FieldNote` in Newsreader serif bold (`font-display`) + tiny mono tag `FIELD LOG` (`hidden sm:block`).
- Center (visible from `sm:`): `SearchField` inside a bordered white pill (`bg-surface border border-line rounded-full`), placeholder `'Search sightings, calls and topics'`, clear button, `Escape` clears, `/` global shortcut focuses search (ignored while typing in inputs/textareas/contenteditable).
- Right: river-teal solid pill button `Log a sighting` (`bg-teal text-surface hover:bg-teal-dark`, `PenLine` icon, full label `hidden md:inline` and compact `Log` label below `md`, `aria-label="Log a sighting"`). Clicking it navigates home when not on home, clears any active search query, and increments `composerFocusTick` so the home composer textarea focuses. On phones `<640px` a search icon button (`sm:hidden`) toggles a collapsible mobile `SearchField` panel (`grid-rows-[0fr]` ↔ `grid-rows-[1fr]` transition); route changes close it.
- Desktop main grid (`≥1024px`): inside `mx-auto max-w-6xl px-4 sm:px-6`, `grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]` — left ~56% field-log feed, right ~44% observation board rail (`aside` sticky `lg:sticky lg:top-24`). Do not use a narrow left navigation rail.
- Horizontal quick-filter bar at the top of the left column: white rounded card containing `Home` and `Trends` tab links (active tab `bg-forest text-surface`, with `aria-current`), plus on the right a featured `#DawnChorus` shortcut (`hidden lg:inline-flex`) and a `Saved` button with live bookmark count badge (`visitor.bookmarks.length`) that opens the Saved drawer.
- Right rail per route (no redundant stacked large boards):
  - Home and search: `RisingPanel` (Live topic board) + `CommunityPulseCard` (Field activity).
  - `trends`: `CommunityPulseCard` + `TopicAboutPanel` for the featured topic.
  - `topic`: `TopicAboutPanel` for the current topic + `CommunityPulseCard`.
- Bottom navigation on all viewports `<1024px` (`lg:hidden`): fixed `bottom-0` four-item grid (`Home`, `Trends`, `Saved`, `Log`) on `bg-surface/95 backdrop-blur` with `pb-[env(safe-area-inset-bottom)]`, clear active state (`bg-sage` icon pill + `text-teal-dark`) and `aria-current` / `aria-pressed`. Main grid gets `pb-28` clearance below `lg` so fixed nav never covers the final card or footer.

### Home timeline

- Field dispatch banner: dark forest card (`bg-forest rounded-2xl p-5 sm:p-6`) with a subtle top-right contour SVG accent (`aria-hidden`), mono kicker `FIELD LOG · LIVE SAMPLE` in sage, Newsreader serif H1 `'Field notes from quiet mornings.'` in white, support line naming the audience, and a bottom mono ethics row (`ENJOY FROM A DISTANCE · LIMIT PLAYBACK · LEAVE NESTS UNDISTURBED`).
- Composer card directly below (`mt-4`).
- Feed order bar: `Latest` and `Most discussed` underline tabs (`aria-pressed`, active `border-teal text-teal-dark`) on the left, mono count `'12 field notes'` on the right. Latest sorts by ascending `ageMinutes` over `visitor.userPosts` plus `seedPosts`; Most discussed sorts by descending total comments (`post.comments` plus `visitor.userComments[post.id].length`).
- Feed of `PostCard` items (`space-y-4`); newly published post animates in (`post-enter`, disabled under reduced motion) and stays at top of Latest because `ageMinutes` is 0 and `userPosts` precede seeds on ties.

### Composer ("Log a sighting" card)

- White card with soft left teal accent bar (`border-l-4 border-l-teal`), top mono label `Log a sighting` and `@{youAccount.handle}`, seeded avatar, lined/clean bordered textarea (`bg-surface-soft` wrapper, `focus-within` border highlight) with prompt `brand.composerPrompt`.
- Local image picking only via `FileReader.readAsDataURL`: accept `image/png`, `image/jpeg`, `image/webp` up to 1 MB (`1024 * 1024` bytes). Invalid type or oversize files set an inline `role="alert"` message **and** trigger `pushToast` with a friendly honest message (for oversized files: `'That image is over 1 MB. Choose a smaller photo so it can be saved locally.'`). Show image preview thumbnail, remove button (`aria-label="Remove image"`), and alt-text input with label and naturalist placeholder. Nothing uploads to a server.
- Action row: `Photo` button (`ImagePlus`), `Add #DawnChorus` shortcut inserting the featured hashtag at cursor position (disabled/no-op visually when already present), 280-character SVG progress ring (neutral below 260, amber at 260–280, darker amber and disabled publish above 280), and primary teal `Log note` button. Publishing requires `(body.trim().length > 0 || image !== null) && body.length <= 280`.
- On publish: extract hashtags with `/#[A-Za-z]+/g`, map via `topicByHashtag` to unique topic IDs, merge optional `defaultTopicId` (passed by topic pages), create `Post` with `id: \`u${Date.now()}\``, `authorHandle: youAccount.handle`, `time: 'now'`, `ageMinutes: 0`, `likes: 0`, `reposts: 0`, `comments: 0`, `image` and `imageAltText`, then reset fields (on topic pages reset text back to `initialText`), keep in `visitor.userPosts` and toast `'Field note added to your local log'`.

### Post card (`PostCard.tsx`)

Field observation entry on a white card (`rounded-2xl border border-line bg-surface p-4 sm:p-5`, hover border teal, teal ring when highlighted from a shared link):
- Optional `Reposted by <name>` mono line; geometric avatar; author name in Newsreader semibold, `@handle` and relative `time` in mono.
- Body text at `text-[15px] leading-relaxed` with inline hashtags matching known topics rendered as teal links to `hrefFor('/topic/' + topic.id)`.
- Seeded artwork rendered as a **naturalist specimen plate**: outer rounded `border border-line bg-surface-soft p-1.5`, inner double hairline `rounded-lg border border-line/80 overflow-hidden` around `<Artwork id={post.artwork} crop={post.crop} alt={post.imageAlt} />`, and a `<figcaption>` bar with amber mono `PLATE 01`–`PLATE 04` tag, italic Newsreader Latin binomial and mono common name (include `top detail` / `bottom detail` for crops).
- Visitor `post.image` rendered in a similar framed figure with `alt={post.imageAltText}` and a small mono `FIELD PHOTO` caption.
- Topic chips row: for every topic in `post.topics`, an `<a>` chip (`hrefFor('/topic/' + id)`, teal text on soft sage pill with `border-teal/20`) showing `topic.hashtag`.
- Action row separated by a top hairline: Like (`Heart`, amber fill when active, count `likes + (liked ? 1 : 0)`), Repost (`Repeat2`, teal when active, count), Comment (`MessageCircle`, `aria-expanded`, toggles thread, count `post.comments + visitorComments.length`), Bookmark (`Bookmark`, teal fill when saved) and Share (`Share2` → `copyText` deep link + toast `shareToast` or `shareFailedToast`). All toggle buttons expose `aria-pressed` and descriptive `aria-label`s including the author name.
- Open comment thread: soft surface panel with left teal rule, `FIELD DISCUSSION` mono label, seeded comments and visitor comments (avatar, name, `@handle`, mono time, body) and a working reply `<form>` (non-empty trimmed text only, disabled send button when blank) that calls `addComment`.

### Trend board (`TrendBoard.tsx`) and Live topic board (`RisingPanel` in `TrendRail.tsx`)

Ranked horizontal heat-bar rows — never tiny text-only link lists:
- Each row contains rank numeral `01`–`06` in JetBrains Mono (`text-ink` top 3, `text-muted` others), `<a>` title link (`font-display font-semibold` linking to topic page) + optional `HOT` (amber-soft/amber-dark) or `NEW` (sage/teal-dark) badge pill, mono `hashtag`, concise description, and a proportional horizontal heat bar (`HeatBar` with `h-1.5 bg-sage` track and `bg-teal` fill `style={{ width: `${clamped}%` }}` and 500ms width transition). Show live mono heat score, posts label and delta indicator (`▲ +n` in teal for positive, `▼ -n` in muted for negative, neutral `0` for zero — delta shows `topic.delta` at initial load and cumulative `deltas[id]` after ticks).
- Every row has a compact `Follow` / `Following` `<button>` rendered as a **sibling** of the `<a>` (never a button inside an anchor), wired to `toggleFollow(topic.id)` with `aria-pressed={isFollowing}`, Plus icon when unfollowed and Check icon on sage background when followed.
- Right-rail `RisingPanel` ("Live topic board"): card header with `Flame` icon badge, `brand.simulationLabel` mono line with teal dot, all six ranked compact heat-bar rows with FLIP refs, `brand.fictionNote` micro line and a bottom `Open full trend board` link to `hrefFor('/trends')`.
- Full `TrendBoard` on `#/trends`: `SectionHeading` using `trendsIntro` strings, a compact legend box (`How field heat works`), `All` / `Hot` (`heat >= 82`) / `New` (`badge === 'NEW'`) filter chips (`aria-pressed`) and a `Refresh activity` button (`RefreshCw`, works under reduced motion too); bordered ranked board card with column-label strip and FLIP rows; screen-reader `aria-live="polite"` announcer on tick changes; and a compact **Session summary** footer card with `Biggest mover` and `Newest` chips computed from `deltas` and badges, `Activity stays in this browser` and a link to the current leading topic. Do not stack a second duplicate heat-bar list below the board.

### Topic page, search, bookmarks drawer, toasts and footer

- `TopicHeader`: back link to `/trends`, white masthead card with soft sage gradient and `TopicContour` habitat contour SVG on the right third (`hidden md:block w-1/3`), mono eyebrow `TOPIC FIELD LOG` + badge, serif H1 topic title + mono hashtag, description, 3-column mono stat row (live heat, `postsLabel`, formatted follower count), `FollowButton` (`Follow topic` / `Following`) and related-topic hashtag chips linking to related topic IDs.
- `TopicConversation`: `TopicHeader`, `Composer` with `key={topic.id}`, `initialText={topic.hashtag + ' '}` and `defaultTopicId={topic.id}`, result count line and filtered feed (`[...visitor.userPosts, ...seedPosts, ...topicOnlyPosts]` filtered by `post.topics.includes(topic.id)` sorted by `ageMinutes`). About panel on the right shows stats (including `+ you` on followers when followed), follow button and related topic links.
- `SearchResults`: live filtering over seeded + topic-only + visitor posts (body, author name, handle, associated topic names/hashtags) and topic title/hashtag/description; shows matching topic chips, note/topic counts and a friendly empty state.
- `BookmarksDrawer`: modal dialog (`role="dialog" aria-modal="true"`) over `bg-forest/45` backdrop, bottom sheet on mobile and right drawer on `sm:` (`w-96`), focus moved into panel on open, closes on close button, backdrop or `Escape`; lists bookmarked posts (from visitor posts + seeds + topic-only seeds) with author, two-line excerpt, unsave button and deep-link open button that closes the drawer; friendly empty state with return button.
- `Toasts`: `role="status"` inside `aria-live="polite"` container above bottom navigation on mobile (`bottom-20`) and bottom-right on desktop, auto-dismissing after 2.5s, forest background with left teal accent.
- `SiteFooter`: plain text only — no external credit or attribution links. Show `brand.tagline` (italic serif), exact ethical note `Observe quietly · Leave nests undisturbed · Fictional sample community`, and `Saved locally in this browser` (mono). Keep the footer free of external links entirely; any future external link would be restricted to `https://example.com`, `https://example.org`, `https://example.net` root URLs or `mailto:` links.

## Acceptance criteria

1. `npm run build` succeeds (`tsc --noEmit && vite build` exit 0) and `dist/index.html` has non-empty `<title>` and `<meta name="description">`, `theme-color` `#EDF3F0` and relative `./assets/` paths with only Fontsource `.woff2` font assets from the three specified packages.
2. Rendering at 1440×900, 768×1024 and 390×844 produces zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth + 1`) and zero console errors, page errors or failed external requests. Fixed bottom navigation never covers the last card or footer (reachable via scroll with `pb-28` clearance).
3. First paint (within 2 seconds of load) has a stable seeded topic order (`dawn-chorus` rank 01) on home and `#/trends`; automatic ticks never occur before 8 seconds and pause when the tab is hidden or `prefers-reduced-motion: reduce` is set. Under reduced motion every element computes to `opacity: 1` and FLIP transform animation is disabled while manual Refresh still updates heat.
4. Every interaction works and persists across reload under normal storage: Like, Repost, Bookmark (and Saved count / drawer unsave / deep-link reopen / Escape close), Comment reply and count increment, Follow toggle in board rows, masthead and about panel, Latest / Most discussed tab sort, `All / Hot / New` board filters, live search with clear and `Escape`, `/` shortcut, and Share copy (in secure contexts or via legacy fallback, always with toast feedback).
5. Composer enforces non-empty-or-image and ≤280 chars, rejects unsupported MIME types and files over 1 MB with both inline error and toast, accepts valid PNG/JPEG/WebP with alt text and preview/remove, extracts `#BackyardBirds` (and other topic hashtags) to the right topic ID, and publishes topic-page notes into the current topic feed immediately.
6. Local-storage failure safety: in a simulated environment where `window.localStorage` getter or `getItem`/`setItem` throws `SecurityError`, and when `setItem` throws `QuotaExceededError`, the page mounts and continues working entirely in memory with zero uncaught exceptions. Corrupt JSON under `fieldnote:v1:visitor` falls back cleanly to `emptyVisitor` without crashing. Only `src/lib/storage.ts` touches `window.localStorage`, strictly inside `try/catch`.
7. Hash routes resolve as specified (`./index.html`, `./index.html#/`, `./index.html#/trends`, `./index.html#/topic`, `./index.html#/topic/<slug>`, `./index.html#/?post=<postId>`); unknown topic slugs fall back to `dawn-chorus`; every `post.topics`, `topicOnlyPosts` topic, `topic.related` ID, `activitySteps` slug and `featuredTopicId` exists in `topics[].id`, and every post/comment author handle belongs to `accounts` or `youAccount`.
8. All visual assets are original inline SVG or self-hosted Fontsource fonts with zero external network requests; footer contains plain text only with no external credit links.
