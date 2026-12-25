// Connects the pure reducer to React: loads once, persists every meaningful change,
// drives the timed day-end sequence and auto-dismisses toasts.

import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { copy } from '../content'
import { gameReducer, type GameAction, type GameState } from './engine'
import { clearGame, loadGame, saveGame } from './storage'

/** Day-end timeline in milliseconds (night wash runs 550–900ms, advance at its midpoint). */
export const DAY_END_TIMING = {
  nightfall: 550,
  advance: 725,
  finish: 1400,
} as const

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return reduced
}

function initState(): GameState {
  return loadGame().state
}

export interface GameApi {
  state: GameState
  dispatch: (action: GameAction) => void
  endDay: () => void
  resetGame: () => void
  saving: boolean
  saveOk: boolean
  reducedMotion: boolean
}

export function useGame(): GameApi {
  const [state, dispatch] = useReducer(gameReducer, undefined, initState)
  const [saving, setSaving] = useState(false)
  const [saveOk, setSaveOk] = useState(true)
  const reducedMotion = usePrefersReducedMotion()

  const stateRef = useRef(state)
  stateRef.current = state
  const reducedRef = useRef(reducedMotion)
  reducedRef.current = reducedMotion
  const lockRef = useRef(false)
  const timersRef = useRef<number[]>([])

  const clearTimers = useCallback(() => {
    for (const timer of timersRef.current) window.clearTimeout(timer)
    timersRef.current = []
  }, [])

  // Persist after every meaningful state change. The write is synchronous, so the
  // indicator only shows "Saving…" while that commit is running.
  useEffect(() => {
    setSaving(true)
    const ok = saveGame(stateRef.current)
    setSaveOk(ok)
    setSaving(false)
  }, [
    state.day,
    state.phase,
    state.coins,
    state.tiles,
    state.inventory,
    state.selectedTool,
    state.selectedSeed,
  ])

  // Auto-dismiss the toast after its own duration.
  useEffect(() => {
    const notice = state.notice
    if (!notice) return
    const timer = window.setTimeout(() => {
      dispatch({ type: 'dismiss-notice', id: notice.id })
    }, notice.duration)
    return () => window.clearTimeout(timer)
  }, [state.notice])

  useEffect(() => clearTimers, [clearTimers])

  const endDay = useCallback(() => {
    const current = stateRef.current
    if (lockRef.current || current.dayEnding) return

    if (reducedRef.current) {
      // Reduced motion: no long transition, advance and settle in one step.
      dispatch({ type: 'end-day-immediate' })
      return
    }

    lockRef.current = true
    dispatch({ type: 'begin-day-end' })
    const schedule = (delay: number, action: GameAction) => {
      timersRef.current.push(window.setTimeout(() => dispatch(action), delay))
    }

    schedule(DAY_END_TIMING.nightfall, { type: 'nightfall' })
    schedule(DAY_END_TIMING.advance, { type: 'advance-day' })
    timersRef.current.push(
      window.setTimeout(() => {
        lockRef.current = false
        dispatch({ type: 'finish-day-end' })
      }, DAY_END_TIMING.finish),
    )
  }, [])

  const resetGame = useCallback(() => {
    clearTimers()
    lockRef.current = false
    clearGame()
    dispatch({ type: 'reset' })
  }, [clearTimers])

  return {
    state,
    dispatch,
    endDay,
    resetGame,
    saving,
    saveOk,
    reducedMotion,
  }
}

export function saveIndicatorLabel(saving: boolean, saveOk: boolean): string {
  if (!saveOk) return copy.header.saveFailed
  return saving ? copy.header.saving : copy.header.saved
}
