import { useSyncExternalStore } from 'react'

const MOTION_QUERY = '(prefers-reduced-motion: reduce)'

export function prefersReducedMotionNow(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(MOTION_QUERY).matches
  )
}

function subscribeMotionPreference(callback: () => void) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {}
  }
  const media = window.matchMedia(MOTION_QUERY)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeMotionPreference, prefersReducedMotionNow, () => false)
}
