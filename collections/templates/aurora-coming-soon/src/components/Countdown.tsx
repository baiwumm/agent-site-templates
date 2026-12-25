import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { content } from '../content'
import type { TimeLeft } from '../lib/countdown'
import { EASE } from '../lib/motion'
import CountCell from './CountCell'

interface CountdownProps {
  left: TimeLeft
  minuteKey: number
}

export default function Countdown({ left, minuteKey }: CountdownProps) {
  const reduce = Boolean(useReducedMotion())
  const [pulse, setPulse] = useState(0)
  const previousMinute = useRef(minuteKey)

  // Once per minute, when the minute rolls over, the seconds label gets a small pulse.
  useEffect(() => {
    if (previousMinute.current === minuteKey) return
    previousMinute.current = minuteKey
    if (!left.done) setPulse((value) => value + 1)
  }, [minuteKey, left.done])

  const swap = { duration: reduce ? 0 : 0.3, ease: EASE }
  const { labels } = content.countdown

  return (
    <div className="grid w-full justify-items-center">
      <p className="sr-only" role="status">
        {left.done ? content.countdown.done : ''}
      </p>
      <AnimatePresence initial={false}>
        {left.done ? (
          <motion.p
            key="done"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={swap}
            className="col-start-1 row-start-1 flex items-center justify-center gap-2.5 self-center text-center text-[17px] font-medium leading-6 text-bone"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-good/15 text-good">
              <Check size={15} strokeWidth={1.75} aria-hidden="true" />
            </span>
            {content.countdown.done}
          </motion.p>
        ) : (
          <motion.div
            key="counting"
            role="timer"
            aria-label={content.countdown.regionLabel}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={swap}
            className="col-start-1 row-start-1 flex items-center justify-center"
          >
            <CountCell value={left.days} label={labels.days} />
            <span className="count-separator mx-2.5 shrink-0 min-[640px]:mx-3" aria-hidden="true" />
            <CountCell value={left.hours} label={labels.hours} />
            <span className="count-separator mx-2.5 shrink-0 min-[640px]:mx-3" aria-hidden="true" />
            <CountCell value={left.minutes} label={labels.minutes} />
            <span className="count-separator mx-2.5 shrink-0 min-[640px]:mx-3" aria-hidden="true" />
            <CountCell
              value={left.seconds}
              label={labels.seconds}
              pulse={pulse}
              pulseEnabled={!reduce}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
