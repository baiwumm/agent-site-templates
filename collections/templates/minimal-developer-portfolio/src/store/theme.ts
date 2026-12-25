import { useSyncExternalStore } from 'react'
import { applyTheme, getTheme, persistTheme, type Theme } from '../lib/theme'

let current: Theme | null = null
const listeners = new Set<() => void>()

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot(): Theme {
  if (current === null) current = getTheme()
  return current
}

export function setTheme(theme: Theme): void {
  current = theme
  persistTheme(theme)
  applyTheme(theme)
  listeners.forEach((listener) => listener())
}

export function toggleTheme(): void {
  setTheme(getSnapshot() === 'dark' ? 'light' : 'dark')
}

/** Tiny external store over src/lib/theme.ts so the toggle and any other
    reader stay in sync without a context provider. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getSnapshot)
}
