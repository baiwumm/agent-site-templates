function toChannels(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ]
}

function toHex(value: number): string {
  return Math.round(value).toString(16).padStart(2, '0')
}

// Mix an accent toward the dark newsroom ink so small text stays legible on tinted pills.
export function accentTextColor(hex: string): string {
  const [r, g, b] = toChannels(hex)
  return `#${toHex(r * 0.52 + 20 * 0.48)}${toHex(g * 0.52 + 27 * 0.48)}${toHex(b * 0.52 + 45 * 0.48)}`
}

export function accentTintStyle(hex: string): { backgroundColor: string; color: string } {
  return {
    backgroundColor: `${hex}16`,
    color: accentTextColor(hex),
  }
}
