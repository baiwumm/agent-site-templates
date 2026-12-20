import { Search, X } from 'lucide-react'
import { copy, labels } from '../content'
import { boardActions, type BoardFilters } from '../store/board'

interface FiltersBarProps {
  filters: BoardFilters
  shown: number
  total: number
}

export default function FiltersBar({ filters, shown, total }: FiltersBarProps) {
  const hasFilters = Boolean(filters.q || filters.labels.length || filters.overdueOnly)

  return (
    <section className="flex flex-wrap items-center gap-2.5 py-5" aria-label={copy.filters.searchLabel}>
      <div className="relative w-full min-[520px]:w-65">
        <Search
          size={16}
          strokeWidth={1.75}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-softink"
        />
        <input
          type="search"
          value={filters.q}
          onChange={(event) => boardActions.setFilters({ q: event.target.value })}
          placeholder={copy.filters.search}
          aria-label={copy.filters.searchLabel}
          className="h-9.5 w-full rounded-[10px] border border-line bg-card pl-9 pr-9 text-[13px] text-ink outline-none transition-colors placeholder:text-softink focus:border-spruce"
        />
        {filters.q && (
          <button
            type="button"
            aria-label={copy.filters.clearSearch}
            onClick={() => boardActions.setFilters({ q: '' })}
            className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-softink hover:bg-board hover:text-ink"
          >
            <X size={13} strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {labels.map((label) => {
          const selected = filters.labels.includes(label.id)
          return (
            <button
              key={label.id}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                boardActions.setFilters({
                  labels: selected
                    ? filters.labels.filter((labelId) => labelId !== label.id)
                    : [...filters.labels, label.id],
                })
              }
              className={`flex h-8.5 items-center gap-2 rounded-full border px-3 text-[12px] font-medium transition-colors ${
                selected
                  ? 'border-spruce bg-spruce-mist text-spruce-deep'
                  : 'border-line bg-panel text-softink hover:bg-card hover:text-ink'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: label.color }} aria-hidden="true" />
              {label.name}
            </button>
          )
        })}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={filters.overdueOnly}
        onClick={() => boardActions.setFilters({ overdueOnly: !filters.overdueOnly })}
        className="flex h-8.5 items-center gap-2 rounded-full px-1.5 text-[12px] font-medium text-softink hover:text-ink"
      >
        <span
          className={`relative h-5 w-9 rounded-full transition-colors ${filters.overdueOnly ? 'bg-spruce' : 'bg-line'}`}
          aria-hidden="true"
        >
          <span
            className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-card shadow-xs transition-transform duration-150 ${
              filters.overdueOnly ? 'translate-x-4' : 'translate-x-0'
            }`}
          />
        </span>
        {copy.filters.overdue}
      </button>
      <div className="ml-auto flex items-center gap-2 text-[12.5px] tabular-nums text-softink" aria-live="polite">
        <span>{copy.filters.showing(shown, total)}</span>
        {hasFilters && (
          <button
            type="button"
            onClick={() => boardActions.setFilters({ q: '', labels: [], overdueOnly: false })}
            className="rounded-md font-semibold text-spruce underline decoration-spruce/30 underline-offset-2 hover:text-spruce-deep"
          >
            {copy.filters.clear}
          </button>
        )}
      </div>
    </section>
  )
}
