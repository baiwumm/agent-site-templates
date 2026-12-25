import { AtSign, Mail, Rss } from 'lucide-react'
import type { Contact } from '../content'
import { now } from '../content'
import { Reveal } from './Reveal'
import { SectionLabel } from './SectionLabel'

const ICONS = {
  mail: Mail,
  at: AtSign,
  rss: Rss,
} as const

function ContactRow({ contact }: { contact: Contact }) {
  const Icon = ICONS[contact.icon]
  return (
    <li className="flex h-8 items-center gap-5">
      <Icon className="size-4 shrink-0 text-soft" strokeWidth={1.75} aria-hidden="true" />
      <a
        href={contact.href}
        target={contact.href.startsWith('mailto:') ? undefined : '_blank'}
        rel={contact.href.startsWith('mailto:') ? undefined : 'noreferrer'}
        className="link-draw w-fit font-mono text-[14px] text-accent transition-colors duration-220 ease-out-soft hover:text-accent-deep"
      >
        {contact.label}
      </a>
    </li>
  )
}

/** The now-line and the contact rows — the section a hiring manager reads. */
export function Now() {
  return (
    <section id={now.id} className="mt-16 scroll-mt-20 sm:mt-22">
      <SectionLabel>{now.label}</SectionLabel>
      <Reveal>
        <p className="mt-6 text-[17px] leading-[1.75] text-ink">{now.line}</p>
      </Reveal>
      <Reveal delay={0.04}>
        <ul className="mt-8 border-t border-rule pt-6">
          {now.contacts.map((contact) => (
            <ContactRow key={contact.label} contact={contact} />
          ))}
        </ul>
        <p className="mt-6 font-mono text-[13px] text-soft">{now.closing}</p>
      </Reveal>
    </section>
  )
}
