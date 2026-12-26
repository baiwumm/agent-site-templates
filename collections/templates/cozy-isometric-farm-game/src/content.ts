// Single source of truth for brand, palette, cultivar balance, initial board state
// and every human-visible string in Skyline Leafworks.

export interface CropColors {
  /** Main mature foliage colour. */
  leaf: string
  /** Young leaf highlight. */
  leafLight: string
  /** Characteristic flush / bud colour. */
  produce: string
  /** Shaded bud or stem tone. */
  produceDark: string
  /** Small accent for sparkles and harvest rings. */
  accent: string
}

export interface CropDefinition {
  id: string
  name: string
  growDays: number
  seedCost: number
  sellValue: number
  colors: CropColors
}

export interface InitialTileOverride {
  row: number
  col: number
  kind: 'grass' | 'tilled'
  crop: number | null
  progress: number
  watered: boolean
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const brandConfig = {
  brand: 'Skyline Leafworks',
  rooftopName: 'Halcyon Roof · Block 14',
  tagline: 'Rooftop tea terraces',
  setting: 'twelve storeys above the morning tram lines',
  currency: 'tea tokens',
  cropsSpec: 'Silver Needle, Iron Goddess, Golden Tips',
} as const

export const BRAND_SLUG = slugify(brandConfig.brand)

export const palette = {
  ink: '#1E2D33',
  muted: '#586B73',
  panel: '#F7F8F4',
  panelSoft: '#EDF2F0',
  hairline: '#D8E0E0',
  cream: '#F7F8F4',
  teal: '#2C6E66',
  tealDeep: '#1F514C',
  terracotta: '#C4603E',
  ochre: '#E0A84B',
  slate: '#34484F',
  paver: '#A7B1B5',
  paverAlt: '#9DA8AC',
  paverSide: '#6E7B82',
  timber: '#8A5A3B',
  timberTop: '#B07B52',
  soil: '#4B372C',
  soilWet: '#38281F',
  brick: '#8E5240',
  brickDark: '#7A4436',
  coping: '#D7D3C8',
  mistBlue: '#9CC8D6',
  ochreDeep: '#B77E27',
} as const

export const CROP_DEFINITIONS: ReadonlyArray<Omit<CropDefinition, 'id' | 'name'>> = [
  {
    growDays: 2,
    seedCost: 4,
    sellValue: 10,
    colors: {
      leaf: '#7FA896',
      leafLight: '#B7D4C4',
      produce: '#F1EFE6',
      produceDark: '#C9CBBD',
      accent: '#E2B84B',
    },
  },
  {
    growDays: 3,
    seedCost: 6,
    sellValue: 15,
    colors: {
      leaf: '#2F6B53',
      leafLight: '#5E9A79',
      produce: '#3E8A63',
      produceDark: '#256346',
      accent: '#D7A94B',
    },
  },
  {
    growDays: 4,
    seedCost: 9,
    sellValue: 24,
    colors: {
      leaf: '#4B6A4A',
      leafLight: '#8B9F68',
      produce: '#D9943B',
      produceDark: '#B06A28',
      accent: '#F0D089',
    },
  },
]

export const crops: ReadonlyArray<CropDefinition> = brandConfig.cropsSpec
  .split(',')
  .map((name) => name.trim())
  .filter(Boolean)
  .slice(0, CROP_DEFINITIONS.length)
  .map((name, index) => ({
    id: slugify(name),
    name,
    ...CROP_DEFINITIONS[index],
  }))

export const GRID_SIZE = 6
export const STORAGE_VERSION = 1
/** Versioned key derived from the brand slug, e.g. "skyline-leafworks-tea-v1". */
export const STORAGE_KEY = `${BRAND_SLUG}-tea-v${STORAGE_VERSION}`

export const INITIAL_DAY = 1
export const INITIAL_COINS = 32
export const INITIAL_INVENTORY: ReadonlyArray<number> = [2, 1, 1]
/** Zero-based tile index reported by the inspector at first paint: R2 · C3. */
export const INITIAL_INSPECTED = 1 * GRID_SIZE + 2

export const INITIAL_TILE_OVERRIDES: ReadonlyArray<InitialTileOverride> = [
  { row: 1, col: 1, kind: 'tilled', crop: 0, progress: 2, watered: false },
  { row: 1, col: 2, kind: 'tilled', crop: 1, progress: 1, watered: true },
  { row: 1, col: 3, kind: 'tilled', crop: 0, progress: 1, watered: false },
  { row: 2, col: 1, kind: 'tilled', crop: 1, progress: 2, watered: false },
  { row: 2, col: 2, kind: 'tilled', crop: 1, progress: 3, watered: false },
  { row: 2, col: 3, kind: 'tilled', crop: 2, progress: 2, watered: true },
  { row: 3, col: 1, kind: 'tilled', crop: 2, progress: 4, watered: false },
  { row: 3, col: 2, kind: 'tilled', crop: 0, progress: 1, watered: true },
  { row: 3, col: 4, kind: 'tilled', crop: null, progress: 0, watered: false },
  { row: 4, col: 2, kind: 'tilled', crop: null, progress: 0, watered: false },
]

export function formatCoins(amount: number, currency: string = brandConfig.currency): string {
  const unit = amount === 1 && currency.endsWith('s') ? currency.slice(0, -1) : currency
  return `${amount} ${unit}`
}

export function formatDays(days: number): string {
  return `${days} ${days === 1 ? 'day' : 'days'}`
}

export type ToolId = 'till' | 'plant' | 'water' | 'harvest'
export type PhaseId = 'morning' | 'dusk' | 'night'

export interface ToolCopy {
  id: ToolId
  name: string
  hint: string
}

export const tools: ReadonlyArray<ToolCopy> = [
  { id: 'till', name: 'Build bed', hint: 'Frame a timber planter over a paver.' },
  { id: 'plant', name: 'Plant', hint: 'Set chosen tea cuttings into a planter bed.' },
  { id: 'water', name: 'Mist', hint: 'Mist foliage so leaves unfurl overnight.' },
  { id: 'harvest', name: 'Pluck', hint: `Pluck ripe flushes for ${brandConfig.currency}.` },
]

export const copy = {
  header: {
    help: 'How to play',
    newGame: 'New rooftop',
    saved: 'Saved on this device',
    saving: 'Saving…',
    saveFailed: 'Local save unavailable',
    phases: {
      morning: 'First light',
      dusk: 'Golden hour',
      night: 'Blue hour',
    } as Record<PhaseId, string>,
    phaseMoods: {
      morning: 'Cool mist lifts off the glass towers.',
      dusk: 'Amber light warms the brick coping.',
      night: 'City windows glow below the tea lights.',
    } as Record<PhaseId, string>,
    dayShort: (day: number) => `Day ${day}`,
    dayMono: (day: number) => `DAY ${String(day).padStart(2, '0')}`,
    market: 'Tea market',
    resetShort: 'Reset',
    helpShort: 'Help',
  },
  field: {
    label: 'HALCYON ROOF · 6 × 6 TERRACES',
    instruction: 'Choose a tool, then choose a roof tile.',
    endingInstruction: 'The sky is turning over the rooftops.',
    boardTitle: 'Halcyon Roof terraces',
    coord: (row: number, col: number) => `R${row} · C${col}`,
  },
  tile: {
    rowCol: (row: number, col: number) => `Row ${row}, column ${col}`,
    dot: ' · ',
    paver: { name: 'Roof paver', detail: 'Bare concrete slab' },
    planter: { name: 'Planter bed', detail: 'Timber-framed soil' },
    growingDry: { detail: 'Growing · Needs mist' },
    growingWatered: { detail: 'Growing · Misted' },
    ready: { detail: 'Ready to pluck' },
    a11y: {
      paver: 'Roof paver, bare concrete slab',
      planter: 'Planter bed, timber-framed soil',
      growingDry: 'growing, needs mist',
      growingWatered: 'growing, misted',
      ready: 'ready to pluck',
    },
  },
  hints: {
    paver: 'Build a planter bed on this paver first.',
    planter: (cropName: string) => `Set ${cropName} cuttings into this bed.`,
    planterPickSeed: 'Choose a stocked cultivar in the cutting tray first.',
    planterBuySeed: 'Order cuttings in the tea market first.',
    growingDry: (cropName: string) => `Mist this ${cropName} so leaves unfurl overnight.`,
    growingWatered: 'Misted — new growth arrives when you close the rooftop day.',
    ready: (value: string) => `Pluck ripe flushes for ${value}.`,
  },
  reasons: {
    tillTilled: 'Only a bare roof paver can take a new planter frame.',
    plantGrass: 'Build a planter bed on this paver first.',
    plantOccupied: 'A tea bush is already growing in this planter.',
    plantNoStock: 'Choose a cultivar with cuttings in your tray.',
    waterGrass: 'Build a planter bed and plant tea before misting.',
    waterEmpty: 'Plant tea cuttings before misting.',
    waterAlready: 'This foliage is already finely misted.',
    waterReady: 'These flushes are ripe — pluck them instead.',
    harvestGrass: 'Only ripe flushes can be plucked.',
    harvestEmpty: 'Nothing is planted in this planter yet.',
    harvestGrowing: 'Only ripe flushes can be plucked — mist and close the day.',
    buyPoor: `Not enough ${brandConfig.currency} yet.`,
  },
  dayCard: {
    kicker: 'Sky almanac',
    title: 'Rooftop almanac',
    intro: `A calm sky above ${brandConfig.setting}.`,
    steps: [
      'Build timber beds over concrete pavers.',
      'Plant cuttings from your cutting tray.',
      'Mist foliage before closing the rooftop day.',
      'Pluck ripe flushes and trade in the tea market.',
    ],
    summary: 'Build, plant, mist, then close the rooftop day.',
    guideToggle: 'Routine',
    endDay: 'Close rooftop day',
    endDayBusy: 'Turning the sky…',
    endDayShort: 'Close day',
    endDayDock: 'End day',
    endDayDockBusy: 'Closing…',
    endDayNote: 'Misted beds grow overnight.',
    notesTitle: 'Terrace notes',
    notesFacts: [`${GRID_SIZE} × ${GRID_SIZE} roof grid`, `${tools.length} terrace tools`],
    notesSaved: 'Progress saved locally',
  },
  pouch: {
    title: 'Cutting tray',
    subtitle: 'Ready to plant',
    count: (amount: number) => `×${amount}`,
    chipAria: (name: string, amount: number) => `${name} cuttings, ${amount} in cutting tray`,
  },
  shop: {
    title: 'Tea market',
    subtitle: 'Fresh cuttings delivered by bicycle courier.',
    buy: '+1',
    buyFull: 'Buy 1',
    buyAria: (name: string, price: string) => `Buy 1 ${name} cutting for ${price}`,
    grow: (days: number) => formatDays(days),
    growShort: (days: number) => `${days}d`,
    sell: (value: string) => `sells for ${value}`,
    sellShort: (value: string) => `sells ${value}`,
    priceAria: (name: string, price: string, days: string, value: string) =>
      `${name}, grows in ${days}, ${value}, costs ${price}`,
    poorNote: `Not enough ${brandConfig.currency} yet.`,
    dockNote: 'Market restocks never run out · cuttings stay in your tray',
    dockKicker: 'Tea market',
    stockLabel: 'Open tea market',
    marketShort: 'Market',
    stockCount: (total: number) => `${total} ${total === 1 ? 'cutting' : 'cuttings'}`,
  },
  sheet: {
    title: 'Tea market',
    kicker: `${brandConfig.rooftopName} · Courier`,
    close: 'Close',
    balanceLabel: (value: string) => `${value} on hand`,
  },
  help: {
    title: 'A rooftop tea routine',
    steps: [
      'Build timber planter beds over bare concrete roof pavers.',
      'Pick a cultivar in the Cutting tray and plant cuttings into an empty bed.',
      'Mist growing foliage so it gains one growth point overnight, then Close rooftop day.',
      'Pluck ripe flushes to earn tea tokens and order more cuttings in the Tea market.',
    ],
    controls:
      'Mouse or touch: choose a tool and select a roof tile. Keyboard: Tab to a tile and press Enter or Space; Escape closes dialogs.',
    close: 'Tend the terraces',
  },
  reset: {
    title: 'Start a new rooftop season?',
    body: 'This clears your planter beds, tea tokens, cutting stock and day count on this device.',
    keep: 'Keep tending',
    confirm: 'Start new season',
  },
  footer: {
    tagline: `${brandConfig.brand} · A rooftop tea garden game`,
    saved: 'Progress stays in this browser.',
  },
  rack: {
    title: 'Tools',
    count: '4 tools',
  },
  console: {
    mastheadKicker: 'Rooftop tea terraces',
    siteLabel: 'Roof site',
    gridLabel: `${GRID_SIZE} × ${GRID_SIZE} terrace grid`,
    gridBadge: `${GRID_SIZE} × ${GRID_SIZE}`,
    dockLabel: 'Rooftop controls',
    selectedTag: 'Planting',
  },
  hud: {
    inspectorLabel: 'Selected tile',
  },
  common: {
    close: 'Close',
  },
  notices: {
    freshFarm: 'A fresh rooftop season is ready.',
    welcomeBack: 'Welcome back to Halcyon Roof — Day 1.',
    dayBegins: (day: number, grown: number) => {
      if (grown <= 0) return `Day ${day} begins: no tea bushes grew overnight.`
      if (grown === 1) return `Day ${day} begins: 1 tea bush grew overnight.`
      return `Day ${day} begins: ${grown} tea bushes grew overnight.`
    },
  },
} as const
