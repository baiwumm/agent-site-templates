import { BookOpen, PenLine, Sparkles } from 'lucide-react'
import type { Feature, FeatureIcon } from '../content'

const ICONS: Record<FeatureIcon, typeof PenLine> = {
  pen: PenLine,
  book: BookOpen,
  sparkles: Sparkles,
}

interface FeatureChipProps {
  feature: Feature
}

/** Horizontal pill: Night icon well on a Panel fill, title and one-line promise stacked beside it. */
export default function FeatureChip({ feature }: FeatureChipProps) {
  const Icon = ICONS[feature.icon]

  return (
    <div className="flex w-full items-center gap-2.5 rounded-full border border-line/80 bg-panel py-2.5 pl-2.5 pr-3 text-left transition-colors duration-160 ease-out hover:border-apricot/35">
      <span className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full border border-line/60 bg-night text-mist">
        <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[14px] font-semibold leading-5 text-bone">{feature.title}</span>
        <span className="text-[12.5px] leading-[1.4] text-mist">{feature.line}</span>
      </span>
    </div>
  )
}
