import { labels } from '../content'
import { accentTintStyle } from '../lib/color'

interface LabelDotProps {
  labelId: string
}

export default function LabelDot({ labelId }: LabelDotProps) {
  const label = labels.find((item) => item.id === labelId)
  if (!label) return null
  return (
    <span
      className="inline-flex max-w-full items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold leading-4"
      style={accentTintStyle(label.color)}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: label.color }} aria-hidden="true" />
      <span className="truncate">{label.name}</span>
    </span>
  )
}
