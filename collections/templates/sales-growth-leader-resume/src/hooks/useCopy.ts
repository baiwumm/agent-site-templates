import { useCallback, useEffect, useRef, useState } from 'react'
import { copyText } from '../lib/clipboard'

/** Flips `copied` to true for a moment after a successful clipboard write. */
export function useCopy(timeout = 1800) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    },
    [],
  )

  const copy = useCallback(
    async (text: string) => {
      const ok = await copyText(text)
      if (!ok) return false

      setCopied(true)
      if (timer.current !== null) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), timeout)
      return true
    },
    [timeout],
  )

  return { copied, copy }
}
