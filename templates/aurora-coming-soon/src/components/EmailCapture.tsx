import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, Lock } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { content } from '../content'
import { emailDomain } from '../lib/brand'
import { EASE } from '../lib/motion'
import { useWaitlist, waitlistActions } from '../store/waitlist'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const INPUT_ID = 'waitlist-email'
const ERROR_ID = 'waitlist-email-error'

interface EmailCaptureProps {
  onNotice: (message: string) => void
}

export default function EmailCapture({ onNotice }: EmailCaptureProps) {
  const { saved } = useWaitlist()
  const reduce = Boolean(useReducedMotion())
  const [email, setEmail] = useState('')
  const [invalid, setInvalid] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const fade = { duration: reduce ? 0 : 0.26, ease: EASE }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = email.trim()

    if (!EMAIL_PATTERN.test(value)) {
      setInvalid(true)
      inputRef.current?.focus()
      return
    }

    setInvalid(false)
    if (!waitlistActions.save(value)) onNotice(content.capture.storageBlocked)
  }

  return (
    <div className="flex w-full max-w-105 flex-col">
      <div className="grid w-full grid-cols-1">
        <AnimatePresence initial={false}>
          {saved ? (
            <motion.p
              key="saved"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
              className="col-start-1 row-start-1 flex min-h-13 items-center gap-2.5 self-center text-left text-[13.5px] leading-[1.45] text-good"
            >
              <Check size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
              <span className="min-w-0 text-balance">{content.capture.saved(emailDomain)}</span>
            </motion.p>
          ) : (
            <motion.form
              key="form"
              noValidate
              onSubmit={handleSubmit}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
              className="col-start-1 row-start-1 w-full min-w-0"
            >
              <label htmlFor={INPUT_ID} className="sr-only">
                {content.capture.label}
              </label>
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  id={INPUT_ID}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  spellCheck={false}
                  placeholder={content.capture.placeholder}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (invalid) setInvalid(false)
                  }}
                  aria-invalid={invalid || undefined}
                  aria-describedby={invalid ? ERROR_ID : undefined}
                  className="capture-input h-13 min-w-0 flex-1 rounded px-4 text-[16px] leading-5 text-bone"
                />
                <button
                  type="submit"
                  className="h-13 shrink-0 rounded bg-apricot px-6 text-[14px] font-semibold leading-5 text-slateink transition-colors duration-160 ease-out hover:bg-apricot-deep active:bg-apricot-deep"
                >
                  {content.capture.submit}
                </button>
              </div>
              {invalid && (
                <p
                  id={ERROR_ID}
                  role="alert"
                  className="mt-2 text-left text-[12.5px] leading-4 text-mist"
                >
                  {content.capture.invalid}
                </p>
              )}
            </motion.form>
          )}
        </AnimatePresence>
      </div>
      <p className="mt-3.5 flex items-start gap-2 self-start text-left text-[12.5px] leading-4 text-mist/85 min-[960px]:mt-7.5">
        <Lock size={12} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0" />
        <span>{content.capture.smallPrint}</span>
      </p>
    </div>
  )
}
