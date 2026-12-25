/** Stack tags: mono 12px with a 6px accent dot each. */
export function TagList({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2">
      {tags.map((tag) => (
        <li
          key={tag}
          className="flex items-center gap-2 font-mono text-[12px] text-soft"
        >
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          {tag}
        </li>
      ))}
    </ul>
  )
}
