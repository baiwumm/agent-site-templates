import { brandSlug } from './brand'

/** localStorage key for the sample waitlist: "<brand-slug>:waitlist". */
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
