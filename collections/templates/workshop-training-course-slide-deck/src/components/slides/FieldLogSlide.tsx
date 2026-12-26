import { useState } from 'react';
import { Clock, Info, MapPin, Ruler, Search, Sprout, Stamp } from 'lucide-react';
import { logFields, observerPledge, type SlideMeta } from '../../content';
import { releasePointerFocus } from '../../lib/format';
import { FernMark } from '../art/CoverPlateArt';
import SlideChrome from '../SlideChrome';

const FIELD_ICONS = [Clock, MapPin, Ruler, Search, Sprout, Info];
const INITIAL_STAMPED = ['when', 'where', 'diagnostic'];

export default function FieldLogSlide({ meta }: { meta: SlideMeta }) {
  const [stampedIds, setStampedIds] = useState<string[]>(INITIAL_STAMPED);

  const toggle = (id: string) => {
    setStampedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <SlideChrome
      meta={meta}
      tag={
        <span className="specimen-chip" data-testid="log-progress-chip">
          <Stamp size={13} className="text-berry" aria-hidden="true" />
          {stampedIds.length} of 6 field habits stamped
        </span>
      }
    >
      <div className="flex flex-col">
        <div className="relative bg-cream border-2 border-rule-strong rounded-lg pl-12 pr-4 pt-3.5 pb-4 shadow-card">
          {/* Notebook punched binder holes and margin rule */}
          <div className="absolute left-3 top-8 bottom-8 flex flex-col justify-between" aria-hidden="true">
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className="w-4 h-4 rounded-full bg-parchment border border-rule-strong shadow-inner block" />
            ))}
          </div>
          <span className="absolute top-0 bottom-0 left-10 w-px bg-berry/35" aria-hidden="true" />

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-dashed border-rule-strong pb-2 mb-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 min-w-0">
              <span className="font-mono font-bold text-[11.5px] tracking-widest text-berry">FIELD NOTEBOOK · SPREAD PP. 42–43</span>
              <span className="text-[12.5px] text-muted">Click any field card to stamp a habit you have practised</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="font-mono text-[12.5px] font-bold text-moss" aria-live="polite">
                {stampedIds.length} of 6 field habits stamped
              </span>
              <div className="log-progress-bar w-28 h-2 bg-manila rounded-full overflow-hidden" aria-hidden="true">
                <div className="h-full bg-fern rounded-full" style={{ width: `${(stampedIds.length / 6) * 100}%` }} />
              </div>
            </div>
          </div>

          <div className="log-spread-grid">
            {logFields.map((field, idx) => {
              const Icon = FIELD_ICONS[idx];
              const isStamped = stampedIds.includes(field.id);
              return (
                <button
                  key={field.id}
                  type="button"
                  aria-pressed={isStamped}
                  aria-label={`${field.number} ${field.title} — ${isStamped ? 'Practised, click to remove stamp' : 'Not stamped yet, click to stamp as practised'}`}
                  className={`log-field-card text-left rounded-md border p-3 flex flex-col ${
                    isStamped ? 'bg-fern-soft/40 border-fern/60' : 'bg-parchment/80 border-rule-strong'
                  }`}
                  onClick={(e) => {
                    releasePointerFocus(e);
                    toggle(field.id);
                  }}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="flex items-center gap-2 font-mono font-bold text-[15px] text-berry">
                      {field.number}
                      <Icon size={14} className="text-fern" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[10.5px] text-muted">{isStamped ? 'Practised' : 'To practise'}</span>
                  </div>
                  <h2 className="font-serif font-semibold text-[19px] text-moss leading-tight mt-1 mb-0">{field.title}</h2>
                  <p className="text-[12.5px] leading-snug text-ink-soft mt-1 mb-0">{field.prompt}</p>

                  <div className="mt-2 bg-cream border border-rule rounded px-2 py-1.5 space-y-0.5 w-full">
                    {field.examples.map((ex) => (
                      <p key={ex} className="font-mono text-[11px] leading-snug text-ink m-0 flex items-start gap-1.5">
                        <span className="text-fern">·</span>
                        <span>{ex}</span>
                      </p>
                    ))}
                  </div>

                  <div className="mt-auto pt-2 flex items-center min-h-7 w-full">
                    {isStamped ? (
                      <span className="practised-stamp">Practised</span>
                    ) : (
                      <span className="font-mono text-[11px] text-muted">Click to stamp</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-3 bg-moss text-cream rounded-lg px-4 py-2.5 flex items-center justify-between gap-4 shrink-0 border-b-4 border-pollen">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-pollen shrink-0">
              <FernMark size={26} />
            </span>
            <p className="m-0 leading-snug">
              <span className="font-mono text-[11px] uppercase tracking-widest text-pollen mr-3">Observer&apos;s pledge</span>
              <span className="font-serif italic text-[21px] text-cream">“{observerPledge}”</span>
            </p>
          </div>
          <span className="font-mono text-[11px] text-lichen-light shrink-0 hidden lg:inline">FERNHOLLOW FIELD ETHIC</span>
        </div>
      </div>
    </SlideChrome>
  );
}
