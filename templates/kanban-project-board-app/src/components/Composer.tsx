import { Plus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { copy } from '../content'

interface ComposerProps {
  onAdd: (title: string) => void
}

export default function Composer({ onAdd }: ComposerProps) {
  const [expanded, setExpanded] = useState(false)
  const [title, setTitle] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (expanded) inputRef.current?.focus()
  }, [expanded])

  const add = () => {
    if (!title.trim()) return
    onAdd(title)
    setTitle('')
    inputRef.current?.focus()
  }

  const cancel = () => {
    setTitle('')
    setExpanded(false)
    window.requestAnimationFrame(() => triggerRef.current?.focus())
  }

  if (!expanded) {
    return (
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setExpanded(true)}
        className="mt-3 flex h-9 w-full items-center gap-2 rounded-[10px] border border-transparent px-2.5 text-[13px] font-medium text-softink transition-colors duration-150 hover:border-line hover:bg-card hover:text-ink"
      >
        <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
        {copy.card.add}
      </button>
    )
  }

  return (
    <div className="mt-3 rounded-[10px] border border-line bg-card p-2 shadow-xs">
      <input
        ref={inputRef}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            add()
          }
          if (event.key === 'Escape') cancel()
        }}
        placeholder={copy.card.titlePlaceholder}
        aria-label={copy.card.titlePlaceholder}
        className="h-9.5 w-full rounded-[10px] border border-line bg-card px-3 text-[13px] text-ink outline-none placeholder:text-softink focus:border-spruce"
      />
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={add}
          disabled={!title.trim()}
          className="h-9 rounded-[10px] bg-spruce px-3 text-[13px] font-semibold text-card transition-colors hover:bg-spruce-deep disabled:cursor-not-allowed disabled:opacity-45"
        >
          {copy.card.addConfirm}
        </button>
        <button
          type="button"
          onClick={cancel}
          className="flex h-9 w-9 items-center justify-center rounded-[10px] text-softink transition-colors hover:bg-board hover:text-ink"
          aria-label={copy.card.cancel}
        >
          <X size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
