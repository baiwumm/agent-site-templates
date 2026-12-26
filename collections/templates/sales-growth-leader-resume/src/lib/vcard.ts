import { content } from '../content'

function escapeVCard(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
}

export function buildVCard(): string {
  const { candidate, summary } = content
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVCard(candidate.lastName)};${escapeVCard(candidate.firstName)};;;`,
    `FN:${escapeVCard(candidate.name)}`,
    `TITLE:${escapeVCard(candidate.title)}`,
    `ORG:${escapeVCard(candidate.organization)}`,
    `EMAIL;TYPE=INTERNET:${escapeVCard(candidate.email)}`,
    `URL:${escapeVCard(candidate.website)}`,
    `ADR;TYPE=WORK:;;;${escapeVCard(candidate.district)};${escapeVCard(candidate.region)};;`,
    `NOTE:${escapeVCard(summary.slice(0, 180))}...`,
    'END:VCARD',
  ]
  return `${lines.join('\r\n')}\r\n`
}

export function downloadVCard(): void {
  const blob = new Blob([buildVCard()], { type: 'text/vcard;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'maren-solberg.vcf'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}
