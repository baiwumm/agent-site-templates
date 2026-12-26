import { useSyncExternalStore } from 'react'
import { safeGet, safeRemove, safeSet, storageKey } from '../lib/storage'

export interface WaitlistState {
  email: string
  saved: boolean
}

const EMPTY: WaitlistState = { email: '', saved: false }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readStored(): WaitlistState {
  const raw = safeGet<unknown>(storageKey)

  if (
    isRecord(raw) &&
    raw.saved === true &&
    typeof raw.email === 'string' &&
    raw.email.trim().length > 0
  ) {
    return { email: raw.email, saved: true }
  }

  return EMPTY
}

let state: WaitlistState = readStored()
const listeners = new Set<() => void>()

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): WaitlistState {
  return state
}

function getServerSnapshot(): WaitlistState {
  return EMPTY
}

export const waitlistActions = {
  /** Persists the email locally and flips the store to the saved state. Returns false when storage is blocked. */
  save(email: string): boolean {
    const next: WaitlistState = { email, saved: true }

    if (!safeSet(storageKey, next)) return false

    state = next
    listeners.forEach((listener) => listener())
    return true
  },

  /** Removes the stored address when possible and always resets in-memory state, even if storage throws. */
  clear(): void {
    safeRemove(storageKey)
    state = EMPTY
    listeners.forEach((listener) => listener())
  },
}

export function useWaitlist(): WaitlistState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
