import type { ColumnId } from '../content'

export interface DragSession {
  cardId: string
  sourceColumnId: ColumnId
  sourceIndex: number
  pointerId: number
  pointerType: string
  offsetX: number
  offsetY: number
  width: number
  height: number
  x: number
  y: number
  hoveredColumnId: ColumnId | null
  dropIndex: number
}

export interface ColumnHit {
  columnId: ColumnId
  index: number
}

export function hitTestColumn(x: number, y: number, draggingCardId: string): ColumnHit | null {
  const elements = document.querySelectorAll<HTMLElement>('[data-column-id]')
  for (const element of elements) {
    if (element.offsetParent === null) continue
    const rect = element.getBoundingClientRect()
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) continue

    const columnId = element.dataset.columnId as ColumnId
    const tiles = Array.from(element.querySelectorAll<HTMLElement>('[data-card-id]')).filter(
      (tile) => tile.dataset.cardId !== draggingCardId,
    )
    let index = tiles.length
    for (let position = 0; position < tiles.length; position += 1) {
      const tileRect = tiles[position].getBoundingClientRect()
      if (y < tileRect.top + tileRect.height / 2) {
        index = position
        break
      }
    }
    return { columnId, index }
  }
  return null
}

export function hitTestColumnSwitcher(x: number, y: number): ColumnId | null {
  const elements = document.querySelectorAll<HTMLElement>('[data-column-switch]')
  for (const element of elements) {
    const rect = element.getBoundingClientRect()
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
      return element.dataset.columnSwitch as ColumnId
    }
  }
  return null
}

export function horizontalAutoScroll(container: HTMLElement | null, pointerX: number): void {
  if (!container) return
  const rect = container.getBoundingClientRect()
  const threshold = 56
  if (pointerX < rect.left + threshold) {
    container.scrollLeft -= Math.ceil((rect.left + threshold - pointerX) / 5)
  } else if (pointerX > rect.right - threshold) {
    container.scrollLeft += Math.ceil((pointerX - (rect.right - threshold)) / 5)
  }
}
