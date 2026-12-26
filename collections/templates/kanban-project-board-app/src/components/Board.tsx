import { LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { columns, copy, type Card, type ColumnId, type ColumnState } from '../content'
import { hitTestColumn, verticalAutoScroll, type DragSession } from '../lib/dnd'
import { cardMatches } from '../lib/filters'
import { boardActions, type BoardFilters } from '../store/board'
import CardTile from './CardTile'
import Column from './Column'

interface BoardProps {
  columnState: ColumnState[]
  cards: Record<string, Card>
  filters: BoardFilters
  onOpen: (cardId: string) => void
  onDelete: (cardId: string) => void
  onToast: (message: string) => void
  onAnnounce: (message: string) => void
}

export default function Board({
  columnState,
  cards,
  filters,
  onOpen,
  onDelete,
  onToast,
  onAnnounce,
}: BoardProps) {
  const [drag, setDrag] = useState<DragSession | null>(null)
  const dragRef = useRef<DragSession | null>(null)
  const captureRef = useRef<HTMLElement | null>(null)
  const pointerRef = useRef<{ x: number; y: number } | null>(null)
  const scrollFrameRef = useRef<number | null>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const dragging = Boolean(drag)
  const filtered = Boolean(
    filters.q.trim() || filters.labels.length || filters.assignees.length || filters.overdueOnly,
  )

  useEffect(() => {
    if (!dragging) return

    const releaseCapture = (session: DragSession | null) => {
      const capture = captureRef.current
      captureRef.current = null
      if (capture && session && capture.hasPointerCapture(session.pointerId)) {
        capture.releasePointerCapture(session.pointerId)
      }
    }

    const cancel = () => {
      const session = dragRef.current
      dragRef.current = null
      pointerRef.current = null
      setDrag(null)
      releaseCapture(session)
    }

    const onPointerMove = (event: PointerEvent) => {
      const session = dragRef.current
      if (!session || event.pointerId !== session.pointerId) return
      event.preventDefault()
      pointerRef.current = { x: event.clientX, y: event.clientY }
      const hit = hitTestColumn(event.clientX, event.clientY, session.cardId)
      const next: DragSession = {
        ...session,
        x: event.clientX - session.offsetX,
        y: event.clientY - session.offsetY,
        hoveredColumnId: hit?.columnId ?? null,
        dropIndex: hit ? hit.index : session.dropIndex,
      }
      dragRef.current = next
      setDrag(next)
    }

    const onPointerUp = (event: PointerEvent) => {
      const session = dragRef.current
      if (!session || event.pointerId !== session.pointerId) return
      const hit = hitTestColumn(event.clientX, event.clientY, session.cardId)
      if (hit) {
        const changed = boardActions.moveCard(session.cardId, hit.columnId, hit.index)
        const targetDefinition = columns.find((item) => item.id === hit.columnId)
        const card = cards[session.cardId]
        if (changed && targetDefinition && card) {
          onToast(copy.toasts.moved(targetDefinition.name))
          onAnnounce(copy.announcements.moved(card.title, targetDefinition.name))
        }
      }
      cancel()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      cancel()
    }

    const onLostPointerCapture = (event: PointerEvent) => {
      if (dragRef.current?.pointerId === event.pointerId) cancel()
    }

    const onVisibilityChange = () => {
      if (document.hidden) cancel()
    }

    const autoScroll = () => {
      const pointer = pointerRef.current
      if (pointer) verticalAutoScroll(pointer.y)
      scrollFrameRef.current = window.requestAnimationFrame(autoScroll)
    }
    scrollFrameRef.current = window.requestAnimationFrame(autoScroll)

    const board = boardRef.current
    window.addEventListener('pointermove', onPointerMove, { passive: false })
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('blur', cancel)
    document.addEventListener('visibilitychange', onVisibilityChange)
    board?.addEventListener('lostpointercapture', onLostPointerCapture)
    return () => {
      if (scrollFrameRef.current !== null) window.cancelAnimationFrame(scrollFrameRef.current)
      scrollFrameRef.current = null
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('blur', cancel)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      board?.removeEventListener('lostpointercapture', onLostPointerCapture)
    }
  }, [dragging, cards, onAnnounce, onToast])

  const startDrag = (
    event: ReactPointerEvent<HTMLSpanElement>,
    card: Card,
    columnId: ColumnId,
    index: number,
  ) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()
    event.stopPropagation()
    const tile = event.currentTarget.closest<HTMLElement>('[data-card-id]')
    const board = boardRef.current
    if (!tile || !board) return
    const rect = tile.getBoundingClientRect()
    board.setPointerCapture(event.pointerId)
    captureRef.current = board
    pointerRef.current = { x: event.clientX, y: event.clientY }
    const session: DragSession = {
      cardId: card.id,
      sourceColumnId: columnId,
      sourceIndex: index,
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      x: rect.left,
      y: rect.top,
      hoveredColumnId: columnId,
      dropIndex: index,
    }
    dragRef.current = session
    setDrag(session)
  }

  const focusCard = (cardId: string) => {
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(cardId)}"] button`)?.focus()
    })
  }

  const moveToStage = (cardId: string, targetColumnId: ColumnId) => {
    const target = columnState.find((column) => column.id === targetColumnId)
    const targetDefinition = columns.find((column) => column.id === targetColumnId)
    const card = cards[cardId]
    if (!target || !targetDefinition || !card) return
    const changed = boardActions.moveCard(cardId, target.id, target.cardIds.length)
    if (changed) {
      onToast(copy.toasts.moved(targetDefinition.name))
      onAnnounce(copy.announcements.moved(card.title, targetDefinition.name))
    }
    focusCard(cardId)
  }

  const moveFromMenu = (cardId: string, direction: -1 | 1) => {
    const sourceIndex = columnState.findIndex((column) => column.cardIds.includes(cardId))
    const target = columnState[sourceIndex + direction]
    if (!target) return
    moveToStage(cardId, target.id)
  }

  const ghostCard = drag ? cards[drag.cardId] : null
  const ghostColumn = drag ? columns.find((column) => column.id === drag.sourceColumnId) : null

  return (
    <>
      <LayoutGroup>
        <div ref={boardRef} className="grid grid-cols-1 items-start gap-4 pb-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5" aria-label={copy.board.label}>
          {columnState.map((column, index) => {
            const definition = columns.find((item) => item.id === column.id)!
            const columnCards = column.cardIds
              .map((id) => cards[id])
              .filter((card): card is Card => Boolean(card))
            return (
              <Column
                key={column.id}
                definition={definition}
                index={index}
                cards={columnCards}
                shownCount={columnCards.filter((card) => cardMatches(card, filters)).length}
                filtered={filtered}
                drag={drag}
                matches={(card) => cardMatches(card, filters)}
                onOpen={onOpen}
                onMove={moveFromMenu}
                onMoveTo={moveToStage}
                onDelete={onDelete}
                onAdd={(title) => {
                  const created = boardActions.addCard(column.id, title)
                  if (created) {
                    onToast(copy.toasts.added)
                    onAnnounce(copy.announcements.added(created.title, definition.name))
                  }
                  return created
                }}
                onDragStart={(event, card, cardIndex) => startDrag(event, card, column.id, cardIndex)}
                canMoveLeft={index > 0}
                canMoveRight={index < columnState.length - 1}
              />
            )
          })}
        </div>
      </LayoutGroup>
      {drag && ghostCard && ghostColumn && (
        <motion.div
          className="pointer-events-none fixed left-0 top-0 z-70"
          style={{ width: drag.width, height: drag.height, x: drag.x, y: drag.y }}
          initial={reduceMotion ? false : { scale: 1, rotate: 0 }}
          animate={{ scale: reduceMotion ? 1 : 1.02, rotate: reduceMotion ? 0 : 1.5 }}
          transition={{ duration: reduceMotion ? 0 : 0.12 }}
        >
          <CardTile card={ghostCard} column={ghostColumn} index={drag.sourceIndex} ghost />
        </motion.div>
      )}
    </>
  )
}
