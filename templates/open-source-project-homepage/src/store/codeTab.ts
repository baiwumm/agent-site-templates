import { useSyncExternalStore } from 'react'
import type { CodeFramework } from '../content'

let lang: CodeFramework = 'react'
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getLang(): CodeFramework {
  return lang
}

export function setLang(next: CodeFramework) {
  if (next === lang) return
  lang = next
  listeners.forEach((listener) => listener())
}

export function useCodeTab() {
  return useSyncExternalStore(subscribe, getLang, getLang)
}