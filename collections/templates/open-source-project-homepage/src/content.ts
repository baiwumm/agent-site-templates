import { docsUrl, issuesUrl, npmUrl, repoUrl } from './lib/brand'

/* ---------------------------------------------------------------- types -- */

export type TokenKind = 'kw' | 'str' | 'fn' | 'num' | 'com' | 'pln'

export type Token = { text: string; t: TokenKind }

export type CodeLine = {
  tokens: Token[]
}

export type CodeFramework = 'react' | 'vue' | 'svelte' | 'nuxt' | 'next'

export type MaskFamily = 'Geometric' | 'Radial' | 'Mechanical'

export type MaskKey =
  | 'CIRCLE'
  | 'RIPPLE'
  | 'BLINDS'
  | 'CURTAIN'
  | 'CLOCK_SWEEP'
  | 'POLYGON'
  | 'DIAGONAL'
  | 'IRIS'
  | 'CHECKER'
  | 'CROSS'
  | 'WAVE'
  | 'BURST'
  | 'HOURGLASS'
  | 'STAIRCASE'
  | 'LATTICE'

export type MaskDefinition = {
  key: MaskKey
  name: string
  family: MaskFamily
  blurb: string
  fx: string
  durationMs: number
  slices?: {
    cols: number
    rows: number
    axis: 'x' | 'y' | 'both'
    itemMs: number
    delayMs: number
  }
}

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
  name: 'veil-toggle',
  tagline: 'Theme switching, choreographed.',
  version: 'v0.8.0',
  license: 'MIT',
  repoUrl,
  docsUrl,
  issuesUrl,
  npmUrl,
}

export const nav = [
  { label: 'Theater', href: '#theater' },
  { label: 'Masks', href: '#masks' },
  { label: 'Adapters', href: '#adapters' },
  { label: 'Maintainers', href: '#maintainers' },
  { label: 'Releases', href: '#releases' },
]

/* ---------------------------------------------------------------- hero -- */

export const hero = {
  licenseBadge: 'MIT',
  metaChips: ['0 dependencies', 'v0.8.0'],
  titleLead: 'Turn the lights.',
  titleTail: 'Keep the frame',
  pitch:
    'Fifteen choreographed View Transition masks — circle, ripple, blinds, curtain, clock sweep, polygon and nine more — reveal the incoming theme over the one already on screen instead of flipping pixels in an instant. One hook, composable or action covers React, Vue, Svelte, Nuxt and Next.js. In controlled mode, veil-toggle animates only the reveal; your theme state never leaves your hands.',
  install: 'npm i veil-toggle',
  promptLabel: 'npm',
  caption: 'ESM · TypeScript types included · View Transitions API (graceful instant fallback)',
  primary: { label: 'Read the docs', href: docsUrl },
  secondary: { label: 'Explore all 15 masks', href: '#masks' },
}

/* ---------------------------------------------------------------- masks -- */

export const masks: MaskDefinition[] = [
  {
    key: 'CIRCLE',
    name: 'Circle',
    family: 'Radial',
    blurb: 'A clean aperture circle expanding from the centre of the viewport.',
    fx: 'circle',
    durationMs: 650,
  },
  {
    key: 'RIPPLE',
    name: 'Ripple',
    family: 'Radial',
    blurb: 'Concentric wave bands that roll outward in three soft crests.',
    fx: 'ripple',
    durationMs: 650,
  },
  {
    key: 'BLINDS',
    name: 'Blinds',
    family: 'Mechanical',
    blurb: 'Six vertical slats parting from their midlines with a light stagger.',
    fx: 'blinds',
    durationMs: 620,
    slices: { cols: 6, rows: 1, axis: 'y', itemMs: 480, delayMs: 28 },
  },
  {
    key: 'CURTAIN',
    name: 'Curtain',
    family: 'Mechanical',
    blurb: 'Two stage curtains drawing open from a centre seam to the wings.',
    fx: 'curtain',
    durationMs: 650,
  },
  {
    key: 'CLOCK_SWEEP',
    name: 'Clock',
    family: 'Mechanical',
    blurb: 'A steady clockwise sweep of a conic sector across the frame.',
    fx: 'clock-sweep',
    durationMs: 650,
  },
  {
    key: 'POLYGON',
    name: 'Polygon',
    family: 'Geometric',
    blurb: 'A six-sided geometric cutout scaling past every corner.',
    fx: 'polygon',
    durationMs: 650,
  },
  {
    key: 'DIAGONAL',
    name: 'Diagonal',
    family: 'Geometric',
    blurb: 'A crisp forty-five-degree slash wiping from corner to corner.',
    fx: 'diagonal',
    durationMs: 650,
  },
  {
    key: 'IRIS',
    name: 'Iris',
    family: 'Radial',
    blurb: 'An eight-sided camera aperture opening in straight facets.',
    fx: 'iris',
    durationMs: 650,
  },
  {
    key: 'CHECKER',
    name: 'Checker',
    family: 'Geometric',
    blurb: 'Sixteen tiles popping open along diagonal checkerboard waves.',
    fx: 'checker',
    durationMs: 630,
    slices: { cols: 4, rows: 4, axis: 'both', itemMs: 420, delayMs: 35 },
  },
  {
    key: 'CROSS',
    name: 'Cross',
    family: 'Geometric',
    blurb: 'A quarter-turn cross growing past the edges of the screen.',
    fx: 'cross',
    durationMs: 650,
  },
  {
    key: 'WAVE',
    name: 'Wave',
    family: 'Radial',
    blurb: 'A rolling tidal arc surging up from the bottom-left shore.',
    fx: 'wave',
    durationMs: 650,
  },
  {
    key: 'BURST',
    name: 'Burst',
    family: 'Radial',
    blurb: 'A ten-point starburst spinning open into a full reveal.',
    fx: 'burst',
    durationMs: 650,
  },
  {
    key: 'HOURGLASS',
    name: 'Hourglass',
    family: 'Mechanical',
    blurb: 'Two triangles meeting at a narrow waist before relaxing flat.',
    fx: 'hourglass',
    durationMs: 650,
  },
  {
    key: 'STAIRCASE',
    name: 'Staircase',
    family: 'Mechanical',
    blurb: 'Five horizontal treads stepping in from the left edge in sequence.',
    fx: 'staircase',
    durationMs: 640,
    slices: { cols: 1, rows: 5, axis: 'x', itemMs: 440, delayMs: 50 },
  },
  {
    key: 'LATTICE',
    name: 'Lattice',
    family: 'Radial',
    blurb: 'A faceted diamond opening past the frame in measured beats.',
    fx: 'lattice',
    durationMs: 650,
  },
]

export const quickMaskKeys: MaskKey[] = [
  'CIRCLE',
  'RIPPLE',
  'BLINDS',
  'CURTAIN',
  'CLOCK_SWEEP',
  'POLYGON',
]

export const maskFamilies: ('All' | MaskFamily)[] = ['All', 'Geometric', 'Radial', 'Mechanical']

/* ---------------------------------------------------------------- adapters -- */

export const adaptersSection = {
  eyebrow: 'ADAPTER MATRIX',
  title: 'Five frameworks. One choreography.',
  line: 'Same option names, same mask constants, same controlled contract — only the import path and primitive shape change.',
  controlledNoteTitle: 'Your theme state stays yours',
  controlledNote:
    'Pass isDark and onChange in controlled mode and veil-toggle only choreographs the transition. Pair it with next-themes, @nuxtjs/color-mode or your own store without handing over persistence or class ownership.',
  fallbackNote:
    'All adapters fall back to an instant theme switch when document.startViewTransition is unavailable.',
  columns: ['Framework', 'Import', 'Primitive', 'Controlled'],
  rows: [
    { id: 'react', framework: 'React', importPath: 'veil-toggle/react', primitive: 'useThemeAnimation' },
    { id: 'vue', framework: 'Vue', importPath: 'veil-toggle/vue', primitive: 'useThemeAnimation' },
    { id: 'svelte', framework: 'Svelte', importPath: 'veil-toggle/svelte', primitive: 'themeAnimation' },
    { id: 'nuxt', framework: 'Nuxt', importPath: 'veil-toggle/nuxt', primitive: 'module + composable' },
    { id: 'next', framework: 'Next.js', importPath: 'veil-toggle/next', primitive: 'useThemeAnimation' },
  ] satisfies { id: CodeFramework; framework: string; importPath: string; primitive: string }[],
}

export const codeLab = {
  title: 'adapter snippet · copy & paste',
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
          s(" 'veil-toggle/react'"),
        ],
      },
      blank,
      { tokens: [k('export function'), p(' '), f('ThemeToggle'), p('({ isDark, onChange }) {')] },
      {
        tokens: [
          p('  '),
          k('const'),
          p(' { triggerRef, toggleTheme } = '),
          f('useThemeAnimation'),
          p('({'),
        ],
      },
      { tokens: [p('    isDark,')] },
      { tokens: [p('    onChange,')] },
      {
        tokens: [
          p('    animationType: '),
          f('ThemeAnimationType'),
          p('.'),
          n('CIRCLE'),
          p(','),
        ],
      },
      { tokens: [p('    duration: '), n('750'), p(',')] },
      { tokens: [p('    reverse: '), s("'auto'"), p(',')] },
      { tokens: [p('  })')] },
      blank,
      {
        tokens: [
          p('  '),
          k('return'),
          p(' <button ref={triggerRef} onClick={toggleTheme}>Toggle theme</button>'),
        ],
      },
      { tokens: [p('}')] },
      { tokens: [c('// Controlled: isDark and onChange remain owned by you.')] },
    ] satisfies CodeLine[],
    vue: [
      { tokens: [p('<script setup lang="ts">')] },
      {
        tokens: [
          k('import'),
          p(' { '),
          f('useThemeAnimation'),
          p(', '),
          f('ThemeAnimationType'),
          p(' } '),
          k('from'),
          s(" 'veil-toggle/vue'"),
        ],
      },
      blank,
      { tokens: [k('type'), p(' Props = { isDark: boolean; onChange: (d: boolean) => void }')] },
      { tokens: [k('const'), p(' props = '), f('defineProps'), p('<Props>()')] },
      {
        tokens: [
          k('const'),
          p(' { triggerRef, toggleTheme } = '),
          f('useThemeAnimation'),
          p('({'),
        ],
      },
      { tokens: [p('  ...props,')] },
      { tokens: [p('  animationType: '), f('ThemeAnimationType'), p('.'), n('BLINDS'), p(',')] },
      { tokens: [p('  duration: '), n('750'), p(',')] },
      { tokens: [p('})')] },
      { tokens: [p('</script>')] },
      blank,
      { tokens: [p('<button ref="triggerRef" @click="toggleTheme">Toggle</button>')] },
      { tokens: [c('<!-- triggerRef points the origin without touching theme state -->')] },
    ] satisfies CodeLine[],
    svelte: [
      {
        tokens: [
          k('import'),
          p(' { '),
          f('themeAnimation'),
          p(', '),
          f('ThemeAnimationType'),
          p(' } '),
          k('from'),
          s(" 'veil-toggle/svelte'"),
        ],
      },
      blank,
      { tokens: [k('let'), p(' { isDark, onChange } = '), f('$props'), p('()')] },
      { tokens: [k('const'), p(' options = {')] },
      { tokens: [p('  animationType: '), f('ThemeAnimationType'), p('.'), n('CURTAIN'), p(',')] },
      { tokens: [p('  duration: '), n('750'), p(',')] },
      { tokens: [p('  reverse: '), s("'auto'"), p(',')] },
      { tokens: [p('}')] },
      blank,
      { tokens: [p('<button use:'), f('themeAnimation'), p('={{ ...options, isDark, onChange }}>')] },
      { tokens: [p('  {isDark ? '), s("'Light'"), p(' : '), s("'Dark'"), p('}')] },
      { tokens: [p('</button>')] },
      { tokens: [c('// themeAnimation is a Svelte action; isDark stays a prop.')] },
    ] satisfies CodeLine[],
    nuxt: [
      { tokens: [c('// nuxt.config.ts — register once, composables auto-import')] },
      { tokens: [k('export default'), p(' '), f('defineNuxtConfig'), p('({')] },
      { tokens: [p('  modules: ['), s("'veil-toggle/nuxt'"), p('],')] },
      { tokens: [p('})')] },
      blank,
      { tokens: [c('// components/ThemeToggle.vue')] },
      {
        tokens: [
          k('const'),
          p(' theme = '),
          f('useColorMode'),
          p('() '),
          c('// your existing Nuxt theme state'),
        ],
      },
      {
        tokens: [
          k('const'),
          p(' { triggerRef, toggleTheme } = '),
          f('useThemeAnimation'),
          p('({'),
        ],
      },
      { tokens: [p('  isDark: '), f('computed'), p('(() => theme.value === '), s("'dark'"), p('),')] },
      { tokens: [p('  onChange: (dark: '), f('boolean'), p(') => (theme.preference = dark ? '), s("'dark'"), p(' : '), s("'light'"), p('),')] },
      { tokens: [p('  animationType: '), f('ThemeAnimationType'), p('.'), n('RIPPLE'), p(',')] },
      { tokens: [p('})')] },
    ] satisfies CodeLine[],
    next: [
      { tokens: [s("'use client'"), p('')] },
      {
        tokens: [
          k('import'),
          p(' { '),
          f('useThemeAnimation'),
          p(', '),
          f('ThemeAnimationType'),
          p(' } '),
          k('from'),
          s(" 'veil-toggle/next'"),
        ],
      },
      { tokens: [k('import'), p(' { useTheme } '), k('from'), s(" 'next-themes'")] },
      blank,
      { tokens: [k('export function'), p(' '), f('ThemeToggle'), p('() {')] },
      {
        tokens: [
          p('  '),
          k('const'),
          p(' { resolvedTheme, setTheme } = '),
          f('useTheme'),
          p('()'),
        ],
      },
      {
        tokens: [
          p('  '),
          k('const'),
          p(' { triggerRef, toggleTheme } = '),
          f('useThemeAnimation'),
          p('({'),
        ],
      },
      { tokens: [p('    isDark: resolvedTheme === '), s("'dark'"), p(',')] },
      { tokens: [p('    onChange: (dark: '), f('boolean'), p(') => setTheme(dark ? '), s("'dark'"), p(' : '), s("'light'"), p('),')] },
      { tokens: [p('    animationType: '), f('ThemeAnimationType'), p('.'), n('POLYGON'), p(',')] },
      { tokens: [p('  })')] },
      blank,
      {
        tokens: [
          p('  '),
          k('return'),
          p(' <button ref={triggerRef} onClick={toggleTheme}>Theme</button>'),
        ],
      },
      { tokens: [p('}')] },
    ] satisfies CodeLine[],
  },
}

/* ---------------------------------------------------------------- maintainers & docs -- */

export const maintainersSection = {
  eyebrow: 'MAINTAINERS & DOCS',
  title: 'Small team, written down.',
  line: 'Governance is four focus areas and a clear reading path — every name below is a fictional sample maintainer.',
  rosterLabel: 'Maintainer roster',
  columns: ['Maintainer', 'Focus area', 'Availability / role'],
  roster: [
    {
      name: 'Alex Rowan',
      handle: '@alexrowan',
      focus: 'Core hook & controlled mode',
      role: 'Core maintainer',
      href: issuesUrl,
    },
    {
      name: 'Mina Okafor',
      handle: '@minaokafor',
      focus: 'Svelte & Nuxt adapters',
      role: 'Framework lead',
      href: issuesUrl,
    },
    {
      name: 'Theo Lindqvist',
      handle: '@theolindqvist',
      focus: 'View Transition edge cases',
      role: 'Browser compat',
      href: issuesUrl,
    },
    {
      name: 'June Park',
      handle: '@junepark',
      focus: 'Docs, recipes & examples',
      role: 'Documentation',
      href: issuesUrl,
    },
  ],
  docsLabel: 'DOCUMENTATION MAP',
  docsTitle: 'Read it in one sitting.',
  docsNote: 'Twenty-five minutes from install to production guardrails.',
  docsHref: docsUrl,
  steps: [
    { index: '01', title: 'Quickstart & first mask', minutes: '4 min' },
    { index: '02', title: 'Anatomy of the 15 masks', minutes: '6 min' },
    { index: '03', title: 'Controlled mode & state ownership', minutes: '3 min' },
    { index: '04', title: 'Adapters across five frameworks', minutes: '5 min' },
    { index: '05', title: 'SSR fallbacks & reduced motion', minutes: '7 min' },
  ],
}

/* ---------------------------------------------------------------- releases -- */

export type ReleaseKind = 'minor' | 'patch'

export const releasesSection = {
  eyebrow: '03 · RELEASES',
  title: 'Changelog without the drama.',
  line: 'Semver kept, migration notes attached, all four recent entries visible without expanding anything.',
  closingLabel: 'Full release notes in repository',
  closingHref: repoUrl,
  entries: [
    {
      version: 'v0.8.0',
      kind: 'minor' as ReleaseKind,
      date: 'Feb 2027',
      summary: 'Reverse-by-default masks and interrupt-safe reveals',
      body:
        "reverse: 'auto' now covers all fifteen masks and infers direction from the incoming theme instead of hard-coding a clockwise wipe. RIPPLE draws a softer wave band, and starting a new toggle cancels the previous transition cleanly before snapshotting.",
    },
    {
      version: 'v0.7.0',
      kind: 'minor' as ReleaseKind,
      date: 'Dec 2026',
      summary: 'Nuxt auto-import module and patient controlled mode',
      body:
        'veil-toggle/nuxt registers the module and auto-imports useThemeAnimation and ThemeAnimationType in Nuxt apps. Controlled mode now waits one frame for your isDark / onChange store to write the DOM before capturing the new theme.',
    },
    {
      version: 'v0.6.2',
      kind: 'patch' as ReleaseKind,
      date: 'Nov 2026',
      summary: 'Rapid toggles no longer leave a mask half-open',
      body:
        'Clicking the switch three times inside one animation used to leave a stale pseudo-element layer behind. Cleanup now runs once on skip, finish or supersede, and duration stays at 750 ms on a quiet main thread.',
    },
    {
      version: 'v0.6.1',
      kind: 'patch' as ReleaseKind,
      date: 'Oct 2026',
      summary: 'SSR guard and reduced-motion fallback',
      body:
        'Every adapter now checks document.startViewTransition behind a browser-only guard during SSR and hydration. When prefers-reduced-motion is set, the theme flips immediately with the exact same final state.',
    },
  ],
}

/* ---------------------------------------------------------------- footer -- */

export const footer = {
  tagline: 'Theme switching, choreographed.',
  links: [
    { label: 'Repository', href: repoUrl },
    { label: 'Issues', href: issuesUrl },
    { label: 'Docs', href: docsUrl },
  ],
  bottom: 'MIT license · © The veil-toggle contributors · Fictional sample package',
  note: 'Sample figures throughout',
}
