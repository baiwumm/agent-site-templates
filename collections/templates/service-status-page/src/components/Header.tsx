import { BrandMark } from './BrandMark';
import { header } from '../content';

export function Header() {
  const nav = (
    <nav aria-label="Sections" className="flex items-center gap-6 md:justify-center md:gap-7">
      {header.nav.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className="relative text-sm text-muted transition-colors duration-150 hover:text-ink after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-ink after:transition-transform after:duration-200 hover:after:scale-x-100 focus-visible:after:scale-x-100"
        >
          {item.label}
        </a>
      ))}
    </nav>
  );

  const pill = (
    <span className="inline-flex items-center gap-2 rounded-full bg-operational-soft px-3 py-1.5 text-xs font-medium text-operational md:justify-self-end">
      <span className="size-1.5 rounded-full bg-operational" aria-hidden="true" />
      {header.statusPill}
    </span>
  );

  return (
    <header className="border-b border-line/70">
      <div className="mx-auto max-w-295 px-5 md:px-8">
        {/* Desktop: brand left, nav centered, status pill right */}
        <div className="flex h-18 items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] md:gap-6">
          <a
            href="./index.html"
            aria-label="Fernline status — home"
            className="flex items-center gap-2.5 transition-opacity duration-150 hover:opacity-80"
          >
            <BrandMark className="size-7" />
            <span className="font-display text-base font-semibold tracking-[-0.01em]">{header.wordmark}</span>
          </a>
          <div className="hidden md:block">{nav}</div>
          {pill}
        </div>
        {/* Mobile: anchors drop to a second spaced row */}
        <div className="pb-3 md:hidden">{nav}</div>
      </div>
    </header>
  );
}
