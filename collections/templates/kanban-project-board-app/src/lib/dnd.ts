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

export function verticalAutoScroll(pointerY: number): void {
  const viewportHeight = window.innerHeight
  const edge = 64
  if (pointerY < edge) {
    window.scrollBy(0, -Math.ceil((edge - pointerY) / 4))
  } else if (pointerY > viewportHeight - edge) {
    window.scrollBy(0, Math.ceil((pointerY - (viewportHeight - edge)) / 4))
  }
}
