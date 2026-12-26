import { maintainersSection } from '../content'

export function DocsPath() {
  return (
    <div className="flex h-full flex-col rounded-xl border border-line bg-card p-5 sm:p-6">
      <p className="font-mono text-[11px] font-bold tracking-widest text-cobalt">
        {maintainersSection.docsLabel}
      </p>
      <h3 className="mt-2 text-xl font-bold tracking-tight text-ink">
        {maintainersSection.docsTitle}
      </h3>
      <p className="mt-1 text-sm text-muted">{maintainersSection.docsNote}</p>

      <ol className="mt-5 flex-1 border-t border-line">
        {maintainersSection.steps.map((step) => (
          <li key={step.index} className="border-b border-line">
            <a
              href={maintainersSection.docsHref}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-3 py-3.5"
            >
              <span className="font-mono text-xs font-bold text-cobalt">{step.index}</span>
              <span className="min-w-0 flex-1 text-sm font-medium text-ink transition-colors group-hover:text-cobalt">
                {step.title}
              </span>
              <span className="shrink-0 rounded-full bg-porcelain px-2 py-0.5 font-mono text-[10px] text-muted">
                {step.minutes}
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-cobalt"
              >
                ↗
              </span>
            </a>
          </li>
        ))}
      </ol>

      <a
        href={maintainersSection.docsHref}
        target="_blank"
        rel="noreferrer"
        className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-cobalt hover:underline"
      >
        Open full documentation ↗
      </a>
    </div>
  )
}
