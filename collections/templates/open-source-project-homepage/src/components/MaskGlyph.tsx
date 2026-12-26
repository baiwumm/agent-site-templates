import type { MaskKey } from '../content'

type Props = {
  maskKey: MaskKey
  className?: string
}

function starPoints(cx: number, cy: number, outerR: number, innerR: number, spikes: number) {
  const pts: string[] = []
  const step = Math.PI / spikes
  for (let i = 0; i < spikes * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR
    const angle = -Math.PI / 2 + i * step
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`)
  }
  return pts.join(' ')
}

const CHECKER_POS = [5.1, 10.9, 16.7, 22.5]

export function MaskGlyph({ maskKey, className }: Props) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {maskKey === 'CIRCLE' ? (
        <>
          <circle cx="16" cy="16" r="10.5" />
          <path d="M16 5.5a10.5 10.5 0 0 1 0 21z" fill="currentColor" stroke="none" />
        </>
      ) : null}

      {maskKey === 'RIPPLE' ? (
        <>
          <circle cx="16" cy="16" r="11.5" opacity={0.5} />
          <circle cx="16" cy="16" r="7.5" />
          <circle cx="16" cy="16" r="3" fill="currentColor" stroke="none" />
        </>
      ) : null}

      {maskKey === 'BLINDS' ? (
        <g fill="currentColor" stroke="none">
          <rect x="4.5" y="5" width="4.2" height="22" rx="1" />
          <rect x="10.8" y="5" width="4.2" height="22" rx="1" />
          <rect x="17.1" y="5" width="4.2" height="22" rx="1" />
          <rect x="23.4" y="5" width="4.2" height="22" rx="1" />
        </g>
      ) : null}

      {maskKey === 'CURTAIN' ? (
        <>
          <path d="M5 6h9.5L12 26H5z" fill="currentColor" stroke="none" />
          <path d="M27 6h-9.5L20 26h7z" fill="currentColor" stroke="none" opacity={0.65} />
          <path d="M3.5 6h25" strokeWidth="2" />
        </>
      ) : null}

      {maskKey === 'CLOCK_SWEEP' ? (
        <>
          <circle cx="16" cy="16" r="10.5" />
          <path d="M16 16V5.5A10.5 10.5 0 0 1 25.8 13.1Z" fill="currentColor" stroke="none" />
          <path d="M16 16V8.5M16 16l-5 3" strokeWidth="1.6" />
        </>
      ) : null}

      {maskKey === 'POLYGON' ? (
        <polygon
          points="16,4 26.4,10 26.4,22 16,28 5.6,22 5.6,10"
          fill="currentColor"
          fillOpacity={0.2}
        />
      ) : null}

      {maskKey === 'DIAGONAL' ? (
        <>
          <path d="M5 5h22L5 27z" fill="currentColor" stroke="none" fillOpacity={0.85} />
          <path d="M27 5 5 27" />
        </>
      ) : null}

      {maskKey === 'IRIS' ? (
        <>
          <circle cx="16" cy="16" r="11.5" strokeWidth={1.6} />
          <polygon
            points="16,9.5 21.6,12.75 21.6,19.25 16,22.5 10.4,19.25 10.4,12.75"
            fill="currentColor"
            fillOpacity={0.18}
            strokeWidth={1.5}
          />
          <path
            d="M16 9.5 25.5 10.5M21.6 12.75 25.5 21.5M21.6 19.25 16 27M10.4 19.25 6.5 21.5M10.4 12.75 6.5 10.5M16 9.5 16 5"
            strokeWidth={1.4}
          />
        </>
      ) : null}

      {maskKey === 'CHECKER' ? (
        <g fill="currentColor" stroke="none">
          {CHECKER_POS.flatMap((y, r) =>
            CHECKER_POS.filter((_, c) => (c + r) % 2 === 0).map((x, c) => (
              <rect key={`${r}-${c}-${x}`} x={x} y={y} width={4.8} height={4.8} rx={0.8} />
            )),
          )}
        </g>
      ) : null}

      {maskKey === 'CROSS' ? (
        <path
          d="M13 5h6v8h8v6h-8v8h-6v-8H5v-6h8z"
          fill="currentColor"
          fillOpacity={0.2}
        />
      ) : null}

      {maskKey === 'WAVE' ? (
        <>
          <path d="M4 14c4-9 8-9 12 0s8 9 12 0" strokeWidth={2} />
          <path d="M4 22c4-8 8-8 12 0s8 8 12 0" strokeWidth={1.5} opacity={0.45} />
        </>
      ) : null}

      {maskKey === 'BURST' ? (
        <polygon
          points={starPoints(16, 16, 12, 5.2, 8)}
          fill="currentColor"
          fillOpacity={0.2}
        />
      ) : null}

      {maskKey === 'HOURGLASS' ? (
        <>
          <path d="M7 6h18l-9 10zM16 16l9 10H7z" fill="currentColor" fillOpacity={0.2} strokeWidth={1.6} />
          <path d="M6 4h20M6 28h20" strokeWidth={2} />
        </>
      ) : null}

      {maskKey === 'STAIRCASE' ? (
        <polygon
          points="5,26 5,21 10.5,21 10.5,15.5 16,15.5 16,10 21.5,10 21.5,4.5 27,4.5 27,26"
          fill="currentColor"
          fillOpacity={0.2}
        />
      ) : null}

      {maskKey === 'LATTICE' ? (
        <path
          d="M16 3l5.5 5.5L16 14l-5.5-5.5zM8.5 10.5 14 16l-5.5 5.5L3 16zM23.5 10.5 29 16l-5.5 5.5L18 16zM16 18l5.5 5.5L16 29l-5.5-5.5z"
          strokeWidth={1.6}
        />
      ) : null}
    </svg>
  )
}
