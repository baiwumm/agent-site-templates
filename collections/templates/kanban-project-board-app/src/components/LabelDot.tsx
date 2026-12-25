import { labels } from '../content'

interface LabelDotProps {
  labelId: string
}

export default function LabelDot({ labelId }: LabelDotProps) {
  const label = labels.find((item) => item.id === labelId)
  if (!label) return null
  return (
    <span
      className="inline-block h-2 w-2 shrink-0 rounded-full"
      style={{ backgroundColor: label.color }}
      title={label.name}
      role="img"
      aria-label={label.name}
    />
  )
}
