import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Radio } from 'lucide-react'
import { content } from '../content'
import type { TimeLeft } from '../lib/countdown'
import { EASE } from '../lib/motion'
import CountCell from './CountCell'

interface CountdownProps {
  left: TimeLeft
}

/** Inset countdown console: four recessed meter windows with a polite live status line and a clean ON AIR state at zero. */
export default function Countdown({ left }: CountdownProps) {
  const reduce = Boolean(useReducedMotion())
  const swap = { duration: reduce ? 0 : 0.28, ease: EASE }
  const { labels } = content.countdown

  return (
    <section aria-label={content.countdown.headerLabel} className="console-plate rounded-lg border border-hairline p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-0.5 pb-2.5">
        <h2 className="font-mono text-[10px] font-medium tracking-[0.16em] text-copper sm:text-[11px]">
          {content.countdown.headerLabel}
        </h2>
        <p className="font-mono text-[10px] tracking-[0.08em] text-muted">{content.launchStamp}</p>
      </div>

      <p className="sr-only" role="status">
        {left.done ? content.countdown.done : ''}
      </p>

      <div className="grid items-stretch">
        <AnimatePresence initial={false}>
          {left.done ? (
            <motion.div
              key="done"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={swap}
              className="col-start-1 row-start-1 flex min-h-21 flex-col items-center justify-center gap-1.5 rounded-md border border-copper/40 bg-recess px-3 py-2.5 text-center"
            >
              <div className="flex items-center gap-2">
                <Radio size={17} strokeWidth={1.75} className="text-live" aria-hidden="true" />
                <span className="font-display text-[30px] leading-none tracking-[0.08em] text-copper-bright">
                  {content.countdown.liveBadge}
                </span>
              </div>
              <p className="font-serif text-[15px] leading-snug text-cream">{content.countdown.done}</p>
            </motion.div>
          ) : (
            <motion.div
              key="counting"
              role="timer"
              aria-label={content.countdown.regionLabel}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={swap}
              className="col-start-1 row-start-1 grid grid-cols-4 gap-2 sm:gap-3"
            >
              <CountCell value={left.days} label={labels.days} />
              <CountCell value={left.hours} label={labels.hours} />
              <CountCell value={left.minutes} label={labels.minutes} />
              <CountCell value={left.seconds} label={labels.seconds} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-hairline/70 px-0.5 pt-2">
        <p className="font-serif text-[13px] leading-snug text-muted">{content.brand.booth}</p>
        <span className="hidden items-center gap-1.5 font-mono text-[9px] tracking-[0.14em] text-muted sm:inline-flex">
          <span className={`h-1.5 w-1.5 rounded-full ${left.done ? 'bg-live' : 'bg-copper'}`} aria-hidden="true" />
          {left.done ? content.countdown.liveCarrierLabel : content.countdown.carrierLabel}
        </span>
      </div>
    </section>
  )
}
