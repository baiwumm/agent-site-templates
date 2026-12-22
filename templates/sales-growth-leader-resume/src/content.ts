// Every visible string, figure and link of the resume lives here, keyed by section, so the
// document can be re-pointed at another person without touching a component.
// `**text**` inside a bullet marks a bold figure; the Markdown CV export passes it through.
//
// The person, employers, schools, advisory companies and every number below are fictional.

export type Mode = 'portfolio' | 'ats';
export type TrackId = 'enterprise-outbound' | 'plg-expansion' | 'channel-alliances' | 'revops';

export interface Role {
  id: string;
  company: string;
  title: string;
  summary: string;
  /** Relative tenure only — never calendar years. */
  tenure: string;
  region: string;
  tracks: TrackId[];
  lead: string;
  bullets: string[];
  playbook: {
    name: string;
    dealSize: string;
    championStrategy: string;
    expansionMotion: string;
    outcome: string;
  };
}

export interface Content {
  meta: {
    title: string;
    description: string;
  };
  toolbar: {
    modeLabel: string;
    modes: { id: Mode; label: string }[];
    actionsLabel: string;
    actions: {
      copyEmail: string;
      copyCv: string;
      print: string;
      copied: string;
      copiedEmail: string;
      copiedCv: string;
      copyFailed: string;
    };
    filterLabel: string;
    tracks: { id: 'all' | TrackId; label: string }[];
    atsHint: string;
  };
  masthead: {
    eyebrow: string;
    name: string;
    headline: string;
    location: string;
    email: string;
    summaryHeading: string;
    summary: [string, string];
  };
  scoreboard: {
    ariaLabel: string;
    arr: {
      from: string;
      to: string;
      suffix: string;
      label: string;
      caption: string;
      /** ARR in $M, one value per quarter of the current tenure. */
      series: number[];
      startLabel: string;
      endLabel: string;
    };
    quotaMetric: { label: string; note: string };
    metrics: { value: string; label: string; note: string }[];
  };
  quota: {
    title: string;
    versus: string;
    averagePrefix: string;
    aboveTarget: string;
    seriesLabel: string;
    targetLabel: string;
    /** 100 = exactly on quota. */
    target: number;
    quarters: { label: string; value: number }[];
    chartDescription: string;
    tableCaption: string;
    tableHead: string[];
    deltaAbove: string;
    deltaBelow: string;
    readoutIdle: string;
    readout: string;
  };
  experience: {
    index: string;
    title: string;
    showingAll: string;
    showingSome: string;
    tracksLabel: string;
    playbookToggle: string;
    playbook: {
      kicker: string;
      dealSize: string;
      championStrategy: string;
      expansionMotion: string;
      outcome: string;
    };
    roles: Role[];
  };
  credentials: {
    index: string;
    title: string;
    competenciesHeading: string;
    competencies: { name: string; detail: string }[];
    advisoryHeading: string;
    advisory: { role: string; org: string; tenure: string; detail: string }[];
    educationHeading: string;
    education: { degree: string; school: string; detail: string };
  };
  footer: {
    line: string;
    credit: { label: string; href: string };
  };
  skipLink: string;
}

export const content: Content = {
  meta: {
    title: 'Priya Raghavan — VP of Revenue · Sales & Growth Leader Resume',
    description:
      'Dual-mode executive resume: an interactive revenue portfolio with quota and ARR exhibits, plus an ATS-safe single-column print layout.',
  },

  toolbar: {
    modeLabel: 'View mode',
    modes: [
      { id: 'portfolio', label: 'Executive Portfolio Mode' },
      { id: 'ats', label: 'ATS-Safe Print Mode' },
    ],
    actionsLabel: 'Quick actions',
    actions: {
      copyEmail: 'Copy Email',
      copyCv: 'Copy Markdown CV',
      print: 'Print / Export PDF',
      copied: 'Copied',
      copiedEmail: 'Email address copied to the clipboard.',
      copiedCv: 'Markdown CV copied to the clipboard.',
      copyFailed: 'Copying was blocked by the browser — select the text instead.',
    },
    filterLabel: 'Filter roles by GTM track',
    tracks: [
      { id: 'all', label: 'All' },
      { id: 'enterprise-outbound', label: 'Enterprise Outbound' },
      { id: 'plg-expansion', label: 'PLG Expansion' },
      { id: 'channel-alliances', label: 'Channel & Alliances' },
      { id: 'revops', label: 'RevOps' },
    ],
    atsHint: 'Single-column ATS layout · filters, charts and deal drawers are hidden',
  },

  masthead: {
    eyebrow: 'Executive Resume',
    name: 'Priya Raghavan',
    headline: 'VP of Revenue · Usage-Based SaaS & Enterprise Expansion',
    location: 'Austin, TX · Americas & EMEA',
    email: 'priya.raghavan@example.com',
    summaryHeading: 'Executive Summary',
    summary: [
      'Commercial leader in usage-based infrastructure software. Took Sableforth Systems from $9M to $47M ARR over four years by moving self-serve developer accounts into negotiated enterprise contracts, and now runs a 36-person revenue org across three regions.',
      'Has beaten plan in eight consecutive quarters (142% on average) while holding net dollar retention at 121%. Known for a pipeline review built on MEDDPICC evidence and a forecast the board can budget against.',
    ],
  },

  scoreboard: {
    ariaLabel: 'Commercial scoreboard',
    arr: {
      from: '$9M',
      to: '$47M',
      suffix: 'ARR',
      label: 'ARR scaled, current tenure',
      caption: '16 consecutive quarters of growth',
      series: [9, 11.2, 13.8, 16.9, 20.4, 24.1, 27.6, 30.9, 33.8, 36.4, 38.9, 41, 43, 44.6, 45.9, 47],
      startLabel: 'Q1 · $9M',
      endLabel: 'Q16 · $47M',
    },
    quotaMetric: { label: '8-Quarter Quota Avg', note: '8 of 8 quarters above target' },
    metrics: [
      { value: '121%', label: 'Net Dollar Retention', note: 'Enterprise cohort, trailing four quarters' },
      { value: '36-Person', label: 'Global GTM Org', note: 'Sales, solutions engineering, partnerships and RevOps' },
    ],
  },

  quota: {
    title: '8-Quarter Quota Attainment',
    versus: 'vs. 100% target',
    averagePrefix: 'Avg',
    aboveTarget: '8 of 8 above target',
    seriesLabel: 'Quarterly attainment',
    targetLabel: '100% target',
    target: 100,
    quarters: [
      { label: 'Q1', value: 119 },
      { label: 'Q2', value: 127 },
      { label: 'Q3', value: 134 },
      { label: 'Q4', value: 140 },
      { label: 'Q5', value: 146 },
      { label: 'Q6', value: 151 },
      { label: 'Q7', value: 156 },
      { label: 'Q8', value: 163 },
    ],
    chartDescription:
      'Bar chart of quota attainment for eight consecutive quarters against a 100% target line. Every bar clears the target; the full figures are in the table that follows.',
    tableCaption: 'Quota attainment against a 100% target, eight consecutive quarters',
    tableHead: ['Quarter', 'Attainment', 'Vs. target'],
    deltaAbove: 'pts above',
    deltaBelow: 'pts below',
    readoutIdle: 'Hover or focus a bar for the quarter detail.',
    readout: '{quarter} · {value}% of quota · {delta}',
  },

  experience: {
    index: '01',
    title: 'Leadership Experience',
    showingAll: 'Showing all {count} roles',
    showingSome: 'Showing {shown} of {count} roles',
    tracksLabel: 'GTM tracks',
    playbookToggle: 'Inspect Flagship Deal Playbook',
    playbook: {
      kicker: 'Flagship deal playbook',
      dealSize: 'Deal size',
      championStrategy: 'Champion strategy',
      expansionMotion: 'Expansion motion',
      outcome: 'Outcome',
    },
    roles: [
      {
        id: 'sableforth',
        company: 'Sableforth Systems',
        title: 'VP of Revenue',
        summary: 'Usage metering and billing infrastructure for B2B software teams',
        tenure: 'Present · 4 yrs',
        region: 'Global · Enterprise & Mid-Market',
        tracks: ['enterprise-outbound', 'plg-expansion', 'revops'],
        lead: 'P&L owner for worldwide revenue at a usage-metering and billing platform bought by CFOs and product leaders.',
        bullets: [
          'Took ARR from **$9M to $47M** in four years; **61** self-serve developer accounts became enterprise contracts at a **$310K** median first-year ACV.',
          'Made product usage the first qualification signal — teams crossing a metering threshold enter a named expansion path and now generate **41% of new ARR** at two-thirds the acquisition cost of outbound.',
          'Replaced rep-reported pipeline with a stage-weighted commit reviewed against MEDDPICC evidence, moving forecast accuracy from **71% to 94%** and pulling the median enterprise cycle down from **118 to 71 days**.',
          'Scaled the org from **9 to 36** people across sales, solutions engineering, partnerships and RevOps; **7 of 11** team leads came up through internal promotion.',
        ],
        playbook: {
          name: 'National payments processor',
          dealSize:
            '$3.1M TCV over three years — usage metering for 11 product lines, about 1.4 billion rated events a month.',
          championStrategy:
            'The VP of Platform ran a paid pilot on one product line, then used the per-event cost gap against the incumbent to make the CFO’s case.',
          expansionMotion:
            'Landed on a single product line at $420K. A quarterly usage review, tied to the customer’s own margin plan, carried the account to all 11 lines within 14 months.',
          outcome: 'Expanded 7.4× from land and became the reference account for the next four financial-services deals.',
        },
      },
      {
        id: 'wexcombe',
        company: 'Wexcombe Software',
        title: 'Director of Enterprise Sales',
        summary: 'Developer-first integration platform sold to CTOs',
        tenure: 'Prior · 3 yrs',
        region: 'EMEA & North America',
        tracks: ['enterprise-outbound', 'channel-alliances', 'revops'],
        lead: 'Stood up the enterprise motion for an integration platform that had only ever sold bottom-up.',
        bullets: [
          'Hired the first **12** enterprise sellers and took the segment from **$3M to $19M** in ARR, with **68%** of bookings signed on two- or three-year terms.',
          'Closed the company’s first **seven-figure** contract and put **8 of 12** reps at or above quota in the final year.',
          'Brought on the first **six** systems-integrator and cloud-marketplace partners; partner-sourced pipeline reached **a quarter** of the enterprise number within two quarters.',
          'Made a mutual action plan an exit criterion from stage three and added a 90-day success handoff; early churn on enterprise accounts fell **from 9% to 4%**.',
        ],
        playbook: {
          name: 'Pan-European grocery retailer',
          dealSize: '$1.2M TCV over three years — 38 integrations live across six country teams.',
          championStrategy:
            'A paid architecture workshop with the customer’s security group replaced a stalled RFP and gave the Head of Integration Architecture a cost model to carry to the CTO.',
          expansionMotion:
            'Landed in two countries. After the first cut integration build time by 44%, the remaining four adopted the platform and the renewal was signed nine months early at 1.6× land.',
          outcome: 'Became the reference account for retail across EMEA.',
        },
      },
      {
        id: 'rookmoor',
        company: 'Rookmoor Labs',
        title: 'Enterprise Account Executive',
        summary: 'Cloud cost allocation for engineering leaders',
        tenure: 'Prior · 2 yrs',
        region: 'North America',
        tracks: ['enterprise-outbound', 'plg-expansion'],
        lead: 'Individual quota for cloud cost-allocation software sold to VP Engineering and FinOps buyers.',
        bullets: [
          'Closed at **135%** of quota on average across eight quarters — **second of 20** reps — with a **$1.9M** new-ARR book in the final year.',
          'Opened **31** company-wide agreements out of self-serve tenants by offering a shared-cost review once a team passed **55 engineers**; those accounts expanded at **2.5×** the new-logo rate.',
          'Shortened the median cycle from **83 to 47 days** by selling a paid cost-allocation assessment in place of a first demo.',
        ],
        playbook: {
          name: 'North American logistics network',
          dealSize: '$740K TCV over two years — cost allocation for 2,300 engineers across nine business units.',
          championStrategy:
            'The FinOps lead used the paid assessment to expose a 12% unbilled spend gap, which turned a skeptical CFO into the economic buyer.',
          expansionMotion:
            'Started with three business units and tied each expansion to the customer’s monthly showback meeting; six more units joined inside a year.',
          outcome: 'Renewed at 1.8× land and introduced two peer logistics accounts.',
        },
      },
    ],
  },

  credentials: {
    index: '02',
    title: 'GTM Methodologies, Advisory & Education',
    competenciesHeading: 'Core Competencies',
    competencies: [
      { name: 'MEDDPICC Enterprise Qualification', detail: 'Exit evidence checked at every stage; 94% forecast accuracy.' },
      { name: 'Multi-Year Value Contracting', detail: 'Two- and three-year terms on 68% of enterprise bookings.' },
      { name: 'PLG-to-Enterprise Motion', detail: 'Usage signals route self-serve teams into a named expansion path.' },
      { name: 'Board Pipeline Forecasting', detail: 'Stage-weighted commit with best-case and coverage views by segment.' },
    ],
    advisoryHeading: 'Startup GTM Advisory Roles',
    advisory: [
      {
        role: 'Go-to-Market Advisor',
        org: 'Marlingside',
        tenure: 'Present · 2 yrs',
        detail:
          'Open-core infrastructure-as-code review tool, Series A. Rewrote the pricing ladder from per-repo to per-pipeline and joins the founder on any deal above $150K.',
      },
      {
        role: 'Revenue Advisor',
        org: 'Nettlebrook',
        tenure: 'Prior · 3 yrs',
        detail: 'Usage-based pricing analytics, Series A. Built the first forecast cadence and a monthly deal clinic for the founding sellers.',
      },
      {
        role: 'Advisory Board Member',
        org: 'Vanebrook Freight',
        tenure: 'Prior · 1 yr',
        detail:
          'Operating software for freight forwarders, Series B. Pushed for a mid-market segment split and named-account coverage before the EMEA launch.',
      },
    ],
    educationHeading: 'Education',
    education: {
      degree: 'B.A. Economics',
      school: 'Kilnworth University',
      detail: 'Focus on pricing strategy, industrial organization and negotiation.',
    },
  },

  footer: {
    line: 'Priya Raghavan · Austin, TX · priya.raghavan@example.com',
    credit: {
      label: 'Template by VibeFather',
      href: 'https://vibefather.ai/t/sales-growth-leader-resume',
    },
  },

  skipLink: 'Skip to the resume',
};

/** Label of a GTM track id, shared by the filter pills and the role tags. */
export function trackLabel(id: 'all' | TrackId): string {
  return content.toolbar.tracks.find((track) => track.id === id)?.label ?? id;
}

/** Mean attainment across the plotted quarters, rounded to a whole percent. */
export function quotaAverage(): number {
  const { quarters } = content.quota;
  return Math.round(quarters.reduce((sum, quarter) => sum + quarter.value, 0) / quarters.length);
}
