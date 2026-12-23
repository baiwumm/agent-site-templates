/**
 * Single source of truth for the SystemsGuild workshop deck.
 *
 * Every visible label, slide definition, quiz option & explanation, simulator
 * physics constant & function, breakout prompt and instructor note lives here.
 * Swap the values in `brand` (and rewrite copy below if the course changes)
 * without touching any component.
 *
 * Pure TypeScript only (no React / CSS imports) so vite.config.ts can import it.
 */

export const brand = {
  brandName: 'SystemsGuild',
  brandMark: 'S',
  brandDescriptor: 'Fictional engineering workshop collective',
  courseTitle: 'Resilient APIs & Distributed Reliability',
  instructor: 'Priya Nair · Principal Engineer',
  instructorName: 'Priya Nair',
  instructorRole: 'Principal Engineer',
  contactEmail: 'workshops@systemsguild.example',
  pageTitle: 'SystemsGuild — Resilient APIs & Distributed Reliability Workshop',
  pageDescription:
    'A hands-on 12-slide engineering workshop deck with live knowledge checks, an architecture trade-off simulator, a breakout countdown timer, instructor notes and a printable 16:9 PDF handout.',
} as const;

export interface FacilitationNote {
  suggestedMin: number;
  windowLabel: string;
  keyMessage: string;
  talkingPoints: string[];
  askRoom: string;
  watchFor: string;
}

export interface SlideMeta {
  id: string;
  number: string;
  shortTitle: string;
  kicker: string;
  title: string;
  lead?: string;
  badge?: string;
  badgeTone?: 'indigo' | 'amber' | 'emerald';
  kind: 'cover' | 'agenda' | 'diagram' | 'poll' | 'sequence' | 'simulator' | 'timer' | 'cards' | 'matrix' | 'checklist' | 'closing';
  facilitation: FacilitationNote;
}

export const agendaModules = [
  {
    id: 'foundations',
    code: '01',
    title: 'Foundations',
    durationMin: 45,
    startMin: 0,
    timeWindow: '00:00–00:45',
    slideRange: 'Slides 01–04',
    startSlideIndex: 0,
    focus: ['Request lifecycle & deadlines', 'Retry storms, backoff & jitter', 'Live knowledge check #1'],
    tone: 'indigo' as const,
  },
  {
    id: 'failure-modes',
    code: '02',
    title: 'Failure Modes',
    durationMin: 40,
    startMin: 45,
    timeWindow: '00:45–01:25',
    slideRange: 'Slides 05–06',
    startSlideIndex: 4,
    focus: ['Idempotency & safe retries', 'Sync vs queue vs breaker trade-offs', 'Hands-on simulator lab'],
    tone: 'amber' as const,
  },
  {
    id: 'hands-on-breakout',
    code: '03',
    title: 'Hands-On Breakout',
    durationMin: 50,
    startMin: 85,
    timeWindow: '01:25–02:15',
    slideRange: 'Slides 07–09',
    startSlideIndex: 6,
    focus: ['Timed partner design exercise', 'Group debrief: 4 anti-patterns', 'Live knowledge check #2'],
    tone: 'emerald' as const,
  },
  {
    id: 'production-checklist',
    code: '04',
    title: 'Production Checklist',
    durationMin: 45,
    startMin: 135,
    timeWindow: '02:15–03:00',
    slideRange: 'Slides 10–12',
    startSlideIndex: 9,
    focus: ['Golden signals & error budgets', '8-point readiness review', 'Q&A, lab pack & handout'],
    tone: 'indigo' as const,
  },
];

export const totalAgendaMinutes = agendaModules.reduce((sum, m) => sum + m.durationMin, 0);

export const slides: SlideMeta[] = [
  {
    id: 'cover',
    number: '01',
    shortTitle: 'Title & objectives',
    kicker: `${brand.brandName} · Live engineering workshop`,
    title: brand.courseTitle,
    kind: 'cover',
    facilitation: {
      suggestedMin: 5,
      windowLabel: 'Module 01 · 00:00–00:45',
      keyMessage: 'Reliability is a design choice you make before the incident, not heroics during it.',
      talkingPoints: [
        'Introduce yourself and ask for a show of hands: who has been paged by a cascading retry loop?',
        'Point to the four objectives on the right — by 3 hours from now every attendee applies all four.',
      ],
      askRoom: '“In one word: what usually breaks first in your stack when traffic doubles?”',
      watchFor: 'Do not start solving outages yet. Park specific production war stories on a parking lot for Slide 12.',
    },
  },
  {
    id: 'agenda',
    number: '02',
    shortTitle: 'Agenda & lab rules',
    kicker: 'Session plan · 3-hour agenda',
    title: 'Session Agenda & Live Lab Rules',
    lead: 'Four timed blocks. Every concept is followed by a decision you make under pressure.',
    badge: '180 MIN TOTAL',
    badgeTone: 'indigo',
    kind: 'agenda',
    facilitation: {
      suggestedMin: 4,
      windowLabel: 'Module 01 · 00:00–00:45',
      keyMessage: 'Two short interactive polls and one breakout keep the room hands-on, not lecture-passive.',
      talkingPoints: [
        'Walk the four modules and their clock windows; note where the stretch break sits around 01:25.',
        'Set the contract: wrong poll answers are free data — we learn more from the 40% who disagree.',
      ],
      askRoom: '“Everyone ready to vote even when you are only 60% sure?”',
      watchFor: 'Keep agenda discussion under four minutes. Click a module card if you ever need to re-enter late.',
    },
  },
  {
    id: 'lifecycle',
    number: '03',
    shortTitle: 'Request anatomy',
    kicker: 'Module 01 · Foundations',
    title: 'Anatomy of a Resilient API Request',
    lead: 'Five stages, each with one job: bound the load before it becomes someone else’s outage.',
    badge: 'CLICK A STAGE',
    badgeTone: 'indigo',
    kind: 'diagram',
    facilitation: {
      suggestedMin: 12,
      windowLabel: 'Module 01 · 00:00–00:45',
      keyMessage: 'A resilient request is a chain of explicit contracts — deadline, admission cap, key, pool bound, uniqueness constraint.',
      talkingPoints: [
        'Trace one request left to right with your cursor. Click each stage to show its spec and typical failure mode.',
        'Emphasise that the Store is the only place that can *enforce* uniqueness; everything upstream only reduces noise.',
      ],
      askRoom: '“If the rate limiter runs after the worker pool, what happens to a burst?” (Answer: the pool still melts.)',
      watchFor: 'Watch for attendees who equate rate limiting with fairness alone — stress overload protection.',
    },
  },
  {
    id: 'quiz-1',
    number: '04',
    shortTitle: 'Knowledge check #1',
    kicker: 'Module 01 · Knowledge check #1',
    title: 'Interactive Knowledge Check #1',
    lead: 'Retry storms & exponential backoff — vote first, defend your answer second.',
    badge: 'LIVE POLL',
    badgeTone: 'amber',
    kind: 'poll',
    facilitation: {
      suggestedMin: 12,
      windowLabel: 'Module 01 · 00:00–00:45',
      keyMessage: 'Retries without backoff and jitter synchronise an entire fleet against an already-slow dependency.',
      talkingPoints: [
        'Give the room 45 silent seconds to vote on their own before discussing with a neighbour.',
        'Before revealing the rationale, ask one person who picked A and one who picked C to explain their reasoning.',
      ],
      askRoom: '“Why does jitter matter just as much as exponential backoff?” (Desynchronises retry waves.)',
      watchFor: 'Option A sounds intuitive to ops-minded engineers (“add workers”). Contrast worker count with downstream store capacity.',
    },
  },
  {
    id: 'idempotency',
    number: '05',
    shortTitle: 'Idempotency & exactly-once',
    kicker: 'Module 02 · Failure modes',
    title: 'Idempotency & Exactly-Once Semantics',
    lead: 'Networks drop responses, not just requests. Design for retries to be boring.',
    badge: 'SEQUENCE',
    badgeTone: 'indigo',
    kind: 'sequence',
    facilitation: {
      suggestedMin: 18,
      windowLabel: 'Module 02 · 00:45–01:25',
      keyMessage: 'Exactly-once *delivery* is a myth over unreliable networks; exactly-once *effect* is achieved with durable deduplication.',
      talkingPoints: [
        'Trace the left diagram slowly: highlight the exact arrow that fails (the 201 response, after commit!).',
        'Trace the right diagram: second insert collides with unique key → return stored result, zero new side effects.',
      ],
      askRoom: '“Where do you generate the key — client, edge, or database — and why?”',
      watchFor: 'Caching GET responses is not idempotency for POST writes. Call out in-memory dedupe caches that vanish on restart.',
    },
  },
  {
    id: 'simulator',
    number: '06',
    shortTitle: 'Trade-off simulator',
    kicker: 'Module 02 · Hands-on simulator',
    title: 'Interactive Architecture Trade-Off Simulator',
    lead: 'Pick a protection pattern, then drag traffic from 1× to 10×. Watch which metric pays the price.',
    badge: 'LIVE SIMULATOR',
    badgeTone: 'amber',
    kind: 'simulator',
    facilitation: {
      suggestedMin: 22,
      windowLabel: 'Module 02 · 00:45–01:25',
      keyMessage: 'No pattern eliminates load: direct retries melt latency, queues convert overload into latency, breakers convert overload into fast rejection.',
      talkingPoints: [
        'Start at 1× on Sync Direct, then push to 4×: watch P99 and error rate climb together.',
        'Switch to Async Queue at the same 4×: errors stay tiny, queue depth and end-to-end latency jump (Little’s Law).',
        'Switch to Circuit Breaker at 8×: P99 collapses because excess callers fail fast, while error/shed % spikes intentionally.',
      ],
      askRoom: '“Which pattern would you put in front of a payment write vs a recommendation widget?”',
      watchFor: 'Make sure the room reads the Error Rate sub-label on Breaker: fast-fail 503s are intentional load shedding, not crashes.',
    },
  },
  {
    id: 'breakout',
    number: '07',
    shortTitle: 'Breakout countdown',
    kicker: 'Module 03 · Hands-on breakout',
    title: 'Timed Breakout Exercise Countdown',
    lead: 'Pairs of two. One shared sketch. You will defend exact numbers in a 60-second share-out.',
    badge: 'LIVE TIMER',
    badgeTone: 'amber',
    kind: 'timer',
    facilitation: {
      suggestedMin: 14,
      windowLabel: 'Module 03 · 01:25–02:15',
      keyMessage: 'Design under a ticking clock forces prioritisation — there is no time to gold-plate.',
      talkingPoints: [
        'Press 10m (or 5m for a warm-up run), read the brief aloud once, then hit Start.',
        'At the 2-minute mark call out “Finish step 1, pick numbers now!” Circulate and ask pairs for their timeout budget.',
      ],
      askRoom: 'When time expires: cold-call three pairs for their four numbers — do not ask “how did it go?”',
      watchFor: 'The timer stays accurate even if this tab is in the background. Use N to reopen your session clock while observing.',
    },
  },
  {
    id: 'pitfalls',
    number: '08',
    shortTitle: 'Common pitfalls',
    kicker: 'Module 03 · Group debrief',
    title: 'Group Debrief: Common Pitfalls & Anti-Patterns',
    lead: 'Four patterns that show up in almost every post-incident review — and their exact replacements.',
    badge: '4 PAIRS',
    badgeTone: 'indigo',
    kind: 'cards',
    facilitation: {
      suggestedMin: 12,
      windowLabel: 'Module 03 · 01:25–02:15',
      keyMessage: 'Most reliability incidents come from four boring defaults, not exotic distributed-systems theory.',
      talkingPoints: [
        'Before reading each fix aloud, ask the room to name the fix for the anti-pattern snippet on the left.',
        'Connect Shared Pools and Blind Caches back to the breakout designs you just heard.',
      ],
      askRoom: '“Which of these four is already in our codebase today?” (Hands up — zero judgement.)',
      watchFor: 'Keep it blameless: frame every anti-pattern as a sensible local shortcut that fails at system scale.',
    },
  },
  {
    id: 'quiz-2',
    number: '09',
    shortTitle: 'Knowledge check #2',
    kicker: 'Module 03 · Knowledge check #2',
    title: 'Interactive Knowledge Check #2',
    lead: 'Circuit breaker half-open probing — how do you close the breaker without re-breaking the service?',
    badge: 'LIVE POLL',
    badgeTone: 'amber',
    kind: 'poll',
    facilitation: {
      suggestedMin: 12,
      windowLabel: 'Module 03 · 01:25–02:15',
      keyMessage: 'Half-open is a controlled experiment with a tiny sample size, never a full-traffic bet.',
      talkingPoints: [
        'Have attendees vote before talking; compare the vote distribution with Poll #1 (the room usually improves!).',
        'After reveal, connect capped probes back to retry budgets on Slide 04.',
      ],
      askRoom: '“What happens if half-open lets all queued requests through at once?” (Re-trip loop: flapping.)',
      watchFor: 'Clarify that successful probes must be *consecutive* or threshold-based, and failed probes immediately re-open the circuit.',
    },
  },
  {
    id: 'golden-signals',
    number: '10',
    shortTitle: 'Golden signals & SLO',
    kicker: 'Module 04 · Production checklist',
    title: 'Observability Golden Signals Matrix',
    lead: 'Four signals to watch in the first 60 seconds — and one budget that aligns engineering with the business.',
    badge: 'SLO 99.9%',
    badgeTone: 'emerald',
    kind: 'matrix',
    facilitation: {
      suggestedMin: 16,
      windowLabel: 'Module 04 · 02:15–03:00',
      keyMessage: 'Alert on user-visible symptoms and error-budget burn, not on CPU graphs nobody pages for.',
      talkingPoints: [
        'Walk the four cards left to right: Latency and Errors are symptoms; Traffic and Saturation are the context.',
        'On the error-budget bar: 99.9% over 30 days buys 43.2 minutes of failure — spending it is allowed until the budget runs low.',
      ],
      askRoom: '“If your budget is 61% spent with 10 days left, what do you freeze?” (Risky launches.)',
      watchFor: 'Distinguish average latency from P99: a healthy average can hide a 10× tail disaster.',
    },
  },
  {
    id: 'checklist',
    number: '11',
    shortTitle: 'Readiness cheat-sheet',
    kicker: 'Module 04 · Production readiness',
    title: 'Production Readiness Cheat-Sheet',
    lead: 'Eight non-negotiables before a service carries real traffic. Click to run a live readiness review.',
    badge: 'PRINTABLE',
    badgeTone: 'emerald',
    kind: 'checklist',
    facilitation: {
      suggestedMin: 14,
      windowLabel: 'Module 04 · 02:15–03:00',
      keyMessage: 'A checklist only works when it is enforced in review and re-verified after every major incident.',
      talkingPoints: [
        'Run a show-of-hands audit: click each item for which a majority of the room confirms it exists in production.',
        'Point out the live verified counter — whatever stays unchecked is each team’s first Monday backlog item.',
      ],
      askRoom: '“Which single item gives you the largest reliability gain per day of engineering effort?”',
      watchFor: 'This slide is designed to print cleanly — suggest attendees tick their gaps on the printed handout too.',
    },
  },
  {
    id: 'closing',
    number: '12',
    shortTitle: 'Q&A, lab pack & handout',
    kicker: 'Wrap-up · Q&A & takeaways',
    title: 'Closing Q&A, Lab Repo & Takeaway Handout',
    lead: 'Take the lab home, keep the checklist close, and send us the failures that stump you.',
    badge: 'WRAP-UP',
    badgeTone: 'indigo',
    kind: 'closing',
    facilitation: {
      suggestedMin: 15,
      windowLabel: 'Module 04 · 02:15–03:00',
      keyMessage: 'Send attendees home with runnable practice, a concrete contact and a printed checklist.',
      talkingPoints: [
        'Open the lab starter pack and show how to download it — every exercise runs locally with no cloud account.',
        'Press Print handout (or the big button on this slide) and demonstrate choosing “Save as PDF”.',
      ],
      askRoom: '“What is the first change you will make to your service on Monday morning?”',
      watchFor: 'Leave 5 minutes of buffer at the end for the hardest war-story questions.',
    },
  },
];

export const coverContent = {
  kicker: `${brand.brandName.toUpperCase()} · LIVE ENGINEERING WORKSHOP`,
  deckTag: 'WORKSHOP DECK · 12 SLIDES',
  headline: brand.courseTitle,
  subtitle:
    'Three hours on keeping APIs upright when traffic spikes, dependencies slow down, and retries cascade — learned by breaking things together.',
  agendaBadge: '3-HOUR AGENDA',
  metaChips: ['12 slides', '2 live polls', '1 breakout lab', '1 trade-off simulator'],
  objectivesTitle: 'BY THE END YOU CAN',
  objectives: [
    { title: 'Trace a request end to end', detail: 'Name every place a deadline, retry or timeout can hide.' },
    { title: 'Stop retry storms cold', detail: 'Apply backoff, full jitter, budgets and circuit breakers.' },
    { title: 'Make writes safe to repeat', detail: 'Use idempotency keys and unique constraints at the store.' },
    { title: 'Ship against a real SLO', detail: 'Read the four golden signals and spend error budget wisely.' },
  ],
  ledByLabel: 'LED BY',
  instructor: brand.instructor,
};

export const agendaContent = {
  agendaBadge: '3-HOUR AGENDA',
  totalLabel: `${totalAgendaMinutes} min · 4 modules · 2 live polls · 1 breakout · 1 simulator`,
  rulesTitle: 'LIVE LAB RULES',
  rules: [
    { title: 'Vote first, debate second', detail: 'Lock in your own answer before hearing the room’s consensus.' },
    { title: 'Numbers over adjectives', detail: '“Fast” is not a design. Bring ms, rps, pool sizes and percentages.' },
    { title: 'Failure is the curriculum', detail: 'Wrong answers and broken simulations are the fastest teachers.' },
    { title: 'Share in 60 seconds', detail: 'Name what you picked, what you shed, and what SLO you protected.' },
  ],
  footerNote: 'Click a module card to jump straight to its first slide.',
  sessionClockLabel: 'SESSION CLOCK',
};

export const lifecycleContent = {
  stages: [
    {
      id: 'edge',
      label: 'Edge',
      tag: 'INGRESS',
      spec: 'TLS · 800 ms deadline',
      role: 'Terminates traffic, mints a trace ID and stamps one hard request deadline.',
      failure: 'Late or missing deadlines let slow work pile up behind every hop.',
      guardrail: 'Pass remaining budget header; reject expired requests instantly.',
    },
    {
      id: 'limiter',
      label: 'Rate Limiter',
      tag: 'ADMISSION',
      spec: 'token bucket · 429',
      role: 'Caps admission per caller and route; sheds bursts cheaply before queues form.',
      failure: 'Unlimited admission turns a flash crowd into a downstream stampede.',
      guardrail: 'Return 429 + Retry-After; pair with a global concurrency ceiling.',
    },
    {
      id: 'idem',
      label: 'Idempotency Key',
      tag: 'DEDUPLICATION',
      spec: 'UUID · 24 h TTL',
      role: 'Binds all retries of one logical write to a single durable operation key.',
      failure: 'Anonymous retries replay non-idempotent writes and double-apply effects.',
      guardrail: 'Scope key to caller + endpoint; store request hash with result.',
    },
    {
      id: 'worker',
      label: 'Worker',
      tag: 'EXECUTION',
      spec: 'pool 24 · max 3 tries',
      role: 'Runs work in bounded, isolated pools with capped backoff + jitter retries.',
      failure: 'Unbounded retries and shared pools exhaust workers on one slow dependency.',
      guardrail: 'Bulkhead pools per dependency; retry budget ≤ 10% of traffic.',
    },
    {
      id: 'store',
      label: 'Store',
      tag: 'DURABILITY',
      spec: 'unique index · commit',
      role: 'Enforces invariants with a unique constraint and commits state once per key.',
      failure: 'Without a unique constraint, concurrent retries both pass “check-then-insert”.',
      guardrail: 'Atomic insert-or-select on (caller, key); return stored response.',
    },
  ],
  flowLabel: 'SYNCHRONOUS CALL PATH · DEADLINE PROPAGATES LEFT TO RIGHT',
  retryLabel: 'BOUNDED RETRY + JITTER ONLY ON TRANSIENT ERRORS',
  principles: [
    {
      code: 'R1',
      title: 'Deadlines shrink hop by hop',
      body: 'If 420 ms remain at the Worker, its Store call gets 395 ms — never a fresh 800 ms budget.',
    },
    {
      code: 'R2',
      title: 'Shed cheaply, retry rarely',
      body: 'Rejecting at the Rate Limiter costs <1 ms. Rejecting after a timeout costs a full worker slot.',
    },
    {
      code: 'R3',
      title: 'Enforce invariants at the store',
      body: 'Locks and caches reduce collisions; only a durable unique constraint makes duplicates impossible.',
    },
  ],
};

export const idempotencyContent = {
  naive: {
    title: 'Naive Retry',
    tag: 'NO KEY · DUPLICATE EFFECT',
    outcomeTitle: 'Duplicate write committed twice',
    outcomeDetail: 'Commit succeeded; only the 201 response was lost.',
    steps: [
      { from: 0, to: 1, label: 'POST /charge ($50) · no key', tone: 'indigo' },
      { from: 1, to: 2, label: 'INSERT ledger row', tone: 'indigo' },
      { from: 2, to: 1, label: 'COMMIT ok · row #1', tone: 'emerald' },
      { from: 1, to: 0, label: '201 response lost (timeout)', tone: 'lost', dashed: true },
      { from: 0, to: 1, label: 'RETRY POST /charge ($50)', tone: 'amber' },
      { from: 1, to: 2, label: 'INSERT ledger row again', tone: 'danger' },
    ],
  },
  ledger: {
    title: 'Idempotent Ledger',
    tag: 'DURABLE KEY · ONE EFFECT',
    outcomeTitle: 'One stored effect, same 201 replayed',
    outcomeDetail: 'Second attempt hits the unique key and skips the write.',
    steps: [
      { from: 0, to: 1, label: 'POST + Idempotency-Key: k_91f', tone: 'indigo' },
      { from: 1, to: 2, label: 'Atomic insert key k_91f + hash', tone: 'indigo' },
      { from: 2, to: 1, label: 'COMMIT ok · store response', tone: 'emerald' },
      { from: 1, to: 0, label: '201 response lost (timeout)', tone: 'lost', dashed: true },
      { from: 0, to: 1, label: 'RETRY + same key k_91f', tone: 'amber' },
      { from: 1, to: 2, label: 'Lookup k_91f → unique hit', tone: 'indigo' },
      { from: 1, to: 0, label: 'Replay stored 201 · 0 new rows', tone: 'emerald' },
    ],
  },
  actors: ['Client', 'API / Worker', 'Store'],
  rules: [
    {
      title: 'At-least-once delivery is normal',
      body: 'Timeouts are ambiguous. Clients must retry — so duplicates will arrive at your API.',
    },
    {
      title: 'Atomic check-and-insert only',
      body: 'SELECT-then-INSERT races under concurrency. Let a unique index arbitrate inside one transaction.',
    },
    {
      title: 'Scope, hash, expire',
      body: 'Key = caller + endpoint + client UUID; store request hash to reject key reuse with a changed payload.',
    },
  ],
  legendSolid: 'Request / state transition',
  legendDashed: 'Dropped response (after commit)',
};

export interface QuizOption {
  id: string;
  text: string;
  short: string;
  feedback: string;
}

export interface QuizContent {
  id: string;
  topicTag: string;
  contextLabel: string;
  scenario: string;
  question: string;
  options: QuizOption[];
  correctIndex: number;
  baseVotes: number[];
  rationaleTitle: string;
  rationalePoints: [string, string];
  revealLabel: string;
  hideLabel: string;
  resetLabel: string;
  votePrompt: string;
  printedKeyLabel: string;
  guideTitle: string;
  guideSteps: string[];
}

export const quizzes: Record<'quiz-1' | 'quiz-2', QuizContent> = {
  'quiz-1': {
    id: 'quiz-1',
    topicTag: 'RETRY STORMS & EXPONENTIAL BACKOFF',
    contextLabel: 'INCIDENT SCENARIO · LIVE TELEMETRY',
    scenario:
      'A downstream store slows from 40 ms to 900 ms P99. 2,400 clients retry immediately on their 300 ms timeout — 5 retries each, zero jitter.',
    question: 'What happens in the first 10 seconds, and which policy breaks the feedback loop?',
    options: [
      {
        id: 'A',
        text: 'Load spreads out as retries overlap. Add more workers so they can pull faster from the store.',
        short: 'Add more workers to pull faster',
        feedback:
          'Adding callers or workers without capping retry rate increases concurrency against the bottleneck. A slow store needs fewer in-flight requests, not more.',
      },
      {
        id: 'B',
        text: 'Synchronised retries multiply offered load into a retry storm. Exponential backoff with full jitter plus a retry budget breaks it.',
        short: 'Retry storm → backoff + jitter + budget',
        feedback:
          'Exactly right. Exponential backoff lowers retry frequency, full jitter spreads surviving retries across time, and a retry budget stops retries from exceeding ~10% of traffic.',
      },
      {
        id: 'C',
        text: 'Timeouts already cap downstream work, so raising retries to 10 guarantees delivery without extra load.',
        short: 'Raise retry count to 10 to guarantee delivery',
        feedback:
          'A client-side timeout does not magically undo work already executing on the store. More retries amplify duplicate load and deepen the queue.',
      },
      {
        id: 'D',
        text: 'The retry storm fixes itself once the first retry wave succeeds, so fixed 50 ms retries are safest.',
        short: 'Fixed 50 ms retries self-heal',
        feedback:
          'Fixed short retries keep every client marching in lockstep. Without random jitter, waves stay synchronised and hammer the store in spikes.',
      },
    ],
    correctIndex: 1,
    baseVotes: [44, 221, 61, 37],
    rationaleTitle: 'Backoff reduces frequency · jitter breaks synchrony · budgets cap share',
    rationalePoints: [
      'Full jitter picks a random delay in [0, cappedBackoff] — e.g. 50→100→200→400 ms capped — so 2,400 clients never retry on the same millisecond.',
      'Pair client retry limits with a server-side circuit breaker and load shedding: never rely on polite clients alone.',
    ],
    revealLabel: 'Reveal Rationale',
    hideLabel: 'Hide Rationale',
    resetLabel: 'Reset poll',
    votePrompt: 'Click an option to cast your vote into the simulated room.',
    printedKeyLabel: 'Facilitator answer key',
    guideTitle: 'How this live poll runs',
    guideSteps: [
      'Cast your vote — click A–D to add 1 vote to the simulated room and see per-option feedback.',
      'Read the room — bars compare the seeded cohort baseline with your pick.',
      'Or click Reveal Rationale first to lead a cold-call discussion before revealing the answer.',
    ],
  },
  'quiz-2': {
    id: 'quiz-2',
    topicTag: 'CIRCUIT BREAKER HALF-OPEN PROBING',
    contextLabel: 'RECOVERY SCENARIO · BREAKER TELEMETRY',
    scenario:
      'A circuit breaker tripped OPEN after 42% failures over 30s. Its 20s cool-down just elapsed and the breaker is ready to enter HALF-OPEN.',
    question: 'Which probing policy lets traffic recover without re-tripping the breaker?',
    options: [
      {
        id: 'A',
        text: 'Release 100% of buffered traffic at once; close the breaker permanently after the very first request returns 200.',
        short: 'Release all traffic on first 200 OK',
        feedback:
          'Releasing the full backlog into a barely-recovered dependency is an instant re-trip. One lucky 200 OK proves nothing about sustained health.',
      },
      {
        id: 'B',
        text: 'Keep sending normal traffic with 30s timeouts so real users naturally discover whether the dependency recovered.',
        short: 'Use real traffic with 30s timeouts to test recovery',
        feedback:
          'Real users should not be your health probes — especially with 30s timeouts that pin workers. Use dedicated bounded probes and fail fast.',
      },
      {
        id: 'C',
        text: 'Allow a small, capped probe batch (e.g. 5 concurrent trials) with tight timeouts; close only after consecutive successes.',
        short: 'Capped probe batch + consecutive successes',
        feedback:
          'Exactly right. A small probe batch tests real capacity without flooding the dependency; consecutive successes prove recovery, and one failure re-opens immediately.',
      },
      {
        id: 'D',
        text: 'Block all requests for another 30 minutes so you never probe a dependency that might still be warming up.',
        short: 'Block everything for 30 more minutes',
        feedback:
          'Long blind sleeps delay recovery unnecessarily and create stale cache stampedes. Bounded probes recover in seconds with tiny blast radius.',
      },
    ],
    correctIndex: 2,
    baseVotes: [38, 52, 236, 44],
    rationaleTitle: 'Half-open is a bounded experiment — not a reopening of the floodgates',
    rationalePoints: [
      'Typical policy: cool-down 20s → allow 3–5 concurrent probe requests → close after 5 consecutive successes → re-open instantly on the first failed probe.',
      'Add jitter to per-instance cool-down timers so 30 replicas of your service do not all enter HALF-OPEN and probe in lockstep.',
    ],
    revealLabel: 'Reveal Rationale',
    hideLabel: 'Hide Rationale',
    resetLabel: 'Reset poll',
    votePrompt: 'Click an option to cast your vote into the simulated room.',
    printedKeyLabel: 'Facilitator answer key',
    guideTitle: 'How this live poll runs',
    guideSteps: [
      'Cast your vote — click A–D to add 1 vote to the simulated room and test your mental model.',
      'Change your mind — click another option to move your vote and compare the new rationale.',
      'Use Reveal Rationale cold — show the probe math first and cold-call two different answers.',
    ],
  },
};

/* ------------------------------------------------------------------ */
/* Architecture Trade-Off Simulator — deterministic physics model      */
/*                                                                     */
/* Normalised baseline: 1× traffic = 1,000 requests / second offered.  */
/*                                                                     */
/* - Synchronous Direct: workers saturate past ~1.5×; queueing delay   */
/*   grows super-linearly, P99 hits the 9,800 ms timeout ceiling, and   */
/*   socket backlog saturates at 1,800 connections.                    */
/* - Async Queue Buffer: workers drain ~3,200 jobs/s into a 20,000-job  */
/*   buffer. End-to-end P99 follows Little's Law (wait = depth / rate), */
/*   and excess arrivals above capacity overflow-drop.                 */
/* - Adaptive Circuit Breaker: guards downstream load to ~1.8× and     */
/*   sheds surplus as fast 503 responses (~12 ms), so P99 stays low     */
/*   while Error / Shed % rises intentionally.                         */
/* ------------------------------------------------------------------ */

export type SimulatorModeId = 'sync' | 'queue' | 'breaker';
export type BreakerState = 'CLOSED' | 'HALF-OPEN' | 'OPEN';

export interface SimulatorMode {
  id: SimulatorModeId;
  label: string;
  shortLabel: string;
  tagline: string;
}

export interface SimulatorPoint {
  offered: number;
  served: number;
  buffered: number;
}

export interface SimulatorResult {
  mode: SimulatorModeId;
  multiplier: number;
  p99Ms: number;
  errorPct: number;
  queueDepth: number;
  offeredRps: number;
  admittedRps: number;
  downstreamLoadX: number;
  breakerState: BreakerState | null;
  zone: 'healthy' | 'strained' | 'critical';
  zoneLabel: string;
  errorCaption: string;
  queueCaption: string;
  latencyCaption: string;
  diagnosis: string;
  bottleneck: string;
  tradeoffNote: string;
  tuningKnob: string;
  series: SimulatorPoint[];
}

export const simulatorContent = {
  modes: [
    {
      id: 'sync' as SimulatorModeId,
      label: 'Synchronous Direct',
      shortLabel: 'Sync Direct',
      tagline: 'No buffer, no gate — every caller waits on the worker pool.',
    },
    {
      id: 'queue' as SimulatorModeId,
      label: 'Async Queue Buffer',
      shortLabel: 'Async Queue',
      tagline: 'Decouple arrival from drain — trade latency for smooth throughput.',
    },
    {
      id: 'breaker' as SimulatorModeId,
      label: 'Adaptive Circuit Breaker',
      shortLabel: 'Circuit Breaker',
      tagline: 'Protect the dependency — shed surplus load fast, probe to recover.',
    },
  ] satisfies SimulatorMode[],
  multiplierMin: 1,
  multiplierMax: 10,
  multiplierStep: 0.5,
  defaultMultiplier: 1,
  presets: [
    { label: '1× Baseline', value: 1 },
    { label: '3× Flash crowd', value: 3 },
    { label: '6× Surge', value: 6 },
    { label: '10× Extreme', value: 10 },
  ],
  thresholds: {
    p99SloMs: 250,
    p99ScaleMax: 10000,
    errorSloPct: 1,
    errorScaleMax: 60,
    queueScaleMax: 20000,
  },
  labels: {
    strategyLabel: 'PROTECTION STRATEGY',
    sliderLabel: 'Traffic Spike Multiplier',
    sliderAria: 'Traffic spike multiplier from 1 times to 10 times',
    p99Title: 'P99 Latency',
    errorTitle: 'Error Rate %',
    queueTitle: 'Queue Depth',
    offeredLabel: 'OFFERED LOAD',
    admittedLabel: 'ADMITTED / SERVED',
    downstreamLabel: 'DOWNSTREAM LOAD',
    sparkTitle: '60-second load trace (offered vs served vs buffered)',
    sparkOffered: 'Offered',
    sparkServed: 'Served',
    sparkBuffered: 'Queued / shed',
    bottleneckLabel: 'PRIMARY BOTTLENECK',
    tradeoffLabel: 'WHAT PAYS THE PRICE',
    tuningLabel: 'NEXT KNOB TO TUNE',
    unitMs: 'ms',
    unitJobs: 'jobs',
  },
};

function deriveDiagnosticNotes(
  mode: SimulatorModeId,
  m: number,
  zone: SimulatorResult['zone'],
  breakerState: BreakerState | null,
  queueDepth: number,
): Pick<SimulatorResult, 'bottleneck' | 'tradeoffNote' | 'tuningKnob'> {
  if (mode === 'sync') {
    if (zone === 'healthy') {
      return {
        bottleneck: 'Single-hop service time (~40 ms baseline)',
        tradeoffNote: 'Nothing yet — headroom absorbs small bursts',
        tuningKnob: 'Propagate the 800 ms deadline header on every hop',
      };
    }
    if (zone === 'strained') {
      return {
        bottleneck: 'Worker pool queueing delay',
        tradeoffNote: 'P99 latency breaches SLO; first timeouts appear',
        tuningKnob: 'Cap attempts at ≤3 and add full jitter + 10% retry budget',
      };
    }
    return {
      bottleneck: 'Socket backlog + store lock contention',
      tradeoffNote: `Callers pay up to 9.8s timeouts; ${formatErrorNote(m)} fail`,
      tuningKnob: 'Add a circuit breaker or queue in front of the store now',
    };
  }
  if (mode === 'queue') {
    if (zone === 'healthy') {
      return {
        bottleneck: 'Consumer drain rate (3,200 jobs/s cap)',
        tradeoffNote: 'Smooth throughput with tiny queue wait (~40–90 ms)',
        tuningKnob: 'Set max job age (e.g. 2 s) before shedding stale work',
      };
    }
    if (zone === 'strained') {
      return {
        bottleneck: `Worker drain capacity (depth ${queueDepth.toLocaleString('en-US')})`,
        tradeoffNote: 'Latency stretches by L ÷ drain rate while drops stay near zero',
        tuningKnob: 'Scale worker concurrency horizontally for drain headroom',
      };
    }
    return {
      bottleneck: 'Hard buffer limit (20,000 jobs full)',
      tradeoffNote: 'Overflow drops spike; queued jobs are already stale',
      tuningKnob: 'Shed at ingress with 429 + Retry-After; never unbounded queues',
    };
  }
  if (breakerState === 'CLOSED') {
    return {
      bottleneck: 'Downstream service capacity (~2,000 rps guard)',
      tradeoffNote: 'Normal pass-through latency (~108–130 ms P99)',
      tuningKnob: 'Tune failure threshold (50% over 10 s) and 20 s cool-down',
    };
  }
  if (breakerState === 'HALF-OPEN') {
    return {
      bottleneck: 'Probe batch cap (capped trial requests)',
      tradeoffNote: 'Surplus gets fast 503s — high error % is intentional shedding',
      tuningKnob: 'Close after 5 consecutive successes; keep probes ≤5',
    };
  }
  return {
    bottleneck: 'Open circuit gate (protects fragile dependency)',
    tradeoffNote: 'Users see instant 12 ms fast-fail instead of 9.8s hangs',
    tuningKnob: 'Add client retry budget so callers respect Retry-After',
  };
}

function formatErrorNote(m: number): string {
  return m >= 7 ? 'most calls' : 'a growing share of calls';
}

export function computeReliability(rawMode: SimulatorModeId, rawMultiplier: number): SimulatorResult {
  const m = Math.min(10, Math.max(1, Math.round(rawMultiplier * 10) / 10));
  const offeredRps = Math.round(m * 1000);

  let p99Ms = 0;
  let errorPct = 0;
  let queueDepth = 0;
  let admittedRps = offeredRps;
  let downstreamLoadX = m;
  let breakerState: BreakerState | null = null;
  let zone: SimulatorResult['zone'] = 'healthy';
  let zoneLabel = '';
  let errorCaption = '';
  let queueCaption = '';
  let latencyCaption = '';
  let diagnosis = '';

  if (rawMode === 'sync') {
    const overload = Math.max(0, m - 1.5);
    p99Ms = Math.min(9800, Math.round(72 + 28 * m + (m > 1.5 ? 160 * Math.pow(overload, 2.2) : 0)));
    errorPct =
      m <= 1.5
        ? Number((0.2 + (m - 1) * 0.2).toFixed(1))
        : Number(Math.min(58, 0.2 + Math.pow(overload, 1.65) * 1.9).toFixed(1));
    queueDepth = Math.round(Math.min(1800, 24 + Math.pow(m, 2.1) * 28));
    downstreamLoadX = Math.min(m, 1.0 + (m - 1) * 0.85);
    // Offered load overwhelms the pool: only a fraction completes within the timeout.
    const completedRatio = m <= 1.5 ? 1 : Math.min(0.99, 1.35 / m);
    admittedRps = Math.round(offeredRps * completedRatio * (1 - errorPct / 200));
    zone = m <= 1.5 ? 'healthy' : m <= 3 ? 'strained' : 'critical';
    zoneLabel = m <= 1.5 ? 'WITHIN SLO' : m <= 3 ? 'QUEUEING BUILD-UP' : 'OVERLOADED · TIMEOUTS';
    errorCaption = 'Timeouts & exhausted upstream slots';
    queueCaption = 'Socket backlog (hard cap 1,800)';
    latencyCaption = `SLO target ${simulatorContent.thresholds.p99SloMs} ms`;
    if (zone === 'healthy') {
      diagnosis = 'Workers have headroom. Requests flow straight through within the latency SLO.';
    } else if (zone === 'strained') {
      diagnosis = 'Arrival rate exceeds service rate: queues form in sockets, P99 breaches SLO and timeouts start.';
    } else {
      diagnosis = 'Saturation spiral: retries stack onto a slow store. Sockets hit their cap and most callers time out.';
    }
  } else if (rawMode === 'queue') {
    const capacity = simulatorContent.thresholds.queueScaleMax;
    const drainPerMs = 3.2; // 3,200 jobs drained per second
    const rawDepth = 120 + Math.max(0, m - 1.5) * 2650;
    queueDepth = Math.min(capacity, Math.round(rawDepth));
    p99Ms = Math.round(96 + queueDepth / drainPerMs);
    if (rawDepth <= capacity) {
      errorPct = Number((0.2 + m * 0.02).toFixed(1));
    } else {
      errorPct = Number(Math.min(28, 0.4 + (rawDepth - capacity) / 480).toFixed(1));
    }
    // Workers drain at a bounded rate; admitted (completed within window) stays smooth.
    admittedRps = Math.min(offeredRps, m <= 1.5 ? offeredRps : Math.round(1400 + (m - 1.5) * 220));
    downstreamLoadX = Number(Math.min(m, 1.4).toFixed(1));
    zone = rawDepth <= 4000 ? 'healthy' : rawDepth <= capacity ? 'strained' : 'critical';
    zoneLabel = zone === 'healthy' ? 'BUFFERED · SMOOTH' : zone === 'strained' ? 'LATENCY TRADE-OFF' : 'BUFFER FULL · OVERFLOW';
    errorCaption = rawDepth > capacity ? 'Buffer overflow drops' : 'Near-zero drop rate';
    queueCaption = `Capacity ${capacity.toLocaleString('en-US')} jobs · Little’s Law`;
    latencyCaption = 'End-to-end wait (depth ÷ drain rate)';
    if (zone === 'healthy') {
      diagnosis = 'Queue absorbs bursts and workers drain steadily. Depth stays small, so end-to-end latency stays near SLO.';
    } else if (zone === 'strained') {
      diagnosis = 'Drops stay near zero, but backlog grows: by Little’s Law (L = λW), end-to-end P99 rises directly with depth.';
    } else {
      diagnosis = 'The 20,000-job buffer is full. New jobs are dropped unless you shed at ingress or scale drain capacity.';
    }
  } else {
    // Adaptive circuit breaker
    if (m <= 2) {
      breakerState = 'CLOSED';
      p99Ms = Math.round(86 + m * 22);
      errorPct = Number((0.1 + (m - 1) * 0.2).toFixed(1));
      queueDepth = Math.round(12 + (m - 1) * 38);
      admittedRps = offeredRps;
      downstreamLoadX = Number(m.toFixed(1));
      zone = 'healthy';
      zoneLabel = 'CLOSED · NORMAL FLOW';
      diagnosis = 'Traffic fits inside safe capacity. The breaker stays closed and every request is served normally.';
    } else if (m <= 4.5) {
      breakerState = 'HALF-OPEN';
      const admissionCap = Math.round(1800);
      admittedRps = Math.min(offeredRps, admissionCap);
      const shedRatio = (offeredRps - admittedRps) / offeredRps;
      p99Ms = Math.round(12 + (124 - 12) * Math.min(1, shedRatio * 2.2));
      errorPct = Number((shedRatio * 100).toFixed(1));
      queueDepth = Math.round(40 + (m - 2) * 25);
      downstreamLoadX = 1.8;
      zone = 'strained';
      zoneLabel = 'HALF-OPEN · PROBING';
      diagnosis = 'Surplus traffic fails fast with 503 + Retry-After while capped probes test recovery. Downstream load holds at 1.8×.';
    } else {
      breakerState = 'OPEN';
      admittedRps = 1600;
      const shedRatio = (offeredRps - admittedRps) / offeredRps;
      p99Ms = Math.round(12 + (124 - 12) * (admittedRps / offeredRps));
      errorPct = Number((shedRatio * 100).toFixed(1));
      queueDepth = Math.round(130 - (m - 4.5) * 8);
      downstreamLoadX = 1.6;
      zone = 'strained';
      zoneLabel = 'OPEN · SHEDDING LOAD';
      diagnosis = 'Breaker is OPEN: excess requests are rejected in ~12 ms instead of timing out after seconds. Dependency survives.';
    }
    errorCaption = 'Mostly intentional fast-fail 503s';
    queueCaption = 'Bounded in-flight work only';
    latencyCaption = 'Fast-fail (~12 ms) + admitted tail';
  }

  // Deterministic 24-point trace over 60 seconds for the sparkline.
  const points: SimulatorPoint[] = [];
  const steps = 24;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const wave = 1 + 0.045 * Math.sin(t * Math.PI * 5 + m * 0.8) + 0.03 * Math.cos(t * Math.PI * 11);
    const ramp = 0.58 + 0.42 * Math.min(1, t * 2.4);
    const offered = Math.min(1, (m / 10) * ramp * wave * 1.05);
    let served = offered;
    let buffered = 0;
    if (rawMode === 'sync') {
      const capRatio = m <= 1.5 ? 1 : Math.min(1, 1.35 / m) * (0.95 + 0.05 * Math.sin(t * 19));
      served = offered * capRatio * (1 - errorPct / 160);
      buffered = Math.min(0.5, queueDepth / 3600);
    } else if (rawMode === 'queue') {
      served = Math.min(offered, (admittedRps / Math.max(offeredRps, 1)) * offered * 1.35);
      buffered = Math.min(1, (queueDepth / simulatorContent.thresholds.queueScaleMax) * (0.35 + 0.65 * t));
    } else {
      served = Math.min(offered, admittedRps / Math.max(offeredRps, 1)) * (0.96 + 0.04 * Math.cos(t * 23));
      buffered = Math.min(1, (offeredRps - admittedRps) / 10000) * 0.85;
    }
    points.push({ offered, served: Math.max(0, served), buffered: Math.max(0, Math.min(1, buffered)) });
  }

  return {
    mode: rawMode,
    multiplier: m,
    p99Ms,
    errorPct,
    queueDepth,
    offeredRps,
    admittedRps,
    downstreamLoadX,
    breakerState,
    zone,
    zoneLabel,
    errorCaption,
    queueCaption,
    latencyCaption,
    diagnosis,
    ...deriveDiagnosticNotes(rawMode, m, zone, breakerState, queueDepth),
    series: points,
  };
}

export const breakoutContent = {
  timerBadge: 'LIVE BREAKOUT COUNTDOWN',
  presets: [
    { label: '5m', seconds: 300 },
    { label: '10m', seconds: 600 },
    { label: '15m', seconds: 900 },
  ],
  defaultSeconds: 600,
  statusLabels: {
    ready: 'READY TO START',
    running: 'BREAKOUT IN PROGRESS',
    paused: 'PAUSED',
    done: "TIME'S UP — PENS DOWN",
  },
  startLabel: 'Start',
  pauseLabel: 'Pause',
  resetLabel: 'Reset',
  presetLabel: 'DURATION PRESET',
  milestones: [{ label: '01 Map' }, { label: '02 Numbers' }, { label: '03 Stress' }],
  briefTag: 'BREAKOUT BRIEF · PAIR DESIGN',
  briefTitle: 'Resilient webhook delivery under burst load',
  briefBody:
    'Your service delivers webhooks to customer endpoints. Launch events drive 8× traffic bursts, and 12% of receiver endpoints turn slow or time out.',
  steps: [
    {
      num: '01',
      phase: 'MAP THE FAILURE',
      title: 'Find what melts first',
      prompt: 'Sketch where rate limiting, queueing, timeouts and retries live. Circle the single stage that saturates at 8×.',
      output: '1 bottleneck',
    },
    {
      num: '02',
      phase: 'PICK THE NUMBERS',
      title: 'Commit to exact settings',
      prompt: 'Write your idempotency key scope, backoff + jitter cap, per-attempt timeout and breaker trip threshold.',
      output: '4 exact numbers',
    },
    {
      num: '03',
      phase: 'STRESS THE TRADE-OFF',
      title: 'Survive 10× + 40% failures',
      prompt: 'Replay a 10× burst with 40% endpoint failures. Decide what you shed, what you queue, and which SLO you protect.',
      output: '1 SLO call',
    },
  ],
  logistics: [
    { label: 'FORMAT', value: 'Pairs · 2 engineers' },
    { label: 'ARTIFACT', value: '1 sketch + 4 numbers' },
    { label: 'SHARE-OUT', value: '60s cold-call per pair' },
  ],
};

export const pitfallsContent = {
  antiLabel: 'ANTI-PATTERN',
  fixLabel: 'PRODUCTION FIX',
  pairs: [
    {
      id: 'retries',
      title: 'Unbounded Retries',
      anti: {
        snippet: 'retries: Infinity // no backoff, no jitter',
        symptom: 'A 200 ms hiccup turns into a self-inflicted DDoS; offered load multiplies 5–10×.',
        watch: 'Watch: retry RPS ÷ success RPS',
      },
      fix: {
        snippet: 'max 3 tries · backoff+jitter · budget ≤10%',
        rule: 'Retry only transient errors, cap attempts, add full jitter and cap retries as a share of traffic.',
        watch: 'Target: retries < 10% of traffic',
      },
    },
    {
      id: 'timeouts',
      title: 'Missing Timeouts',
      anti: {
        snippet: 'call(store) // timeout: default (never)',
        symptom: 'Slow dependencies pin workers and sockets until every thread pool is blocked.',
        watch: 'Watch: in-flight age > 30s',
      },
      fix: {
        snippet: 'deadline 800ms · per-attempt 200ms',
        rule: 'Set one end-to-end deadline at ingress and pass the shrinking remainder on every hop.',
        watch: 'Target: attempt timeout < parent budget',
      },
    },
    {
      id: 'pools',
      title: 'Shared Pools',
      anti: {
        snippet: 'pool = 20 conns // shared by all features',
        symptom: 'One sick non-critical dependency starves login and checkout of connections.',
        watch: 'Watch: pool checkout wait P99',
      },
      fix: {
        snippet: 'bulkheads: pool(a)=12 · pool(b)=4 · pool(c)=4',
        rule: 'Isolate connection pools, queues and concurrency limits per dependency so failure stays contained.',
        watch: 'Target: isolated pool per downstream',
      },
    },
    {
      id: 'caches',
      title: 'Blind Caches',
      anti: {
        snippet: 'cache.put(k, v) // TTL: forever',
        symptom: 'Stale data serves for hours — or mass expiry triggers a cache stampede on the store.',
        watch: 'Watch: origin RPS on TTL tick',
      },
      fix: {
        snippet: 'TTL 30s + jitter · stale-while-revalidate · singleflight',
        rule: 'Bound staleness with jittered TTLs, refresh asynchronously and deduplicate concurrent refreshes.',
        watch: 'Target: singleflight hit > 95%',
      },
    },
  ],
};

export const goldenSignalsContent = {
  cards: [
    {
      id: 'latency',
      label: 'Latency',
      headlineValue: 'P99 138 ms',
      target: 'SLO < 250 ms',
      bullets: ['Split P50 / P95 / P99 by status code', 'Separate queue wait from service time'],
      spark: [22, 24, 21, 25, 28, 26, 31, 29, 35, 32, 30, 38, 34, 33, 41, 36, 34, 39, 35, 32, 30, 33, 29, 28],
      tone: 'indigo' as const,
    },
    {
      id: 'traffic',
      label: 'Traffic',
      headlineValue: '1.42k rps',
      target: 'Headroom ≥ 2× peak',
      bullets: ['Offered vs admitted requests per second', 'Concurrent in-flight work & RPS per tenant'],
      spark: [18, 20, 24, 22, 28, 34, 30, 38, 44, 40, 48, 56, 50, 46, 52, 60, 55, 49, 44, 47, 52, 58, 54, 50],
      tone: 'indigo' as const,
    },
    {
      id: 'errors',
      label: 'Errors',
      headlineValue: '0.24% 5xx',
      target: 'SLO < 0.5% 5xx',
      bullets: ['5xx + client timeout rate, not just HTTP 500', 'Breaker-open, shed and retry-exhaustion counts'],
      spark: [8, 6, 9, 7, 10, 8, 7, 11, 9, 8, 14, 28, 42, 35, 18, 10, 8, 7, 9, 6, 8, 7, 6, 5],
      tone: 'emerald' as const,
    },
    {
      id: 'saturation',
      label: 'Saturation',
      headlineValue: '64% pool busy',
      target: 'Warn > 80% busy',
      bullets: ['Worker pool, connection pool & CPU headroom', 'Queue depth AND oldest-job age in seconds'],
      spark: [34, 36, 40, 44, 42, 48, 52, 56, 60, 58, 64, 70, 76, 82, 78, 72, 66, 62, 64, 60, 58, 62, 64, 60],
      tone: 'amber' as const,
    },
  ],
  slo: {
    kicker: 'SLO ERROR-BUDGET BAR',
    title: '99.9% availability SLO · rolling 30-day window',
    budgetLabel: 'Total monthly budget',
    totalMin: 43.2,
    segments: [
      { label: 'Normal consumption', minutes: 14.4, color: '#2A45D4' },
      { label: 'Incident burn (2 incidents)', minutes: 12.0, color: '#D97706' },
      { label: 'Remaining budget', minutes: 16.8, color: '#059669' },
    ],
    remainingBadge: '16.8 min left · 38.9% budget remaining',
    alerts: [
      { label: 'FAST BURN · PAGE', detail: '> 14.4× burn over 1 h (2% budget in 1 h) → page on-call immediately' },
      { label: 'SLOW BURN · TICKET', detail: '2× burn sustained over 6 h (5% budget in 6 h) → open incident review ticket' },
    ],
    note: 'Error budget spent is a policy signal, not a failure to hide: pause risky launches when remaining budget drops below 20%.',
  },
};

export const checklistContent = {
  headerNote: 'Click items to run a live room audit — your checked state prints on the handout.',
  verifiedLabel: 'verified by room',
  checkAllLabel: 'Check all',
  resetLabel: 'Reset',
  items: [
    {
      id: 'timeouts',
      code: '01',
      title: 'Deadlines on every hop',
      detail: 'One ingress deadline (e.g. 800 ms); downstream timeouts always smaller than remaining budget.',
      verify: 'verify: max timeout < parent remaining budget',
    },
    {
      id: 'retries',
      code: '02',
      title: 'Bounded retries + full jitter',
      detail: 'Max 3 attempts on transient errors only; exponential backoff with jitter and a ≤10% retry budget.',
      verify: 'verify: retries ≤ 3 · retry share ≤ 10%',
    },
    {
      id: 'idempotency',
      code: '03',
      title: 'Idempotency on every write',
      detail: 'Caller-scoped key stored atomically with the result; unique constraint at the database.',
      verify: 'verify: duplicate POST → same response, 1 row',
    },
    {
      id: 'breaker',
      code: '04',
      title: 'Circuit breaker + probe caps',
      detail: 'Trip on failure/latency thresholds, cool-down with jitter, and a small concurrent half-open batch.',
      verify: 'verify: ≤ 5 probes · cool-down 20s ± jitter',
    },
    {
      id: 'bulkheads',
      code: '05',
      title: 'Bulkheaded pools & queues',
      detail: 'Dedicated connection pools and concurrency caps per downstream so one sick service cannot starve all.',
      verify: 'verify: pool exhaustion isolated per dep',
    },
    {
      id: 'backpressure',
      code: '06',
      title: 'Bounded queues & backpressure',
      detail: 'Every queue has a max length; full queues return 429 or 503 with Retry-After instead of growing forever.',
      verify: 'verify: queue cap 20k → shed at limit',
    },
    {
      id: 'fallbacks',
      code: '07',
      title: 'Degraded modes & safe caches',
      detail: 'Explicit stale/fallback responses, jittered TTLs and singleflight refresh for hot keys.',
      verify: 'verify: stale-while-revalidate tested',
    },
    {
      id: 'observability',
      code: '08',
      title: 'Golden signals & burn alerts',
      detail: 'Dashboards for all four signals, fast-burn paging alerts, and a rehearsed rollback or kill switch.',
      verify: 'verify: burn alert drill < 5 min ack',
    },
  ],
};

export const closingContent = {
  qaTag: 'OPEN FLOOR · Q&A',
  qaTitle: 'Bring your hardest failure story',
  qaPrompts: [
    'Where did a retry policy last make an incident worse?',
    'Which timeout budget would your team fight for in review?',
    'What is your real error budget — and who is allowed to spend it?',
  ],
  contactLabel: 'WORKSHOP ORGANIZER',
  email: brand.contactEmail,
  copyLabel: 'Copy email',
  copiedLabel: 'Copied',
  labPack: {
    title: 'Lab Repo & Starter Pack',
    subtitle: 'All three hands-on labs packaged to run locally — no cloud account, no external API keys.',
    linkLabel: 'Open lab starter pack',
    downloadAllLabel: 'Download full pack (.md)',
    closeLabel: 'Close',
    modalTitle: 'Workshop Lab Starter Pack',
    modalHint: 'Generated locally in your browser from src/content.ts — nothing leaves your machine.',
    files: [
      {
        path: 'README.md',
        desc: 'Overview, rules and solution checkpoints for all three labs',
        body: [
          '# SystemsGuild — Resilient APIs Lab Starter Pack',
          '',
          'Course: Resilient APIs & Distributed Reliability',
          `Instructor: ${brand.instructor}`,
          '',
          'Run every lab locally with Node.js 22+ and TypeScript. Work in pairs, write down exact numbers before running each scenario, and compare measured P99 / error rate against your prediction.',
        ].join('\n'),
      },
      {
        path: 'labs/01-retry-storm.md',
        desc: 'Simulate 2,400 clients retrying a slow store; tune backoff, jitter and retry budgets',
        body: [
          '# Lab 1 — Retry Storm & Exponential Backoff',
          '',
          '1. Baseline: 2,400 simulated clients, 300 ms timeout, fixed immediate retries (5 attempts). Record peak offered rps against a store capped at 1,400 rps.',
          '2. Add exponential backoff (50 ms base, 2 s cap) with no jitter. Measure how retry waves synchronise.',
          '3. Switch to full jitter: delay = random(0, min(2000, 50 * 2^attempt)). Compare P99 and 5xx rate.',
          '4. Add a retry budget: retries may not exceed 10% of total request attempts. Find the lowest retry budget that still recovers from a 3-second store blip.',
        ].join('\n'),
      },
      {
        path: 'labs/02-idempotency-ledger.md',
        desc: 'Reproduce a duplicate write from a dropped 201 response, then fix it with a durable key ledger',
        body: [
          '# Lab 2 — Idempotency & Exactly-Once Effect',
          '',
          '1. Send POST /transfers with amount=250 and drop the response after the store commits. Observe the client retry create a second transfer.',
          '2. Add header Idempotency-Key scoped to (callerId, key). Persist key, request hash and stored response in one atomic transaction.',
          '3. Replay the same key with the same body 20 times concurrently — assert exactly 1 committed effect.',
          '4. Edge case: replay the same key with a different body — assert a 422 conflict rather than silent replay.',
        ].join('\n'),
      },
      {
        path: 'labs/03-breaker-budgets.md',
        desc: 'Tune circuit breaker trip thresholds, cool-down and half-open probe batch size',
        body: [
          '# Lab 3 — Circuit Breaker & Half-Open Probing',
          '',
          '1. Inject 42% downstream failures for 30 s. Find a trip threshold that opens before worker saturation (>80% busy).',
          '2. Set cool-down to 20 s with ±20% jitter across replicas. Verify replicas do not probe in lockstep.',
          '3. Test half-open policies: 1 probe, 5 concurrent probes, and unlimited traffic. Record time-to-recovery and re-trip count.',
          '4. Combine breaker fast-fail 503 + Retry-After with client retry budgets so open breakers never trigger retry storms.',
        ].join('\n'),
      },
    ],
  },
  handout: {
    badge: 'TAKEAWAY HANDOUT',
    title: 'Takeaway Handout PDF',
    body: 'All 12 slides — diagrams, quiz answer keys, simulator reference and the 8-point checklist — formatted one clean 16:9 slide per page.',
    buttonLabel: 'Print Takeaway Handout PDF',
    printTips: [
      'Destination: “Save as PDF”',
      'Paper: 16 × 9 in (or “Fit to page” on A4 / Letter)',
      'Margins: None · Background graphics: On',
    ],
  },
};

export const uiContent = {
  overview: 'Overview',
  overviewKey: 'G',
  notes: 'Instructor notes',
  notesKey: 'N',
  fullscreen: 'Fullscreen',
  fullscreenKey: 'F',
  exitFullscreen: 'Exit fullscreen',
  print: 'Print handout',
  prevSlide: 'Previous slide',
  nextSlide: 'Next slide',
  goToSlide: 'Go to slide',
  overviewTitle: 'Slide overview',
  overviewSubtitle: 'Click any slide to jump · G or Esc to close',
  close: 'Close',
  drawerTitle: 'Instructor facilitation',
  sessionTimerTitle: 'LIVE SESSION CLOCK',
  pauseClock: 'Pause clock',
  resumeClock: 'Resume clock',
  resetClock: 'Reset',
  agendaPacingLabel: '3-hour pacing',
  suggestedPaceLabel: 'SUGGESTED PACE',
  keyMessageLabel: 'KEY MESSAGE',
  talkingLabel: 'HOW TO RUN IT',
  askRoomLabel: 'ASK THE ROOM',
  watchForLabel: 'WATCH FOR',
  drawerHint: 'Keyboard: ← → navigate · Space next · Home / End jump · G grid · N notes · F fullscreen',
  simulatedRoomLabel: 'SIMULATED ROOM VOTE',
  yourVoteBadge: 'Your vote',
  correctBadge: 'Correct answer',
  votesLabel: 'votes',
  liveRegionPrefix: 'Now showing slide',
};
