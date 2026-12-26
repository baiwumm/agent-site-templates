import { footer } from '../content'

/** Clean bottom bar: build note on the left, storage/location note on the right. */
export function Footer() {
  return (
    <footer className="border-t border-line py-8">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 font-mono text-xs leading-relaxed text-muted sm:px-6 lg:px-8">
        <p className="break-words">{footer.line}</p>
        <p className="break-words">{footer.note}</p>
      </div>
    </footer>
  )
}
