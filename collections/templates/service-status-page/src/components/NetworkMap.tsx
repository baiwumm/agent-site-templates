import { useState } from 'react';
import { ArrowDown, Radio } from 'lucide-react';
import type { DayStatus, StationRecord } from '../content';
import { hero, stations, statusLabels } from '../content';

const VIEW_W = 640;
const VIEW_H = 400;
const SHORE = { x: 96, y: 148 };

const LAND_PATH =
  'M 0 0 L 262 0 C 246 38 224 66 204 98 C 184 130 176 158 158 188 C 138 220 126 248 102 278 C 78 308 64 338 38 366 L 0 400 Z';

const ISOBATHS = [
  {
    d: 'M 276 0 C 258 48 236 84 216 118 C 196 152 190 184 170 216 C 150 248 138 276 114 306 C 90 336 76 366 50 400',
    label: '20 m',
    lx: 102,
    ly: 324,
  },
  {
    d: 'M 360 0 C 342 58 314 104 290 148 C 266 192 256 232 230 272 C 204 312 186 352 150 400',
    label: '50 m',
    lx: 322,
    ly: 80,
  },
  {
    d: 'M 470 0 C 448 74 414 132 384 190 C 354 248 336 296 302 348 C 284 374 270 388 262 400',
    label: '100 m',
    lx: 421,
    ly: 122,
  },
  {
    d: 'M 588 0 C 564 90 526 168 490 242 C 454 316 430 366 410 400',
    label: '200 m',
    lx: 432,
    ly: 330,
  },
] as const;

const LON_TICKS = [
  { x: 176, label: '02°14′E' },
  { x: 336, label: '02°22′E' },
  { x: 520, label: '02°30′E' },
] as const;

const LAT_TICKS = [
  { y: 68, label: '54°10′N' },
  { y: 212, label: '54°04′N' },
  { y: 352, label: '53°58′N' },
] as const;

function BuoyGlyph({ status, selected }: { status: DayStatus; selected: boolean }) {
  const accent = status === 'degraded' ? '#D97706' : '#0F8B7E';
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className="size-6">
      <path
        d="M9 5.5a7 7 0 0 1 10 0M11 8a4 4 0 0 1 6 0"
        fill="none"
        stroke={selected ? '#0A6B61' : accent}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="14" cy="10.2" r="1.4" fill={accent} />
      <path d="M14 11.5v3.5" stroke="#0D2A3A" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8.5 14.5h11l-2 6h-7z" fill={accent} />
      <path
        d="M4 23c2-1.3 4-1.3 6 0s4 1.3 6 0 4-1.3 6 0"
        fill="none"
        stroke="#1695B5"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NetworkMap() {
  const [selectedId, setSelectedId] = useState(stations[0].id);
  const selected: StationRecord =
    stations.find((station) => station.id === selectedId) ?? stations[0];

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-hairline bg-surface shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline px-5 py-4">
        <div>
          <p className="font-mono text-[10px] tracking-widest text-sonar-deep uppercase">
            {hero.map.eyebrow}
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold tracking-tight">
            {hero.map.title}
          </h2>
        </div>
        <p className="flex items-center gap-1.5 font-mono text-[11px] text-muted">
          <Radio aria-hidden="true" className="size-3.5 text-sonar" />
          6 buoys · 1 shore relay
        </p>
      </div>

      {/* Nautical chart stage: SVG bathymetry and links + HTML buoy buttons */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-water">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <pattern id="helm-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path
                d="M 48 0 L 0 0 0 48"
                fill="none"
                stroke="#0F8B7E"
                strokeOpacity="0.07"
                strokeWidth="1"
              />
            </pattern>
            <pattern
              id="helm-hatch"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(35)"
            >
              <line x1="0" y1="0" x2="0" y2="8" stroke="#CFDCE1" strokeWidth="1.6" />
            </pattern>
          </defs>

          <rect width={VIEW_W} height={VIEW_H} fill="url(#helm-grid)" />

          {/* Landmass and coastline */}
          <path d={LAND_PATH} fill="#E4ECEE" />
          <path d={LAND_PATH} fill="url(#helm-hatch)" />
          <path
            d={LAND_PATH}
            fill="none"
            stroke="#9AB6C1"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Dashed isobath depth contours with haloed depth labels */}
          {ISOBATHS.map((iso) => (
            <g key={iso.label}>
              <path
                d={iso.d}
                fill="none"
                stroke="#7FAABD"
                strokeWidth="1.3"
                strokeDasharray="5 5"
              />
              <text
                x={iso.lx}
                y={iso.ly}
                textAnchor="middle"
                className="font-mono"
                fontSize="11.5"
                fill="#54707D"
                stroke="#EAF4F7"
                strokeWidth="4"
                paintOrder="stroke"
              >
                {iso.label}
              </text>
            </g>
          ))}

          {/* Telemetry radio links from shore relay HQ to each buoy */}
          {stations.map((station) => {
            const sx = (station.map.x / 100) * VIEW_W;
            const sy = (station.map.y / 100) * VIEW_H;
            const isSelected = station.id === selected.id;
            return (
              <g key={station.id}>
                <line
                  x1={SHORE.x}
                  y1={SHORE.y}
                  x2={sx}
                  y2={sy}
                  stroke={isSelected ? '#0F8B7E' : '#1695B5'}
                  strokeWidth={isSelected ? 2.2 : 1.4}
                  strokeOpacity={isSelected ? 0.95 : 0.45}
                  strokeDasharray={isSelected ? undefined : '4 5'}
                />
                <circle
                  cx={sx}
                  cy={sy}
                  r={isSelected ? 28 : 22}
                  fill="none"
                  stroke={isSelected ? '#0F8B7E' : '#1695B5'}
                  strokeOpacity={isSelected ? 0.4 : 0.2}
                  strokeWidth="1"
                  strokeDasharray="2 4"
                />
              </g>
            );
          })}

          {/* Shore relay HQ icon on the coast */}
          <g transform={`translate(${SHORE.x} ${SHORE.y})`}>
            <circle r="18" fill="#0B2534" fillOpacity="0.1" />
            <rect
              x="-8"
              y="-8"
              width="16"
              height="16"
              rx="2"
              fill="#0B2534"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <path
              d="M0 -8v-7M-4 -12a6 6 0 0 1 8 0"
              fill="none"
              stroke="#0B2534"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
          <text
            x={SHORE.x}
            y={SHORE.y - 24}
            textAnchor="middle"
            className="font-mono"
            fontSize="11.5"
            fontWeight="500"
            fill="#0D2A3A"
            stroke="#E4ECEE"
            strokeWidth="4"
            paintOrder="stroke"
          >
            {hero.map.shoreLabel}
          </text>

          {/* Chart tick frame and fictional degree labels */}
          <rect
            x="10"
            y="10"
            width={VIEW_W - 20}
            height={VIEW_H - 20}
            fill="none"
            stroke="#B4CCD6"
            strokeWidth="1.2"
          />
          {LON_TICKS.map((tick) => (
            <g key={tick.label}>
              <line x1={tick.x} y1="10" x2={tick.x} y2="17" stroke="#7FAABD" strokeWidth="1.2" />
              <text
                x={tick.x}
                y="26"
                textAnchor="middle"
                className="font-mono"
                fontSize="10.5"
                fill="#54707D"
                stroke="#F2F8FA"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {tick.label}
              </text>
            </g>
          ))}
          {LAT_TICKS.map((tick) => (
            <g key={tick.label}>
              <line x1="10" y1={tick.y} x2="17" y2={tick.y} stroke="#7FAABD" strokeWidth="1.2" />
              <text
                x="21"
                y={tick.y + 3}
                className="font-mono"
                fontSize="10.5"
                fill="#54707D"
                stroke="#E4ECEE"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {tick.label}
              </text>
            </g>
          ))}
        </svg>

        {/* Keyboard-accessible HTML buoy markers positioned in percent coords */}
        {stations.map((station) => {
          const isSelected = station.id === selected.id;
          return (
            <button
              key={station.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${station.code} ${station.name} — ${statusLabels[station.status]}. Select on chart.`}
              style={{ left: `${station.map.x}%`, top: `${station.map.y}%` }}
              onClick={() => setSelectedId(station.id)}
              onPointerEnter={() => setSelectedId(station.id)}
              className="group absolute flex w-14 -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-md py-1"
            >
              <span
                className={`grid size-9 place-items-center rounded-full border bg-surface/95 shadow-card transition-all duration-150 ${
                  isSelected
                    ? 'border-sonar ring-2 ring-sonar ring-offset-2 ring-offset-water'
                    : 'border-hairline group-hover:border-sonar'
                }`}
              >
                <BuoyGlyph status={station.status} selected={isSelected} />
              </span>
              <span
                className={`mt-1 rounded-xs px-1.5 py-0.5 font-mono text-[10px] leading-none font-medium text-white ${
                  isSelected ? 'bg-sonar-deep' : 'bg-navy group-hover:bg-sonar-deep'
                }`}
              >
                {station.code}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-hairline bg-foam/60 px-5 py-2.5 font-mono text-[10px] text-muted">
        <span>{hero.map.note}</span>
        <span>{hero.map.disclaimer}</span>
      </div>

      {/* Selected-station compact readout */}
      <div className="border-t border-hairline p-5" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="font-mono text-[10px] tracking-wider text-muted uppercase">
              {hero.map.readoutLabel}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="rounded-xs bg-navy px-2 py-0.5 font-mono text-[11px] font-medium text-white">
                {selected.code}
              </span>
              <span className="text-xs text-muted">{selected.region}</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sonar-deep">
                <span className="size-1.5 rounded-full bg-sonar" aria-hidden="true" />
                {statusLabels[selected.status]}
              </span>
            </div>
            <h3 className="mt-2 font-display text-lg font-semibold tracking-tight">
              {selected.name}
            </h3>
            <p className="text-xs text-muted">{selected.role}</p>
          </div>

          <a
            href={`#station-${selected.id}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-navy px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-sonar-deep"
          >
            {hero.map.viewCard}
            <ArrowDown aria-hidden="true" className="size-3.5" />
          </a>
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-hairline pt-3.5">
          <div>
            <dt className="text-[11px] text-muted">{selected.readings[0].metric}</dt>
            <dd className="mt-0.5 font-mono text-sm font-medium text-ink">
              {selected.readings[0].value}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-muted">{selected.readings[1].metric}</dt>
            <dd className="mt-0.5 font-mono text-sm font-medium text-ink">
              {selected.readings[1].value}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-muted">90-day mean</dt>
            <dd className="mt-0.5 font-mono text-sm font-medium text-sonar-deep">
              {selected.uptime}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
