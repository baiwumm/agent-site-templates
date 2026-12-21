import { Star } from 'lucide-react'
import type { Repo } from '../content'
import { oss } from '../content'
import { Reveal } from './Reveal'
import { SectionLabel } from './SectionLabel'

function RepoCard({ repo, index }: { repo: Repo; index: number }) {
  return (
    <Reveal delay={index * 0.04}>
      <a
        href={repo.href}
        target="_blank"
        rel="noreferrer"
        className="repo-card group block rounded-md border border-rule bg-faint p-5 transition-transform duration-220 ease-out-soft hover:-translate-y-0.5"
      >
        <h3 className="font-mono text-[15px] font-semibold text-ink">
          {repo.name}
        </h3>
        <p className="mt-1.5 text-[14.5px] leading-[1.7] text-soft">
          {repo.blurb}
        </p>
        <div className="mt-4 flex items-center gap-3 font-mono text-[12px] text-soft">
          <span
            className="lang-dot size-2 rounded-full"
            style={{ backgroundColor: repo.langColor }}
            aria-hidden="true"
          />
          <span>{repo.lang}</span>
          <span className="inline-flex items-center gap-1 transition-colors duration-220 ease-out-soft group-hover:text-accent">
            <Star className="size-3 fill-current" strokeWidth={1.75} aria-hidden="true" />
            {repo.stars}
          </span>
        </div>
      </a>
    </Reveal>
  )
}

/** Three repo cards on faint surfaces; stars are build-time snapshots. */
export function OpenSource() {
  return (
    <section id={oss.id} className="mt-16 scroll-mt-20 sm:mt-22">
      <SectionLabel>{oss.label}</SectionLabel>
      <p className="mt-3 font-mono text-[12px] text-soft">{oss.caption}</p>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {oss.repos.map((repo, index) => (
          <RepoCard key={repo.name} repo={repo} index={index} />
        ))}
      </div>
    </section>
  )
}
