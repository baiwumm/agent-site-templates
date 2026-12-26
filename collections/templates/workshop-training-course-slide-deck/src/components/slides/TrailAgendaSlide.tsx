import { ArrowRight, Clock, Footprints, MapPin, Recycle, ShieldCheck, ShieldExclamationPoint, Sprout, Timer } from 'lucide-react';
import type { MouseEvent, KeyboardEvent } from 'react';
import { fieldEthics, waypoints, type SlideMeta } from '../../content';
import { releasePointerFocus } from '../../lib/format';
import SlideChrome from '../SlideChrome';

function contourLoop(cx: number, cy: number, rx: number, ry: number, seed: number): string {
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    const wobble = 1 + 0.075 * Math.sin(a * 3 + seed) + 0.045 * Math.cos(a * 5 - seed * 1.7);
    pts.push({ x: cx + Math.cos(a) * rx * wobble, y: cy + Math.sin(a) * ry * wobble });
  }
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length; i += 1) {
    const p0 = pts[(i - 1 + pts.length) % pts.length];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    const p3 = pts[(i + 2) % pts.length];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return `${d} Z`;
}

const CONTOURS = [
  ...[0, 1, 2, 3].map((k) => contourLoop(132, 152, 52 + k * 28, 36 + k * 20, 1.2 + k)),
  ...[0, 1, 2, 3, 4].map((k) => contourLoop(486, 92, 46 + k * 24, 30 + k * 17, 3.4 + k)),
  ...[0, 1, 2].map((k) => contourLoop(756, 178, 50 + k * 28, 32 + k * 20, 5.1 + k)),
];

const ETHIC_ICONS = [Sprout, ShieldExclamationPoint, Footprints, Recycle];
const SEGMENT_TINTS = ['#8FAE7E', '#6C9E70', '#D49B35', '#BE5A3A'];

export default function TrailAgendaSlide({
  meta,
  onJumpTo,
}: {
  meta: SlideMeta;
  onJumpTo: (index: number) => void;
}) {
  const jump = (index: number) => {
    onJumpTo(index);
  };

  const onMarkerClick = (index: number, e: MouseEvent<SVGGElement>) => {
    if (e.detail > 0) e.currentTarget.blur();
    jump(index);
  };

  const onMarkerKeyDown = (index: number, e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      jump(index);
    }
  };

  return (
    <SlideChrome
      meta={meta}
      tag={
        <span className="specimen-chip">
          <Clock size={13} className="text-berry" aria-hidden="true" />
          25 + 45 + 65 + 50 = 180 min
        </span>
      }
    >
      <div className="trail-layout">
        <div className="min-w-0 flex flex-col">
          <div className="specimen-card paper-grain-cream overflow-hidden shrink-0">
            <svg
              viewBox="0 0 940 296"
              className="w-full h-auto block"
              role="img"
              aria-label="Winding woodland trail map with contour loops and four clickable timed waypoint markers"
            >
              <rect x="0" y="0" width="940" height="296" fill="#FBF8EF" opacity="0.65" />

              {/* Soft cartographic contour loops */}
              {CONTOURS.map((d, idx) => (
                <path key={idx} d={d} fill="none" stroke="#DCD2B8" strokeWidth={idx % 5 === 0 ? 1.8 : 1.1} />
              ))}

              {/* Woodland canopy clusters */}
              {[
                [205, 48],
                [238, 36],
                [358, 38],
                [394, 56],
                [370, 144],
                [396, 162],
                [212, 112],
              ].map(([x, y], idx) => (
                <g key={`tree-${idx}`}>
                  <circle cx={x} cy={y} r="16" fill="#E2EBD9" stroke="#A8BC98" strokeWidth="1.1" />
                  <circle cx={x - 5} cy={y - 4} r="10" fill="#D3E1C8" opacity="0.8" />
                  <circle cx={x} cy={y} r="2.2" fill="#8A7B58" />
                </g>
              ))}

              {/* Meadow wash & grass tufts */}
              <path
                d="M 466 164 C 520 138, 642 144, 682 184 C 706 222, 672 266, 588 268 C 506 270, 448 240, 466 164 Z"
                fill="#F5EBCB"
                opacity="0.9"
              />
              {[
                [492, 190],
                [524, 178],
                [612, 176],
                [648, 198],
                [502, 240],
                [626, 244],
                [670, 218],
              ].map(([x, y], idx) => (
                <path
                  key={`tuft-${idx}`}
                  d={`M ${x - 4} ${y} L ${x - 6} ${y - 8} M ${x} ${y} L ${x} ${y - 10} M ${x + 4} ${y} L ${x + 6} ${y - 8}`}
                  stroke="#B9A660"
                  strokeWidth="1.4"
                  fill="none"
                />
              ))}

              {/* Creek ribbon along bottom-right */}
              <path
                d="M 470 296 C 560 268, 640 284, 736 260 C 818 240, 874 254, 940 228"
                fill="none"
                stroke="#B9D3CA"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <path
                d="M 470 296 C 560 268, 640 284, 736 260 C 818 240, 874 254, 940 228"
                fill="none"
                stroke="#8AB3A8"
                strokeWidth="2"
                strokeDasharray="12 14"
              />
              <text x="748" y="287" fontFamily="'Courier Prime', monospace" fontSize="11" fill="#3E6B48">
                Fernhollow Creek
              </text>

              {/* Trail casing + dashed footpath */}
              <path
                d="M 108 226 C 176 246, 214 146, 298 98 C 386 48, 432 190, 562 212 C 676 232, 714 70, 824 82"
                fill="none"
                stroke="#FBF8EF"
                strokeWidth="13"
                strokeLinecap="round"
              />
              <path
                d="M 108 226 C 176 246, 214 146, 298 98 C 386 48, 432 190, 562 212 C 676 232, 714 70, 824 82"
                fill="none"
                stroke="#7A5C3E"
                strokeWidth="4.5"
                strokeDasharray="10 8"
                strokeLinecap="round"
              />

              {/* Basecamp tent pictogram */}
              <g transform="translate(44 242)">
                <path d="M 0 26 L 18 0 L 36 26 Z" fill="#D49B35" stroke="#7A5C3E" strokeWidth="1.4" />
                <path d="M 12 26 L 18 12 L 24 26 Z" fill="#223A2C" />
                <text x="18" y="40" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontSize="10" fill="#4A5044">
                  North gate
                </text>
              </g>

              {/* Compass rose */}
              <g transform="translate(882 44)">
                <circle cx="0" cy="0" r="24" fill="#FBF8EF" stroke="#7A5C3E" strokeWidth="1.4" />
                <path d="M 0 -18 L 7 8 L 0 3 L -7 8 Z" fill="#223A2C" />
                <path d="M 0 18 L 7 -8 L 0 -3 L -7 -8 Z" fill="#C5B99C" />
                <text x="0" y="-29" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="12" fill="#223A2C">
                  N
                </text>
              </g>

              <rect x="18" y="14" width="286" height="24" rx="4" fill="#EFE6CF" stroke="#DED5BF" />
              <text x="30" y="30" fontFamily="'Courier Prime', monospace" fontSize="11" fill="#4A5044">
                Trail sketch (not to scale) · click a marker
              </text>

              {/* Four clickable waypoint markers */}
              {waypoints.map((wp, idx) => (
                <g
                  key={wp.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Waypoint ${wp.number}: ${wp.title}, ${wp.minutes} minutes, go to slide ${wp.firstSlideIndex + 1}`}
                  onClick={(e) => onMarkerClick(wp.firstSlideIndex, e)}
                  onKeyDown={(e) => onMarkerKeyDown(wp.firstSlideIndex, e)}
                  style={{ cursor: 'pointer' }}
                >
                  <circle cx={wp.markerX} cy={wp.markerY} r="29" fill={wp.color} opacity="0.18" />
                  <circle cx={wp.markerX} cy={wp.markerY} r="21" fill={wp.color} stroke="#FBF8EF" strokeWidth="3" />
                  <text
                    x={wp.markerX}
                    y={wp.markerY + 5.5}
                    textAnchor="middle"
                    fontFamily="'Courier Prime', monospace"
                    fontWeight="700"
                    fontSize="15"
                    fill={idx === 2 ? '#223A2C' : '#FBF8EF'}
                  >
                    {wp.number}
                  </text>
                  <g transform={`translate(${wp.markerX + 26} ${wp.markerY - 14})`}>
                    <rect x="0" y="0" width="66" height="26" rx="4" fill="#FBF8EF" stroke={wp.color} strokeWidth="1.4" />
                    <text x="33" y="17" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="12.5" fill={idx === 2 ? '#7A5C3E' : '#223A2C'}>
                      {wp.minutes} min
                    </text>
                  </g>
                </g>
              ))}
            </svg>
          </div>

          <div className="waypoint-cards-grid grid grid-cols-4 gap-3 mt-3 flex-1">
            {waypoints.map((wp) => (
              <button
                key={wp.id}
                type="button"
                className="specimen-card text-left p-3 flex flex-col hover:border-fern"
                onClick={(e) => {
                  releasePointerFocus(e);
                  jump(wp.firstSlideIndex);
                }}
                aria-label={`${wp.title}, ${wp.minutes} minutes, jump to slide ${wp.firstSlideIndex + 1}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[15px]" style={{ color: wp.color === '#D49B35' ? '#9A6B12' : wp.color }}>
                    {wp.number}
                  </span>
                  <span className="font-mono text-[10.5px] bg-manila text-moss px-1.5 py-0.5 rounded">{wp.slideRangeLabel}</span>
                </div>
                <h2 className="font-serif font-semibold text-[18px] text-moss leading-tight mt-1.5 mb-0">{wp.title}</h2>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="font-mono font-bold text-[25px] text-ink leading-none">{wp.minutes}</span>
                  <span className="font-mono text-[12px] text-muted">min</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-manila overflow-hidden" aria-hidden="true">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(wp.minutes / 65) * 100}%`, backgroundColor: wp.color }}
                  />
                </div>
                <p className="text-[12.5px] font-bold text-moss leading-snug mt-2 mb-0 flex items-start gap-1.5 bg-manila/75 rounded px-2 py-1.5 border border-rule">
                  <MapPin size={12} className="shrink-0 mt-0.5 text-berry" aria-hidden="true" />
                  <span>{wp.location}</span>
                </p>
                <p className="text-[12px] text-ink-soft leading-snug mt-1 mb-2">{wp.detail}</p>
                <span className="mt-auto pt-1.5 border-t border-rule text-[12px] font-bold text-berry flex items-center justify-between">
                  <span>Open module</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>

        <aside className="flex flex-col gap-3 min-h-0" aria-label="Field ethics and safety rules">
          <div className="bg-moss text-cream rounded-lg p-4.5 border-b-4 border-pollen flex-1">
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={24} className="text-pollen shrink-0" aria-hidden="true" />
              <div>
                <h2 className="font-serif font-semibold text-[23px] text-cream leading-tight m-0">Field ethics &amp; safety</h2>
                <p className="font-mono text-[10.5px] text-pollen uppercase tracking-widest mt-0.5 mb-0">Briefed at basecamp · applies all day</p>
              </div>
            </div>
            <div className="mt-3.5 space-y-3">
              {fieldEthics.map((rule, idx) => {
                const Icon = ETHIC_ICONS[idx];
                return (
                  <div key={rule.title} className="flex items-start gap-3 border-t border-cream/15 pt-3 first:border-t-0 first:pt-0">
                    <span className="w-9 h-9 shrink-0 rounded bg-cream/10 text-pollen flex items-center justify-center">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-bold text-[14.5px] text-cream leading-snug m-0">{rule.title}</h3>
                      <p className="text-[12.5px] leading-snug text-rule mt-1 mb-0">{rule.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-3.5 pt-3 border-t border-cream/20 font-mono text-[11px] text-pollen leading-snug">
              MEET POINT IF SEPARATED: North gate shelter · buddy pairs at all creek crossings.
            </div>
          </div>

          <div className="bg-manila border border-rule-strong rounded-lg p-3.5 shrink-0">
            <div className="flex items-center justify-between text-moss">
              <span className="flex items-center gap-1.5 font-bold text-[13px]">
                <Timer size={14} className="text-berry" aria-hidden="true" />
                180-minute pacing bar
              </span>
              <span className="font-mono text-[11.5px] text-muted">65m = full bar</span>
            </div>
            <div className="mt-2 flex h-3 rounded-full overflow-hidden" aria-hidden="true">
              {waypoints.map((wp, idx) => (
                <div key={wp.id} style={{ width: `${(wp.minutes / 180) * 100}%`, backgroundColor: SEGMENT_TINTS[idx] }} />
              ))}
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[10.5px] text-muted">
              <span>25m</span>
              <span>45m</span>
              <span>65m</span>
              <span>50m</span>
            </div>
          </div>
        </aside>
      </div>
    </SlideChrome>
  );
}
