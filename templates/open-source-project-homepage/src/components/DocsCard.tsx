import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { docs } from '../content'
import { EASE_IO } from '../lib/motion'

const TOC_MS = 6000

export function TocMock() {
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (reduce || paused) return
    const timer = window.setInterval(() => {
      setActive((index) => (index + 1) % docs.toc.length)
    }, TOC_MS)
    return () => window.clearInterval(timer)
  }, [reduce, paused])

  return (
    <div
      className="toc"
      aria-label="Documentation table of contents"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {docs.toc.map((row, index) => {
        const isActive = index === active
        return (
          <div key={row.label} className="toc-row" data-active={isActive}>
            {isActive ? (
              <motion.span
                layoutId="toc-rule"
                className="toc-rule"
                transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE_IO }}
                aria-hidden="true"
              />
            ) : null}
            <span>{row.label}</span>
            <span className="toc-minutes">{row.minutes}</span>
          </div>
        )
      })}
    </div>
  )
}

export function DocsCard() {
  return (
    <div className="panel-card">
      <h3 className="h3">Docs</h3>
      <p className="panel-line">{docs.line}</p>
      <TocMock />
      <a className="btn btn-secondary btn-sm" href={docs.cta.href}>
        {docs.cta.label}
        <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
      </a>
    </div>
  )
}