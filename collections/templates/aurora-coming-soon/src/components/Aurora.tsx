interface AuroraProps {
  live: boolean
}

/** Three CSS-only gradient layers drifting out of sync, plus one static grain overlay. */
export default function Aurora({ live }: AuroraProps) {
  return (
    <div className={`aurora${live ? ' aurora--live' : ''}`} aria-hidden="true">
      <div className="aurora__layer aurora__layer--warm" />
      <div className="aurora__layer aurora__layer--blue" />
      <div className="aurora__layer aurora__layer--violet" />
      <div className="aurora__grain" />
    </div>
  )
}
