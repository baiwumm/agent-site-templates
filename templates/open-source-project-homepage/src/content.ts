import { docsUrl, issuesUrl, npmUrl, repoUrl } from './lib/brand'

/* ---------------------------------------------------------------- types -- */

export type TokenKind = 'kw' | 'str' | 'fn' | 'num' | 'com' | 'pln'

export type Token = { text: string; t: TokenKind }

export type CodeLine = {
  tokens: Token[]
  /** Output lines type in character by character after a tab swap. */
  output?: boolean
}

export type FeatureIcon = 'zap' | 'shield' | 'braces' | 'json' | 'leaf' | 'git'

/* ---------------------------------------------------------------- helpers -- */

const p = (text: string): Token => ({ text, t: 'pln' })
const k = (text: string): Token => ({ text, t: 'kw' })
const f = (text: string): Token => ({ text, t: 'fn' })
const s = (text: string): Token => ({ text, t: 'str' })
const n = (text: string): Token => ({ text, t: 'num' })
const c = (text: string): Token => ({ text, t: 'com' })

const blank: CodeLine = { tokens: [] }

/* ---------------------------------------------------------------- site -- */

export const site = {
  name: 'theme-switch-animation',
  tagline: 'Theme switching, but as an animation',
  what: 'View Transition theme switching for React, Vue and Svelte',
  version: 'v0.8.0',
  stars: '3.8k',
  license: 'MIT',
  repoUrl,
  docsUrl,
  npmUrl,
}

export const nav = [
  { label: 'Sample', href: '#sample' },
  { label: 'Features', href: '#features' },
  { label: 'Humans', href: '#humans' },
  { label: 'Docs', href: '#docs' },
  { label: 'Sponsors', href: '#sponsors' },
  { label: 'Changelog', href: '#changelog' },
]

/* ---------------------------------------------------------------- hero -- */

export const hero = {
  eyebrow: 'OPEN SOURCE · MIT · ZERO DEPENDENCIES',
  title: 'theme-switch-animation.',
  titleLines: ['theme-switch-', 'animation'],
  pitch:
    'Theme switching as an animation: the new theme wipes over the old one through a mask — circle, polygon, blinds, ripple, clock sweep, curtain — instead of a hard flip. Fifteen masks, one hook, four frameworks.',
  install: 'npm i theme-switch-animation',
  caption: 'ESM · Node 18+ · zero dependencies · Chrome 111+, Safari 18+, Firefox 144+',
  primary: { label: 'Read the docs', href: docsUrl },
  secondary: { label: '60-second tour', href: '#sample' },
}

/* ---------------------------------------------------------------- code -- */

export type CodeFramework = 'react' | 'vue' | 'svelte' | 'nuxt' | 'next'

export const codePanel = {
  title: 'theme-switch-animation · 60-second tour',
  tabs: [
    { id: 'react', label: 'React' },
    { id: 'vue', label: 'Vue' },
    { id: 'svelte', label: 'Svelte' },
    { id: 'nuxt', label: 'Nuxt' },
    { id: 'next', label: 'Next.js' },
  ] satisfies { id: CodeFramework; label: string }[],
  samples: {
    react: [
      {
        tokens: [
          k('import'),
          p(' { '),
          f('useThemeAnimation'),
          p(', '),
          f('ThemeAnimationType'),
          p(' } '),
          k('from'),
          s(" 'theme-switch-animation/react'"),
        ],
      },
      blank,
      {
        tokens: [
          k('const'),
          p(' { ref, toggleTheme, isDark } = '),
          f('useThemeAnimation'),
          p('({'),
        ],
      },
      { tokens: [p('  animationType: '), f('ThemeAnimationType'), p('.'), n('RIPPLE'), p(',')] },
      { tokens: [p('  duration: '), n('750'), p(', '), c('// ms, the default')] },
      { tokens: [p('  reverse: '), s("'auto'"), p(', '), c('// expand to darken')] },
      { tokens: [p('})')] },
      blank,
      { tokens: [k('return'), p(' <button ref={ref} onClick={toggleTheme}>')] },
      { tokens: [p('  {isDark ? '), s("'dark'"), p(' : '), s("'light'"), p('}')] },
      { tokens: [p('</button>')] },
      { output: true, tokens: [c('// → 750 ms of mask, then `finished` resolves')] },
    ] satisfies CodeLine[],
    vue: [
      {
        tokens: [
          k('import'),
          p(' { '),
          f('ThemeAnimationType'),
          p(', '),
          f('useThemeAnimation'),
          p(' } '),
          k('from'),
          s(" 'theme-switch-animation/vue'"),
        ],
      },
      blank,
      {
        tokens: [
          k('const'),
          p(' { triggerRef, toggleTheme, isDark } = '),
          f('useThemeAnimation'),
          p('<'),
          f('HTMLButtonElement'),
          p('>({'),
        ],
      },
      { tokens: [p('  animationType: '), f('ThemeAnimationType'), p('.'), n('CIRCLE'), p(',')] },
      { tokens: [p('  duration: '), n('750'), p(',')] },
      { tokens: [p('})')] },
      blank,
      { tokens: [p('<button ref="triggerRef" @click="toggleTheme">')] },
      { tokens: [p('  {{ isDark ? '), s("'light'"), p(' : '), s("'dark'"), p(' }}')] },
      { tokens: [p('</button>')] },
      { output: true, tokens: [c('// → isDark is a ref; the mask keys off CSS vars')] },
    ] satisfies CodeLine[],
    svelte: [
      {
        tokens: [
          k('import'),
          p(' { '),
          f('ThemeAnimationType'),
          p(', '),
          f('createThemeAnimation'),
          p(' } '),
          k('from'),
          s(" 'theme-switch-animation/svelte'"),
        ],
      },
      blank,
      {
        tokens: [
          k('const'),
          p(' { trigger, toggleTheme, isDark } = '),
          f('createThemeAnimation'),
          p('({'),
        ],
      },
      { tokens: [p('  animationType: '), f('ThemeAnimationType'), p('.'), n('CIRCLE'), p(',')] },
      { tokens: [p('  reverse: '), s("'auto'"), p(',')] },
      { tokens: [p('})')] },
      blank,
      { tokens: [p('<button use:trigger onclick={toggleTheme}>')] },
      { tokens: [p('  {$isDark ? '), s("'light'"), p(' : '), s("'dark'"), p('}')] },
      { tokens: [p('</button>')] },
      { output: true, tokens: [c('// → trigger is an action; isDark is a readable store')] },
    ] satisfies CodeLine[],
    nuxt: [
      { tokens: [c('// nuxt.config.ts — register the module once')] },
      { tokens: [p('modules: ['), s("'theme-switch-animation/nuxt'"), p(']')] },
      blank,
      { tokens: [c('// app.vue — imports are generated for you')] },
      {
        tokens: [
          k('const'),
          p(' { triggerRef, toggleTheme, isDark } = '),
          f('useThemeAnimation'),
          p('({'),
        ],
      },
      { tokens: [p('  animationType: '), f('ThemeAnimationType'), p('.'), n('RIPPLE'), p(',')] },
      { tokens: [p('})')] },
      blank,
      { tokens: [p('<button ref="triggerRef" @click="toggleTheme">')] },
      { tokens: [p('  {{ isDark ? '), s("'dark'"), p(' : '), s("'light'"), p(' }}')] },
      { tokens: [p('</button>')] },
      { output: true, tokens: [c('// → no adapter import lines; Nuxt supplies them')] },
    ] satisfies CodeLine[],
    next: [
      { tokens: [c("'use client' // app/theme-toggle.tsx")] },
      {
        tokens: [
          k('import'),
          p(' { '),
          f('useThemeAnimation'),
          p(', '),
          f('ThemeAnimationType'),
          p(' } '),
          k('from'),
          s(" 'theme-switch-animation/react'"),
        ],
      },
      blank,
      { tokens: [k('export function'), p(' '), f('ThemeToggle'), p('() {')] },
      {
        tokens: [
          p('  '),
          k('const'),
          p(' { ref, toggleTheme, isDark } = '),
          f('useThemeAnimation'),
          p('({ duration: '),
          n('900'),
          p(' })'),
        ],
      },
      blank,
      { tokens: [k('return'), p(' <button ref={ref} onClick={toggleTheme}>')] },
      { tokens: [p('  {isDark ? '), s("'dark'"), p(' : '), s("'light'"), p('}')] },
      { tokens: [p('</button>')] },
      { tokens: [p('}')] },
      { output: true, tokens: [c('// → one client component; the mask runs in the browser')] },
    ] satisfies CodeLine[],
  },
}

export const quickPoints = [
  'Masks are clip-paths the compositor animates; no rAF loop to drop.',
  'Without View Transitions, SSR or reduced motion it switches instantly — same state.',
  'Controlled mode leaves the theme with next-themes or @nuxtjs/color-mode.',
]

/* ---------------------------------------------------------------- features -- */

export const features: {
  icon: FeatureIcon
  title: string
  copy: string
}[] = [
  {
    icon: 'zap',
    title: 'Fast by not being clever',
    copy: 'One startViewTransition call per toggle. The mask is a clip-path the compositor runs — no rAF loop, no layout thrash, no 750 ms of main-thread work.',
  },
  {
    icon: 'shield',
    title: 'Degrades, never breaks',
    copy: 'No View Transitions, no DOM, or prefers-reduced-motion: the theme still switches, immediately. The animation is skipped; the state never is.',
  },
  {
    icon: 'braces',
    title: 'One core, four adapters',
    copy: 'A framework-free TypeScript core, then a React hook, Vue composable, Svelte action and Nuxt module. Same options object in all four.',
  },
  {
    icon: 'json',
    title: 'Your state stays yours',
    copy: 'Controlled mode takes isDark and onChange, waits for your theme system to write the DOM, then screenshots. The library never touches localStorage.',
  },
  {
    icon: 'leaf',
    title: 'Zero dependencies',
    copy: 'The package is a mask builder, a promise and a fallback path. Nothing else rides along into your bundle, and the core has no framework in it.',
  },
  {
    icon: 'git',
    title: 'Stable core, semver kept',
    copy: 'Fifteen masks on one API. Breaking changes arrive with a migration note and a codemod — not as a surprise in a patch release.',
  },
]

/* ---------------------------------------------------------------- counters -- */

export const counters = [
  { value: 3.8, suffix: 'k', caption: 'stars (sample)' },
  { value: 26, suffix: 'k', caption: 'weekly downloads (sample)' },
  { value: 15, suffix: '', caption: 'animation types' },
  { value: 0, suffix: '', caption: 'runtime dependencies' },
]

/* ---------------------------------------------------------------- humans -- */

export const humans = [
  { initials: 'BW', name: 'baiwumm', role: 'creator, keeps the masks honest' },
  { initials: 'JT', name: 'Jordan Tapp', role: 'types, fixes them' },
  { initials: 'MC', name: 'Mei Chen', role: 'docs maven' },
  { initials: 'RS', name: 'Ravi Shah', role: 'perf; owns the 750 ms' },
  { initials: 'LB', name: 'Lina Bakken', role: 'Vue adapter' },
  { initials: 'DO', name: 'Daniel Osei', role: 'release automation' },
  { initials: 'PV', name: 'Petra Voss', role: 'Svelte action' },
  { initials: 'KM', name: 'Kaito Mori', role: 'benchmarks' },
]

export const humansMeta = {
  eyebrow: 'MAINTAINED BY HUMANS',
  title: 'The people behind the mask.',
  note: 'Seven of these eight maintainers are placeholders — swap them in src/content.ts.',
  issues: {
    text: 'Good first issues are labelled — the docs one is genuinely fun.',
    linkLabel: 'Browse issues',
    href: issuesUrl,
  },
}

/* ---------------------------------------------------------------- docs -- */

export const docs = {
  eyebrow: 'DOCS',
  title: 'Docs',
  line: 'One sitting, five pages, no video.',
  toc: [
    { label: 'Getting started', minutes: '4 min' },
    { label: 'Animation types', minutes: '6 min' },
    { label: 'Controlled mode', minutes: '3 min' },
    { label: 'Framework adapters', minutes: '5 min' },
    { label: 'Recipes: multi-tab, SSR, reduced motion', minutes: '7 min' },
  ],
  cta: { label: 'Open the docs', href: docsUrl },
}

/* ---------------------------------------------------------------- sponsors -- */

export const sponsors = {
  title: 'Sponsors',
  line: 'Server bills and coffee, in that order.',
  tiers: [
    { name: 'Dusk', price: '$2/mo', perk: 'name in the README', href: repoUrl },
    { name: 'Eclipse', price: '$10/mo', perk: 'name + early betas', href: repoUrl },
    { name: 'Aurora', price: '$50/mo', perk: 'logo here, priority issues', href: repoUrl },
  ],
}

/* ---------------------------------------------------------------- changelog -- */

export const changelog = {
  eyebrow: 'CHANGELOG',
  title: 'Recent versions.',
  entries: [
    {
      version: 'v0.8.0',
      kind: 'minor' as const,
      summary: 'reverse: auto, and a wave band for RIPPLE',
      body: "Minor: `reverse: 'auto'` for the eleven masks that can run backwards; RIPPLE now draws a wave band instead of a hard ring. Migration: none — that's the point.",
    },
    {
      version: 'v0.7.0',
      kind: 'minor' as const,
      summary: 'Nuxt module, and a patient controlled mode',
      body: 'Minor: a Nuxt module with auto-imports, and controlled mode now waits for your theme system to write the DOM before it screenshots — falling back to an instant switch after 300 ms.',
    },
    {
      version: 'v0.6.2',
      kind: 'patch' as const,
      summary: 'rapid toggles no longer leave a mask open',
      body: 'Patch: clicking twice quickly left a mask half-open. The cleanup path was the bug, not the animation. Benchmarks unchanged, bragging unchanged.',
    },
  ],
  closing: 'Older entries live in CHANGELOG.md — semver, dates optional, drama absent.',
}

/* ---------------------------------------------------------------- footer -- */

export const footer = {
  line: 'MIT license. Copy it, break it, ship it.',
  community: [
    { label: 'Repository', href: repoUrl },
    { label: 'Issues', href: issuesUrl },
    { label: 'Docs', href: docsUrl },
  ],
  note: `★ ${site.stars} (sample) · Made by humans, maintained between releases.`,
  bottom: '© The theme-switch-animation contributors. Sample figures throughout.',
  credit: {
    label: 'Template by VibeFather',
    href: 'https://vibefather.ai/t/open-source-project-homepage',
  },
}

export const meta = {
  npmUrl,
}
