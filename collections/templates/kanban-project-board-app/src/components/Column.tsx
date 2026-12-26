import { motion, useReducedMotion } from 'motion/react'
import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { copy, type Card, type ColumnDefinition, type ColumnId } from '../content'
import type { DragSession } from '../lib/dnd'
import CardTile from './CardTile'
import ColumnHeader from './ColumnHeader'
import Composer from './Composer'

interface ColumnProps {
  definition: ColumnDefinition
  index: number
  cards: Card[]
  shownCount: number
  filtered: boolean
  drag: DragSession | null
  matches: (card: Card) => boolean
  onOpen: (cardId: string) => void
  onMove: (cardId: string, direction: -1 | 1) => void
  onMoveTo: (cardId: string, columnId: ColumnId) => void
  onDelete: (cardId: string) => void
  onAdd: (title: string) => Card | null
  onDragStart: (event: ReactPointerEvent<HTMLSpanElement>, card: Card, index: number) => void
  canMoveLeft: boolean
  canMoveRight: boolean
}

function DropPlaceholder({ height }: { height: number }) {
  return (
    <div
      aria-hidden="true"
      className="animate-placeholder shrink-0 rounded-xl border border-dashed border-cobalt/50 bg-cobalt/10"
      style={{ height }}
    />
  )
}

export default function Column({
  definition,
  index,
  cards,
  shownCount,
  filtered,
  drag,
  matches,
  onOpen,
  onMove,
  onMoveTo,
  onDelete,
  onAdd,
  onDragStart,
  canMoveLeft,
  canMoveRight,
}: ColumnProps) {
  const reduceMotion = useReducedMotion()
  const [composerOpen, setComposerOpen] = useState(false)
  const composerTriggerRef = useRef<HTMLButtonElement>(null)
  const hovered = drag?.hoveredColumnId === definition.id
  const visibleCards = drag ? cards.filter((card) => card.id !== drag.cardId) : cards

  return (
    <motion.section
      data-column-id={definition.id}
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.22, delay: reduceMotion ? 0 : index * 0.04 }}
      aria-label={definition.name}
      className={`flex min-w-0 flex-col self-start overflow-hidden rounded-xl border transition-[border-color,background-color,box-shadow] duration-150 ${
        hovered
          ? 'border-cobalt/60 bg-cobalt-mist/50 shadow-md'
          : 'border-line bg-subtle shadow-xs'
      }`}
    >
      <div className="h-1 w-full shrink-0" style={{ backgroundColor: definition.color }} aria-hidden="true" />
      <ColumnHeader
        column={definition}
        index={index}
        shown={shownCount}
        total={cards.length}
        filtered={filtered}
        composerOpen={composerOpen}
        onToggleComposer={() => setComposerOpen((value) => !value)}
        composerTriggerRef={composerTriggerRef}
      />
      <div className="px-2.5 pb-2.5">
        {composerOpen && (
          <Composer
            onAdd={onAdd}
            onClose={() => setComposerOpen(false)}
            returnFocusRef={composerTriggerRef}
          />
        )}
        <div className="flex min-h-20 flex-col gap-2.5">
          {visibleCards.map((card, cardIndex) => (
            <div key={card.id} className="contents">
              {hovered && drag.dropIndex === cardIndex && <DropPlaceholder height={drag.height} />}
              <CardTile
                card={card}
                column={definition}
                index={cardIndex}
                matches={matches(card)}
                onOpen={() => onOpen(card.id)}
                onMove={(direction) => onMove(card.id, direction)}
                onMoveTo={(targetId) => onMoveTo(card.id, targetId)}
                onDelete={() => onDelete(card.id)}
                onDragStart={(event) => onDragStart(event, card, cardIndex)}
                canMoveLeft={canMoveLeft}
                canMoveRight={canMoveRight}
              />
            </div>
          ))}
          {hovered && drag.dropIndex >= visibleCards.length && <DropPlaceholder height={drag.height} />}
        </div>
        {cards.length === 0 && !drag && (
          <div className="flex min-h-20 items-center justify-center rounded-lg border border-dashed border-line px-3 py-4 text-center text-xs font-medium text-muted">
            {copy.board.emptyByColumn[definition.id]}
          </div>
        )}
        {cards.length > 0 && shownCount === 0 && !drag && (
          <p className="pt-2.5 text-center text-[11px] font-medium text-muted">{copy.board.noMatches}</p>
        )}
      </div>
    </motion.section>
  )
}
