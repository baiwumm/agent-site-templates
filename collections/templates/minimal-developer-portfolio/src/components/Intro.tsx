import { motion, useReducedMotion } from 'motion/react'
import { intro } from '../content'

/** Portrait, name, role line with blinking caret, bio and availability. */
export function Intro() {
  const reduce = useReducedMotion()

  return (
    <section className="pt-30 pb-16">
      <img
        src={intro.portrait}
        alt={intro.portraitAlt}
        width={88}
        height={88}
        loading="eager"
        decoding="async"
        className="size-22 rounded-full border border-rule object-cover"
      />

      <motion.h1
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={reduce ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
        className="mt-8 font-mono text-[clamp(40px,7vw,64px)] leading-[1.05] font-semibold text-ink"
      >
        {intro.name}
      </motion.h1>

      <p className="mt-5 flex items-center gap-2 font-mono text-[13px] text-ink">
        <span>
          {intro.role} — {intro.focus}
        </span>
        <span
          className="caret inline-block h-3.75 w-2.25 bg-accent"
          aria-hidden="true"
        />
      </p>

      <p className="mt-6 max-w-[58ch] text-[17px] leading-[1.75] text-ink">
        {intro.bio}
      </p>

      <p className="mt-8 font-mono text-[13px] text-soft">
        {intro.availability}{' '}
        <span className="text-accent" aria-hidden="true">
          _
        </span>
      </p>
    </section>
  )
}
