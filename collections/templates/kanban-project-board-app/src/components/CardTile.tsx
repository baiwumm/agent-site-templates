import { Check, GripVertical } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { copy, labels, type Card, type ColumnDefinition, type ColumnId } from '../content'
import { cardCode } from '../lib/brand'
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
  onMoveTo?: (columnId: ColumnId) => void
  onDelete?: () => void
  onDragStart?: (event: ReactPointerEvent<HTMLSpanElement>) => void
  canMoveLeft?: boolean
  canMoveRight?: boolean
}

function CardBody({ card }: { card: Card }) {
  const completed = card.checks.filter((item) => item.done).length
  return (
    <>
      <div className="line-clamp-2 text-sm font-bold leading-5 text-ink">{card.title}</div>
      {card.labels.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {card.labels.map((labelId) => (
            <LabelDot key={labelId} labelId={labelId} />
          ))}
        </div>
      )}
      <div className="mt-3 flex min-h-6 items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <DueChip card={card} />
          {card.checks.length > 0 && (
            <span className="inline-flex items-center gap-0.5 font-mono text-[10px] font-bold tabular-nums text-muted">
              <Check size={11} strokeWidth={2.25} aria-hidden="true" />
              {copy.card.checklist(completed, card.checks.length)}
            </span>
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
  onMoveTo,
  onDelete,
  onDragStart,
  canMoveLeft = true,
  canMoveRight = true,
}: CardTileProps) {
  const reduceMotion = useReducedMotion()
  const code = cardCode(card.id)

  const header = (
    <div className="flex h-7 items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="font-mono text-[10px] font-bold tracking-wide text-muted">{code}</span>
        {card.done && (
          <span className="rounded bg-teal/10 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase leading-none text-teal-deep">
            {copy.card.scheduledBadge}
          </span>
        )}
      </div>
      {!ghost && (
        <div className="flex shrink-0 items-center gap-0.5">
          <span
            title={copy.card.drag}
            aria-hidden="true"
            onPointerDown={onDragStart}
            className="drag-handle flex h-7 w-6 cursor-grab items-center justify-center rounded-lg text-muted opacity-60 transition-opacity hover:bg-canvas hover:text-ink hover:opacity-100 group-hover:opacity-100 active:cursor-grabbing"
          >
            <GripVertical size={14} strokeWidth={2} aria-hidden="true" />
          </span>
        </div>
      )}
    </div>
  )

  if (ghost) {
    return (
      <div className="relative rounded-xl border border-cobalt/30 bg-surface p-3 shadow-lg">
        <span
          aria-hidden="true"
          className="absolute bottom-3 left-0 top-3 w-0.5 rounded-r-full"
          style={{ backgroundColor: column.color }}
        />
        {header}
        <CardBody card={card} />
      </div>
    )
  }

  const labelNames = card.labels
    .map((labelId) => labels.find((label) => label.id === labelId)?.name)
    .filter(Boolean)
    .join(', ')
  const ariaLabel = copy.card.ariaLabel(
    card.title,
    column.name,
    labelNames || copy.card.noLabels,
    card.due ? copy.card.due(card.due) : copy.card.noDue,
    code,
  )

  return (
    <motion.article
      layout={reduceMotion ? false : 'position'}
      layoutId={reduceMotion ? undefined : card.id}
      data-card-id={card.id}
      data-card-index={index}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: matches ? 1 : 0.25, y: 0 }}
      whileHover={matches && !reduceMotion ? { y: -2 } : undefined}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 0.18, delay: index * 0.02, layout: { type: 'spring', stiffness: 340, damping: 30 } }
      }
      className="group relative shrink-0 rounded-xl border border-line bg-surface p-3 pl-3.5 shadow-sm transition-shadow duration-150 hover:shadow-md"
    >
      <span
        aria-hidden="true"
        className="absolute bottom-3 left-0 top-3 w-0.5 rounded-r-full"
        style={{ backgroundColor: column.color }}
      />
      <div className="flex h-7 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="font-mono text-[10px] font-bold tracking-wide text-muted">{code}</span>
          {card.done && (
            <span className="rounded bg-teal/10 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase leading-none text-teal-deep">
              {copy.card.scheduledBadge}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <span
            title={copy.card.drag}
            aria-hidden="true"
            onPointerDown={onDragStart}
            className="drag-handle flex h-7 w-6 cursor-grab items-center justify-center rounded-lg text-muted opacity-60 transition-opacity hover:bg-canvas hover:text-ink hover:opacity-100 group-hover:opacity-100 active:cursor-grabbing"
          >
            <GripVertical size={14} strokeWidth={2} aria-hidden="true" />
          </span>
          <CardMenu
            currentColumnId={column.id}
            onOpen={() => onOpen?.()}
            onMove={(direction) => onMove?.(direction)}
            onMoveTo={(targetId) => onMoveTo?.(targetId)}
            onDelete={() => onDelete?.()}
            canMoveLeft={canMoveLeft}
            canMoveRight={canMoveRight}
          />
        </div>
      </div>
      <button type="button" aria-label={ariaLabel} onClick={onOpen} className="mt-1 block w-full rounded-lg text-left">
        <CardBody card={card} />
      </button>
    </motion.article>
  )
}
