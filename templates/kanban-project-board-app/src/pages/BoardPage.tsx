import { AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Board from '../components/Board'
import CardModal from '../components/CardModal'
import FiltersBar from '../components/FiltersBar'
import Toasts, { type ToastItem } from '../components/Toasts'
import Topbar from '../components/Topbar'
import { copy, type Card } from '../content'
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
      setToasts((items) => [...items, { ...toast, id }])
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
      if (!fromModal) {
        window.requestAnimationFrame(() => {
          if (fallbackId) {
            document.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(fallbackId)}"] button`)?.focus()
          } else {
            column?.querySelector<HTMLElement>('button')?.focus()
          }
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

  const retryPersistence = useCallback(() => boardActions.retryPersist(), [])
  const allCards = useMemo(
    () =>
      state.columns.flatMap((column) =>
        column.cardIds.map((cardId) => state.cards[cardId]).filter((card): card is Card => Boolean(card)),
      ),
    [state.columns, state.cards],
  )
  const shownCount = allCards.filter((card) => cardMatches(card, state.filters)).length
  const overdueCount = allCards.filter((card) => isOverdue(card) && cardMatches(card, state.filters)).length
  const selectedCard = selectedCardId ? state.cards[selectedCardId] : null

  return (
    <div className="min-h-screen bg-board text-ink">
      <Topbar
        overdueCount={overdueCount}
        persistence={persistence}
        onReset={resetBoard}
        onRetryPersistence={retryPersistence}
      />
      <main className="mx-auto max-w-shell px-4 min-[900px]:px-7">
        <FiltersBar filters={state.filters} shown={shownCount} total={allCards.length} />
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
      <div className="sr-only" aria-live="assertive">
        {announcement}
      </div>
      <AnimatePresence>
        {selectedCard && (
          <CardModal
            key={selectedCard.id}
            card={selectedCard}
            onClose={closeModal}
            onDelete={deleteCard}
            returnFocus={modalReturnFocus.current}
          />
        )}
      </AnimatePresence>
      <Toasts items={toasts} onDismiss={dismissToast} onPause={pauseToast} onResume={resumeToast} />
    </div>
  )
}
