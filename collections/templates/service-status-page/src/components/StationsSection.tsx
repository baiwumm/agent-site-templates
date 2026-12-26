import { useState } from 'react';
import type { DayStatus, StationRecord, StationRegion } from '../content';
import { dayLabel, dayUptime, sampleWindow, stationRegions, stations, stationsSection, statusLabels, stationSummary } from '../content';

type RegionFilter = 'all' | StationRegion;

const ribbonHex: Record<DayStatus, string> = {
  operational: '#0F8B7E',
  degraded: '#F59E0B',
  outage: '#DC2626',
};

/** Slim 90-segment SVG ribbon with native <title> tooltips per day. */
function StationRibbon({ station }: { station: StationRecord }) {
  return (
    <svg
      viewBox="0 0 900 24"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="h-6 w-full rounded-xs bg-foam"
    >
      {station.days.map((status, index) => (
        <rect
          key={index}
          x={index * 10 + 0.8}
          y="0"
          width="8.4"
          height="24"
          rx="0.8"
          fill={ribbonHex[status]}
        >
          <title>{`${dayLabel(index)} · ${statusLabels[status]} · ${dayUptime(status, index)}`}</title>
        </rect>
      ))}
    </svg>
  );
}

function StationCard({ station }: { station: StationRecord }) {
  return (
    <article
      id={`station-${station.id}`}
      className="flex h-full scroll-mt-8 flex-col rounded-xl border border-hairline bg-surface p-5 shadow-card transition-shadow duration-150 hover:shadow-float"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-xs bg-navy px-2 py-1 font-mono text-[11px] font-medium text-white">
            {station.code}
          </span>
          <span className="text-xs text-muted">{station.region}</span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sonar-soft px-2.5 py-1 text-[11px] font-medium text-sonar-deep">
          <span className="size-1.5 rounded-full bg-sonar" aria-hidden="true" />
          {statusLabels[station.status]}
        </span>
      </div>

      <h3 className="mt-4 font-display text-lg font-semibold tracking-tight">
        {station.name}
      </h3>
      <p className="mt-1 text-[13px] text-muted">{station.role}</p>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-hairline bg-foam/70 p-3">
        {station.readings.map((reading) => (
          <div key={reading.metric}>
            <p className="font-mono text-lg font-medium text-ink">{reading.value}</p>
            <p className="mt-0.5 text-[11px] text-muted">{reading.metric}</p>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between font-mono text-[10px] text-muted uppercase">
          <span>Daily transmission</span>
          <span>{sampleWindow.days} days</span>
        </div>
        <div className="mt-2">
          <StationRibbon station={station} />
        </div>
        <p className="sr-only">{stationSummary(station)}</p>
        <div className="mt-1.5 flex justify-between font-mono text-[10px] text-muted">
          <span>{stationsSection.rangeLabel.past}</span>
          <span>{stationsSection.rangeLabel.now}</span>
        </div>
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-end justify-between border-t border-hairline pt-3.5">
          <div>
            <p className="text-[11px] text-muted">{stationsSection.uptimeLabel}</p>
            <p className="mt-0.5 font-mono text-base font-medium text-sonar-deep">
              {station.uptime}
            </p>
          </div>
          <p className="font-mono text-xs text-muted">
            <span className="font-medium text-ink">{station.eventDays}</span>{' '}
            {station.eventDays === 1 ? 'event day' : stationsSection.eventLabel}
          </p>
        </div>
      </div>
    </article>
  );
}

export function StationsSection() {
  const [filter, setFilter] = useState<RegionFilter>('all');
  const filters: { id: RegionFilter; label: string }[] = [
    { id: 'all', label: stationsSection.allLabel },
    ...stationRegions.map((region) => ({ id: region as RegionFilter, label: region })),
  ];
  const countFor = (id: RegionFilter) =>
    id === 'all' ? stations.length : stations.filter((station) => station.region === id).length;
  const visible =
    filter === 'all' ? stations : stations.filter((station) => station.region === filter);

  return (
    <section
      id={stationsSection.id}
      aria-labelledby="stations-heading"
      className="scroll-mt-6 mx-auto max-w-310 px-5 py-14 sm:px-8 md:py-20"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-[11px] tracking-widest text-sonar-deep uppercase">
            {stationsSection.eyebrow}
          </p>
          <h2
            id="stations-heading"
            className="mt-2 font-display text-[26px] font-semibold tracking-tight md:text-[32px]"
          >
            {stationsSection.heading}
          </h2>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
            {stationsSection.intro}
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter stations by region"
          className="flex flex-wrap gap-1 rounded-lg border border-hairline bg-surface p-1 shadow-card"
        >
          {filters.map((item) => {
            const selected = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(item.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  selected
                    ? 'bg-navy text-white'
                    : 'text-muted hover:bg-foam hover:text-ink'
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

      <ul
        key={filter}
        className="mt-8 grid animate-fade grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
      >
        {visible.map((station) => (
          <li key={station.id}>
            <StationCard station={station} />
          </li>
        ))}
      </ul>
    </section>
  );
}
