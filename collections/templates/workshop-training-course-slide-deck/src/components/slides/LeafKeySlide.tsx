import { useState } from 'react';
import { Eye, EyeOff, Search } from 'lucide-react';
import { leafSpecimens, type LeafKind, type SlideMeta } from '../../content';
import { releasePointerFocus } from '../../lib/format';
import { LeafDrawing } from '../art/FieldArt';
import SlideChrome from '../SlideChrome';

export default function LeafKeySlide({ meta }: { meta: SlideMeta }) {
  const [selectedKind, setSelectedKind] = useState<LeafKind>('entire');
  const [showVeins, setShowVeins] = useState(false);

  const selected = leafSpecimens.find((leaf) => leaf.id === selectedKind) ?? leafSpecimens[0];

  return (
    <SlideChrome
      meta={meta}
      tag={
        <button
          type="button"
          className={`btn-herb ${showVeins ? 'btn-herb-active' : ''}`}
          aria-pressed={showVeins}
          onClick={(e) => {
            releasePointerFocus(e);
            setShowVeins((v) => !v);
          }}
        >
          {showVeins ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
          {showVeins ? 'Hide venation overlay' : 'Show venation overlay'}
        </button>
      }
    >
      <div className="slide-body-content flex flex-col">
        <div className="leaf-stage-grid">
          {leafSpecimens.map((leaf) => {
            const active = leaf.id === selectedKind;
            return (
              <button
                key={leaf.id}
                type="button"
                className={`leaf-card-btn specimen-card p-2.5 flex flex-col items-center text-center ${active ? 'leaf-card-selected' : ''}`}
                aria-pressed={active}
                onClick={(e) => {
                  releasePointerFocus(e);
                  setSelectedKind(leaf.id);
                }}
              >
                <div className="w-full flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-muted">{leaf.plateCode}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${active ? 'bg-berry' : 'bg-rule-strong'}`}
                    aria-hidden="true"
                  />
                </div>
                <div className="w-full h-44 my-1 relative">
                  {active ? <div className="washi-strip washi-sage" style={{ top: -6, left: 12, width: 64, height: 18, transform: 'rotate(-8deg)' }} /> : null}
                  <LeafDrawing kind={leaf.id} showVeins={showVeins} active={active} />
                </div>
                <h2 className="font-serif font-semibold text-[20px] text-moss leading-tight m-0">{leaf.label}</h2>
                <p className="text-[13.5px] font-bold text-ink-soft mt-1 mb-0">{leaf.example}</p>
                <p className="font-serif italic text-[13px] text-fern mt-0.5 mb-0">{leaf.latin}</p>
              </button>
            );
          })}
        </div>

        <div className="leaf-detail-grid">
          <section className="specimen-card paper-grain-cream p-4" aria-label="Selected leaf diagnostic characters">
            <div className="flex items-baseline justify-between gap-3 border-b border-rule pb-2">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-berry">Field characters</span>
                <h3 className="font-serif font-semibold text-[21px] text-moss m-0">{selected.label}</h3>
              </div>
              <span className="font-serif italic text-[16px] text-fern">
                {selected.example} · {selected.latin}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-x-5 gap-y-2.5 mt-2.5">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted m-0">Margin</p>
                <p className="text-[13.5px] leading-snug text-ink mt-0.5 mb-0">{selected.margin}</p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted m-0">Arrangement</p>
                <p className="text-[13.5px] leading-snug text-ink mt-0.5 mb-0">{selected.arrangement}</p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted m-0">Habitat clue</p>
                <p className="text-[13.5px] leading-snug text-ink mt-0.5 mb-0">{selected.habitat}</p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted m-0">Venation</p>
                <p className="text-[13.5px] leading-snug text-ink mt-0.5 mb-0">{selected.venation}</p>
              </div>
            </div>

            <div className="mt-3 bg-pollen-soft/80 border-l-4 border-pollen rounded-r px-3 py-2 flex items-start gap-2">
              <Search size={15} className="text-berry shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-[13px] leading-snug text-ink m-0">
                <strong className="text-moss">Field tip:</strong> {selected.fieldTip}
              </p>
            </div>
          </section>

          <aside className="bg-manila border border-rule-strong rounded-lg p-4 flex flex-col justify-between" aria-label="Margin key legend">
            <div>
              <h3 className="font-serif font-semibold text-[21px] text-moss m-0">Margin key</h3>
              <p className="text-[12.5px] text-ink-soft mt-0.5 mb-2">Quick edge silhouettes for field keys</p>
              <div className="space-y-2">
                {[
                  { label: 'Entire', hint: 'Smooth, unbroken edge', path: 'M 2 18 C 12 6, 28 6, 42 14' },
                  { label: 'Serrate', hint: 'Sharp forward teeth', path: 'M 2 20 L 9 10 L 14 16 L 21 7 L 26 13 L 33 5 L 42 12' },
                  { label: 'Lobed', hint: 'Rounded projections', path: 'M 2 20 C 4 8, 12 6, 14 15 C 18 4, 27 4, 28 14 C 33 6, 40 8, 42 15' },
                ].map((m) => (
                  <div key={m.label} className="flex items-center gap-3 bg-cream/80 rounded px-2.5 py-1.5 border border-rule">
                    <svg width="42" height="26" viewBox="0 0 44 26" className="shrink-0" aria-hidden="true">
                      <path d={m.path} fill="none" stroke="#3E6B48" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div>
                      <p className="font-bold text-[13.5px] text-moss leading-tight m-0">{m.label}</p>
                      <p className="text-[12px] text-ink-soft m-0">{m.hint}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <p className="font-mono text-[11.5px] text-fern leading-snug mt-2.5 mb-0">
              Also note opposite vs alternate twigs before keying out a species.
            </p>
          </aside>
        </div>

        <div className="leaf-twig-strip">
          <div className="twig-part">
            <svg width="64" height="38" viewBox="0 0 64 38" aria-hidden="true" className="shrink-0">
              <line x1="32" y1="36" x2="32" y2="4" stroke="#7A5C3E" strokeWidth="2.5" />
              <path d="M 32 14 C 20 14, 12 8, 10 4 C 20 4, 28 8, 32 14 Z" fill="#5F8F55" stroke="#3E6B48" />
              <path d="M 32 14 C 44 14, 52 8, 54 4 C 44 4, 36 8, 32 14 Z" fill="#5F8F55" stroke="#3E6B48" />
            </svg>
            <p className="text-[12px] text-ink leading-snug m-0">
              <strong className="text-moss">Opposite:</strong> two leaves at one node (maple, ash).
            </p>
          </div>
          <div className="twig-part twig-divider">
            <svg width="64" height="38" viewBox="0 0 64 38" aria-hidden="true" className="shrink-0">
              <line x1="32" y1="36" x2="32" y2="4" stroke="#7A5C3E" strokeWidth="2.5" />
              <path d="M 32 22 C 20 22, 12 16, 10 12 C 20 12, 28 16, 32 22 Z" fill="#5F8F55" stroke="#3E6B48" />
              <path d="M 32 12 C 44 12, 52 6, 54 2 C 44 2, 36 6, 32 12 Z" fill="#5F8F55" stroke="#3E6B48" />
            </svg>
            <p className="text-[12px] text-ink leading-snug m-0">
              <strong className="text-moss">Alternate:</strong> staggered single leaves (oak, birch).
            </p>
          </div>
          <div className="twig-part twig-divider">
            <svg width="64" height="38" viewBox="0 0 64 38" aria-hidden="true" className="shrink-0">
              <line x1="8" y1="30" x2="56" y2="10" stroke="#7A5C3E" strokeWidth="2.2" />
              {[0, 1, 2, 3].map((i) => (
                <g key={i}>
                  <ellipse cx={18 + i * 10} cy={19 - i * 4 + 4} rx="6" ry="3" fill="#5F8F55" transform={`rotate(-20 ${18 + i * 10} ${19 - i * 4 + 4})`} />
                  <ellipse cx={22 + i * 10} cy={20 - i * 4 - 6} rx="6" ry="3" fill="#5F8F55" transform={`rotate(-30 ${22 + i * 10} ${20 - i * 4 - 6})`} />
                </g>
              ))}
              <circle cx="8" cy="30" r="2.6" fill="#BE5A3A" />
            </svg>
            <p className="text-[12px] text-ink leading-snug m-0">
              <strong className="text-moss">Bud test:</strong> leaf stalks have buds, leaflets don’t.
            </p>
          </div>
        </div>
      </div>
    </SlideChrome>
  );
}
