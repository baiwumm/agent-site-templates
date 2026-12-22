import { Check, Copy, Printer } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { content } from '../content'
import { useCopy } from '../hooks/useCopy'
import { buildMarkdownCv } from '../lib/markdown'

/** Copy Email, Copy Markdown CV and Print / Export PDF, with a polite status announcement. */
export default function QuickActions() {
  const { actions } = content.toolbar
  const email = useCopy()
  const cv = useCopy()
  const [status, setStatus] = useState<{ id: number; text: string } | null>(null)

  async function handleCopy(kind: 'email' | 'cv') {
    const copier = kind === 'email' ? email : cv
    const ok = await copier.copy(kind === 'email' ? content.masthead.email : buildMarkdownCv())
    setStatus({
      id: Date.now(),
      text: ok ? (kind === 'email' ? actions.copiedEmail : actions.copiedCv) : actions.copyFailed,
    })
  }

  function handlePrint() {
    // Fonts are self-hosted; wait for them so the print preview never falls back to a system face.
    void document.fonts.ready.then(() => window.print())
  }

  return (
    <div role="group" aria-label={content.toolbar.actionsLabel} className="flex flex-wrap items-center gap-2">
      <ActionButton
        onClick={() => handleCopy('email')}
        icon={email.copied ? <Check className="text-revenue" /> : <Copy />}
      >
        {email.copied ? actions.copied : actions.copyEmail}
      </ActionButton>
      <ActionButton onClick={() => handleCopy('cv')} icon={cv.copied ? <Check className="text-revenue" /> : <Copy />}>
        {cv.copied ? actions.copied : actions.copyCv}
      </ActionButton>
      <ActionButton onClick={handlePrint} icon={<Printer />}>
        {actions.print}
      </ActionButton>
      <span key={status?.id} role="status" aria-live="polite" className="sr-only">
        {status?.text}
      </span>
    </div>
  )
}

function ActionButton({ onClick, icon, children }: { onClick: () => void; icon: ReactNode; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="toolbar-button">
      <span aria-hidden="true" className="flex items-center [&>svg]:size-3.5">
        {icon}
      </span>
      {children}
    </button>
  )
}
