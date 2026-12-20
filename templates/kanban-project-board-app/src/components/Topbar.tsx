import { RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { BOARD, copy, credit } from '../content'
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

  useEffect(() => {
    if (!confirming) return
    const onPointerDown = (event: PointerEvent) => {
      if (!resetRef.current?.contains(event.target as Node)) setConfirming(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setConfirming(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [confirming])

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-board/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-shell items-center justify-between gap-3 px-4 min-[900px]:px-7">
        <div className="min-w-0">
          <h1 className="truncate font-display text-[20px] font-semibold leading-6 tracking-[-0.025em] text-ink">
            {BOARD}
          </h1>
          <p className="max-w-37.5 truncate text-[12px] leading-4 text-softink min-[600px]:max-w-none">
            {copy.topbar.planning}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 min-[600px]:gap-3">
          {overdueCount > 0 && (
            <span className="rounded-full border border-clay/30 bg-clay/10 px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-ink">
              {copy.topbar.overdue(overdueCount)}
            </span>
          )}
          {persistence === 'saved' ? (
            <div
              className="flex items-center gap-1.5 text-[11px] text-softink"
              title={copy.topbar.saved}
              aria-label={copy.topbar.saved}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-good" aria-hidden="true" />
              <span className="hidden min-[1180px]:inline">{copy.topbar.saved}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onRetryPersistence}
              className="flex items-center gap-1.5 rounded-full px-1.5 py-1 text-[11px] font-medium text-clay hover:bg-clay/10"
              title={copy.topbar.saveErrorDetail}
              aria-label={copy.topbar.saveError}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-clay" aria-hidden="true" />
              <span className="hidden min-[1180px]:inline">{copy.topbar.saveError}</span>
            </button>
          )}
          <div ref={resetRef} className="relative">
            <button
              type="button"
              aria-expanded={confirming}
              aria-haspopup="dialog"
              onClick={() => setConfirming((value) => !value)}
              className="flex h-9 items-center gap-2 rounded-[10px] border border-line bg-transparent px-2.5 text-[12px] font-semibold text-ink transition-colors hover:bg-panel min-[600px]:px-3 min-[600px]:text-[13px]"
            >
              <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
              {copy.topbar.reset}
            </button>
            {confirming && (
              <div
                role="dialog"
                aria-label={copy.topbar.resetTitle}
                className="absolute right-0 top-11 w-70 overflow-hidden rounded-xl border border-line bg-card shadow-[0_16px_44px_rgba(34,32,27,0.16)]"
              >
                <div className="p-4">
                  <div className="font-display text-[15px] font-semibold text-ink">{copy.topbar.resetTitle}</div>
                  <p className="mt-1 text-[12.5px] text-softink">{copy.topbar.resetBody}</p>
                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirming(false)}
                      className="h-9 rounded-[10px] border border-line px-3 text-[12px] font-semibold text-ink hover:bg-board"
                    >
                      {copy.topbar.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onReset()
                        setConfirming(false)
                      }}
                      className="h-9 rounded-[10px] bg-spruce px-3 text-[12px] font-semibold text-card hover:bg-spruce-deep"
                    >
                      {copy.topbar.confirm}
                    </button>
                  </div>
                </div>
                {credit.show && (
                  <div className="border-t border-line bg-panel px-4 py-2.5 text-[10px] text-softink">
                    <a
                      href={credit.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-sm underline decoration-line underline-offset-2 transition-colors hover:text-spruce"
                    >
                      {credit.text}
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
