import type { VignetteKind } from '../content'

export function CrosshairMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true" focusable="false">
      <rect x="2.5" y="2.5" width="23" height="23" fill="#F3EFE4" stroke="#22332B" strokeWidth="1.6" />
      <path d="M6 21 L14 8 L22 21 Z" fill="none" stroke="#B4512D" strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 8 V22" stroke="#22332B" strokeWidth="1.3" />
      <circle cx="14" cy="21" r="1.8" fill="#D9C59A" stroke="#22332B" strokeWidth="1" />
    </svg>
  )
}

export function ScaleStamp() {
  const scaleTicks = [0, 1, 2, 3, 4, 5]
  return (
    <svg viewBox="0 0 280 118" className="h-auto w-full" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="stamp-oak-grain" width="20" height="8" patternUnits="userSpaceOnUse">
          <rect width="20" height="8" fill="#D7BC92" />
          <path d="M0 2 C6 1 12 3 20 2 M0 6 C7 5 13 7 20 5" fill="none" stroke="#8B6B42" strokeWidth="0.6" opacity="0.6" />
        </pattern>
        <pattern id="stamp-lime-dot" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#F5F0E4" />
          <circle cx="1.5" cy="1.5" r="0.7" fill="#5C7261" opacity="0.55" />
          <circle cx="4.5" cy="4.5" r="0.7" fill="#5C7261" opacity="0.45" />
        </pattern>
        <pattern id="stamp-stone-line" width="8" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="8" height="6" fill="#8A948B" />
          <path d="M0 0 H8" stroke="#22332B" strokeWidth="1" opacity="0.35" />
        </pattern>
      </defs>

      {/* North arrow rosette */}
      <circle cx="46" cy="54" r="31" fill="#FAF7EE" stroke="#22332B" strokeWidth="1" />
      <circle cx="46" cy="54" r="25" fill="none" stroke="#5C7261" strokeWidth="0.7" strokeDasharray="2 3" />
      <path d="M46 18 V90 M10 54 H82" stroke="#22332B" strokeWidth="0.6" opacity="0.5" />
      <path d="M46 26 L37 58 L46 51 Z" fill="#B4512D" />
      <path d="M46 26 L55 58 L46 51 Z" fill="#F3EFE4" stroke="#22332B" strokeWidth="1" />
      <path d="M46 78 L39 56 L46 60 L53 56 Z" fill="none" stroke="#22332B" strokeWidth="0.8" opacity="0.7" />
      <text x="46" y="14" textAnchor="middle" fill="#22332B" fontFamily="IBM Plex Mono, monospace" fontSize="10" fontWeight="600">
        N
      </text>

      {/* Graphic scale bar */}
      <text x="96" y="24" fill="#22332B" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" letterSpacing="0.8">
        GRAPHIC SCALE · 1:20
      </text>
      {[0, 1, 2, 3, 4].map((index) => (
        <rect
          key={index}
          x={96 + index * 30}
          y={34}
          width={30}
          height={11}
          fill={index === 0 ? '#B4512D' : index % 2 === 0 ? '#22332B' : '#FAF7EE'}
          stroke="#22332B"
          strokeWidth="0.9"
        />
      ))}
      {scaleTicks.map((tick) => (
        <g key={tick}>
          <path d={`M${96 + tick * 30} 45 V49`} stroke="#22332B" strokeWidth="0.9" />
          <text
            x={96 + tick * 30}
            y={61}
            textAnchor="middle"
            fill="#22332B"
            fontFamily="IBM Plex Mono, monospace"
            fontSize="9"
          >
            {tick}
          </text>
        </g>
      ))}
      <text x="254" y="61" fill="#5C7261" fontFamily="IBM Plex Mono, monospace" fontSize="8.5">
        m
      </text>

      {/* Material specimen swatches */}
      <g>
        <rect x="96" y="76" width="48" height="20" fill="url(#stamp-oak-grain)" stroke="#22332B" strokeWidth="0.8" />
        <text x="120" y="108" textAnchor="middle" fill="#46584E" fontFamily="IBM Plex Mono, monospace" fontSize="8.5">
          OAK
        </text>

        <rect x="152" y="76" width="48" height="20" fill="url(#stamp-lime-dot)" stroke="#22332B" strokeWidth="0.8" />
        <text x="176" y="108" textAnchor="middle" fill="#46584E" fontFamily="IBM Plex Mono, monospace" fontSize="8.5">
          LIME
        </text>

        <rect x="208" y="76" width="48" height="20" fill="url(#stamp-stone-line)" stroke="#22332B" strokeWidth="0.8" />
        <text x="232" y="108" textAnchor="middle" fill="#46584E" fontFamily="IBM Plex Mono, monospace" fontSize="8.5">
          GRANITE
        </text>
      </g>

      <path d="M12 114 H88" stroke="#CFC8B6" strokeWidth="1" />
      <text x="14" y="110" fill="#5C7261" fontFamily="IBM Plex Mono, monospace" fontSize="7.5" letterSpacing="0.6">
        MS-01
      </text>
    </svg>
  )
}

export function CommissionVignette({ kind, label }: { kind: VignetteKind; label: string }) {
  const hatchId = `vg-hatch-${kind}`
  return (
    <figure className="overflow-hidden rounded-xs border border-rule bg-vellum">
      <svg viewBox="0 0 180 120" className="block h-auto w-full" aria-hidden="true" focusable="false">
        <defs>
          <pattern id={hatchId} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0 V7" stroke="#B4512D" strokeWidth="0.8" opacity="0.35" />
          </pattern>
        </defs>

        {/* Corner registration ticks */}
        <path d="M10 8 V14 M7 11 H13 M170 8 V14 M167 11 H173 M10 106 V112 M7 109 H13 M170 106 V112 M167 109 H173" stroke="#5C7261" strokeWidth="0.9" />

        {kind === 'truss' && (
          <g fill="none" strokeLinejoin="round" strokeLinecap="round">
            {/* Rafters and tie beam */}
            <path d="M28 86 L90 30 L152 86" stroke="#22332B" strokeWidth="2.2" />
            <path d="M36 86 L90 39 L144 86" stroke="#22332B" strokeWidth="1" opacity="0.6" />
            <rect x="24" y="86" width="132" height="9" fill={`url(#${hatchId})`} stroke="#22332B" strokeWidth="1.8" />
            {/* King post & struts */}
            <path d="M86 32 H94 V86 H86 Z" fill="#F3EFE4" stroke="#22332B" strokeWidth="1.6" />
            <path d="M88 68 L60 86 M92 68 L120 86" stroke="#22332B" strokeWidth="2.2" />
            {/* Strain gussets */}
            <circle cx="90" cy="42" r="3" fill="#D9C59A" stroke="#22332B" strokeWidth="1" />
            {/* Scarf splice on tie beam */}
            <path d="M106 86 L115 91 L112 91 L117 95" stroke="#B4512D" strokeWidth="2.2" />
            <circle cx="111" cy="90.5" r="1.6" fill="#B4512D" />
            {/* Sill wall posts */}
            <path d="M28 95 V103 M152 95 V103" stroke="#22332B" strokeWidth="2" />
            {/* Span dimension */}
            <path d="M24 109 H156 M28 105 V111 M152 105 V111" stroke="#5C7261" strokeWidth="0.8" strokeDasharray="3 2" />
          </g>
        )}

        {kind === 'vault' && (
          <g fill="none" strokeLinecap="round">
            <path d="M30 94 A60 60 0 0 1 150 94" stroke="#22332B" strokeWidth="2" />
            <path d="M44 94 A46 46 0 0 1 136 94" stroke="#22332B" strokeWidth="1.4" />
            {/* Voussoir joints */}
            {[25, 50, 75, 105, 130, 155].map((deg) => {
              const rad = (deg * Math.PI) / 180
              const x1 = 90 - 46 * Math.cos(rad)
              const y1 = 94 - 46 * Math.sin(rad)
              const x2 = 90 - 60 * Math.cos(rad)
              const y2 = 94 - 60 * Math.sin(rad)
              return <path key={deg} d={`M${x1.toFixed(2)} ${y1.toFixed(2)} L${x2.toFixed(2)} ${y2.toFixed(2)}`} stroke="#22332B" strokeWidth="0.9" />
            })}
            {/* Imposts & springing walls */}
            <rect x="20" y="94" width="24" height="9" fill="#F3EFE4" stroke="#22332B" strokeWidth="1.3" />
            <rect x="136" y="94" width="24" height="9" fill="#F3EFE4" stroke="#22332B" strokeWidth="1.3" />
            <path d="M22 103 H156" stroke="#22332B" strokeWidth="1.8" />
            {/* Lime render coat highlight */}
            <path d="M46 94 A44 44 0 0 1 134 94" stroke="#B4512D" strokeWidth="2.4" strokeDasharray="10 4" />
            <path d="M54 76 A38 38 0 0 1 126 76" stroke={`url(#${hatchId})`} strokeWidth="4" opacity="0.5" />
            <path d="M90 40 V98 M87 48 L90 44 L93 48" stroke="#5C7261" strokeWidth="0.9" strokeDasharray="2 2" />
          </g>
        )}

        {kind === 'gable' && (
          <g fill="none" strokeLinejoin="round">
            {/* Stone ground storey */}
            <rect x="44" y="66" width="92" height="36" fill="#F3EFE4" stroke="#22332B" strokeWidth="1.6" />
            <path d="M44 75 H136 M44 84 H136 M44 93 H136 M62 66 V75 M92 66 V75 M120 66 V75 M76 75 V84 M108 75 V84 M58 84 V93 M98 84 V93 M126 84 V93" stroke="#5C7261" strokeWidth="0.7" opacity="0.65" />
            {/* Timber gable frame */}
            <path d="M40 66 L90 28 L140 66" stroke="#22332B" strokeWidth="2.2" />
            <rect x="46" y="63" width="88" height="5" fill="#D9C59A" stroke="#22332B" strokeWidth="1.2" />
            <path d="M90 31 V63 M62 50 L78 63 M118 50 L102 63" stroke="#22332B" strokeWidth="1.5" />
            {/* Hoist beam & loft door */}
            <path d="M90 22 V32 M86 22 H98" stroke="#B4512D" strokeWidth="2" />
            <rect x="83" y="46" width="14" height="17" fill="#F8F5EC" stroke="#22332B" strokeWidth="1.1" />
            {/* Windows */}
            <rect x="56" y="77" width="13" height="16" fill="#FAF7EE" stroke="#22332B" strokeWidth="1.2" />
            <path d="M62.5 77 V93 M56 85 H69" stroke="#22332B" strokeWidth="0.9" />
            <rect x="111" y="77" width="13" height="16" fill="#FAF7EE" stroke="#22332B" strokeWidth="1.2" />
            <path d="M117.5 77 V93 M111 85 H124" stroke="#22332B" strokeWidth="0.9" />
            {/* Sill repair callout line */}
            <path d="M44 100 H136" stroke="#B4512D" strokeWidth="2.2" />
            <path d="M24 106 C40 103 52 109 68 106 C84 103 96 109 112 106 C128 103 142 109 158 106" stroke="#5C7261" strokeWidth="1" opacity="0.7" />
          </g>
        )}

        {kind === 'casement' && (
          <g fill="none" strokeLinejoin="round">
            {/* Boarded shutter open on left */}
            <rect x="18" y="18" width="22" height="84" fill="#EFE6CF" stroke="#22332B" strokeWidth="1.5" />
            <path d="M25 18 V102 M32 18 V102" stroke="#5C7261" strokeWidth="0.7" />
            <path d="M18 32 H39 M18 88 H39" stroke="#B4512D" strokeWidth="2" />
            {/* Outer window frame */}
            <rect x="40" y="18" width="96" height="84" fill="#F8F5EC" stroke="#22332B" strokeWidth="2" />
            <path d="M88 18 V102" stroke="#22332B" strokeWidth="1.8" />
            <path d="M40 60 H136" stroke="#22332B" strokeWidth="1.4" />
            {/* Right casement glazing bars */}
            <path d="M112 60 V102 M88 81 H136" stroke="#22332B" strokeWidth="1.1" />
            {/* Left casement diamond leaded quarries */}
            <path d="M44 30 L56 20 L88 52 L62 60 L44 42 M56 60 L74 42 L88 56 M64 60 L88 36" stroke="#5C7261" strokeWidth="0.65" opacity="0.8" />
            <path d="M44 78 L58 62 M44 94 L64 74 L88 98" stroke="#5C7261" strokeWidth="0.65" opacity="0.8" />
            {/* Iron strap hinges */}
            <path d="M42 34 H70 M42 88 H70" stroke="#B4512D" strokeWidth="2" strokeLinecap="round" />
            <circle cx="44" cy="34" r="1.8" fill="#B4512D" />
            <circle cx="44" cy="88" r="1.8" fill="#B4512D" />
            {/* Sill */}
            <path d="M34 102 H144" stroke="#22332B" strokeWidth="2.2" />
          </g>
        )}
      </svg>
      <figcaption className="truncate border-t border-rule bg-card px-2 py-1 font-mono text-[9px] tracking-tight text-ink-soft">
        {label}
      </figcaption>
    </figure>
  )
}
