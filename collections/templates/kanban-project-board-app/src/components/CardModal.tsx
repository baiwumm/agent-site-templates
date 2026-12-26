import { Check, Radio, Trash2, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { columns, copy, teammates, type Card, type ColumnId } from '../content'
import { cardCode } from '../lib/brand'
import { boardActions } from '../store/board'
import CheckList from './CheckList'
import DescField from './DescField'
import DuePicker from './DuePicker'
import LabelPicker from './LabelPicker'
import TitleField from './TitleField'

interface CardModalProps {
  card: Card
  columnId: ColumnId
  onClose: () => void
  onDelete: (cardId: string) => void
  onMoveStage: (cardId: string, columnId: ColumnId) => void
  returnFocus?: HTMLElement | null
}

export default function CardModal({
  card,
  columnId,
  onClose,
  onDelete,
  onMoveStage,
  returnFocus,
}: CardModalProps) {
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

  const toggleAssignee = (initials: string) => {
    const next = card.assignees.includes(initials)
      ? card.assignees.filter((value) => value !== initials)
      : [...card.assignees, initials]
    boardActions.updateCard(card.id, { assignees: next })
    notifySaved()
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0 }}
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
        className="modal-scroll max-h-[calc(100vh-2rem)] w-full max-w-140 overflow-y-auto rounded-2xl border border-line bg-surface p-5 shadow-2xl sm:p-6"
        initial={reduceMotion ? false : { opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reduceMotion ? undefined : { opacity: 0, scale: 0.98, y: 4 }}
        transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 340, damping: 30 }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-cobalt">
              <Radio size={14} strokeWidth={2.25} aria-hidden="true" />
              <h2 id="card-dialog-title" className="font-mono text-[11px] font-bold uppercase tracking-wider">
                {copy.modal.eyebrow}
              </h2>
            </div>
            <span className="rounded-md bg-cobalt-mist px-2 py-0.5 font-mono text-[11px] font-bold text-cobalt">
              {cardCode(card.id)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <AnimatePresence initial={false}>
              {saved && (
                <motion.span
                  initial={reduceMotion ? false : { opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0 }}
                  className="flex items-center gap-1 text-xs font-semibold text-teal-deep"
                >
                  <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                  {copy.modal.saved}
                </motion.span>
              )}
            </AnimatePresence>
            <button
              type="button"
              onClick={requestClose}
              aria-label={copy.modal.close}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-canvas hover:text-ink"
            >
              <X size={17} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-4">
          <TitleField
            value={drafts.title}
            originalValue={card.title}
            onChange={(title) => updateDraft('title', title)}
            onSave={saveWithTick}
          />
        </div>

        <div className="mt-5 space-y-5 border-t border-line pt-5">
          <DescField
            value={drafts.desc}
            onChange={(desc) => updateDraft('desc', desc)}
            onSave={saveWithTick}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="block text-xs font-semibold text-ink">{copy.modal.stageLabel}</span>
              <select
                value={columnId}
                onChange={(event) => {
                  onMoveStage(card.id, event.target.value as ColumnId)
                  notifySaved()
                }}
                className="mt-2 h-10 w-full rounded-lg border border-line bg-surface px-3 text-[13px] font-medium text-ink outline-none transition-colors focus:border-cobalt"
              >
                {columns.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.name}
                  </option>
                ))}
              </select>
            </label>
            <DuePicker
              value={card.due}
              onSave={(due) => boardActions.updateCard(card.id, { due })}
              onSaved={notifySaved}
            />
          </div>

          <LabelPicker
            value={card.labels}
            onSave={(nextLabels) => boardActions.updateCard(card.id, { labels: nextLabels })}
            onSaved={notifySaved}
          />

          <CheckList card={card} onSaved={notifySaved} />

          <div>
            <div className="text-xs font-semibold text-ink">{copy.modal.assigneesLabel}</div>
            <p className="mt-1 text-xs text-muted">{copy.modal.assigneesHint}</p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {teammates.map((person) => {
                const selected = card.assignees.includes(person.initials)
                return (
                  <button
                    key={person.initials}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleAssignee(person.initials)}
                    className={`flex h-10 items-center gap-2 rounded-lg border px-2.5 text-left text-xs font-semibold transition-colors ${
                      selected
                        ? 'border-cobalt/50 bg-cobalt-mist text-ink'
                        : 'border-line bg-surface text-muted hover:bg-subtle hover:text-ink'
                    }`}
                  >
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                      style={{ backgroundColor: person.color, color: person.textColor }}
                      aria-hidden="true"
                    >
                      {person.initials}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{person.name}</span>
                    {selected && <Check size={14} strokeWidth={2.5} aria-hidden="true" className="text-cobalt" />}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
            <button
              type="button"
              onClick={() => {
                flushRef.current()
                onDelete(card.id)
              }}
              className="flex h-9.5 items-center gap-2 rounded-lg border border-coral/30 px-3 text-xs font-semibold text-coral-deep transition-colors hover:bg-coral/10"
            >
              <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
              {copy.modal.delete}
            </button>
            <button
              type="button"
              onClick={requestClose}
              className="h-9.5 rounded-lg bg-cobalt px-4 text-xs font-semibold text-white transition-colors hover:bg-cobalt-deep"
            >
              {copy.modal.done}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
