// Single source of truth for every string, record, and sample series in the
// Fernline status demo. Rebrand the page by editing this file only: swap the
// brand block, rewrite the component records, incident narratives, and the
// 90-day series, and the layout, record counts, and interaction model hold.

export type DayStatus = 'operational' | 'degraded' | 'outage';

/* ------------------------------------------------------------------ */
/* Sample window                                                       */
/* ------------------------------------------------------------------ */

// Fixed 90-day sample window (Sep 14 – Dec 12), ordered oldest to newest.
// Nothing here reads the clock: the whole page is one static snapshot.
const DAY_COUNT = 90;
const WINDOW_START_ISO = '2026-09-14';
const WINDOW_END_ISO = '2026-12-12';
const WINDOW_YEAR = 2026;

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

const windowStart = new Date(`${WINDOW_START_ISO}T00:00:00Z`).getTime();

export const sampleWindow = {
  startISO: WINDOW_START_ISO,
  endISO: WINDOW_END_ISO,
  year: WINDOW_YEAR,
  startLabel: 'Sep 14',
  endLabel: 'Dec 12',
  days: DAY_COUNT,
};

/** "Sep 14" style label for a zero-based day index inside the window. */
export function dayLabel(index: number): string {
  const date = new Date(windowStart + index * 86_400_000);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

/* ------------------------------------------------------------------ */
/* Day series                                                          */
/* ------------------------------------------------------------------ */

// Every series is committed as a fixed 90-entry array. Overrides are plain
// literal indexes — no randomness, no Date.now(), no remote data anywhere.
function series(overrides: Record<number, DayStatus>): DayStatus[] {
  return Array.from({ length: DAY_COUNT }, (_, index) => overrides[index] ?? 'operational');
}

// Zero-based indexes of the four interrupted days, matching the incident
// dates below: Sep 30, Oct 14, Oct 27, Nov 3.
export const noteDayIndexes = { maintenance: 16, outage: 30, searchSlow: 43, widgetLoops: 50 } as const;

// Daily sample uptime shown in tooltips for the interrupted days; every
// other day reads 100.00%.
export const dayUptimeNotes: Record<number, string> = {
  [noteDayIndexes.maintenance]: '98.61%', // 20 min paused automation runs
  [noteDayIndexes.outage]: '95.00%', // 1 hr 12 min delivery outage
  [noteDayIndexes.searchSlow]: '97.36%', // 38 min slow search
  [noteDayIndexes.widgetLoops]: '97.08%', // 42 min reconnect loops
};

export const statusLabels: Record<DayStatus, string> = {
  operational: 'Operational',
  degraded: 'Degraded',
  outage: 'Outage',
};

/** Sample uptime string for one day of a series. */
export function dayUptime(status: DayStatus, index: number): string {
  return status === 'operational' ? '100.00%' : (dayUptimeNotes[index] ?? '99.99%');
}

/* ------------------------------------------------------------------ */
/* Brand                                                               */
/* ------------------------------------------------------------------ */

export const brand = {
  name: 'Fernline',
  service: 'customer support platform',
  audience: 'support and success teams',
  supportEmail: 'status@fernline.example',
  docTitle: 'Fernline Service Status',
};

export const header = {
  wordmark: 'Fernline status',
  nav: [
    { label: 'Components', href: '#components' },
    { label: 'Incidents', href: '#incidents' },
    { label: 'Subscribe', href: '#subscribe' },
  ],
  statusPill: 'All systems operational',
};

export const hero = {
  eyebrow: 'Sample status · snapshot refreshed 2 min ago',
  title: 'All systems operational',
  summary:
    'The latest sample health for Fernline, a customer support platform that support and success teams rely on every day.',
  ctas: {
    primary: { label: 'View component history', href: '#components' },
    secondary: { label: 'Get incident updates', href: '#subscribe' },
  },
  meta: ['6 / 6 components available', '0 active incidents'],
};

export const healthPanel = {
  title: '90-day platform health',
  headline: '99.98%',
  headlineLabel: 'aggregate uptime',
  footer: ['90 days monitored', '4 days with notes'],
};

export const componentsSection = {
  id: 'components',
  heading: 'Components',
  intro: 'Right-now state for each part of Fernline, shown against the last 90 days of fixed sample history.',
  rangeLabel: { past: '90 days ago', now: 'Today' },
  uptimeColumnLabel: '90-day uptime',
};

export const incidentsSection = {
  id: 'incidents',
  heading: 'Incident history',
  intro: 'A plain record of what broke, what we changed, and when service recovered.',
  filters: [
    { id: 'all', label: 'All' },
    { id: 'incident', label: 'Incidents' },
    { id: 'maintenance', label: 'Maintenance' },
  ] as const,
};

export const subscribeSection = {
  id: 'subscribe',
  eyebrow: 'Status notifications',
  heading: 'Know when something changes.',
  intro: 'Pick the sample updates you would receive from Fernline if this page were watching a live service.',
  form: {
    emailLabel: 'Work email',
    emailPlaceholder: 'you@company.com',
    submit: 'Subscribe to updates',
    saved: 'Preferences saved locally',
    options: [
      { id: 'incidents', label: 'Incident updates' },
      { id: 'maintenance', label: 'Maintenance notices' },
    ],
    note: 'Demo form only. Your address is not transmitted or stored.',
    confirmation: 'Demo subscription confirmed for this session. No email was sent.',
    reset: 'Reset preferences',
    errors: {
      emailRequired: 'Enter an email address so the sample knows where updates would go.',
      emailInvalid: 'That does not look like a valid email address.',
      optionRequired: 'Choose at least one update type.',
    },
  },
  supportLine: 'Questions about service health?',
};

export const footer = {
  wordmark: 'Fernline status',
  tagline: 'Operational communication for support and success teams.',
  disclaimer: 'All service names, metrics, and incidents on this page are fictional sample data.',
  links: [
    { label: 'Components', href: './index.html#components' },
    { label: 'Incidents', href: './index.html#incidents' },
    { label: 'Subscribe', href: './index.html#subscribe' },
  ],
  credit: { label: 'Template by VibeFather', href: 'https://vibefather.ai/t/service-status-page' },
};

/* ------------------------------------------------------------------ */
/* Components                                                          */
/* ------------------------------------------------------------------ */

export interface ComponentRecord {
  name: string;
  description: string;
  uptime: string;
  days: DayStatus[];
}

export const components: ComponentRecord[] = [
  {
    name: 'Console',
    description: 'Agent workspace and conversation console',
    uptime: '100.00%',
    days: series({}),
  },
  {
    name: 'Live chat widget',
    description: 'Embeddable visitor chat for your website',
    uptime: '99.98%',
    days: series({ [noteDayIndexes.widgetLoops]: 'degraded' }),
  },
  {
    name: 'Inbox API',
    description: 'Conversations, tickets, and assignment endpoints',
    uptime: '100.00%',
    days: series({}),
  },
  {
    name: 'Automation flows',
    description: 'Routing rules, macros, and scheduled triggers',
    uptime: '99.96%',
    days: series({ [noteDayIndexes.maintenance]: 'degraded' }),
  },
  {
    name: 'Outbound email',
    description: 'Customer notifications and reply delivery',
    uptime: '99.94%',
    days: series({ [noteDayIndexes.outage]: 'outage' }),
  },
  {
    name: 'Search and reporting',
    description: 'Full-text search and saved reports',
    uptime: '99.97%',
    days: series({ [noteDayIndexes.searchSlow]: 'degraded' }),
  },
];

// Aggregate series: a day is degraded/outage when any component was. With
// this dataset that yields exactly the four interrupted days above.
export const aggregateDays: DayStatus[] = Array.from({ length: DAY_COUNT }, (_, index) => {
  const worst = components.reduce<DayStatus>(
    (acc, record) => {
      const day = record.days[index];
      if (day === 'outage' || acc === 'outage') return 'outage';
      if (day === 'degraded') return 'degraded';
      return acc;
    },
    'operational',
  );
  return worst;
});

/** Screen-reader summary for one component row. */
export function componentSummary(record: ComponentRecord): string {
  const notes = record.days.filter((day) => day !== 'operational').length;
  const noteText =
    notes === 0 ? 'no interrupted days' : notes === 1 ? 'one interrupted day' : `${notes} interrupted days`;
  return `${record.name}: ${record.uptime.replaceAll('%', ' percent')} uptime over 90 days; ${noteText}; currently operational.`;
}

/* ------------------------------------------------------------------ */
/* Incidents                                                           */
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
  title: string;
  date: string;
  duration: string;
  component: string;
  updates: IncidentUpdate[];
}

// Newest first; the first entry starts open.
export const incidents: IncidentRecord[] = [
  {
    id: 'chat-widget-reconnect-loops',
    kind: 'incident',
    badge: 'Resolved',
    title: 'Chat widget reconnect loops',
    date: 'Nov 3',
    duration: '42 min',
    component: 'Live chat widget',
    updates: [
      {
        time: '10:04',
        state: 'Investigating',
        text: 'We are investigating repeated reconnect loops for visitors using the chat widget on some sites.',
      },
      {
        time: '10:21',
        state: 'Identified',
        text: 'A socket keep-alive timeout from the morning release is cycling connections; the change is being rolled back.',
      },
      {
        time: '10:46',
        state: 'Resolved',
        text: 'The rollback is complete. Widget sessions are stable again and conversations that dropped mid-chat are queued in the inbox.',
      },
    ],
  },
  {
    id: 'eu-search-latency',
    kind: 'incident',
    badge: 'Resolved',
    title: 'Slow search for EU workspaces',
    date: 'Oct 27',
    duration: '38 min',
    component: 'Search and reporting',
    updates: [
      {
        time: '14:07',
        state: 'Investigating',
        text: 'Ticket search and saved reports are responding slowly for workspaces hosted in the EU region.',
      },
      {
        time: '14:26',
        state: 'Identified',
        text: 'An index rebalance left one search node overloaded; queries are moving to standby capacity.',
      },
      {
        time: '14:45',
        state: 'Resolved',
        text: 'Search latency has recovered. The overloaded node stays drained for inspection until it is rebuilt.',
      },
    ],
  },
  {
    id: 'outbound-email-delays',
    kind: 'incident',
    badge: 'Resolved',
    title: 'Outbound notification delays',
    date: 'Oct 14',
    duration: '1 hr 12 min',
    component: 'Outbound email',
    updates: [
      {
        time: '08:52',
        state: 'Investigating',
        text: 'Customer notification emails are queuing longer than usual. In-app notifications and the inbox are unaffected.',
      },
      {
        time: '09:31',
        state: 'Monitoring',
        text: 'An hourly sending limit with our delivery partner was hit; queued messages are replaying in controlled batches.',
      },
      {
        time: '10:04',
        state: 'Resolved',
        text: 'The replay is complete. Notification delivery times are back to normal and the backlog is clear.',
      },
    ],
  },
  {
    id: 'ticket-store-maintenance',
    kind: 'maintenance',
    badge: 'Completed',
    title: 'Scheduled ticket store maintenance',
    date: 'Sep 30',
    duration: '20 min',
    component: 'Automation flows',
    updates: [
      {
        time: '21:55',
        state: 'Scheduled',
        text: 'Maintenance begins at 22:00. Automation runs and scheduled triggers may pause briefly while conversations keep flowing.',
      },
      {
        time: '22:00',
        state: 'In progress',
        text: 'The ticket store upgrade is running. Queued automation work is paused; live conversations are unaffected.',
      },
      {
        time: '22:20',
        state: 'Completed',
        text: 'Maintenance finished ahead of schedule. Paused automations have resumed and no queued work was lost.',
      },
    ],
  },
];
