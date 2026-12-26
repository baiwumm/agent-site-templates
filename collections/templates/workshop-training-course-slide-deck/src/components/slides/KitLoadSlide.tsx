import { useState } from 'react';
import {
  Backpack,
  Binoculars,
  Check,
  NotebookPen,
  ShieldCheck,
  TriangleExclamationPoint,
} from 'lucide-react';
import { defaultPackedIds, kitGroups, kitItems, type KitGroupId, type KitItem, type SlideMeta } from '../../content';
import { releasePointerFocus } from '../../lib/format';
import SlideChrome from '../SlideChrome';

function ItemIcon({ art }: { art: KitItem['art'] }) {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      {art === 'compass' && (
        <g>
          <circle cx="16" cy="16" r="12" fill="#FBF8EF" stroke="#223A2C" strokeWidth="2.2" />
          <path d="M 20 9 L 17.5 17.5 L 12 23 L 14.5 14.5 Z" fill="#BE5A3A" />
          <circle cx="16" cy="16" r="1.6" fill="#223A2C" />
        </g>
      )}
      {art === 'whistle' && (
        <g>
          <path d="M 5 14 L 20 14 C 25 14, 27 17, 27 20 C 27 24, 24 26, 20 26 L 12 26 L 5 21 Z" fill="#B88B3A" stroke="#6E511B" strokeWidth="1.6" />
          <circle cx="20" cy="20" r="3.2" fill="#FBF8EF" />
          <path d="M 6 13 C 4 7, 11 4, 16 8" fill="none" stroke="#BE5A3A" strokeWidth="1.5" />
        </g>
      )}
      {art === 'aid' && (
        <g>
          <rect x="4" y="8" width="24" height="19" rx="3" fill="#BE5A3A" stroke="#8A3B22" strokeWidth="1.5" />
          <path d="M 11 8 L 11 5 L 21 5 L 21 8" fill="none" stroke="#223A2C" strokeWidth="2" />
          <rect x="14.5" y="12" width="3" height="11" fill="#FBF8EF" />
          <rect x="10.5" y="16" width="11" height="3" fill="#FBF8EF" />
        </g>
      )}
      {art === 'binoculars' && (
        <g fill="#3E6B48" stroke="#223A2C" strokeWidth="1.5">
          <rect x="5" y="8" width="8" height="18" rx="3" />
          <rect x="19" y="8" width="8" height="18" rx="3" />
          <rect x="12" y="12" width="8" height="4" fill="#7E9166" />
          <circle cx="9" cy="23" r="3" fill="#223A2C" />
          <circle cx="23" cy="23" r="3" fill="#223A2C" />
        </g>
      )}
      {art === 'lens' && (
        <g>
          <circle cx="13" cy="13" r="9" fill="#E4EFE9" stroke="#B88B3A" strokeWidth="3" />
          <line x1="19.5" y1="19.5" x2="28" y2="28" stroke="#7A5C3E" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 8 11 A 5.5 5.5 0 0 1 12 7.5" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
        </g>
      )}
      {art === 'rule' && (
        <g transform="rotate(-18 16 16)">
          <rect x="2" y="11" width="28" height="10" rx="1" fill="#C9CFCB" stroke="#4A5044" strokeWidth="1.5" />
          {[6, 10, 14, 18, 22, 26].map((x) => (
            <line key={x} x1={x} y1="11" x2={x} y2={x % 8 === 0 ? 17 : 15} stroke="#4A5044" strokeWidth="1" />
          ))}
        </g>
      )}
      {art === 'notebook' && (
        <g>
          <rect x="7" y="4" width="19" height="24" rx="2" fill="#EFE6CF" stroke="#223A2C" strokeWidth="1.8" />
          <rect x="7" y="4" width="4" height="24" fill="#BE5A3A" />
          <line x1="14" y1="11" x2="23" y2="11" stroke="#7E9166" strokeWidth="1.6" />
          <line x1="14" y1="16" x2="23" y2="16" stroke="#7E9166" strokeWidth="1.6" />
          <line x1="14" y1="21" x2="20" y2="21" stroke="#7E9166" strokeWidth="1.6" />
        </g>
      )}
      {art === 'pencils' && (
        <g>
          {[9, 15, 21].map((x, i) => (
            <g key={x} transform={`rotate(${-8 + i * 8} ${x} 16)`}>
              <rect x={x - 2} y="8" width="4" height="16" fill="#D49B35" stroke="#8A6318" strokeWidth="0.8" />
              <path d={`M ${x - 2} 8 L ${x} 3 L ${x + 2} 8 Z`} fill="#E8CFA0" stroke="#7A5C3E" strokeWidth="0.8" />
            </g>
          ))}
        </g>
      )}
      {art === 'press' && (
        <g>
          <rect x="5" y="7" width="22" height="5" fill="#B88B5A" stroke="#5E4528" strokeWidth="1.4" />
          <rect x="5" y="20" width="22" height="5" fill="#B88B5A" stroke="#5E4528" strokeWidth="1.4" />
          <rect x="8" y="12" width="16" height="8" fill="#FBF8EF" stroke="#C5B99C" strokeWidth="0.8" />
          <line x1="8" y1="4" x2="8" y2="28" stroke="#BE5A3A" strokeWidth="2.2" />
          <line x1="24" y1="4" x2="24" y2="28" stroke="#BE5A3A" strokeWidth="2.2" />
        </g>
      )}
    </svg>
  );
}

const GROUP_ICONS = { safety: ShieldCheck, optics: Binoculars, notes: NotebookPen } as const;

function polar(cx: number, cy: number, r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const p1 = polar(cx, cy, r, startDeg);
  const p2 = polar(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

export default function KitLoadSlide({ meta }: { meta: SlideMeta }) {
  const [packedIds, setPackedIds] = useState<string[]>(defaultPackedIds);

  const toggleItem = (id: string) => {
    setPackedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const totalGrams = kitItems.filter((item) => packedIds.includes(item.id)).reduce((sum, item) => sum + item.grams, 0);
  const weightKg = totalGrams / 1000;
  const band =
    weightKg < 0.8
      ? { label: 'Ultralight', range: '< 0.8 kg', color: '#3E6B48' }
      : weightKg <= 1.8
        ? { label: 'Day-standard', range: '0.8–1.8 kg', color: '#B88B3A' }
        : { label: 'Heavy haul', range: '> 1.8 kg', color: '#BE5A3A' };

  const missingSafety = kitItems.filter((item) => item.safetyCritical && !packedIds.includes(item.id));
  const needleAngle = -120 + (Math.min(weightKg, 2.8) / 2.8) * 240;
  const capacityPct = Math.min(100, (weightKg / 2.8) * 100);

  const scaleAngle = (kg: number) => -120 + (kg / 2.8) * 240;

  return (
    <SlideChrome
      meta={meta}
      tag={<span className="specimen-chip">Click any item to pack / unpack</span>}
      footNote={`Packed load: ${packedIds.length} of 9 items · ${weightKg.toFixed(2)} kg (${band.label}) · Safety essentials ${
        missingSafety.length === 0 ? 'packed' : `MISSING: ${missingSafety.map((i) => i.name).join(', ')}`
      }`}
    >
      <div className="kit-layout">
        {/* Left: three kit pouch groups */}
        <div className="flex flex-col gap-2.5 min-h-0">
          {kitGroups.map((group: { id: KitGroupId; title: string; subtitle: string }) => {
            const items = kitItems.filter((i) => i.group === group.id);
            const packedCount = items.filter((i) => packedIds.includes(i.id)).length;
            const groupGrams = items.filter((i) => packedIds.includes(i.id)).reduce((s, i) => s + i.grams, 0);
            const GroupIcon = GROUP_ICONS[group.id];

            return (
              <section key={group.id} className="specimen-card paper-grain-cream p-3" aria-label={group.title}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded bg-manila text-moss flex items-center justify-center shrink-0">
                      <GroupIcon size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-serif font-semibold text-[19px] text-moss leading-tight m-0">{group.title}</h2>
                      <p className="text-[11.5px] text-muted m-0">{group.subtitle}</p>
                    </div>
                  </div>
                  <span className="font-mono text-[11.5px] text-ink-soft shrink-0">
                    <strong className="text-fern">{packedCount}/3</strong> packed · {groupGrams} g
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5 mt-2">
                  {items.map((item) => {
                    const isPacked = packedIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={isPacked}
                        onClick={(e) => {
                          releasePointerFocus(e);
                          toggleItem(item.id);
                        }}
                        className={`kit-item-btn text-left rounded-md border p-2.5 flex items-start gap-2.5 relative ${
                          isPacked
                            ? 'bg-fern-soft/70 border-fern text-ink'
                            : 'bg-cream/80 border-rule text-muted'
                        }`}
                      >
                        <ItemIcon art={item.art} />
                        <div className="min-w-0 flex-1">
                          <p className={`font-bold text-[13.5px] leading-tight m-0 pr-5 ${isPacked ? 'text-moss' : 'text-ink-soft'}`}>
                            {item.name}
                          </p>
                          <p className="font-mono font-bold text-[12.5px] text-berry mt-1 mb-0">{item.grams} g</p>
                          <p className="text-[11px] leading-snug text-muted mt-1 mb-0">{item.detail}</p>
                        </div>
                        <span
                          className={`absolute top-2 right-2 w-5 h-5 rounded flex items-center justify-center ${
                            isPacked ? 'bg-moss text-cream' : 'border border-rule-strong bg-cream'
                          }`}
                          aria-hidden="true"
                        >
                          {isPacked ? <Check size={13} /> : null}
                        </span>
                        <span className="print-only font-mono text-[10.5px] text-moss mt-1 block">
                          {isPacked ? 'PACKED' : 'NOT PACKED'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}

          <div className="bg-manila border border-rule-strong rounded-md px-3.5 py-2.5 flex items-center gap-2.5 text-[13px] text-ink">
            <Backpack size={17} className="text-berry shrink-0" aria-hidden="true" />
            <p className="m-0 leading-snug">
              <strong className="text-moss">Packing rule:</strong> compass, whistle and first aid earn their grams first; everything else must justify its weight.
            </p>
          </div>

          <div className="bg-fern-soft/60 border border-fern/30 rounded-md px-3.5 py-2 text-[12px] text-moss leading-snug">
            <strong>Pressing ethics:</strong> this course presses fallen leaves only — never uproot, cut or press protected wild plants.
          </div>
        </div>

        {/* Right: hanging spring scale */}
        <section className="specimen-card paper-grain-cream p-3.5 flex flex-col items-center" aria-label="Hanging field scale gauge">
          <div className="w-full flex items-center justify-between font-mono text-[11px] text-muted px-1">
            <span>HANGING SPRING SCALE</span>
            <span>{packedIds.length} ITEMS ON PAN</span>
          </div>

          <svg viewBox="0 0 380 300" className="kit-scale-svg mt-1" role="img" aria-label={`Hanging spring scale reading ${weightKg.toFixed(2)} kilograms, ${band.label} band`}>
            <defs>
              <linearGradient id="scaleBrass" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#EED187" />
                <stop offset="45%" stopColor="#C79B3B" />
                <stop offset="100%" stopColor="#8F6922" />
              </linearGradient>
            </defs>

            {/* Top suspension ring and hook */}
            <path d="M 190 4 C 176 4, 176 24, 190 24 C 204 24, 204 10, 192 10" fill="none" stroke="#6E511B" strokeWidth="4" strokeLinecap="round" />
            <circle cx="190" cy="34" r="7" fill="none" stroke="#B88B3A" strokeWidth="4" />

            {/* Scale body */}
            <circle cx="190" cy="128" r="88" fill="url(#scaleBrass)" stroke="#5E4518" strokeWidth="2" />
            <circle cx="190" cy="128" r="76" fill="#FBF8EF" stroke="#9C7B33" strokeWidth="1.4" />

            {/* Capacity band arcs on dial */}
            <path d={arcPath(190, 128, 64, scaleAngle(0), scaleAngle(0.8))} fill="none" stroke="#3E6B48" strokeWidth="8" strokeLinecap="round" />
            <path d={arcPath(190, 128, 64, scaleAngle(0.8), scaleAngle(1.8))} fill="none" stroke="#D49B35" strokeWidth="8" strokeLinecap="round" />
            <path d={arcPath(190, 128, 64, scaleAngle(1.8), scaleAngle(2.8))} fill="none" stroke="#BE5A3A" strokeWidth="8" strokeLinecap="round" />

            {/* Tick marks and numerals */}
            {Array.from({ length: 29 }, (_, i) => {
              const kg = i * 0.1;
              const major = i % 5 === 0;
              const ang = scaleAngle(kg);
              const p1 = polar(190, 128, major ? 52 : 56, ang);
              const p2 = polar(190, 128, 59, ang);
              return <line key={i} x1={p1.x.toFixed(1)} y1={p1.y.toFixed(1)} x2={p2.x.toFixed(1)} y2={p2.y.toFixed(1)} stroke="#4A5044" strokeWidth={major ? 1.6 : 0.9} />;
            })}
            {[0, 0.5, 1.0, 1.5, 2.0, 2.5].map((kg) => {
              const p = polar(190, 128, 42, scaleAngle(kg));
              return (
                <text key={kg} x={p.x.toFixed(1)} y={(p.y + 4).toFixed(1)} textAnchor="middle" fontFamily="'Courier Prime', monospace" fontSize="11" fontWeight="700" fill="#223A2C">
                  {kg.toFixed(1)}
                </text>
              );
            })}
            <text x="190" y="160" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontSize="10" fill="#6B705F">
              kg
            </text>

            {/* Needle */}
            <g transform={`rotate(${needleAngle} 190 128)`} data-testid="kit-scale-needle">
              <path d="M 190 72 L 195 128 L 185 128 Z" fill="#BE5A3A" />
            </g>
            <circle cx="190" cy="128" r="7.5" fill="url(#scaleBrass)" stroke="#5E4518" strokeWidth="1.2" />

            {/* Pull rod, S-hook and strings */}
            <line x1="190" y1="216" x2="190" y2="234" stroke="#7A5C3E" strokeWidth="4" />
            <line x1="190" y1="234" x2="114" y2="254" stroke="#7A5C3E" strokeWidth="1.5" />
            <line x1="190" y1="234" x2="266" y2="254" stroke="#7A5C3E" strokeWidth="1.5" />

            {/* Packed item silhouettes on pan */}
            {kitItems
              .filter((item) => packedIds.includes(item.id))
              .map((item, idx, arr) => {
                const span = Math.min(160, arr.length * 22);
                const startX = 190 - span / 2;
                const step = arr.length > 1 ? span / (arr.length - 1) : 0;
                const x = startX + idx * step;
                return (
                  <g key={item.id}>
                    <rect x={x - 8} y="232" width="16" height="22" rx="2" fill={idx % 2 === 0 ? '#D49B35' : '#7E9166'} stroke="#223A2C" strokeWidth="1.1" />
                    <line x1={x - 5} y1="238" x2={x + 5} y2="238" stroke="#FBF8EF" strokeWidth="1.4" />
                  </g>
                );
              })}

            {/* Pan */}
            <path d="M 94 254 L 286 254 L 268 290 L 112 290 Z" fill="#EFE6CF" stroke="#7A5C3E" strokeWidth="2" />
            <line x1="104" y1="263" x2="276" y2="263" stroke="#C5B99C" strokeWidth="1" />
          </svg>

          {/* Weight readout */}
          <div className="w-full flex items-center justify-between gap-3 mt-1 px-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono font-bold text-[34px] text-moss leading-none" data-testid="kit-weight">
                {weightKg.toFixed(2)}
              </span>
              <span className="font-mono font-bold text-[15px] text-muted">kg</span>
            </div>
            <span className="text-cream font-bold text-[12.5px] px-2.5 py-1 rounded" style={{ backgroundColor: band.color }} data-testid="kit-band">
              {band.range} · {band.label}
            </span>
          </div>

          {/* Horizontal segmented capacity bar */}
          <div className="w-full mt-3 px-1">
            <div className="relative pt-2.5">
              <div
                className="absolute top-0 -ml-1.5 w-0 h-0"
                style={{
                  left: `${capacityPct}%`,
                  borderLeft: '6px solid transparent',
                  borderRight: '6px solid transparent',
                  borderTop: '9px solid #223A2C',
                }}
                aria-hidden="true"
              />
              <div className="flex h-3 rounded-full overflow-hidden" aria-hidden="true">
                <div style={{ width: `${(0.8 / 2.8) * 100}%` }} className="bg-fern" />
                <div style={{ width: `${(1.0 / 2.8) * 100}%` }} className="bg-pollen" />
                <div style={{ width: `${(1.0 / 2.8) * 100}%` }} className="bg-berry" />
              </div>
            </div>
            <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
              <span>&lt;0.8 Ultralight</span>
              <span>0.8–1.8 Day</span>
              <span>&gt;1.8 Heavy</span>
            </div>
          </div>

          {/* Load by pouch breakdown */}
          <div className="w-full grid grid-cols-3 gap-1.5 mt-2 px-1">
            {kitGroups.map((g) => {
              const grams = kitItems
                .filter((i) => i.group === g.id && packedIds.includes(i.id))
                .reduce((s, i) => s + i.grams, 0);
              const shortName = g.id === 'safety' ? 'Safety' : g.id === 'optics' ? 'Optics' : 'Notes';
              return (
                <div key={g.id} className="bg-manila/85 rounded px-2 py-1 text-center border border-rule">
                  <p className="font-mono text-[10px] text-muted m-0">{shortName}</p>
                  <p className="font-mono font-bold text-[12px] text-moss m-0">{grams} g</p>
                </div>
              );
            })}
          </div>

          {/* Safety essentials check */}
          <div className="w-full mt-2.5">
            {missingSafety.length > 0 ? (
              <div className="bg-berry-soft border border-berry rounded-md px-3 py-2 flex items-start gap-2" role="status" data-testid="kit-safety-warning">
                <TriangleExclamationPoint size={17} className="text-berry shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-[12.5px] leading-snug text-ink m-0">
                  <strong className="text-berry">Missing safety item{missingSafety.length > 1 ? 's' : ''}:</strong>{' '}
                  {missingSafety.map((i) => i.name).join(', ')} — repack before leaving basecamp.
                </p>
              </div>
            ) : (
              <div className="bg-fern-soft border border-fern/40 rounded-md px-3 py-2 flex items-center gap-2" data-testid="kit-safety-ok">
                <ShieldCheck size={17} className="text-fern shrink-0" aria-hidden="true" />
                <p className="text-[12.5px] leading-snug text-moss font-bold m-0">
                  Safety essentials packed — compass, whistle and first aid all aboard.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </SlideChrome>
  );
}
