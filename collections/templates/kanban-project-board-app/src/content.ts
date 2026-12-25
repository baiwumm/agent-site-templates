export const meta = {
  title: 'Kettle Launch — project board',
  description:
    'A calm, paper-toned kanban project board for a small kitchen-goods product launch — drag cards, edit details, filter and keep everything in this browser.',
}

export const BOARD = 'Kettle Launch'
export const PROJECT = 'a small kitchen-goods product launch'

export type ColumnId = 'backlog' | 'week' | 'progress' | 'done'
export type Due = 'today' | 'tomorrow' | 'in 3 days' | 'next week' | null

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
}

export interface ColumnState {
  id: ColumnId
  cardIds: string[]
}

export const teammates = [
  { initials: 'AR', name: 'Alina Rios', color: '#C0603A', textColor: '#FFFFFF' },
  { initials: 'JT', name: 'Jonah Tan', color: '#C9931B', textColor: '#22201B' },
  { initials: 'PV', name: 'Priya Verma', color: '#8B5CB8', textColor: '#FFFFFF' },
  { initials: 'MB', name: 'Marcus Brand', color: '#7B8F4A', textColor: '#22201B' },
] as const

export const labels = [
  { id: 'design', name: 'design', color: '#C0603A' },
  { id: 'copy', name: 'copy', color: '#C9931B' },
  { id: 'build', name: 'build', color: '#8B5CB8' },
  { id: 'ops', name: 'ops', color: '#7B8F4A' },
] as const

export const columns: ColumnDefinition[] = [
  { id: 'backlog', name: 'Backlog', color: '#6B665B' },
  { id: 'week', name: 'This week', color: '#C9931B' },
  { id: 'progress', name: 'In progress', color: '#C0603A' },
  { id: 'done', name: 'Done', color: '#7B8F4A' },
]

const check = (text: string, done = false): CheckItem => ({ text, done })

export const seedCards: Card[] = [
  {
    id: 'photograph-pour-over',
    title: 'Photograph the pour-over set',
    desc: 'Style and photograph the pour-over set for the launch gallery.',
    labels: ['design', 'ops'],
    due: 'next week',
    assignees: ['AR'],
    checks: [check('borrow backdrop'), check('charge lights')],
  },
  {
    id: 'write-launch-note',
    title: 'Write the launch note',
    desc: 'Draft a short, warm note introducing the new kitchen collection.',
    labels: ['copy'],
    due: null,
    assignees: ['JT'],
    checks: [check('draft'), check('edit'), check('proofread')],
  },
  {
    id: 'pick-packaging-insert',
    title: 'Pick packaging insert card',
    desc: 'Choose the small insert that explains care and thanks the buyer.',
    labels: ['design'],
    due: 'in 3 days',
    assignees: ['AR'],
    checks: [check('compare paper stocks'), check('request samples')],
  },
  {
    id: 'lock-bundle-price',
    title: 'Lock the bundle price',
    desc: 'Set a bundle price that feels generous without squeezing the margin.',
    labels: ['ops'],
    due: 'tomorrow',
    assignees: ['MB'],
    checks: [check('check margins'), check('confirm bundle saving')],
  },
  {
    id: 'size-enamel-mugs',
    title: 'Size chart for enamel mugs',
    desc: 'Make mug dimensions and capacity easy to compare at a glance.',
    labels: ['design'],
    due: 'tomorrow',
    assignees: ['PV'],
    checks: [check('measure samples', true), check('draw size guide'), check('check copy')],
  },
  {
    id: 'order-mailer-boxes',
    title: 'Order mailer boxes (200)',
    desc: 'Confirm the box size and place the first 200-unit mailer order.',
    labels: ['ops'],
    due: 'in 3 days',
    assignees: ['MB'],
    checks: [check('confirm supplier dieline')],
  },
  {
    id: 'build-product-page',
    title: 'Build the product page',
    desc: 'Assemble the launch page with product details, bundle and care notes.',
    labels: ['build'],
    due: 'tomorrow',
    assignees: ['JT', 'PV'],
    checks: [
      check('write product details', true),
      check('place bundle module', true),
      check('add care notes'),
      check('check mobile layout'),
      check('connect checkout'),
    ],
  },
  {
    id: 'cut-kettle-film',
    title: 'Cut the 20s kettle film',
    desc: 'Edit a tight twenty-second film showing the kettle in daily use.',
    labels: ['build'],
    due: 'today',
    overdue: true,
    assignees: ['AR'],
    checks: [check('select takes', true), check('assemble rough cut'), check('mix room tone'), check('export review')],
  },
  {
    id: 'proof-checkout-flow',
    title: 'Proof the checkout flow',
    desc: 'Run the purchase path from product view to confirmation and fix snags.',
    labels: ['build'],
    due: 'in 3 days',
    assignees: ['JT'],
    checks: [check('test guest checkout'), check('verify confirmation email'), check('check error states')],
  },
  {
    id: 'choose-name',
    title: 'Choose the name',
    desc: 'Choose a memorable name for the small kitchen-goods collection.',
    labels: ['copy'],
    due: 'next week',
    done: true,
    assignees: ['AR', 'JT'],
    checks: [check('shortlist names', true), check('check availability', true), check('team vote', true)],
  },
  {
    id: 'sign-co-packer',
    title: 'Sign the co-packer',
    desc: 'Approve the packing partner and lock the launch-week handoff.',
    labels: ['ops'],
    due: 'next week',
    done: true,
    assignees: ['MB'],
    checks: [check('review terms', true), check('confirm start date', true)],
  },
]

export const seedColumns: ColumnState[] = [
  { id: 'backlog', cardIds: ['photograph-pour-over', 'write-launch-note', 'pick-packaging-insert'] },
  { id: 'week', cardIds: ['lock-bundle-price', 'size-enamel-mugs', 'order-mailer-boxes'] },
  { id: 'progress', cardIds: ['build-product-page', 'cut-kettle-film', 'proof-checkout-flow'] },
  { id: 'done', cardIds: ['choose-name', 'sign-co-packer'] },
]

export const credit = {
  show: true,
  text: 'Template by VibeFather',
  url: 'https://vibefather.ai/t/kanban-project-board-app',
}

export const dueOptions: Array<{ value: Exclude<Due, null>; label: string }> = [
  { value: 'today', label: 'today' },
  { value: 'tomorrow', label: 'tomorrow' },
  { value: 'in 3 days', label: 'in 3 days' },
  { value: 'next week', label: 'next week' },
]

export const copy = {
  topbar: {
    planning: `Planning ${PROJECT}`,
    overdue: (count: number) => `overdue: ${count}`,
    reset: 'Reset board',
    resetTitle: 'Restore the sample board?',
    resetBody: 'Your changes go away.',
    cancel: 'Cancel',
    confirm: 'Restore sample',
    saved: 'Saved in this browser',
    saveError: 'Not saved — retry',
    saveErrorDetail: 'Browser storage is unavailable. Changes are only in memory.',
  },
  filters: {
    search: 'Search cards…',
    searchLabel: 'Search cards',
    overdue: 'Only overdue',
    showing: (shown: number, total: number) => `Showing ${shown} of ${total}`,
    clearSearch: 'Clear search',
    clear: 'Clear filters',
  },
  board: {
    switcherLabel: 'Choose a column',
    empty: 'Nothing here — enjoy it while it lasts.',
    noMatches: 'No matches in this column',
    wip: (count: number) => `wip ${count}/4`,
    count: (shown: number, total: number) => `${shown} of ${total} shown`,
  },
  card: {
    add: 'Add card',
    titlePlaceholder: 'Name this card…',
    addConfirm: 'Add card',
    cancel: 'Cancel',
    open: 'Open card',
    moveLeft: 'Move left',
    moveRight: 'Move right',
    delete: 'Delete',
    menu: 'Card actions',
    drag: 'Drag card',
    checklist: (done: number, total: number) => `${done}/${total}`,
    moreAssignees: (count: number) => `+${count}`,
    noDue: 'No due date',
    noLabels: '—',
    due: (due: Due) => due ?? '—',
    ariaLabel: (title: string, column: string, labelNames: string, due: string) =>
      `${title}. ${column}. Labels: ${labelNames}. Due: ${due}.`,
  },
  modal: {
    eyebrow: 'Card details',
    close: 'Close card',
    titleLabel: 'Card title',
    descriptionLabel: 'Description',
    descriptionPlaceholder: 'Add a little context…',
    labelsLabel: 'Labels',
    dueLabel: 'Due',
    checklistLabel: 'Checklist',
    assigneesLabel: 'Assignees',
    noChecks: 'No subtasks yet.',
    addItem: 'Add item',
    addItemPlaceholder: 'A small next step…',
    add: 'Add',
    delete: 'Delete card',
    saved: 'Saved',
    noDue: '—',
    toggleItem: (text: string) => `Toggle ${text}`,
  },
  toasts: {
    removed: 'Card removed',
    undo: 'Undo',
    moved: (column: string) => `Moved to ${column}`,
    restored: 'Sample board restored',
    dismiss: 'Dismiss notification',
  },
  announcements: {
    moved: (title: string, column: string) => `${title} moved to ${column}`,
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
