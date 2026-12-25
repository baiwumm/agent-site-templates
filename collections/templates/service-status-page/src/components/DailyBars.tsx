import { useState, type CSSProperties } from 'react';
import type { DayStatus } from '../content';
import { dayLabel, dayUptime, sampleWindow, statusLabels } from '../content';

type Tone = 'panel' | 'surface';

// Bar colors per tone: the dark aggregate chart uses brighter operational
// green, light-surface strips use the deeper one. Amber/red are shared.
const barColors: Record<Tone, Record<DayStatus, string>> = {
  panel: {
    operational: 'bg-panel-bar',
    degraded: 'bg-degraded-bright',
    outage: 'bg-outage',
  },
  surface: {
    operational: 'bg-operational',
    degraded: 'bg-degraded',
    outage: 'bg-outage',
  },
};

const dotColors: Record<DayStatus, string> = {
  operational: 'bg-operational',
  degraded: 'bg-degraded',
  outage: 'bg-outage',
};

/** Small grouped entrance delay for one bar, capped at 360ms. */
function barDelay(index: number): string {
  return `${Math.min(index * 4, 360)}ms`;
}

interface DailyBarsProps {
  days: DayStatus[];
  tone?: Tone;
  /** Height classes for the bar field, e.g. "h-38" or "h-7.5". */
  barFieldClass: string;
  /** Extra classes for the bars themselves (hover effects). */
  barClass?: string;
}

/**
 * A fixed 90-day status strip. Every bar is interactive on pointer hover
 * with a clamped tooltip; the same daily details live in an accessible
 * off-screen table next to the aggregate chart.
 */
export function DailyBars({ days, tone = 'surface', barFieldClass, barClass = '' }: DailyBarsProps) {
  const [active, setActive] = useState<number | null>(null);
  const colors = barColors[tone];

  // Keep the tooltip inside the viewport on edge bars: anchor left/right
  // without the centering shift so it never causes horizontal overflow.
  const leftRatio =
    active === null ? 0 : active < 10 ? active / days.length : active > days.length - 11 ? (active + 1) / days.length : (active + 0.5) / days.length;
  const tipShift = active === null ? '-50%' : active < 10 ? '0%' : active > days.length - 11 ? '-100%' : '-50%';

  return (
    <div className="relative min-w-0 flex-1" onPointerLeave={() => setActive(null)}>
      <div className={`flex items-stretch gap-px sm:gap-0.5 ${barFieldClass}`}>
        {days.map((status, index) => (
          <div
            key={index}
            className={`min-w-0 flex-1 origin-bottom animate-bar-grow rounded-t-[3px] ${colors[status]} ${barClass}`}
            style={{ animationDelay: barDelay(index) }}
            onPointerEnter={() => setActive(index)}
          />
        ))}
      </div>
      {active !== null && (
        <div
          className="absolute bottom-full z-20 mb-2 w-max max-w-55 animate-tooltip-in rounded-[10px] bg-surface p-3 text-ink shadow-panel"
          style={{ left: `${leftRatio * 100}%`, '--tip-shift': tipShift } as CSSProperties}
        >
          <p className="flex items-center gap-1.5">
            <span className={`size-1.5 rounded-full ${dotColors[days[active]]}`} aria-hidden="true" />
            <span className="text-xs font-medium">{statusLabels[days[active]]}</span>
            <span className="font-mono text-[11px] text-muted">
              {dayLabel(active)} {sampleWindow.year}
            </span>
          </p>
          <p className="mt-1 font-mono text-[11px] text-muted">
            sample uptime · {dayUptime(days[active], active)}
          </p>
        </div>
      )}
    </div>
  );
}
