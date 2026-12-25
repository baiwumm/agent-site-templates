import { ArrowDownRight } from 'lucide-react';
import type { ComponentRecord } from '../content';
import { components, componentSummary, componentsSection, statusLabels } from '../content';
import { DailyBars } from './DailyBars';

function StatusPill({ className = '' }: { className?: string }) {
  return (
    <span
      className={`items-center gap-1.5 rounded-full bg-operational-soft px-3 py-1 text-xs font-medium whitespace-nowrap text-operational ${className}`}
    >
      <span className="size-1.5 rounded-full bg-operational" aria-hidden="true" />
      {statusLabels.operational}
    </span>
  );
}

function ComponentRow({ record }: { record: ComponentRecord }) {
  return (
    <li className="group px-5 py-5 md:px-7 md:py-5.5">
      <div className="grid items-center grid-rows-[auto_auto] gap-x-6 gap-y-2 md:grid-cols-[minmax(0,250px)_minmax(0,1fr)_82px_112px] md:gap-y-0">
        {/* Mobile line 1 / desktop column 1 row 1 */}
        <div className="flex items-center justify-between gap-3 md:block">
          <h3 className="text-[15px] font-medium">{record.name}</h3>
          <StatusPill className="inline-flex md:hidden" />
        </div>
        {/* Mobile line 2 / desktop column 1 row 2 */}
        <p className="text-[13px] leading-snug text-muted md:row-start-2">{record.description}</p>
        {/* Daily strip: mobile full-width line 3 / desktop column 2 spanning both rows */}
        <div className="mt-1 flex h-7.5 md:col-start-2 md:row-start-1 md:row-span-2 md:mt-0">
          <DailyBars
            days={record.days}
            tone="surface"
            barFieldClass="h-full"
            barClass="group-hover:brightness-110"
          />
        </div>
        {/* Uptime: mobile final line / desktop column 3 */}
        <p className="mt-1 font-mono text-sm text-ink md:col-start-3 md:row-start-1 md:row-span-2 md:mt-0 md:text-right">
          {record.uptime}
          <span className="text-[11px] text-muted md:hidden"> · {componentsSection.uptimeColumnLabel}</span>
        </p>
        {/* Desktop-only status pill, column 4 */}
        <StatusPill className="hidden md:col-start-4 md:row-start-1 md:row-span-2 md:justify-self-end md:inline-flex" />
      </div>
      <p className="sr-only">{componentSummary(record)}</p>
    </li>
  );
}

export function ComponentsSection() {
  const legend = [
    { label: statusLabels.operational, dot: 'bg-operational' },
    { label: statusLabels.degraded, dot: 'bg-degraded' },
    { label: statusLabels.outage, dot: 'bg-outage' },
  ];

  return (
    <section id={componentsSection.id} className="mx-auto max-w-295 px-5 py-15 md:px-8 md:py-22">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] md:text-[32px]">
            {componentsSection.heading}
          </h2>
          <p className="mt-2 max-w-[52ch] text-[15px] text-muted">{componentsSection.intro}</p>
        </div>
        <ul className="flex gap-4 pb-1 font-mono text-[11px] text-muted" aria-label="Status legend">
          {legend.map((item) => (
            <li key={item.label} className="flex items-center gap-1.5">
              <span className={`size-1.5 rounded-full ${item.dot}`} aria-hidden="true" />
              {item.label}
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-5 flex items-center justify-end gap-2 font-mono text-[11px] text-muted">
        {componentsSection.rangeLabel.past}
        <ArrowDownRight aria-hidden="true" className="size-3.5" />
        {componentsSection.rangeLabel.now}
      </p>

      <div className="mt-3 rounded-[14px] border border-line bg-surface">
        <ul className="divide-y divide-line">
          {components.map((record) => (
            <ComponentRow key={record.name} record={record} />
          ))}
        </ul>
      </div>
    </section>
  );
}
