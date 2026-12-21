import { motion, useReducedMotion } from 'motion/react'
import { content } from '../content'
import { EASE } from '../lib/motion'
import FeatureChip from './FeatureChip'

/**
 * Three feature pills in one row once the viewport can hold them at 888px of content
 * (each pill 280px so the longer promises stay on one line); a centred column below 960px.
 */
export default function FeatureRow() {
  const reduce = Boolean(useReducedMotion())

  return (
    <section
      aria-label={content.featuresLabel}
      className="mx-auto mt-6 w-full max-w-105 px-6 pb-6 min-[960px]:mt-10.5 min-[960px]:max-w-234"
    >
      <ul className="flex flex-col gap-2 min-[960px]:flex-row min-[960px]:gap-6">
        {content.features.map((feature, index) => (
          <motion.li
            key={feature.title}
            className="flex min-[960px]:flex-1"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              reduce ? { duration: 0 } : { duration: 0.55, delay: 0.38 + index * 0.08, ease: EASE }
            }
          >
            <FeatureChip feature={feature} />
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
