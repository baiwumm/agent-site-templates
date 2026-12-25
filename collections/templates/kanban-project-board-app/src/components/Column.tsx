import { motion, useReducedMotion } from 'motion/react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import {
  copy,
  type Card,
  type ColumnDefinition,
} from '../content'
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
  activeOnMobile: boolean
  drag: DragSession | null
  matches: (card: Card) => boolean
  onOpen: (cardId: string) => void
  onMove: (cardId: string, direction: -1 | 1) => void
  onDelete: (cardId: string) => void
  onAdd: (title: string) => void
  onDragStart: (event: ReactPointerEvent<HTMLSpanElement>, card: Card, index: number) => void
  canMoveLeft: boolean
  canMoveRight: boolean
}

function DropPlaceholder({ height }: { height: number }) {
  return (
    <div
      aria-hidden="true"
      className="shrink-0 animate-placeholder rounded-[10px] border border-line bg-board/45"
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
  activeOnMobile,
  drag,
  matches,
  onOpen,
  onMove,
  onDelete,
  onAdd,
  onDragStart,
  canMoveLeft,
  canMoveRight,
}: ColumnProps) {
  const reduceMotion = useReducedMotion()
  const hovered = drag?.hoveredColumnId === definition.id
  const source = drag?.sourceColumnId === definition.id
  const showDropHere = hovered && !source

  return (
    <motion.section
      data-column-id={definition.id}
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: reduceMotion ? 0 : index * 0.06 }}
      aria-label={definition.name}
      className={`${activeOnMobile ? 'flex' : 'hidden'} min-w-0 flex-col self-start rounded-xl border p-3.5 transition-[background-color,border-color,box-shadow] duration-150 min-[900px]:flex min-[900px]:min-w-75 ${
        hovered
          ? 'border-spruce/60 bg-spruce-mist shadow-[inset_0_0_0_1px_rgba(62,107,90,0.14),0_0_0_3px_rgba(62,107,90,0.07)]'
          : 'border-line bg-panel'
      }`}
    >
      <ColumnHeader column={definition} shown={shownCount} total={cards.length} filtered={filtered} />
      <div className="flex flex-col gap-3">
        {cards.map((card, cardIndex) => {
          if (drag?.cardId === card.id) {
            return <DropPlaceholder key={card.id} height={drag.height} />
          }
          return (
            <div key={card.id} className="contents">
              {showDropHere && drag.dropIndex === cardIndex && <DropPlaceholder height={drag.height} />}
              <CardTile
                card={card}
                column={definition}
                index={cardIndex}
                matches={matches(card)}
                onOpen={() => onOpen(card.id)}
                onMove={(direction) => onMove(card.id, direction)}
                onDelete={() => onDelete(card.id)}
                onDragStart={(event) => onDragStart(event, card, cardIndex)}
                canMoveLeft={canMoveLeft}
                canMoveRight={canMoveRight}
              />
            </div>
          )
        })}
        {showDropHere && drag.dropIndex >= cards.length && <DropPlaceholder height={drag.height} />}
      </div>
      {cards.length === 0 && !drag && (
        <div className="flex min-h-24 items-center justify-center px-5 text-center text-[12.5px] leading-5 text-softink">
          {copy.board.empty}
        </div>
      )}
      {cards.length > 0 && shownCount === 0 && !drag && (
        <div className="pt-3 text-center text-[12.5px] text-softink">{copy.board.noMatches}</div>
      )}
      <div className="mt-auto pt-1">
        <Composer onAdd={onAdd} />
      </div>
    </motion.section>
  )
}
