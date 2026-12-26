import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { projects } from '../content'
import { ProjectDiagram } from './ProjectDiagram'
import { Reveal } from './Reveal'
import { SectionLabel } from './SectionLabel'
import { TagList } from './TagList'

const EASE_OUT: [number, number, number, number] = [0.22, 0.61, 0.36, 1]

/** Interactive master-detail showcase: selector buttons + live detail panel. */
export function Projects() {
  const [selected, setSelected] = useState(0)
  const reduce = useReducedMotion()
  const project = projects.items[selected] ?? projects.items[0]

  return (
    <section id={projects.id} aria-labelledby="work-heading" className="scroll-mt-20 border-t border-line pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-12 lg:pb-24">
      <SectionLabel index={projects.index} label={projects.label} />

      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h2 id="work-heading" className="font-serif text-4xl leading-tight text-ink sm:text-5xl">
          {projects.heading}
        </h2>
        <p className="font-mono text-xs text-muted">{projects.hint}</p>
      </div>

      <Reveal className="mt-6">
        <div className="overflow-hidden rounded-sm border border-line bg-surface shadow-[0_24px_60px_-40px_#1D211E40]">
          <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)]">
            <div className="border-b border-line bg-tint/45 p-3 sm:p-4 lg:border-r lg:border-b-0 lg:p-4">
              <p className="mb-3 hidden font-mono text-[11px] tracking-[0.14em] text-muted uppercase lg:block">
                Project index
              </p>
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-1.5" role="group" aria-label="Select a project">
                {projects.items.map((item, index) => {
                  const active = index === selected
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelected(index)}
                      className={`flex min-h-11 min-w-0 flex-col items-start rounded-sm border p-2.5 text-left transition-colors duration-200 sm:p-3 ${
                        active
                          ? 'border-accent bg-accent/10'
                          : 'border-line bg-surface/80 hover:border-accent/50 hover:bg-surface'
                      }`}
                    >
                      <span className="flex w-full items-center justify-between gap-2 font-mono text-[11px] leading-none">
                        <span className={active ? 'font-semibold text-accent' : 'text-muted'}>
                          0{index + 1}
                        </span>
                        {active ? <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" /> : null}
                      </span>
                      <span className="mt-2 font-sans text-sm font-semibold break-words text-ink sm:text-[15px]">
                        {item.title}
                      </span>
                      <span className="mt-1 font-mono text-[11px] leading-snug break-words text-muted">
                        {item.stackHint}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="min-w-0" aria-live="polite">
              <motion.div
                key={project.id}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
                className="p-5 sm:p-8 lg:p-10"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center rounded-sm border border-accent/30 bg-accent/10 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.12em] text-accent">
                    {project.category}
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    SPEC 0{selected + 1} / 0{projects.items.length}
                  </span>
                </div>

                <h3 className="mt-4 font-serif text-4xl leading-tight break-words text-ink sm:text-5xl">
                  {project.title}
                </h3>

                <p className="mt-4 max-w-2xl text-[15.5px] leading-[1.75] text-muted sm:text-base">
                  {project.description}
                </p>

                <div className="mt-5">
                  <TagList tags={project.tags} />
                </div>

                <div className="mt-7 rounded-sm border border-line bg-canvas p-3 sm:p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-muted uppercase sm:text-[11px]">
                    <span>FIG. 0{selected + 1} · SYSTEM FLOW</span>
                    <span>ARCHITECTURE</span>
                  </div>
                  <ProjectDiagram id={project.id} label={project.diagramLabel} />
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                  <p className="font-mono text-xs text-muted">
                    <span className="text-ink">Role:</span> {project.role}
                  </p>
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-sm bg-accent px-4 py-2 text-sm font-semibold text-on-accent transition-colors duration-200 hover:bg-accent-hover"
                  >
                    Open project
                    <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
