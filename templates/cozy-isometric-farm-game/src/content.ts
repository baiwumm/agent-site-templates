// Single source of truth for the game's brand, numbers, crop definitions and every
// visible string. Change the values below to reskin the farm; components never carry
// default-specific copy of their own.

export interface CropColors {
  /** Main leaf colour for stems and mature foliage. */
  leaf: string
  /** Lighter leaf tint for highlights and young growth. */
  leafLight: string
  /** Ripe produce colour. */
  produce: string
  /** Shaded side of the produce. */
  produceDark: string
  /** Small ripe sparkle and seed accents. */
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

// ---------------------------------------------------------------------------
// Brand variables
// ---------------------------------------------------------------------------

export const brandConfig = {
  /** [BRAND] — game brand used in the header, document title and footer. */
  brand: 'Mossy Acres',
  /** [FARM_NAME] — the playable place. */
  farmName: 'Brindlebrook Farm',
  /** [SETTING] — woven into the day card introduction. */
  setting: 'a sheltered valley beside a slow river',
  /** [CURRENCY] — fictional soft currency, never real money. */
  currency: 'sun coins',
  /** [CROPS] — three comma-separated crop names in shop order. */
  cropsSpec: 'Carrot, Turnip, Strawberry',
  /** [CREDIT] — optional small inspiration credit in the footer. */
  credit: {
    show: true,
    text: 'Template by VibeFather',
    url: 'https://vibefather.ai/t/cozy-isometric-farm-game',
  },
} as const

export const BRAND_SLUG = slugify(brandConfig.brand)

// ---------------------------------------------------------------------------
// Palette (mirrored as CSS custom properties in src/styles.css)
// ---------------------------------------------------------------------------

export const palette = {
  parchment: '#F6EFD8',
  cream: '#FFF9EA',
  ink: '#304032',
  pine: '#2F5D50',
  moss: '#6E9B61',
  newLeaf: '#A8C686',
  earth: '#9A6248',
  furrow: '#6F4336',
  brook: '#78B7C2',
  sunbeam: '#F3C969',
  apricot: '#D9825B',
  blueHour: '#27344B',
  /** Moss nudged 4% towards white for alternating grass tiles. */
  grassLight: '#74A067',
  /** A darker moss for tile lips and ground accents. */
  mossDeep: '#5A8250',
  /** Furrow darkened by 16% for watered soil. */
  furrowWatered: '#5D382D',
  /** Earth darkened for watered soil edges. */
  earthWatered: '#81523C',
} as const

// ---------------------------------------------------------------------------
// Crops (shop order: index 0, 1, 2)
// ---------------------------------------------------------------------------

/** Per-crop balance values and artwork colours, matched to [CROPS] by position. */
export const CROP_DEFINITIONS: ReadonlyArray<Omit<CropDefinition, 'id' | 'name'>> = [
  {
    growDays: 2,
    seedCost: 4,
    sellValue: 9,
    colors: {
      leaf: '#5F8B54',
      leafLight: '#A8C686',
      produce: '#E08A4F',
      produceDark: '#C26A38',
      accent: '#F3C969',
    },
  },
  {
    growDays: 3,
    seedCost: 6,
    sellValue: 14,
    colors: {
      leaf: '#6E9B61',
      leafLight: '#B4CF96',
      produce: '#F3E6D0',
      produceDark: '#D9825B',
      accent: '#F3C969',
    },
  },
  {
    growDays: 4,
    seedCost: 9,
    sellValue: 22,
    colors: {
      leaf: '#4F8A55',
      leafLight: '#8FBF77',
      produce: '#D9534F',
      produceDark: '#B03A3C',
      accent: '#F3C969',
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

// ---------------------------------------------------------------------------
// Game configuration
// ---------------------------------------------------------------------------

export const GRID_SIZE = 6
export const STORAGE_VERSION = 1
/** Versioned key derived from the brand slug, e.g. "mossy-acres-farm-v1". */
export const STORAGE_KEY = `${BRAND_SLUG}-farm-v${STORAGE_VERSION}`

export const INITIAL_DAY = 1
export const INITIAL_COINS = 30
export const INITIAL_INVENTORY: ReadonlyArray<number> = [2, 1, 0]
/** Zero-based tile index that the inspector reports before any tile is touched: row 2, column 2. */
export const INITIAL_INSPECTED = 1 * GRID_SIZE + 1

export const INITIAL_TILE_OVERRIDES: ReadonlyArray<InitialTileOverride> = [
  { row: 1, col: 1, kind: 'tilled', crop: 0, progress: 2, watered: false },
  { row: 1, col: 2, kind: 'tilled', crop: 0, progress: 1, watered: true },
  { row: 2, col: 1, kind: 'tilled', crop: 1, progress: 1, watered: false },
  { row: 2, col: 2, kind: 'tilled', crop: 2, progress: 2, watered: true },
  { row: 3, col: 2, kind: 'tilled', crop: null, progress: 0, watered: false },
]

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

/** "30 sun coins", or "1 sun coin" for a single unit. */
export function formatCoins(amount: number, currency: string = brandConfig.currency): string {
  const unit = amount === 1 && currency.endsWith('s') ? currency.slice(0, -1) : currency
  return `${amount} ${unit}`
}

export function formatDays(days: number): string {
  return `${days} ${days === 1 ? 'day' : 'days'}`
}

// ---------------------------------------------------------------------------
// Interface copy
// ---------------------------------------------------------------------------

export type ToolId = 'till' | 'plant' | 'water' | 'harvest'
export type PhaseId = 'morning' | 'dusk' | 'night'

export interface ToolCopy {
  id: ToolId
  name: string
  hint: string
}

export const tools: ReadonlyArray<ToolCopy> = [
  { id: 'till', name: 'Till', hint: 'Turn grass into soft soil.' },
  { id: 'plant', name: 'Plant', hint: 'Choose a seed, then plant in tilled soil.' },
  { id: 'water', name: 'Water', hint: 'Water crops so they grow overnight.' },
  { id: 'harvest', name: 'Harvest', hint: `Gather ripe crops for ${brandConfig.currency}.` },
]

export const copy = {
  header: {
    help: 'How to play',
    newGame: 'New game',
    saved: 'Saved on this device',
    saving: 'Saving…',
    saveFailed: 'Saving is unavailable in this browser',
    phases: {
      morning: 'Morning',
      dusk: 'Dusk',
      night: 'Night',
    } as Record<PhaseId, string>,
    dayShort: (day: number) => `Day ${day}`,
  },
  field: {
    label: 'YOUR FIELD',
    instruction: 'Choose a tool, then choose a tile.',
    endingInstruction: 'The day is turning over the farm.',
  },
  tile: {
    rowCol: (row: number, col: number) => `Row ${row}, column ${col}`,
    dot: ' · ',
    grass: { name: 'Grass', detail: 'Open ground' },
    tilled: { name: 'Tilled soil', detail: 'Ready to plant' },
    growingDry: { detail: 'Growing · Needs water' },
    growingWatered: { detail: 'Growing · Watered' },
    ready: { detail: 'Ready to harvest' },
    a11y: {
      grass: 'Grass, open ground',
      tilled: 'Tilled soil, ready to plant',
      growingDry: 'growing, needs water',
      growingWatered: 'growing, watered',
      ready: 'ready to harvest',
    },
  },
  hints: {
    grass: 'Till this tile to start a bed.',
    tilled: (cropName: string) => `Plant ${cropName} here.`,
    tilledPickSeed: 'Choose a stocked seed, then plant it.',
    tilledBuySeed: 'Buy a seed in the shop, then plant it.',
    growingDry: (cropName: string) => `Water this ${cropName} so it grows tonight.`,
    growingWatered: 'Watered — it grows when you end the day.',
    ready: (value: string) => `Harvest for ${value}.`,
  },
  reasons: {
    tillTilled: 'Only grass can be tilled.',
    plantGrass: 'Till this tile before planting.',
    plantOccupied: 'Something is already planted here.',
    plantNoStock: 'Choose a seed with stock.',
    waterGrass: 'Only planted soil can be watered.',
    waterEmpty: 'Plant a seed before watering.',
    waterAlready: 'This crop is already watered.',
    waterReady: 'This crop is ready to harvest.',
    harvestGrass: 'Only ripe crops can be harvested.',
    harvestEmpty: 'Nothing is ready to harvest here.',
    harvestGrowing: 'This crop is still growing.',
    buyPoor: `Not enough ${brandConfig.currency} yet.`,
  },
  dayCard: {
    title: 'Today on the farm',
    intro: `A fresh morning in ${brandConfig.setting}.`,
    steps: [
      '1. Till open grass.',
      '2. Plant from your seed pouch.',
      '3. Water before ending the day.',
    ],
    summary: 'Till, plant, water, then end the day.',
    guideToggle: 'How to play',
    endDay: 'End day',
    endDayBusy: 'Ending day…',
    endDayNote: 'Watered crops grow overnight.',
    notesTitle: 'Field notes',
    notesFacts: [`${GRID_SIZE} × ${GRID_SIZE} plots`, `${tools.length} tools`],
    notesSaved: 'Progress saved locally',
  },
  pouch: {
    title: 'Seed pouch',
    count: (amount: number) => `×${amount}`,
    chipAria: (name: string, amount: number) => `${name}, ${amount} in pouch`,
  },
  shop: {
    title: 'Seed shop',
    subtitle: 'A little stock for tomorrow.',
    buy: 'Buy 1',
    buyAria: (name: string, price: string) => `Buy 1 ${name} for ${price}`,
    grow: (days: number) => formatDays(days),
    sell: (value: string) => `sells ${value}`,
    poorNote: `Not enough ${brandConfig.currency} yet.`,
    stockLabel: 'Seed pouch & shop',
    stockCount: (total: number) => `${total} ${total === 1 ? 'seed' : 'seeds'}`,
  },
  sheet: {
    title: 'Seed pouch & shop',
    close: 'Close',
    balanceLabel: (value: string) => `${value} on hand`,
  },
  help: {
    title: 'A little routine',
    steps: [
      'Till a grass tile.',
      'Pick a seed and plant it in soil.',
      'Water it, then end the day.',
      'Harvest ripe crops and reinvest in seeds.',
    ],
    controls:
      'Mouse or touch: choose a tool and tap a tile. Keyboard: Tab to a tile and press Enter or Space.',
    close: "Let's grow",
  },
  reset: {
    title: 'Start a new farm?',
    body: "This clears this farm's crops, coins, and day count on this device.",
    keep: 'Keep farming',
    confirm: 'Start over',
  },
  footer: {
    tagline: `${brandConfig.brand} · A quiet little farming game`,
    saved: 'Progress stays in this browser.',
  },
  common: {
    close: 'Close',
  },
  notices: {
    freshFarm: 'A fresh farm is ready.',
    welcomeBack: 'Welcome back to Day 1.',
    dayBegins: (day: number, grown: number) => {
      if (grown <= 0) return `Day ${day} begins. No crops grew overnight.`
      if (grown === 1) return `Day ${day} begins. 1 crop grew.`
      return `Day ${day} begins. ${grown} crops grew.`
    },
  },
} as const
