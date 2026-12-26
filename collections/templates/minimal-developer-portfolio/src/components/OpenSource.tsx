import { ArrowUpRight, Star } from 'lucide-react'
import { oss } from '../content'
import { Reveal } from './Reveal'
import { SectionLabel } from './SectionLabel'

/** Left half of the paired grid: three compact repository cards. */
export function OpenSource() {
  return (
    <section id={oss.id} aria-labelledby="oss-heading" className="min-w-0 scroll-mt-24">
      <SectionLabel index={oss.index} label={oss.label} meta={oss.caption} />
      <h2 id="oss-heading" className="mt-5 font-serif text-3xl leading-tight text-ink sm:text-4xl">
        {oss.heading}
      </h2>

      <div className="mt-7 grid gap-3.5">
        {oss.repos.map((repo, index) => (
          <Reveal key={repo.name} delay={index * 0.04}>
            <a
              href={repo.href}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col gap-2.5 rounded-sm border border-line bg-surface p-5 transition-[border-color,transform] duration-200 ease-out-soft hover:-translate-y-0.5 hover:border-accent"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-mono text-[15px] font-semibold break-words text-ink transition-colors duration-200 group-hover:text-accent">
                  {repo.name}
                </h3>
                <ArrowUpRight
                  className="size-4 shrink-0 text-muted transition-colors duration-200 group-hover:text-accent"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
              <p className="text-sm leading-[1.65] text-muted">{repo.blurb}</p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 font-mono text-xs text-muted">
                <span className="inline-flex items-center gap-2">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: repo.langColor }}
                    aria-hidden="true"
                  />
                  {repo.lang}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Star className="size-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
                  {repo.stars}
                  <span className="sr-only"> sample stars</span>
                </span>
              </div>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
