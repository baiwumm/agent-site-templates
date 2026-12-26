/**
 * Every string on the page lives here, keyed by section, so the content can
 * be swapped without touching a component.
 *
 * The demo uses a fictional developer persona (rowanmercer) with sample
 * projects, sample star counts and IANA-reserved example.com / example.org /
 * example.net root links so a preview never points at anyone's real accounts.
 * Swap this file for your own details before publishing.
 */

export type ProjectId = 'ledgerline' | 'hookridge' | 'canopy-kit' | 'fern-build'

export type Project = {
  id: ProjectId
  category: string
  title: string
  stackHint: string
  description: string
  tags: string[]
  role: string
  href: string
  diagramLabel: string
}

export type Post = {
  title: string
  description: string
  readTime: string
  href: string
}

export type Repo = {
  name: string
  lang: string
  langColor: string
  blurb: string
  stars: string
  href: string
}

export type Contact = {
  icon: 'mail' | 'at' | 'rss'
  label: string
  href: string
}

export const header = {
  wordmark: 'rowanmercer.dev',
  href: '#top',
  badge: 'PORTFOLIO · v2',
  nav: [
    { label: 'Work', href: '#work' },
    { label: 'Open source', href: '#oss' },
    { label: 'Notes', href: '#writing' },
    { label: 'Contact', href: '#contact' },
  ],
}

export const intro = {
  portrait: './images/avatar.svg',
  portraitAlt: 'Terminal prompt monogram avatar for rowanmercer',
  name: 'rowanmercer',
  role: 'Full-Stack Developer',
  handle: '@rowanmercer',
  overline: 'rowanmercer · Full-Stack Developer',
  availability: 'Available for select projects · Remote-friendly',
  headlineStart: 'Building calm,',
  headlineAccent: 'durable',
  headlineEnd: 'web systems.',
  bio: 'I build interfaces and the services behind them: React and Vue frontends, NestJS and Node.js APIs, and TypeScript CLIs backed by SQLite. Lately I’m focused on static builds and local-first tools that stay fast without a cloud round trip.',
  primaryCta: { label: 'See selected work', href: '#work' },
  secondaryCta: { label: 'rowan@example.com', href: 'mailto:rowan@example.com' },
  specs: [
    { index: '01', label: 'Frontend systems', stack: 'React / Vue' },
    { index: '02', label: 'Services & data', stack: 'NestJS / SQLite' },
    { index: '03', label: 'Tools', stack: 'CLI / static builds' },
  ],
  plateCaption: 'FIG. 01 · OPERATOR MARK',
}

export const projects = {
  id: 'work',
  index: '01',
  label: 'SELECTED WORK',
  heading: 'Four systems built end to end.',
  hint: 'Select a project to inspect its architecture',
  items: [
    {
      id: 'ledgerline',
      category: 'LOCAL-FIRST CLI',
      title: 'ledgerline',
      stackHint: 'SQLite · Node.js',
      description:
        'A double-entry bookkeeping CLI that writes plain SQLite databases you can open with any tool. Entries move through an immutable journal, and monthly closeouts render as CSV or plain-text balance sheets without a network call. Built for freelancers who want an audit trail instead of a subscription.',
      tags: ['TypeScript', 'Node.js', 'SQLite', 'CLI'],
      role: 'Design & implementation',
      href: 'https://example.com',
      diagramLabel:
        'Ledgerline architecture: terminal CLI input appends entries to a local SQLite journal, which exports CSV tables and balance sheet summaries.',
    },
    {
      id: 'hookridge',
      category: 'BACKEND SERVICE',
      title: 'hookridge',
      stackHint: 'NestJS · Queues',
      description:
        'A NestJS webhook relay that absorbs burst traffic and guarantees at-least-once delivery. Idempotency keys deduplicate retries at intake, while isolated backoff lanes keep slow downstream consumers from stalling healthy ones. A small TypeScript console handles inspection and manual replays.',
      tags: ['NestJS', 'Node.js', 'TypeScript', 'Queues'],
      role: 'Design & implementation',
      href: 'https://example.com',
      diagramLabel:
        'Hookridge architecture: HTTP webhook events pass an idempotency check into three parallel retry queue lanes feeding three downstream services, with a backoff loop for failed deliveries.',
    },
    {
      id: 'canopy-kit',
      category: 'UI PRIMITIVES',
      title: 'canopy-kit',
      stackHint: 'React / Vue',
      description:
        'Headless, accessible interface primitives shipped as matching React and Vue packages. Both implementations read one token contract for focus rings, contrast and motion, so a component behaves identically in either framework. Every pattern carries keyboard interaction tests and reduced-motion defaults.',
      tags: ['React', 'Vue', 'TypeScript', 'Accessibility'],
      role: 'Design & implementation',
      href: 'https://example.com',
      diagramLabel:
        'Canopy-kit architecture: a shared design token layer powers parallel React and Vue component cards, both meeting keyboard, ARIA and focus accessibility checks.',
    },
    {
      id: 'fern-build',
      category: 'STATIC COMPILER',
      title: 'fern-build',
      stackHint: 'Markdown · Search',
      description:
        'A compact static site compiler that rebuilds only the Markdown sources touched since the last run. It emits semantic HTML with zero client JavaScript by default and writes a tiny compressed search index alongside the pages. Local preview refreshes over a single socket in milliseconds.',
      tags: ['TypeScript', 'Markdown', 'Static Sites', 'Search'],
      role: 'Design & implementation',
      href: 'https://example.com',
      diagramLabel:
        'Fern-build architecture: Markdown source files feed an incremental dependency build graph, which emits static HTML pages and a local search index.',
    },
  ] satisfies Project[],
}

export const oss = {
  id: 'oss',
  index: '02',
  label: 'OPEN SOURCE',
  caption: '(sample star counts)',
  heading: 'Maintained in the open.',
  repos: [
    {
      name: 'patchbay',
      lang: 'TypeScript',
      langColor: '#3178c6',
      blurb: 'Routes WebSocket and SSE events between local dev processes without a message broker.',
      stars: '312',
      href: 'https://example.org',
    },
    {
      name: 'keyring-tui',
      lang: 'TypeScript',
      langColor: '#3178c6',
      blurb: 'A keyboard-first terminal inspector for auditing expiring tokens and local SSH keys.',
      stars: '148',
      href: 'https://example.org',
    },
    {
      name: 'sqlite-cron',
      lang: 'TypeScript',
      langColor: '#3178c6',
      blurb: 'Schedules SQL statements and maintenance jobs on a schedule inside one small runner.',
      stars: '67',
      href: 'https://example.org',
    },
  ] satisfies Repo[],
}

export const writing = {
  id: 'writing',
  index: '03',
  label: 'NOTES',
  heading: 'Notes from the workbench.',
  items: [
    {
      title: 'What actually makes a page feel instant',
      description:
        'Latency budgets, warm caches and why deleting three dependencies beat every rendering tweak I tried last quarter.',
      readTime: '8 min',
      href: 'https://example.com',
    },
    {
      title: 'SQLite indexes for append-heavy tables',
      description:
        'Partial indexes and covering queries that keep write amplification flat when a table crosses ten million rows.',
      readTime: '11 min',
      href: 'https://example.com',
    },
    {
      title: 'Small CLI flags, clear exits',
      description:
        'Designing command-line interfaces that compose cleanly in pipes, fail on stderr and stay predictable in scripts.',
      readTime: '6 min',
      href: 'https://example.com',
    },
  ] satisfies Post[],
}

export const now = {
  id: 'contact',
  index: '04',
  label: 'CURRENTLY',
  line: 'Prototyping a local-first sync ledger in SQLite and trimming cold-start time on static builds.',
  heading: 'Have a gnarly systems problem? Let’s talk.',
  contacts: [
    {
      icon: 'mail',
      label: 'rowan@example.com',
      href: 'mailto:rowan@example.com',
    },
    {
      icon: 'at',
      label: '@rowanmercer',
      href: 'https://example.net',
    },
    {
      icon: 'rss',
      label: 'blog feed',
      href: 'https://example.com',
    },
  ] satisfies Contact[],
  closing: 'Based remotely, collaborating across time zones via async notes and small prototypes.',
}

export const footer = {
  line: '© rowanmercer · Built with React, TypeScript and semantic HTML.',
  note: 'Remote · Light/dark theme saved in this browser',
}
