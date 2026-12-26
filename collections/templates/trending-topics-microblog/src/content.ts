/*
 * Every brand value, label, account, post, comment, topic and count lives here so the
 * sample world stays in one module. All birders, sightings, counts and heat scores are
 * fictional sample data.
 */

export type ArtworkId = 'kingfisher-perch' | 'dawn-canopy' | 'estuary-waders' | 'migration-sky';

export type ArtworkCrop = 'full' | 'top' | 'bottom';

export type Account = {
  handle: string;
  name: string;
  /** Deterministic seed for the geometric avatar. */
  seed: number;
};

export type Comment = {
  id: string;
  authorHandle: string;
  body: string;
  time: string;
};

export type Post = {
  id: string;
  authorHandle: string;
  body: string;
  /** Topic slugs this post belongs to; drives the topic feed filter. */
  topics: string[];
  likes: number;
  reposts: number;
  /** Total comment count shown on the card (the visible thread is a short excerpt). */
  comments: number;
  /** Relative sample label — never a calendar date. */
  time: string;
  /** Sample age in minutes, used only for the Latest sort order. */
  ageMinutes: number;
  /** Code-drawn illustration for seeded media posts. */
  artwork?: ArtworkId;
  /** Alt text describing the seeded artwork. */
  imageAlt?: string;
  /** Visitor-authored posts carry a local image instead of seeded artwork. */
  image?: string;
  /** For visitor posts: accessible description supplied through the composer. */
  imageAltText?: string;
  /** Reposter shown in a compact label above the author row. */
  repostedBy?: string;
  /** Detail framing when an artwork is reused as a topic-feed crop. */
  crop?: ArtworkCrop;
};

export type Topic = {
  id: string;
  title: string;
  hashtag: string;
  description: string;
  /** Base heat score before the local simulation adjusts it. */
  heat: number;
  /** Sample post volume label, e.g. '12.8K'. */
  postsLabel: string;
  badge?: 'HOT' | 'NEW';
  /** Rank delta shown before the simulation runs. */
  delta: number;
  followers: number;
  related: string[];
};

export const brand = {
  name: 'FieldNote',
  /** Lowercase slug drives the wordmark context and the browser-storage namespace. */
  slug: 'fieldnote',
  communityTopic: 'birdwatching and seasonal migration',
  audience: 'birders, patch regulars and dawn-chorus listeners',
  pageTitle: 'FieldNote — a sample microblog for birders',
  pageDescription:
    'A fictional local-first birdwatching microblog where field notes rise through topic heat, migration trends and local community discussion.',
  composerPrompt: 'What did you spot on your patch today?',
  fictionNote: 'Fictional birders, records, and counts · Local-first demo',
  simulationLabel: 'Local field-heat simulation',
  tagline: 'Quiet mornings, sharp eyes, good company.',
};

export const navigation = {
  home: { label: 'Home', href: './index.html' },
  trends: { label: 'Trends', href: './index.html#/trends' },
  featuredTopic: { label: 'Dawn Chorus', href: './index.html#/topic/dawn-chorus' },
};

export const homeIntro = {
  eyebrow: 'FIELD LOG · LIVE SAMPLE',
  heading: 'Field notes from quiet mornings.',
  support:
    'Morning sightings, migration counts and call notes from backyard birders, estuary regulars and dawn-chorus listeners.',
};

export const trendsIntro = {
  eyebrow: 'OBSERVATION BOARD',
  heading: 'Live topic board.',
  support:
    'Six birdwatching conversations ranked by field-note velocity and discussion depth in a deterministic browser simulation.',
  legendTitle: 'How field heat works',
  legend:
    'Heat combines sample note velocity and discussion depth. It is generated locally for demonstration — never measured from a real network.',
};

export const trendsFooter = {
  localNote: 'Activity stays in this browser',
  leadingLink: { label: 'Open the leading topic', href: './index.html#/topic/dawn-chorus' },
};

export const heatBoardCopy = {
  heading: 'Session summary',
  biggestMover: 'Biggest mover',
  newest: 'Newest',
};

export const topicPageCopy = {
  backLabel: 'All trends',
  eyebrow: 'TOPIC FIELD LOG',
  composerPlaceholder: 'Log a sighting for this topic…',
  resultCountTemplate: (count: number) => `${count} sample ${count === 1 ? 'field note' : 'field notes'}`,
  aboutHeading: 'About this topic',
  relatedHeading: 'Related topics',
  followersLabel: 'fictional followers',
  postsLabel: 'sample posts',
  heatLabel: 'Heat',
  follow: 'Follow topic',
  following: 'Following',
};

export const composerCopy = {
  addFeatured: 'Add #DawnChorus',
  image: 'Photo',
  post: 'Log note',
  removeImage: 'Remove image',
  imageAltLabel: 'Describe the photo for screen readers',
  imageAltPlaceholder: 'A kingfisher on the willow branch at the millpond…',
  limit: 280,
  warnAt: 260,
  tooLargeError: 'That image is over 1 MB. Choose a smaller photo so it can be saved locally.',
  typeError: 'Only PNG, JPEG, or WebP images work here.',
  imageTooBig: 'Image over 1 MB',
  publishToast: 'Field note added to your local log',
  shareToast: 'Post link copied to clipboard',
  shareFailedToast: 'Could not copy the link — select the address bar instead',
};

export const searchCopy = {
  placeholder: 'Search sightings, calls and topics',
  clearLabel: 'Clear search',
  openLabel: 'Search',
  closeLabel: 'Close search',
  shortcutHint: 'Press / to search',
  resultsHeading: 'Field log results',
  postsLabel: (count: number) => `${count} ${count === 1 ? 'note' : 'notes'}`,
  topicsLabel: (count: number) => `${count} ${count === 1 ? 'topic' : 'topics'}`,
  empty: 'No field notes or topics match that search yet. Try a species, habitat or hashtag.',
};

export const drawerCopy = {
  title: 'Saved field notes.',
  subtitle: 'Your bookmarks stay in this browser.',
  countTemplate: (count: number) => `${count} saved ${count === 1 ? 'note' : 'notes'}`,
  emptyTitle: 'Your notebook pocket is empty.',
  empty: 'Bookmark any sighting and it will wait here for you between visits.',
  backLabel: 'Back to the field log',
  openLabel: 'Saved posts',
  closeLabel: 'Close saved posts',
  unsave: 'Remove from saved',
};

export const toastCopy = {
  announceTrends: 'Topic heat updated',
};

export const activityCopy = {
  risingHeading: 'Live topic board',
  pulseHeading: 'Field activity',
  pulseValue: '131 local observations this session',
  pulseNote:
    'This sparkline and every heat score are generated in your browser for demonstration — nothing here is measured from a real network.',
  viewAll: 'Open full trend board',
  refresh: 'Refresh activity',
  follow: 'Follow',
  following: 'Following',
};

export const youAccount: Account = {
  handle: 'yourpatch',
  name: 'Your Patch Notes',
  seed: 97,
};

export const accounts: Account[] = [
  { handle: 'marshwren', name: 'Lena Marsh', seed: 14 },
  { handle: 'kestrelridge', name: 'Dev Kapoor', seed: 29 },
  { handle: 'nightjarhour', name: 'Noor Haddad', seed: 42 },
  { handle: 'ploverpoint', name: 'Sam Whitfield', seed: 58 },
  { handle: 'eiderdownbay', name: 'Freya Lind', seed: 71 },
  { handle: 'owlwalks', name: 'Mateo Reyes', seed: 86 },
  { handle: 'redpollfield', name: 'Aya Mori', seed: 103 },
];

export const topics: Topic[] = [
  {
    id: 'dawn-chorus',
    title: 'Dawn Chorus',
    hashtag: '#DawnChorus',
    description: 'First light phrasing, overlapping territories and the swell before sunrise.',
    heat: 92,
    postsLabel: '12.8K',
    badge: 'HOT',
    delta: 3,
    followers: 1840,
    related: ['migration-watch', 'owl-identification', 'backyard-feeders'],
  },
  {
    id: 'migration-watch',
    title: 'Migration Watch',
    hashtag: '#MigrationWatch',
    description: 'Coastal counts, overhead passage and night-flight calls logged from headlands.',
    heat: 86,
    postsLabel: '11.4K',
    delta: 2,
    followers: 2310,
    related: ['winter-waders', 'dawn-chorus', 'kingfisher-patch'],
  },
  {
    id: 'kingfisher-patch',
    title: 'Kingfisher Patch',
    hashtag: '#KingfisherPatch',
    description: 'River perches, sluice pools and quiet sessions beside clear, slow water.',
    heat: 79,
    postsLabel: '8.6K',
    delta: 1,
    followers: 1420,
    related: ['dawn-chorus', 'winter-waders', 'migration-watch'],
  },
  {
    id: 'winter-waders',
    title: 'Winter Waders',
    hashtag: '#WinterWaders',
    description: 'High-tide roost counts, estuary channels and waders in low winter light.',
    heat: 72,
    postsLabel: '7.9K',
    badge: 'NEW',
    delta: 4,
    followers: 1180,
    related: ['migration-watch', 'kingfisher-patch', 'dawn-chorus'],
  },
  {
    id: 'backyard-feeders',
    title: 'Backyard Feeders',
    hashtag: '#BackyardBirds',
    description: 'Nyjer tubes, garden hedges and small flocks visiting suburban plots.',
    heat: 64,
    postsLabel: '6.3K',
    delta: -1,
    followers: 1960,
    related: ['dawn-chorus', 'owl-identification', 'winter-waders'],
  },
  {
    id: 'owl-identification',
    title: 'Owl Calls',
    hashtag: '#OwlCalls',
    description: 'Dusk contact calls, territorial hoots and patient, disturbance-free listening.',
    heat: 56,
    postsLabel: '4.7K',
    badge: 'NEW',
    delta: 2,
    followers: 890,
    related: ['dawn-chorus', 'backyard-feeders', 'migration-watch'],
  },
];

export const featuredTopicId = 'dawn-chorus';

const comment = (id: string, authorHandle: string, body: string, time: string): Comment => ({
  id,
  authorHandle,
  body,
  time,
});

export const posts: Post[] = [
  {
    id: 'p1',
    authorHandle: 'marshwren',
    body: '06:40 at the millpond sluice: a kingfisher landed on the willow stub four metres away, bobbed twice and took a minnow on the second dive. That electric blue back in low mist never gets ordinary.',
    topics: ['kingfisher-patch', 'dawn-chorus'],
    likes: 68,
    reposts: 14,
    comments: 6,
    time: '12m',
    ageMinutes: 12,
    artwork: 'kingfisher-perch',
    imageAlt:
      'Illustration of a kingfisher in cobalt, azure and chestnut plumage perched on a diagonal branch above concentric river ripples.',
  },
  {
    id: 'p2',
    authorHandle: 'kestrelridge',
    body: 'Curlew roost count before high tide: 214 birds packed along the inner spit, still settling as water covered the outer channel. Scanned twice from the path with scope on minimum zoom — count stayed at 214 plus three late arrivals over the marsh.',
    topics: ['winter-waders', 'migration-watch'],
    likes: 52,
    reposts: 19,
    comments: 8,
    time: '38m',
    ageMinutes: 38,
    artwork: 'estuary-waders',
    imageAlt:
      'Illustration of curlews with long curved bills standing and reflected in tidal channels between ochre sand flats at golden hour.',
  },
  {
    id: 'p3',
    authorHandle: 'owlwalks',
    repostedBy: 'nightjarhour',
    body: 'Friendly reminder for new owl watchers: skip the pellets-under-roost treasure hunts. A pellet under a tree tells us what was eaten, not where a bird is roosting today, and repeated visits push owls off sheltered daytime perches.',
    topics: ['owl-identification'],
    likes: 94,
    reposts: 37,
    comments: 11,
    time: '52m',
    ageMinutes: 52,
  },
  {
    id: 'p4',
    authorHandle: 'ploverpoint',
    body: 'Night-flight log from the rooftop between 01:10 and 01:40: dozens of redwing contact calls moving south-west, plus two grey geese skeins picking the brighter cloud base low over the bay. Ears ringing, neck stiff, worth every minute.',
    topics: ['migration-watch'],
    likes: 45,
    reposts: 11,
    comments: 5,
    time: '1h',
    ageMinutes: 64,
    artwork: 'migration-sky',
    imageAlt:
      'Illustration of a V-formation of nine migrating geese crossing a deep indigo night sky with a crescent moon, stars and wind contour arrows.',
  },
  {
    id: 'p5',
    authorHandle: 'redpollfield',
    body: 'First redwing of winter underneath the lane hawthorn this morning, flicking leaf litter with a fieldfare twice its confidence. Heard the thin high seep overhead before I saw it drop into the berries.',
    topics: ['migration-watch', 'backyard-feeders'],
    likes: 39,
    reposts: 6,
    comments: 4,
    time: '1h',
    ageMinutes: 78,
  },
  {
    id: 'p6',
    authorHandle: 'nightjarhour',
    body: 'Dawn chorus overlap at 05:52 is wild this week: three blackbirds within earshot, each singing over the last syllable of the neighbour. Left of the footbridge one male held a six-second phrase run without repeating once.',
    topics: ['dawn-chorus'],
    likes: 57,
    reposts: 12,
    comments: 9,
    time: '2h',
    ageMinutes: 96,
    artwork: 'dawn-canopy',
    imageAlt:
      'Illustration of an oak woodland canopy at dawn with apricot sun, horizontal mist bands and three songbird silhouettes on branches.',
  },
  {
    id: 'p7',
    authorHandle: 'kestrelridge',
    body: 'Mystery three-note call in the pine stand solved after ten patient minutes: Crossbill. A party of seven crossed from the older larches giving sharp jip-jip calls, completely different cadence from the distant mistle thrush I first wrote down.',
    topics: ['dawn-chorus', 'migration-watch'],
    likes: 61,
    reposts: 9,
    comments: 13,
    time: '2h',
    ageMinutes: 121,
  },
  {
    id: 'p8',
    authorHandle: 'redpollfield',
    body: 'Counted 18 goldfinches on two nyjer tubes at once — a living golden haze of wing bars. Fresh seed made all the difference after a quiet week; also refilled the water dish while the kettle boiled.',
    topics: ['backyard-feeders'],
    likes: 47,
    reposts: 5,
    comments: 7,
    time: '3h',
    ageMinutes: 168,
  },
  {
    id: 'p9',
    authorHandle: 'eiderdownbay',
    body: 'High-tide etiquette note from the bay hide: if waders stop preening and bunch tightly toward the top of the saltmarsh, something has already spooked them. Keep voices low and give the roost a wide margin along the sea wall.',
    topics: ['winter-waders'],
    likes: 73,
    reposts: 28,
    comments: 6,
    time: '4h',
    ageMinutes: 224,
  },
  {
    id: 'p10',
    authorHandle: 'yourpatch',
    body: 'Two nuthatches working headfirst down the same oak without a quarrel, and a wren scolding my boots from the bramble bank. Patch list is only 19 species so far today, and every one felt like a gift.',
    topics: ['backyard-feeders', 'dawn-chorus'],
    likes: 34,
    reposts: 3,
    comments: 5,
    time: '5h',
    ageMinutes: 290,
  },
  {
    id: 'p11',
    authorHandle: 'owlwalks',
    body: 'Tawny owl duet timing at dusk: female gave the sharp ke-wick about four seconds after the male finished his trembling hoot from the churchyard pines. Recorded from the lane gate on my phone — no playback, no spotlight.',
    topics: ['owl-identification', 'dawn-chorus'],
    likes: 49,
    reposts: 8,
    comments: 6,
    time: '6h',
    ageMinutes: 355,
  },
  {
    id: 'p12',
    authorHandle: 'marshwren',
    body: 'Grey wagtail bobbing on the weir railing and a pair of grey herons arguing over the slow bend below the lock. Please skip call playback along this stretch in spring — riverside territories are close together here.',
    topics: ['kingfisher-patch'],
    likes: 41,
    reposts: 10,
    comments: 4,
    time: '8h',
    ageMinutes: 480,
  },
];

/** Extra seeded field notes that only appear inside a topic conversation. */
export const topicOnlyPosts: Post[] = [
  {
    id: 't1',
    authorHandle: 'nightjarhour',
    body: 'Dawn chorus notebook tip: write down what you hear before lifting the binoculars. Today I logged song thrush (repeated phrases in threes), robin, wren and a distant chiffchaff before I even focused on the canopy.',
    topics: ['dawn-chorus'],
    likes: 38,
    reposts: 7,
    comments: 4,
    time: '28m',
    ageMinutes: 28,
  },
  {
    id: 't2',
    authorHandle: 'ploverpoint',
    body: 'Detail from this morning at the sluice: the piping call came from the upstream alder seconds before the bird streaked past at knee height. Hearing that whistle travel down the river is half the joy.',
    topics: ['kingfisher-patch'],
    likes: 44,
    reposts: 8,
    comments: 5,
    time: '34m',
    ageMinutes: 34,
    artwork: 'kingfisher-perch',
    imageAlt: 'Upper crop showing a kingfisher head, long dagger bill and cobalt wing perched on the willow branch.',
    crop: 'top',
  },
  {
    id: 't3',
    authorHandle: 'redpollfield',
    body: 'Siskin pair turned up with the goldfinches on the nyjer feeder, forked tails and all. Keeping the tubes a little further from the patio glass seems to have cut down on window collisions too.',
    topics: ['backyard-feeders'],
    likes: 31,
    reposts: 4,
    comments: 5,
    time: '48m',
    ageMinutes: 48,
  },
  {
    id: 't4',
    authorHandle: 'owlwalks',
    body: 'Long-eared owl gave a soft, evenly spaced series of hoots across the marsh fringe last night — barely carrying over twenty metres. Sat still until it finished and walked back in the dark. Never use playback to pull an owl closer.',
    topics: ['owl-identification'],
    likes: 56,
    reposts: 12,
    comments: 7,
    time: '1h',
    ageMinutes: 75,
  },
  {
    id: 't5',
    authorHandle: 'eiderdownbay',
    body: 'Sixteen avocets sweeping their upturned bills side to side in the shallow lagoon channel while the curlews slept on the island bank. Wind dropping to almost nothing made the reflections glass-clear.',
    topics: ['winter-waders'],
    likes: 43,
    reposts: 6,
    comments: 3,
    time: '1h',
    ageMinutes: 88,
    artwork: 'estuary-waders',
    imageAlt: 'Lower crop of tidal estuary showing wading shorebird legs, long curved bills and reflections in blue-green water.',
    crop: 'bottom',
  },
  {
    id: 't6',
    authorHandle: 'owlwalks',
    body: 'Heard a distant tawny owl answering itself across a valley — easy to mistake for two birds when the echo arrives a second later. Counting pauses rather than phrases helped separate call from echo.',
    topics: ['owl-identification'],
    likes: 29,
    reposts: 4,
    comments: 4,
    time: '2h',
    ageMinutes: 130,
  },
  {
    id: 't7',
    authorHandle: 'nightjarhour',
    body: 'Low cloud over the bay and a steady trickle of redwing seep calls plus a few thrush-chuck notes around midnight. The migration forecast apps said quiet, yet the sky sounded busy — always trust the ears on the ground.',
    topics: ['migration-watch'],
    likes: 37,
    reposts: 9,
    comments: 6,
    time: '2h',
    ageMinutes: 150,
  },
  {
    id: 't8',
    authorHandle: 'kestrelridge',
    body: 'Great tit tea-cher phrases sounding noticeably flatter in this cold mist, and a coal tit firing rapid high notes from the spruce edge. Twenty minutes with a thermos beats scrolling.',
    topics: ['dawn-chorus', 'backyard-feeders'],
    likes: 36,
    reposts: 5,
    comments: 4,
    time: '22m',
    ageMinutes: 22,
  },
];

export const commentThreads: Record<string, Comment[]> = {
  p1: [
    comment('p1c1', 'ploverpoint', 'That sluice willow is the best perch on the whole stretch. Did it stay after the first fish?', '8m'),
    comment('p1c2', 'marshwren', 'Yes — preened for a full minute on a higher twig, then went upstream toward the bridge.', '5m'),
  ],
  p2: [
    comment('p2c1', 'eiderdownbay', '214 is a strong inner-spit roost this winter. Were any bar-tailed godwits mixed in on the left edge?', '31m'),
    comment('p2c2', 'kestrelridge', 'About forty on the far left, kept separate from the main curlew group in my notes.', '24m'),
  ],
  p3: [
    comment('p3c1', 'nightjarhour', 'Thank you for posting this. A quiet evening walk beats a disturbed roost every time.', '44m'),
    comment('p3c2', 'redpollfield', 'Saving and sharing with our local patch group before the winter owl walks begin.', '36m'),
  ],
  p4: [
    comment('p4c1', 'nightjarhour', 'Those redwing seep calls over rooftops are the best free night shift there is. Low cloud always concentrates them.', '51m'),
    comment('p4c2', 'kestrelridge', 'We had good passage over the ridge around midnight too — mostly south-west.', '42m'),
  ],
  p5: [
    comment('p5c1', 'marshwren', 'The thin seep overhead is always the giveaway before you spot them in the berries.', '1h'),
    comment('p5c2', 'eiderdownbay', 'Hawthorn bushes along our lane are suddenly full of them this week.', '50m'),
  ],
  p6: [
    comment('p6c1', 'redpollfield', 'That six-second run sounds glorious. Blackbirds always make 05:50 feel like a concert hall.', '1h'),
    comment('p6c2', 'owlwalks', 'Do the neighbours ever answer with the same motif back?', '1h'),
  ],
  p7: [
    comment('p7c1', 'ploverpoint', 'Crossbill flight calls really do sound like a three-note bell once you lock onto the rhythm.', '1h'),
    comment('p7c2', 'owlwalks', 'The pine stand by the reservoir had the same party yesterday morning, moving west.', '1h'),
  ],
  p8: [
    comment('p8c1', 'marshwren', 'Fresh nyjer is magic. Mine ignored an old tube for ten days and emptied a fresh one in a morning.', '2h'),
    comment('p8c2', 'yourpatch', 'Adding a water dish next to mine after reading this.', '2h'),
  ],
  p9: [
    comment('p9c1', 'ploverpoint', 'Preening is such a useful calm-behaviour cue. Wish every sea-wall visitor knew that.', '3h'),
    comment('p9c2', 'kestrelridge', 'Sending this note to our estuary volunteer group — gentle wording helps.', '3h'),
  ],
  p10: [
    comment('p10c1', 'redpollfield', 'Nuthatches on the same trunk and no drama — a proper morning on your patch.', '4h'),
    comment('p10c2', 'owlwalks', '19 before lunch is a very respectable patch list.', '4h'),
  ],
  p11: [
    comment('p11c1', 'nightjarhour', 'Four seconds is textbook tawny timing. Recording from the lane gate was the right call.', '5h'),
    comment('p11c2', 'eiderdownbay', 'That ke-wick behind the hoot is my favourite sound after dark.', '5h'),
  ],
  p12: [
    comment('p12c1', 'ploverpoint', 'Grey wagtails on the weir railings are such characters. Appreciate the playback note.', '6h'),
    comment('p12c2', 'kestrelridge', 'Riverside territories are packed along that lock stretch — patience works far better.', '6h'),
  ],
  t1: [
    comment('t1c1', 'kestrelridge', 'Song thrush in threes is the easiest anchor phrase once the chorus gets busy.', '18m'),
    comment('t1c2', 'redpollfield', 'Writing before lifting binoculars is going straight into my field notebook cover.', '12m'),
  ],
  t2: [
    comment('t2c1', 'marshwren', 'Hearing the whistle upstream before seeing the blue streak is pure magic.', '24m'),
    comment('t2c2', 'eiderdownbay', 'Knee height over water explains why they flash past so fast.', '19m'),
  ],
  t3: [
    comment('t3c1', 'owlwalks', 'Siskin forked tails on a feeder are such a treat. Keeping mine clean too.', '33m'),
  ],
  t4: [
    comment('t4c1', 'nightjarhour', 'Soft series at twenty metres is exactly how long-eared owls sound — so easy to walk past.', '1h'),
    comment('t4c2', 'redpollfield', 'Walking back in the dark without playback is real fieldcraft.', '1h'),
  ],
  t5: [
    comment('t5c1', 'ploverpoint', 'Sixteen avocets with glass reflections — that is a postcard morning.', '1h'),
  ],
  t6: [
    comment('t6c1', 'owlwalks', 'Self-duetting against valley echoes fooled me for a whole winter once.', '1h'),
  ],
  t7: [
    comment('t7c1', 'ploverpoint', 'Always trust the ears on the ground — overcast nights move birds we never see.', '1h'),
  ],
  t8: [
    comment('t8c1', 'nightjarhour', 'Coal tit high notes cutting through cold mist is peak winter morning.', '14m'),
  ],
};

/*
 * A deterministic eight-step activity sequence. Each step nudges one to four topics by
 * a few points so Winter Waders climbs, Migration Watch overtakes Dawn Chorus and lower
 * ranks trade places, then the board settles at a stable ranking until refreshed.
 */
export type ActivityStep = Array<{ slug: string; delta: number }>;

export const activitySteps: ActivityStep[] = [
  [
    { slug: 'winter-waders', delta: 4 },
    { slug: 'backyard-feeders', delta: 4 },
    { slug: 'kingfisher-patch', delta: -4 },
    { slug: 'owl-identification', delta: 3 },
  ],
  [
    { slug: 'winter-waders', delta: 4 },
    { slug: 'migration-watch', delta: -2 },
    { slug: 'backyard-feeders', delta: 4 },
  ],
  [
    { slug: 'winter-waders', delta: 4 },
    { slug: 'dawn-chorus', delta: -2 },
    { slug: 'owl-identification', delta: 4 },
    { slug: 'kingfisher-patch', delta: -1 },
  ],
  [
    { slug: 'backyard-feeders', delta: 5 },
    { slug: 'owl-identification', delta: 2 },
    { slug: 'dawn-chorus', delta: -2 },
    { slug: 'migration-watch', delta: -1 },
  ],
  [
    { slug: 'migration-watch', delta: 4 },
    { slug: 'dawn-chorus', delta: -2 },
    { slug: 'winter-waders', delta: 2 },
  ],
  [
    { slug: 'winter-waders', delta: 4 },
    { slug: 'owl-identification', delta: 3 },
    { slug: 'backyard-feeders', delta: 2 },
  ],
  [
    { slug: 'migration-watch', delta: 3 },
    { slug: 'winter-waders', delta: -2 },
    { slug: 'backyard-feeders', delta: 2 },
    { slug: 'owl-identification', delta: 3 },
  ],
  [
    { slug: 'kingfisher-patch', delta: 2 },
    { slug: 'backyard-feeders', delta: -3 },
    { slug: 'dawn-chorus', delta: 1 },
    { slug: 'owl-identification', delta: -1 },
  ],
];

/** Ticks per full sequence — after the last step the board stays stable. */
export const activityStepCount = activitySteps.length;

/** Interval between automatic activity ticks, in milliseconds. */
export const activityIntervalMs = 8000;

/** Fixed series behind the field-activity sparkline; the values sum to the sample label. */
export const pulseSeries = [7, 10, 8, 11, 13, 9, 12, 14, 10, 12, 15, 10];

export function accountByHandle(handle: string): Account | undefined {
  const normalized = handle.replace(/^@/, '').toLowerCase();
  if (youAccount.handle.toLowerCase() === normalized) return youAccount;
  return accounts.find((candidate) => candidate.handle.toLowerCase() === normalized);
}

export function topicById(id: string): Topic | undefined {
  return topics.find((topic) => topic.id === id);
}

export function topicByHashtag(hashtag: string): Topic | undefined {
  const normalized = hashtag.replace(/^#/, '').toLowerCase();
  return topics.find(
    (topic) =>
      topic.hashtag.replace(/^#/, '').toLowerCase() === normalized ||
      topic.title.toLowerCase().replace(/\s+/g, '') === normalized,
  );
}
