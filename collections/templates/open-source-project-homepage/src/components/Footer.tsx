import { BrandGlyph } from './BrandGlyph'
import { footer, site } from '../content'

export function Footer() {
  return (
    <footer className="bg-console text-mist">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 py-12 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <BrandGlyph size={28} />
              <span className="font-sans text-lg font-bold tracking-tight">{site.name}</span>
            </div>
            <p className="mt-3 text-sm text-mist-muted">{footer.tagline}</p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-7 gap-y-3">
            {footer.links.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-xs text-mist transition-colors hover:text-cyan-bright sm:text-sm"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-console-line py-5 font-mono text-[11px] text-mist-muted sm:flex-row sm:items-center sm:justify-between sm:text-xs">
          <span>{footer.bottom}</span>
          <span>{footer.note}</span>
        </div>
      </div>
    </footer>
  )
}
