import { copy, type ColumnDefinition } from '../content'

interface ColumnHeaderProps {
  column: ColumnDefinition
  shown: number
  total: number
  filtered: boolean
}

export default function ColumnHeader({ column, shown, total, filtered }: ColumnHeaderProps) {
  return (
    <div className="flex h-10 shrink-0 items-center gap-2">
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: column.color }} aria-hidden="true" />
      <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-ink">{column.name}</h2>
      <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums text-softink">
        {filtered ? copy.board.count(shown, total) : total}
      </span>
      {column.id === 'progress' && (
        <span
          className={`ml-auto rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
            total >= 4 ? 'border-clay/30 bg-clay/10 text-clay' : 'border-line text-softink'
          }`}
        >
          {copy.board.wip(total)}
        </span>
      )}
    </div>
  )
}
