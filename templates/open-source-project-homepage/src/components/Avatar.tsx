type Props = {
  initials: string
  name: string
  role: string
}

export function Avatar({ initials, name, role }: Props) {
  return (
    <div className="avatar" role="img" tabIndex={0} aria-label={`${name}, ${role}`}>
      <span aria-hidden="true">{initials}</span>
      <span className="avatar-tip" aria-hidden="true">
        <span className="avatar-tip-name">{name}</span>
        <span className="avatar-tip-role">{role}</span>
      </span>
    </div>
  )
}
