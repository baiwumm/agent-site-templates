// Pure game rules and transactions. React components dispatch the actions below and
// render the resulting state; nothing in here touches the DOM or storage.

import {
  GRID_SIZE,
  INITIAL_COINS,
  INITIAL_DAY,
  INITIAL_INSPECTED,
  INITIAL_INVENTORY,
  INITIAL_TILE_OVERRIDES,
  STORAGE_VERSION,
  copy,
  crops,
  formatCoins,
  type PhaseId,
  type ToolId,
} from '../content'

export const TILE_COUNT = GRID_SIZE * GRID_SIZE
export const TOOL_IDS: ReadonlyArray<ToolId> = ['till', 'plant', 'water', 'harvest']
export const PHASE_IDS: ReadonlyArray<PhaseId> = ['morning', 'dusk', 'night']

export type TileKind = 'grass' | 'tilled'

export interface Tile {
  kind: TileKind
  /** Index into `crops`, or null when the planter bed is empty. */
  crop: number | null
  /** Growth points earned so far, 0..growDays. */
  progress: number
  watered: boolean
}

export type NoticeTone = 'info' | 'warn' | 'success'

export interface Notice {
  id: number
  text: string
  tone: NoticeTone
  /** How long the toast stays visible, in milliseconds. */
  duration: number
}

export interface Delta {
  id: number
  text: string
  tone: 'spend' | 'earn'
  /** Cultivar whose cutting-tray count should pulse after an order. */
  crop: number | null
}

export type BoardEffect =
  | { id: number; kind: 'till' | 'plant' | 'water'; index: number }
  | { id: number; kind: 'harvest'; index: number; crop: number }
  | { id: number; kind: 'nudge'; index: number }

export interface GameState {
  // Persisted fields
  version: number
  day: number
  phase: PhaseId
  coins: number
  tiles: Tile[]
  inventory: number[]
  selectedTool: ToolId
  selectedSeed: number

  // Transient UI state (never written to storage)
  dayEnding: boolean
  transitionId: number
  grownOvernight: number | null
  inspected: number
  seq: number
  notice: Notice | null
  effect: BoardEffect | null
  delta: Delta | null
}

export interface PersistedGame {
  version: number
  day: number
  phase: PhaseId
  coins: number
  tiles: Tile[]
  inventory: number[]
  selectedTool: ToolId
  selectedSeed: number
}

export type GameAction =
  | { type: 'select-tool'; tool: ToolId }
  | { type: 'select-seed'; seed: number }
  | { type: 'inspect'; index: number }
  | { type: 'tile-action'; index: number }
  | { type: 'buy-seed'; crop: number }
  | { type: 'begin-day-end' }
  | { type: 'nightfall' }
  | { type: 'advance-day' }
  | { type: 'finish-day-end' }
  | { type: 'end-day-immediate' }
  | { type: 'dismiss-notice'; id: number }
  | { type: 'reset' }

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

export function createInitialTiles(): Tile[] {
  const tiles: Tile[] = Array.from({ length: TILE_COUNT }, () => ({
    kind: 'grass' as const,
    crop: null,
    progress: 0,
    watered: false,
  }))

  for (const override of INITIAL_TILE_OVERRIDES) {
    const index = override.row * GRID_SIZE + override.col
    if (index < 0 || index >= TILE_COUNT) continue
    tiles[index] = {
      kind: override.kind,
      crop: override.crop,
      progress: override.progress,
      watered: override.watered,
    }
  }

  return tiles
}

export function createInitialState(): GameState {
  return {
    version: STORAGE_VERSION,
    day: INITIAL_DAY,
    phase: 'morning',
    coins: INITIAL_COINS,
    tiles: createInitialTiles(),
    inventory: [...INITIAL_INVENTORY],
    selectedTool: 'till',
    selectedSeed: 0,
    dayEnding: false,
    transitionId: 0,
    grownOvernight: null,
    inspected: INITIAL_INSPECTED,
    seq: 0,
    notice: null,
    effect: null,
    delta: null,
  }
}

/** Rebuilds a live state from validated saved data. Any mid-transition sky phase settles to First light. */
export function hydrateState(saved: PersistedGame, notice: Notice | null = null): GameState {
  const base = createInitialState()
  return {
    ...base,
    day: saved.day,
    phase: 'morning',
    coins: saved.coins,
    tiles: saved.tiles.map((tile) => ({ ...tile })),
    inventory: [...saved.inventory],
    selectedTool: saved.selectedTool,
    selectedSeed: saved.selectedSeed,
    notice,
    seq: notice ? notice.id : 0,
  }
}

/** Attaches a transient toast/announcement without touching persisted progress. */
export function announce(
  state: GameState,
  text: string,
  tone: NoticeTone = 'info',
  duration = 2500,
): GameState {
  const id = state.seq + 1
  return { ...state, seq: id, notice: { id, text, tone, duration } }
}

export function toPersisted(state: GameState): PersistedGame {
  return {
    version: state.version,
    day: state.day,
    phase: state.phase,
    coins: state.coins,
    tiles: state.tiles.map((tile) => ({ ...tile })),
    inventory: [...state.inventory],
    selectedTool: state.selectedTool,
    selectedSeed: state.selectedSeed,
  }
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export function tileCoords(index: number): { row: number; col: number } {
  return { row: Math.floor(index / GRID_SIZE), col: index % GRID_SIZE }
}

export function isReady(tile: Tile): boolean {
  if (tile.crop === null) return false
  return tile.progress >= crops[tile.crop].growDays
}

export type TileCheck = { ok: true } | { ok: false; reason: string }

const OK: TileCheck = { ok: true }

/** Whether the given tool can legally act on a tile right now, and why not. */
export function checkTileAction(
  tile: Tile,
  tool: ToolId,
  inventory: ReadonlyArray<number>,
  selectedSeed: number,
): TileCheck {
  switch (tool) {
    case 'till':
      return tile.kind === 'grass' ? OK : { ok: false, reason: copy.reasons.tillTilled }

    case 'plant':
      if (tile.kind === 'grass') return { ok: false, reason: copy.reasons.plantGrass }
      if (tile.crop !== null) return { ok: false, reason: copy.reasons.plantOccupied }
      if ((inventory[selectedSeed] ?? 0) <= 0) return { ok: false, reason: copy.reasons.plantNoStock }
      return OK

    case 'water':
      if (tile.kind === 'grass') return { ok: false, reason: copy.reasons.waterGrass }
      if (tile.crop === null) return { ok: false, reason: copy.reasons.waterEmpty }
      if (tile.watered) return { ok: false, reason: copy.reasons.waterAlready }
      if (isReady(tile)) return { ok: false, reason: copy.reasons.waterReady }
      return OK

    case 'harvest':
      if (tile.kind === 'grass') return { ok: false, reason: copy.reasons.harvestGrass }
      if (tile.crop === null) return { ok: false, reason: copy.reasons.harvestEmpty }
      if (!isReady(tile)) return { ok: false, reason: copy.reasons.harvestGrowing }
      return OK
  }
}

export function isLegalTile(
  tile: Tile,
  tool: ToolId,
  inventory: ReadonlyArray<number>,
  selectedSeed: number,
): boolean {
  return checkTileAction(tile, tool, inventory, selectedSeed).ok
}

// ---------------------------------------------------------------------------
// Day rollover
// ---------------------------------------------------------------------------

/** Adds one growth point to every misted, not-yet-ready tea bush and clears misted flags. */
export function growOvernight(tiles: ReadonlyArray<Tile>): { tiles: Tile[]; grown: number } {
  let grown = 0

  const next = tiles.map((tile) => {
    if (tile.crop === null) {
      return tile.watered ? { ...tile, watered: false } : tile
    }

    const crop = crops[tile.crop]
    const ready = tile.progress >= crop.growDays

    if (tile.watered && !ready) {
      grown += 1
      return {
        ...tile,
        progress: Math.min(crop.growDays, tile.progress + 1),
        watered: false,
      }
    }

    return tile.watered ? { ...tile, watered: false } : tile
  })

  return { tiles: next, grown }
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'select-tool': {
      if (state.dayEnding || state.selectedTool === action.tool) return state
      return { ...state, selectedTool: action.tool }
    }

    case 'select-seed': {
      if (state.dayEnding) return state
      const seed = action.seed
      if (!Number.isInteger(seed) || seed < 0 || seed >= crops.length) return state
      // Choosing a cultivar with cuttings in stock also switches to the Plant tool.
      const nextTool: ToolId = (state.inventory[seed] ?? 0) > 0 ? 'plant' : state.selectedTool
      if (state.selectedSeed === seed && state.selectedTool === nextTool) return state
      return { ...state, selectedSeed: seed, selectedTool: nextTool }
    }

    case 'inspect': {
      const index = action.index
      if (!Number.isInteger(index) || index < 0 || index >= TILE_COUNT) return state
      if (state.inspected === index) return state
      return { ...state, inspected: index }
    }

    case 'tile-action': {
      const index = action.index
      if (state.dayEnding || !Number.isInteger(index) || index < 0 || index >= TILE_COUNT) {
        return state
      }

      const tile = state.tiles[index]
      const check = checkTileAction(tile, state.selectedTool, state.inventory, state.selectedSeed)

      if (!check.ok) {
        const id = state.seq + 1
        return {
          ...state,
          seq: id,
          notice: { id, text: check.reason, tone: 'warn', duration: 2500 },
          effect: { id, kind: 'nudge', index },
          delta: null,
        }
      }

      const id = state.seq + 1
      const tiles = state.tiles.slice()

      switch (state.selectedTool) {
        case 'till': {
          tiles[index] = { kind: 'tilled', crop: null, progress: 0, watered: false }
          return {
            ...state,
            seq: id,
            tiles,
            notice: null,
            delta: null,
            effect: { id, kind: 'till', index },
          }
        }

        case 'plant': {
          const crop = state.selectedSeed
          const inventory = state.inventory.slice()
          inventory[crop] -= 1
          tiles[index] = { kind: 'tilled', crop, progress: 0, watered: false }
          return {
            ...state,
            seq: id,
            tiles,
            inventory,
            notice: null,
            delta: null,
            effect: { id, kind: 'plant', index },
          }
        }

        case 'water': {
          tiles[index] = { ...tile, watered: true }
          return {
            ...state,
            seq: id,
            tiles,
            notice: null,
            delta: null,
            effect: { id, kind: 'water', index },
          }
        }

        case 'harvest': {
          const crop = tile.crop as number
          const value = crops[crop].sellValue
          tiles[index] = { kind: 'tilled', crop: null, progress: 0, watered: false }
          return {
            ...state,
            seq: id,
            tiles,
            coins: state.coins + value,
            notice: null,
            effect: { id, kind: 'harvest', index, crop },
            delta: { id, text: `+${formatCoins(value)}`, tone: 'earn', crop: null },
          }
        }
      }
    }

    case 'buy-seed': {
      if (state.dayEnding) return state
      const crop = action.crop
      if (!Number.isInteger(crop) || crop < 0 || crop >= crops.length) return state

      const cost = crops[crop].seedCost

      if (state.coins < cost) {
        const id = state.seq + 1
        return {
          ...state,
          seq: id,
          notice: { id, text: copy.reasons.buyPoor, tone: 'warn', duration: 2500 },
        }
      }

      const id = state.seq + 1
      const inventory = state.inventory.slice()
      inventory[crop] += 1
      return {
        ...state,
        seq: id,
        coins: state.coins - cost,
        inventory,
        notice: null,
        delta: { id, text: `-${formatCoins(cost)}`, tone: 'spend', crop },
      }
    }

    case 'begin-day-end': {
      if (state.dayEnding) return state
      return {
        ...state,
        dayEnding: true,
        phase: 'dusk',
        transitionId: state.transitionId + 1,
        grownOvernight: null,
        notice: null,
        effect: null,
        delta: null,
      }
    }

    case 'nightfall': {
      if (!state.dayEnding || state.phase !== 'dusk') return state
      return { ...state, phase: 'night' }
    }

    case 'advance-day': {
      if (!state.dayEnding || state.phase !== 'night' || state.grownOvernight !== null) {
        return state
      }
      const { tiles, grown } = growOvernight(state.tiles)
      return {
        ...state,
        day: state.day + 1,
        tiles,
        phase: 'night',
        grownOvernight: grown,
      }
    }

    case 'finish-day-end': {
      if (!state.dayEnding || state.grownOvernight === null) return state
      const id = state.seq + 1
      return {
        ...state,
        seq: id,
        dayEnding: false,
        phase: 'morning',
        grownOvernight: null,
        notice: {
          id,
          text: copy.notices.dayBegins(state.day, state.grownOvernight),
          tone: 'success',
          duration: 3200,
        },
      }
    }

    case 'end-day-immediate': {
      if (state.dayEnding) return state
      const { tiles, grown } = growOvernight(state.tiles)
      const day = state.day + 1
      const id = state.seq + 1
      return {
        ...state,
        seq: id,
        day,
        tiles,
        phase: 'morning',
        dayEnding: false,
        transitionId: state.transitionId + 1,
        grownOvernight: null,
        effect: null,
        delta: null,
        notice: {
          id,
          text: copy.notices.dayBegins(day, grown),
          tone: 'success',
          duration: 3200,
        },
      }
    }

    case 'dismiss-notice': {
      if (state.notice?.id !== action.id) return state
      return { ...state, notice: null }
    }

    case 'reset': {
      const base = createInitialState()
      const id = state.seq + 1
      return {
        ...base,
        seq: id,
        transitionId: state.transitionId + 1,
        notice: { id, text: copy.notices.welcomeBack, tone: 'success', duration: 2500 },
      }
    }
  }
}
