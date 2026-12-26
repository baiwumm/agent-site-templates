import { content } from '../content'

export function buildPlainRecord(): string {
  const { candidate, summary, coreCompetencies, roles, commissions, proficiencies, education, credentials } =
    content

  const lines: string[] = [
    candidate.name,
    candidate.title,
    candidate.locationLine,
    `Email: ${candidate.email}`,
    `Portfolio: ${candidate.website}`,
    '',
    'Summary',
    summary,
    '',
    'Core competencies',
    coreCompetencies.join(', '),
    '',
    'Professional experience',
  ]

  for (const role of roles) {
    lines.push(`${role.title} — ${role.organization}`)
    lines.push(`${role.location} · ${role.dates}`)
    for (const bullet of role.bullets) lines.push(`- ${bullet}`)
    lines.push('')
  }

  lines.push('Selected commissions')
  for (const item of commissions) {
    lines.push(`${item.title} (${item.code}) — ${item.client}`)
    lines.push(`${item.location} · ${item.dates}`)
    for (const outcome of item.outcomes) lines.push(`- ${outcome}`)
    lines.push('')
  }

  lines.push('Technical proficiencies')
  for (const skill of proficiencies) {
    lines.push(`- ${skill.name}: ${skill.level} (${skill.years} years)`)
  }

  lines.push('', 'Education', education.qualification, `${education.school} · ${education.dates}`, education.detail, '', 'Credentials & memberships')
  for (const item of credentials) lines.push(`- ${item}`)

  return lines.join('\n')
}
