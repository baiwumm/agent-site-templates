import { BrandMark } from './BrandMark';
import { brand, header } from '../content';

export function Header() {
  return (
    <header className="bg-navy text-white">
      <div className="mx-auto max-w-310 px-4 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-4 sm:py-5">
          <a
            href="#network"
            aria-label={`${brand.name} — jump to network status`}
            className="focus-navy group flex items-center gap-3 rounded-sm"
          >
            <span className="text-mint transition-transform duration-150 group-hover:-translate-y-0.5">
              <BrandMark className="size-9" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-[18px] font-semibold tracking-tight">
                {brand.name}
              </span>
              <span className="hidden font-mono text-[10px] tracking-wide text-white/65 sm:block">
                {brand.chartSubLabel}
              </span>
            </span>
          </a>

          <span className="inline-flex items-center gap-2 rounded-full border border-mint/25 bg-mint/10 px-3 py-1.5 text-[11px] font-medium whitespace-nowrap text-mint">
            <span className="size-1.5 rounded-full bg-mint" aria-hidden="true" />
            {header.statusPill}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-white/10 py-3">
          <nav aria-label="Sections" className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:gap-x-8">
            {header.nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="focus-navy rounded-xs text-sm text-white/80 transition-colors duration-150 hover:text-mint"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <p className="hidden font-mono text-[10px] tracking-wider text-white/50 uppercase lg:block">
            {brand.collective} · Fictional sample network
          </p>
        </div>
      </div>
    </header>
  );
}
