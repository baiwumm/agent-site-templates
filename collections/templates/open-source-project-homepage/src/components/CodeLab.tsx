import { useMemo } from 'react'
import { codeLab } from '../content'
import { useCodeTab } from '../store/codeTab'
import { CodeLine, lineText } from './CodeLine'
import { CopyButton } from './CopyButton'
import { TabSwitch } from './TabSwitch'

export function CodeLab() {
  const lang = useCodeTab()
  const lines = codeLab.samples[lang]

  const snippet = useMemo(() => lines.map(lineText).join('\n'), [lines])

  return (
    <div className="console-surface min-w-0 overflow-hidden rounded-2xl bg-console text-mist shadow-[0_28px_64px_-36px_#161B2E59]">
      <div className="flex items-center justify-between gap-3 border-b border-console-line px-4 py-2.5">
        <span className="truncate font-mono text-[11px] text-mist-muted">{codeLab.title}</span>
        <span className="shrink-0 font-mono text-[11px] text-cyan-bright">{`veil-toggle/${lang}`}</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-console-line px-3.5 py-3 sm:px-4">
        <TabSwitch />
        <CopyButton
          text={snippet}
          label="Copy code"
          copiedLabel="Copied"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-console-line bg-white/6 px-3 py-1.5 font-mono text-xs text-mist transition-colors hover:border-cobalt hover:text-white data-[copied=true]:border-cyan-bright/40 data-[copied=true]:text-cyan-bright"
        />
      </div>

      <div
        id="code-sample"
        role="tabpanel"
        aria-labelledby={`tab-${lang}`}
        tabIndex={0}
        className="max-w-full overflow-x-auto px-4 py-4 sm:px-5 sm:py-5"
      >
        <pre className="m-0 font-mono text-[11.5px] leading-7 whitespace-pre text-mist sm:text-xs">
          {lines.map((line, index) => (
            <CodeLine key={`${lang}-${index}`} line={line} />
          ))}
        </pre>
      </div>
    </div>
  )
}
