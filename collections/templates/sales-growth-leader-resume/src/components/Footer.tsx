import { content } from '../content'

export default function Footer() {
  const { line, credit } = content.footer

  return (
    <footer className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-rule pt-4 text-xs text-body paper:mt-4 paper:break-before-avoid paper:pt-3">
      <p>{line}</p>
      <a
        href={credit.href}
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-body/40 underline-offset-[3px] hover:text-ink hover:decoration-ink"
      >
        {credit.label}
      </a>
    </footer>
  )
}
