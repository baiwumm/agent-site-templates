import { brandSlug } from './brand'

/** localStorage key for the pressing list: "<brand-slug>:waitlist". */
export const storageKey = `${brandSlug}:waitlist`

export function safeGet<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function safeSet<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Storage may be blocked (for example in a sandboxed iframe); ignore safely.
  }
}
