export type FeatureIcon = 'pen' | 'book' | 'sparkles'
export type SocialIcon = 'at' | 'globe' | 'mail'

export interface Feature {
  icon: FeatureIcon
  title: string
  line: string
}

export interface Social {
  icon: SocialIcon
  label: string
  href: string
  title: string
}

export const BRAND = 'Ferrywheel'

const features: Feature[] = [
  { icon: 'pen', title: 'Writes while you work', line: 'captures decisions as they happen' },
  { icon: 'book', title: 'Reads like you wrote it', line: "in your tone, not a template's" },
  { icon: 'sparkles', title: 'Never a blank page', line: 'drafts wait pre-filled, you edit' },
]

const socials: Social[] = [
  { icon: 'at', label: 'Contact', href: '#', title: 'Demo link (sample)' },
  { icon: 'globe', label: 'Website', href: '#', title: 'Demo link (sample)' },
  { icon: 'mail', label: 'Email', href: '#', title: 'Demo link (sample)' },
]

export const content = {
  meta: {
    title: `${BRAND} — coming soon`,
    description:
      'Ferrywheel is almost here: handoff notes that write themselves while you ship. Leave an email and get one note when it opens.',
  },
  brand: BRAND,
  headline: 'Almost there.',
  promise: 'handoff notes that write themselves while you ship',
  launchDate: 'January 14, 2027',
  countdown: {
    regionLabel: 'Time until launch',
    labels: {
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes',
      seconds: 'Seconds',
    },
    done: "We're live — check your inbox first.",
  },
  launchNote: {
    lead: 'Launching soon',
    rest: ' — no newsletter, one email, then silence',
  },
  capture: {
    label: 'Email address',
    placeholder: 'you@somewhere.com',
    submit: 'Notify me',
    invalid: 'That email looks unfinished',
    saved: (domain: string) =>
      `Saved in this browser — the demo sends nothing. Real launch notes come from hello@${domain}`,
    smallPrint: 'Sample form: saved in this browser only.',
    storageBlocked: 'This browser blocked local storage — nothing was saved.',
  },
  featuresLabel: 'What Ferrywheel will do',
  features,
  footer: {
    socials,
    copyright: `© ${BRAND}`,
    credit: {
      text: 'Template by VibeFather',
      href: 'https://vibefather.ai/t/coming-soon-page',
    },
  },
} as const
