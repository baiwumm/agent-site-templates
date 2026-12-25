import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  '[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function getFocusable(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((element) => {
    if (element.hasAttribute('hidden')) return false
    if (element.getAttribute('aria-hidden') === 'true') return false
    return element.offsetParent !== null || element === document.activeElement
  })
}

export interface DialogProps {
  labelledBy: string
  onClose: () => void
  /** "center" centres on desktop and becomes a bottom sheet on mobile. */
  variant?: 'center' | 'sheet'
  /** Exit animation length in ms for bottom sheets (0 closes immediately). */
  exitMs?: number
  reducedMotion: boolean
  className?: string
  children: ReactNode | ((requestClose: () => void) => ReactNode)
}

/**
 * Accessible modal surface: forest-ink backdrop, focus trap, Escape to close and
 * focus restored to the element that opened it.
 */
export function Dialog({
  labelledBy,
  onClose,
  variant = 'center',
  exitMs = 0,
  reducedMotion,
  className,
  children,
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const closingRef = useRef(false)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const [closing, setClosing] = useState(false)

  const requestClose = useCallback(() => {
    if (closingRef.current) return
    if (exitMs > 0 && !reducedMotion) {
      closingRef.current = true
      setClosing(true)
      window.setTimeout(() => onCloseRef.current(), exitMs)
    } else {
      onCloseRef.current()
    }
  }, [exitMs, reducedMotion])

  const requestCloseRef = useRef(requestClose)
  requestCloseRef.current = requestClose

  useEffect(() => {
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const panel = panelRef.current

    if (panel) {
      const autofocus = panel.querySelector<HTMLElement>('[data-autofocus]')
      ;(autofocus ?? panel).focus({ preventScroll: true })
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        requestCloseRef.current()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return

      const focusable = getFocusable(panelRef.current)
      if (focusable.length === 0) {
        event.preventDefault()
        panelRef.current.focus({ preventScroll: true })
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (event.shiftKey) {
        if (active === first || !panelRef.current.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !panelRef.current.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      const opener = openerRef.current
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true })
    }
  }, [])

  const closingClass = closing ? ' is-closing' : ''

  return (
    <div
      className={`dialog-backdrop dialog-backdrop--${variant}${closingClass}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <div
        ref={panelRef}
        className={`dialog-panel dialog-panel--${variant}${closingClass}${className ? ` ${className}` : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
      >
        {typeof children === 'function' ? children(requestClose) : children}
      </div>
    </div>
  )
}
