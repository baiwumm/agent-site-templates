import { content } from '../content'

/** Hand-drawn vinyl and copper tonearm emblem beside the stacked station wordmark. */
export default function BrandMark() {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" fill="none" aria-hidden="true">
        <circle cx="18" cy="22" r="15" fill="#120F0D" stroke="#D97742" strokeWidth="1.6" />
        <circle cx="18" cy="22" r="11.5" stroke="#F3E9D2" strokeOpacity="0.28" strokeWidth="0.8" />
        <circle cx="18" cy="22" r="8.6" stroke="#F3E9D2" strokeOpacity="0.22" strokeWidth="0.8" />
        <circle cx="18" cy="22" r="5.2" fill="#D97742" />
        <circle cx="18" cy="22" r="1.3" fill="#120F0D" />
        <path
          d="M33 7 L30.5 16 Q27.5 24.5 16.5 25.5"
          stroke="#D97742"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <rect
          x="11.5"
          y="23.4"
          width="6.2"
          height="4.2"
          rx="1"
          transform="rotate(-12 14.6 25.5)"
          fill="#F3E9D2"
        />
        <circle cx="33" cy="7" r="3.4" fill="#F3E9D2" stroke="#1A1614" strokeWidth="1" />
        <circle cx="33" cy="7" r="1.2" fill="#A94E24" />
      </svg>
      <div className="flex min-w-0 flex-col">
        <span className="font-display text-[25px] leading-none tracking-[0.1em] text-cream sm:text-[27px]">
          {content.brand.wordmark}
        </span>
        <span className="mt-1 font-mono text-[10px] uppercase leading-tight tracking-[0.1em] text-muted">
          <span className="min-[380px]:hidden">{content.brand.tagline}</span>
          <span className="hidden min-[380px]:inline">{content.brand.taglineFull}</span>
        </span>
      </div>
    </div>
  )
}
