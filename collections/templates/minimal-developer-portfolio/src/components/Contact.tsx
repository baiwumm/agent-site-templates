import { ArrowUpRight, AtSign, Mail, Rss } from 'lucide-react'
import { now, type Contact as ContactItem } from '../content'
import { Reveal } from './Reveal'

const ICONS = {
  mail: Mail,
  at: AtSign,
  rss: Rss,
} as const

function ContactChip({ contact }: { contact: ContactItem }) {
  const Icon = ICONS[contact.icon]
  const isMail = contact.href.startsWith('mailto:')

  return (
    <a
      href={contact.href}
      target={isMail ? undefined : '_blank'}
      rel={isMail ? undefined : 'noreferrer'}
      className="group flex min-h-11 w-full items-center justify-between gap-3 rounded-sm border border-line bg-surface px-4 py-2.5 font-mono text-xs text-ink transition-colors duration-200 hover:border-accent hover:text-accent sm:text-sm"
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <Icon className="size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
        <span className="break-all">{contact.label}</span>
      </span>
      <ArrowUpRight className="size-3.5 shrink-0 text-muted group-hover:text-accent" strokeWidth={1.75} aria-hidden="true" />
      {!isMail ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  )
}

/** Bottom framed contact band with callout copy and the three contact links. */
export function Contact() {
  return (
    <section id={now.id} aria-labelledby="contact-heading" className="scroll-mt-24 pt-2 pb-16 sm:pb-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-sm border border-line bg-tint/55 p-6 sm:p-10 lg:p-12">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-accent" />
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-7">
              <p className="font-mono text-xs font-semibold tracking-[0.16em] text-muted uppercase">
                <span className="text-accent">{now.index}</span> / CONTACT
              </p>
              <h2
                id="contact-heading"
                className="mt-4 font-serif text-[36px] leading-[1.08] text-ink sm:text-5xl lg:text-[54px]"
              >
                {now.heading}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-[1.7] text-muted">{now.closing}</p>
            </div>

            <ul className="grid min-w-0 gap-2.5 lg:col-span-5">
              {now.contacts.map((contact) => (
                <li key={contact.label} className="min-w-0">
                  <ContactChip contact={contact} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
