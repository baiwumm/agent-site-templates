import { useMemo, useState, type CSSProperties } from 'react';
import { Footprints, Grid2x2, Info, Search } from 'lucide-react';
import { type SlideMeta } from '../../content';
import {
  MEADOW_CLUSTERS,
  SAMPLING_METHOD_LABELS,
  TRUE_DAISY_MEAN,
  computeQuadratSurvey,
  pathCenterY,
  type SamplingMethod,
} from '../../lib/quadrat';
import { releasePointerFocus } from '../../lib/format';
import SlideChrome from '../SlideChrome';

const LEFT = 44;
const TOP = 26;
const PX_PER_M = 22;

function toSvgX(mx: number): number {
  return LEFT + mx * PX_PER_M;
}

function toSvgY(my: number): number {
  return TOP + (20 - my) * PX_PER_M;
}

const METHOD_OPTIONS: Array<{ id: SamplingMethod; caption: string; icon: typeof Search }> = [
  { id: 'random', caption: 'Equal chance everywhere', icon: Search },
  { id: 'grid', caption: 'Even 4 m lattice spread', icon: Grid2x2 },
  { id: 'edge', caption: 'Trampled footpath strip', icon: Footprints },
];

const SCALE_TICKS = [0, 1, 2, 3, 4, 5];

export default function QuadratSurveySlide({ meta }: { meta: SlideMeta }) {
  const [method, setMethod] = useState<SamplingMethod>('random');
  const [count, setCount] = useState(12);

  const result = useMemo(() => computeQuadratSurvey(method, count), [method, count]);
  const sampledKeys = useMemo(() => new Set(result.quadrats.map((q) => `${q.x},${q.y}`)), [result]);

  const isPointSampled = (mx: number, my: number) => {
    for (const q of result.quadrats) {
      if (mx >= q.x && mx < q.x + 1 && my >= q.y && my < q.y + 1) return true;
    }
    return false;
  };

  const pathPts: string[] = [];
  for (let mx = 0; mx <= 20; mx += 0.5) {
    pathPts.push(`${mx === 0 ? 'M' : 'L'} ${toSvgX(mx).toFixed(1)} ${toSvgY(pathCenterY(mx)).toFixed(1)}`);
  }
  const pathD = pathPts.join(' ');

  const sx = (value: number) => 34 + (value / result.scaleMax) * 380;
  const meanX = sx(result.mean);
  const lowX = sx(result.ciLow);
  const highX = sx(result.ciHigh);
  const trueX = sx(result.trueMean);
  const fillPercent = ((count - 2) / 22) * 100;
  const biasRounded = result.biasPercent >= 0 ? `+${result.biasPercent.toFixed(1)}%` : `${result.biasPercent.toFixed(1)}%`;

  return (
    <SlideChrome
      meta={meta}
      tag={<span className="specimen-chip">Classroom teaching model — simulated meadow</span>}
    >
      <div className="quadrat-layout">
        {/* Column 1: sampling controls */}
        <div className="flex flex-col gap-3 min-h-0">
          <section className="specimen-card paper-grain-cream p-3.5" aria-label="Sampling method">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-muted m-0">Sampling method</p>
            <div className="mt-2 space-y-2" role="group" aria-label="Method selector">
              {METHOD_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = method === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    className={`w-full text-left rounded-md border px-2.5 py-2 flex items-center gap-2.5 ${
                      active
                        ? 'bg-moss text-cream border-moss'
                        : 'bg-cream text-moss border-rule-strong hover:bg-pollen-soft'
                    }`}
                    onClick={(e) => {
                      releasePointerFocus(e);
                      setMethod(opt.id);
                    }}
                  >
                    <Icon size={17} className={active ? 'text-pollen shrink-0' : 'text-fern shrink-0'} aria-hidden="true" />
                    <span className="min-w-0">
                      <span className={`block font-bold text-[13.5px] leading-tight ${active ? 'text-cream' : 'text-moss'}`}>
                        {SAMPLING_METHOD_LABELS[opt.id]}
                      </span>
                      <span className={`block text-[11.5px] mt-0.5 ${active ? 'text-rule' : 'text-muted'}`}>{opt.caption}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="specimen-card paper-grain-cream p-3.5" aria-label="Number of quadrats">
            <div className="flex items-center justify-between">
              <label htmlFor="quadrat-count-slider" className="font-mono text-[11px] font-bold uppercase tracking-widest text-muted">
                Number of quadrats
              </label>
              <span className="font-mono font-bold text-[22px] text-berry leading-none">{count}</span>
            </div>
            <input
              id="quadrat-count-slider"
              type="range"
              min={2}
              max={24}
              step={2}
              value={count}
              aria-label="Number of quadrats"
              className="quadrat-slider mt-3"
              style={{ '--fill': `${fillPercent}%` } as CSSProperties}
              onChange={(e) => setCount(Number(e.target.value))}
            />
            <div className="mt-1 flex justify-between font-mono text-[11px] text-muted">
              <span>2</span>
              <span>24</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="font-mono text-[11px] text-muted mr-1">Presets:</span>
              {[6, 12, 24].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`btn-herb px-3 py-1 text-[13px] ${count === preset ? 'btn-herb-active' : ''}`}
                  aria-pressed={count === preset}
                  aria-label={`${preset} quadrats preset`}
                  onClick={(e) => {
                    releasePointerFocus(e);
                    setCount(preset);
                  }}
                >
                  {preset}
                </button>
              ))}
            </div>
            <p className="font-mono text-[11px] text-fern mt-2 mb-0">
              {count} m² of 400 m² sampled ({result.areaSampledPercent.toFixed(1)}%)
            </p>
          </section>

          <aside className="bg-manila border border-rule-strong rounded-lg p-3 text-[12px]" aria-label="Map legend">
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-muted m-0 mb-1.5">Plot legend</p>
            <div className="grid grid-cols-2 gap-y-1.5 gap-x-2 text-ink">
              <span className="flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <circle cx="7" cy="7" r="5.5" fill="#FBF8EF" stroke="#7E9166" strokeWidth="1.4" />
                  <circle cx="7" cy="7" r="2.6" fill="#D49B35" />
                </svg>
                Daisy patch
              </span>
              <span className="flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <circle cx="5" cy="6" r="3.4" fill="#8CA678" />
                  <circle cx="9.4" cy="6.4" r="3.2" fill="#7E9B68" />
                  <circle cx="7" cy="9.5" r="3" fill="#9AB587" />
                </svg>
                Clover mat
              </span>
              <span className="flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M4 13 L2 4 M7 13 L7 2 M10 13 L12 4" stroke="#6E7F48" strokeWidth="1.6" />
                </svg>
                Grass tussock
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-3.5 h-3.5 border-2 border-berry bg-cream/70 rounded-sm" aria-hidden="true" />
                1 m² quadrat
              </span>
            </div>
          </aside>

          <aside className="bg-pollen-soft/75 border border-pollen/45 rounded-lg p-2.5">
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-berry m-0">Classroom prompt</p>
            <p className="text-[12px] leading-snug text-ink mt-1 mb-0">
              Try 6 → 12 → 24 on Random points, then switch to Path-edge biased. Which estimate looks confident yet misses the true tick?
            </p>
          </aside>
        </div>

        {/* Column 2: 20m x 20m meadow plot map */}
        <section className="specimen-card paper-grain-cream p-3 flex flex-col" aria-label="20 by 20 metre meadow plot map">
          <div className="flex items-center justify-between px-1 mb-1">
            <span className="font-mono font-bold text-[12px] text-moss">20 m × 20 m meadow plot</span>
            <span className="font-mono text-[11px] text-muted">N ↑ · 1 m axis ticks</span>
          </div>
          <svg
            viewBox="0 0 512 508"
            className="w-full h-auto block"
            role="img"
            aria-label={`Meadow map showing ${count} sampled one-square-metre quadrats via ${SAMPLING_METHOD_LABELS[method]}`}
          >
            <rect x={LEFT} y={TOP} width={20 * PX_PER_M} height={20 * PX_PER_M} fill="#E7ECDA" stroke="#7E9166" strokeWidth="1.5" />

            {/* Faint 5 m survey grid */}
            {[5, 10, 15].map((m) => (
              <g key={m} stroke="#CFD8BF" strokeWidth="1">
                <line x1={toSvgX(m)} y1={TOP} x2={toSvgX(m)} y2={TOP + 440} />
                <line x1={LEFT} y1={toSvgY(m)} x2={LEFT + 440} y2={toSvgY(m)} />
              </g>
            ))}

            {/* Winding footpath band */}
            <path d={pathD} fill="none" stroke="#B7A37A" strokeWidth={2.8 * PX_PER_M} strokeLinecap="round" />
            <path d={pathD} fill="none" stroke="#DFD0AE" strokeWidth={2.25 * PX_PER_M} strokeLinecap="round" />
            <path d={pathD} fill="none" stroke="#B39D71" strokeWidth="2" strokeDasharray="5 11" strokeLinecap="round" />
            <g transform={`translate(${toSvgX(16.8)} ${toSvgY(pathCenterY(16.8))})`}>
              <rect x="-54" y="-11" width="108" height="22" rx="4" fill="#EFE6CF" stroke="#B7A37A" strokeWidth="1" />
              <text x="0" y="4" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontSize="10.5" fontWeight="700" fill="#7A5C3E">
                footpath
              </text>
            </g>

            {/* 64 fixed botanical clusters */}
            {MEADOW_CLUSTERS.map((c) => {
              const cx = toSvgX(c.x);
              const cy = toSvgY(c.y);
              const inside = isPointSampled(c.x, c.y);
              const opacity = inside ? 0.95 : 0.42;
              if (c.species === 'daisy') {
                return (
                  <g key={c.id} opacity={opacity}>
                    <circle cx={cx} cy={cy} r={4.6 * c.size} fill="#FBF8EF" stroke={inside ? '#7E9166' : '#B4BFA6'} strokeWidth={inside ? 1.2 : 0.8} />
                    <circle cx={cx} cy={cy} r={2.1 * c.size} fill="#D49B35" />
                  </g>
                );
              }
              if (c.species === 'clover') {
                return (
                  <g key={c.id} opacity={opacity} fill="#6F9860">
                    <circle cx={cx - 2.5} cy={cy - 1} r={2.8 * c.size} />
                    <circle cx={cx + 2.5} cy={cy - 1} r={2.8 * c.size} />
                    <circle cx={cx} cy={cy + 2.4} r={2.8 * c.size} />
                  </g>
                );
              }
              return (
                <path
                  key={c.id}
                  d={`M ${cx - 3} ${cy + 3} L ${cx - 5} ${cy - 4} M ${cx} ${cy + 3} L ${cx} ${cy - 6} M ${cx + 3} ${cy + 3} L ${cx + 5} ${cy - 4}`}
                  stroke="#5E7748"
                  strokeWidth="1.4"
                  opacity={opacity}
                  fill="none"
                />
              );
            })}

            {/* Highlighted sampled quadrats */}
            {result.quadrats.map((q, idx) => {
              const rx = toSvgX(q.x);
              const ry = toSvgY(q.y + 1);
              return (
                <g key={`${q.x}-${q.y}`}>
                  <rect x={rx + 1} y={ry + 1} width={PX_PER_M - 2} height={PX_PER_M - 2} fill="#FBF8EF" fillOpacity="0.58" />
                  <rect x={rx} y={ry} width={PX_PER_M} height={PX_PER_M} fill="none" stroke="#BE5A3A" strokeWidth="2" />
                  <rect x={rx + 4} y={ry + 3} width={14} height={12} rx="2" fill="#FBF8EF" fillOpacity="0.92" />
                  <text
                    x={rx + 11}
                    y={ry + 12.5}
                    textAnchor="middle"
                    fontFamily="'Courier Prime', monospace"
                    fontWeight="700"
                    fontSize="10"
                    fill="#223A2C"
                  >
                    {q.daisies}
                  </text>
                  <title>{`Sampled quadrat #${idx + 1} at (${q.x} m, ${q.y} m): ${q.daisies} daisy heads`}</title>
                </g>
              );
            })}

            {/* Axis ticks every metre and labels every 4 m */}
            {Array.from({ length: 21 }, (_, m) => {
              const x = toSvgX(m);
              const y = toSvgY(m);
              return (
                <g key={`axis-${m}`}>
                  <line x1={x} y1={TOP + 440} x2={x} y2={TOP + 445} stroke="#4A5044" strokeWidth="1" />
                  <line x1={LEFT - 5} y1={y} x2={LEFT} y2={y} stroke="#4A5044" strokeWidth="1" />
                  {m % 4 === 0 ? (
                    <>
                      <text x={x} y={TOP + 458} textAnchor="middle" fontFamily="'Courier Prime', monospace" fontSize="10.5" fill="#4A5044">
                        {m}
                      </text>
                      <text x={LEFT - 9} y={y + 3.5} textAnchor="end" fontFamily="'Courier Prime', monospace" fontSize="10.5" fill="#4A5044">
                        {m}
                      </text>
                    </>
                  ) : null}
                </g>
              );
            })}
            <text x={LEFT + 220} y={TOP + 482} textAnchor="middle" fontFamily="'Courier Prime', monospace" fontSize="11" fill="#6B705F">
              Easting (metres) · labels in squares = counted daisies
            </text>
            <text
              x={14}
              y={TOP + 220}
              textAnchor="middle"
              fontFamily="'Courier Prime', monospace"
              fontSize="11"
              fill="#6B705F"
              transform={`rotate(-90 14 ${TOP + 220})`}
            >
              Northing (m)
            </text>
          </svg>
          <p className="font-mono text-[10.5px] text-muted text-center mt-1 mb-0">
            Unsampled meadow shown faint · {sampledKeys.size} distinct 1 m × 1 m squares framed
          </p>
        </section>

        {/* Column 3: estimates and whisker readouts */}
        <div className="flex flex-col gap-3 min-h-0" data-testid="quadrat-readouts">
          <section className="specimen-card paper-grain-cream p-3.5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-muted m-0">Estimated mean daisies / m²</p>
            <div className="mt-1.5 flex items-end justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="font-mono font-bold text-[42px] text-moss leading-none" data-testid="quadrat-mean">
                  {result.mean.toFixed(2)}
                </span>
                <span className="font-mono text-[12px] text-muted">/ m²</span>
              </div>
              <span
                className={`font-mono font-bold text-[12.5px] px-2 py-1 rounded ${
                  Math.abs(result.biasPercent) < 10 ? 'bg-fern-soft text-fern' : 'bg-berry-soft text-berry'
                }`}
                data-testid="quadrat-bias"
              >
                {biasRounded} vs true
              </span>
            </div>
            <p className="font-mono text-[12.5px] text-ink-soft mt-2 mb-0">
              True meadow mean: <strong className="text-moss">{result.trueMean.toFixed(2)}</strong> daisies / m² (all 400 m²)
            </p>
          </section>

          <section className="specimen-card paper-grain-cream p-3.5" aria-label="Number-line estimate and 95 percent whisker">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-muted m-0">Number line &amp; 95% whisker</p>
              <span className="font-mono text-[10.5px] text-muted">Scale fixed 0–{result.scaleMax}</span>
            </div>
            <svg viewBox="0 0 440 122" className="w-full h-auto block mt-1" role="img" aria-label={`Number line from 0 to ${result.scaleMax} daisies per square metre showing mean ${result.mean.toFixed(2)}, 95 percent interval ${result.ciLow.toFixed(2)} to ${result.ciHigh.toFixed(2)}, and true mean ${result.trueMean.toFixed(2)}`}>
              <rect x={lowX} y="44" width={Math.max(2, highX - lowX)} height="28" fill={method === 'edge' ? '#BE5A3A' : '#3E6B48'} opacity="0.2" rx="3" />
              <line x1={lowX} y1="58" x2={highX} y2="58" stroke={method === 'edge' ? '#BE5A3A' : '#3E6B48'} strokeWidth="4" strokeLinecap="round" />
              <line x1={lowX} y1="43" x2={lowX} y2="73" stroke={method === 'edge' ? '#BE5A3A' : '#3E6B48'} strokeWidth="3" strokeLinecap="round" />
              <line x1={highX} y1="43" x2={highX} y2="73" stroke={method === 'edge' ? '#BE5A3A' : '#3E6B48'} strokeWidth="3" strokeLinecap="round" />

              <line x1="34" y1="84" x2="414" y2="84" stroke="#C5B99C" strokeWidth="1.6" />
              {SCALE_TICKS.map((t) => (
                <g key={t}>
                  <line x1={sx(t)} y1="80" x2={sx(t)} y2="90" stroke="#4A5044" strokeWidth="1.4" />
                  <text x={sx(t)} y="104" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontSize="11.5" fill="#4A5044">
                    {t}
                  </text>
                </g>
              ))}
              <text x="414" y="118" textAnchor="end" fontFamily="'Courier Prime', monospace" fontSize="10" fill="#6B705F">
                daisies / m²
              </text>

              {/* True mean dashed reference */}
              <line x1={trueX} y1="18" x2={trueX} y2="86" stroke="#223A2C" strokeWidth="2.2" strokeDasharray="4 3" />
              <text x={Math.min(396, Math.max(46, trueX))} y="13" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="11" fill="#223A2C">
                True mean {result.trueMean.toFixed(2)}
              </text>

              {/* Mean marker */}
              <circle cx={meanX} cy="58" r="8.5" fill="#BE5A3A" stroke="#FBF8EF" strokeWidth="2.2" />
              <rect x={Math.min(398, Math.max(42, meanX)) - 23} y="24" width="46" height="17" rx="3" fill="#FBF8EF" />
              <text x={Math.min(398, Math.max(42, meanX))} y="37" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="12" fill="#BE5A3A">
                {result.mean.toFixed(2)}
              </text>
            </svg>
            <div className="mt-1 flex items-center justify-between font-mono text-[12px]">
              <span className="text-moss font-bold">95% margin: ±{result.moe.toFixed(2)}</span>
              <span className="text-muted">
                CI {result.ciLow.toFixed(2)}–{result.ciHigh.toFixed(2)}
              </span>
            </div>
          </section>

          <section className="bg-moss text-cream rounded-lg p-3.5 flex-1 border-b-4 border-pollen flex flex-col justify-between" aria-label="Classroom explanation">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-pollen m-0">{SAMPLING_METHOD_LABELS[method]}</p>
              <p className="text-[13px] leading-snug text-cream mt-1.5 mb-0">{result.methodNote}</p>
            </div>
            <div className="mt-2.5 bg-pollen-soft text-ink rounded-r border-l-4 border-berry px-2.5 py-2 flex items-start gap-2">
              <Info size={14} className="text-berry shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-[12.5px] leading-snug m-0" data-testid="quadrat-takeaway">
                {result.classroomTakeaway}
              </p>
            </div>
            <p className="font-mono text-[10.5px] text-lichen-light mt-2 mb-0">
              Classroom teaching model — simulated meadow · true mean {TRUE_DAISY_MEAN.toFixed(2)}
            </p>
          </section>
        </div>
      </div>
    </SlideChrome>
  );
}
