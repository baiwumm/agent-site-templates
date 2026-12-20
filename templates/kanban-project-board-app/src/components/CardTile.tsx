import { Check, GripVertical } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { copy, labels, type Card, type ColumnDefinition } from '../content'
import AssigneeDots from './AssigneeDots'
import CardMenu from './CardMenu'
import DueChip from './DueChip'
import LabelDot from './LabelDot'

interface CardTileProps {
  card: Card
  column: ColumnDefinition
  index: number
  matches?: boolean
  ghost?: boolean
  onOpen?: () => void
  onMove?: (direction: -1 | 1) => void
  onDelete?: () => void
  onDragStart?: (event: ReactPointerEvent<HTMLSpanElement>) => void
  canMoveLeft?: boolean
  canMoveRight?: boolean
}

function CardBody({ card }: { card: Card }) {
  const completed = card.checks.filter((item) => item.done).length
  return (
    <>
      <div className="pr-12 text-[14px] font-medium leading-5 text-ink [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] overflow-hidden">
        {card.title}
      </div>
      {card.labels.length > 0 && (
        <div className="mt-2.5 flex items-center gap-1.5">
          {card.labels.map((labelId) => (
            <LabelDot key={labelId} labelId={labelId} />
          ))}
        </div>
      )}
      <div className="mt-3 flex min-h-4.5 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <DueChip card={card} />
          {card.checks.length > 0 && (
            <motion.span
              key={completed}
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center gap-1 font-mono text-[11px] font-medium tabular-nums text-softink"
            >
              <Check size={11} strokeWidth={1.75} aria-hidden="true" />
              {copy.card.checklist(completed, card.checks.length)}
            </motion.span>
          )}
        </div>
        <AssigneeDots assignees={card.assignees} />
      </div>
    </>
  )
}

export default function CardTile({
  card,
  column,
  index,
  matches = true,
  ghost = false,
  onOpen,
  onMove,
  onDelete,
  onDragStart,
  canMoveLeft = true,
  canMoveRight = true,
}: CardTileProps) {
  const reduceMotion = useReducedMotion()

  if (ghost) {
    return (
      <div className="rounded-[10px] border border-line bg-card p-3.5">
        <CardBody card={card} />
      </div>
    )
  }

  const labelNames = card.labels
    .map((labelId) => labels.find((label) => label.id === labelId)?.name)
    .filter(Boolean)
    .join(', ')
  const ariaLabel = copy.card.ariaLabel(card.title, column.name, labelNames || copy.card.noLabels, card.due ?? copy.card.noDue)

  return (
    <motion.article
      layout={reduceMotion ? false : 'position'}
      layoutId={reduceMotion ? undefined : card.id}
      data-card-id={card.id}
      data-card-index={index}
      initial={reduceMotion ? false : 'hidden'}
      animate="visible"
      variants={{
        hidden: { opacity: 0, y: 10, transition: { duration: 0.18, delay: index * 0.025 } },
        visible: {
          opacity: matches ? 1 : 0.22,
          y: matches ? 0 : 2,
          transition: { duration: 0.16 },
        },
      }}
      whileHover={matches && !reduceMotion ? { y: -2 } : undefined}
      transition={{ layout: { type: 'spring', stiffness: 320, damping: 28 } }}
      className="relative shrink-0"
    >
      <div className="group relative rounded-[10px] border border-line bg-card shadow-[0_1px_1px_rgba(34,32,27,0.03)] transition-shadow duration-150 hover:shadow-[0_5px_14px_rgba(34,32,27,0.07)]">
        <span
          aria-hidden="true"
          onPointerDown={onDragStart}
          className="drag-handle absolute right-9 top-2.5 z-10 flex h-7 w-5 cursor-grab items-center justify-center rounded-md text-softink opacity-0 transition-opacity duration-150 hover:bg-board hover:text-ink focus-visible:opacity-100 active:cursor-grabbing"
        >
          <GripVertical size={15} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <button
          type="button"
          aria-label={ariaLabel}
          onClick={onOpen}
          className="block w-full rounded-[10px] p-3.5 text-left"
        >
          <CardBody card={card} />
        </button>
        <CardMenu
          onOpen={() => onOpen?.()}
          onMove={(direction) => onMove?.(direction)}
          onDelete={() => onDelete?.()}
          canMoveLeft={canMoveLeft}
          canMoveRight={canMoveRight}
        />
      </div>
    </motion.article>
  )
}
