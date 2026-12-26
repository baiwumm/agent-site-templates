import { useState } from 'react';
import { Radio } from 'lucide-react';
import type { DayStatus } from '../content';
import {
  DAY_COUNT,
  aggregateDays,
  dayLabel,
  dayUptime,
  healthPanel,
  incidents,
  initialSelectedDay,
  noteDayIndexes,
  sampleWindow,
  statusLabels,
} from '../content';

const tileColors: Record<DayStatus, string> = {
  operational: 'bg-mint',
  degraded: 'bg-degraded-bright',
  outage: 'bg-outage',
};

const interruptedSet = new Set<number>(Object.values(noteDayIndexes));
const eventJumps = [...incidents].sort((a, b) => a.dayIndex - b.dayIndex);

/** Deep-navy telemetry console with a 30×3 heat-tape and one tab-stop scrubber. */
export function TelemetryConsole() {
  const [selectedDay, setSelectedDay] = useState<number>(initialSelectedDay);
  const selectedStatus = aggregateDays[selectedDay];
  const selectedLabel = dayLabel(selectedDay);
  const selectedUptime = dayUptime(selectedStatus, selectedDay);

  const legend: { status: DayStatus; label: string }[] = [
    { status: 'operational', label: statusLabels.operational },
    { status: 'degraded', label: statusLabels.degraded },
    { status: 'outage', label: statusLabels.outage },
  ];

  return (
    <div className="flex h-full flex-col rounded-xl border border-navy bg-navy p-5 text-white shadow-card sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[11px] tracking-widest text-mint uppercase">
          {healthPanel.eyebrow}
        </p>
        <Radio aria-hidden="true" className="size-4 text-mint" />
      </div>

      <h2 className="mt-1.5 font-display text-lg font-semibold tracking-tight">
        {healthPanel.title}
      </h2>

      <p className="mt-4 font-mono text-[38px] leading-none font-medium tracking-tight sm:text-[42px]">
        {healthPanel.headline}
      </p>
      <p className="mt-2 text-xs text-white/70">{healthPanel.headlineLabel}</p>

      <ul
        className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/80"
        aria-label="Status legend"
      >
        {legend.map((item) => (
          <li key={item.status} className="flex items-center gap-1.5">
            <span
              className={`size-2.5 rounded-xs ${tileColors[item.status]}`}
              aria-hidden="true"
            />
            {item.label}
          </li>
        ))}
      </ul>

      {/* 30 × 3 square heat-tape inside a flexible console bay */}
      <div className="flex flex-1 flex-col justify-center py-4">
        <div
          className="grid grid-cols-[repeat(30,minmax(0,1fr))] gap-0.5"
          role="group"
          aria-label="90 daily network status cells"
        >
          {aggregateDays.map((status, index) => {
            const isSelected = index === selectedDay;
            const label = `${dayLabel(index)} · ${statusLabels[status]} · ${dayUptime(status, index)} sample uptime`;
            return (
              <button
                key={index}
                type="button"
                tabIndex={-1}
                title={label}
                aria-label={label}
                aria-pressed={isSelected}
                onClick={() => setSelectedDay(index)}
                onPointerEnter={() => setSelectedDay(index)}
                onFocus={() => setSelectedDay(index)}
                className={`aspect-square w-full min-w-0 rounded-xs transition-transform duration-150 ${tileColors[status]} ${
                  interruptedSet.has(index) && !isSelected ? 'ring-1 ring-white/60 ring-inset' : ''
                } ${
                  isSelected
                    ? 'z-10 ring-2 ring-white ring-offset-1 ring-offset-navy'
                    : 'hover:brightness-110'
                } focus-visible:outline-2 focus-visible:outline-mint`}
              />
            );
          })}
        </div>

        <div
          className="mt-2.5 flex items-center justify-between font-mono text-[10px] text-white/60 sm:text-[11px]"
          aria-hidden="true"
        >
          {healthPanel.ruler.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </div>

      {/* Day scrubber: the single keyboard tab stop for day inspection */}
      <div className="rounded-lg border border-white/10 bg-navy-soft p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="day-scrubber" className="text-xs font-medium text-white/90">
            {healthPanel.scrubberLabel}
          </label>
          <output htmlFor="day-scrubber" className="font-mono text-xs text-mint">
            {selectedLabel}, {sampleWindow.year}
          </output>
        </div>

        <input
          id="day-scrubber"
          type="range"
          min={0}
          max={DAY_COUNT - 1}
          value={selectedDay}
          aria-valuetext={`${selectedLabel} ${sampleWindow.year}: ${statusLabels[selectedStatus]}, ${selectedUptime} sample uptime`}
          onChange={(event) => setSelectedDay(Number(event.target.value))}
          className="focus-navy mt-3 h-5 w-full cursor-pointer accent-mint"
        />

        <div
          className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]"
          aria-live="polite"
        >
          <span
            className={`size-2 rounded-full ${tileColors[selectedStatus]}`}
            aria-hidden="true"
          />
          <strong className="font-semibold text-white">{selectedLabel}</strong>
          <span className="text-white/45" aria-hidden="true">·</span>
          <span className="text-white/90">{statusLabels[selectedStatus]}</span>
          <span className="text-white/45" aria-hidden="true">·</span>
          <span className="font-mono text-xs text-mint">{selectedUptime}</span>
          <span className="text-xs text-white/60">sample uptime</span>
        </div>
      </div>

      {/* Event-day quick jumps: align heat-tape selection with the log */}
      <div className="mt-4 rounded-lg border border-white/10 p-2.5">
        <p className="px-1.5 pb-1.5 font-mono text-[10px] tracking-wider text-white/55 uppercase">
          Jump to event day
        </p>
        <div className="flex flex-col gap-0.5">
          {eventJumps.map((incident) => {
            const active = selectedDay === incident.dayIndex;
            return (
              <button
                key={incident.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedDay(incident.dayIndex)}
                className={`flex w-full items-center gap-2.5 rounded-md border px-2 py-1.5 text-left transition-colors duration-150 ${
                  active
                    ? 'border-mint/35 bg-white/10'
                    : 'border-transparent hover:bg-white/5'
                }`}
              >
                <span className="w-13 shrink-0 font-mono text-[11px] text-white/60">
                  {incident.date}
                </span>
                <span className="min-w-0 flex-1 truncate text-xs text-white/90">
                  {incident.shortTitle}
                </span>
                <span
                  className={`size-2 shrink-0 rounded-full ${tileColors[incident.status]}`}
                  aria-hidden="true"
                />
                <span className="shrink-0 font-mono text-[11px] text-mint">
                  {dayUptime(incident.status, incident.dayIndex)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px] text-white/60">
        <span>{healthPanel.footer[0]}</span>
        <span>{healthPanel.footer[1]}</span>
      </div>

      {/* Full 90-day data in a clipped table so screen readers get every row
          without 90 tab stops. */}
      <div className="sr-only">
        <table>
          <caption>
            Daily network transmission status from {sampleWindow.startLabel} to{' '}
            {sampleWindow.endLabel}, {sampleWindow.year}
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
