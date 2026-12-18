import { useSyncExternalStore } from 'react'

export type CodeLang = 'js' | 'ts'

let lang: CodeLang = 'js'
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getLang(): CodeLang {
  return lang
}

export function setLang(next: CodeLang) {
  if (next === lang) return
  lang = next
  listeners.forEach((listener) => listener())
}

export function useCodeTab() {
  return useSyncExternalStore(subscribe, getLang, getLang)
}