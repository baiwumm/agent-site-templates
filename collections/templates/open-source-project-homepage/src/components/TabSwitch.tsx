import type { ComponentType } from 'react'
import { codeLab } from '../content'
import type { CodeFramework } from '../content'
import { setLang, useCodeTab } from '../store/codeTab'
import { NextMark, NuxtMark, ReactMark, SvelteMark, VueMark } from './FrameworkGlyphs'

const marks: Record<CodeFramework, ComponentType<{ className?: string }>> = {
  react: ReactMark,
  vue: VueMark,
  svelte: SvelteMark,
  nuxt: NuxtMark,
  next: NextMark,
}

export function TabSwitch() {
  const lang = useCodeTab()
  const tabs = codeLab.tabs

  function move(from: CodeFramework, delta: number) {
    const current = tabs.findIndex((item) => item.id === from)
    const next = tabs[(current + delta + tabs.length) % tabs.length]
    setLang(next.id)
    document.getElementById(`tab-${next.id}`)?.focus()
  }

  return (
    <div
      className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl bg-white/5 p-1"
      role="tablist"
      aria-label="Code sample framework"
    >
      {tabs.map((tab) => {
        const active = tab.id === lang
        const Mark = marks[tab.id]
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={active}
            aria-controls="code-sample"
            tabIndex={active ? 0 : -1}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs transition-colors ${
              active
                ? 'bg-cobalt text-white'
                : 'text-mist-muted hover:bg-white/6 hover:text-mist'
            }`}
            onClick={() => setLang(tab.id)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault()
                move(tab.id, event.key === 'ArrowRight' ? 1 : -1)
              } else if (event.key === 'Home') {
                event.preventDefault()
                setLang(tabs[0].id)
                document.getElementById(`tab-${tabs[0].id}`)?.focus()
              } else if (event.key === 'End') {
                event.preventDefault()
                const last = tabs[tabs.length - 1]
                setLang(last.id)
                document.getElementById(`tab-${last.id}`)?.focus()
              }
            }}
          >
            <Mark className="hidden h-3.5 w-3.5 shrink-0 sm:block" />
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
