import { useEffect, useRef } from 'react'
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
  const iconRef = useRef<SVGSVGElement>(null)

  // Normalise every stroked part to a path length of 1 so the hover draw animation
  // can run from stroke-dashoffset 1 to 0 regardless of the icon's real geometry.
  useEffect(() => {
    const svg = iconRef.current
    if (!svg) return
    svg
      .querySelectorAll<SVGGeometryElement>('path, circle, line, rect, polyline, polygon')
      .forEach((shape) => {
        if (shape.getAttribute('stroke') === 'none') return
        shape.setAttribute('pathLength', '1')
      })
  }, [])

  return (
    <article className="feature-card">
      <span className="feature-icon">
        <Icon ref={iconRef} size={22} strokeWidth={2} aria-hidden="true" />
      </span>
      <h3 className="feature-title">{title}</h3>
      <p className="feature-copy">{copy}</p>
    </article>
  )
}
