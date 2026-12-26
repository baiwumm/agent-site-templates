import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect } from 'react'
import { EASE } from '../lib/motion'

const TOAST_MS = 4500

interface ToastProps {
  message: string | null
  onDismiss: () => void
}

/** Polite live-region notice plate for transient local-storage events; auto-dismisses after 4.5s. */
export default function Toast({ message, onDismiss }: ToastProps) {
  const reduce = Boolean(useReducedMotion())

  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(onDismiss, TOAST_MS)
    return () => window.clearTimeout(timer)
  }, [message, onDismiss])

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
    >
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              reduce
                ? { opacity: 0, transition: { duration: 0 } }
                : { opacity: 0, y: 6, transition: { duration: 0.2, ease: EASE } }
            }
            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
            className="pointer-events-auto max-w-md rounded-md border border-copper/50 bg-chassis px-4 py-2.5 text-center font-mono text-xs leading-relaxed text-cream shadow-[0_18px_44px_rgba(0,0,0,0.6)]"
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
