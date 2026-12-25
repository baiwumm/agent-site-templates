// Derived labels and hints shared by the board, toolbelt inspector and accessibility
// names. All wording comes from src/content.ts.

import { copy, crops, formatCoins } from '../content'
import { isReady, tileCoords, type Tile } from './engine'

export type CropStage = 'seed' | 'sprout' | 'leafy' | 'ripe'

export function stageOf(tile: Tile): CropStage | null {
  if (tile.crop === null) return null
  const crop = crops[tile.crop]
  if (tile.progress <= 0) return 'seed'
  if (tile.progress >= crop.growDays) return 'ripe'
  return tile.progress / crop.growDays < 0.5 ? 'sprout' : 'leafy'
}

/** Short tile status used by the inspector, e.g. "Carrot · Ready to harvest". */
export function tileStatus(tile: Tile): string {
  const dot = copy.tile.dot
  if (tile.kind === 'grass') return `${copy.tile.grass.name}${dot}${copy.tile.grass.detail}`
  if (tile.crop === null) return `${copy.tile.tilled.name}${dot}${copy.tile.tilled.detail}`

  const name = crops[tile.crop].name
  if (isReady(tile)) return `${name}${dot}${copy.tile.ready.detail}`
  if (tile.watered) return `${name}${dot}${copy.tile.growingWatered.detail}`
  return `${name}${dot}${copy.tile.growingDry.detail}`
}

/** Leading inspector line: "Row 2, column 2 · Carrot · Ready to harvest". */
export function inspectorPrimary(tile: Tile, index: number): string {
  const { row, col } = tileCoords(index)
  return `${copy.tile.rowCol(row + 1, col + 1)}${copy.tile.dot}${tileStatus(tile)}`
}

/** Secondary inspector hint: the most useful next action for this tile. */
export function inspectorHint(
  tile: Tile,
  inventory: ReadonlyArray<number>,
  selectedSeed: number,
): string {
  if (tile.kind === 'grass') return copy.hints.grass

  if (tile.crop === null) {
    if ((inventory[selectedSeed] ?? 0) > 0) return copy.hints.tilled(crops[selectedSeed].name)
    if (inventory.some((amount) => amount > 0)) return copy.hints.tilledPickSeed
    return copy.hints.tilledBuySeed
  }

  const crop = crops[tile.crop]
  if (isReady(tile)) return copy.hints.ready(formatCoins(crop.sellValue))
  if (tile.watered) return copy.hints.growingWatered
  return copy.hints.growingDry(crop.name)
}

/** Accessible name for a tile, e.g. "Row 2, column 2: Carrot, ready to harvest". */
export function tileAriaLabel(tile: Tile, index: number): string {
  const { row, col } = tileCoords(index)
  let state: string

  if (tile.kind === 'grass') {
    state = copy.tile.a11y.grass
  } else if (tile.crop === null) {
    state = copy.tile.a11y.tilled
  } else {
    const name = crops[tile.crop].name
    if (isReady(tile)) state = `${name}, ${copy.tile.a11y.ready}`
    else if (tile.watered) state = `${name}, ${copy.tile.a11y.growingWatered}`
    else state = `${name}, ${copy.tile.a11y.growingDry}`
  }

  return `${copy.tile.rowCol(row + 1, col + 1)}: ${state}`
}
