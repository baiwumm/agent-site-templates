import { ChevronRight } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Board from '../components/Board'
import CardModal from '../components/CardModal'
import FiltersBar from '../components/FiltersBar'
import Toasts, { type ToastItem } from '../components/Toasts'
import Topbar from '../components/Topbar'
import { columns as columnDefinitions, COMPLETED_COLUMN_ID, copy, type Card, type ColumnId } from '../content'
import { isOverdue } from '../lib/due'
import { cardMatches } from '../lib/filters'
import { boardActions, useBoard, useBoardPersistence } from '../store/board'

interface ToastInput {
  message: string
  actionLabel?: string
  onAction?: () => void
}

interface ToastTimer {
  handle: number
  remaining: number
  started: number
  paused: boolean
}

export default function BoardPage() {
  const state = useBoard()
  const persistence = useBoardPersistence()
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [announcement, setAnnouncement] = useState('')
  const toastId = useRef(0)
  const timers = useRef(new Map<number, ToastTimer>())
  const modalReturnFocus = useRef<HTMLElement | null>(null)

  useEffect(
    () => () => {
      timers.current.forEach((entry) => window.clearTimeout(entry.handle))
      timers.current.clear()
    },
    [],
  )

  const dismissToast = useCallback((id: number) => {
    const entry = timers.current.get(id)
    if (entry) window.clearTimeout(entry.handle)
    timers.current.delete(id)
    setToasts((items) => items.filter((item) => item.id !== id))
  }, [])

  const scheduleToast = useCallback(
    (id: number, delay: number) => {
      const previous = timers.current.get(id)
      if (previous) window.clearTimeout(previous.handle)
      const handle = window.setTimeout(() => {
        timers.current.delete(id)
        dismissToast(id)
      }, delay)
      timers.current.set(id, { handle, remaining: delay, started: performance.now(), paused: false })
    },
    [dismissToast],
  )

  const pauseToast = useCallback((id: number) => {
    const entry = timers.current.get(id)
    if (!entry || entry.paused) return
    window.clearTimeout(entry.handle)
    entry.remaining = Math.max(0, entry.remaining - (performance.now() - entry.started))
    entry.paused = true
  }, [])

  const resumeToast = useCallback(
    (id: number) => {
      const entry = timers.current.get(id)
      if (!entry || !entry.paused) return
      if (entry.remaining <= 0) dismissToast(id)
      else scheduleToast(id, entry.remaining)
    },
    [dismissToast, scheduleToast],
  )

  const showToast = useCallback(
    (input: string | ToastInput) => {
      const toast = typeof input === 'string' ? { message: input } : input
      toastId.current += 1
      const id = toastId.current
      setToasts((items) => [...items.slice(-2), { ...toast, id }])
      scheduleToast(id, 3000)
    },
    [scheduleToast],
  )

  const toastMessage = useCallback((message: string) => showToast(message), [showToast])
  const closeModal = useCallback(() => setSelectedCardId(null), [])
  const openCard = useCallback((cardId: string) => {
    modalReturnFocus.current = document.activeElement as HTMLElement | null
    setSelectedCardId(cardId)
  }, [])

  const focusCard = useCallback((cardId: string) => {
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(cardId)}"] button`)?.focus()
    })
  }, [])

  const deleteCard = useCallback(
    (cardId: string) => {
      const fromModal = Boolean((document.activeElement as HTMLElement | null)?.closest('[role="dialog"]'))
      const tile = document.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(cardId)}"]`)
      const column = tile?.closest<HTMLElement>('[data-column-id]')
      const siblings = Array.from(column?.querySelectorAll<HTMLElement>('[data-card-id]') ?? [])
      const index = siblings.findIndex((sibling) => sibling.dataset.cardId === cardId)
      const fallback = siblings[index + 1] ?? siblings[index - 1]
      const fallbackId = fallback?.dataset.cardId
      const payload = boardActions.deleteCard(cardId)
      if (!payload) return
      setSelectedCardId(null)
      if (fallbackId) {
        window.requestAnimationFrame(() => {
          document.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(fallbackId)}"] button`)?.focus()
        })
      } else if (!fromModal) {
        window.requestAnimationFrame(() => {
          column?.querySelector<HTMLElement>('button')?.focus()
        })
      }
      showToast({
        message: copy.toasts.removed,
        actionLabel: copy.toasts.undo,
        onAction: () => {
          boardActions.restoreCard(payload)
          focusCard(cardId)
        },
      })
    },
    [focusCard, showToast],
  )

  const resetBoard = useCallback(() => {
    boardActions.resetBoard()
    setSelectedCardId(null)
    timers.current.forEach((entry) => window.clearTimeout(entry.handle))
    timers.current.clear()
    setToasts([])
    showToast(copy.toasts.restored)
  }, [showToast])

  const moveStageFromModal = useCallback(
    (cardId: string, targetColumnId: ColumnId) => {
      const card = state.cards[cardId]
      const target = columnDefinitions.find((column) => column.id === targetColumnId)
      if (!card || !target) return
      const targetColumn = state.columns.find((column) => column.id === targetColumnId)
      const changed = boardActions.moveCard(cardId, targetColumnId, targetColumn?.cardIds.length ?? 0)
      if (changed) setAnnouncement(copy.announcements.moved(card.title, target.name))
    },
    [state.cards, state.columns],
  )

  const retryPersistence = useCallback(() => boardActions.retryPersist(), [])
  const allCards = useMemo(
    () =>
      state.columns.flatMap((column) =>
        column.cardIds.map((cardId) => state.cards[cardId]).filter((card): card is Card => Boolean(card)),
      ),
    [state.columns, state.cards],
  )
  const shownCount = allCards.filter((card) => cardMatches(card, state.filters)).length
  const overdueCount = allCards.filter((card) => isOverdue(card)).length
  const scheduledCount =
    state.columns.find((column) => column.id === COMPLETED_COLUMN_ID)?.cardIds.length ?? 0
  const scheduledPercent = allCards.length ? Math.round((scheduledCount / allCards.length) * 100) : 0
  const selectedCard = selectedCardId ? state.cards[selectedCardId] : null
  const selectedColumnId = selectedCardId
    ? (state.columns.find((column) => column.cardIds.includes(selectedCardId))?.id ?? 'pitch')
    : 'pitch'

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Topbar
        overdueCount={overdueCount}
        persistence={persistence}
        onReset={resetBoard}
        onRetryPersistence={retryPersistence}
      />
      <main className="mx-auto w-full max-w-shell flex-1 px-4 pb-8 pt-4 sm:px-6 lg:px-8">
        <FiltersBar filters={state.filters} shown={shownCount} total={allCards.length} />

        <section
          aria-label={copy.summary.label}
          className="mb-4 mt-3 rounded-xl border border-line bg-surface px-4 py-3 shadow-xs"
        >
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
              {state.columns.map((columnState, index) => {
                const definition = columnDefinitions.find((item) => item.id === columnState.id)!
                return (
                  <div key={columnState.id} className="flex items-center gap-2.5">
                    {index > 0 && (
                      <ChevronRight size={12} strokeWidth={2} className="text-muted/50" aria-hidden="true" />
                    )}
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: definition.color }}
                        aria-hidden="true"
                      />
                      <span>{definition.name}</span>
                      <span className="font-mono text-xs font-bold text-ink">{columnState.cardIds.length}</span>
                    </span>
                  </div>
                )
              })}
            </div>
            <div className="flex w-full items-center gap-3 xl:w-80 xl:shrink-0">
              <span className="shrink-0 font-mono text-[11px] font-bold text-muted">
                {copy.summary.scheduled(scheduledCount, allCards.length)}
              </span>
              <div className="h-1.5 min-w-16 flex-1 overflow-hidden rounded-full bg-canvas" aria-hidden="true">
                <div
                  className="progress-fill h-full rounded-full bg-teal"
                  style={{ width: `${scheduledPercent}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        <Board
          columnState={state.columns}
          cards={state.cards}
          filters={state.filters}
          onOpen={openCard}
          onDelete={deleteCard}
          onToast={toastMessage}
          onAnnounce={setAnnouncement}
        />
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-shell flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3.5 text-[11px] font-medium text-muted sm:px-6 lg:px-8">
          <span>{copy.footer.note}</span>
          <span className="font-mono text-[10px]">
            {persistence === 'saved' ? copy.footer.storage : copy.footer.memoryOnly}
          </span>
        </div>
      </footer>

      <div className="sr-only" aria-live="assertive" aria-atomic="true">
        {announcement}
      </div>
      <AnimatePresence>
        {selectedCard && (
          <CardModal
            key={selectedCard.id}
            card={selectedCard}
            columnId={selectedColumnId}
            onClose={closeModal}
            onDelete={deleteCard}
            onMoveStage={moveStageFromModal}
            returnFocus={modalReturnFocus.current}
          />
        )}
      </AnimatePresence>
      <Toasts items={toasts} onDismiss={dismissToast} onPause={pauseToast} onResume={resumeToast} />
    </div>
  )
}
