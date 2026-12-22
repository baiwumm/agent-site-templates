import { BrandMark } from './BrandMark';
import { brand, footer } from '../content';

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-295 px-5 py-8 md:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <BrandMark />
              <span className="font-display text-sm font-semibold tracking-[-0.01em]">{footer.wordmark}</span>
            </div>
            <p className="max-w-[52ch] text-[13px] text-muted">{footer.tagline}</p>
            <p className="max-w-[64ch] font-mono text-xs text-muted">{footer.disclaimer}</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {footer.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-muted transition-colors duration-150 hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 font-mono text-xs text-muted">
          <a
            href={`mailto:${brand.supportEmail}`}
            className="transition-colors duration-150 hover:text-ink"
          >
            {brand.supportEmail}
          </a>
          <a href={footer.credit.href} className="transition-colors duration-150 hover:text-ink">
            {footer.credit.label}
          </a>
        </div>
      </div>
    </footer>
  );
}
