import { CalendarClock, Flag } from 'lucide-react'
import { copy, type Card } from '../content'
import { isDueSoon, isOverdue } from '../lib/due'

export default function DueChip({ card }: { card: Card }) {
  if (!card.due) return null
  const overdue = isOverdue(card)
  const soon = isDueSoon(card)
  const tone = card.done
    ? 'bg-teal/10 text-teal-deep'
    : overdue
      ? 'bg-coral/10 text-coral-deep'
      : soon
        ? 'bg-amber/10 text-amber-deep'
        : 'bg-canvas text-muted'

  return (
    <span className={`inline-flex h-5.5 shrink-0 items-center gap-1 rounded-md px-1.5 font-mono text-[10px] font-bold leading-none ${tone}`}>
      {overdue ? (
        <Flag size={10} strokeWidth={2.25} aria-hidden="true" />
      ) : (
        <CalendarClock size={11} strokeWidth={2} aria-hidden="true" />
      )}
      <span className={card.done ? 'line-through' : undefined}>{copy.card.due(card.due)}</span>
    </span>
  )
}
