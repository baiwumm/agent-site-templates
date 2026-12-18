import { motion, useReducedMotion } from 'motion/react'
import { codePanel } from '../content'
import { setLang, useCodeTab } from '../store/codeTab'
import { EASE_IO } from '../lib/motion'

export function TabSwitch() {
  const lang = useCodeTab()
  const reduce = useReducedMotion()

  function move(delta: number) {
    const current = codePanel.tabs.findIndex((item) => item.id === lang)
    const next = codePanel.tabs[(current + delta + codePanel.tabs.length) % codePanel.tabs.length]
    setLang(next.id)
    document.getElementById(`tab-${next.id}`)?.focus()
  }

  return (
    <div className="tabs" role="tablist" aria-label="Code sample language">
      {codePanel.tabs.map((tab) => {
        const active = tab.id === lang
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={active}
            aria-controls="code-sample"
            tabIndex={active ? 0 : -1}
            className="tab"
            onClick={() => setLang(tab.id)}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
              event.preventDefault()
              move(event.key === 'ArrowRight' ? 1 : -1)
            }}
          >
            {tab.label}
            {active ? (
              <motion.span
                layoutId="tab-underline"
                className="tab-underline"
                transition={reduce ? { duration: 0 } : { duration: 0.22, ease: EASE_IO }}
              />
            ) : null}
          </button>
        )
      })}
    </div>
  )
}