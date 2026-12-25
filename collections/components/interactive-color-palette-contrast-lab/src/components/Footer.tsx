import { brand, footer } from '../content';
import { BrandMark } from './ui';

/** Minimal single-line footer: what runs where, plus the inspiration credit. No dates. */
export function Footer() {
  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto flex w-full max-w-352 flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-4 py-4 xl:px-6">
        <p className="flex items-center gap-2 text-xs text-muted">
          <BrandMark className="size-3.5" />
          <span className="font-display text-xs font-semibold text-ink">{brand.name}</span>
          <span aria-hidden="true">·</span>
          {footer.note}
        </p>
        <a
          href={footer.credit.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted underline-offset-2 transition-colors duration-150 hover:text-ink hover:underline"
        >
          {footer.credit.label}
        </a>
      </div>
    </footer>
  );
}
