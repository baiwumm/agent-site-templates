import type { ReactNode } from 'react';
import type { SlideMeta } from '../content';

export default function SlideChrome({
  meta,
  tag,
  children,
  footNote,
}: {
  meta: SlideMeta;
  tag?: ReactNode;
  children: ReactNode;
  footNote?: string;
}) {
  return (
    <div className="slide-inner">
      <header className="slide-head">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span className="inline-block w-7 h-0.5 bg-berry" aria-hidden="true" />
            <span className="kicker-text">{meta.kicker}</span>
          </div>
          <h1 className="plate-title mt-2">{meta.title}</h1>
        </div>
        {tag ? <div className="shrink-0 pb-1">{tag}</div> : null}
      </header>
      <div className="slide-body">{children}</div>
      {footNote ? <div className="print-only font-mono text-[12px] text-berry leading-snug mb-1.5">{footNote}</div> : null}
      <footer className="slide-foot">
        <span>Fernhollow Field School · Reading the Understory</span>
        <span>
          Plate {String(meta.number).padStart(2, '0')} / 12 · {meta.groupLabel}
        </span>
      </footer>
    </div>
  );
}
