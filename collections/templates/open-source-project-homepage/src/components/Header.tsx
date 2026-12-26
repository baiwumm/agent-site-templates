import { BrandGlyph } from './BrandGlyph'
import { nav, site } from '../content'

export function Header() {
  return (
    <header id="top" className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="flex min-w-0 items-center gap-2 sm:gap-2.5"
          aria-label={`${site.name}, back to top`}
        >
          <BrandGlyph size={26} className="shrink-0" />
          <span className="font-sans text-[15px] font-bold tracking-tight text-ink sm:text-base">
            {site.name}
          </span>
          <span className="shrink-0 rounded-full border border-line bg-porcelain px-2 py-0.5 font-mono text-[10px] leading-4 text-cobalt sm:text-[11px]">
            {site.version}
          </span>
        </a>

        <nav className="hidden items-center gap-4 md:flex lg:gap-6" aria-label="Sections">
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[13px] font-medium whitespace-nowrap text-muted transition-colors hover:text-cobalt lg:text-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href={site.docsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-cobalt px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-cobalt-deep sm:px-3.5 sm:py-2 sm:text-[13px]"
        >
          Docs ↗
        </a>
      </div>
    </header>
  )
}
