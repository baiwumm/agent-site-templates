import { useState } from 'react';
import { ShieldCheck, TriangleExclamationPoint } from 'lucide-react';
import { lookalikePairs, type SlideMeta } from '../../content';
import { releasePointerFocus } from '../../lib/format';
import { LookalikeArt } from '../art/FieldArt';
import SlideChrome from '../SlideChrome';

export default function LookalikesSlide({ meta }: { meta: SlideMeta }) {
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const shownCount = lookalikePairs.filter((p) => revealedIds.includes(p.id)).length;

  const toggle = (id: string) => {
    setRevealedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <SlideChrome
      meta={meta}
      tag={<span className="specimen-chip">{shownCount} of 4 tells revealed · click each pair</span>}
    >
      <div className="lookalike-grid">
        {lookalikePairs.map((pair) => {
          const isRevealed = revealedIds.includes(pair.id);
          return (
            <article key={pair.id} className="specimen-card paper-grain-cream px-3.5 py-2.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[11px] tracking-widest text-berry">
                    {pair.code} · {isRevealed ? pair.leftLatin : 'inspect the pair first'}
                  </span>
                  <button
                    type="button"
                    className={`btn-herb px-3 py-1 text-[12px] no-print ${isRevealed ? 'btn-herb-active' : ''}`}
                    aria-expanded={isRevealed}
                    onClick={(e) => {
                      releasePointerFocus(e);
                      toggle(pair.id);
                    }}
                  >
                    {isRevealed ? 'Hide the tell' : 'Reveal the tell'}
                  </button>
                </div>

                <h2 className="font-serif font-semibold text-[19px] leading-snug text-moss mt-0.5 mb-0">
                  {pair.leftName} <span className="italic font-normal text-muted text-[15px]">vs</span>{' '}
                  <span className="text-berry">{pair.rightName}</span>
                </h2>

                <div className="lookalike-art-box mx-auto mt-1 mb-1.5">
                  <LookalikeArt kind={pair.kind} />
                </div>
              </div>

              <div className="only-collapsed" data-revealed={isRevealed}>
                <div className="bg-manila/85 border border-rule rounded px-2.5 py-1.5">
                  <p className="text-[12px] leading-snug text-moss m-0">{pair.inspectHint}</p>
                </div>
                <p className="font-serif italic text-[12px] text-muted text-center m-0 mt-1">
                  A = {pair.leftLatin} · B = {pair.rightLatin}
                </p>
              </div>

              <div className="reveal-collapsible" data-revealed={isRevealed}>
                <div className="bg-cream border border-rule rounded px-2.5 py-1">
                  <p className="text-[12px] leading-snug text-ink m-0">
                    <strong className="text-moss">Tell:</strong> {pair.tell}
                  </p>
                </div>
                <div className="mt-1 flex items-start gap-1.5 bg-berry-soft rounded px-2 py-1 text-berry">
                  <TriangleExclamationPoint size={13} className="shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-[11.5px] font-bold leading-snug m-0">{pair.safetyRule}</p>
                </div>
                <p className="font-serif italic text-[11px] text-muted text-center m-0 mt-0.5">
                  A = {pair.leftLatin} · B = {pair.rightLatin}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      <div className="print-only font-mono text-[11.5px] text-berry mt-1 flex items-center gap-2">
        <ShieldCheck size={13} aria-hidden="true" />
        Safety rule for all pairs: Never eat a wild plant or fungus based on a single feature — verify structure, habitat and local guidance.
      </div>
    </SlideChrome>
  );
}
