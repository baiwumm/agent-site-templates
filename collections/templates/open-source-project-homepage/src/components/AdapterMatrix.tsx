import { Check } from 'lucide-react'
import { adaptersSection } from '../content'

export function AdapterMatrix() {
  return (
    <div className="min-w-0">
      <div className="max-w-full overflow-x-auto rounded-xl border border-line bg-card">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-porcelain">
              {adaptersSection.columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="px-2.5 py-3 font-mono text-[10px] font-bold tracking-wider whitespace-nowrap text-muted uppercase sm:px-4 sm:text-[11px]"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {adaptersSection.rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-line last:border-b-0"
              >
                <th
                  scope="row"
                  className="px-2.5 py-3.5 text-xs font-bold whitespace-nowrap text-ink sm:px-4 sm:text-sm"
                >
                  {row.framework}
                </th>
                <td className="px-2.5 py-3.5 sm:px-4">
                  <code className="font-mono text-[10px] whitespace-nowrap text-cobalt sm:text-xs">
                    {row.importPath}
                  </code>
                </td>
                <td className="px-2.5 py-3.5 font-mono text-[10px] break-words text-ink sm:px-4 sm:text-xs">
                  {row.primitive}
                </td>
                <td className="px-2.5 py-3.5 sm:px-4">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-accent">
                    <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                    Yes
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 font-mono text-[11px] leading-relaxed text-muted sm:text-xs">
        {adaptersSection.fallbackNote}
      </p>

      <div className="mt-6 rounded-xl border border-line bg-card p-5">
        <p className="font-mono text-[11px] font-bold tracking-widest text-cyan-signal uppercase">
          Controlled mode
        </p>
        <h3 className="mt-2 text-base font-bold text-ink">{adaptersSection.controlledNoteTitle}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{adaptersSection.controlledNote}</p>
      </div>
    </div>
  )
}
