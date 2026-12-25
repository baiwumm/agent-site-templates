import { footer } from '../content'

/** One centered line, plus location and the inspiration credit. */
export function Footer() {
  return (
    <footer className="mt-22 border-t border-rule py-12">
      <div className="mx-auto w-full max-w-160 px-5 text-center md:px-8">
        <p className="font-mono text-[12px] leading-[1.7] text-soft">
          {footer.line}
        </p>
        <p className="mt-2 font-mono text-[12px] leading-[1.7] text-soft">
          {footer.location} ·{' '}
          <a
            href={footer.credit.href}
            target="_blank"
            rel="noreferrer"
            className="link-draw transition-colors duration-220 ease-out-soft hover:text-ink"
          >
            {footer.credit.label}
          </a>
        </p>
      </div>
    </footer>
  )
}
