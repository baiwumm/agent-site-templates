import type { LucideIcon } from 'lucide-react'
import { Braces, FileJson, GitBranch, Leaf, ShieldCheck, Zap } from 'lucide-react'
import type { FeatureIcon } from '../content'

const icons: Record<FeatureIcon, LucideIcon> = {
  zap: Zap,
  shield: ShieldCheck,
  braces: Braces,
  json: FileJson,
  leaf: Leaf,
  git: GitBranch,
}

type Props = {
  icon: FeatureIcon
  title: string
  copy: string
}

export function FeatureCard({ icon, title, copy }: Props) {
  const Icon = icons[icon]

  return (
    <article className="feature-card">
      <span className="feature-icon">
        <Icon size={22} strokeWidth={2} aria-hidden="true" />
      </span>
      <h3 className="feature-title">{title}</h3>
      <p className="feature-copy">{copy}</p>
    </article>
  )
}