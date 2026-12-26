import { Plus } from 'lucide-react'
import type { RefObject } from 'react'
import { copy, type ColumnDefinition } from '../content'
import { accentTintStyle } from '../lib/color'

interface ColumnHeaderProps {
  column: ColumnDefinition
  index: number
  shown: number
  total: number
  filtered: boolean
  composerOpen: boolean
  onToggleComposer: () => void
  composerTriggerRef: RefObject<HTMLButtonElement | null>
}

export default function ColumnHeader({
  column,
  index,
  shown,
  total,
  filtered,
  composerOpen,
  onToggleComposer,
  composerTriggerRef,
}: ColumnHeaderProps) {
  return (
    <div className="px-3 pt-3">
      <div className="flex items-center gap-2">
        <span
          className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md px-1 font-mono text-[11px] font-bold"
          style={accentTintStyle(column.color)}
          aria-hidden="true"
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        <h2 className="min-w-0 flex-1 text-sm font-bold leading-5 text-ink">{column.name}</h2>
        <span
          className="rounded-full border border-line bg-surface px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-muted"
          aria-label={filtered ? `${shown} of ${total} cards shown` : `${total} cards`}
        >
          {filtered ? copy.board.count(shown, total) : total}
        </span>
        <button
          ref={composerTriggerRef}
          type="button"
          aria-expanded={composerOpen}
          aria-label={copy.card.addIn(column.name)}
          title={copy.card.addIn(column.name)}
          onClick={onToggleComposer}
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors ${
            composerOpen
              ? 'border-cobalt bg-cobalt text-white'
              : 'border-line bg-surface text-muted hover:border-cobalt/40 hover:text-cobalt'
          }`}
        >
          <Plus size={15} strokeWidth={2.25} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-1.5 pb-2.5 text-[11px] font-medium text-muted">{column.hint}</p>
    </div>
  )
}
