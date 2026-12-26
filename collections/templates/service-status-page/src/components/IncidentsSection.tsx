import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { DayStatus, IncidentRecord } from '../content';
import { incidents, logSection, sampleWindow, statusLabels } from '../content';

type FilterId = (typeof logSection.filters)[number]['id'];

const FINAL_STATES = new Set(['Resolved', 'Completed']);

const statusChipStyle: Record<DayStatus, { wrap: string; dot: string }> = {
  operational: { wrap: 'bg-sonar-soft text-sonar-deep', dot: 'bg-sonar' },
  degraded: { wrap: 'bg-degraded-soft text-degraded', dot: 'bg-degraded-bright' },
  outage: { wrap: 'bg-outage-soft text-outage', dot: 'bg-outage' },
};

function TimelineEvent({
  incident,
  open,
  onToggle,
}: {
  incident: IncidentRecord;
  open: boolean;
  onToggle: () => void;
}) {
  const buttonId = `${incident.id}-toggle`;
  const panelId = `${incident.id}-timeline`;
  const chip = statusChipStyle[incident.status];

  return (
    <li className="relative">
      {/* Left date rail (desktop) + inline date header (mobile) */}
      <div className="mb-3 flex items-center gap-2.5 font-mono sm:absolute sm:top-5 sm:-left-36 sm:mb-0 sm:w-28 sm:flex-col sm:items-start sm:gap-0.5">
        <span
          className={`size-2 rounded-full sm:hidden ${
            incident.status === 'outage' ? 'bg-outage' : 'bg-degraded-bright'
          }`}
          aria-hidden="true"
        />
        <time dateTime={incident.isoDate} className="text-sm font-medium text-ink">
          {incident.date}
        </time>
        <span className="text-xs text-muted">{incident.year}</span>
        <span className="ml-auto text-[10px] text-muted sm:mt-1 sm:ml-0">
          Day {incident.dayIndex + 1} / {sampleWindow.days}
        </span>
      </div>

      {/* Spine node aligned with the continuous vertical rail */}
      <span
        className={`absolute top-5.5 -left-4 hidden size-3 -translate-x-1/2 rounded-full border-2 border-foam sm:block ${
          incident.status === 'outage' ? 'bg-outage' : 'bg-degraded-bright'
        }`}
        aria-hidden="true"
      />

      <article className="rounded-xl border border-hairline bg-surface p-5 shadow-card sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              incident.kind === 'maintenance'
                ? 'border border-cyan/25 bg-cyan/10 text-navy'
                : 'bg-degraded-soft text-degraded'
            }`}
          >
            {logSection.kindLabels[incident.kind]}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${chip.wrap}`}
          >
            <span className={`size-1.5 rounded-full ${chip.dot}`} aria-hidden="true" />
            {statusLabels[incident.status]}
          </span>
          <span className="ml-auto font-mono text-[11px] text-muted">
            {incident.badge} · {incident.duration}
          </span>
        </div>

        <h3 className="mt-3 font-display text-lg font-semibold tracking-tight sm:text-xl">
          {incident.title}
        </h3>
        <p className="mt-1 font-mono text-[11px] text-muted">
          {incident.durationNote} · Affected: {incident.stationScope}
        </p>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-muted">
          {incident.summary}
        </p>

        <button
          type="button"
          id={buttonId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-hairline bg-foam px-3.5 py-2 text-xs font-semibold text-ink transition-colors duration-150 hover:border-sonar hover:text-sonar-deep"
        >
          <ChevronDown
            aria-hidden="true"
            className={`size-3.5 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          />
          {open ? logSection.hideTimeline : logSection.viewTimeline}
        </button>

        {open && (
          <div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            className="mt-5 border-t border-hairline pt-5"
          >
            <ol className="flex flex-col gap-4">
              {incident.updates.map((update) => {
                const done = FINAL_STATES.has(update.state);
                return (
                  <li key={`${update.time}-${update.state}`} className="flex items-start gap-4">
                    <time className="w-12 shrink-0 pt-0.5 font-mono text-xs text-muted">
                      {update.time}
                    </time>
                    <div
                      className={`min-w-0 flex-1 border-l-2 pl-4 ${
                        done ? 'border-sonar' : 'border-degraded-bright'
                      }`}
                    >
                      <p className="text-xs font-semibold tracking-wide text-ink uppercase">
                        {update.state}
                      </p>
                      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                        {update.text}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </article>
    </li>
  );
}

export function IncidentsSection() {
  const [filter, setFilter] = useState<FilterId>('all');
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set([incidents[0].id]));

  const visible = incidents.filter(
    (incident) => filter === 'all' || incident.kind === filter,
  );
  const countFor = (id: FilterId) =>
    id === 'all' ? incidents.length : incidents.filter((incident) => incident.kind === id).length;

  const toggle = (id: string) => {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section
      id={logSection.id}
      aria-labelledby="log-heading"
      className="scroll-mt-6 border-y border-hairline bg-land"
    >
      <div className="mx-auto max-w-310 px-5 py-14 sm:px-8 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] tracking-widest text-sonar-deep uppercase">
              {logSection.eyebrow}
            </p>
            <h2
              id="log-heading"
              className="mt-2 font-display text-[26px] font-semibold tracking-tight md:text-[32px]"
            >
              {logSection.heading}
            </h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
              {logSection.intro}
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter event log"
            className="flex flex-wrap gap-1 rounded-lg border border-hairline bg-surface p-1 shadow-card"
          >
            {logSection.filters.map((item) => {
              const selected = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFilter(item.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                    selected ? 'bg-navy text-white' : 'text-muted hover:bg-foam hover:text-ink'
                  }`}
                >
                  {item.label}
                  <span
                    className={`ml-1.5 font-mono text-[11px] ${
                      selected ? 'text-mint' : 'text-muted'
                    }`}
                  >
                    {countFor(item.id)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop spine sits inside the 144px left padding gutter */}
        <div className="relative mt-10 sm:pl-36">
          <span
            className="pointer-events-none absolute top-6 bottom-6 left-32 hidden w-px bg-hairline sm:block"
            aria-hidden="true"
          />
          <ol className="flex flex-col gap-6">
            {visible.map((incident) => (
              <TimelineEvent
                key={incident.id}
                incident={incident}
                open={openIds.has(incident.id)}
                onToggle={() => toggle(incident.id)}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
