import { Search, X } from 'lucide-react'
import { copy, labels, teammates } from '../content'
import { accentTextColor } from '../lib/color'
import { boardActions, type BoardFilters } from '../store/board'

interface FiltersBarProps {
  filters: BoardFilters
  shown: number
  total: number
}

export default function FiltersBar({ filters, shown, total }: FiltersBarProps) {
  const hasFilters = Boolean(
    filters.q || filters.labels.length || filters.assignees.length || filters.overdueOnly,
  )

  const toggleLabel = (labelId: string) => {
    boardActions.setFilters({
      labels: filters.labels.includes(labelId)
        ? filters.labels.filter((id) => id !== labelId)
        : [...filters.labels, labelId],
    })
  }

  const toggleAssignee = (initials: string) => {
    boardActions.setFilters({
      assignees: filters.assignees.includes(initials)
        ? filters.assignees.filter((id) => id !== initials)
        : [...filters.assignees, initials],
    })
  }

  return (
    <section
      aria-label={copy.filters.label}
      className="rounded-xl border border-line bg-surface p-3 shadow-xs"
    >
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3">
        <div className="relative min-w-52 flex-1 sm:max-w-xs">
          <Search
            size={15}
            strokeWidth={2}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={filters.q}
            onChange={(event) => boardActions.setFilters({ q: event.target.value })}
            placeholder={copy.filters.search}
            aria-label={copy.filters.searchLabel}
            className="h-9 w-full rounded-lg border border-line bg-subtle pl-9 pr-8 text-xs font-medium text-ink outline-none transition-colors placeholder:text-muted focus:border-cobalt focus:bg-surface"
          />
          {filters.q && (
            <button
              type="button"
              aria-label={copy.filters.clearSearch}
              onClick={() => boardActions.setFilters({ q: '' })}
              className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:bg-line/50 hover:text-ink"
            >
              <X size={13} strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>

        <div role="group" aria-label={copy.filters.labelGroup} className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={filters.labels.length === 0}
            onClick={() => boardActions.setFilters({ labels: [] })}
            className={`h-8 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
              filters.labels.length === 0
                ? 'border-cobalt bg-cobalt-mist text-cobalt-deep ring-1 ring-cobalt/30'
                : 'border-line bg-surface text-muted hover:bg-subtle hover:text-ink'
            }`}
          >
            {copy.filters.allLabels}
          </button>
          {labels.map((label) => {
            const selected = filters.labels.includes(label.id)
            return (
              <button
                key={label.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleLabel(label.id)}
                style={
                  selected
                    ? {
                        backgroundColor: `${label.color}14`,
                        borderColor: label.color,
                        color: accentTextColor(label.color),
                      }
                    : undefined
                }
                className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                  selected
                    ? 'ring-2 ring-cobalt/20'
                    : 'border-line bg-surface text-muted hover:bg-subtle hover:text-ink'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: label.color }} aria-hidden="true" />
                {label.name}
              </button>
            )
          })}
        </div>

        <div role="group" aria-label={copy.filters.assigneeGroup} className="flex items-center gap-1.5">
          <span className="mr-0.5 text-[11px] font-semibold text-muted">{copy.filters.assignees}</span>
          {teammates.map((person) => {
            const selected = filters.assignees.includes(person.initials)
            return (
              <button
                key={person.initials}
                type="button"
                aria-pressed={selected}
                aria-label={`Filter by ${person.name}`}
                title={person.name}
                onClick={() => toggleAssignee(person.initials)}
                style={{ backgroundColor: person.color, color: person.textColor }}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold transition-opacity ${
                  selected ? 'ring-2 ring-cobalt ring-offset-2' : 'opacity-70 hover:opacity-100'
                }`}
              >
                {person.initials}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={filters.overdueOnly}
          onClick={() => boardActions.setFilters({ overdueOnly: !filters.overdueOnly })}
          className="flex h-8 items-center gap-2 rounded-lg px-1 text-xs font-semibold text-muted transition-colors hover:text-ink"
        >
          <span
            className={`relative h-5 w-9 rounded-full transition-colors ${filters.overdueOnly ? 'bg-cobalt' : 'bg-line'}`}
            aria-hidden="true"
          >
            <span
              className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-surface shadow-xs transition-transform duration-150 ${
                filters.overdueOnly ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </span>
          {copy.filters.overdue}
        </button>

        <div className="ml-auto flex items-center gap-3 text-xs text-muted" aria-live="polite">
          <span className="font-mono text-[11px] font-bold tabular-nums text-muted">
            {copy.filters.showing(shown, total)}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={() =>
                boardActions.setFilters({ q: '', labels: [], assignees: [], overdueOnly: false })
              }
              className="rounded-md font-semibold text-cobalt underline decoration-cobalt/30 underline-offset-4 hover:text-cobalt-deep"
            >
              {copy.filters.clear}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
