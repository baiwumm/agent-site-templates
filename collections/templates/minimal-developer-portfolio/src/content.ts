/**
 * Every string on the page lives here, keyed by section, so the content can
 * be swapped without touching a component.
 *
 * The demo uses a fictional developer persona (rowanmercer) with sample
 * figures and IANA-reserved example.com / example.org / example.net root links
 * so a preview never points at anyone's real accounts. Swap this file for your
 * own details before publishing.
 */

export type Project = {
  title: string
  description: string
  tags: string[]
  href: string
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
  href: './index.html',
}

export const intro = {
  portrait: './images/avatar.svg',
  portraitAlt: 'Terminal prompt monogram avatar for rowanmercer',
  name: 'rowanmercer',
  role: 'Full-Stack Developer',
  focus: 'Web apps and developer tooling',
  bio: 'I build web products end to end: React and Vue frontends, NestJS services, static sites, and small command-line tools. Most of what I make starts as a script to solve my own problem.',
  availability: 'Remote-friendly · open to interesting problems',
}

export const projects = {
  id: 'projects',
  label: 'SELECTED WORK',
  items: [
    {
      title: 'inkline',
      description:
        'A calm publishing stack built on Astro, serving a static site and an offline reading queue from one build pipeline.',
      tags: ['Astro', 'TypeScript', 'RSS'],
      href: 'https://example.com',
    },
    {
      title: 'gridwork',
      description:
        'One operations console across React, Vue and NestJS sharing a single UI contract and one permission model.',
      tags: ['React', 'Vue', 'NestJS'],
      href: 'https://example.com',
    },
    {
      title: 'meterlog',
      description:
        'Self-hosted CLI usage and cost tracker that writes daily rollups to your own SQLite file instead of a vendor dashboard.',
      tags: ['Node.js', 'SQLite', 'CLI'],
      href: 'https://example.com',
    },
    {
      title: 'paperfold',
      description:
        'Twelve soft page and card transitions on the View Transitions API, with reduced-motion fallbacks for every pattern.',
      tags: ['TypeScript', 'View Transitions'],
      href: 'https://example.com',
    },
  ] satisfies Project[],
}

export const nightDesk = {
  alt: 'An illustrated developer desk at night with two monitors glowing terminal green',
  caption: 'where the bad commits happen',
}

export const writing = {
  id: 'writing',
  label: 'WRITING',
  items: [
    {
      title: 'Nest.js in practice: taming Event Emitter',
      description:
        'Publish/subscribe is the cleanest way to decouple Nest services — if you register the module once and give your events real names.',
      readTime: '9 min',
      href: '#',
    },
    {
      title: 'HTML resource hints: async, defer, preload and prefetch',
      description:
        'Four attributes that decide whether a page paints in one second or four, and what each one actually does to the network.',
      readTime: '7 min',
      href: '#',
    },
    {
      title: 'Agent Skills that think before they code',
      description:
        'A planning-first ruleset for AI coding agents that writes the plan before the patch — and why smaller diffs make reviews faster.',
      readTime: '6 min',
      href: '#',
    },
  ] satisfies Post[],
}

export const oss = {
  id: 'oss',
  label: 'OPEN SOURCE',
  caption: 'sample star counts for preview — swap in your own repos',
  repos: [
    {
      name: 'ripple-feed',
      lang: 'TypeScript',
      langColor: '#3178c6',
      blurb: 'Pulls the few feeds you actually read into one quiet, chronological page.',
      stars: '214',
      href: 'https://example.org',
    },
    {
      name: 'keymark',
      lang: 'TypeScript',
      langColor: '#3178c6',
      blurb: 'Keeps keyboard shortcuts and pinned links tidy and one keystroke away.',
      stars: '86',
      href: 'https://example.org',
    },
    {
      name: 'treefold',
      lang: 'TypeScript',
      langColor: '#3178c6',
      blurb: 'A collapsible tree table with keyboard traversal, inline search and CSV export.',
      stars: '42',
      href: 'https://example.org',
    },
  ] satisfies Repo[],
}

export const now = {
  id: 'contact',
  label: 'NOW',
  line: 'Currently: tightening offline sync in Inkline and writing the permission adapter for Gridwork.',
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
  closing: 'The inbox is open; the calendar is negotiable.',
}

export const footer = {
  line: '© rowanmercer. No trackers, no cookies, no dark patterns — well, one dark mode.',
  location: 'Remote',
  credit: {
    label: 'Template by VibeFather',
    href: 'https://vibefather.ai/t/minimal-developer-portfolio',
  },
}
