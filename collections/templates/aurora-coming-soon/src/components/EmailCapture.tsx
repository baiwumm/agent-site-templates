import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, Lock } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { content } from '../content'
import { EASE } from '../lib/motion'
import { useWaitlist, waitlistActions } from '../store/waitlist'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const INPUT_ID = 'pressing-list-email'
const MESSAGE_ID = 'pressing-list-message'
const HINT_ID = 'pressing-list-hint'

interface EmailCaptureProps {
  onNotice: (message: string) => void
}

/** First-press dispatch form with client-side email validation, local-only persistence, blocked-storage handling and an in-memory-safe forget action. */
export default function EmailCapture({ onNotice }: EmailCaptureProps) {
  const { email: savedEmail, saved } = useWaitlist()
  const reduce = Boolean(useReducedMotion())
  const [draft, setDraft] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const focusNext = useRef(false)
  const fade = { duration: reduce ? 0 : 0.22, ease: EASE }

  useEffect(() => {
    if (!saved && focusNext.current) {
      focusNext.current = false
      inputRef.current?.focus()
    }
  }, [saved])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = draft.trim()

    if (!EMAIL_PATTERN.test(value)) {
      setInvalid(true)
      setBlocked(false)
      inputRef.current?.focus()
      return
    }

    setInvalid(false)
    if (!waitlistActions.save(value)) {
      setBlocked(true)
      onNotice(content.capture.storageBlocked)
      return
    }

    setBlocked(false)
  }

  const handleForget = () => {
    const previous = savedEmail
    focusNext.current = true
    waitlistActions.clear()
    setDraft(previous)
    setInvalid(false)
    setBlocked(false)
    onNotice(content.capture.removed)
  }

  const hasError = invalid || blocked
  const describedBy = hasError ? `${HINT_ID} ${MESSAGE_ID}` : HINT_ID

  return (
    <section aria-label={content.capture.title} className="w-full">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <label htmlFor={INPUT_ID} className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-copper">
          {content.capture.eyebrow}
        </label>
        <span className="font-mono text-[9px] tracking-[0.14em] text-muted">{content.capture.noteTag}</span>
      </div>
      <p id={HINT_ID} className="mt-1 font-serif text-[13.5px] leading-snug text-muted">
        {content.capture.description}
      </p>

      <div className="mt-2 grid items-center">
        <AnimatePresence initial={false}>
          {saved ? (
            <motion.div
              key="saved"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
              className="col-start-1 row-start-1 flex flex-wrap items-center justify-between gap-3 rounded-md border border-copper/40 bg-recess px-3.5 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-good/15 text-good">
                  <Check size={14} strokeWidth={2} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] leading-tight text-muted">{content.capture.savedLead}</p>
                  <p className="break-all font-mono text-[13px] font-medium leading-snug text-cream">{savedEmail}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleForget}
                className="rounded border border-hairline bg-chassis px-2.5 py-1.5 font-mono text-[11px] leading-none text-cream transition-colors hover:border-copper hover:text-copper-bright"
              >
                {content.capture.forget}
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              noValidate
              onSubmit={handleSubmit}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
              className="col-start-1 row-start-1 flex w-full min-w-0 flex-col gap-2.5 sm:flex-row"
            >
              <input
                ref={inputRef}
                id={INPUT_ID}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                spellCheck={false}
                placeholder={content.capture.placeholder}
                value={draft}
                onChange={(event) => {
                  setDraft(event.target.value)
                  if (invalid) setInvalid(false)
                  if (blocked) setBlocked(false)
                }}
                aria-invalid={invalid || undefined}
                aria-describedby={describedBy}
                className="capture-input h-11 min-w-0 flex-1 rounded px-3.5 font-mono text-[13px] leading-5"
              />
              <button
                type="submit"
                className="h-11 shrink-0 whitespace-nowrap rounded bg-copper px-4 font-mono text-[12px] font-semibold leading-none text-console transition-colors hover:bg-copper-bright"
              >
                {content.capture.submit}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {hasError && !saved && (
        <p id={MESSAGE_ID} role="alert" className="mt-2 font-mono text-xs leading-snug text-copper-bright">
          {invalid ? content.capture.invalid : content.capture.storageBlockedInline}
        </p>
      )}

      <p className="mt-2 flex items-center gap-1.5 font-mono text-[11px] leading-snug text-muted">
        <Lock size={12} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-copper" />
        <span>{content.capture.smallPrint}</span>
      </p>
    </section>
  )
}
