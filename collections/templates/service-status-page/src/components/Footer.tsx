import { Mail } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { brand, footer } from '../content';

export function Footer() {
  return (
    <footer className="border-t border-hairline bg-surface">
      <div className="mx-auto flex max-w-310 flex-wrap items-start justify-between gap-8 px-5 py-10 sm:px-8">
        <div>
          <a
            href="#network"
            aria-label={`${brand.name} — back to network status`}
            className="inline-flex items-center gap-2.5 rounded-xs"
          >
            <span className="text-sonar-deep">
              <BrandMark className="size-8" />
            </span>
            <span className="font-display text-base font-semibold tracking-tight">
              {footer.wordmark}
            </span>
          </a>
          <p className="mt-3 text-sm text-muted">{footer.tagline}</p>
          <p className="mt-1 font-mono text-xs text-muted">{footer.snapshotNote}</p>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <nav aria-label="Footer sections" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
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
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted sm:justify-end">
            {footer.externalLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="underline decoration-hairline underline-offset-4 transition-colors duration-150 hover:text-ink hover:decoration-ink"
              >
                {link.label}
              </a>
            ))}
            <a
              href={`mailto:${brand.supportEmail}`}
              className="inline-flex items-center gap-1.5 font-mono text-xs transition-colors duration-150 hover:text-ink"
            >
              <Mail aria-hidden="true" className="size-3.5" />
              {brand.supportEmail}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
