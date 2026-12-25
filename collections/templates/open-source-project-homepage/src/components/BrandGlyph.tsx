type Props = {
  size?: number
  className?: string
}

/** Bracket-and-mask mark: a half-filled circle inside square brackets. */
export function BrandGlyph({ size = 22, className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M7.6 5.2c-1.3 0-1.9.7-1.9 2v1.9c0 .8-.5 1.3-1.3 1.3v.4c.8 0 1.3.5 1.3 1.3v1.9c0 1.3.6 2 1.9 2"
        stroke="#2F9E44"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M16.4 5.2c1.3 0 1.9.7 1.9 2v1.9c0 .8.5 1.3 1.3 1.3v.4c-.8 0-1.3.5-1.3 1.3v1.9c0 1.3-.6 2-1.9 2"
        stroke="#2F9E44"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="3" stroke="#1F2421" strokeWidth="1.3" />
      <path d="M12 9a3 3 0 0 1 0 6z" fill="#2F9E44" />
    </svg>
  )
}

export function StarGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9-4.4-4.2 6-.8z"
        fill="currentColor"
      />
    </svg>
  )
}