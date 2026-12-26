import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'

type Props = {
  text: string
  label?: string
  copiedLabel?: string
  className?: string
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    try {
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      try {
        area.select()
        document.execCommand('copy')
      } finally {
        document.body.removeChild(area)
      }
    } catch {
      // Clipboard unavailable; feedback state still resets via its timer.
    }
  }
}

export function CopyButton({ text, label = 'Copy', copiedLabel = 'Copied', className }: Props) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => window.clearTimeout(timer.current)
  }, [])

  function handleCopy() {
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1800)
    void writeClipboard(text)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      data-copied={copied}
      className={className}
    >
      {copied ? (
        <Check size={14} strokeWidth={2.5} aria-hidden="true" className="shrink-0 text-cyan-bright" />
      ) : (
        <Copy size={14} aria-hidden="true" className="shrink-0" />
      )}
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  )
}
