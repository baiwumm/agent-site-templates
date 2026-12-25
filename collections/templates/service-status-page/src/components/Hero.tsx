import { Activity, ArrowDownRight, CircleCheck } from 'lucide-react';
import { aggregateDays, dayLabel, dayUptime, healthPanel, hero, sampleWindow, statusLabels } from '../content';
import { DailyBars } from './DailyBars';

/** The dark aggregate panel: headline uptime, 90 bars, legend, range, notes. */
function HealthPanel() {
  const legend = [
    { label: statusLabels.operational, dot: 'bg-panel-bar' },
    { label: statusLabels.degraded, dot: 'bg-degraded-bright' },
    { label: statusLabels.outage, dot: 'bg-outage' },
  ];

  return (
    <div
      className="animate-rise relative rounded-[20px] bg-panel p-5 text-panel-text shadow-panel md:p-7"
      style={{ animationDelay: '160ms' }}
    >
      <div className="panel-grid pointer-events-none absolute inset-0 rounded-[20px]" aria-hidden="true" />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 className="font-display text-[15px] font-semibold">{healthPanel.title}</h2>
          <ul className="flex gap-4 font-mono text-[11px] text-panel-muted" aria-label="Chart legend">
            {legend.map((item) => (
              <li key={item.label} className="flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${item.dot}`} aria-hidden="true" />
                {item.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 flex items-baseline gap-3">
          <p className="font-mono text-[40px] leading-none font-medium">{healthPanel.headline}</p>
          <p className="text-[13px] text-panel-muted">{healthPanel.headlineLabel}</p>
        </div>

        <div className="mt-5">
          <DailyBars days={aggregateDays} tone="panel" barFieldClass="h-38" />
        </div>

        <div className="mt-2.5 flex justify-between font-mono text-[11px] text-panel-muted">
          <span>{sampleWindow.startLabel}</span>
          <span>{sampleWindow.endLabel}</span>
        </div>

        <div className="mt-4 flex justify-between border-t border-white/10 pt-3 font-mono text-[11px] text-panel-muted">
          <span>{healthPanel.footer[0]}</span>
          <span>{healthPanel.footer[1]}</span>
        </div>
      </div>

      {/* The same 90 daily details, readable without 90 tab stops.
          The sr-only wrapper clips the table, whose own min-content
          layout width would otherwise overflow the viewport. */}
      <div className="sr-only">
        <table>
          <caption>
            Daily sample status from {sampleWindow.startLabel} to {sampleWindow.endLabel}, {sampleWindow.year}
          </caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">State</th>
              <th scope="col">Sample uptime</th>
            </tr>
          </thead>
          <tbody>
            {aggregateDays.map((status, index) => (
              <tr key={index}>
                <th scope="row">{dayLabel(index)}</th>
                <td>{statusLabels[status]}</td>
                <td>{dayUptime(status, index)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="mx-auto max-w-295 px-5 pt-10 pb-14 md:px-8 md:pt-18 md:pb-20">
      <div className="grid items-center gap-8 lg:grid-cols-[5fr_7fr] lg:gap-14">
        <div>
          <p
            className="animate-rise font-mono text-xs tracking-[0.14em] text-muted uppercase"
            style={{ animationDelay: '0ms' }}
          >
            {hero.eyebrow}
          </p>
          <CircleCheck aria-hidden="true" className="mt-5 size-8 text-operational" strokeWidth={1.75} />
          <h1
            className="animate-rise mt-3 font-display text-[40px] leading-[1.04] font-semibold tracking-[-0.04em] md:text-[58px]"
            style={{ animationDelay: '80ms' }}
          >
            {hero.title}
          </h1>
          <p
            className="animate-rise mt-5 max-w-[46ch] text-[15px] leading-relaxed text-muted"
            style={{ animationDelay: '160ms' }}
          >
            {hero.summary}
          </p>
          <div className="animate-rise mt-7 flex flex-wrap gap-3" style={{ animationDelay: '240ms' }}>
            <a
              href={hero.ctas.primary.href}
              className="inline-flex h-11 items-center rounded-[10px] bg-ink px-5 text-sm font-medium text-canvas transition-colors duration-150 hover:bg-panel"
            >
              {hero.ctas.primary.label}
            </a>
            <a
              href={hero.ctas.secondary.href}
              className="inline-flex h-11 items-center gap-1.5 rounded-[10px] border border-line px-5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-surface"
            >
              {hero.ctas.secondary.label}
              <ArrowDownRight aria-hidden="true" className="size-4" />
            </a>
          </div>
          <p
            className="animate-rise mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs text-muted"
            style={{ animationDelay: '320ms' }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Activity aria-hidden="true" className="size-3.5" />
              {hero.meta[0]}
            </span>
            <span>{hero.meta[1]}</span>
          </p>
        </div>
        <HealthPanel />
      </div>
    </section>
  );
}
