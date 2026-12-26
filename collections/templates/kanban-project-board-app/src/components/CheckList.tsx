import { Check, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { copy, type Card } from '../content'
import { boardActions } from '../store/board'

interface CheckListProps {
  card: Card
  onSaved: () => void
}

export default function CheckList({ card, onSaved }: CheckListProps) {
  const [item, setItem] = useState('')
  const completed = card.checks.filter((check) => check.done).length
  const percent = card.checks.length ? Math.round((completed / card.checks.length) * 100) : 0

  const add = () => {
    const trimmed = item.trim()
    if (!trimmed) return
    boardActions.updateCard(card.id, { checks: [...card.checks, { text: trimmed, done: false }] })
    setItem('')
    onSaved()
  }

  const remove = (index: number) => {
    boardActions.updateCard(card.id, { checks: card.checks.filter((_, itemIndex) => itemIndex !== index) })
    onSaved()
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-semibold text-ink">{copy.modal.checklistLabel}</div>
        <div className="font-mono text-[11px] text-muted">
          {copy.modal.checklistProgress(completed, card.checks.length)}
        </div>
      </div>
      {card.checks.length > 0 && (
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-canvas" aria-hidden="true">
          <div className="progress-fill h-full rounded-full bg-teal" style={{ width: `${percent}%` }} />
        </div>
      )}
      <div className="mt-2 space-y-1">
        {card.checks.map((check, index) => (
          <div key={`${index}-${check.text}`} className="flex items-center gap-1">
            <button
              type="button"
              role="checkbox"
              aria-label={copy.modal.toggleItem(check.text)}
              aria-checked={check.done}
              onClick={() => {
                boardActions.toggleCheck(card.id, index)
                onSaved()
              }}
              className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-subtle"
            >
              <span
                className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                  check.done ? 'border-teal bg-teal text-white' : 'border-line bg-surface group-hover:border-cobalt'
                }`}
                aria-hidden="true"
              >
                {check.done && <Check size={12} strokeWidth={3} />}
              </span>
              <span className={`check-text text-[13px] leading-5 ${check.done ? 'text-muted line-through' : 'text-ink'}`}>
                {check.text}
              </span>
            </button>
            <button
              type="button"
              aria-label={copy.modal.removeItem(check.text)}
              onClick={() => remove(index)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-coral/10 hover:text-coral-deep"
            >
              <X size={13} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        ))}
        {card.checks.length === 0 && <p className="px-1 py-2 text-[13px] text-muted">{copy.modal.noChecks}</p>}
      </div>
      <div className="mt-2.5 flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Plus
            size={14}
            strokeWidth={2}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            value={item}
            onChange={(event) => setItem(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                add()
              }
            }}
            placeholder={copy.modal.addItemPlaceholder}
            aria-label={copy.modal.addItem}
            className="h-10 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-[13px] text-ink outline-none placeholder:text-muted focus:border-cobalt"
          />
        </div>
        <button
          type="button"
          onClick={add}
          disabled={!item.trim()}
          className="h-10 shrink-0 rounded-lg border border-line bg-surface px-3.5 text-[13px] font-semibold text-ink transition-colors hover:bg-subtle disabled:opacity-40"
        >
          {copy.modal.add}
        </button>
      </div>
    </div>
  )
}
