import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

const EASE_OUT: [number, number, number, number] = [0.22, 0.61, 0.36, 1]

/** Scroll-reveal wrapper: rows settle 8px upward over 400ms at 20% visibility,
    once. Siblings stagger by passing delay = index * 0.04. Reduced motion
    renders at rest. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const reduce = useReducedMotion()

  if (reduce) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  )
}
