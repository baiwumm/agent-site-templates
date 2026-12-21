import { ArrowUpRight } from 'lucide-react'
import { projects, type Project } from '../content'
import { Reveal } from './Reveal'
import { SectionLabel } from './SectionLabel'
import { TagList } from './TagList'

function ProjectRow({ project, index }: { project: Project; index: number }) {
  return (
    <Reveal delay={index * 0.04}>
      <a
        href={project.href}
        target="_blank"
        rel="noreferrer"
        className="group block py-10"
      >
        <div className="flex items-start gap-1.5">
          <h3 className="text-[20px] leading-snug font-medium text-ink transition-transform duration-220 ease-out-soft group-hover:translate-x-1">
            {project.title}
          </h3>
          <ArrowUpRight
            strokeWidth={1.75}
            aria-hidden="true"
            className="mt-1 size-4 shrink-0 text-soft transition-[color,transform] duration-220 ease-out-soft group-hover:translate-x-0.5 group-hover:text-accent"
          />
        </div>
        <p className="mt-2 max-w-[58ch] text-[15.5px] leading-[1.7] text-soft">
          {project.description}
        </p>
        <div className="mt-3 transition-opacity duration-220 group-hover:opacity-100 opacity-80">
          <TagList tags={project.tags} />
        </div>
      </a>
    </Reveal>
  )
}

/** Four selected projects as hairline-separated rows, no cards. */
export function Projects() {
  return (
    <section id={projects.id} className="scroll-mt-20">
      <SectionLabel>{projects.label}</SectionLabel>
      <div className="divide-y divide-rule">
        {projects.items.map((project, index) => (
          <ProjectRow key={project.title} project={project} index={index} />
        ))}
      </div>
    </section>
  )
}
