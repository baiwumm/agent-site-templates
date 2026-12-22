import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { IncidentRecord } from '../content';
import { incidents, incidentsSection } from '../content';

type FilterId = (typeof incidentsSection.filters)[number]['id'];

const RESOLVED_STATES = new Set(['Resolved', 'Completed']);

function IncidentCard({
  incident,
  open,
  onToggle,
}: {
  incident: IncidentRecord;
  open: boolean;
  onToggle: () => void;
}) {
  const dotColor = incident.kind === 'maintenance' ? 'bg-degraded' : 'bg-operational';
  const badge = (
    <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-muted">
      {incident.badge}
    </span>
  );
  const chevron = (
    <ChevronDown
      aria-hidden="true"
      className={`size-4 shrink-0 text-muted transition-transform duration-180 ${open ? 'rotate-180' : ''}`}
    />
  );

  return (
    <li className="rounded-[14px] border border-line bg-surface">
      <button
        type="button"
        id={incident.id}
        aria-expanded={open}
        aria-controls={`${incident.id}-updates`}
        onClick={onToggle}
        className="w-full px-5 py-5 text-left md:px-6"
      >
        {/* Mobile: badge + date / title + chevron / component + duration */}
        <span className="flex flex-col gap-1.5 md:hidden">
          <span className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span className={`size-2 rounded-full ${dotColor}`} aria-hidden="true" />
              {badge}
            </span>
            <time className="font-mono text-xs text-muted">{incident.date}</time>
          </span>
          <span className="flex items-center justify-between gap-3">
            <span className="text-[15px] font-medium">{incident.title}</span>
            {chevron}
          </span>
          <span className="text-[13px] text-muted">
            {incident.component} · {incident.duration}
          </span>
        </span>

        {/* Desktop: dot + badge / title + component / date, duration, chevron */}
        <span className="hidden md:grid md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:gap-4">
          <span className="flex items-center gap-2">
            <span className={`size-2 rounded-full ${dotColor}`} aria-hidden="true" />
            {badge}
          </span>
          <span className="flex min-w-0 items-baseline gap-2.5">
            <span className="truncate text-[15px] font-medium">{incident.title}</span>
            <span className="shrink-0 text-[13px] text-muted">{incident.component}</span>
          </span>
          <span className="flex items-center gap-3 font-mono text-xs text-muted">
            <time>{incident.date}</time>
            <span>{incident.duration}</span>
            {chevron}
          </span>
        </span>
      </button>

      <div
        id={`${incident.id}-updates`}
        role="region"
        aria-labelledby={incident.id}
        className="grid transition-[grid-template-rows,opacity] duration-180 ease-out"
        style={{ gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0 }}
      >
        <div className="overflow-hidden">
          <div className="mx-5 mb-5 border-t border-line pt-4 md:mx-6">
            <ol className="relative flex flex-col gap-4">
              <span className="absolute top-1 bottom-2 left-[4.5px] w-px bg-line" aria-hidden="true" />
              {incident.updates.map((update) => {
                const done = RESOLVED_STATES.has(update.state);
                return (
                  <li key={update.time} className="relative pl-6">
                    <span
                      className={`absolute top-0.75 left-0 size-2.5 rounded-full border-2 border-surface ${done ? 'bg-operational' : 'bg-degraded'}`}
                      aria-hidden="true"
                    />
                    <p className="flex items-baseline gap-2">
                      <time className="font-mono text-xs text-muted">{update.time}</time>
                      <span className="text-[13px] font-semibold">{update.state}</span>
                    </p>
                    <p className="mt-1 max-w-[64ch] text-sm leading-relaxed text-muted">{update.text}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </li>
  );
}

export function IncidentsSection() {
  const [filter, setFilter] = useState<FilterId>('all');
  // The newest entry starts open; several cards may be open at once.
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set([incidents[0].id]));

  const visible = incidents.filter((incident) => filter === 'all' || incident.kind === filter);
  const countFor = (id: FilterId) =>
    id === 'all' ? incidents.length : incidents.filter((incident) => incident.kind === id).length;

  const toggle = (id: string) => {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <section id={incidentsSection.id} className="mx-auto max-w-295 px-5 py-15 md:px-8 md:py-22">
      <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] md:text-[32px]">
        {incidentsSection.heading}
      </h2>
      <p className="mt-2 max-w-[52ch] text-[15px] text-muted">{incidentsSection.intro}</p>

      <div
        role="group"
        aria-label="Filter incident history"
        className="mt-5 inline-flex flex-wrap gap-1 rounded-full border border-line bg-surface p-1"
      >
        {incidentsSection.filters.map((item) => {
          const selected = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setFilter(item.id)}
              className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                selected ? 'bg-ink text-canvas' : 'text-muted hover:bg-canvas hover:text-ink'
              }`}
            >
              {item.label}
              <span className="ml-1.5 font-mono text-[11px] opacity-70">{countFor(item.id)}</span>
            </button>
          );
        })}
      </div>

      {/* key={filter} re-triggers the 140ms fade without moving the page */}
      <ul key={filter} className="mt-5 flex animate-filter-fade flex-col gap-4">
        {visible.map((incident) => (
          <IncidentCard
            key={incident.id}
            incident={incident}
            open={openIds.has(incident.id)}
            onToggle={() => toggle(incident.id)}
          />
        ))}
      </ul>
    </section>
  );
}
