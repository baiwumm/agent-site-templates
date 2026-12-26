export const meta = {
  title: 'Airwave Desk — Podcast Pipeline Kanban',
  description:
    'Five-stage podcast production kanban for Signal & Static, with pointer drag-and-drop, brief and checklist editing, label and crew filters, and local saving.',
}

export const BOARD = 'Signal & Static'
export const STUDIO = 'Airwave Studio'
export const SEASON = 'Season 04'
export const PROJECT = 'the weekly narrative tech and culture podcast Signal & Static'

export type ColumnId = 'pitch' | 'research' | 'recording' | 'edit' | 'scheduled'
export type Due = 'today' | 'tomorrow' | 'in 3 days' | 'next week' | null

export const COMPLETED_COLUMN_ID: ColumnId = 'scheduled'

export interface CheckItem {
  text: string
  done: boolean
}

export interface Card {
  id: string
  title: string
  desc: string
  labels: string[]
  due: Due
  done?: boolean
  overdue?: boolean
  assignees: string[]
  checks: CheckItem[]
}

export interface ColumnDefinition {
  id: ColumnId
  name: string
  color: string
  hint: string
}

export interface ColumnState {
  id: ColumnId
  cardIds: string[]
}

export const teammates = [
  { initials: 'MC', name: 'Maya Chen', color: '#2B4CFF', textColor: '#FFFFFF' },
  { initials: 'TL', name: 'Tomas Lind', color: '#0E9F8A', textColor: '#FFFFFF' },
  { initials: 'BO', name: 'Bea Okafor', color: '#D97706', textColor: '#1A1205' },
  { initials: 'RO', name: 'Rafa Ortiz', color: '#9333EA', textColor: '#FFFFFF' },
] as const

export const labels = [
  { id: 'interview', name: 'interview', color: '#2B4CFF' },
  { id: 'field-tape', name: 'field tape', color: '#0E9F8A' },
  { id: 'script', name: 'script', color: '#D97706' },
  { id: 'mix', name: 'mix', color: '#9333EA' },
  { id: 'sponsor', name: 'sponsor', color: '#E5484D' },
] as const

export const columns: ColumnDefinition[] = [
  { id: 'pitch', name: 'Pitch inbox', color: '#64748B', hint: 'Angles & story sparks' },
  { id: 'research', name: 'Research & book', color: '#2B4CFF', hint: 'Sources, guests & facts' },
  { id: 'recording', name: 'In the booth', color: '#D97706', hint: 'Tape, ambience & reads' },
  { id: 'edit', name: 'Edit & mix', color: '#9333EA', hint: 'Cuts, masters & promos' },
  { id: 'scheduled', name: 'Scheduled', color: '#0E9F8A', hint: 'Locked for release' },
]

const check = (text: string, done = false): CheckItem => ({ text, done })

export const seedCards: Card[] = [
  {
    id: 'pitch-tidal-energy-myths',
    title: 'Pitch episode: tidal energy myths',
    desc: 'Angle a narrative episode on what tidal turbines can and cannot power, anchored by harbour communities rather than hype.',
    labels: ['interview', 'script'],
    due: 'next week',
    assignees: ['MC'],
    checks: [
      check('one-page angle memo', true),
      check('three guest suggestions'),
      check('editorial Friday slot'),
    ],
  },
  {
    id: 'design-night-trains-cover',
    title: 'Design Night Trains episode cover',
    desc: 'Square 3000×3000 art for the overnight rail story: cobalt field, crisp type, and one coral signal light.',
    labels: ['script'],
    due: 'in 3 days',
    assignees: ['RO'],
    checks: [
      check('three thumbnail routes', true),
      check('legibility at 120px'),
      check('host sign-off'),
    ],
  },
  {
    id: 'draft-cold-open-narration',
    title: 'Draft 60-word cold-open narration',
    desc: 'Write the opening hook that sets stakes in the first fifteen seconds before the theme sting drops.',
    labels: ['script'],
    due: 'tomorrow',
    assignees: ['MC', 'RO'],
    checks: [
      check('two hook variants', true),
      check('read-aloud timing under 25s'),
      check('fact-safe wording'),
    ],
  },
  {
    id: 'book-acoustics-researcher',
    title: 'Book acoustics researcher on urban bee hum',
    desc: 'Invite a bioacoustics researcher to explain how city noise changes hive behaviour and what microphones can capture.',
    labels: ['interview'],
    due: 'tomorrow',
    assignees: ['MC'],
    checks: [
      check('shortlist three labs', true),
      check('send pre-interview brief', true),
      check('hold 45-minute studio slot'),
    ],
  },
  {
    id: 'fact-check-ferry-noise',
    title: 'Fact-check ferry noise figures',
    desc: 'Verify decibel claims, ferry schedule citations, and harbour authority quotes against primary measurement reports.',
    labels: ['field-tape', 'script'],
    due: 'today',
    overdue: true,
    assignees: ['TL'],
    checks: [
      check('pull port authority PDF', true),
      check('cross-check dB table', true),
      check('flag line 14 wording'),
      check('log sources in brief'),
    ],
  },
  {
    id: 'confirm-harbor-travel',
    title: 'Confirm harbor guest travel window',
    desc: 'Align ferry arrival, rail connection, and studio arrival buffer for Thursday recording; confirm sponsor travel cap.',
    labels: ['interview', 'sponsor'],
    due: 'in 3 days',
    assignees: ['BO'],
    checks: [
      check('guest availability poll', true),
      check('hold flexible rail fare'),
      check('confirm budget code'),
    ],
  },
  {
    id: 'record-dawn-market-ambience',
    title: 'Record dawn market street ambience',
    desc: 'Capture clean stereo beds of shutters, coffee stalls, and delivery bikes from 05:30 to 06:30 for scene transitions.',
    labels: ['field-tape'],
    due: 'today',
    assignees: ['TL'],
    checks: [
      check('charge field recorder & backup', true),
      check('ten wild-track takes'),
      check('log timecode and mic notes'),
    ],
  },
  {
    id: 'record-preroll-member-drive',
    title: 'Record pre-roll member drive read',
    desc: 'Record three concise pre-roll reads with a warm room tone and a clean tail for ducking under the theme music.',
    labels: ['script', 'sponsor'],
    due: 'today',
    assignees: ['MC', 'BO'],
    checks: [
      check('legal disclaimer copy approved', true),
      check('three pace variations'),
      check('room tone 30s'),
    ],
  },
  {
    id: 'edit-interview-tape',
    title: 'Edit interview tape: 32 min down to 18',
    desc: 'Shape a 32-minute harbour interview into an 18-minute three-act spine, preserving breath and ambient transitions.',
    labels: ['field-tape', 'mix'],
    due: 'today',
    overdue: true,
    assignees: ['RO', 'TL'],
    checks: [
      check('selects string-out', true),
      check('act one rough cut', true),
      check('bridge quotes with wild sound'),
      check('internal listen pass'),
    ],
  },
  {
    id: 'master-final-mix',
    title: 'Master final mix to -16 LUFS',
    desc: 'Balance dialogue, de-ess sibilance, and master the stereo episode to -16 LUFS integrated with true peak under -1 dBTP.',
    labels: ['mix'],
    due: 'in 3 days',
    assignees: ['RO'],
    checks: [
      check('dialogue cleanup & de-ess', true),
      check('music ducking automation', true),
      check('loudness pass'),
      check('phone speaker check'),
    ],
  },
  {
    id: 'cut-audiogram-socials',
    title: 'Cut 20s audiogram for socials',
    desc: 'Build a vertical 20-second audiogram with burned-in captions, waveform motion, and episode title card.',
    labels: ['mix'],
    due: 'next week',
    assignees: ['RO', 'BO'],
    checks: [
      check('pick hook quote'),
      check('burn-in caption check'),
      check('export 1080×1920 review file'),
    ],
  },
  {
    id: 'write-show-notes-chapters',
    title: 'Write show notes with chapter markers',
    desc: 'Draft the episode summary, guest links, correction notes, and timestamped chapter markers for the feed description.',
    labels: ['script'],
    due: 'tomorrow',
    assignees: ['MC'],
    checks: [
      check('chapter timestamps from final cut', true),
      check('guest byline spellings', true),
      check('plain-language summary'),
      check('link check'),
    ],
  },
  {
    id: 'schedule-tuesday-feed-drop',
    title: 'Schedule Tuesday 06:00 feed drop',
    desc: 'Queue episode 04 with cover art, chaptered show notes, and sponsor tags for the Tuesday 06:00 audience release.',
    labels: ['sponsor'],
    due: 'next week',
    done: true,
    assignees: ['BO', 'MC'],
    checks: [
      check('RSS enclosure URL verified', true),
      check('release time zone checked', true),
      check('schedule confirmation saved', true),
    ],
  },
  {
    id: 'publish-trailer-rss',
    title: 'Publish trailer into RSS feed',
    desc: 'Publish the Season 04 trailer with a clean description and cross-post the listening link to the member newsletter.',
    labels: ['script', 'mix'],
    due: 'today',
    done: true,
    assignees: ['MC'],
    checks: [
      check('trailer loudness verified', true),
      check('feed item live in podcast app', true),
      check('newsletter link posted', true),
    ],
  },
]

export const seedColumns: ColumnState[] = [
  {
    id: 'pitch',
    cardIds: ['pitch-tidal-energy-myths', 'design-night-trains-cover', 'draft-cold-open-narration'],
  },
  {
    id: 'research',
    cardIds: ['book-acoustics-researcher', 'fact-check-ferry-noise', 'confirm-harbor-travel'],
  },
  {
    id: 'recording',
    cardIds: ['record-dawn-market-ambience', 'record-preroll-member-drive'],
  },
  {
    id: 'edit',
    cardIds: ['edit-interview-tape', 'master-final-mix', 'cut-audiogram-socials', 'write-show-notes-chapters'],
  },
  {
    id: 'scheduled',
    cardIds: ['schedule-tuesday-feed-drop', 'publish-trailer-rss'],
  },
]

export const dueOptions: Array<{ value: Exclude<Due, null>; label: string }> = [
  { value: 'today', label: 'Today' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'in 3 days', label: 'In 3 days' },
  { value: 'next week', label: 'Next week' },
]

export const copy = {
  topbar: {
    kicker: `${STUDIO} · ${SEASON} pipeline`,
    planning: 'Weekly narrative tech & culture show · 5-stage editorial pipeline',
    overdue: (count: number) => `${count} past airdate`,
    crew: (count: number) => `${count} crew`,
    reset: 'Reset board',
    resetTitle: 'Restore the sample episode pipeline?',
    resetBody: 'Your current cards, stage order, and filters are replaced by the 14 sample production cards.',
    cancel: 'Cancel',
    confirm: 'Restore sample',
    saved: 'Saved in this browser',
    saveError: 'Not saved — retry',
    saveErrorDetail: 'Browser storage is unavailable. Changes are kept in memory only.',
  },
  summary: {
    label: 'Pipeline stage summary',
    scheduled: (count: number, total: number) => `${count} of ${total} episodes scheduled`,
  },
  filters: {
    label: 'Filter pipeline cards',
    labelGroup: 'Filter by label',
    allLabels: 'All labels',
    assigneeGroup: 'Filter by crew',
    assignees: 'Assignees',
    search: 'Search episodes, scripts, guests…',
    searchLabel: 'Search episodes, scripts, and guests',
    overdue: 'Past airdate only',
    showing: (shown: number, total: number) => `Showing ${shown} of ${total} cards`,
    clearSearch: 'Clear search',
    clear: 'Clear filters',
  },
  board: {
    label: 'Signal & Static editorial pipeline',
    emptyByColumn: {
      pitch: 'Drop a pitch here',
      research: 'No research or bookings here',
      recording: 'Nothing in the booth queue',
      edit: 'No cuts on the timeline',
      scheduled: 'Nothing on the release calendar',
    } satisfies Record<ColumnId, string>,
    noMatches: 'No cards match the active filters',
    count: (shown: number, total: number) => `${shown}/${total}`,
  },
  card: {
    addIn: (column: string) => `Add to ${column}`,
    titlePlaceholder: 'New pitch or production task…',
    addConfirm: 'Add card',
    cancel: 'Cancel',
    open: 'Open episode brief',
    moveLeft: 'Move left',
    moveRight: 'Move right',
    moveTo: 'Move to stage',
    delete: 'Delete',
    menu: 'Card actions',
    drag: 'Drag card',
    checklist: (done: number, total: number) => `${done}/${total}`,
    moreAssignees: (count: number) => `+${count}`,
    scheduledBadge: 'Scheduled',
    noDue: 'No target date',
    noLabels: 'no labels',
    due: (due: Due) => dueOptions.find((option) => option.value === due)?.label ?? '—',
    ariaLabel: (title: string, column: string, labelNames: string, due: string, code: string) =>
      `${title}, ${code}. Stage: ${column}. Labels: ${labelNames}. Target date: ${due}.`,
  },
  modal: {
    eyebrow: 'Episode brief',
    close: 'Close episode brief',
    titleLabel: 'Title',
    descriptionLabel: 'Episode brief',
    descriptionPlaceholder: 'Angle, guest context, tape references, or edit notes…',
    labelsLabel: 'Labels',
    dueLabel: 'Target date',
    stageLabel: 'Production stage',
    checklistLabel: 'Production checklist',
    checklistProgress: (done: number, total: number) =>
      total ? `${done} of ${total} steps complete` : 'No checklist steps yet',
    assigneesLabel: 'Assign crew',
    assigneesHint: 'Select every crew member responsible for this card.',
    noChecks: 'No production steps yet — add the next step below.',
    addItem: 'Add checklist item',
    addItemPlaceholder: 'Next production step…',
    add: 'Add',
    removeItem: (text: string) => `Remove ${text}`,
    delete: 'Delete card',
    done: 'Done',
    saved: 'Saved',
    noDue: 'No target date',
    toggleItem: (text: string) => `Toggle ${text}`,
  },
  toasts: {
    added: 'Pitch added',
    removed: 'Card removed',
    undo: 'Undo',
    moved: (column: string) => `Moved to ${column}`,
    restored: 'Sample episode pipeline restored',
    dismiss: 'Dismiss notification',
  },
  announcements: {
    moved: (title: string, column: string) => `${title} moved to ${column}`,
    added: (title: string, column: string) => `${title} added to ${column}`,
  },
  footer: {
    note: `${STUDIO} · Fictional podcast production board`,
    storage: 'Saved locally in this browser',
    memoryOnly: 'Storage unavailable · changes kept in memory',
  },
} as const

export function createSeedCards(): Record<string, Card> {
  return Object.fromEntries(
    seedCards.map((card) => [
      card.id,
      {
        ...card,
        labels: [...card.labels],
        assignees: [...card.assignees],
        checks: card.checks.map((item) => ({ ...item })),
      },
    ]),
  )
}

export function createSeedColumns(): ColumnState[] {
  return seedColumns.map((column) => ({ ...column, cardIds: [...column.cardIds] }))
}
