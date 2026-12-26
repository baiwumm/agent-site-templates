import { maintainersSection } from '../content'

export function MaintainerTable() {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-porcelain px-4 py-3 sm:px-5">
        <span className="font-mono text-[11px] font-bold tracking-widest text-ink uppercase">
          {maintainersSection.rosterLabel}
        </span>
        <span className="font-mono text-[10px] text-muted">4 fictional maintainers</span>
      </div>

      <div className="max-w-full overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line">
              {maintainersSection.columns.map((column, index) => (
                <th
                  key={column}
                  scope="col"
                  className={`px-3 py-3 font-mono text-[10px] font-bold tracking-wider text-muted uppercase sm:px-4 ${
                    index === 2 ? 'text-right sm:text-left' : ''
                  }`}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {maintainersSection.roster.map((person) => (
              <tr key={person.name} className="border-b border-line last:border-b-0">
                <th scope="row" className="px-3 py-4 text-left font-normal sm:px-4">
                  <span className="block text-xs font-bold text-ink sm:text-sm">{person.name}</span>
                  <a
                    href={person.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block font-mono text-[10px] text-cobalt hover:underline sm:text-[11px]"
                  >
                    {person.handle}
                  </a>
                </th>
                <td className="px-3 py-4 text-xs text-muted sm:px-4 sm:text-sm">{person.focus}</td>
                <td className="px-3 py-4 text-right sm:px-4 sm:text-left">
                  <span className="inline-flex rounded-full bg-porcelain px-2.5 py-1 font-mono text-[10px] font-bold whitespace-nowrap text-indigo-brand">
                    {person.role}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
