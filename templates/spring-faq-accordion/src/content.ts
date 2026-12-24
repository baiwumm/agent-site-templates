import type { FaqCopy, FaqItem } from './types/faq';

const items: FaqItem[] = [
  {
    id: 'faq-1',
    indexLabel: '01',
    categoryTag: 'Billing',
    question: 'How does seat-based billing handle seasonal team changes?',
    answer:
      'Vellum Cloud meters seats by the day, so a contractor who joins for three weeks appears on the invoice for those days only. Remove a seat and the unused balance is credited on the next statement. Admins can set a usage notice and a hard ceiling that pauses metered work until they approve more.',
    keywords: [
      'seat billing',
      'seasonal teams',
      'contractor',
      'proration',
      'credit',
      'usage notice',
      'spending ceiling',
      'overages',
    ],
  },
  {
    id: 'faq-2',
    indexLabel: '02',
    categoryTag: 'Access',
    question: 'Can we enforce SSO and role-scoped review approvals?',
    answer:
      'Yes. Vellum Cloud supports SAML 2.0 and OIDC single sign-on, and admins can make SSO mandatory for every role. Review approvals can be scoped to a team, a client folder, or a single campaign, with a second approver required for sensitive changes. SCIM keeps membership aligned with your identity provider and removes access when a role closes.',
    keywords: [
      'single sign-on',
      'sso',
      'saml',
      'oidc',
      'scim',
      'roles',
      'permissions',
      'review approvals',
      'rbac',
    ],
  },
  {
    id: 'faq-3',
    indexLabel: '03',
    categoryTag: 'Export',
    question: 'How clean is full workspace export if we ever migrate?',
    answer:
      'A full export arrives as one archive: original files, folder hierarchy, comments, approval history, and a JSON manifest with stable IDs. Markdown and CSV copies are included for plain-text portability. Large workspaces are prepared in the background, and the download link stays valid for seven days. Nothing is locked inside a proprietary container.',
    keywords: [
      'data export',
      'migration',
      'portability',
      'workspace backup',
      'json manifest',
      'csv',
      'markdown',
      'download',
      'offboarding',
    ],
  },
  {
    id: 'faq-4',
    indexLabel: '04',
    categoryTag: 'Publishing',
    question: 'Do staging previews support password gates and custom domains?',
    answer:
      'Every preview branch gets its own shareable address with an optional passphrase and expiry. You can attach a custom preview domain, limit access to a client’s email domain, and promote the exact reviewed build into a numbered production release. Rolling back moves the live pointer to an earlier release without a rebuild or rewrite.',
    keywords: [
      'staging',
      'preview',
      'password gate',
      'passphrase',
      'custom domain',
      'versioned publish',
      'rollback',
      'release',
      'environments',
    ],
  },
  {
    id: 'faq-5',
    indexLabel: '05',
    categoryTag: 'Support',
    question: 'What uptime guarantee and direct support response do we receive?',
    answer:
      'Every Vellum Cloud workspace carries a 99.9% monthly uptime commitment, backed by service credits tied to the affected billing period. A severity-one incident brings an on-call engineer into the thread within 15 minutes, with written updates every 30 minutes until service is restored. For anything else, write to hello@vellumcloud.example; routine replies arrive within one business day.',
    keywords: [
      'uptime',
      'sla',
      'support',
      'response time',
      'service credits',
      'incident',
      'on-call',
      'email',
    ],
  },
];

const copy: FaqCopy = {
  heading: 'Frequently Asked Questions',
  subheading: 'Pricing clarity, workspace permissions, and data portability',
  filterPlaceholder: 'Filter questions...',
  filterLabel: 'Filter frequently asked questions',
  clearFilterLabel: 'Clear filter',
  emptyTitle: 'No matching questions',
  emptyBody: 'Try a shorter phrase, or clear the filter to read all five questions again.',
  emptyAction: 'Clear filter',
  expandAll: 'Expand All',
  collapseAll: 'Collapse All',
  expandOne: 'Expand',
  collapseOne: 'Collapse',
  singleModeHint: 'Expand All is unavailable in single-open mode.',
  countTemplate: '{open} of {total} open',
  noMatches: 'No matches',
};

export const content = {
  meta: {
    title: 'Vellum Cloud — Frequently Asked Questions',
    description:
      'A calm, editorial FAQ card with spring height, live filtering, keyboard navigation, and soft paper-click sounds from Vellum Cloud.',
  },
  faq: {
    copy,
    items,
  },
  chrome: {
    muteLabel: 'Mute paper-click sounds',
    unmuteLabel: 'Unmute paper-click sounds',
    controlsLabel: 'Controls',
    codeLabel: 'Code',
    audioOnLabel: 'Paper-click sounds on',
    audioOffLabel: 'Paper-click sounds off',
  },
  controls: {
    title: 'Controls',
    description: 'Adjust how answers unfold and how the spring feels.',
    closeLabel: 'Close controls',
    modeLabel: 'Expansion Mode',
    modeMultiLabel: 'Multi-open',
    modeSingleLabel: 'Single-open',
    modeMultiDescription: 'Several answers can remain open together.',
    modeSingleDescription: 'Opening an answer folds the previous one away. Expand All is disabled.',
    presetLabel: 'Spring Feel',
    presetPhysicsLabel: 'Stiffness / damping',
    presets: {
      silk: {
        label: 'Silk',
        physics: '240 / 26',
        note: 'A long, softly settled glide.',
      },
      snappy: {
        label: 'Snappy',
        physics: '380 / 32',
        note: 'A brisk unfold with a quick settle.',
      },
      editorial: {
        label: 'Editorial',
        physics: '150 / 22',
        note: 'A slow, weighty page turn.',
      },
    },
    resetLabel: 'Reset Default',
  },
  code: {
    kicker: 'Copy-ready TSX',
    title: 'SpringFaqAccordion.tsx',
    description:
      'A standalone accordion with measured spring height, live filtering, keyboard support, and paper-click audio.',
    closeLabel: 'Close code drawer',
    stackLabel: 'React 19 · Tailwind CSS 4 · lucide-react',
    copyLabel: 'Copy TSX',
    copiedLabel: 'Copied TSX',
    copyErrorLabel: 'Copy unavailable',
    codeLabel: 'TypeScript source code for SpringFaqAccordion',
  },
};

export type ChromeCopy = typeof content.chrome;
export type ControlsCopy = typeof content.controls;
export type CodeCopy = typeof content.code;
