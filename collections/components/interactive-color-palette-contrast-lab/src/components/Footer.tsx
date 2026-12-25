import { brand, footer } from '../content';
import { BrandMark } from './ui';

/** Minimal single-line footer describing local computation; no external links. */
export function Footer() {
  return (
    <footer className="mt-4 border-t border-hairline">
      <div className="mx-auto flex w-full max-w-360 flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-4 py-4 xl:px-6">
        <p className="m-0 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted">
          <BrandMark className="size-4" />
          <span className="font-display text-xs font-semibold text-ink">{brand.name}</span>
          <span aria-hidden="true">·</span>
          <span>{footer.note}</span>
        </p>
      </div>
    </footer>
  );
}
