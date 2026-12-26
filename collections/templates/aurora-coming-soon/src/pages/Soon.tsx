import { motion, useReducedMotion } from 'motion/react'
import { Clock } from 'lucide-react'
import { useCallback, useState } from 'react'
import { content } from '../content'
import { useClock } from '../hooks/useClock'
import { parseLaunchDate, timeLeft } from '../lib/countdown'
import { EASE } from '../lib/motion'
import BrandMark from '../components/BrandMark'
import Countdown from '../components/Countdown'
import EmailCapture from '../components/EmailCapture'
import MicroFooter from '../components/MicroFooter'
import ProgrammeLedger from '../components/ProgrammeLedger'
import Toast from '../components/Toast'
import TurntableDeck from '../components/TurntableDeck'

const launchAt = parseLaunchDate(content.launchDate)

interface EnterOptions {
  y?: number
  duration?: number
}

function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

/** Copper Needle 88.4 FM studio launch page: asymmetric editorial left stack and broadcast console deck right. */
export default function Soon() {
  const now = useClock()
  const left = timeLeft(launchAt, now)
  const reduce = Boolean(useReducedMotion())
  const [notice, setNotice] = useState<string | null>(null)
  const dismissNotice = useCallback(() => setNotice(null), [])

  const enter = (delay: number, { y = 10, duration = 0.55 }: EnterOptions = {}) => {
    if (reduce) {
      return { initial: false as const, animate: { opacity: 1, y: 0 } }
    }
    return {
      initial: { opacity: 0, y },
      animate: { opacity: 1, y: 0 },
      transition: { duration, delay, ease: EASE },
    }
  }

  const clockText = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`

  return (
    <div className="relative isolate min-h-dvh overflow-x-clip bg-console font-serif text-cream">
      <div className="studio-backdrop" aria-hidden="true" />

      <div className="relative z-10 flex min-h-dvh flex-col">
        <header className="border-b border-hairline">
          <motion.div
            {...enter(0.02, { y: 0, duration: 0.45 })}
            className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-3 px-6 py-4 lg:px-10 lg:py-3.5"
          >
            <BrandMark />

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-4">
              <time
                dateTime={now.toISOString()}
                aria-label={content.header.clockLabel}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-cream"
              >
                <Clock size={12} strokeWidth={1.75} aria-hidden="true" className="text-copper" />
                <span>{clockText}</span>
                <span className="text-muted">{content.header.localSuffix}</span>
              </time>

              <span className="rounded border border-copper/50 bg-chassis px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.1em] text-copper">
                {content.brand.frequency}
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-chassis px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.14em] text-cream">
                <span
                  className={`h-2 w-2 rounded-full ${
                    left.done
                      ? 'bg-live shadow-[0_0_8px_rgba(224,72,54,0.85)]'
                      : 'bg-copper-bright shadow-[0_0_8px_rgba(240,138,75,0.7)]'
                  }`}
                  aria-hidden="true"
                />
                {left.done ? content.header.onAir : content.header.standby}
              </span>
            </div>
          </motion.div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-7 lg:px-10 lg:py-4">
          <div className="studio-layout">
            <motion.div {...enter(0.06)} className="studio-area-intro">
              <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-copper sm:text-xs sm:tracking-[0.18em]">
                <span className="h-px w-8 shrink-0 bg-copper" aria-hidden="true" />
                {content.overline}
              </p>
              <h1 className="mt-2.5 font-display text-[56px] uppercase leading-[0.95] tracking-[0.01em] text-cream sm:text-[64px] xl:text-[72px]">
                <span className="block">
                  {content.headline.lead}
                  {' '}
                </span>
                <span className="block text-copper">{content.headline.accent}</span>
              </h1>
              <p className="mt-3.5 max-w-[54ch] font-serif text-[16px] leading-[1.5] text-muted sm:text-[17px]">
                {content.lead}
              </p>
            </motion.div>

            <motion.div {...enter(0.14)} className="studio-area-deck">
              <TurntableDeck live={left.done} />
            </motion.div>

            <motion.div {...enter(0.18)} className="studio-area-countdown">
              <Countdown left={left} />
            </motion.div>

            <motion.div {...enter(0.24)} className="studio-area-capture">
              <EmailCapture onNotice={setNotice} />
            </motion.div>

            <motion.div {...enter(0.3)} className="studio-area-ledger">
              <ProgrammeLedger />
            </motion.div>
          </div>
        </main>

        <MicroFooter />
      </div>

      <Toast message={notice} onDismiss={dismissNotice} />
    </div>
  )
}
