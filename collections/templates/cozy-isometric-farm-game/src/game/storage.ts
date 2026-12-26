// Persistence helpers: one versioned localStorage key derived from the brand slug
// ("skyline-leafworks-tea-v1"), strict validation of everything read back, and safe
// fallbacks when storage is empty, corrupt or unavailable. Every access is guarded.

import { STORAGE_KEY, STORAGE_VERSION, copy, crops, type PhaseId, type ToolId } from '../content'
import {
  PHASE_IDS,
  TOOL_IDS,
  TILE_COUNT,
  announce,
  createInitialState,
  hydrateState,
  toPersisted,
  type GameState,
  type PersistedGame,
  type Tile,
} from './engine'

export { STORAGE_KEY }

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export interface LoadResult {
  state: GameState
  status: 'empty' | 'restored' | 'corrupt'
}

const MAX_DAY = 99999
const MAX_COINS = 9999999
const MAX_SEEDS = 9999

function defaultStorage(): StorageLike | null {
  try {
    if (typeof window === 'undefined') return null
    return window.localStorage
  } catch {
    return null
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isIntInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
}

/**
 * Parses and validates a saved payload. Returns null for anything that does not match
 * the current version, shape and game rules, so callers can start fresh safely.
 */
export function parsePersisted(raw: string): PersistedGame | null {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }

  if (!isRecord(data)) return null
  if (data.version !== STORAGE_VERSION) return null
  if (!isIntInRange(data.day, 1, MAX_DAY)) return null
  if (typeof data.phase !== 'string' || !PHASE_IDS.includes(data.phase as PhaseId)) return null
  if (!isIntInRange(data.coins, 0, MAX_COINS)) return null

  if (!Array.isArray(data.tiles) || data.tiles.length !== TILE_COUNT) return null

  const tiles: Tile[] = []
  for (const item of data.tiles) {
    if (!isRecord(item)) return null
    if (item.kind !== 'grass' && item.kind !== 'tilled') return null
    if (typeof item.watered !== 'boolean') return null
    if (!isIntInRange(item.progress, 0, 100)) return null

    let crop: number | null = null
    if (item.crop !== null) {
      if (!isIntInRange(item.crop, 0, crops.length - 1)) return null
      crop = item.crop
    }

    if (item.kind === 'grass') {
      // Unbuilt roof pavers must be empty, unprogressed and dry.
      if (crop !== null || item.progress !== 0 || item.watered) return null
    } else if (crop === null) {
      // An empty planter bed cannot carry progress or a misted flag.
      if (item.progress !== 0 || item.watered) return null
    } else {
      const growDays = crops[crop].growDays
      if (item.progress > growDays) return null
      // Ripe flushes are never misted: misting stops once a cultivar is ready.
      if (item.watered && item.progress >= growDays) return null
    }

    tiles.push({ kind: item.kind, crop, progress: item.progress, watered: item.watered })
  }

  if (!Array.isArray(data.inventory) || data.inventory.length !== crops.length) return null
  const inventory: number[] = []
  for (const amount of data.inventory) {
    if (!isIntInRange(amount, 0, MAX_SEEDS)) return null
    inventory.push(amount)
  }

  if (typeof data.selectedTool !== 'string' || !TOOL_IDS.includes(data.selectedTool as ToolId)) {
    return null
  }
  if (!isIntInRange(data.selectedSeed, 0, crops.length - 1)) return null

  return {
    version: STORAGE_VERSION,
    day: data.day,
    phase: data.phase as PhaseId,
    coins: data.coins,
    tiles,
    inventory,
    selectedTool: data.selectedTool as ToolId,
    selectedSeed: data.selectedSeed,
  }
}

/** Loads saved progress, falling back to a fresh initial rooftop on corrupt data. */
export function loadGame(storage: StorageLike | null = defaultStorage()): LoadResult {
  if (!storage) {
    return {
      state: announce(createInitialState(), copy.notices.freshFarm, 'info', 2800),
      status: 'corrupt',
    }
  }

  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch {
    return {
      state: announce(createInitialState(), copy.notices.freshFarm, 'info', 2800),
      status: 'corrupt',
    }
  }

  if (raw === null) {
    return { state: createInitialState(), status: 'empty' }
  }

  const parsed = parsePersisted(raw)
  if (!parsed) {
    return {
      state: announce(createInitialState(), copy.notices.freshFarm, 'info', 2800),
      status: 'corrupt',
    }
  }

  return { state: hydrateState(parsed), status: 'restored' }
}

/** Writes the persisted slice under this game's versioned key. Returns false if storage refused. */
export function saveGame(state: GameState, storage: StorageLike | null = defaultStorage()): boolean {
  if (!storage) return false
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(toPersisted(state)))
    return true
  } catch {
    return false
  }
}

/** Removes only this game's key; nothing else in localStorage is touched. */
export function clearGame(storage: StorageLike | null = defaultStorage()): boolean {
  if (!storage) return false
  try {
    storage.removeItem(STORAGE_KEY)
    return true
  } catch {
    return false
  }
}
