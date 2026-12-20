import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { columns, copy, type Card, type ColumnId, type ColumnState } from '../content'
import {
  horizontalAutoScroll,
  hitTestColumn,
  hitTestColumnSwitcher,
  type DragSession,
} from '../lib/dnd'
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
  const [activeColumn, setActiveColumn] = useState<ColumnId>('backlog')
  const [drag, setDrag] = useState<DragSession | null>(null)
  const activeColumnRef = useRef<ColumnId>('backlog')
  const dragRef = useRef<DragSession | null>(null)
  const captureRef = useRef<HTMLElement | null>(null)
  const pointerRef = useRef<{ x: number; y: number } | null>(null)
  const scrollFrameRef = useRef<number | null>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const dragging = Boolean(drag)
  const filtered = Boolean(filters.q.trim() || filters.labels.length || filters.overdueOnly)

  const selectColumn = (columnId: ColumnId) => {
    activeColumnRef.current = columnId
    setActiveColumn(columnId)
  }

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

      const mobile = window.matchMedia('(max-width: 899px)').matches
      const switchHit = mobile ? hitTestColumnSwitcher(event.clientX, event.clientY) : null
      if (switchHit) {
        if (activeColumnRef.current !== switchHit) {
          activeColumnRef.current = switchHit
          setActiveColumn(switchHit)
        }
        const targetCount = columnState.find((column) => column.id === switchHit)?.cardIds.length ?? 0
        const next: DragSession = {
          ...session,
          x: event.clientX - session.offsetX,
          y: event.clientY - session.offsetY,
          hoveredColumnId: switchHit,
          dropIndex: targetCount,
        }
        dragRef.current = next
        setDrag(next)
        return
      }

      const hit = hitTestColumn(event.clientX, event.clientY, session.cardId)
      const next: DragSession = {
        ...session,
        x: event.clientX - session.offsetX,
        y: event.clientY - session.offsetY,
        hoveredColumnId: hit?.columnId ?? null,
        dropIndex: hit?.index ?? session.dropIndex,
      }
      dragRef.current = next
      setDrag(next)
    }

    const onPointerUp = (event: PointerEvent) => {
      const session = dragRef.current
      if (!session || event.pointerId !== session.pointerId) return
      const directHit = hitTestColumn(event.clientX, event.clientY, session.cardId)
      const mobile = window.matchMedia('(max-width: 899px)').matches
      const switchHit = mobile ? hitTestColumnSwitcher(event.clientX, event.clientY) : null
      const targetColumnId = directHit?.columnId ?? switchHit ?? session.hoveredColumnId
      const targetCount = targetColumnId
        ? columnState.find((column) => column.id === targetColumnId)?.cardIds.length ?? 0
        : 0
      const dropIndex = directHit?.index ?? (switchHit ? targetCount : session.dropIndex)

      if (targetColumnId) {
        boardActions.moveCard(session.cardId, targetColumnId, dropIndex)
        const column = columns.find((item) => item.id === targetColumnId)
        const card = cards[session.cardId]
        if (column && card) onAnnounce(copy.announcements.moved(card.title, column.name))
        activeColumnRef.current = targetColumnId
        setActiveColumn(targetColumnId)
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
      if (pointer) horizontalAutoScroll(boardRef.current, pointer.x)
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
  }, [dragging, cards, columnState, onAnnounce])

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

  const moveFromMenu = (cardId: string, direction: -1 | 1) => {
    const sourceIndex = columnState.findIndex((column) => column.cardIds.includes(cardId))
    const target = columnState[sourceIndex + direction]
    const targetDefinition = columns.find((column) => column.id === target?.id)
    const card = cards[cardId]
    if (!target || !targetDefinition || !card) return
    boardActions.moveCard(cardId, target.id, target.cardIds.length)
    selectColumn(target.id)
    onToast(copy.toasts.moved(targetDefinition.name))
    onAnnounce(copy.announcements.moved(card.title, targetDefinition.name))
    focusCard(cardId)
  }

  const ghostCard = drag ? cards[drag.cardId] : null
  const ghostColumn = drag ? columns.find((column) => column.id === drag.sourceColumnId) : null

  return (
    <>
      <div
        className="mb-3 flex gap-2 overflow-x-auto pb-1 min-[900px]:hidden"
        role="group"
        aria-label={copy.board.switcherLabel}
      >
        {columnState.map((column) => {
          const definition = columns.find((item) => item.id === column.id)!
          const selected = activeColumn === column.id
          return (
            <button
              key={column.id}
              type="button"
              data-column-switch={column.id}
              aria-pressed={selected}
              onClick={() => selectColumn(column.id)}
              className={`flex h-9 shrink-0 items-center gap-2 rounded-full border px-3 text-[12px] font-semibold transition-colors ${
                selected ? 'border-spruce bg-spruce-mist text-spruce-deep' : 'border-line bg-panel text-softink'
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: definition.color }} aria-hidden="true" />
              {definition.name}
              <span className="font-mono text-[10px] tabular-nums">{column.cardIds.length}</span>
            </button>
          )
        })}
      </div>
      <LayoutGroup>
        <div
          ref={boardRef}
          className="board-scroll grid grid-cols-1 items-start gap-5 overflow-x-auto pb-4 min-[900px]:grid-cols-[repeat(4,minmax(300px,1fr))]"
        >
          {columnState.map((column, index) => {
            const definition = columns.find((item) => item.id === column.id)!
            const columnCards = column.cardIds.map((id) => cards[id]).filter((card): card is Card => Boolean(card))
            return (
              <Column
                key={column.id}
                definition={definition}
                index={index}
                cards={columnCards}
                shownCount={columnCards.filter((card) => cardMatches(card, filters)).length}
                filtered={filtered}
                activeOnMobile={activeColumn === column.id}
                drag={drag}
                matches={(card) => cardMatches(card, filters)}
                onOpen={onOpen}
                onMove={moveFromMenu}
                onDelete={onDelete}
                onAdd={(title) => boardActions.addCard(column.id, title)}
                onDragStart={(event, card, cardIndex) => startDrag(event, card, column.id, cardIndex)}
                canMoveLeft={index > 0}
                canMoveRight={index < columnState.length - 1}
              />
            )
          })}
        </div>
      </LayoutGroup>
      <AnimatePresence>
        {drag && ghostCard && ghostColumn && (
          <motion.div
            className="pointer-events-none fixed left-0 top-0 z-100"
            style={{ width: drag.width, height: drag.height, x: drag.x, y: drag.y }}
            initial={{ scale: 0.99, rotate: 0 }}
            animate={{
              scale: reduceMotion ? 1 : 1.02,
              rotate: reduceMotion ? 0 : 2,
              boxShadow: reduceMotion ? '0 0 0 rgba(34,32,27,0)' : '0 18px 40px rgba(34,32,27,0.18)',
            }}
            transition={{ duration: reduceMotion ? 0 : 0.12 }}
          >
            <CardTile card={ghostCard} column={ghostColumn} index={drag.sourceIndex} ghost />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
