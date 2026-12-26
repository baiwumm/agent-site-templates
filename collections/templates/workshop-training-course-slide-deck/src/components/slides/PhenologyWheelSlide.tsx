import { useState } from 'react';
import { Eye, NotebookPen } from 'lucide-react';
import { isEventActiveInMonth, months, phenologyEvents, type SlideMeta } from '../../content';
import { releasePointerFocus } from '../../lib/format';
import SlideChrome from '../SlideChrome';

function polar(cx: number, cy: number, r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
}

function donutSegment(cx: number, cy: number, rIn: number, rOut: number, startDeg: number, endDeg: number): string {
  const p1 = polar(cx, cy, rOut, startDeg);
  const p2 = polar(cx, cy, rOut, endDeg);
  const p3 = polar(cx, cy, rIn, endDeg);
  const p4 = polar(cx, cy, rIn, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${rOut} ${rOut} 0 ${large} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)} A ${rIn} ${rIn} 0 ${large} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)} Z`;
}

function arcStroke(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const p1 = polar(cx, cy, r, startDeg);
  const p2 = polar(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

const MONTH_TONES = [
  '#D9D3C1',
  '#D3DCCB',
  '#DCE6C9',
  '#CBE0B8',
  '#B7D69F',
  '#A5CA8C',
  '#BACB86',
  '#DFC77E',
  '#DDAF68',
  '#D3945D',
  '#C9AC86',
  '#D4CEBE',
];

export default function PhenologyWheelSlide({ meta }: { meta: SlideMeta }) {
  const [monthIndex, setMonthIndex] = useState(4); // Fixed default: May

  const month = months[monthIndex];
  const activeEvents = phenologyEvents.filter((ev) => isEventActiveInMonth(ev, monthIndex));

  return (
    <SlideChrome
      meta={meta}
      tag={<span className="specimen-chip">Phenology = timing of seasonal field signs</span>}
    >
      <div className="phenology-layout">
        {/* Left: wheel and 12 month buttons */}
        <div className="flex flex-col items-center">
          <div className="specimen-card paper-grain-cream w-full px-3 py-2 flex flex-col items-center">
            <div className="w-full flex items-center justify-between font-mono text-[10.5px] text-muted px-1">
              <span>SEASONAL WHEEL · JAN → DEC CLOCKWISE</span>
              <span>6 INDICATOR ARCS</span>
            </div>
            <svg viewBox="0 0 480 480" className="phenology-wheel-svg" role="img" aria-label={`Twelve-month phenology wheel highlighting ${month.name} with six indicator species event arcs`}>
              <circle cx="240" cy="240" r="226" fill="#FBF8EF" stroke="#DED5BF" strokeWidth="1.5" />

              {/* 12 month donut segments */}
              {months.map((m, idx) => {
                const start = idx * 30 - 90 + 1;
                const end = (idx + 1) * 30 - 90 - 1;
                const selected = idx === monthIndex;
                const mid = ((idx + 0.5) * 30 - 90) * (Math.PI / 180);
                const labelR = 192;
                const lx = 240 + Math.cos(mid) * labelR;
                const ly = 240 + Math.sin(mid) * labelR;
                return (
                  <g
                    key={m.name}
                    onClick={() => setMonthIndex(idx)}
                    style={{ cursor: 'pointer' }}
                    aria-hidden="true"
                  >
                    <path
                      d={donutSegment(240, 240, 170, selected ? 220 : 215, start, end)}
                      fill={MONTH_TONES[idx]}
                      stroke={selected ? '#BE5A3A' : '#FBF8EF'}
                      strokeWidth={selected ? 3 : 1.5}
                    />
                    <text
                      x={lx}
                      y={ly + 5}
                      textAnchor="middle"
                      fontFamily="'Courier Prime', monospace"
                      fontWeight="700"
                      fontSize="15"
                      fill={selected ? '#9C4429' : '#223A2C'}
                    >
                      {m.short}
                    </text>
                  </g>
                );
              })}

              {/* Six concentric indicator species rings */}
              {phenologyEvents.map((ev) => {
                const r = 155 - ev.ring * 14;
                const active = isEventActiveInMonth(ev, monthIndex);
                return (
                  <g key={ev.id}>
                    <circle cx="240" cy="240" r={r} fill="none" stroke="#ECE4D0" strokeWidth="10.5" />
                    <path
                      d={arcStroke(240, 240, r, ev.startMonth * 30 - 90 + 2, (ev.endMonth + 1) * 30 - 90 - 2)}
                      fill="none"
                      stroke={ev.color}
                      strokeWidth={active ? 11.5 : 10}
                      strokeLinecap="round"
                      opacity={active ? 1 : 0.34}
                    >
                      <title>{`${ev.label} — ${ev.detail}`}</title>
                    </path>
                  </g>
                );
              })}

              {/* Centre label */}
              <circle cx="240" cy="240" r="70" fill="#FBF8EF" stroke="#C5B99C" strokeWidth="1.4" />
              <circle cx="240" cy="240" r="64" fill="none" stroke="#DED5BF" strokeWidth="1" strokeDasharray="3 3" />
              <text x="240" y="218" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="11" letterSpacing="1.5" fill="#BE5A3A">
                MONTH {String(monthIndex + 1).padStart(2, '0')}
              </text>
              <text x="240" y="250" textAnchor="middle" fontFamily="'Spectral', Georgia, serif" fontWeight="600" fontSize="31" fill="#223A2C">
                {month.name}
              </text>
              <text x="240" y="273" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontSize="11" fill="#3E6B48">
                {activeEvents.length} active now
              </text>
            </svg>
          </div>

          <div className="w-full grid grid-cols-6 gap-1.5 mt-2.5" role="group" aria-label="Select month">
            {months.map((m, idx) => {
              const selected = idx === monthIndex;
              return (
                <button
                  key={m.name}
                  type="button"
                  aria-pressed={selected}
                  className={`rounded border px-1 py-1.5 font-mono text-[12.5px] font-bold ${
                    selected
                      ? 'bg-berry text-cream border-berry-deep'
                      : 'bg-cream text-moss border-rule-strong hover:bg-pollen-soft'
                  }`}
                  onClick={(e) => {
                    releasePointerFocus(e);
                    setMonthIndex(idx);
                  }}
                >
                  {m.short}
                </button>
              );
            })}
          </div>

          <div className="w-full grid grid-cols-2 gap-x-3 gap-y-1 mt-2.5 bg-manila/70 border border-rule rounded px-2.5 py-2">
            {phenologyEvents.map((ev) => {
              const active = isEventActiveInMonth(ev, monthIndex);
              return (
                <span key={ev.id} className={`flex items-center gap-1.5 text-[11.5px] leading-tight ${active ? 'text-moss font-bold' : 'text-muted'}`}>
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: ev.color, opacity: active ? 1 : 0.45 }} aria-hidden="true" />
                  <span>{ev.shortLabel}</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Right: month observation card + two ways of looking */}
        <div className="flex flex-col gap-3 min-h-0">
          <section className="specimen-card paper-grain-cream p-3.5" aria-live="polite" aria-label={`Active field signs for ${month.name}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono font-bold text-[12px] text-berry bg-berry-soft px-2 py-0.5 rounded">{month.short.toUpperCase()}</span>
                <h2 className="font-serif font-semibold text-[23px] text-moss m-0">{month.name} field signs</h2>
              </div>
              <span className="font-mono text-[11.5px] text-fern font-bold">{month.note}</span>
            </div>

            {activeEvents.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeEvents.map((ev) => (
                  <span
                    key={ev.id}
                    className="inline-flex items-center gap-1.5 text-[12px] font-bold text-moss bg-cream border rounded-full px-2 py-0.5"
                    style={{ borderColor: ev.color }}
                    title={ev.detail}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ev.color }} aria-hidden="true" />
                    {ev.label}
                  </span>
                ))}
              </div>
            ) : null}

            <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 list-none p-0 m-0">
              {month.signs.map((sign) => (
                <li key={sign} className="flex items-start gap-1.5 text-[13px] leading-snug text-ink">
                  <span className="text-fern font-bold shrink-0">✓</span>
                  <span>{sign}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 pt-2 border-t border-rule text-[12.5px] font-bold text-moss m-0">
              <span className="font-mono text-[11px] uppercase tracking-wider text-berry mr-2">Field prompt</span>
              {month.prompt}
            </p>
          </section>

          <div className="phenology-notes-grid">
            {/* Quick glance notebook */}
            <div className="specimen-card p-3 flex flex-col bg-manila/50">
              <div className="flex items-center justify-between mb-2">
                <span className="flex items-center gap-1.5 font-serif font-semibold text-[19px] text-moss">
                  <Eye size={17} className="text-muted" aria-hidden="true" />
                  Quick glance
                </span>
                <span className="stamp-outline text-[10px] text-berry px-1.5 py-0.5 -rotate-3">Hard to verify</span>
              </div>
              <div className="relative flex-1 rounded border border-rule bg-cream p-3 pl-8">
                <span className="absolute top-0 bottom-0 left-6 w-px bg-berry/40" aria-hidden="true" />
                <p className="font-mono text-[11.5px] text-muted italic m-0">(date smudged · time forgotten)</p>
                <p className="font-serif italic text-[25px] text-ink leading-snug mt-4 mb-0">“some yellow flowers by the path”</p>
                <svg width="180" height="10" viewBox="0 0 180 10" aria-hidden="true" className="mt-1">
                  <path d="M 2 6 C 40 2, 90 9, 176 4" fill="none" stroke="#7E9166" strokeWidth="1.6" opacity="0.65" />
                </svg>
                <div className="mt-4 rounded border border-dashed border-rule-strong h-14 flex items-center justify-center bg-parchment/60">
                  <span className="font-mono text-[11px] text-muted">(no sketch drawn)</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {['No date', 'No scale', 'No location', 'No leaf clues'].map((tag) => (
                    <span key={tag} className="font-mono text-[10px] text-berry bg-berry-soft px-1.5 py-0.5 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Structured field note notebook */}
            <div className="specimen-card p-3 flex flex-col bg-fern-soft/35">
              <div className="flex items-center justify-between mb-2">
                <span className="flex items-center gap-1.5 font-serif font-semibold text-[19px] text-moss">
                  <NotebookPen size={17} className="text-fern" aria-hidden="true" />
                  Structured field note
                </span>
                <span className="stamp-outline text-[10px] text-fern px-1.5 py-0.5 -rotate-3">Reproducible</span>
              </div>
              <div className="relative flex-1 rounded border border-rule bg-cream p-2.5">
                <div className="flex items-center justify-between font-mono text-[10.5px] font-bold text-moss border-b border-rule pb-1">
                  <span>16 MAY · 14:20</span>
                  <span>16°C · SW 3</span>
                </div>
                <div className="mt-2 flex items-start gap-2.5">
                  <svg viewBox="0 0 132 124" className="w-30 shrink-0 h-auto" role="img" aria-label="Illustrated field sketch of a yellow composite flower head with basal lobed leaves and a 2 centimetre scale bar">
                    <rect x="2" y="2" width="128" height="100" rx="3" fill="#F6F1E3" stroke="#C5B99C" strokeWidth="1" strokeDasharray="4 3" />
                    <path d="M 64 88 C 62 72, 68 54, 65 34" fill="none" stroke="#4E6B45" strokeWidth="2" />
                    <path d="M 62 88 C 50 88, 40 80, 34 84 L 38 78 L 30 75 C 42 70, 54 76, 62 88 Z" fill="#7E9B62" stroke="#3E6B48" strokeWidth="1" />
                    <path d="M 64 90 C 76 90, 86 82, 94 86 L 90 80 L 98 76 C 84 72, 72 78, 64 90 Z" fill="#7E9B62" stroke="#3E6B48" strokeWidth="1" />
                    {Array.from({ length: 18 }, (_, i) => {
                      const a = (i / 18) * 360;
                      return <ellipse key={i} cx="65" cy="20" rx="3.2" ry="11" transform={`rotate(${a} 65 30)`} fill="#EAC14C" stroke="#B88B3A" strokeWidth="0.6" />;
                    })}
                    <circle cx="65" cy="30" r="8.5" fill="#D49B35" stroke="#9A6E1E" strokeWidth="1" />
                    <line x1="90" y1="90" x2="118" y2="90" stroke="#223A2C" strokeWidth="2" />
                    <line x1="90" y1="86" x2="90" y2="94" stroke="#223A2C" strokeWidth="1.5" />
                    <line x1="118" y1="86" x2="118" y2="94" stroke="#223A2C" strokeWidth="1.5" />
                    <text x="104" y="83" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="8.5" fill="#223A2C">
                      2 cm
                    </text>
                    <text x="8" y="116" fontFamily="'Courier Prime', monospace" fontSize="8.5" fill="#4A5044">
                      Drawn ×1 · HB pencil
                    </text>
                  </svg>
                  <ul className="list-none p-0 m-0 space-y-1 text-[11.5px] leading-snug text-ink">
                    <li>
                      <strong className="text-moss">Arrangement:</strong> basal rosette
                    </li>
                    <li>
                      <strong className="text-moss">Leaf margin:</strong> toothed lobes
                    </li>
                    <li>
                      <strong className="text-moss">Head:</strong> 2.2 cm across, strap florets
                    </li>
                    <li>
                      <strong className="text-moss">Habitat:</strong> damp meadow edge, full sun, 3 m from path
                    </li>
                    <li>
                      <strong className="text-moss">Weather:</strong> light breeze, dry soil surface
                    </li>
                  </ul>
                </div>
                <p className="mt-2 mb-0 pt-1.5 border-t border-rule font-mono text-[10.5px] text-fern">
                  Next look: compare leaf hairs with cat’s-ear (never taste).
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SlideChrome>
  );
}
