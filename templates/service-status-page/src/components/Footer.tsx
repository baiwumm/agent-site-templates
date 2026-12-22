import { Mail } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { brand, footer } from '../content';

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-295 px-5 py-8 md:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-2.5">
            <a
              href="./index.html"
              aria-label="Fernline status — home"
              className="flex items-center gap-2.5 transition-opacity duration-150 hover:opacity-80"
            >
              <BrandMark className="size-7" />
              <span className="font-display text-base font-semibold tracking-[-0.01em]">{footer.wordmark}</span>
            </a>
            <p className="max-w-[52ch] text-[13px] text-muted">{footer.tagline}</p>
            <p className="max-w-[64ch] font-mono text-xs text-muted">{footer.disclaimer}</p>
          </div>
          {/* Right column: links, support address, credit — stacked and right-aligned */}
          <div className="flex flex-col gap-2.5 md:items-end">
            <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {footer.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-ink transition-colors duration-150 hover:text-operational"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <a
              href={`mailto:${brand.supportEmail}`}
              className="inline-flex items-center gap-2 text-sm text-ink transition-colors duration-150 hover:text-operational"
            >
              <Mail aria-hidden="true" className="size-4" />
              {brand.supportEmail}
            </a>
            <a
              href={footer.credit.href}
              className="text-sm text-ink transition-colors duration-150 hover:text-operational"
            >
              {footer.credit.label}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
