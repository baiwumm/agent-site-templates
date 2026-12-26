import { content } from '../content'

/** Typographic radio programme guide: three hairline-separated ledger rows, never icon cards. */
export default function ProgrammeLedger() {
  return (
    <section aria-labelledby="programme-ledger-title" className="w-full">
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="programme-ledger-title" className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-cream">
          {content.programme.label}
        </h2>
        <span className="font-mono text-[9px] tracking-[0.14em] text-copper/90">{content.programme.timeNote}</span>
      </div>

      <ul className="border-b border-hairline">
        {content.programme.items.map((item) => (
          <li key={item.time} className="ledger-row">
            <span className="ledger-time font-mono text-[12px] font-medium leading-snug text-copper">
              {item.time}
            </span>
            <span className="ledger-title font-serif text-[15px] font-semibold leading-snug text-cream">
              {item.title}
            </span>
            <span className="ledger-desc font-serif text-[13px] leading-snug text-muted sm:text-[14px]">
              {item.description}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
