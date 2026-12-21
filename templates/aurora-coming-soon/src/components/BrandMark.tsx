import { content } from '../content'

/** Drawn 28px ferris-wheel glyph (ring, six dots, one Apricot cab at ten o'clock) beside the wordmark. */
export default function BrandMark() {
  return (
    <div className="flex items-center gap-4">
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
        <defs>
          <radialGradient id="cab-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E8A26B" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#E8A26B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="14" cy="14" r="11.2" stroke="#EFF1F6" strokeWidth="1.4" />
        <circle cx="14" cy="2.8" r="1.9" fill="#EFF1F6" />
        <circle cx="23.7" cy="8.4" r="1.9" fill="#EFF1F6" />
        <circle cx="23.7" cy="19.6" r="1.9" fill="#EFF1F6" />
        <circle cx="14" cy="25.2" r="1.9" fill="#EFF1F6" />
        <circle cx="4.3" cy="19.6" r="1.9" fill="#EFF1F6" />
        <circle cx="4.3" cy="8.4" r="5" fill="url(#cab-glow)" />
        <circle cx="4.3" cy="8.4" r="2.5" fill="#E8A26B" />
      </svg>
      <span className="font-display text-[20px] font-bold leading-none tracking-[-0.01em] text-bone">
        {content.brand}
      </span>
    </div>
  )
}
