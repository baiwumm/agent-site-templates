import { writing } from '../content'
import { Reveal } from './Reveal'
import { SectionLabel } from './SectionLabel'

/** Right half of the paired grid: numbered editorial reading index. */
export function Writing() {
  return (
    <section id={writing.id} aria-labelledby="writing-heading" className="min-w-0 scroll-mt-24">
      <SectionLabel index={writing.index} label={writing.label} />
      <h2 id="writing-heading" className="mt-5 font-serif text-3xl leading-tight text-ink sm:text-4xl">
        {writing.heading}
      </h2>

      <ol className="mt-7 divide-y divide-line border-y border-line">
        {writing.items.map((post, index) => (
          <li key={post.title}>
            <Reveal delay={index * 0.04}>
              <a
                href={post.href}
                target="_blank"
                rel="noreferrer"
                className="group grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-2 py-5 sm:grid-cols-[40px_minmax(0,1fr)_auto] sm:gap-x-5 sm:py-6"
              >
                <span className="font-mono text-lg leading-7 font-medium text-accent sm:text-xl" aria-hidden="true">
                  0{index + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="font-serif text-xl leading-snug text-ink transition-colors duration-200 group-hover:text-accent sm:text-2xl">
                    {post.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-[1.65] text-muted">{post.description}</p>
                </div>
                <span className="col-start-2 font-mono text-xs whitespace-nowrap text-muted transition-colors duration-200 group-hover:text-accent sm:col-start-3 sm:justify-self-end sm:pt-1.5">
                  <span aria-hidden="true">{post.readTime} ↗</span>
                  <span className="sr-only">{post.readTime} read (opens in a new tab)</span>
                </span>
              </a>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  )
}
