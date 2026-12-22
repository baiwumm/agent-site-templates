/*
 * Every brand value, label, account, post, comment, topic and count lives here so the
 * sample world can be swapped for another subject without touching components.
 * All people, posts, counts and heat scores are fictional sample data.
 */

export type ArtworkId = 'starter-shelf' | 'oven-map' | 'night-bake' | 'ferment-bench';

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
  /** Sample post volume label, e.g. '15.2K'. */
  postsLabel: string;
  badge?: 'HOT' | 'NEW';
  /** Rank delta shown before the simulation runs. */
  delta: number;
  followers: number;
  related: string[];
};

export const brand = {
  name: 'Proofpost',
  /** Lowercase slug drives the wordmark context and the localStorage namespace. */
  slug: 'proofpost',
  communityTopic: 'home baking and wild fermentation',
  audience: 'home bakers, sourdough keepers, and fermentation tinkerers',
  pageTitle: 'Proofpost — a sample microblog for home bakers',
  pageDescription:
    'A fictional local-first microblog where home bakers scan rising conversations, publish short posts, and follow trend heat.',
  composerPrompt: "What's rising in your kitchen today?",
  fictionNote: 'Fictional people, posts, and counts · Local demo',
  simulationLabel: 'Local live simulation',
  tagline: 'Made for slow bakes and small discoveries.',
};

export const navigation = {
  home: { label: 'Home', href: './index.html' },
  trends: { label: 'Trends', href: './index.html#/trends' },
  featuredTopic: { label: 'Sourdough Starters', href: './index.html#/topic' },
};

export const homeIntro = {
  eyebrow: 'YOUR COMMUNITY',
  heading: 'Short notes from slow kitchens.',
  support: 'Posts and rising ideas from home bakers, sourdough keepers, and fermentation tinkerers.',
};

export const trendsIntro = {
  eyebrow: 'DISCOVER',
  heading: "Tonight's rising conversations.",
  support: 'A browser-generated ranking of fictional conversations across home baking and wild fermentation.',
  legendTitle: 'How heat works',
  legend:
    'Heat combines sample post velocity and discussion depth; it is not real network data.',
};

export const trendsFooter = {
  localNote: 'Activity stays in this browser',
  leadingLink: { label: 'Read the leading conversation', href: './index.html#/topic' },
};

export const heatBoardCopy = {
  heading: 'Heat by topic',
  biggestMover: 'Biggest mover',
  newest: 'Newest',
};

export const topicPageCopy = {
  backLabel: 'All trends',
  eyebrow: 'LEADING CONVERSATION',
  composerPlaceholder: 'Add to this conversation…',
  resultCountTemplate: (count: number) => `${count} sample ${count === 1 ? 'post' : 'posts'}`,
  aboutHeading: 'About this trend',
  relatedHeading: 'Related conversations',
  followersLabel: 'fictional followers',
  postsLabel: 'sample posts',
  heatLabel: 'Heat',
  follow: 'Follow topic',
  following: 'Following',
};

export const composerCopy = {
  addFeatured: 'Add #SourdoughStarters',
  image: 'Image',
  post: 'Post',
  removeImage: 'Remove image',
  imageAltLabel: 'Describe the image for screen readers',
  imageAltPlaceholder: 'A jar of starter on a sunny shelf…',
  limit: 280,
  warnAt: 260,
  tooLargeError: 'That image is over 1 MB. Pick a smaller file.',
  typeError: 'Only PNG, JPEG, or WebP images work here.',
  imageTooBig: 'Image over 1 MB',
  publishToast: 'Post added to your local feed',
  shareToast: 'Post link copied to clipboard',
  shareFailedToast: 'Could not copy the link — select the address bar instead',
};

export const searchCopy = {
  placeholder: 'Search posts and topics',
  clearLabel: 'Clear search',
  openLabel: 'Search',
  closeLabel: 'Close search',
  shortcutHint: 'Press / to search',
  resultsHeading: 'Results',
  postsLabel: (count: number) => `${count} ${count === 1 ? 'post' : 'posts'}`,
  topicsLabel: (count: number) => `${count} ${count === 1 ? 'topic' : 'topics'}`,
  empty: 'Nothing in the sample world matches that yet.',
};

export const drawerCopy = {
  title: 'Saved for slow days.',
  subtitle: 'Your bookmarks stay in this browser.',
  countTemplate: (count: number) => `${count} saved ${count === 1 ? 'post' : 'posts'}`,
  emptyTitle: 'Nothing on the shelf yet.',
  empty: 'Tap the bookmark on any post and it will keep here between visits.',
  backLabel: 'Back to the timeline',
  openLabel: 'Saved posts',
  closeLabel: 'Close saved posts',
  unsave: 'Remove from saved',
};

export const toastCopy = {
  announceTrends: 'Trend activity updated',
};

export const activityCopy = {
  risingHeading: 'Rising now',
  pulseHeading: 'Community pulse',
  pulseValue: '112 local interactions this session',
  pulseNote:
    'This sparkline and every heat score are generated in your browser for demonstration — nothing here is measured from a real network.',
  viewAll: 'View all trends',
  refresh: 'Refresh activity',
  follow: 'Follow',
  following: 'Following',
};

export const youAccount: Account = {
  handle: '@you',
  name: 'You',
  seed: 97,
};

export const accounts: Account[] = [
  { handle: '@marisolvga', name: 'Marisol Vega', seed: 3 },
  { handle: '@deshawnproofs', name: 'Deshawn Cole', seed: 11 },
  { handle: '@ingridnoknead', name: 'Ingrid Halvorsen', seed: 19 },
  { handle: '@rosabakeslate', name: 'Rosa Marin', seed: 27 },
  { handle: '@kenjimills', name: 'Kenji Oda', seed: 35 },
  { handle: '@naomiferments', name: 'Naomi Okafor', seed: 43 },
  { handle: '@felixcollects', name: 'Felix Arnt', seed: 51 },
  { handle: '@petrastarts', name: 'Petra Lindqvist', seed: 59 },
  { handle: '@omaraboveoven', name: 'Omar Haddad', seed: 67 },
  { handle: '@anaruizbakes', name: 'Ana Ruiz', seed: 75 },
  { handle: '@tomasbeckbakes', name: 'Tomás Beck', seed: 83 },
  { handle: '@wrenwildyeast', name: 'Wren Delacroix', seed: 91 },
];

export const topics: Topic[] = [
  {
    id: 'sourdough-starters',
    title: 'Sourdough Starters',
    hashtag: '#SourdoughStarters',
    description: 'Feeding ratios, cold-stall rescues, and the small rituals that keep a culture alive.',
    heat: 92,
    postsLabel: '15.2K',
    badge: 'HOT',
    delta: 3,
    followers: 1690,
    related: ['fermentation-lab', 'no-knead-notes', 'wild-yeasts'],
  },
  {
    id: 'wild-yeasts',
    title: 'Wild Yeasts',
    hashtag: '#WildYeasts',
    description: 'Captures, lab jars, and the mystery microbes that shape every bake.',
    heat: 85,
    postsLabel: '11.6K',
    delta: 1,
    followers: 1240,
    related: ['sourdough-starters', 'fermentation-lab', 'crumb-structure'],
  },
  {
    id: 'no-knead-notes',
    title: 'No-Knead Notes',
    hashtag: '#NoKneadNotes',
    description: 'Long rests, gentle folds, and recipes that forgive a busy week.',
    heat: 78,
    postsLabel: '9.1K',
    badge: 'NEW',
    delta: 4,
    followers: 980,
    related: ['sourdough-starters', 'crumb-structure', 'oven-diaries'],
  },
  {
    id: 'oven-diaries',
    title: 'Oven Diaries',
    hashtag: '#OvenDiaries',
    description: 'Bake logs from deck ovens, dutch ovens, and the firehouse across the street.',
    heat: 71,
    postsLabel: '7.4K',
    delta: -1,
    followers: 1110,
    related: ['crumb-structure', 'no-knead-notes', 'sourdough-starters'],
  },
  {
    id: 'fermentation-lab',
    title: 'Fermentation Lab',
    hashtag: '#FermentationLab',
    description: 'Crocks, brines, and patient experiments measured in days, not minutes.',
    heat: 64,
    postsLabel: '6.2K',
    delta: 2,
    followers: 860,
    related: ['wild-yeasts', 'sourdough-starters', 'no-knead-notes'],
  },
  {
    id: 'crumb-structure',
    title: 'Crumb Structure',
    hashtag: '#CrumbStructure',
    description: 'Open-crumb chasers comparing holes, hydration, and honest failures.',
    heat: 57,
    postsLabel: '4.8K',
    badge: 'NEW',
    delta: 2,
    followers: 720,
    related: ['oven-diaries', 'no-knead-notes', 'wild-yeasts'],
  },
];

export const featuredTopicId = topics[0].id;

const comment = (id: string, authorHandle: string, body: string, time: string): Comment => ({
  id,
  authorHandle,
  body,
  time,
});

export const posts: Post[] = [
  {
    id: 'p1',
    authorHandle: '@marisolvga',
    body: 'The rye starter from our neighbors came back from its cold stall and is doubling in six hours again. Three jars now share the shelf, oldest to newest. #SourdoughStarters',
    topics: ['sourdough-starters'],
    likes: 31,
    reposts: 7,
    comments: 5,
    time: '8m',
    ageMinutes: 8,
    artwork: 'starter-shelf',
    imageAlt: 'Illustration of three glass starter jars on a wooden shelf, bubbles rising toward a warm window.',
  },
  {
    id: 'p2',
    authorHandle: '@deshawnproofs',
    body: 'I mapped every community oven within a twenty-minute walk of the co-op. The firehouse oven wins on crust, the library deck wins on schedule. #OvenDiaries',
    topics: ['oven-diaries'],
    likes: 27,
    reposts: 9,
    comments: 8,
    time: '21m',
    ageMinutes: 21,
    artwork: 'oven-map',
    imageAlt: 'Illustration of an abstract neighborhood map with streets, a walking path, and circular oven markers.',
  },
  {
    id: 'p3',
    authorHandle: '@ingridnoknead',
    body: 'Small victory: the tool library added a starter-lending drawer. Take a spoon of an established culture, leave a note on its temperament, return what you can. #NoKneadNotes',
    topics: ['no-knead-notes'],
    likes: 44,
    reposts: 10,
    comments: 12,
    time: '36m',
    ageMinutes: 36,
  },
  {
    id: 'p4',
    authorHandle: '@kenjimills',
    repostedBy: '@rosabakeslate',
    body: "Three loaves into tonight's bake and the oven window finally shows the curling bloom we chased all winter. The best bread happens after dark. #OvenDiaries",
    topics: ['oven-diaries'],
    likes: 29,
    reposts: 12,
    comments: 6,
    time: '48m',
    ageMinutes: 48,
    artwork: 'night-bake',
    imageAlt: 'Illustration of a kitchen at dusk with a glowing oven, a peel with loaves, and a deep ink sky outside.',
  },
  {
    id: 'p5',
    authorHandle: '@naomiferments',
    body: 'Week three of the crock trial: the brine runs clear and the fizz holds steady at day five. The jar with the oak lid outperforms the plastic one by a full day. #FermentationLab',
    topics: ['fermentation-lab'],
    likes: 41,
    reposts: 6,
    comments: 9,
    time: '1h',
    ageMinutes: 60,
    artwork: 'ferment-bench',
    imageAlt: 'Illustration of a cutaway fermentation crock with brine layers, a stone weight, and measured bubbles.',
  },
  {
    id: 'p6',
    authorHandle: '@felixcollects',
    body: 'What is one bake you would teach a beginner on a single page? I am collecting answers for a hand-stitched community recipe zine. #CrumbStructure',
    topics: ['crumb-structure'],
    likes: 33,
    reposts: 4,
    comments: 14,
    time: '2h',
    ageMinutes: 120,
  },
];

/** Extra seeded posts that only appear inside a topic conversation. */
export const topicOnlyPosts: Post[] = [
  {
    id: 't1',
    authorHandle: '@petrastarts',
    body: 'A shallow proofing crate, two folds an hour, and a starter that does not mind a cold kitchen. My smallest shelf batch is finally reliable. #SourdoughStarters',
    topics: ['sourdough-starters'],
    likes: 26,
    reposts: 5,
    comments: 6,
    time: '52m',
    ageMinutes: 52,
    artwork: 'starter-shelf',
    imageAlt: 'Close crop of the top starter jar with bubbles reaching toward the window light.',
    crop: 'top',
  },
  {
    id: 't2',
    authorHandle: '@omaraboveoven',
    body: 'Switched the last ten minutes to convection and the ear finally stands. The crust blistered exactly where the steam pooled. #SourdoughStarters',
    topics: ['sourdough-starters'],
    likes: 22,
    reposts: 4,
    comments: 3,
    time: '2h',
    ageMinutes: 118,
    artwork: 'starter-shelf',
    imageAlt: 'Close crop of the lowest starter jar resting on the shelf boards.',
    crop: 'bottom',
  },
];

export const commentThreads: Record<string, Comment[]> = {
  p1: [
    comment('p1c1', '@anaruizbakes', 'Six hours is quick for an all-rye feed. Are you keeping it by the window or on a heat mat?', '4m'),
    comment('p1c2', '@tomasbeckbakes', 'Three generations on one shelf is a proper lineage. Save me a spoonful for the drawer.', '6m'),
  ],
  p2: [
    comment('p2c1', '@wrenwildyeast', 'The firehouse oven schedule is public now? Last spring it was word-of-mouth only.', '9m'),
    comment('p2c2', '@anaruizbakes', 'Adding the library deck to my Saturday loop. Crust beats convenience, mostly.', '14m'),
  ],
  p3: [
    comment('p3c1', '@petrastarts', 'Lending-drawer etiquette should be a pinned post. I would read that twice.', '20m'),
    comment('p3c2', '@omaraboveoven', 'Took a rye spoon last month and left a note. It is thriving on the top shelf.', '25m'),
  ],
  p4: [
    comment('p4c1', '@deshawnproofs', 'That oven glow at hour three is unbeatable. What temperature are you pulling at?', '30m'),
    comment('p4c2', '@naomiferments', 'Saving this for my next late shift. The curling bloom is worth losing sleep over.', '38m'),
  ],
  p5: [
    comment('p5c1', '@ingridnoknead', 'The oak lid drinking the brine splash explains a lot. My plastic one never settles.', '42m'),
    comment('p5c2', '@felixcollects', 'Day-five fizz should be on a poster. Salt percentage by weight?', '48m'),
  ],
  p6: [
    comment('p6c1', '@anaruizbakes', 'One page: the fold, the wait, the score. Everything else is garnish.', '1h'),
    comment('p6c2', '@wrenwildyeast', 'A hand-stitched zine deserves a hand-drawn crumb diagram. Volunteering.', '1h'),
  ],
  t1: [
    comment('t1c1', '@marisolvga', 'Cold kitchens make patient starters. Two folds an hour is the discipline I needed.', '31m'),
    comment('t1c2', '@tomasbeckbakes', 'A proofing crate on a shelf is the whole aesthetic. What wood is that?', '40m'),
  ],
  t2: [
    comment('t2c1', '@rosabakeslate', 'Steam pooling under the ear is the detail most of us miss. Well spotted.', '1h'),
    comment('t2c2', '@kenjimills', 'Convection for the last ten is how my aunt finishes hers. Keeps the blisters honest.', '1h'),
  ],
};

/*
 * A deterministic eight-step activity sequence. Each step nudges one to three topics by
 * one to three points; by step seven Crumb Structure overtakes Fermentation Lab, and the
 * board settles at a stable ranking instead of running forever.
 */
export type ActivityStep = Array<{ slug: string; delta: number }>;

export const activitySteps: ActivityStep[] = [
  [
    { slug: 'sourdough-starters', delta: 1 },
    { slug: 'fermentation-lab', delta: 2 },
  ],
  [
    { slug: 'no-knead-notes', delta: 2 },
    { slug: 'oven-diaries', delta: 1 },
    { slug: 'crumb-structure', delta: 2 },
  ],
  [
    { slug: 'wild-yeasts', delta: 3 },
    { slug: 'fermentation-lab', delta: -1 },
  ],
  [
    { slug: 'sourdough-starters', delta: 2 },
    { slug: 'crumb-structure', delta: 1 },
  ],
  [
    { slug: 'oven-diaries', delta: 3 },
    { slug: 'fermentation-lab', delta: 1 },
    { slug: 'wild-yeasts', delta: 1 },
  ],
  [
    { slug: 'fermentation-lab', delta: -3 },
    { slug: 'crumb-structure', delta: 3 },
    { slug: 'sourdough-starters', delta: -1 },
  ],
  [
    { slug: 'no-knead-notes', delta: 2 },
    { slug: 'oven-diaries', delta: 1 },
    { slug: 'fermentation-lab', delta: -1 },
    { slug: 'crumb-structure', delta: 1 },
  ],
  [
    { slug: 'sourdough-starters', delta: 1 },
    { slug: 'wild-yeasts', delta: 1 },
    { slug: 'crumb-structure', delta: 1 },
  ],
];

/** Ticks per full sequence — after the last step the board stays stable. */
export const activityStepCount = activitySteps.length;

/** Interval between automatic activity ticks, in milliseconds. */
export const activityIntervalMs = 8000;

/** Fixed series behind the community-pulse sparkline; the values sum to the sample label. */
export const pulseSeries = [6, 8, 5, 9, 12, 7, 10, 13, 8, 11, 14, 9];

export const footerCredit = {
  label: 'Template by VibeFather',
  href: 'https://vibefather.ai/t/trending-topics-microblog',
};

export function accountByHandle(handle: string): Account | undefined {
  if (handle === youAccount.handle) return youAccount;
  return accounts.find((candidate) => candidate.handle === handle);
}

export function topicById(id: string): Topic | undefined {
  return topics.find((topic) => topic.id === id);
}

export function topicByHashtag(hashtag: string): Topic | undefined {
  const normalized = hashtag.replace(/^#/, '').toLowerCase();
  return topics.find((topic) => topic.title.toLowerCase().replace(/\s+/g, '') === normalized);
}
