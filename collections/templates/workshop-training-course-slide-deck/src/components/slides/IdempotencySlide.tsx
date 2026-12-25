import { useId } from 'react';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import { idempotencyContent, type SlideMeta } from '../../content';
import { SlideFrame } from '../ui';

interface Step {
  from: number;
  to: number;
  label: string;
  tone: string;
  dashed?: boolean;
}

const ACTOR_X = [102, 310, 518];

const TONE_COLORS: Record<string, string> = {
  indigo: '#2A45D4',
  emerald: '#059669',
  amber: '#D97706',
  danger: '#D97706',
  lost: '#D97706',
};

function SequenceDiagram({ steps, side }: { steps: Step[]; side: 'naive' | 'ledger' }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const stepY = (i: number, total: number) => {
    if (total === 7) return 66 + i * 40;
    return 70 + i * 46;
  };

  return (
    <svg
      viewBox="0 0 620 336"
      className="w-full min-w-135 lg:min-w-0 h-auto block"
      role="img"
      aria-label={side === 'naive' ? 'Naive retry sequence diagram showing duplicate write' : 'Idempotent ledger sequence diagram showing deduplicated retry'}
    >
      <defs>
        {(['indigo', 'emerald', 'amber', 'danger'] as const).map((tone) => (
          <marker
            key={tone}
            id={`${tone}-${uid}`}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={tone === 'danger' ? '#D97706' : TONE_COLORS[tone]} />
          </marker>
        ))}
      </defs>

      {/* Lifelines */}
      {ACTOR_X.map((x, i) => (
        <g key={i}>
          <line x1={x} y1={50} x2={x} y2={326} stroke="#CBD3E4" strokeWidth="1.4" strokeDasharray="4 4" />
          <rect
            x={x - 66}
            y={10}
            width={132}
            height={34}
            rx="6"
            fill={i === 1 ? '#EEF1FE' : '#F8F9FC'}
            stroke={i === 1 ? '#C7D4F8' : '#CBD3E4'}
          />
          <text
            x={x}
            y={32}
            textAnchor="middle"
            fontFamily="Space Grotesk, sans-serif"
            fontSize="14"
            fontWeight="600"
            fill="#131722"
          >
            {idempotencyContent.actors[i]}
          </text>
        </g>
      ))}

      {/* Messages */}
      {steps.map((step, i) => {
        const y = stepY(i, steps.length);
        const fromX = ACTOR_X[step.from];
        const toX = ACTOR_X[step.to];
        const direction = toX > fromX ? 1 : -1;
        const color = TONE_COLORS[step.tone] ?? '#2A45D4';
        const midX = (fromX + toX) / 2;
        const isLost = step.tone === 'lost';

        return (
          <g key={`${side}-${i}`}>
            <text
              x={18}
              y={y + 4}
              fontFamily="JetBrains Mono, monospace"
              fontSize="10"
              fontWeight="600"
              fill="#8D97AD"
            >
              {String(i + 1).padStart(2, '0')}
            </text>
            {isLost ? (
              <>
                <line
                  x1={fromX}
                  y1={y}
                  x2={midX + 26}
                  y2={y}
                  stroke={color}
                  strokeWidth="2"
                  strokeDasharray="6 5"
                />
                <path d={`M${midX + 18} ${y - 7}L${midX + 32} ${y + 7}M${midX + 32} ${y - 7}L${midX + 18} ${y + 7}`} stroke={color} strokeWidth="2.4" strokeLinecap="round" />
              </>
            ) : (
              <line
                x1={fromX}
                y1={y}
                x2={toX - direction * 8}
                y2={y}
                stroke={color}
                strokeWidth={step.tone === 'emerald' ? 2.2 : 2}
                strokeDasharray={step.dashed ? '6 4' : undefined}
                markerEnd={`url(#${step.tone === 'danger' ? 'amber' : step.tone}-${uid})`}
              />
            )}
            <text
              x={midX + (isLost ? 36 : 0)}
              y={y - 8}
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
              fontSize="11.5"
              fontWeight={step.tone === 'emerald' || isLost ? 600 : 500}
              fill={isLost || step.tone === 'amber' || step.tone === 'danger' ? '#B45309' : step.tone === 'emerald' ? '#047857' : '#131722'}
            >
              {step.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function IdempotencySlide({ meta }: { meta: SlideMeta }) {
  return (
    <SlideFrame meta={meta}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 flex-1 min-h-0 print:grid-cols-2 print:gap-5">
        {/* Naive retry */}
        <div className="card flex flex-col min-h-0 overflow-hidden">
          <div className="px-4 py-3 border-b border-rule flex items-center justify-between gap-3 flex-wrap bg-paper/60">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-breakout" aria-hidden="true" />
              <h3 className="font-display font-bold text-[17px] text-ink m-0">{idempotencyContent.naive.title}</h3>
            </div>
            <span className="font-mono text-[10.5px] font-semibold text-breakout-deep bg-breakout-soft border border-breakout-line rounded px-2 py-1">
              {idempotencyContent.naive.tag}
            </span>
          </div>
          <div className="overflow-x-auto px-2 py-1 flex-1 flex items-center print:overflow-visible" data-no-swipe>
            <SequenceDiagram steps={idempotencyContent.naive.steps} side="naive" />
          </div>
          <div className="mx-3.5 mb-3.5 rounded-md bg-breakout-soft border border-breakout-line px-3 py-2.5 flex items-start gap-2.5 shrink-0">
            <AlertTriangle size={17} className="text-breakout shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="font-semibold text-[13.5px] text-ink leading-snug">{idempotencyContent.naive.outcomeTitle}</div>
              <div className="text-[12px] text-muted leading-snug mt-0.5">{idempotencyContent.naive.outcomeDetail}</div>
            </div>
          </div>
        </div>

        {/* Idempotent ledger */}
        <div className="card flex flex-col min-h-0 overflow-hidden border-diag-line">
          <div className="px-4 py-3 border-b border-diag-line flex items-center justify-between gap-3 flex-wrap bg-diag-soft/50">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-diag" aria-hidden="true" />
              <h3 className="font-display font-bold text-[17px] text-ink m-0">{idempotencyContent.ledger.title}</h3>
            </div>
            <span className="font-mono text-[10.5px] font-semibold text-diag-deep bg-diag-soft border border-diag-line rounded px-2 py-1">
              {idempotencyContent.ledger.tag}
            </span>
          </div>
          <div className="overflow-x-auto px-2 py-1 flex-1 flex items-center print:overflow-visible" data-no-swipe>
            <SequenceDiagram steps={idempotencyContent.ledger.steps} side="ledger" />
          </div>
          <div className="mx-3.5 mb-3.5 rounded-md bg-diag-soft border border-diag-line px-3 py-2.5 flex items-start gap-2.5 shrink-0">
            <CheckCircle size={17} className="text-diag shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="font-semibold text-[13.5px] text-ink leading-snug">{idempotencyContent.ledger.outcomeTitle}</div>
              <div className="text-[12px] text-muted leading-snug mt-0.5">{idempotencyContent.ledger.outcomeDetail}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3 crisp semantic rules */}
      <div className="principle-grid mt-4">
        {idempotencyContent.rules.map((rule, i) => (
          <div key={rule.title} className="card p-3.5 flex items-start gap-3">
            <span className="font-mono text-[11px] font-semibold text-blueprint bg-blueprint-soft rounded px-1.5 py-0.5 shrink-0 mt-0.5">
              0{i + 1}
            </span>
            <div>
              <div className="font-display font-semibold text-[14px] text-ink leading-tight">{rule.title}</div>
              <p className="text-[12px] text-muted leading-snug mt-1.5 mb-0">{rule.body}</p>
            </div>
          </div>
        ))}
      </div>
    </SlideFrame>
  );
}
