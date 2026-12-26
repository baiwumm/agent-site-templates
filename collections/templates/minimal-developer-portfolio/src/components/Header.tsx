import { header } from '../content'
import { ThemeToggle } from './ThemeToggle'

/** Sticky translucent bar: wordmark + index badge, section nav, theme toggle. */
export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6 md:h-16 md:flex-nowrap md:gap-6 md:py-0 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <a
            href={header.href}
            className="flex items-center gap-2 font-mono text-sm font-semibold text-ink transition-colors duration-200 hover:text-accent"
          >
            <span className="size-2.5 shrink-0 bg-accent" aria-hidden="true" />
            {header.wordmark}
          </a>
          <span className="hidden rounded-sm border border-line bg-surface px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] whitespace-nowrap text-muted sm:inline">
            {header.badge}
          </span>
        </div>

        <nav
          aria-label="Primary"
          className="order-3 flex w-full items-center justify-between gap-2 border-t border-line pt-2 text-xs sm:text-[13px] md:order-0 md:w-auto md:justify-start md:gap-6 md:border-0 md:p-0 lg:gap-7"
        >
          {header.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="link-draw whitespace-nowrap text-muted transition-colors duration-200 hover:text-accent"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="order-2 shrink-0 md:order-0">
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
