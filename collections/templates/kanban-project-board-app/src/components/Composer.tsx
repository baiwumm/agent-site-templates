import { Plus, X } from 'lucide-react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { copy, type Card } from '../content'

interface ComposerProps {
  onAdd: (title: string) => Card | null
  onClose: () => void
  returnFocusRef?: RefObject<HTMLButtonElement | null>
}

export default function Composer({ onAdd, onClose, returnFocusRef }: ComposerProps) {
  const [title, setTitle] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const add = () => {
    if (!title.trim()) return
    const created = onAdd(title)
    if (!created) return
    setTitle('')
    inputRef.current?.focus()
  }

  const cancel = () => {
    setTitle('')
    onClose()
    window.requestAnimationFrame(() => returnFocusRef?.current?.focus())
  }

  return (
    <div className="mb-3 rounded-xl border border-cobalt/30 bg-surface p-2.5 shadow-xs">
      <input
        ref={inputRef}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            add()
          }
          if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            cancel()
          }
        }}
        placeholder={copy.card.titlePlaceholder}
        aria-label={copy.card.titlePlaceholder}
        className="h-9.5 w-full rounded-lg border border-line bg-subtle px-2.5 text-[13px] text-ink outline-none placeholder:text-muted focus:border-cobalt focus:bg-surface"
      />
      <div className="mt-2 flex items-center gap-1.5">
        <button
          type="button"
          onClick={add}
          disabled={!title.trim()}
          className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-cobalt px-2.5 text-xs font-semibold text-white transition-colors hover:bg-cobalt-deep disabled:opacity-45"
        >
          <Plus size={13} strokeWidth={2.5} aria-hidden="true" />
          {copy.card.addConfirm}
        </button>
        <button
          type="button"
          onClick={cancel}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink"
          aria-label={copy.card.cancel}
        >
          <X size={15} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
