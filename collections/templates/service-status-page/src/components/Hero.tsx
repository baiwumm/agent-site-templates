import { ArrowDown, Radio } from 'lucide-react';
import { hero } from '../content';
import { NetworkMap } from './NetworkMap';
import { TelemetryConsole } from './TelemetryConsole';

export function Hero() {
  return (
    <section
      id="network"
      aria-labelledby="hero-title"
      className="chart-grid scroll-mt-6 border-b border-hairline"
    >
      <div className="mx-auto max-w-310 px-5 pt-10 pb-14 sm:px-8 md:pt-14 md:pb-18">
        {/* Compact hero lead */}
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px]">
            <span className="inline-flex items-center gap-2 font-medium tracking-wider text-sonar-deep uppercase">
              <span className="size-2 rounded-full bg-sonar" aria-hidden="true" />
              {hero.eyebrow}
            </span>
            <span className="text-muted">{hero.windowNote}</span>
          </div>

          <h1
            id="hero-title"
            className="animate-rise mt-4 max-w-4xl font-display text-[36px] leading-tight font-semibold tracking-tight text-ink sm:text-[48px] lg:text-[56px]"
          >
            {hero.title}
          </h1>

          <p
            className="animate-rise mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base"
            style={{ animationDelay: '60ms' }}
          >
            {hero.summary}
          </p>

          <div
            className="animate-rise mt-7 flex flex-wrap gap-3"
            style={{ animationDelay: '120ms' }}
          >
            <a
              href={hero.ctas.primary.href}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-navy px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-sonar-deep"
            >
              {hero.ctas.primary.label}
              <ArrowDown aria-hidden="true" className="size-4" />
            </a>
            <a
              href={hero.ctas.secondary.href}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-hairline bg-surface px-5 text-sm font-semibold text-ink transition-colors duration-150 hover:border-sonar hover:text-sonar-deep"
            >
              {hero.ctas.secondary.label}
              <Radio aria-hidden="true" className="size-4 text-sonar" />
            </a>
          </div>

          <ul
            className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-xs text-muted"
            aria-label="Network summary"
          >
            {hero.meta.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="size-1 rounded-full bg-sonar/60" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Row A: interactive coastal map + 90-day telemetry console */}
        <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <NetworkMap />
          </div>
          <div className="min-w-0 lg:col-span-5">
            <TelemetryConsole />
          </div>
        </div>
      </div>
    </section>
  );
}
