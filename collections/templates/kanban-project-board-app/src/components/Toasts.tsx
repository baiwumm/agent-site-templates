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
    <div
      className="pointer-events-none fixed bottom-5 left-1/2 z-70 flex w-full max-w-105 -translate-x-1/2 flex-col items-center gap-2 px-4"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.div
            key={item.id}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            className="pointer-events-auto relative flex min-h-11 w-fit max-w-full items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-ink py-2 pl-4 pr-2 text-xs font-medium text-white shadow-xl"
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
                className="shrink-0 rounded-lg bg-cobalt px-2.5 py-1.5 font-semibold text-white transition-colors hover:bg-cobalt-deep"
              >
                {item.actionLabel}
              </button>
            )}
            <button
              type="button"
              aria-label={copy.toasts.dismiss}
              onClick={() => onDismiss(item.id)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X size={14} strokeWidth={2} aria-hidden="true" />
            </button>
            <span
              className="toast-progress absolute bottom-0 left-0 h-0.5 w-full bg-cobalt"
              style={{ animationPlayState: pausedIds.has(item.id) ? 'paused' : 'running' }}
              aria-hidden="true"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
