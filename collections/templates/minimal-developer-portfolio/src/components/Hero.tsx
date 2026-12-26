import { ArrowDown, Mail } from 'lucide-react'
import { intro, now } from '../content'
import { Reveal } from './Reveal'

function Crosshair({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 10 10"
      aria-hidden="true"
      className={`pointer-events-none absolute size-2.5 text-muted ${className}`}
    >
      <path d="M5 0v10M0 5h10" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

/** Asymmetric 12-column editorial hero with identity plate and currently card. */
export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="pt-8 pb-12 sm:pt-12 sm:pb-14 lg:pt-12 lg:pb-14">
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 lg:col-span-7">
          <Reveal>
            <p className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-xs leading-snug text-muted">
              <span className="size-2 shrink-0 rounded-full bg-olive" aria-hidden="true" />
              <span className="min-w-0 break-words">{intro.availability}</span>
            </p>

            <p className="mt-5 font-mono text-xs font-semibold tracking-[0.06em] break-words text-accent sm:text-sm">
              {intro.overline}
            </p>

            <h1
              id="hero-heading"
              className="mt-4 font-serif text-[46px] leading-[1.03] tracking-[-0.015em] text-ink sm:text-[60px] lg:text-[64px]"
            >
              {intro.headlineStart}{' '}
              <em className="italic text-accent">{intro.headlineAccent}</em>{' '}
              <span className="whitespace-nowrap">{intro.headlineEnd}</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-[1.75] text-muted sm:text-[17px]">
              {intro.bio}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={intro.primaryCta.href}
                className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition-colors duration-200 hover:bg-accent-hover"
              >
                {intro.primaryCta.label}
                <ArrowDown className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </a>
              <a
                href={intro.secondaryCta.href}
                className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-sm border border-line bg-surface px-4 py-2.5 font-mono text-xs text-ink transition-colors duration-200 hover:border-accent hover:text-accent sm:px-5 sm:text-[13px]"
              >
                <Mail className="size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
                <span className="break-all">{intro.secondaryCta.label}</span>
              </a>
            </div>

            <ul className="mt-8 grid grid-cols-1 divide-y divide-line border-y border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {intro.specs.map((spec) => (
                <li
                  key={spec.index}
                  className="py-3.5 font-mono text-xs leading-relaxed text-muted sm:px-4 sm:first:pl-0 sm:last:pr-0"
                >
                  <span className="break-words">
                    <span className="font-semibold text-accent">{spec.index}</span>{' '}
                    <span className="text-ink">{spec.label}</span>
                  </span>
                  <span className="mt-0.5 block break-words">{spec.stack}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="min-w-0 lg:col-span-5">
          <Reveal delay={0.08}>
            <div className="relative pb-2.5 pr-2.5">
              <div
                aria-hidden="true"
                className="absolute inset-0 top-2.5 left-2.5 rounded-sm border border-accent/45"
              />
              <div className="relative rounded-sm border border-line bg-surface p-5 shadow-[0_20px_44px_-28px_#1D211E40] sm:p-6">
                <Crosshair className="top-1.5 left-1.5" />
                <Crosshair className="top-1.5 right-1.5" />
                <Crosshair className="bottom-1.5 left-1.5" />
                <Crosshair className="bottom-1.5 right-1.5" />

                <div className="flex items-center justify-center rounded-sm border border-line/80 bg-[#FAF8F3] px-4 py-7 sm:py-9">
                  <img
                    src={intro.portrait}
                    alt={intro.portraitAlt}
                    width={224}
                    height={224}
                    loading="eager"
                    decoding="async"
                    className="size-45 sm:size-52 lg:size-56"
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[11px] text-muted">
                  <span>{intro.plateCaption}</span>
                  <span className="font-semibold text-ink">{intro.handle}</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 mx-3 -mt-3 rounded-sm border border-line border-l-2 border-l-accent bg-surface p-4 shadow-[0_12px_28px_-20px_#1D211E33] sm:mx-5 sm:p-5">
              <p className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.16em] text-accent">
                <span className="size-1.5 rounded-full bg-olive" aria-hidden="true" />
                {now.label}
              </p>
              <p className="mt-2 text-sm leading-[1.65] text-ink">{now.line}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
