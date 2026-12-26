// Single source of truth for the Pelagic Array sample telemetry status page.
// Every station record, reading, event narrative, and 90-day series is fixed
// sample data for a fictional bay — no clock reads, randomness, or remote feeds.

export type DayStatus = 'operational' | 'degraded' | 'outage';

/* ------------------------------------------------------------------ */
/* Sample window                                                       */
/* ------------------------------------------------------------------ */

// Fixed 90-day sample window (Sep 14 – Dec 12, 2026), oldest to newest.
export const DAY_COUNT = 90;
export const WINDOW_START_ISO = '2026-09-14';
export const WINDOW_END_ISO = '2026-12-12';
export const WINDOW_YEAR = 2026;

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

const windowStart = new Date(`${WINDOW_START_ISO}T00:00:00Z`).getTime();

export const sampleWindow = {
  startISO: WINDOW_START_ISO,
  endISO: WINDOW_END_ISO,
  year: WINDOW_YEAR,
  startLabel: dayLabel(0),
  endLabel: dayLabel(DAY_COUNT - 1),
  days: DAY_COUNT,
};

/** "Sep 14" style label for a zero-based day index inside the window. */
export function dayLabel(index: number): string {
  const date = new Date(windowStart + index * 86_400_000);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

/** ISO calendar date for a zero-based day index inside the fixed window. */
export function dayISO(index: number): string {
  return new Date(windowStart + index * 86_400_000).toISOString().slice(0, 10);
}

/* ------------------------------------------------------------------ */
/* Deterministic series & daily uptime                                 */
/* ------------------------------------------------------------------ */

// Fixed 90-entry arrays built from literal index overrides only.
export function series(overrides: Record<number, DayStatus>): DayStatus[] {
  return Array.from({ length: DAY_COUNT }, (_, index) => overrides[index] ?? 'operational');
}

// Zero-based indexes of the four event days; offsets from Sep 14 give
// Sep 30 (16), Oct 14 (30), Oct 27 (43), and Nov 3 (50).
export const noteDayIndexes = {
  maintenance: 16,
  batteryIsolation: 30,
  highSwell: 43,
  relayStorm: 50,
} as const;

export const eventDayIndexes = Object.values(noteDayIndexes).sort((a, b) => a - b);

// Sample daily transmission uptime for interrupted days; all other days
// read 100.00%.
export const dayUptimeNotes: Record<number, string> = {
  [noteDayIndexes.maintenance]: '98.61%', // 20 min planned antenna switchover, buffered sampling
  [noteDayIndexes.batteryIsolation]: '95.00%', // 1 hr 12 min telemetry gap before backup pack engaged
  [noteDayIndexes.highSwell]: '97.36%', // 38 min intermittent burst retries in heavy swell
  [noteDayIndexes.relayStorm]: '97.08%', // 42 min shore modem reconnect loops
};

export const statusLabels: Record<DayStatus, string> = {
  operational: 'Transmitting',
  degraded: 'Degraded signal',
  outage: 'Signal lost',
};

/** Sample uptime string for one day of a series. */
export function dayUptime(status: DayStatus, index: number): string {
  return status === 'operational' ? '100.00%' : (dayUptimeNotes[index] ?? '99.99%');
}

/** Mean of the daily sample uptime values across a series, to 2 decimals. */
export function meanDailyUptime(days: readonly DayStatus[]): string {
  const total = days.reduce(
    (sum, status, index) => sum + Number.parseFloat(dayUptime(status, index)),
    0,
  );
  return `${(total / days.length).toFixed(2)}%`;
}

function countEventDays(days: readonly DayStatus[]): number {
  return days.filter((status) => status !== 'operational').length;
}

/* ------------------------------------------------------------------ */
/* Stations (fictional moorings in Helwick Bay)                         */
/* ------------------------------------------------------------------ */

export const stationRegions = ['North transect', 'South shelf', 'Coastal'] as const;
export type StationRegion = (typeof stationRegions)[number];

export interface MetricReading {
  metric: string;
  value: string;
}

export interface StationRecord {
  id: string;
  code: string;
  name: string;
  role: string;
  region: StationRegion;
  readings: [MetricReading, MetricReading];
  status: DayStatus;
  days: DayStatus[];
  uptime: string;
  eventDays: number;
  map: { x: number; y: number };
}

function buildStation(
  record: Omit<StationRecord, 'status' | 'uptime' | 'eventDays'> & { status?: DayStatus },
): StationRecord {
  return {
    ...record,
    status: record.status ?? 'operational',
    uptime: meanDailyUptime(record.days),
    eventDays: countEventDays(record.days),
  };
}

export const stations: StationRecord[] = [
  buildStation({
    id: 'st-01',
    code: 'ST-01',
    name: 'Mermaid Shoal Array',
    role: 'Surface wave & current mooring',
    region: 'North transect',
    readings: [
      { metric: 'Wave height', value: '1.4 m' },
      { metric: 'Sea temp', value: '11.6 °C' },
    ],
    days: series({ [noteDayIndexes.maintenance]: 'degraded' }),
    map: { x: 39, y: 20 },
  }),
  buildStation({
    id: 'st-02',
    code: 'ST-02',
    name: 'Skerries Deep Mooring',
    role: 'Deep-water thermistor & swell buoy',
    region: 'North transect',
    readings: [
      { metric: 'Swell period', value: '8.6 s' },
      { metric: 'Sea temp', value: '10.8 °C' },
    ],
    days: series({
      [noteDayIndexes.maintenance]: 'degraded',
      [noteDayIndexes.highSwell]: 'degraded',
    }),
    map: { x: 64, y: 16 },
  }),
  buildStation({
    id: 'st-03',
    code: 'ST-03',
    name: 'Gullwing Bank Relay',
    role: 'Metocean & acoustic telemetry buoy',
    region: 'North transect',
    readings: [
      { metric: 'Wind speed', value: '6.2 m/s' },
      { metric: 'Sea temp', value: '11.2 °C' },
    ],
    days: series({ [noteDayIndexes.highSwell]: 'degraded' }),
    map: { x: 81, y: 32 },
  }),
  buildStation({
    id: 'st-04',
    code: 'ST-04',
    name: 'Kelp Reach Mooring',
    role: 'Nearshore turbidity & current buoy',
    region: 'Coastal',
    readings: [
      { metric: 'Turbidity', value: '3.8 NTU' },
      { metric: 'Sea temp', value: '12.1 °C' },
    ],
    days: series({ [noteDayIndexes.relayStorm]: 'degraded' }),
    map: { x: 31, y: 52 },
  }),
  buildStation({
    id: 'st-05',
    code: 'ST-05',
    name: 'Brineglass Trench Buoy',
    role: 'Open-water wave & battery buoy',
    region: 'South shelf',
    readings: [
      { metric: 'Wave height', value: '1.8 m' },
      { metric: 'Sea temp', value: '11.0 °C' },
    ],
    days: series({ [noteDayIndexes.batteryIsolation]: 'outage' }),
    map: { x: 61, y: 58 },
  }),
  buildStation({
    id: 'st-06',
    code: 'ST-06',
    name: 'Salicorn Shoal Mooring',
    role: 'Salinity & surface drift mooring',
    region: 'South shelf',
    readings: [
      { metric: 'Surface current', value: '0.6 m/s' },
      { metric: 'Sea temp', value: '11.9 °C' },
    ],
    days: series({
      [noteDayIndexes.maintenance]: 'degraded',
      [noteDayIndexes.relayStorm]: 'degraded',
    }),
    map: { x: 79, y: 78 },
  }),
];

/** Screen-reader summary for one station's 90-day record. */
export function stationSummary(station: StationRecord): string {
  const notes = station.eventDays;
  const noteText =
    notes === 0 ? 'no event days' : notes === 1 ? 'one event day' : `${notes} event days`;
  const current = statusLabels[station.status].toLowerCase();
  return `${station.code} ${station.name}: ${station.uptime} mean sample transmission uptime over ${sampleWindow.days} days; ${noteText}; currently ${current}.`;
}

/* ------------------------------------------------------------------ */
/* Network aggregate (worst-of-stations per day)                       */
/* ------------------------------------------------------------------ */

// Aggregate day is the most severe station state for that calendar day, so
// exactly the four logged event days differ from 'operational'.
export const aggregateDays: DayStatus[] = Array.from({ length: DAY_COUNT }, (_, index) =>
  stations.reduce<DayStatus>((acc, station) => {
    const day = station.days[index];
    if (day === 'outage' || acc === 'outage') return 'outage';
    if (day === 'degraded') return 'degraded';
    return acc;
  }, 'operational'),
);

export const networkAggregateUptime = meanDailyUptime(aggregateDays);
export const networkEventDayCount = countEventDays(aggregateDays);
const transmittingNow = stations.filter((station) => station.status === 'operational').length;
const allTransmitting = transmittingNow === stations.length;
export const initialSelectedDay = Math.max(...eventDayIndexes);

/* ------------------------------------------------------------------ */
/* Brand & section copy                                                */
/* ------------------------------------------------------------------ */

export const brand = {
  name: 'Pelagic Array',
  service: 'open-water buoy telemetry network',
  collective: 'Helwick Marine Observatory',
  bay: 'Helwick Bay',
  supportEmail: 'watchdesk@example.com',
  docTitle: 'Pelagic Array — Buoy Telemetry Status',
  chartSubLabel: 'Helwick Bay'.split(' ')[0].toUpperCase() + ' BAY TELEMETRY · SAMPLE SNAPSHOT',
};

export const header = {
  nav: [
    { label: 'Network', href: '#network' },
    { label: 'Stations', href: '#stations' },
    { label: 'Log', href: '#log' },
    { label: 'Updates', href: '#updates' },
  ],
  statusPill: allTransmitting
    ? `All ${stations.length} buoys transmitting`
    : `${transmittingNow} of ${stations.length} buoys transmitting`,
};

export const hero = {
  eyebrow: 'Ocean observation status · Static demo snapshot',
  windowNote: `Fixed ${sampleWindow.days}-day sample window · ${sampleWindow.startLabel} – ${sampleWindow.endLabel}, ${sampleWindow.year}`,
  title: allTransmitting
    ? `All ${stations.length} buoys transmitting.`
    : `${transmittingNow} of ${stations.length} buoys transmitting.`,
  summary: `Sample telemetry health for ${brand.name}, a fictional ${brand.service} operated by the ${brand.collective} across six moorings in fictional ${brand.bay}. Every reading and daily state below is a committed sample snapshot, never a live feed.`,
  ctas: {
    primary: { label: 'Inspect station histories', href: '#stations' },
    secondary: { label: 'Read event log', href: '#log' },
  },
  meta: [
    `${transmittingNow} / ${stations.length} buoys transmitting`,
    `${networkEventDayCount} event days in window`,
    'Fictional coordinates',
  ],
  map: {
    eyebrow: 'Helwick Bay · Survey chart',
    title: 'Coastal buoy array & shore link',
    note: 'Select a buoy to inspect its sample readout.',
    shoreLabel: 'Shore relay HQ',
    disclaimer: 'Fictional chart · Not for navigation',
    readoutLabel: 'Selected station',
    viewCard: 'View card',
  },
};

export const healthPanel = {
  eyebrow: 'Network telemetry console',
  title: '90-day transmission record',
  headline: networkAggregateUptime,
  headlineLabel: '90-day aggregate transmission uptime',
  scrubberLabel: 'Inspect day in 90-day window',
  ruler: [dayLabel(0), 'Oct 1', 'Nov 1', sampleWindow.endLabel],
  footer: [
    `${sampleWindow.days} days sampled`,
    `${networkEventDayCount} event days`,
  ],
};

export const stationsSection = {
  id: 'stations',
  eyebrow: 'Mooring register',
  heading: 'Monitoring stations',
  intro: 'Six fixed-position sensor buoys reporting sample environmental readings and 90-day transmission histories. Filter by transect or compare daily ribbons.',
  allLabel: 'All',
  rangeLabel: { past: sampleWindow.startLabel, now: sampleWindow.endLabel },
  uptimeLabel: '90-day mean uptime',
  eventLabel: 'event days',
};

export const logSection = {
  id: 'log',
  eyebrow: 'Event archive',
  heading: 'Signal & maintenance log',
  intro: 'Four logged interruptions in the fixed 90-day window. Each event date matches its marked day in the aggregate heat-tape above.',
  filters: [
    { id: 'all', label: 'All' },
    { id: 'incident', label: 'Signal events' },
    { id: 'maintenance', label: 'Maintenance' },
  ] as const,
  kindLabels: {
    incident: 'Signal event',
    maintenance: 'Maintenance',
  } as Record<'incident' | 'maintenance', string>,
  viewTimeline: 'View response timeline',
  hideTimeline: 'Hide response timeline',
};

export const subscribeSection = {
  id: 'updates',
  eyebrow: 'Sample dispatch desk',
  heading: 'Preview array updates',
  intro: 'Try the notification form against fictional sample events. Validation runs in your browser only — nothing is sent or kept.',
  form: {
    channelLabel: 'Sample bulletin type',
    emailLabel: 'Email address',
    emailPlaceholder: 'observer@example.com',
    submit: 'Preview confirmation',
    note: 'Demo form only. No network request is made and nothing is written to browser storage.',
    confirmationTitle: 'Sample confirmation ready',
    confirmation:
      'This sample address was not stored or sent anywhere, and no network request was made. The confirmation exists only in this page’s current memory until you reset or leave.',
    reset: 'Reset form',
    channels: [
      { id: 'alerts', label: 'Incident alerts', detail: 'Signal loss and degraded-link bulletins' },
      { id: 'digest', label: 'Monthly array digest', detail: 'Sample monthly transmission roll-up' },
    ],
    errors: {
      emailRequired: 'Enter an email address to preview the confirmation.',
      emailInvalid: 'Enter a valid email address, such as observer@example.com.',
    },
  },
  method: {
    eyebrow: 'Methodology note',
    heading: 'How the sample numbers are computed',
    points: [
      {
        title: 'Fixed 90-day window',
        text: `Every series holds ${sampleWindow.days} daily values from ${sampleWindow.startLabel} to ${sampleWindow.endLabel}, ${sampleWindow.year}. Clock reads, randomness, and live feeds are never used.`,
      },
      {
        title: 'Worst-of-buoys daily state',
        text: 'A network day is Signal lost when any buoy lost signal, Degraded signal when at least one buoy degraded and none lost signal, and Transmitting otherwise.',
      },
      {
        title: 'Computed mean uptime',
        text: `Headline uptime is the arithmetic mean of the ${sampleWindow.days} daily sample availability values (100.00% on clear days, fixed percentages on event days), rounded to two decimals — currently ${networkAggregateUptime}.`,
      },
      {
        title: 'Sample figures, not an SLA',
        text: 'Buoys, sea coordinates, bathymetry, and uptime figures are fictional demonstration data and do not describe a real monitoring service.',
      },
    ],
  },
  supportLine: 'Sample watchdesk contact',
};

export const footer = {
  wordmark: 'Pelagic Array',
  tagline: `${brand.name} · Fictional buoy telemetry demo`,
  snapshotNote: `Data is a static ${sampleWindow.days}-day sample snapshot · ${brand.collective} (fictional)`,
  links: [
    { label: 'Network', href: '#network' },
    { label: 'Stations', href: '#stations' },
    { label: 'Log', href: '#log' },
    { label: 'Updates', href: '#updates' },
  ],
  externalLinks: [{ label: 'Ocean observing reference (IANA example)', href: 'https://example.org' }],
};

/* ------------------------------------------------------------------ */
/* Event log (newest first; aligned 1:1 with noteDayIndexes)            */
/* ------------------------------------------------------------------ */

export interface IncidentUpdate {
  time: string;
  state: string;
  text: string;
}

export interface IncidentRecord {
  id: string;
  kind: 'incident' | 'maintenance';
  badge: string;
  dayIndex: number;
  status: DayStatus;
  title: string;
  shortTitle: string;
  summary: string;
  date: string;
  isoDate: string;
  year: number;
  duration: string;
  durationNote: string;
  stationScope: string;
  updates: IncidentUpdate[];
}

type IncidentSeed = Omit<IncidentRecord, 'date' | 'isoDate' | 'year'>;

function buildIncident(seed: IncidentSeed): IncidentRecord {
  return {
    ...seed,
    date: dayLabel(seed.dayIndex),
    isoDate: dayISO(seed.dayIndex),
    year: WINDOW_YEAR,
  };
}

// Newest first; the first entry starts expanded. Dates derive from each
// event's day index so the log and the 90-day heat-tape always agree.
export const incidents: IncidentRecord[] = [
  buildIncident({
    id: 'shore-relay-reconnect-storm',
    kind: 'incident',
    badge: 'Resolved',
    dayIndex: noteDayIndexes.relayStorm,
    status: 'degraded',
    title: 'Shore relay reconnect storm',
    shortTitle: 'Relay reconnect storm',
    summary: 'Shore relay HQ cycled modem sessions under a sticky carrier NAT binding, causing burst packet retries on two buoys while local sensor logging continued uninterrupted.',
    duration: '42 min',
    durationNote: '42 min modem reconnect loops',
    stationScope: 'ST-04 · ST-06',
    updates: [
      {
        time: '09:12',
        state: 'Investigating',
        text: 'Packet acknowledgement gaps appear on ST-04 and ST-06 while raw samples keep buffering in each buoy’s onboard logger.',
      },
      {
        time: '09:27',
        state: 'Identified',
        text: 'The shore relay cellular modem is renegotiating its data session every 55 seconds after a carrier-side NAT table reset.',
      },
      {
        time: '09:39',
        state: 'Monitoring',
        text: 'A static keep-alive interval is pushed to the shore modem; delayed burst packets begin draining in order from both buoy buffers.',
      },
      {
        time: '09:54',
        state: 'Resolved',
        text: 'Session holds steady past the reconnect threshold and all buffered samples are backfilled. Day transmission sample reads 97.08%.',
      },
    ],
  }),
  buildIncident({
    id: 'high-swell-packet-loss',
    kind: 'incident',
    badge: 'Resolved',
    dayIndex: noteDayIndexes.highSwell,
    status: 'degraded',
    title: 'High-swell packet loss on northern moorings',
    shortTitle: 'High-swell packet loss',
    summary: 'Wave heights above 4.5 m on the northern transect interrupted line-of-sight radio bursts between ST-02, ST-03, and the shore antenna. No sensor memory was lost.',
    duration: '38 min',
    durationNote: '38 min intermittent burst retries',
    stationScope: 'ST-02 · ST-03',
    updates: [
      {
        time: '14:05',
        state: 'Investigating',
        text: 'Northern moorings report missed scheduled bursts during 6-minute swell peaks; beacons still answer shore ping polls between crests.',
      },
      {
        time: '14:18',
        state: 'Identified',
        text: 'Steep wave faces briefly shadow the low-gain telemetry whip on ST-02 and ST-03 along the grazing shore path.',
      },
      {
        time: '14:31',
        state: 'Monitoring',
        text: 'Burst scheduler switches to swell-trough transmit windows so packets leave at wave troughs instead of fixed wall-clock ticks.',
      },
      {
        time: '14:43',
        state: 'Resolved',
        text: 'Trough-aligned bursts clear the backlog and packet acknowledgement returns above 99%. Day transmission sample reads 97.36%.',
      },
    ],
  }),
  buildIncident({
    id: 'st05-battery-isolation-fault',
    kind: 'incident',
    badge: 'Resolved',
    dayIndex: noteDayIndexes.batteryIsolation,
    status: 'outage',
    title: 'ST-05 wave buoy battery isolation fault',
    shortTitle: 'ST-05 battery isolation',
    summary: 'Salt moisture tripped a ground-fault isolator inside ST-05’s primary battery bay, cutting telemetry power until the buoy switched to its sealed backup pack.',
    duration: '1 hr 12 min',
    durationNote: '72 min telemetry gap · backup engaged',
    stationScope: 'ST-05',
    updates: [
      {
        time: '06:48',
        state: 'Investigating',
        text: 'Shore relay misses three consecutive scheduled broadcasts from ST-05; neighboring buoys report normal signal and sea state.',
      },
      {
        time: '07:15',
        state: 'Identified',
        text: 'Onboard fault log replayed over the low-power beacon indicates the primary battery isolation relay opened after a moisture alarm.',
      },
      {
        time: '07:42',
        state: 'Monitoring',
        text: 'Automatic changeover to the sealed backup lithium pack restores telemetry power and resumes compressed wave observations.',
      },
      {
        time: '08:00',
        state: 'Resolved',
        text: 'Full-rate transmissions hold for four consecutive cycles. Field service is booked to dry and reseal the primary bay. Day sample uptime is 95.00%.',
      },
    ],
  }),
  buildIncident({
    id: 'shore-link-firmware-window',
    kind: 'maintenance',
    badge: 'Completed',
    dayIndex: noteDayIndexes.maintenance,
    status: 'degraded',
    title: 'Scheduled shore-link firmware window',
    shortTitle: 'Shore-link firmware',
    summary: 'Planned antenna controller firmware update at Shore relay HQ switched north-shore traffic to the backup directional link for one 20-minute window.',
    duration: '20 min',
    durationNote: '20 min buffered sampling',
    stationScope: 'ST-01 · ST-02 · ST-06',
    updates: [
      {
        time: '21:55',
        state: 'Scheduled',
        text: 'Notice posted for the 22:00–22:20 UTC antenna switchover. Buoys continue sampling and store observations locally during the window.',
      },
      {
        time: '22:00',
        state: 'In progress',
        text: 'Primary sector antenna enters firmware update mode and coastal buoys hand over to the backup directional relay.',
      },
      {
        time: '22:12',
        state: 'Monitoring',
        text: 'Link budget checks pass on the restored primary antenna; queued bursts begin draining alongside live transmissions.',
      },
      {
        time: '22:20',
        state: 'Completed',
        text: 'All scheduled links return to normal routing and every buffered sample uploads intact. Day transmission sample reads 98.61%.',
      },
    ],
  }),
];
