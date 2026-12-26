import { useId } from 'react'

type Props = {
  size?: number
  className?: string
}

/** Two overlapping aperture circles: indigo, cobalt and a cyan intersection lens. */
export function BrandGlyph({ size = 26, className }: Props) {
  const clipId = `vg-${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="10.5" cy="14" r="7.5" />
        </clipPath>
      </defs>
      <circle cx="10.5" cy="14" r="7.5" fill="#2D3580" />
      <circle cx="17.5" cy="14" r="7.5" fill="#3B5BFF" />
      <g clipPath={`url(#${clipId})`}>
        <circle cx="17.5" cy="14" r="7.5" fill="#67E8F9" />
      </g>
    </svg>
  )
}
