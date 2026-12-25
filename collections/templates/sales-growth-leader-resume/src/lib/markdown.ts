import { content, quotaAverage, trackLabel, type Content } from '../content'

/** Plain-text Markdown rendering of the whole document, for "Copy Markdown CV". */
export function buildMarkdownCv(c: Content = content): string {
  const out: string[] = []
  const push = (line = '') => out.push(line)

  push(`# ${c.masthead.name}`)
  push()
  push(`**${c.masthead.headline}**`)
  push()
  push(`${c.masthead.location} · ${c.masthead.email}`)
  push()

  push(`## ${c.masthead.summaryHeading}`)
  push()
  for (const paragraph of c.masthead.summary) {
    push(paragraph)
    push()
  }

  push(`## ${c.scoreboard.ariaLabel}`)
  push()
  push('| Metric | Value | Note |')
  push('| --- | --- | --- |')
  push(`| ${c.scoreboard.arr.label} | ${c.scoreboard.arr.from} → ${c.scoreboard.arr.to} ${c.scoreboard.arr.suffix} | ${c.scoreboard.arr.caption} |`)
  push(`| ${c.scoreboard.quotaMetric.label} | ${quotaAverage()}% | ${c.scoreboard.quotaMetric.note} |`)
  for (const metric of c.scoreboard.metrics) {
    push(`| ${metric.label} | ${metric.value} | ${metric.note} |`)
  }
  push()

  push(`## ${c.quota.title} ${c.quota.versus}`)
  push()
  push(`| ${c.quota.tableHead[0]} | ${c.quota.tableHead[1]} |`)
  push('| --- | --- |')
  for (const quarter of c.quota.quarters) {
    push(`| ${quarter.label} | ${quarter.value}% |`)
  }
  push()

  push(`## ${c.experience.title}`)
  for (const role of c.experience.roles) {
    push()
    push(`### ${role.title} — ${role.company}`)
    push()
    push(`${role.tenure} · ${role.region} · ${role.tracks.map((id) => trackLabel(id)).join(', ')}`)
    push()
    push(role.lead)
    push()
    for (const bullet of role.bullets) {
      push(`- ${bullet}`)
    }
    push()
    push(`**${c.experience.playbook.kicker}: ${role.playbook.name}**`)
    push()
    push(`- ${c.experience.playbook.dealSize}: ${role.playbook.dealSize}`)
    push(`- ${c.experience.playbook.championStrategy}: ${role.playbook.championStrategy}`)
    push(`- ${c.experience.playbook.expansionMotion}: ${role.playbook.expansionMotion}`)
    push(`- ${c.experience.playbook.outcome}: ${role.playbook.outcome}`)
  }
  push()

  push(`## ${c.credentials.competenciesHeading}`)
  push()
  for (const item of c.credentials.competencies) {
    push(`- **${item.name}** — ${item.detail}`)
  }
  push()

  push(`## ${c.credentials.advisoryHeading}`)
  push()
  for (const item of c.credentials.advisory) {
    push(`- **${item.role} · ${item.org}** (${item.tenure}) — ${item.detail}`)
  }
  push()

  push(`## ${c.credentials.educationHeading}`)
  push()
  push(`- **${c.credentials.education.degree}**, ${c.credentials.education.school} — ${c.credentials.education.detail}`)
  push()

  return out.join('\n').trimEnd()
}
