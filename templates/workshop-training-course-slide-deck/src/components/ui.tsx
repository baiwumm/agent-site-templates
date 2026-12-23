import type { ReactNode } from 'react';
import { brand, type SlideMeta } from '../content';

export function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <rect width="32" height="32" rx="6" fill="#2A45D4" />
      <path
        d="M21.5 9.5H12.8c-1.8 0-3.1 1.2-3.1 2.9 0 1.6 1.1 2.5 3 2.9l6.2 1.3c1.9.4 2.6 1.3 2.6 2.9 0 1.7-1.3 2.9-3.1 2.9h-8.9"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="24.5" cy="7.5" r="1.6" fill="#6EE7B7" />
    </svg>
  );
}

export function SlideFooter({ meta }: { meta: SlideMeta }) {
  return (
    <div className="slide-foot">
      <span>
        {brand.brandName} · {meta.shortTitle}
      </span>
      <span className="text-ink-soft">{meta.number} / 12</span>
    </div>
  );
}

interface SlideFrameProps {
  meta: SlideMeta;
  children: ReactNode;
  headExtra?: ReactNode;
}

export function SlideFrame({ meta, children, headExtra }: SlideFrameProps) {
  return (
    <div className="slide-inner">
      <div className="slide-head">
        <div className="slide-kicker">{meta.kicker}</div>
        <div className="slide-title-row">
          <h2 className="slide-title">{meta.title}</h2>
          {meta.badge || headExtra ? (
            <div className="flex items-center gap-2.5 flex-wrap">
              {headExtra}
              {meta.badge ? (
                <span className={`slide-badge slide-badge-${meta.badgeTone ?? 'indigo'}`}>{meta.badge}</span>
              ) : null}
            </div>
          ) : null}
        </div>
        {meta.lead ? <p className="slide-lead">{meta.lead}</p> : null}
      </div>
      <div className="slide-body">{children}</div>
      <SlideFooter meta={meta} />
    </div>
  );
}

/** Code-drawn sparkline without SVG <defs> so it renders cleanly on every slide and in print. */
export function Sparkline({
  values,
  color = '#2A45D4',
  width = 220,
  height = 48,
}: {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
}) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const pad = 4;
  const coords = values.map((v, i) => {
    const x = (i / (values.length - 1)) * (width - pad * 2) + pad;
    const y = height - pad - ((v - min) / span) * (height - pad * 2 - 4);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const area = `M${pad},${height - pad} L${coords.join(' L')} L${(width - pad).toFixed(1)},${height - pad} Z`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto block" aria-hidden="true">
      <path d={area} fill={color} fillOpacity={0.1} />
      <polyline
        points={coords.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const GAUGE_R = 66;
const GAUGE_CIRCUMFERENCE = Math.PI * GAUGE_R;

export function ArcGauge({
  fraction,
  thresholdFraction,
  thresholdLabel,
  color,
  trackColor = '#E6EAF4',
  centerText,
  subText,
  valueLabel,
  scaleMaxLabel,
}: {
  fraction: number;
  thresholdFraction?: number;
  thresholdLabel?: string;
  color: string;
  trackColor?: string;
  centerText: string;
  subText?: string;
  valueLabel: string;
  scaleMaxLabel: string;
}) {
  const f = Math.max(0, Math.min(1, fraction));
  const needleAngle = -90 + f * 180;
  let thresholdLine: { x1: number; y1: number; x2: number; y2: number } | null = null;
  if (thresholdFraction !== undefined) {
    const rad = ((-180 + Math.max(0, Math.min(1, thresholdFraction)) * 180) * Math.PI) / 180;
    thresholdLine = {
      x1: 90 + Math.cos(rad) * (GAUGE_R - 12),
      y1: 92 + Math.sin(rad) * (GAUGE_R - 12),
      x2: 90 + Math.cos(rad) * (GAUGE_R + 12),
      y2: 92 + Math.sin(rad) * (GAUGE_R + 12),
    };
  }

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 180 108" className="w-full max-w-52.5 h-auto block" role="img" aria-label={`${valueLabel}, ${thresholdLabel ?? ''}`}>
        <path
          d="M 24 92 A 66 66 0 0 1 156 92"
          fill="none"
          stroke={trackColor}
          strokeWidth={11}
          strokeLinecap="round"
        />
        <path
          d="M 24 92 A 66 66 0 0 1 156 92"
          fill="none"
          stroke={color}
          strokeWidth={11}
          strokeLinecap="round"
          strokeDasharray={GAUGE_CIRCUMFERENCE}
          strokeDashoffset={GAUGE_CIRCUMFERENCE * (1 - f)}
          style={{ transition: 'stroke-dashoffset 240ms ease, stroke 200ms ease' }}
        />
        {thresholdLine ? (
          <line
            x1={thresholdLine.x1}
            y1={thresholdLine.y1}
            x2={thresholdLine.x2}
            y2={thresholdLine.y2}
            stroke="#131722"
            strokeWidth={2}
          />
        ) : null}
        {thresholdLabel ? (
          <text
            x="90"
            y="14"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="8.5"
            fill="#5F6980"
            fontWeight="500"
          >
            {thresholdLabel}
          </text>
        ) : null}
        <g
          style={{
            transform: `rotate(${needleAngle}deg)`,
            transformOrigin: '90px 92px',
            transition: 'transform 240ms cubic-bezier(0.22, 0.61, 0.36, 1)',
          }}
        >
          <line x1="90" y1="92" x2="90" y2="38" stroke="#131722" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <circle cx="90" cy="92" r="5" fill="#131722" />
        <text x="20" y="106" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="7.5" fill="#8D97AD">
          0
        </text>
        <text x="160" y="106" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="7.5" fill="#8D97AD">
          {scaleMaxLabel}
        </text>
      </svg>
      <div className="text-center mt-1">
        <div className="font-mono text-[26px] lg:text-[30px] font-semibold text-ink leading-none tracking-tight tabular-nums">
          {centerText}
        </div>
        {subText ? <div className="text-[11px] font-mono text-muted mt-1.5">{subText}</div> : null}
      </div>
    </div>
  );
}
