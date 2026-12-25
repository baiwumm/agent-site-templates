import { AlertTriangle, CheckCircle } from 'lucide-react';
import { pitfallsContent, type SlideMeta } from '../../content';
import { SlideFrame } from '../ui';

export default function PitfallsSlide({ meta }: { meta: SlideMeta }) {
  return (
    <SlideFrame meta={meta}>
      <div className="pitfalls-grid">
        {pitfallsContent.pairs.map((pair, index) => (
          <article key={pair.id} className="card p-4 flex flex-col min-h-0">
            <div className="flex items-center justify-between gap-2 mb-2.5 shrink-0">
              <h3 className="font-display font-bold text-[17px] text-ink leading-tight m-0">{pair.title}</h3>
              <span className="font-mono text-[11px] font-semibold text-muted">0{index + 1}</span>
            </div>

            <div className="pit-pair-cols flex-1 min-h-0">
              {/* Anti-pattern */}
              <div className="rounded-md bg-breakout-soft border border-breakout-line p-3 flex flex-col min-w-0">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-breakout-deep tracking-wider">
                  <AlertTriangle size={13} className="text-breakout shrink-0" aria-hidden="true" />
                  {pitfallsContent.antiLabel}
                </div>
                <code className="font-mono text-[11px] leading-snug bg-card border border-breakout-line/70 text-ink rounded px-2 py-1.5 mt-2 block break-words">
                  {pair.anti.snippet}
                </code>
                <p className="text-[12px] text-ink-soft leading-snug mt-2 mb-0">{pair.anti.symptom}</p>
                <div className="mt-auto pt-2.5">
                  <span className="inline-block font-mono text-[10px] font-medium text-breakout-deep bg-card/80 border border-breakout-line/60 rounded px-2 py-1 leading-snug">
                    {pair.anti.watch}
                  </span>
                </div>
              </div>

              {/* Production fix */}
              <div className="rounded-md bg-diag-soft border border-diag-line p-3 flex flex-col min-w-0">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-diag-deep tracking-wider">
                  <CheckCircle size={13} className="text-diag shrink-0" aria-hidden="true" />
                  {pitfallsContent.fixLabel}
                </div>
                <code className="font-mono text-[11px] leading-snug bg-card border border-diag-line text-diag-deep rounded px-2 py-1.5 mt-2 block break-words">
                  {pair.fix.snippet}
                </code>
                <p className="text-[12px] text-ink-soft leading-snug mt-2 mb-0">{pair.fix.rule}</p>
                <div className="mt-auto pt-2.5">
                  <span className="inline-block font-mono text-[10px] font-medium text-diag-deep bg-card/80 border border-diag-line rounded px-2 py-1 leading-snug">
                    {pair.fix.watch}
                  </span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </SlideFrame>
  );
}
