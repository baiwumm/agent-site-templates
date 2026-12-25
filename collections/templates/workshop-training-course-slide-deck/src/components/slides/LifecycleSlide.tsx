import { useId, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { lifecycleContent, type SlideMeta } from '../../content';
import { SlideFrame } from '../ui';

function StageGlyph({ index, x, y, color }: { index: number; x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x}, ${y})`} fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      {index === 0 ? (
        <>
          <circle cx="0" cy="0" r="11" />
          <ellipse cx="0" cy="0" rx="5" ry="11" />
          <path d="M-11 0H11M-9.5 -5.5H9.5M-9.5 5.5H9.5" />
        </>
      ) : index === 1 ? (
        <>
          <path d="M-11 -6H11M-11 0H11M-11 6H11" />
          <circle cx="-4" cy="-6" r="2.6" fill="#FFFFFF" />
          <circle cx="5" cy="0" r="2.6" fill="#FFFFFF" />
          <circle cx="-2" cy="6" r="2.6" fill="#FFFFFF" />
        </>
      ) : index === 2 ? (
        <>
          <circle cx="-4.5" cy="-2" r="6.5" />
          <path d="M1 2.5L10 11.5M7 8.5L10 5.5M4.5 6L7 3.5" />
        </>
      ) : index === 3 ? (
        <>
          <path d="M0 -11L12 -5L0 1L-12 -5Z" />
          <path d="M-12 0L0 6L12 0M-12 5L0 11L12 5" />
        </>
      ) : (
        <>
          <ellipse cx="0" cy="-7" rx="10.5" ry="4" />
          <path d="M-10.5 -7V7C-10.5 9.2 -5.8 11 0 11S10.5 9.2 10.5 7V-7" />
          <path d="M-10.5 0C-10.5 2.2 -5.8 4 0 4S10.5 2.2 10.5 0" />
        </>
      )}
    </g>
  );
}

export default function LifecycleSlide({ meta }: { meta: SlideMeta }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [activeIndex, setActiveIndex] = useState(1);
  const active = lifecycleContent.stages[activeIndex];

  const nodeW = 206;
  const gap = 60;
  const startX = 25;
  const nodeY = 50;
  const nodeH = 132;

  const onNodeKeyDown = (event: KeyboardEvent<SVGGElement>, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setActiveIndex(index);
    }
  };

  return (
    <SlideFrame meta={meta}>
      <div className="overflow-x-auto rounded-lg border border-rule bg-card shadow-card shrink-0 print:overflow-visible" data-no-swipe>
        <svg
          viewBox="0 0 1320 266"
          className="w-full min-w-230 lg:min-w-0 h-auto block"
          role="group"
          aria-label="API request lifecycle diagram: Edge, Rate Limiter, Idempotency Key, Worker, Store"
        >
          <defs>
            <pattern id={`grid-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#2A45D4" strokeOpacity="0.055" strokeWidth="1" />
            </pattern>
            <marker id={`arrow-${uid}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#2A45D4" />
            </marker>
            <marker id={`arrowAmber-${uid}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#D97706" />
            </marker>
          </defs>
          <rect x="0" y="0" width="1320" height="266" fill={`url(#grid-${uid})`} />
          <text x="25" y="26" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="600" fill="#5F6980" letterSpacing="1.2">
            {lifecycleContent.flowLabel}
          </text>
          <text
            x="1295"
            y="26"
            textAnchor="end"
            fontFamily="JetBrains Mono, monospace"
            fontSize="11"
            fontWeight="500"
            fill="#2A45D4"
            letterSpacing="1"
          >
            BUDGET: 800 ms → 680 ms → 520 ms → 390 ms
          </text>

          {/* Forward arrows */}
          {[0, 1, 2, 3].map((i) => {
            const x1 = startX + i * (nodeW + gap) + nodeW + 9;
            const x2 = startX + (i + 1) * (nodeW + gap) - 11;
            const labels = ['TLS', 'admit', 'dedupe', 'commit'];
            return (
              <g key={i}>
                <line x1={x1} y1={nodeY + 66} x2={x2} y2={nodeY + 66} stroke="#2A45D4" strokeWidth="2" markerEnd={`url(#arrow-${uid})`} />
                <text
                  x={(x1 + x2) / 2}
                  y={nodeY + 56}
                  textAnchor="middle"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                  fill="#5F6980"
                  fontWeight="500"
                >
                  {labels[i]}
                </text>
              </g>
            );
          })}

          {/* Bounded retry dashed loop */}
          <path
            d={`M ${startX + 3 * (nodeW + gap) + nodeW / 2} ${nodeY + nodeH} V 232 H ${startX + (nodeW + gap) + nodeW / 2} V ${nodeY + nodeH + 8}`}
            fill="none"
            stroke="#D97706"
            strokeWidth="1.8"
            strokeDasharray="6 5"
            markerEnd={`url(#arrowAmber-${uid})`}
          />
          <rect x="428" y="221" width="464" height="21" rx="4" fill="#FFFFFF" />
          <text
            x="660"
            y="235"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="11"
            fontWeight="600"
            fill="#B45309"
            letterSpacing="0.6"
          >
            {lifecycleContent.retryLabel}
          </text>

          {/* 5 lifecycle nodes */}
          {lifecycleContent.stages.map((stage, i) => {
            const x = startX + i * (nodeW + gap);
            const selected = i === activeIndex;
            return (
              <g
                key={stage.id}
                className="stage-node"
                role="button"
                tabIndex={0}
                aria-pressed={selected}
                aria-label={`Inspect stage ${i + 1}: ${stage.label}`}
                onClick={(e) => {
                  setActiveIndex(i);
                  (e.currentTarget as unknown as { blur?: () => void }).blur?.();
                }}
                onKeyDown={(e) => onNodeKeyDown(e, i)}
              >
                <rect
                  x={x}
                  y={nodeY}
                  width={nodeW}
                  height={nodeH}
                  rx="8"
                  fill={selected ? '#EEF1FE' : '#FFFFFF'}
                  stroke={selected ? '#2A45D4' : '#CBD3E4'}
                  strokeWidth={selected ? 2.4 : 1.4}
                />
                <rect
                  x={x + 14}
                  y={nodeY + 14}
                  width="30"
                  height="24"
                  rx="5"
                  fill={selected ? '#2A45D4' : '#EEF1FE'}
                />
                <text
                  x={x + 29}
                  y={nodeY + 31}
                  textAnchor="middle"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="12"
                  fontWeight="600"
                  fill={selected ? '#FFFFFF' : '#2A45D4'}
                >
                  {String(i + 1).padStart(2, '0')}
                </text>
                <StageGlyph index={i} x={x + nodeW - 30} y={nodeY + 26} color={selected ? '#2A45D4' : '#5F6980'} />
                <text x={x + 16} y={nodeY + 70} fontFamily="Space Grotesk, sans-serif" fontSize="19.5" fontWeight="700" fill="#131722">
                  {stage.label}
                </text>
                <rect x={x + 15} y={nodeY + 82} width={nodeW - 30} height="23" rx="4" fill="#F8F9FC" stroke="#E2E6F0" />
                <text x={x + 23} y={nodeY + 97.5} fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="500" fill="#3D4659">
                  {stage.spec}
                </text>
                <text x={x + 16} y={nodeY + 122} fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="600" fill={selected ? '#2A45D4' : '#8D97AD'} letterSpacing="1">
                  {stage.tag}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Stage selector pills (great for touch + keyboard) */}
      <div className="flex items-center gap-2 flex-wrap mt-3 shrink-0" role="group" aria-label="Select lifecycle stage">
        {lifecycleContent.stages.map((stage, i) => {
          const selected = i === activeIndex;
          return (
            <button
              key={stage.id}
              type="button"
              aria-pressed={selected}
              onClick={(e) => {
                setActiveIndex(i);
                e.currentTarget.blur();
              }}
              className={`h-8 px-3 rounded-md font-mono text-[12px] font-medium border transition-colors flex items-center gap-2 ${
                selected
                  ? 'bg-blueprint text-white border-blueprint'
                  : 'bg-card text-ink-soft border-rule hover:border-blueprint-line hover:text-blueprint'
              }`}
            >
              <span className={selected ? 'text-blueprint-soft' : 'text-muted'}>{String(i + 1).padStart(2, '0')}</span>
              {stage.label}
            </button>
          );
        })}
      </div>

      {/* Selected stage failure / guardrail inspector */}
      <div className="card mt-3 px-4 py-3 shrink-0 grid grid-cols-1 lg:grid-cols-[210px_1fr_1fr] gap-3 lg:gap-5 items-center">
        <div>
          <div className="font-mono text-[10.5px] font-semibold text-blueprint tracking-wider uppercase">INSPECTING · {active.tag}</div>
          <div className="font-display text-[17px] font-bold text-ink mt-0.5">{active.label}</div>
        </div>
        <div className="flex items-start gap-2.5">
          <AlertTriangle size={17} className="text-breakout shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-[12.5px] lg:text-[13px] text-ink-soft leading-snug m-0">
            <span className="font-semibold text-ink">If it breaks: </span>
            {active.failure}
          </p>
        </div>
        <div className="flex items-start gap-2.5">
          <ShieldCheck size={17} className="text-diag shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-[12.5px] lg:text-[13px] text-ink-soft leading-snug m-0">
            <span className="font-semibold text-ink">Guardrail: </span>
            {active.guardrail}
          </p>
        </div>
      </div>

      {/* 3 cross-cutting principles */}
      <div className="principle-grid mt-3">
        {lifecycleContent.principles.map((p) => (
          <div key={p.code} className="card p-3.5 lg:px-4 lg:py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[11px] font-semibold text-blueprint bg-blueprint-soft rounded px-1.5 py-0.5">{p.code}</span>
              <h3 className="font-display font-semibold text-[14.5px] text-ink leading-tight">{p.title}</h3>
            </div>
            <p className="text-[12.5px] text-muted leading-snug mt-2 mb-0">{p.body}</p>
          </div>
        ))}
      </div>
    </SlideFrame>
  );
}
