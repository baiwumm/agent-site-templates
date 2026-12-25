/**
 * Every string on the page lives here, keyed by section, so the content can
 * be swapped without touching a component.
 *
 * The demo is filled with the template author's own public developer identity
 * (baiwumm) and real public repositories. Star counts are build-time
 * snapshots from the GitHub API; read times on posts are estimates.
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
  wordmark: 'baiwumm.com',
  href: './index.html',
}

export const intro = {
  portrait: './images/avatar.png',
  portraitAlt: 'baiwumm’s avatar',
  name: 'baiwumm',
  role: 'Full-Stack Developer',
  focus: 'Web apps and developer tooling',
  bio: 'I build web products end to end: React and Vue frontends, NestJS services, Astro sites, and the small npm tools that keep a codebase honest. Everything here is open source, including the blog this page is quietly advertising.',
  availability: 'China · remote-friendly · open to interesting problems',
}

export const projects = {
  id: 'projects',
  label: 'SELECTED WORK',
  items: [
    {
      title: 'margin',
      description:
        'A personal blog and image gallery built on Astro, with a WeChat mini-program reader that serves the same content from one build pipeline.',
      tags: ['Astro', 'TypeScript', 'Taro'],
      href: 'https://github.com/baiwumm/margin',
    },
    {
      title: 'better-admin',
      description:
        'One admin product, five stacks — React, Vue, Next.js, Nuxt and NestJS sharing a single UI contract and a single database.',
      tags: ['React', 'Vue', 'NestJS'],
      href: 'https://github.com/baiwumm/better-admin',
    },
    {
      title: 'token-usage',
      description:
        'Self-hosted AI token usage tracker for Claude Code, Codex, Cursor and 40+ coding tools. Usage and cost land in your own Supabase, not someone else’s dashboard.',
      tags: ['Node.js', 'Supabase', 'CLI'],
      href: 'https://github.com/baiwumm/token-usage',
    },
    {
      title: 'theme-switch-animation',
      description:
        'Fifteen mask-reveal theme switch animations on the View Transitions API, wired for React, Vue, Svelte, Next.js and Nuxt.',
      tags: ['TypeScript', 'View Transitions'],
      href: 'https://github.com/baiwumm/theme-switch-animation',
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
        'Reading mattpocock/skills: a ruleset that makes an AI coding agent plan first and write second — and why your repo wants the same discipline.',
      readTime: '6 min',
      href: '#',
    },
  ] satisfies Post[],
}

export const oss = {
  id: 'oss',
  label: 'OPEN SOURCE',
  caption: 'star counts snapshotted from GitHub — commits are the real effort',
  repos: [
    {
      name: 'daily-trending',
      lang: 'TypeScript',
      langColor: '#3178c6',
      blurb: 'What the whole web is talking about today, collected onto one calm page.',
      stars: '291',
      href: 'https://github.com/baiwumm/daily-trending',
    },
    {
      name: 'better-nav',
      lang: 'TypeScript',
      langColor: '#3178c6',
      blurb: 'A small site that keeps the links you actually open tidy and one keystroke away.',
      stars: '80',
      href: 'https://github.com/baiwumm/better-nav',
    },
    {
      name: 'vue3-okr-tree',
      lang: 'TypeScript',
      langColor: '#3178c6',
      blurb: 'Vue 3 OKR trees with bidirectional roots, virtual scrolling and canvas export; there is a React twin.',
      stars: '1',
      href: 'https://github.com/baiwumm/vue3-okr-tree',
    },
  ] satisfies Repo[],
}

export const now = {
  id: 'contact',
  label: 'NOW',
  line: 'Currently: shipping Margin’s WeChat mini-program reader and wiring better-admin’s NestJS side.',
  contacts: [
    {
      icon: 'mail',
      label: 'me@baiwumm.com',
      href: 'mailto:me@baiwumm.com',
    },
    {
      icon: 'at',
      label: '@baiwumm',
      href: 'https://github.com/baiwumm',
    },
    {
      icon: 'rss',
      label: 'blog feed',
      href: 'https://www.baiwumm.com/rss.xml',
    },
  ] satisfies Contact[],
  closing: 'The inbox is open; the calendar is negotiable.',
}

export const footer = {
  line: '© baiwumm. No trackers, no cookies, no dark patterns — well, one dark mode.',
  location: 'China',
  credit: {
    label: 'Template by VibeFather',
    href: 'https://vibefather.ai/t/minimal-developer-portfolio',
  },
}
