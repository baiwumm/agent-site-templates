/** Stack chips: bordered mono pills with a small terracotta square marker. */
export function TagList({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Technology stack">
      {tags.map((tag) => (
        <li
          key={tag}
          className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-tint/55 px-2.5 py-1 font-mono text-xs text-ink"
        >
          <span className="size-1.5 shrink-0 bg-accent" aria-hidden="true" />
          {tag}
        </li>
      ))}
    </ul>
  )
}
