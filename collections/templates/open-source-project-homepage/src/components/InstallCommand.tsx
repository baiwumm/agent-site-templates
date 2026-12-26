import { CopyButton } from './CopyButton'
import { hero } from '../content'

export function InstallCommand() {
  return (
    <div>
      <div className="console-surface flex items-center gap-2.5 rounded-xl bg-console px-3.5 py-2.5 shadow-[0_18px_40px_-28px_#13182980] sm:gap-3 sm:px-4 sm:py-3">
        <span
          aria-hidden="true"
          className="shrink-0 rounded-md bg-white/6 px-1.5 py-1 font-mono text-[10px] font-bold tracking-wider text-cyan-bright"
        >
          {hero.promptLabel}
        </span>
        <code className="min-w-0 flex-1 overflow-x-auto font-mono text-xs whitespace-nowrap text-mist sm:text-sm">
          {hero.install}
        </code>
        <CopyButton
          text={hero.install}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-console-line bg-white/6 px-2.5 py-1.5 font-mono text-xs text-mist transition-colors hover:border-cobalt hover:text-white data-[copied=true]:border-cyan-bright/40 data-[copied=true]:text-cyan-bright sm:px-3"
        />
      </div>
      <p className="mt-2.5 font-mono text-[11px] leading-relaxed text-muted sm:text-xs">
        {hero.caption}
      </p>
    </div>
  )
}
