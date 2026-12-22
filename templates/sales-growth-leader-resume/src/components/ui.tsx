import { Fragment, type ReactNode } from 'react'

/** Joins class names, dropping anything falsy. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

/** Renders `**bold**` spans inside a content string as strong text. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split('**').map((part, index) =>
        index % 2 === 1 ? (
          <strong key={index} className="rich-strong">
            {part}
          </strong>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  )
}

/** Fills `{name}` placeholders in a content string. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

/** Numbered section heading above a heavy rule: "01 · Leadership Experience". */
export function SectionHeader({
  id,
  index,
  icon,
  title,
  aside,
}: {
  id: string
  index: string
  icon: ReactNode
  title: string
  aside?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ink pb-3 paper:break-after-avoid">
      <h2 id={id} className="flex items-center gap-3 font-display text-2xl font-semibold tracking-[-0.01em] text-ink paper:text-xl">
        <span className="font-mono text-sm font-medium text-ink">{index}</span>
        {icon}
        {title}
      </h2>
      {aside}
    </div>
  )
}
