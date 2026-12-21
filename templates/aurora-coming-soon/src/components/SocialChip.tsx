import { AtSign, Globe, Mail } from 'lucide-react'
import type { Social, SocialIcon } from '../content'

const ICONS: Record<SocialIcon, typeof AtSign> = {
  at: AtSign,
  globe: Globe,
  mail: Mail,
}

interface SocialChipProps {
  social: Social
}

/** Inert sample social chip: a real anchor with href "#" that never navigates. */
export default function SocialChip({ social }: SocialChipProps) {
  const Icon = ICONS[social.icon]

  return (
    <a
      href={social.href}
      title={social.title}
      onClick={(event) => event.preventDefault()}
      className="inline-flex h-6.5 items-center gap-1.5 rounded-full border border-line/70 bg-panel px-2.5 text-[12px] font-medium leading-none text-mist transition-colors duration-160 ease-out hover:border-apricot/35 hover:text-bone"
    >
      <Icon size={13} strokeWidth={1.75} aria-hidden="true" />
      {social.label}
    </a>
  )
}
