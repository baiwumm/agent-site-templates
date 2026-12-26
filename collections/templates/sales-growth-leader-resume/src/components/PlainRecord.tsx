import { Check, Copy, Printer } from 'lucide-react'
import { content, type ViewMode } from '../content'
import { buildPlainRecord } from '../lib/plainText'
import { printRecord, useCopyFeedback, ViewSwitch } from './LedgerHeader'

export function PlainToolbar({
  view,
  onViewChange,
}: {
  view: ViewMode
  onViewChange: (next: ViewMode) => void
}) {
  const { status, copy } = useCopyFeedback()
  const { candidate } = content

  return (
    <header className="folio-chrome border-b border-rule bg-vellum print:hidden">
      <div className="mx-auto flex w-full max-w-340 flex-col gap-3 px-4 py-3 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="min-w-0">
          <p className="font-mono text-[10.5px] font-medium tracking-[0.16em] text-rust uppercase">
            Plain record / {candidate.dossierCode}
          </p>
          <p className="text-xs text-ink-soft">
            Single-column text layout · machine-readable · A4 print ready
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ViewSwitch view={view} onChange={onViewChange} labelId="plain-view-switch-label" />

          <button type="button" className="chrome-btn" onClick={() => void copy(buildPlainRecord())}>
            {status === 'copied' ? (
              <Check className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {status === 'copied' ? 'Copied' : 'Copy record'}
          </button>

          <button type="button" className="chrome-btn chrome-btn-primary" onClick={() => void printRecord()}>
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print A4
          </button>

          <span className="sr-only" role="status" aria-live="polite">
            {status === 'copied'
              ? 'Plain text record copied to clipboard.'
              : status === 'error'
                ? 'Automatic copy unavailable in this browser context.'
                : ''}
          </span>
        </div>
      </div>
    </header>
  )
}
