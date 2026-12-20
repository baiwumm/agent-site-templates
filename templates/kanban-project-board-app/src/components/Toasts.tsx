import { X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRef, useState } from 'react'
import { copy } from '../content'

export interface ToastItem {
  id: number
  message: string
  actionLabel?: string
  onAction?: () => void
}

interface ToastsProps {
  items: ToastItem[]
  onDismiss: (id: number) => void
  onPause: (id: number) => void
  onResume: (id: number) => void
}

export default function Toasts({ items, onDismiss, onPause, onResume }: ToastsProps) {
  const reduceMotion = useReducedMotion()
  const interactions = useRef(new Map<number, { hover: boolean; focus: boolean }>())
  const [pausedIds, setPausedIds] = useState<Set<number>>(new Set())

  const setInteraction = (id: number, key: 'hover' | 'focus', value: boolean) => {
    const current = interactions.current.get(id) ?? { hover: false, focus: false }
    const wasPaused = current.hover || current.focus
    current[key] = value
    interactions.current.set(id, current)
    const paused = current.hover || current.focus
    setPausedIds((previous) => {
      const next = new Set(previous)
      if (paused) next.add(id)
      else next.delete(id)
      return next
    })
    if (paused && !wasPaused) onPause(id)
    else if (!paused && wasPaused) onResume(id)
  }

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-70 flex w-full max-w-105 -translate-x-1/2 flex-col items-center gap-2 px-4" aria-live="polite">
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            className="pointer-events-auto relative flex min-h-11 w-fit max-w-full items-center gap-3 overflow-hidden rounded-full bg-ink py-2.5 pl-4 pr-2.5 text-[12.5px] text-card shadow-[0_12px_32px_rgba(34,32,27,0.2)]"
            onMouseEnter={() => setInteraction(item.id, 'hover', true)}
            onMouseLeave={() => setInteraction(item.id, 'hover', false)}
            onFocus={() => setInteraction(item.id, 'focus', true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setInteraction(item.id, 'focus', false)
              }
            }}
          >
            <span>{item.message}</span>
            {item.actionLabel && item.onAction && (
              <button
                type="button"
                onClick={() => {
                  item.onAction?.()
                  onDismiss(item.id)
                }}
                className="rounded-full px-1.5 py-1 font-semibold text-spruce-mist underline decoration-spruce-mist/40 underline-offset-2 hover:bg-white/10"
              >
                {item.actionLabel}
              </button>
            )}
            <button
              type="button"
              aria-label={copy.toasts.dismiss}
              onClick={() => onDismiss(item.id)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-card/70 hover:bg-white/10 hover:text-card"
            >
              <X size={13} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <span
              className="toast-progress absolute bottom-0 left-0 h-0.5 bg-good"
              style={{ animationPlayState: pausedIds.has(item.id) ? 'paused' : 'running' }}
              aria-hidden="true"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
