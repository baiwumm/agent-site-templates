import { Check, Trash2, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { copy, teammates, type Card } from '../content'
import { boardActions } from '../store/board'
import AssigneeDots from './AssigneeDots'
import CheckList from './CheckList'
import DescField from './DescField'
import DuePicker from './DuePicker'
import LabelPicker from './LabelPicker'
import TitleField from './TitleField'

interface CardModalProps {
  card: Card
  onClose: () => void
  onDelete: (cardId: string) => void
  returnFocus?: HTMLElement | null
}

export default function CardModal({ card, onClose, onDelete, returnFocus }: CardModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const savedTimer = useRef<number | null>(null)
  const [drafts, setDrafts] = useState({ title: card.title, desc: card.desc })
  const draftsRef = useRef(drafts)
  const flushRef = useRef<() => boolean>(() => false)
  const [saved, setSaved] = useState(false)
  const reduceMotion = useReducedMotion()

  const updateDraft = (field: 'title' | 'desc', value: string) => {
    const next = { ...draftsRef.current, [field]: value }
    draftsRef.current = next
    setDrafts(next)
  }

  const flushDrafts = (): boolean => {
    const title = draftsRef.current.title.trim()
    const desc = draftsRef.current.desc
    const updates: { title?: string; desc?: string } = {}
    if (title && title !== card.title) updates.title = title
    if (desc !== card.desc) updates.desc = desc
    if (!Object.keys(updates).length) return false
    boardActions.updateCard(card.id, updates)
    return true
  }
  flushRef.current = flushDrafts

  const requestClose = useCallback(() => {
    flushRef.current()
    onClose()
  }, [onClose])

  useEffect(() => {
    const previousFocus = returnFocus ?? (document.activeElement as HTMLElement | null)
    const panel = panelRef.current
    const frame = window.requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    })
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        requestClose()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKeyDown)
      const active = document.activeElement as HTMLElement | null
      const focusMovedElsewhere = Boolean(active && active !== document.body && !panel?.contains(active))
      if (focusMovedElsewhere) return
      if (previousFocus?.isConnected) previousFocus.focus()
      else document.querySelector<HTMLElement>('[data-card-id] button')?.focus()
    }
  }, [requestClose, returnFocus])

  useEffect(
    () => () => {
      if (savedTimer.current) window.clearTimeout(savedTimer.current)
    },
    [],
  )

  const notifySaved = () => {
    setSaved(true)
    if (savedTimer.current) window.clearTimeout(savedTimer.current)
    savedTimer.current = window.setTimeout(() => setSaved(false), 1300)
  }

  const saveWithTick = () => {
    if (flushRef.current()) notifySaved()
  }

  const assignedPeople = teammates.filter((person) => card.assignees.includes(person.initials))

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.16 }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-dialog-title"
        className="modal-scroll max-h-[calc(100vh-32px)] w-full max-w-140 overflow-y-auto rounded-xl bg-card p-5 shadow-[0_24px_80px_rgba(34,32,27,0.24)]"
        initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.97 }}
        transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 28 }}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="card-dialog-title" className="text-[11px] font-semibold uppercase tracking-[0.1em] text-softink">
            {copy.modal.eyebrow}
          </h2>
          <div className="flex items-center gap-2">
            <AnimatePresence>
              {saved && (
                <motion.span
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1 text-[11px] font-medium text-spruce-deep"
                >
                  <Check size={12} strokeWidth={1.75} aria-hidden="true" className="text-good" />
                  {copy.modal.saved}
                </motion.span>
              )}
            </AnimatePresence>
            <button
              type="button"
              onClick={requestClose}
              aria-label={copy.modal.close}
              className="flex h-8 w-8 items-center justify-center rounded-full text-softink transition-colors hover:bg-board hover:text-ink"
            >
              <X size={17} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
        <TitleField
          value={drafts.title}
          originalValue={card.title}
          onChange={(title) => updateDraft('title', title)}
          onSave={saveWithTick}
        />
        <div className="mt-4 space-y-5 border-t border-line pt-5">
          <DescField
            value={drafts.desc}
            onChange={(desc) => updateDraft('desc', desc)}
            onSave={saveWithTick}
          />
          <div className="grid gap-5 min-[520px]:grid-cols-[1fr_160px]">
            <LabelPicker
              value={card.labels}
              onSave={(nextLabels) => boardActions.updateCard(card.id, { labels: nextLabels })}
              onSaved={notifySaved}
            />
            <DuePicker
              value={card.due}
              onSave={(due) => boardActions.updateCard(card.id, { due })}
              onSaved={notifySaved}
            />
          </div>
          <CheckList card={card} onSaved={notifySaved} />
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-softink">
              {copy.modal.assigneesLabel}
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <AssigneeDots assignees={card.assignees} size="large" />
              <span className="text-[12.5px] text-softink">{assignedPeople.map((person) => person.name).join(', ')}</span>
            </div>
          </div>
          <div className="flex justify-end border-t border-line pt-4">
            <button
              type="button"
              onClick={() => {
                flushRef.current()
                onDelete(card.id)
              }}
              className="flex h-9 items-center gap-2 rounded-[10px] border border-clay/30 px-3 text-[12px] font-semibold text-clay transition-colors hover:bg-clay/10"
            >
              <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
              {copy.modal.delete}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
