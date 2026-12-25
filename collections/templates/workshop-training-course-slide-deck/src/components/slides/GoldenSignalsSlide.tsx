import { Activity, AlertTriangle, Gauge, Zap } from 'lucide-react';
import { goldenSignalsContent, type SlideMeta } from '../../content';
import { SlideFrame, Sparkline } from '../ui';

const SIGNAL_ICONS = [Activity, Zap, AlertTriangle, Gauge];
const TONE_HEX: Record<string, string> = {
  indigo: '#2A45D4',
  emerald: '#059669',
  amber: '#D97706',
};

export default function GoldenSignalsSlide({ meta }: { meta: SlideMeta }) {
  const { slo } = goldenSignalsContent;
  const barW = 1200;
  const gap = 6;
  const usable = barW - gap * (slo.segments.length - 1);
  let cursorX = 0;

  return (
    <SlideFrame meta={meta}>
      {/* 4 Golden Signal cards */}
      <div className="signals-grid shrink-0">
        {goldenSignalsContent.cards.map((card, index) => {
          const Icon = SIGNAL_ICONS[index];
          return (
            <div key={card.id} className="card p-4 flex flex-col">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-display font-bold text-[16px] text-ink">
                  <Icon size={17} style={{ color: TONE_HEX[card.tone] }} aria-hidden="true" />
                  {card.label}
                </span>
                <span className="font-mono text-[10px] font-semibold text-diag-deep bg-diag-soft border border-diag-line rounded px-1.5 py-0.5">
                  {card.target}
                </span>
              </div>
              <div className="font-mono text-[21px] font-semibold text-ink mt-2.5 tabular-nums tracking-tight">{card.headlineValue}</div>
              <div className="my-2">
                <Sparkline values={card.spark} color={TONE_HEX[card.tone]} width={260} height={44} />
              </div>
              <ul className="m-0 p-0 list-none space-y-1.5">
                {card.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2 text-[12px] text-ink-soft leading-snug">
                    <span className="w-1.5 h-1.5 rounded-full bg-blueprint shrink-0 mt-1.5" style={{ backgroundColor: TONE_HEX[card.tone] }} />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* SLO Error Budget bar */}
      <div className="card mt-4 p-5 flex-1 flex flex-col justify-between min-h-0">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="card-kicker text-blueprint">{slo.kicker}</div>
            <h3 className="font-display font-bold text-[19px] text-ink mt-1 m-0">{slo.title}</h3>
          </div>
          <span className="font-mono text-[12px] font-semibold text-diag-deep bg-diag-soft border border-diag-line rounded-md px-3 py-1.5">
            {slo.remainingBadge}
          </span>
        </div>

        <div className="mt-4">
          <svg viewBox="0 0 1200 56" className="w-full h-auto block" role="img" aria-label="SLO error budget usage: 16.8 of 43.2 minutes remaining">
            {slo.segments.map((seg) => {
              const width = (seg.minutes / slo.totalMin) * usable;
              const x = cursorX;
              cursorX += width + gap;
              return (
                <g key={seg.label}>
                  <rect x={x} y={2} width={width} height={40} rx={5} fill={seg.color} />
                  <text
                    x={x + width / 2}
                    y={27}
                    textAnchor="middle"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="13"
                    fontWeight="600"
                    fill="#FFFFFF"
                  >
                    {seg.minutes.toFixed(1)} min ({((seg.minutes / slo.totalMin) * 100).toFixed(1)}%)
                  </text>
                </g>
              );
            })}
            <line x1={barW * (1 - 0.2)} y1={0} x2={barW * (1 - 0.2)} y2={48} stroke="#131722" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.45" />
          </svg>
          <div className="flex items-center justify-between gap-4 flex-wrap mt-1.5">
            {slo.segments.map((seg) => (
              <span key={seg.label} className="inline-flex items-center gap-2 text-[12px] text-ink-soft font-medium">
                <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: seg.color }} />
                {seg.label}
              </span>
            ))}
            <span className="font-mono text-[11px] text-muted">
              {slo.budgetLabel}: {slo.totalMin.toFixed(1)} min · dashed line = 20% freeze threshold
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          {slo.alerts.map((alert, i) => (
            <div
              key={alert.label}
              className={`rounded-md border px-3.5 py-2.5 flex items-center gap-3 ${
                i === 0 ? 'bg-breakout-soft border-breakout-line' : 'bg-blueprint-soft/60 border-blueprint-line'
              }`}
            >
              <span
                className={`font-mono text-[10px] font-semibold px-2 py-1 rounded shrink-0 ${
                  i === 0 ? 'bg-breakout text-white' : 'bg-blueprint text-white'
                }`}
              >
                {alert.label}
              </span>
              <span className="text-[12px] text-ink-soft leading-snug">{alert.detail}</span>
            </div>
          ))}
        </div>
        <p className="text-[12px] text-muted m-0 mt-3">{slo.note}</p>
      </div>
    </SlideFrame>
  );
}
