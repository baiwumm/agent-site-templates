import { Check, Plus } from 'lucide-react'
import { useState } from 'react'
import { copy, type Card } from '../content'
import { boardActions } from '../store/board'

interface CheckListProps {
  card: Card
  onSaved: () => void
}

export default function CheckList({ card, onSaved }: CheckListProps) {
  const [item, setItem] = useState('')

  const add = () => {
    if (!item.trim()) return
    boardActions.updateCard(card.id, { checks: [...card.checks, { text: item.trim(), done: false }] })
    setItem('')
    onSaved()
  }

  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-softink">
        {copy.modal.checklistLabel}
      </div>
      <div className="mt-1.5">
        {card.checks.map((check, index) => (
          <button
            key={`${index}-${check.text}`}
            type="button"
            aria-label={copy.modal.toggleItem(check.text)}
            aria-pressed={check.done}
            onClick={() => {
              boardActions.toggleCheck(card.id, index)
              onSaved()
            }}
            className="group flex w-full items-center gap-2.5 rounded-[10px] px-1.5 py-2 text-left hover:bg-panel"
          >
            <span
              className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                check.done ? 'border-spruce bg-spruce text-card' : 'border-line bg-card group-hover:border-spruce'
              }`}
              aria-hidden="true"
            >
              {check.done && <Check size={12} strokeWidth={1.75} />}
            </span>
            <span className={`check-text text-[13px] leading-5 ${check.done ? 'text-softink line-through' : 'text-ink'}`}>
              {check.text}
            </span>
          </button>
        ))}
        {card.checks.length === 0 && <p className="px-1.5 py-2 text-[12.5px] text-softink">{copy.modal.noChecks}</p>}
      </div>
      <div className="mt-2 flex gap-2">
        <div className="relative flex-1">
          <Plus size={14} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-softink" aria-hidden="true" />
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
            className="h-9.5 w-full rounded-[10px] border border-line bg-card pl-9 pr-3 text-[13px] text-ink outline-none placeholder:text-softink focus:border-spruce"
          />
        </div>
        <button
          type="button"
          onClick={add}
          disabled={!item.trim()}
          className="h-9.5 rounded-[10px] border border-line px-3 text-[12px] font-semibold text-ink hover:bg-board disabled:opacity-40"
        >
          {copy.modal.add}
        </button>
      </div>
    </div>
  )
}
