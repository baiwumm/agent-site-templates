type GlyphProps = { size?: number }

export function RepoGlyph({ size = 13 }: GlyphProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.6" y="2.6" width="12.8" height="10.8" rx="1.6" stroke="currentColor" strokeWidth="1.2" />
      <path d="M1.6 6.2h12.8M5.4 6.2v7.2" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="3.4" cy="4.4" r="0.7" fill="currentColor" />
    </svg>
  )
}

export function IssueGlyph({ size = 13 }: GlyphProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.2" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="8" cy="8" r="1.7" fill="currentColor" />
    </svg>
  )
}

export function ChatGlyph({ size = 13 }: GlyphProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2 4.4c0-1 .8-1.8 1.8-1.8h8.4c1 0 1.8.8 1.8 1.8v5c0 1-.8 1.8-1.8 1.8H6.6L3.2 13.4v-2H3.8c-1 0-1.8-.8-1.8-1.8z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}