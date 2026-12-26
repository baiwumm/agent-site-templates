import { ArrowUpRight, Mail } from 'lucide-react'
import { content } from '../content'

/** Hairline-topped studio footer: collective copyright, browser privacy note and IANA-only links. */
export default function MicroFooter() {
  const { footer } = content

  return (
    <footer className="relative z-10 mt-auto border-t border-hairline">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center lg:px-10">
        <div>
          <p className="text-xs leading-snug text-muted">{footer.copyright}</p>
          <p className="mt-1 font-mono text-[10px] leading-snug text-muted/85">{footer.privacy}</p>
        </div>

        <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          {footer.links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                {...(link.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                className="inline-flex items-center gap-1 rounded-sm text-muted underline-offset-4 transition-colors hover:text-cream hover:underline"
              >
                {!link.external && <Mail size={12} strokeWidth={1.75} aria-hidden="true" className="text-copper" />}
                <span>{link.label}</span>
                {link.external && (
                  <>
                    <ArrowUpRight size={12} strokeWidth={1.75} aria-hidden="true" className="text-copper" />
                    <span className="sr-only"> {footer.newWindowNote}</span>
                  </>
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
