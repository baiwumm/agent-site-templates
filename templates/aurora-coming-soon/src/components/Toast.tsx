import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect } from 'react'
import { EASE } from '../lib/motion'

const TOAST_MS = 4200

interface ToastProps {
  message: string | null
  onDismiss: () => void
}

/** Quiet panel toast, used when the browser refuses the local save. */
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
      className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-6"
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
            transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
            className="pointer-events-auto rounded border border-line bg-panel px-4 py-2.5 text-center text-[13px] leading-5 text-bone shadow-[0_18px_44px_rgba(3,6,18,0.6)]"
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
