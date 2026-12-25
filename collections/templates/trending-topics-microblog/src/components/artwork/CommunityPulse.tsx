import { pulseSeries } from '../../content';
import { CORAL, CORAL_DARK } from './shared';

/**
 * The community-pulse sparkline: a coral path over a pale sage area, plotted from the
 * fixed local activity series — no charting dependency.
 */
export function CommunityPulse({ className }: { className?: string }) {
  const width = 240;
  const height = 96;
  const max = Math.max(...pulseSeries);
  const min = Math.min(...pulseSeries);
  const spanX = width / (pulseSeries.length - 1);
  const scaleY = (value: number) => 12 + (height - 24) * (1 - (value - min) / (max - min || 1));

  const points = pulseSeries.map((value, index) => ({ x: index * spanX, y: scaleY(value) }));
  const line = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
  const area = `${line} L ${width} ${height} L 0 ${height} Z`;
  const last = points[points.length - 1];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d={area} fill="var(--color-surface)" opacity="0.6" />
      <path d={line} fill="none" stroke={CORAL} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {points.slice(0, -1).map((point, index) => (
        <circle key={index} cx={point.x} cy={point.y} r="3" fill="var(--color-surface)" stroke={CORAL} strokeWidth="1.5" />
      ))}
      <circle cx={last.x} cy={last.y} r="4" fill={CORAL_DARK} />
    </svg>
  );
}
