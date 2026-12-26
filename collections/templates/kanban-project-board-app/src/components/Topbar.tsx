import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { BOARD, copy, teammates } from '../content'
import type { PersistenceStatus } from '../store/board'

interface TopbarProps {
  overdueCount: number
  persistence: PersistenceStatus
  onReset: () => void
  onRetryPersistence: () => void
}

export default function Topbar({ overdueCount, persistence, onReset, onRetryPersistence }: TopbarProps) {
  const [confirming, setConfirming] = useState(false)
  const resetRef = useRef<HTMLDivElement>(null)
  const resetButtonRef = useRef<HTMLButtonElement>(null)
  const cancelButtonRef = useRef<HTMLButtonElement>(null)

  const closePopover = (restoreFocus: boolean) => {
    setConfirming(false)
    if (restoreFocus) window.requestAnimationFrame(() => resetButtonRef.current?.focus())
  }

  useEffect(() => {
    if (!confirming) return
    const frame = window.requestAnimationFrame(() => cancelButtonRef.current?.focus())
    const onPointerDown = (event: PointerEvent) => {
      if (!resetRef.current?.contains(event.target as Node)) setConfirming(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closePopover(true)
      }
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [confirming])

  return (
    <header className="masthead-band relative z-30 bg-masthead text-white">
      <div className="mx-auto flex max-w-shell flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-6">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="h-13 w-13 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10" aria-hidden="true">
            <svg viewBox="0 0 56 56" className="h-full w-full">
              <rect width="56" height="56" fill="#2B4CFF" />
              <path
                d="M16 23a12 12 0 0 1 24 0M11 23a17 17 0 0 1 34 0"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.38"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <rect x="21" y="14" width="14" height="22" rx="7" fill="#FFFFFF" />
              <line x1="24" y1="20" x2="32" y2="20" stroke="#2B4CFF" strokeWidth="2" strokeLinecap="round" />
              <line x1="24" y1="25" x2="32" y2="25" stroke="#2B4CFF" strokeWidth="2" strokeLinecap="round" />
              <path d="M17 27a11 11 0 0 0 22 0M28 38v7M22 45h12" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="44" cy="43" r="4" fill="#E5484D" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#9DB0FF]">
              {copy.topbar.kicker}
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold leading-8 tracking-tight text-white">
              {BOARD}
            </h1>
            <p className="mt-0.5 text-xs leading-5 text-white/70">{copy.topbar.planning}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {overdueCount > 0 && (
            <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-coral/40 bg-coral/15 px-2.5 font-mono text-[11px] font-bold text-[#FF9E9E]">
              <span className="h-1.5 w-1.5 rounded-full bg-coral" aria-hidden="true" />
              {copy.topbar.overdue(overdueCount)}
            </span>
          )}

          <div
            role="group"
            aria-label={teammates.map((person) => person.name).join(', ')}
            className="flex h-8 items-center gap-2 rounded-lg border border-white/12 bg-white/6 px-2"
          >
            <div className="-space-x-1.5 flex" aria-hidden="true">
              {teammates.map((person) => (
                <span
                  key={person.initials}
                  className="flex h-5.5 w-5.5 items-center justify-center rounded-full border border-masthead text-[9px] font-bold leading-none"
                  style={{ backgroundColor: person.color, color: person.textColor }}
                >
                  {person.initials}
                </span>
              ))}
            </div>
            <span className="font-mono text-[11px] font-bold text-white/80">
              {copy.topbar.crew(teammates.length)}
            </span>
          </div>

          {persistence === 'saved' ? (
            <div
              className="hidden h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-white/70 md:flex"
              title={copy.topbar.saved}
              aria-label={copy.topbar.saved}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-teal" aria-hidden="true" />
              <span className="hidden xl:inline">{copy.topbar.saved}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onRetryPersistence}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-coral/50 bg-coral/20 px-2.5 text-xs font-semibold text-white hover:bg-coral/30"
              title={copy.topbar.saveErrorDetail}
              aria-label={copy.topbar.saveError}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-coral" aria-hidden="true" />
              {copy.topbar.saveError}
            </button>
          )}

          <div ref={resetRef} className="relative">
            <button
              ref={resetButtonRef}
              type="button"
              aria-expanded={confirming}
              aria-haspopup="dialog"
              onClick={() => setConfirming((value) => !value)}
              className="flex h-9 items-center gap-2 rounded-lg border border-white/20 bg-white/6 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/12"
            >
              <RotateCcw size={14} strokeWidth={2} aria-hidden="true" />
              {copy.topbar.reset}
            </button>
            {confirming && (
              <div
                role="dialog"
                aria-modal="false"
                aria-labelledby="reset-popover-title"
                className="absolute right-0 top-11 z-50 w-72 rounded-xl border border-line bg-surface p-4 text-ink shadow-xl"
              >
                <div id="reset-popover-title" className="text-sm font-bold text-ink">
                  {copy.topbar.resetTitle}
                </div>
                <p className="mt-1.5 text-xs leading-5 text-muted">{copy.topbar.resetBody}</p>
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    ref={cancelButtonRef}
                    type="button"
                    onClick={() => closePopover(true)}
                    className="h-9 rounded-lg border border-line px-3 text-xs font-semibold text-ink transition-colors hover:bg-subtle"
                  >
                    {copy.topbar.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      closePopover(true)
                      onReset()
                    }}
                    className="h-9 rounded-lg bg-cobalt px-3 text-xs font-semibold text-white transition-colors hover:bg-cobalt-deep"
                  >
                    {copy.topbar.confirm}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
