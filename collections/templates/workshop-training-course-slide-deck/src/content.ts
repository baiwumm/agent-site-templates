export const brand = {
  pageTitle: 'Reading the Understory — Field Observation Fundamentals | Fernhollow Field School',
  pageDescription:
    'A tactile 12-slide naturalist field-observation course deck by Fernhollow Field School: leaf architecture, track identification, quadrat sampling, phenology wheel, sketching timer and printable handout.',
  schoolName: 'Fernhollow Field School',
  courseTitle: 'Reading the Understory',
  courseSubtitle: 'Field Observation Fundamentals',
  instructorName: 'Wren Halvorsen',
  instructorRole: 'Field Botanist & Educator',
  instructorEmail: 'wren.halvorsen@example.org',
  instructorMailto: 'mailto:wren.halvorsen@example.org',
  schoolUrl: 'https://example.org',
  durationTag: 'Half-day field intensive · 180 minutes',
  totalMinutes: 180,
};

export type SlideKind =
  | 'specimen-cover'
  | 'trail-agenda'
  | 'leaf-key'
  | 'track-quiz'
  | 'quadrat-lab'
  | 'phenology'
  | 'timer'
  | 'lookalikes'
  | 'weather-quiz'
  | 'kit-load'
  | 'field-log'
  | 'closing';

export interface SlideMeta {
  id: string;
  kind: SlideKind;
  number: number;
  shortTitle: string;
  kicker: string;
  title: string;
  groupLabel: string;
  groupIndex: number;
}

export const slides: SlideMeta[] = [
  {
    id: 'specimen-cover',
    kind: 'specimen-cover',
    number: 1,
    shortTitle: 'Specimen Cover',
    kicker: 'Field guide intensive · Plate 01',
    title: 'Reading the Understory',
    groupLabel: 'Basecamp & Trail Ethics',
    groupIndex: 0,
  },
  {
    id: 'trail-agenda',
    kind: 'trail-agenda',
    number: 2,
    shortTitle: 'Field Walk Route',
    kicker: 'Route map · Basecamp module',
    title: 'Field Walk Route & Timing',
    groupLabel: 'Basecamp & Trail Ethics',
    groupIndex: 0,
  },
  {
    id: 'leaf-key',
    kind: 'leaf-key',
    number: 3,
    shortTitle: 'Leaf Architecture',
    kicker: 'Botanical plate · Canopy module',
    title: 'Leaf Architecture & Venation Key',
    groupLabel: 'Reading Leaves & Tracks',
    groupIndex: 1,
  },
  {
    id: 'track-quiz',
    kind: 'track-quiz',
    number: 4,
    shortTitle: 'Track & Sign Quiz',
    kicker: 'Field quiz 01 · Canopy module',
    title: 'Track & Sign Identification',
    groupLabel: 'Reading Leaves & Tracks',
    groupIndex: 1,
  },
  {
    id: 'quadrat-lab',
    kind: 'quadrat-lab',
    number: 5,
    shortTitle: 'Quadrat Sampling',
    kicker: 'Meadow lab · Transect module',
    title: 'Transect Quadrat Survey',
    groupLabel: 'Meadow Sampling & Seasonal Signs',
    groupIndex: 2,
  },
  {
    id: 'phenology',
    kind: 'phenology',
    number: 6,
    shortTitle: 'Phenology Wheel',
    kicker: 'Seasonal signs · Transect module',
    title: 'Phenology Wheel & Two Ways of Looking',
    groupLabel: 'Meadow Sampling & Seasonal Signs',
    groupIndex: 2,
  },
  {
    id: 'timer',
    kind: 'timer',
    number: 7,
    shortTitle: 'Sketching Timer',
    kicker: 'Field practice · Sketching clearing',
    title: 'Timed Field Sketching Breakout',
    groupLabel: 'Meadow Sampling & Seasonal Signs',
    groupIndex: 2,
  },
  {
    id: 'lookalikes',
    kind: 'lookalikes',
    number: 8,
    shortTitle: 'Look-Alike Pairs',
    kicker: 'Identification traps · Transect module',
    title: 'Look-Alike Pairs & Common Traps',
    groupLabel: 'Meadow Sampling & Seasonal Signs',
    groupIndex: 2,
  },
  {
    id: 'weather-quiz',
    kind: 'weather-quiz',
    number: 9,
    shortTitle: 'Creek Sky Quiz',
    kicker: 'Field quiz 02 · Return module',
    title: 'Reading the Sky Before a Creek Crossing',
    groupLabel: 'Sky Sense, Kit & Field Log',
    groupIndex: 3,
  },
  {
    id: 'kit-load',
    kind: 'kit-load',
    number: 10,
    shortTitle: 'Field Kit Load',
    kicker: 'Packing scale · Return module',
    title: 'Field Kit Load Planner',
    groupLabel: 'Sky Sense, Kit & Field Log',
    groupIndex: 3,
  },
  {
    id: 'field-log',
    kind: 'field-log',
    number: 11,
    shortTitle: 'Six-Field Log',
    kicker: 'Notebook spread · Return module',
    title: 'The Six-Field Observation Log',
    groupLabel: 'Sky Sense, Kit & Field Log',
    groupIndex: 3,
  },
  {
    id: 'closing',
    kind: 'closing',
    number: 12,
    shortTitle: 'Closing Pledge',
    kicker: 'Field pledge · Takeaway folio',
    title: 'Take the Notebook Back Outside',
    groupLabel: 'Sky Sense, Kit & Field Log',
    groupIndex: 3,
  },
];

export const learningObjectives = [
  {
    number: '01',
    title: 'Read leaf architecture',
    detail: 'Separate margin, lobing and venation before reaching for a field-guide name.',
  },
  {
    number: '02',
    title: 'Sample without bias',
    detail: 'Compare random, grid and path-edge quadrats on one simulated meadow.',
  },
  {
    number: '03',
    title: 'Sketch to measure',
    detail: 'Use scale bars, counts and habitat lines instead of vague adjectives.',
  },
  {
    number: '04',
    title: 'Observe with care',
    detail: 'Apply field ethics, weather judgement and a six-field notebook habit.',
  },
];

export interface Waypoint {
  id: string;
  number: string;
  title: string;
  minutes: number;
  slideRangeLabel: string;
  firstSlideIndex: number;
  location: string;
  detail: string;
  color: string;
  markerX: number;
  markerY: number;
}

export const waypoints: Waypoint[] = [
  {
    id: 'basecamp',
    number: '01',
    title: 'Basecamp Orientation',
    minutes: 25,
    slideRangeLabel: 'Slides 1–2',
    firstSlideIndex: 0,
    location: 'Trailhead pavilion · north gate',
    detail: 'Learning goals, route map, safety and field ethics briefing.',
    color: '#223A2C',
    markerX: 108,
    markerY: 226,
  },
  {
    id: 'canopy',
    number: '02',
    title: 'Canopy & Leaf Keys',
    minutes: 45,
    slideRangeLabel: 'Slides 3–4',
    firstSlideIndex: 2,
    location: 'Birch–oak understory · post 4',
    detail: 'Leaf margin key, venation patterns and track & sign poll.',
    color: '#3E6B48',
    markerX: 298,
    markerY: 98,
  },
  {
    id: 'transect',
    number: '03',
    title: 'Meadow Transect Lab',
    minutes: 65,
    slideRangeLabel: 'Slides 5–8',
    firstSlideIndex: 4,
    location: 'South meadow quadrats & sketch clearing',
    detail: 'Quadrat sampling lab, phenology wheel, sketch timer, look-alike pairs.',
    color: '#D49B35',
    markerX: 562,
    markerY: 212,
  },
  {
    id: 'synthesis',
    number: '04',
    title: 'Field Notes & Synthesis',
    minutes: 50,
    slideRangeLabel: 'Slides 9–12',
    firstSlideIndex: 8,
    location: 'Creek ford shelter · return porch',
    detail: 'Sky reading quiz, kit load planner, six-field log and pledge.',
    color: '#BE5A3A',
    markerX: 824,
    markerY: 82,
  },
];

export const fieldEthics = [
  {
    title: 'Leave no trace',
    detail: 'Photograph and sketch; never uproot plants or disturb nesting cover.',
  },
  {
    title: 'Never taste unknown plants or fungi',
    detail: 'A single wrong swallow can be dangerous — identification never relies on tasting.',
  },
  {
    title: 'Stay on marked paths',
    detail: 'Step off only at designated transect gates to protect wet soil and ground flora.',
  },
  {
    title: 'Pack out everything',
    detail: 'Carry out litter, fruit skins and old label string. Leave gates as found.',
  },
];

export type LeafKind = 'entire' | 'serrate' | 'lobed' | 'compound' | 'palmate';

export interface LeafSpecimen {
  id: LeafKind;
  label: string;
  plateCode: string;
  example: string;
  latin: string;
  margin: string;
  arrangement: string;
  habitat: string;
  venation: string;
  fieldTip: string;
}

export const leafSpecimens: LeafSpecimen[] = [
  {
    id: 'entire',
    label: 'Entire',
    plateCode: 'LEAF A',
    example: 'European beech',
    latin: 'Fagus sylvatica',
    margin: 'Smooth, unbroken edge with no teeth; softly wavy in full sun.',
    arrangement: 'Alternate along the twig, two-ranked (flat fan spray).',
    habitat: 'Shaded beechwood slopes and well-drained loam ridges.',
    venation: 'Pinnate — one straight midrib with 6–9 pairs of parallel side veins.',
    fieldTip: 'Crush gently and look for silky hairs on young leaves; edge stays smooth even when dried.',
  },
  {
    id: 'serrate',
    label: 'Serrate',
    plateCode: 'LEAF B',
    example: 'Silver birch',
    latin: 'Betula pendula',
    margin: 'Sharp forward-pointing teeth, often double-serrate with tiny teeth on big teeth.',
    arrangement: 'Alternate on slender drooping twigs; triangular-ovate blade.',
    habitat: 'Light woodland edges, heath margins and disturbed mineral soil.',
    venation: 'Pinnate — strong midrib with lateral veins running straight into each major tooth.',
    fieldTip: 'Hold against the sky: birch teeth look like tiny saw cuts, not rounded scallops.',
  },
  {
    id: 'lobed',
    label: 'Lobed',
    plateCode: 'LEAF C',
    example: 'English oak',
    latin: 'Quercus robur',
    margin: 'Deep, rounded pinnate lobes (4–6 pairs) with broad sinuses between them.',
    arrangement: 'Alternate in tight rosette-like clusters near twig tips; very short leaf stalk.',
    habitat: 'Ancient hedgerows, parkland and lowland oak woods on heavy clay.',
    venation: 'Pinnate — lateral veins branch toward each lobe tip and curve inside the sinus.',
    fieldTip: 'Lobes are projections of the blade, not separate leaves — check for a jointed stalk to separate compound leaves.',
  },
  {
    id: 'compound',
    label: 'Pinnately compound',
    plateCode: 'LEAF D',
    example: 'Rowan (mountain ash)',
    latin: 'Sorbus aucuparia',
    margin: 'Each leaflet is sharply toothed along its own edge; 9–15 leaflets per leaf.',
    arrangement: 'Alternate pinnate leaves along the stem — all leaflets share one central rachis.',
    habitat: 'Upland woods, rocky banks and cool glacial ravines.',
    venation: 'Pinnate at two scales: rachis bears leaflet stalks; each leaflet has its own midrib.',
    fieldTip: 'Count the whole leaf at its bud-bearing stalk, never a single leaflet, when comparing leaf counts.',
  },
  {
    id: 'palmate',
    label: 'Palmate',
    plateCode: 'LEAF E',
    example: 'Sycamore maple',
    latin: 'Acer pseudoplatanus',
    margin: 'Five broad pointed lobes radiating like spread fingers, with coarse irregular teeth.',
    arrangement: 'Opposite — two leaves emerge directly across from each other on the twig.',
    habitat: 'Wind-exposed valley woods, ravine slopes and fertile limestone soils.',
    venation: 'Palmate — five main veins originate from a single point at the top of the stalk.',
    fieldTip: 'Five main veins from one point plus opposite twigs points straight to maples.',
  },
];

export interface QuizOption {
  id: 'A' | 'B' | 'C' | 'D';
  label: string;
  latin?: string;
  detail: string;
  feedback: string;
  seedVotes: number;
}

export interface QuizItem {
  id: string;
  question: string;
  contextBadge: string;
  contextLines: string[];
  options: QuizOption[];
  correctOptionId: 'A' | 'B' | 'C' | 'D';
  rationale: string;
  printKey: string;
  tipLine: string;
}

export const trackQuiz: QuizItem = {
  id: 'track-quiz-1',
  contextBadge: 'Track card · Transect post 4',
  contextLines: [
    'Found on damp creek silt beside alder roots',
    'Print 4.5 cm wide · Four oval toe pads + triangular heel pad',
    'No claw marks · One outer-front toe leads slightly ahead',
  ],
  question: 'Which animal most likely left this single front-foot impression?',
  options: [
    {
      id: 'A',
      label: 'Red fox',
      latin: 'Vulpes vulpes',
      detail: 'Dog family · compact oval pad',
      feedback:
        'Red fox prints are narrower and oval, and dog-family claws usually scratch the silt ahead of the toes. Look again at the asymmetric toe lead and absent claws.',
      seedVotes: 23,
    },
    {
      id: 'B',
      label: 'European wildcat',
      latin: 'Felis silvestris',
      detail: 'Cat family · retractile claws',
      feedback:
        'Best fit. Cats keep claws sheathed so prints lack claw marks; the toe pads sit asymmetrically (one leads ahead) over a triangular pad with a lobed rear edge.',
      seedVotes: 39,
    },
    {
      id: 'C',
      label: 'Eurasian otter',
      latin: 'Lutra lutra',
      detail: 'Mustelid · semi-aquatic',
      feedback:
        'Tempting beside a creek, but otters have five toes and webbed feet — their prints show five toe pads and web drag marks between them.',
      seedVotes: 19,
    },
    {
      id: 'D',
      label: 'Raccoon',
      latin: 'Procyon lotor',
      detail: 'Five long toes · hand-like',
      feedback:
        'Raccoon tracks look like tiny human hands: five long spread toes and a long palm pad, never the four-toe pattern seen here.',
      seedVotes: 11,
    },
  ],
  correctOptionId: 'B',
  rationale:
    'Four oval toe pads + zero claw impressions + one toe stepping slightly ahead = a cat, not a dog, otter or raccoon. On soft creek silt a large cat print can splay to 4.5 cm across. Always measure width and length and photograph beside a scale bar.',
  printKey:
    'Answer key — B (European wildcat): four toe pads, retractile claws leave no marks, asymmetric toe lead. Otter and raccoon leave five-toed tracks; foxes are more oval and usually show claw tips.',
  tipLine: 'Track habit: count toe pads first, check for claw marks second, then compare pad shape and width beside a ruler.',
};

export const weatherQuiz: QuizItem = {
  id: 'weather-quiz-2',
  contextBadge: 'Sky log · 14:00 at the creek ford',
  contextLines: [
    'Towering clouds with dark bases and an anvil top at 14:00',
    'Distant thunder heard twice over the western ridge',
    'Creek water already rising ~2 cm in 20 minutes; foam lines forming',
  ],
  question: 'Your group still needs to cross the creek. What is the soundest field decision?',
  options: [
    {
      id: 'A',
      label: 'Cross now quickly before the storm breaks',
      detail: 'Sprint the group across the channel',
      feedback:
        'Rushing a swollen creek is how ankle-deep crossings become knee-deep emergencies. Flash surges arrive minutes after rain over higher catchments.',
      seedVotes: 21,
    },
    {
      id: 'B',
      label: 'Delay crossing and move to high ground',
      detail: 'Leave the channel for a sheltered high bank',
      feedback:
        'Correct. Move away from the watercourse onto high open ground (not under isolated tall trees), wait at least 30 minutes after the last thunder, and reassess water level.',
      seedVotes: 48,
    },
    {
      id: 'C',
      label: 'Shelter under the lone tall pines in the meadow',
      detail: 'Stand close to a single large trunk',
      feedback:
        'Isolated tall trees are prime lightning strike points and falling-limb hazards. Choose low open ground or substantial buildings, never one lone tree.',
      seedVotes: 19,
    },
    {
      id: 'D',
      label: 'Follow the dry streambed downward to find a ford',
      detail: 'Walk inside the channel banks',
      feedback:
        'Streambeds and gullies are flash-flood channels and lightning runoff paths. Never walk inside a drainage channel to outrun a storm.',
      seedVotes: 10,
    },
  ],
  correctOptionId: 'B',
  rationale:
    'Cumulonimbus incus (anvil top) + distant thunder + rising creek = postpone the crossing. Move to elevated, open, non-ridge-crest ground away from isolated trees and water, count 30 minutes after the last thunder, and re-check flow before any crossing.',
  printKey:
    'Answer key — B (Delay crossing and move to high ground): anvil-top cumulonimbus plus rising water means lightning and flash-flood risk. Never shelter in streambeds or under lone trees.',
  tipLine: 'Lightning rule: if you can hear thunder, you are already within striking distance — postpone the crossing immediately.',
};

export interface PhenologyEvent {
  id: string;
  label: string;
  shortLabel: string;
  startMonth: number; // 0 = January
  endMonth: number; // inclusive
  color: string;
  ring: number;
  detail: string;
}

export const months = [
  {
    name: 'January',
    short: 'Jan',
    signs: [
      'Catkins swelling on hazel twigs (still tight grey buds)',
      'Animal tracks crisp on frost and rime along ride edges',
      'Winter bark characters: cherry birch horizontal lenticels, ash black buds',
      'Bracket fungi perennial shelves clearly visible on standing deadwood',
    ],
    prompt: 'Can you identify five winter trees from buds and twigs alone?',
    note: 'Bare-canopy window: silhouette and bark carry the story.',
  },
  {
    name: 'February',
    short: 'Feb',
    signs: [
      'Hazel catkins loosen and shed golden pollen on warm afternoons',
      'Frog spawn clumps appear in sunny, sheltered pond margins',
      'First lesser celandine leaves unfolding from low rosettes',
      'Great spotted woodpecker drumming territorial rolls',
    ],
    prompt: 'Note water temperature or sun exposure beside each frog spawn record.',
    note: 'First amphibian pulses track shallow water warming.',
  },
  {
    name: 'March',
    short: 'Mar',
    signs: [
      'Wood anemone carpets opening on sunny banks',
      'Chiffchaff first song heard along woodland rides',
      'Blackthorn white blossom opening before its leaves',
      'Frog chorus peaks in shallow ponds and ditches',
    ],
    prompt: 'Record whether blackthorn flowers open before or after leaf-out.',
    note: 'Early bloomers hedge bets against late frosts.',
  },
  {
    name: 'April',
    short: 'Apr',
    signs: [
      'Silver birch budburst begins on outer twigs',
      'Willow warbler arrival and descending melodic song in willow scrub',
      'Wood anemone full bloom peak across coppice floors',
      'Blackbird and song thrush nest-building activity',
    ],
    prompt: 'Log first-song date separately from first-sighting date for migrants.',
    note: 'Phenology shifts can be tracked species by species.',
  },
  {
    name: 'May',
    short: 'May',
    signs: [
      'Hawthorn (“May blossom”) white clusters open along hedgerows',
      'Wood anemone seed heads forming in dappled shade',
      'Willow warbler territories active; nest cup woven in low scrub',
      'Tawny owl fledglings calling rasping hunger notes at dusk',
      'Oxeye daisy first flush on un-mown meadow margins',
    ],
    prompt: 'Compare flowering stage of hawthorn on a sunny south hedge vs a shaded north hedge.',
    note: 'Microclimate can shift flowering by one to two weeks within metres.',
  },
  {
    name: 'June',
    short: 'Jun',
    signs: [
      'Oxeye daisy and red clover peak on meadow transects',
      'Elderflower flat cream umbels heavy with scent',
      'Grass tussocks in full seed — quaking grass and meadow foxtail',
      'Willow warbler second broods feeding low in canopy',
    ],
    prompt: 'Run a fixed quadrat count now and repeat in August on the exact same squares.',
    note: 'Midsummer baseline: highest herb-layer cover and light interception.',
  },
  {
    name: 'July',
    short: 'Jul',
    signs: [
      'Rowan berries turning from green to deep orange-red (unripe for birds)',
      'Meadowsweet frothy cream plumes along damp ditch lines',
      'Speckled wood butterflies patrolling dappled woodland rides',
      'Bracket fungi fruiting bodies swelling after warm rain',
    ],
    prompt: 'Note ripeness stage (green / turning / fully coloured) rather than just “berries present”.',
    note: 'Fruit colour stages are reliable food-web phenophases.',
  },
  {
    name: 'August',
    short: 'Aug',
    signs: [
      'Bracket fungi flush on birch stumps after humid spells',
      'Rowan berries fully ripe; thrushes and waxwings visiting',
      'Birch seeds ripening and leaves beginning yellow stippling',
      'Meadow seed heads shattering — good time for seed-dispersal notes',
    ],
    prompt: 'Sketch fungus bracket spacing on a single stump — do not collect or taste.',
    note: 'Fungal flushes follow rain pulses with a delay of days to weeks.',
  },
  {
    name: 'September',
    short: 'Sep',
    signs: [
      'Bracket fungi shelves persistent on standing birch and beech',
      'Rowan berry crops drawn down quickly by migrating thrushes',
      'Field maple and rowan early leaf colour (yellow-orange flush)',
      'House martin and swallow gathering flocks on overhead wires',
    ],
    prompt: 'Estimate remaining berry crop as a rough percentage of August cover.',
    note: 'Fruit removal tracks bird migration pressure.',
  },
  {
    name: 'October',
    short: 'Oct',
    signs: [
      'Bracket fungi still fruiting in mild damp weeks',
      'Sycamore and beech mast / leaf fall thickens woodland floor litter',
      'Ivy flowering — late nectar source for hoverflies and late butterflies',
      'Deer rut calls echoing at dawn and dusk in woodland blocks',
    ],
    prompt: 'Measure leaf litter depth in three fixed quadrats with a steel rule.',
    note: 'Litter depth buffers spring bulb emergence and soil moisture.',
  },
  {
    name: 'November',
    short: 'Nov',
    signs: [
      'Late bracket fungi flushes on rain-soaked logs (fading by month end)',
      'Bare canopy returns rapidly after first hard frosts',
      'Hazel nuts and acorns cached or stripped by jays and squirrels',
      'Migrant thrushes (redwing, fieldfare) active in berry hedgerows',
    ],
    prompt: 'Record first hard frost date and compare canopy openness week by week.',
    note: 'Autumn closes back into twig and bark observation.',
  },
  {
    name: 'December',
    short: 'Dec',
    signs: [
      'Perennial bracket fungi darkening with wet winter weathering',
      'Winter twig buds fully formed: horse chestnut sticky bud, ash black bud',
      'Flocks of long-tailed tits moving along hedge lines',
      'Moss sporophytes swelling on damp shaded banks',
    ],
    prompt: 'Photograph one twig against a plain notebook card for winter bud reference.',
    note: 'Short daylight rewards close-up bud and moss study.',
  },
];

export const phenologyEvents: PhenologyEvent[] = [
  {
    id: 'frog-chorus',
    label: 'Frog chorus',
    shortLabel: 'Frog chorus',
    startMonth: 1,
    endMonth: 3,
    color: '#6E8E5A',
    ring: 0,
    detail: 'Common frog calling and spawning in shallow ponds (Feb–Apr).',
  },
  {
    id: 'wood-anemone',
    label: 'Wood anemone flowering',
    shortLabel: 'Wood anemone',
    startMonth: 2,
    endMonth: 4,
    color: '#D49B35',
    ring: 1,
    detail: 'Wood anemone open bloom in deciduous shade (Mar–May).',
  },
  {
    id: 'birch-budburst',
    label: 'Birch budburst',
    shortLabel: 'Birch budburst',
    startMonth: 3,
    endMonth: 4,
    color: '#3E6B48',
    ring: 2,
    detail: 'Silver birch first leaf-out on outer twigs (Apr–May).',
  },
  {
    id: 'willow-warbler',
    label: 'Willow warbler return',
    shortLabel: 'Willow warbler',
    startMonth: 3,
    endMonth: 6,
    color: '#B88B3A',
    ring: 3,
    detail: 'Spring arrival and singing in willow and birch scrub (Apr–Jul).',
  },
  {
    id: 'rowan-berries',
    label: 'Rowan berry ripening',
    shortLabel: 'Rowan berries',
    startMonth: 6,
    endMonth: 9,
    color: '#BE5A3A',
    ring: 4,
    detail: 'Rowan pomes colouring and ripening for thrushes (Jul–Oct).',
  },
  {
    id: 'bracket-fungi',
    label: 'Bracket fungi flush',
    shortLabel: 'Bracket fungi',
    startMonth: 7,
    endMonth: 10,
    color: '#8C5A3C',
    ring: 5,
    detail: 'Shelf fungi fruiting on deadwood after humid rain (Aug–Nov).',
  },
];

export function isEventActiveInMonth(event: PhenologyEvent, monthIndex: number): boolean {
  return monthIndex >= event.startMonth && monthIndex <= event.endMonth;
}

export interface TimerProtocol {
  minutes: number;
  label: string;
  focusLine: string;
  steps: Array<{ timeLabel: string; title: string; detail: string }>;
}

export const timerProtocols: Record<number, TimerProtocol> = {
  5: {
    minutes: 5,
    label: '5 min',
    focusLine: 'Sprint study: capture gesture and one diagnostic feature — no shading.',
    steps: [
      {
        timeLabel: '0:00–1:30',
        title: 'Gesture contour',
        detail: 'Draw the outer rhythm of leaf, fungus or track in loose single strokes. Do not lift your pencil to correct.',
      },
      {
        timeLabel: '1:30–3:30',
        title: 'One diagnostic mark',
        detail: 'Zoom into a single feature — tooth shape, pore pattern or toe count — and draw it three times larger.',
      },
      {
        timeLabel: '3:30–5:00',
        title: 'Scale bar & three words',
        detail: 'Add a measured scale bar and three measurable words (e.g. 4.5 cm · 4 toes · silt). Pencils down on the bell.',
      },
    ],
  },
  10: {
    minutes: 10,
    label: '10 min',
    focusLine: 'Standard field study: habit sketch, diagnostic inset and habitat line.',
    steps: [
      {
        timeLabel: '0:00–3:00',
        title: 'Habit & proportion',
        detail: 'Block overall proportions with light comparison lines. Measure width-to-height ratio with pencil held at arm’s length.',
      },
      {
        timeLabel: '3:00–7:00',
        title: 'Diagnostic inset + scale bar',
        detail: 'Draw margin or surface detail in a side box. Draw a true-centimetre scale bar using your steel rule.',
      },
      {
        timeLabel: '7:00–10:00',
        title: 'Habitat & uncertainty line',
        detail: 'Write substrate, light exposure and one neighbour species — plus one thing you are still unsure about.',
      },
    ],
  },
  15: {
    minutes: 15,
    label: '15 min',
    focusLine: 'Full specimen account: two views, comparison notes and cross-section detail.',
    steps: [
      {
        timeLabel: '0:00–4:00',
        title: 'Whole-organism habit view',
        detail: 'Sketch full habit (frond, branch or rosette) with light construction geometry and a measured ratio annotation.',
      },
      {
        timeLabel: '4:00–9:00',
        title: 'Two magnified details',
        detail: 'Draw one upper detail and one underside detail (sori, gills, hairs) with magnification noted (e.g. ×2, ×10 lens).',
      },
      {
        timeLabel: '9:00–15:00',
        title: 'Look-alike cross-check',
        detail: 'Sketch the closest look-alike feature beside your drawing, write the distinguishing character, and stamp your confidence.',
      },
    ],
  },
};

export type LookalikeKind = 'umbel' | 'fungus' | 'bryophyte' | 'nettle';

export interface LookalikePair {
  id: string;
  kind: LookalikeKind;
  code: string;
  leftName: string;
  leftLatin: string;
  rightName: string;
  rightLatin: string;
  leftKey: string;
  rightKey: string;
  tell: string;
  safetyRule: string;
  inspectHint: string;
}

export const lookalikePairs: LookalikePair[] = [
  {
    id: 'hemlock-carrot',
    kind: 'umbel',
    code: 'PAIR I',
    leftName: "Queen Anne's lace",
    leftLatin: 'Daucus carota',
    rightName: 'Poison hemlock',
    rightLatin: 'Conium maculatum',
    leftKey: 'Bristly hairy stem, solid inside',
    rightKey: 'Smooth hollow stem with purple blotches',
    tell: 'Run eyes along the bare stem (never taste!): wild carrot has a hairy stem and often one dark floret in the umbel centre; poison hemlock is hairless with irregular purple spots and a musty smell.',
    safetyRule: 'Never eat or bare-hand cut hollow-stemmed umbellifers — hemlock is lethally toxic.',
    inspectHint: 'Look first at stem hairs with a hand lens and note any purple blotches — never handle cut stems bare-handed.',
  },
  {
    id: 'chanterelle',
    kind: 'fungus',
    code: 'PAIR II',
    leftName: 'Chanterelle',
    leftLatin: 'Cantharellus cibarius',
    rightName: 'False chanterelle',
    rightLatin: 'Hygrophoropsis aurantiaca',
    leftKey: 'Blunt, forked ridges running down stem',
    rightKey: 'Thin, crowded, sharp true gills',
    tell: 'Turn the cap over and try to wipe a “gill” with a fingernail: chanterelle ridges are blunt, wavy and fused into the flesh; false chanterelle gills are thin, knife-sharp and peel-like.',
    safetyRule: 'Never eat a wild mushroom on a single feature — verify with a local mycological society.',
    inspectHint: 'Tilt the underside to the light: trace whether the lines fork softly into the stem or stand apart like knife blades.',
  },
  {
    id: 'moss-liverwort',
    kind: 'bryophyte',
    code: 'PAIR III',
    leftName: 'Haircap moss',
    leftLatin: 'Polytrichum commune',
    rightName: 'Common liverwort',
    rightLatin: 'Marchantia polymorpha',
    leftKey: 'Upright stems with tiny spiral leaves',
    rightKey: 'Flat forking green ribbons (thallus)',
    tell: 'Both are non-flowering bryophytes, but mosses grow tiny leaf-like scales around an upright stem, while leafy-looking thallose liverworts are flat, ribbon-like and fork in Y-shapes.',
    safetyRule: 'Observe under a hand lens and leave bryophyte mats rooted — they recover slowly.',
    inspectHint: 'Use a 10× hand lens from above: tiny green stars on upright stems, or flat forking ribbons pressed to the soil?',
  },
  {
    id: 'nettles',
    kind: 'nettle',
    code: 'PAIR IV',
    leftName: 'Stinging nettle',
    leftLatin: 'Urtica dioica',
    rightName: 'White dead-nettle',
    rightLatin: 'Lamium album',
    leftKey: 'Stinging hairs + drooping green flower tassels',
    rightKey: 'No stinging hairs + whorls of white lipped flowers',
    tell: 'Look at the leaf axils and hairs: stinging nettle bears drooping tassels of tiny green flowers plus glassy stinging hairs; white dead-nettle stacks showy two-lipped white flowers in tight whorls.',
    safetyRule: 'Never brush stems with bare skin to “test” for stings — inspect flower shape instead.',
    inspectHint: 'Stand back with a hand lens: drooping green tassels in leaf axils, or showy white flowers stacked in rings?',
  },
];

export type KitGroupId = 'safety' | 'optics' | 'notes';

export interface KitGroup {
  id: KitGroupId;
  title: string;
  subtitle: string;
}

export interface KitItem {
  id: string;
  group: KitGroupId;
  name: string;
  detail: string;
  grams: number;
  safetyCritical: boolean;
  art: 'compass' | 'whistle' | 'aid' | 'binoculars' | 'lens' | 'rule' | 'notebook' | 'pencils' | 'press';
}

export const kitGroups: KitGroup[] = [
  { id: 'safety', title: 'Navigation & safety', subtitle: 'Never optional for off-trail groups' },
  { id: 'optics', title: 'Optics & measurement', subtitle: 'Closer looks and honest scale bars' },
  { id: 'notes', title: 'Notebook & specimen kit', subtitle: 'Paper that survives wet weather' },
];

export const kitItems: KitItem[] = [
  {
    id: 'compass',
    group: 'safety',
    name: 'Baseplate compass',
    detail: 'Sighting mirror + declination scale',
    grams: 45,
    safetyCritical: true,
    art: 'compass',
  },
  {
    id: 'whistle',
    group: 'safety',
    name: 'Emergency whistle',
    detail: 'Pea-less storm whistle on lanyard',
    grams: 12,
    safetyCritical: true,
    art: 'whistle',
  },
  {
    id: 'firstAid',
    group: 'safety',
    name: 'First-aid pouch',
    detail: 'Dressings, blister care, tick card',
    grams: 280,
    safetyCritical: true,
    art: 'aid',
  },
  {
    id: 'binoculars',
    group: 'optics',
    name: 'Binoculars (8×32)',
    detail: 'Roof prism · close focus 2 m',
    grams: 540,
    safetyCritical: false,
    art: 'binoculars',
  },
  {
    id: 'lens',
    group: 'optics',
    name: 'Hand lens (10×)',
    detail: 'Folding brass aplanatic loupe',
    grams: 35,
    safetyCritical: false,
    art: 'lens',
  },
  {
    id: 'rule',
    group: 'optics',
    name: '30 cm steel rule',
    detail: 'Rigid metric rule with cm graduations',
    grams: 60,
    safetyCritical: false,
    art: 'rule',
  },
  {
    id: 'notebook',
    group: 'notes',
    name: 'Waterproof notebook',
    detail: 'Rite-in-rain style synthetic paper',
    grams: 110,
    safetyCritical: false,
    art: 'notebook',
  },
  {
    id: 'pencils',
    group: 'notes',
    name: 'HB pencils ×3',
    detail: 'Graphite works on damp paper; ink skips',
    grams: 18,
    safetyCritical: false,
    art: 'pencils',
  },
  {
    id: 'press',
    group: 'notes',
    name: 'Field plant press',
    detail: 'Birch boards & straps · fallen leaves only',
    grams: 620,
    safetyCritical: false,
    art: 'press',
  },
];

export const defaultPackedIds: string[] = ['compass', 'whistle', 'firstAid', 'binoculars', 'notebook'];

export interface LogField {
  id: string;
  number: string;
  title: string;
  prompt: string;
  examples: string[];
  stampLabel: string;
}

export const logFields: LogField[] = [
  {
    id: 'when',
    number: '01',
    title: 'When & weather',
    prompt: 'Date, exact clock time, recent rain and sky state.',
    examples: ['14:20, 16 May', '16°C · 80% cloud', 'Showers 2 h ago; light SW breeze'],
    stampLabel: 'Context stamped',
  },
  {
    id: 'where',
    number: '02',
    title: 'Where & habitat',
    prompt: 'Spot description, slope, aspect, substrate and light.',
    examples: ['Alder creek bank, north side', 'Gentle N-facing slope · damp silt', 'Shade: dappled, 40% canopy gap'],
    stampLabel: 'Habitat stamped',
  },
  {
    id: 'scale',
    number: '03',
    title: 'Scale & sketch',
    prompt: 'Measured dimensions, magnification and a scale bar.',
    examples: ['Frond length 38 cm', 'Pinnae 7 cm · drawn at ×1/2', 'Scale bar: 5 cm drawn beside'],
    stampLabel: 'Scale stamped',
  },
  {
    id: 'diagnostic',
    number: '04',
    title: 'Diagnostic details',
    prompt: 'Margin, hairs, veins, underside and spore or flower parts.',
    examples: ['Pinnae deeply lobed, serrate edges', 'Rust-brown sori in two rows', 'Midrib pale above, grooved below'],
    stampLabel: 'Details stamped',
  },
  {
    id: 'neighbours',
    number: '05',
    title: 'Behavior & neighbours',
    prompt: 'Growth habit, movement, pollinators and surrounding species.',
    examples: ['Clump-forming from short rhizome', 'Growing with wood anemone & moss', 'Hoverfly visiting underside at 14:26'],
    stampLabel: 'Community stamped',
  },
  {
    id: 'uncertainty',
    number: '06',
    title: 'Uncertainty & next look',
    prompt: 'Confidence level, look-alikes ruled out and what to check next.',
    examples: ['Working name: broad buckler-fern (tentative)', 'Ruled out: male fern (sori round, not kidney)', 'Next: check spore maturity in August'],
    stampLabel: 'Uncertainty stamped',
  },
];

export const observerPledge = 'Record first, pick never; leave every habitat as found.';

export interface FacilitatorNote {
  timingCue: string;
  talkingPoints: string[];
  askGroup: string;
}

export const facilitatorNotes: FacilitatorNote[] = [
  {
    timingCue: 'Suggested: 6 min of Basecamp block',
    talkingPoints: [
      'Welcome learners with the specimen sheet visual — today is about slowing down, not memorising Latin names.',
      'Walk through the four specimen-card objectives and stress that botanical names come after field characters.',
      'Remind everyone that all plants and fungi in demos are illustrated, and real collecting follows strict local rules.',
    ],
    askGroup: '“When you last looked closely at a wild plant, what made you stop looking?”',
  },
  {
    timingCue: 'Suggested: 19 min (complete Basecamp 25m block)',
    talkingPoints: [
      'Trace the four waypoints on the trail map — 25 + 45 + 65 + 50 minutes totals 180 minutes and maps cleanly to slides 1–12.',
      'Click waypoint markers to preview jumps, then return here (or press 2 / click tab 02) so learners see the rhythm.',
      'Read all four field ethics rules aloud — especially “never taste unknown plants or fungi” and staying on marked paths.',
    ],
    askGroup: '“Which rule protects the habitat, and which one protects you most directly?”',
  },
  {
    timingCue: 'Suggested: 24 min of Canopy & Leaf Keys',
    talkingPoints: [
      'Select Entire first, toggle the venation overlay, then walk left-to-right through Serrate, Lobed, Pinnately compound and Palmate.',
      'On Pinnately compound, emphasise counting leaves from the bud-bearing stalk — rowan leaflets are not separate leaves.',
      'On Palmate, point to five main veins from one point and mention opposite leaf arrangement in maples.',
    ],
    askGroup: '“Hold your notebook edge toward the window: is this margin smooth like beech or toothed like birch?”',
  },
  {
    timingCue: 'Suggested: 21 min (close Canopy block at 45m)',
    talkingPoints: [
      'Give the group 60 silent seconds with the mud impression before letting anyone click a poll option.',
      'Ask learners who chose otter or raccoon to count toes on the drawing — five toes immediately rules them out.',
      'Reveal the field key and explain claw sheathing in cats plus how soft silt splays paw width.',
    ],
    askGroup: '“Why can soft mud make a small animal’s track look wider — and why should you measure beside a ruler?”',
  },
  {
    timingCue: 'Suggested: 26 min of Meadow Transect Lab',
    talkingPoints: [
      'State clearly that this is a classroom teaching model with a fixed simulated meadow, not real field data.',
      'Start on Random points at 6 quadrats, then click 12 and 24 to watch the 95% whisker narrow around the true mean tick.',
      'Switch to Systematic grid to show balanced spatial coverage, then Path-edge biased: narrow whiskers, yet the true mean sits outside!',
    ],
    askGroup: '“If a biased survey has a tiny margin of error, is it precise, accurate, or both?”',
  },
  {
    timingCue: 'Suggested: 16 min (cumulative ~42 min of 65m block)',
    talkingPoints: [
      'Default month is May — click through Feb–Mar for frog chorus and October for bracket fungi to show the wheel lighting up.',
      'Explain that phenology is about local first dates and stages, not fixed calendar promises — microclimates shift timing.',
      'Contrast the two notebook pages: the quick glance cannot be checked next month; the structured note can be repeated.',
    ],
    askGroup: '“What single measurement would turn “some yellow flowers” into a repeatable record?”',
  },
  {
    timingCue: 'Suggested: 12 min of Meadow Transect Lab',
    talkingPoints: [
      'Choose 10 min as the default protocol; offer 5 min for a warm-up or 15 min for a full specimen study.',
      'While the timer runs, learners can open Facilitator notes (N) or stay on this slide — the clock keeps running across slides.',
      'Remind them: no erasers for the first half, always draw a scale bar, and write one uncertainty line before pencils down.',
    ],
    askGroup: '“At the bell, trade notebooks and try to find one measurement you can verify.”',
  },
  {
    timingCue: 'Suggested: 11 min (close 65m Transect block)',
    talkingPoints: [
      'All four pairs begin with both silhouettes and names visible — ask groups to call out differences before clicking Reveal the tell.',
      'Poison hemlock vs wild carrot is a never-taste, never-bare-hand-cut rule; chanterelle vs false chanterelle is never eat on one feature.',
      'Close the loop: every safety rule on these cards says “use structure and context, never a single shortcut”.',
    ],
    askGroup: '“Which tell on your pair could you still check in fading light without picking the specimen?”',
  },
  {
    timingCue: 'Suggested: 16 min of Field Notes & Synthesis',
    talkingPoints: [
      'Point to the anvil-shaped cumulonimbus cross-section: anvil means a storm top pushing into stable upper air — severe convection.',
      'Let the group vote before revealing; discuss why option C (lone pines) and option D (dry streambed) feel safe but are traps.',
      'Reinforce the 30-minute rule after last thunder and keeping clear of water and drainage channels.',
    ],
    askGroup: '“What would make you turn around before you can even see lightning?”',
  },
  {
    timingCue: 'Suggested: 11 min (cumulative ~27 min of 50m block)',
    talkingPoints: [
      'Start with the default five items (0.99 kg Day-standard) — compass, whistle, first aid, binoculars and notebook.',
      'Uncheck the whistle or first-aid pouch to trigger the safety warning — talk through why safety weight is non-negotiable.',
      'Add binoculars, press and notebook combinations to push the hanging spring scale into Heavy haul and ask what to leave for a short walk.',
    ],
    askGroup: '“Which 540 grams could you swap for a second water bottle on a hot day?”',
  },
  {
    timingCue: 'Suggested: 8 min (cumulative ~35 min of 50m block)',
    talkingPoints: [
      'The spread models a two-page waterproof notebook layout — click cards to stamp habits your group has practised today.',
      'Field 06 (Uncertainty & next look) is the rarest habit: good observers write “not sure — check spores in August” instead of forcing a name.',
      'Read the Observer’s pledge together at the bottom of the spread.',
    ],
    askGroup: '“Which of the six fields do you skip most often when you are excited by a find?”',
  },
  {
    timingCue: 'Suggested: 15 min (complete 180-minute intensive)',
    talkingPoints: [
      'Summarise the three takeaway lines and the observer’s pledge — leave every habitat as found.',
      'Open the field journal starter modal and show the species account template, quadrat log table and five weekend missions.',
      'Invite learners to print the 16:9 field handout PDF and keep it with their notebook (answer keys print automatically).',
    ],
    askGroup: '“Which weekend mission will you commit to doing within seven days?”',
  },
];

export const journalStarterMarkdown = `# Reading the Understory — Field Journal Starter

Fernhollow Field School · Instructor: Wren Halvorsen (Field Botanist & Educator)
Contact: wren.halvorsen@example.org · Field school website (placeholder): https://example.org

> Observer's pledge: Record first, pick never; leave every habitat as found.
> All species accounts here are personal observation records. Never taste unknown plants or fungi.

---

## 1. Species Account Card Template

- Date & clock time:
- Weather & temperature (and rain in last 24 h):
- Location & habitat (soil, slope, aspect, light):
- Neighbouring species (2–3 within 2 m):
- Habit & size (height / spread in cm):
- Leaf arrangement (alternate / opposite / whorled / basal):
- Leaf margin (entire / serrate / lobed / compound):
- Venation (pinnate / palmate / parallel):
- Flowers / fruits / spore structures:
- Surface & stem characters (hairs, thorns, colour, shape):
- Scale bar drawn (e.g. 5 cm) & magnification (e.g. x1, x10 lens):
- Sketch box:
  \`\`\`
  [ draw habit view here — leave space for a scale bar ]
  \`\`\`
- Closest look-alike & feature that separates them:
- Working name & confidence (low / medium / high):
- Next look (what would confirm or change this ID?):

---

## 2. 1 m × 1 m Quadrat Log Table

Plot size: 20 m × 20 m meadow (400 m²). Record method used so bias can be discussed.

- Sampling method (random points / systematic grid / path-edge): ______________
- Number of quadrats: ______

| Quadrat # | Method position (m x, y) | Daisy heads counted | Clover cover (%) | Grass tussocks | Soil moisture (dry/moist/wet) | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 1 |  |  |  |  |  |  |
| 2 |  |  |  |  |  |  |
| 3 |  |  |  |  |  |  |
| 4 |  |  |  |  |  |  |
| 5 |  |  |  |  |  |  |
| 6 |  |  |  |  |  |  |

- Mean daisies per m² = total daisy heads / number of quadrats = ______
- Compare with a second method on the same day. Which method is most vulnerable to bias?

---

## 3. Five Weekend Observation Missions

1. Twenty-minute sit-spot: Sit within 3 m of one shrub or tree for 20 minutes without touching anything. Record 3 visitors (insects, birds, wind events) with exact times and one full-page habit sketch with a scale bar.
2. Path-edge vs interior quadrat: Drop ten 1 m × 1 m quadrats beside a footpath and ten random quadrats deeper in the same meadow. Compare daisy counts and note how trampling changes the plant community.
3. Five-margin walk: On marked paths only, find and sketch five leaves showing entire, serrate, lobed, pinnately compound and palmate architecture. Note leaf arrangement on each twig.
4. Two-way phenology check: Choose one local phenology sign (budburst, flowering, fruit ripening, fungi flush, migrant song) and record its stage plus habitat light exposure. Return one week later and log what changed.
5. After-rain return: Visit the same spot once in dry weather and once 2 hours after rain. Log three measurable changes (scent, leaf posture, water droplets on hairs, slug/snail activity, bird song).

---

## 4. Safety & Ethics Reminders

- Never taste, chew or lick any unknown plant, berry, sap or fungus.
- Never eat wild fungi based on a single field mark; only eat mushrooms verified by qualified local experts.
- Do not cut or handle hollow-stemmed umbellifers bare-handed (poison hemlock and giant hogweed are dangerous).
- Never cross a swollen or fast-rising creek during storm buildup. Move to high ground away from streambeds and lone trees, and wait 30 minutes after the last thunder.
- Stay on marked paths unless using a designated transect area. Never uproot wild plants; only press fallen leaves or common non-protected material where local rules explicitly allow.
- Carry a whistle, first-aid kit, water and navigation aid; tell someone your route and expected return time.
`;
