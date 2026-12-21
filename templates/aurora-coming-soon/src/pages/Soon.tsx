import { motion, useReducedMotion } from 'motion/react'
import { useCallback, useState } from 'react'
import { content } from '../content'
import { useClock } from '../hooks/useClock'
import { parseLaunchDate, timeLeft } from '../lib/countdown'
import { EASE } from '../lib/motion'
import Aurora from '../components/Aurora'
import BrandMark from '../components/BrandMark'
import Countdown from '../components/Countdown'
import EmailCapture from '../components/EmailCapture'
import FeatureRow from '../components/FeatureRow'
import MicroFooter from '../components/MicroFooter'
import Toast from '../components/Toast'

const launchAt = parseLaunchDate(content.launchDate)

interface EnterOptions {
  y?: number
  duration?: number
}

export default function Soon() {
  const now = useClock()
  const left = timeLeft(launchAt, now)
  const reduce = Boolean(useReducedMotion())
  const [notice, setNotice] = useState<string | null>(null)
  const dismissNotice = useCallback(() => setNotice(null), [])
  const minuteKey = Math.floor(now.getTime() / 60_000)

  const enter = (delay: number, { y = 0, duration = 0.6 }: EnterOptions = {}) => {
    if (reduce) {
      return { initial: false as const, animate: { opacity: 1, y: 0 } }
    }
    return {
      initial: { opacity: 0, y },
      animate: { opacity: 1, y: 0 },
      transition: { duration, delay, ease: EASE },
    }
  }

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip bg-night font-sans text-bone">
      <Aurora live={left.done} />

      <div className="relative z-10 flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-shell flex-col px-6">
          <header className="flex shrink-0 justify-center pt-[12vh]">
            <motion.div {...enter(0.05, { duration: 0.4 })}>
              <BrandMark />
            </motion.div>
          </header>

          <main className="flex flex-col items-center pt-8 min-[960px]:pt-16">
            <motion.h1
              {...enter(0.1)}
              className="mx-auto max-w-[20ch] text-center font-display text-[clamp(34px,5vw,56px)] font-bold leading-[1.08] tracking-[-0.025em] text-bone"
            >
              {content.headline}
              <span className="mx-auto mt-3 block max-w-56 font-sans text-[17px] font-normal leading-[1.6] tracking-normal text-mist/92">
                {content.promise}
              </span>
            </motion.h1>

            <motion.div
              {...enter(0.15)}
              className="mt-6 flex w-full flex-col items-center min-[960px]:mt-9"
            >
              <Countdown left={left} minuteKey={minuteKey} />
              <p className="mt-3.5 text-center text-[12.5px] leading-[1.5] text-mist min-[960px]:mt-8">
                <strong className="font-semibold text-bone">{content.launchNote.lead}</strong>
                {content.launchNote.rest}
              </p>
            </motion.div>

            <motion.div {...enter(0.25)} className="mt-4 flex w-full justify-center min-[960px]:mt-7">
              <EmailCapture onNotice={setNotice} />
            </motion.div>
          </main>
        </div>

        <FeatureRow />
        <MicroFooter />
      </div>

      <Toast message={notice} onDismiss={dismissNotice} />
    </div>
  )
}
