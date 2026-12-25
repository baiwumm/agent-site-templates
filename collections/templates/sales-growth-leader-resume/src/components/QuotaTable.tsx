import { content } from '../content'

function versusTarget(delta: number, above: string, below: string): string {
  return `${Math.abs(delta)} ${delta >= 0 ? above : below}`
}

/**
 * The same eight quarters as plain text: read to screen-reader users in Portfolio Mode and
 * the only form of the exhibit that reaches the ATS document and the printed page.
 */
export default function QuotaTable() {
  const quota = content.quota

  return (
    <section aria-labelledby="quota-table-title" className="sr-only paper:not-sr-only paper:mt-5 paper:max-w-sm">
      <h2 id="quota-table-title" className="section-label">
        {quota.title} {quota.versus}
      </h2>
      <table className="mt-2 w-full border-collapse text-sm">
        <caption className="sr-only">{quota.tableCaption}</caption>
        <thead>
          <tr className="border-b border-ink">
            {quota.tableHead.map((heading) => (
              <th key={heading} scope="col" className="pb-1 text-left font-mono text-xs font-medium text-ink">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {quota.quarters.map((quarter) => (
            <tr key={quarter.label} className="border-b border-rule">
              <th scope="row" className="py-1 text-left font-normal text-ink">
                {quarter.label}
              </th>
              <td className="py-1 font-mono text-ink">{quarter.value}%</td>
              <td className="py-1 text-body">
                {versusTarget(quarter.value - quota.target, quota.deltaAbove, quota.deltaBelow)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
