import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Download, Printer } from 'lucide-react'
import { content, type ViewMode } from '../content'
import { copyText } from '../lib/clipboard'
import { downloadVCard } from '../lib/vcard'
import { CrosshairMark } from './SurveyArtwork'

export function ViewSwitch({
  view,
  onChange,
  labelId,
}: {
  view: ViewMode
  onChange: (next: ViewMode) => void
  labelId: string
}) {
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className="inline-flex rounded-sm border border-ink/25 bg-paper p-0.5"
    >
      <span id={labelId} className="sr-only">
        Document view
      </span>
      <button
        type="button"
        aria-pressed={view === 'portfolio'}
        onClick={() => onChange('portfolio')}
        className={`cursor-pointer rounded-xs px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
          view === 'portfolio'
            ? 'bg-ink text-vellum shadow-xs'
            : 'text-ink-soft hover:bg-ochre-soft hover:text-ink'
        }`}
      >
        Portfolio folio
      </button>
      <button
        type="button"
        aria-pressed={view === 'plain'}
        onClick={() => onChange('plain')}
        className={`cursor-pointer rounded-xs px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
          view === 'plain'
            ? 'bg-ink text-vellum shadow-xs'
            : 'text-ink-soft hover:bg-ochre-soft hover:text-ink'
        }`}
      >
        Plain record (ATS)
      </button>
    </div>
  )
}

export function useCopyFeedback() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  async function copy(value: string) {
    const ok = await copyText(value)
    setStatus(ok ? 'copied' : 'error')
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setStatus('idle'), 2400)
  }

  return { status, copy }
}

export async function printRecord() {
  try {
    await document.fonts.ready
  } catch {
    // Print even if the Font Loading API rejects.
  }
  window.print()
}

export function LedgerHeader({
  view,
  onViewChange,
}: {
  view: ViewMode
  onViewChange: (next: ViewMode) => void
}) {
  const { status, copy } = useCopyFeedback()
  const { candidate } = content

  return (
    <header className="folio-chrome border-b border-rule bg-vellum">
      <div className="mx-auto flex w-full max-w-340 flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <CrosshairMark className="h-9 w-9 shrink-0" />
          <div className="min-w-0">
            <p className="font-mono text-[10.5px] font-medium tracking-[0.16em] text-rust uppercase">
              Field ledger / {candidate.dossierCode}
            </p>
            <p className="truncate font-serif text-[17px] font-semibold leading-tight text-ink">
              {candidate.name}
              <span className="hidden font-sans text-xs font-normal text-ink-soft sm:inline">
                {' '}
                · Architectural Conservator
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ViewSwitch view={view} onChange={onViewChange} labelId="folio-view-switch-label" />

          <button type="button" className="chrome-btn" onClick={() => void copy(candidate.email)}>
            {status === 'copied' ? (
              <Check className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {status === 'copied' ? 'Copied' : 'Copy email'}
          </button>

          <button type="button" className="chrome-btn" onClick={downloadVCard}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download vCard
          </button>

          <button type="button" className="chrome-btn chrome-btn-primary" onClick={() => void printRecord()}>
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print A4
          </button>

          <span className="sr-only" role="status" aria-live="polite">
            {status === 'copied'
              ? `Email address ${candidate.email} copied to clipboard.`
              : status === 'error'
                ? `Automatic copy unavailable. Select ${candidate.email} on the page.`
                : ''}
          </span>
        </div>
      </div>
    </header>
  )
}
