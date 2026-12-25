import { Award, GraduationCap } from 'lucide-react'
import { content } from '../content'

export default function Credentials() {
  const credentials = content.credentials

  return (
    <section aria-labelledby="credentials-title" className="mt-8 paper:mt-5">
      <div className="flex items-baseline justify-between gap-4 border-b border-ink pb-3 paper:break-after-avoid">
        <h2
          id="credentials-title"
          className="flex items-center gap-3 font-display text-2xl font-semibold tracking-[-0.01em] text-ink paper:text-xl"
        >
          <span className="font-mono text-sm font-medium text-ink">{credentials.index}</span>
          <Award className="size-5 text-body" aria-hidden="true" strokeWidth={1.75} />
          {credentials.title}
        </h2>
      </div>

      {/*
        Screen: competencies and education stack on the left, advisory roles run down the right.
        ATS document: DOM order — competencies, advisory, education — becomes the reading order.
      */}
      <div className="grid gap-x-8 gap-y-7 py-6 lg:grid-cols-[1.65fr_1fr] lg:grid-rows-[auto_1fr] paper:block paper:py-4">
        <div className="lg:col-start-1 lg:row-start-1">
          <h3 className="section-label">{credentials.competenciesHeading}</h3>
          <ol className="mt-3 grid gap-3 sm:grid-cols-2 paper:mt-2 paper:block">
            {credentials.competencies.map((item, index) => (
              <li
                key={item.name}
                className="flex gap-3 rounded-md border border-rule p-3.5 paper:break-inside-avoid paper:border-0 paper:p-0 paper:py-1"
              >
                <span className="font-mono text-xs text-body" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="text-sm leading-snug font-semibold text-ink paper:inline">{item.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-body paper:ml-1.5 paper:mt-0 paper:inline paper:text-sm">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="border-t border-rule pt-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8 paper:border-0 paper:pt-4 paper:pl-0">
          <h3 className="section-label flex items-center gap-2">
            <Award className="size-4 text-body" aria-hidden="true" strokeWidth={1.75} />
            {credentials.advisoryHeading}
          </h3>
          <ul className="mt-3 divide-y divide-rule paper:mt-2 paper:divide-y-0">
            {credentials.advisory.map((item) => (
              <li key={item.org} className="py-3 first:pt-0 last:pb-0 paper:break-inside-avoid paper:py-1">
                <p className="text-sm leading-snug font-semibold text-ink">
                  {item.role} <span className="font-medium text-body">· {item.org}</span>
                </p>
                <p className="mt-0.5 font-mono text-xs text-body">{item.tenure}</p>
                <p className="mt-1 text-xs leading-relaxed text-body paper:text-sm">{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-start-1 lg:row-start-2">
          <h3 className="section-label flex items-center gap-2 paper:mt-4">
            <GraduationCap className="size-4 text-body" aria-hidden="true" strokeWidth={1.75} />
            {credentials.educationHeading}
          </h3>
          <p className="mt-2 text-sm font-semibold text-ink paper:mt-1">
            {credentials.education.degree}
            <span className="font-medium text-body"> · {credentials.education.school}</span>
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-body">{credentials.education.detail}</p>
        </div>
      </div>
    </section>
  )
}
