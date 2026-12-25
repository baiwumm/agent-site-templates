import { copy, type Card } from '../content'
import { isDueSoon, isOverdue } from '../lib/due'

export default function DueChip({ card }: { card: Card }) {
  if (!card.due) return null
  const overdue = isOverdue(card)
  const soon = isDueSoon(card)
  const tone = card.done
    ? 'border border-moss/30 bg-moss/10 text-ink line-through'
    : overdue
      ? 'border border-clay/30 bg-clay/10 text-ink'
      : soon
        ? 'border border-ochre/30 bg-ochre/10 text-ink'
        : 'border border-transparent bg-board/70 text-softink'

  return (
    <span className={`inline-flex h-5 items-center rounded-full px-2 font-mono text-[11px] font-semibold tabular-nums ${tone}`}>
      {copy.card.due(card.due)}
    </span>
  )
}
