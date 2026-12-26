import { useState } from 'react'
import { content, type CalloutId } from '../content'

const PIN_LAYOUT: Record<
  CalloutId,
  {
    badgeX: number
    badgeY: number
    targetX: number
    targetY: number
    segments: string
  }
> = {
  '01': {
    badgeX: 436,
    badgeY: 134,
    targetX: 436,
    targetY: 199,
    segments: 'M436 147 V196',
  },
  '02': {
    badgeX: 76,
    badgeY: 206,
    targetX: 153,
    targetY: 206,
    segments: 'M90 206 H150',
  },
  '03': {
    badgeX: 724,
    badgeY: 264,
    targetX: 724,
    targetY: 164,
    segments: 'M724 251 V228 M724 184 V167',
  },
  '04': {
    badgeX: 646,
    badgeY: 264,
    targetX: 646,
    targetY: 150,
    segments: 'M646 251 V228 M646 184 V153',
  },
}

const CALLOUT_IDS: CalloutId[] = ['01', '02', '03', '04']

function JoineryDrawing({
  active,
  onSelect,
}: {
  active: CalloutId
  onSelect: (id: CalloutId) => void
}) {
  const groupClass = (id: CalloutId) =>
    active === id ? 'callout-group callout-active' : 'callout-group'

  const lathRows = [110, 121, 132, 143, 154, 165, 176]
  const keyGrooves = [120, 131, 142, 153, 164, 175]
  const plinthJoints = [218, 330, 442, 554, 666, 778]

  return (
    <svg
      viewBox="0 0 1040 384"
      className="block h-auto w-full select-none"
      role="img"
      aria-labelledby="joinery-svg-title joinery-svg-desc"
    >
      <title id="joinery-svg-title">
        Orthographic elevation of an oak timber frame with a stopped-splayed scarf joint, drawbored oak
        pegs and lime-plastered infill
      </title>
      <desc id="joinery-svg-desc">
        Survey plate showing four numbered details: 01 stopped-splayed scarf splice on the mid-rail, 02
        riven oak pegs in drawbored mortises and splice, 03 combed lime render scratch-coat key, and 04
        ventilated cavity behind riven oak laths. Use the four callout buttons below to inspect each note.
      </desc>

      <defs>
        <pattern id="jt-grain" width="80" height="16" patternUnits="userSpaceOnUse">
          <rect width="80" height="16" fill="#EFE5CF" />
          <path
            d="M0 3 C20 1 45 5 80 3 M0 10 C25 12 55 8 80 11"
            fill="none"
            stroke="#8E7452"
            strokeWidth="0.65"
            opacity="0.55"
          />
          <path d="M18 6 C26 4 32 8 40 6" fill="none" stroke="#8E7452" strokeWidth="0.5" opacity="0.4" />
        </pattern>

        <pattern
          id="jt-grain-post"
          width="80"
          height="16"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(90)"
        >
          <rect width="80" height="16" fill="#EFE5CF" />
          <path
            d="M0 3 C20 1 45 5 80 3 M0 10 C25 12 55 8 80 11"
            fill="none"
            stroke="#8E7452"
            strokeWidth="0.65"
            opacity="0.55"
          />
          <path d="M18 6 C26 4 32 8 40 6" fill="none" stroke="#8E7452" strokeWidth="0.5" opacity="0.4" />
        </pattern>

        <pattern id="jt-endgrain" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#E6D2A8" />
          <circle cx="6" cy="6" r="4.2" fill="none" stroke="#8B6B42" strokeWidth="0.5" opacity="0.7" />
          <circle cx="6" cy="6" r="2.1" fill="none" stroke="#8B6B42" strokeWidth="0.45" opacity="0.7" />
        </pattern>

        <pattern
          id="jt-stone-hatch"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="8" height="8" fill="#E8E3D5" />
          <path d="M0 0 V8" stroke="#7C867D" strokeWidth="0.85" opacity="0.5" />
        </pattern>

        <pattern id="jt-lime-stipple" width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="#F3EEE1" />
          <circle cx="2" cy="3" r="0.65" fill="#5C7261" opacity="0.5" />
          <circle cx="7" cy="8" r="0.55" fill="#5C7261" opacity="0.42" />
          <circle cx="8" cy="2" r="0.45" fill="#5C7261" opacity="0.36" />
        </pattern>

        <pattern id="jt-lath-bg" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#DFD5BE" />
          <path d="M0 11 H12" stroke="#8E7452" strokeWidth="1" opacity="0.35" />
        </pattern>

        <marker
          id="jt-dim-arrow"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M1 1.5 L9 5 L1 8.5 Z" fill="#22332B" />
        </marker>
        <marker
          id="jt-air-arrow"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M1 1.5 L9 5 L1 8.5" fill="none" stroke="#B4512D" strokeWidth="1.5" />
        </marker>
      </defs>

      {/* Sheet border, ruler ticks, registration crosshairs */}
      <rect x="8" y="8" width="1024" height="368" fill="#FAF7EE" stroke="#22332B" strokeWidth="1.3" />
      <rect
        x="14"
        y="14"
        width="1012"
        height="356"
        fill="none"
        stroke="#22332B"
        strokeWidth="0.5"
        opacity="0.45"
      />
      {Array.from({ length: 62 }, (_, i) => 34 + i * 16).map((x, i) => (
        <path
          key={x}
          d={`M${x} 14 V${i % 5 === 0 ? 23 : 18}`}
          stroke="#5C7261"
          strokeWidth="0.6"
          opacity="0.45"
        />
      ))}
      <path
        d="M22 28 H34 M28 22 V34 M1006 28 H1018 M1012 22 V34 M22 356 H34 M28 350 V362 M1006 356 H1018 M1012 350 V362"
        stroke="#B4512D"
        strokeWidth="0.9"
        opacity="0.8"
      />
      <text
        x="42"
        y="39"
        fill="#46584E"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="10"
        letterSpacing="1.2"
      >
        ORTHOGRAPHIC ELEVATION · BAY B—B
      </text>

      {/* Granite plinth and lime mortar bed */}
      <rect
        x="110"
        y="303"
        width="792"
        height="22"
        fill="url(#jt-stone-hatch)"
        stroke="#22332B"
        strokeWidth="1.6"
      />
      {plinthJoints.map((x) => (
        <path key={x} d={`M${x} 303 V325`} stroke="#22332B" strokeWidth="1.1" />
      ))}
      <rect x="110" y="300" width="792" height="3" fill="#D9C59A" stroke="#22332B" strokeWidth="0.8" />
      <text
        x="132"
        y="283"
        fill="#46584E"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="9.5"
        letterSpacing="0.5"
      >
        LIME BED 12 mm
      </text>
      <path d="M214 280 L238 299" stroke="#5C7261" strokeWidth="0.85" />
      <circle cx="238" cy="299" r="1.9" fill="#5C7261" />

      {/* Upper plate datum ticks */}
      <path d="M108 52 V64 M912 52 V64" stroke="#5C7261" strokeWidth="0.9" />

      {/* Wall plate */}
      <rect
        x="108"
        y="64"
        width="804"
        height="40"
        fill="url(#jt-grain)"
        stroke="#22332B"
        strokeWidth="1.8"
      />
      <text
        x="424"
        y="52"
        textAnchor="middle"
        fill="#46584E"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="9.5"
        letterSpacing="0.8"
      >
        OAK WALL PLATE 180 × 200
      </text>
      <path d="M424 55 V64" stroke="#5C7261" strokeWidth="0.8" />

      {/* Lime-plastered infill section (x=604..828, y=104..186) */}
      <rect x="604" y="104" width="224" height="82" fill="url(#jt-lime-stipple)" />

      <g data-callout="04" className={groupClass('04')} onClick={() => onSelect('04')}>
        <rect x="604" y="104" width="68" height="82" fill="url(#jt-lath-bg)" stroke="#22332B" strokeWidth="0.9" />
        <rect x="604" y="104" width="10" height="82" fill="url(#jt-grain-post)" stroke="#22332B" strokeWidth="1" />
        {lathRows.map((y) => (
          <rect
            key={y}
            x="614"
            y={y}
            width="22"
            height="4"
            fill="#EADBC0"
            stroke="#22332B"
            strokeWidth="0.7"
          />
        ))}
        <path
          d="M649 174 V120"
          stroke="#B4512D"
          strokeWidth="1.2"
          markerEnd="url(#jt-air-arrow)"
          className="callout-detail-accent"
        />
        <path
          d="M663 174 V120"
          stroke="#B4512D"
          strokeWidth="1.2"
          markerEnd="url(#jt-air-arrow)"
          className="callout-detail-accent"
        />
        <rect className="callout-zone" x="605.5" y="105.5" width="65" height="79" rx="2" />
      </g>

      <g data-callout="03" className={groupClass('03')} onClick={() => onSelect('03')}>
        <rect x="672" y="104" width="76" height="82" fill="#EDE3CB" stroke="#22332B" strokeWidth="0.9" />
        {keyGrooves.map((y) => (
          <path
            key={y}
            d={`M674 ${y} L746 ${y - 12}`}
            stroke="#8E7452"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        ))}
        <path
          d="M674 125 L746 113 M674 147 L746 135 M674 169 L746 157"
          stroke="#B4512D"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.85"
          className="callout-detail-accent"
        />
        <path
          d="M672 114 l-5 4 l5 4 M672 138 l-5 4 l5 4 M672 162 l-5 4 l5 4"
          fill="none"
          stroke="#22332B"
          strokeWidth="1"
        />
        <rect className="callout-zone" x="673.5" y="105.5" width="73" height="79" rx="2" />
      </g>

      {/* Finished float & limewash band */}
      <rect x="748" y="104" width="80" height="82" fill="url(#jt-lime-stipple)" />
      <path d="M758 104 V186 M768 104 V186" stroke="#5C7261" strokeWidth="0.7" strokeDasharray="3 3" opacity="0.8" />
      <path d="M822 104 V186" stroke="#22332B" strokeWidth="1.5" />
      <text
        x="792"
        y="140"
        textAnchor="middle"
        fill="#22332B"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="8.5"
        letterSpacing="0.6"
      >
        LIME FLOAT
      </text>
      <text
        x="792"
        y="153"
        textAnchor="middle"
        fill="#5C7261"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="8"
        letterSpacing="0.6"
      >
        &amp; LIMEWASH
      </text>
      <rect x="604" y="104" width="224" height="82" fill="none" stroke="#22332B" strokeWidth="1.4" />

      {/* Diagonal wind brace */}
      <path
        d="M192 158 L252 104 L272 104 L192 180 Z"
        fill="url(#jt-grain)"
        stroke="#22332B"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="211" cy="163" r="4" fill="url(#jt-endgrain)" stroke="#22332B" strokeWidth="1" />
      <circle cx="259" cy="113" r="4" fill="url(#jt-endgrain)" stroke="#22332B" strokeWidth="1" />

      {/* Mid-rail left half and right half with complementary stopped-splayed scarf seam */}
      <polygon
        points="192,186 396,186 456,206 476,206 476,226 192,226"
        fill="url(#jt-grain)"
        stroke="#22332B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon
        points="396,186 828,186 828,226 476,226 476,206 456,206"
        fill="url(#jt-grain)"
        stroke="#22332B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Projecting tenon ends */}
      <rect x="104" y="192" width="28" height="28" fill="url(#jt-grain)" stroke="#22332B" strokeWidth="1.6" />
      <rect x="888" y="192" width="24" height="28" fill="url(#jt-grain)" stroke="#22332B" strokeWidth="1.6" />

      {/* Principal posts */}
      <rect x="132" y="104" width="60" height="198" fill="url(#jt-grain-post)" stroke="#22332B" strokeWidth="1.8" />
      <rect x="828" y="104" width="60" height="198" fill="url(#jt-grain-post)" stroke="#22332B" strokeWidth="1.8" />

      {/* Intermediate stud */}
      <rect x="576" y="104" width="28" height="82" fill="url(#jt-grain-post)" stroke="#22332B" strokeWidth="1.6" />
      <circle cx="590" cy="122" r="3.5" fill="url(#jt-endgrain)" stroke="#22332B" strokeWidth="0.9" />

      {/* Hidden mortise & tenon lines */}
      <rect
        x="134"
        y="192"
        width="56"
        height="28"
        fill="none"
        stroke="#22332B"
        strokeWidth="1.1"
        strokeDasharray="5 4"
      />
      <rect
        x="830"
        y="192"
        width="56"
        height="28"
        fill="none"
        stroke="#22332B"
        strokeWidth="1.1"
        strokeDasharray="5 4"
      />
      <path
        d="M150 68 V100 M174 68 V100 M846 68 V100 M870 68 V100"
        stroke="#22332B"
        strokeWidth="1"
        strokeDasharray="4 3"
      />
      <text
        x="162"
        y="244"
        textAnchor="middle"
        fill="#46584E"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="8"
        letterSpacing="0.4"
      >
        M&amp;T
      </text>
      <text
        x="858"
        y="244"
        textAnchor="middle"
        fill="#46584E"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="8"
        letterSpacing="0.4"
      >
        M&amp;T
      </text>

      {/* Callout group 01: scarf splice */}
      <g data-callout="01" className={groupClass('01')} onClick={() => onSelect('01')}>
        <path
          d="M396 186 L456 206 L476 206 L476 226"
          fill="none"
          stroke="#B4512D"
          strokeWidth="2.2"
          strokeLinejoin="round"
          className="callout-detail-accent"
          opacity={active === '01' ? 1 : 0.55}
        />
        <rect className="callout-zone" x="386" y="178" width="102" height="56" rx="3" />
      </g>

      {/* Callout group 02: oak pegs */}
      <g data-callout="02" className={groupClass('02')} onClick={() => onSelect('02')}>
        {[
          { cx: 162, cy: 206, r: 8.5 },
          { cx: 858, cy: 206, r: 8 },
          { cx: 420, cy: 211, r: 6.5 },
          { cx: 456, cy: 215, r: 6 },
        ].map((peg) => (
          <g key={`${peg.cx}-${peg.cy}`}>
            <circle
              cx={peg.cx}
              cy={peg.cy}
              r={peg.r}
              fill="url(#jt-endgrain)"
              stroke={active === '02' ? '#B4512D' : '#22332B'}
              strokeWidth={active === '02' ? 2.2 : 1.6}
            />
            <circle cx={peg.cx} cy={peg.cy} r={peg.r * 0.42} fill="none" stroke="#8B6B42" strokeWidth="0.7" />
          </g>
        ))}
        <circle
          cx="162"
          cy="203.5"
          r="8.5"
          fill="none"
          stroke="#B4512D"
          strokeWidth="0.9"
          strokeDasharray="2 2"
        />
        <rect className="callout-zone" x="141" y="185" width="42" height="42" rx="3" />
      </g>

      {/* Clear-bay horizontal dimension */}
      <path d="M192 327 V352 M828 327 V352" stroke="#5C7261" strokeWidth="0.8" />
      <path
        d="M192 348 H828"
        stroke="#22332B"
        strokeWidth="0.9"
        markerStart="url(#jt-dim-arrow)"
        markerEnd="url(#jt-dim-arrow)"
      />
      <rect x="476" y="340" width="68" height="16" fill="#FAF7EE" />
      <text
        x="510"
        y="352"
        textAnchor="middle"
        fill="#22332B"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="11"
        fontWeight="500"
      >
        3600
      </text>
      <text
        x="510"
        y="365"
        textAnchor="middle"
        fill="#5C7261"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="8"
        letterSpacing="1"
      >
        CLEAR BAY / mm
      </text>

      {/* Vertical wall height dimension on right */}
      <path d="M912 64 H962 M902 303 H962" stroke="#5C7261" strokeWidth="0.8" />
      <path
        d="M952 64 V303"
        stroke="#22332B"
        strokeWidth="0.9"
        markerStart="url(#jt-dim-arrow)"
        markerEnd="url(#jt-dim-arrow)"
      />
      <rect x="943" y="166" width="18" height="36" fill="#FAF7EE" />
      <text
        x="956"
        y="184"
        textAnchor="middle"
        fill="#22332B"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="10.5"
        transform="rotate(-90 956 184)"
      >
        2700
      </text>

      {/* Numbered interactive pin badges and broken leaders */}
      {CALLOUT_IDS.map((id) => {
        const pin = PIN_LAYOUT[id]
        const isActive = active === id
        return (
          <g
            key={id}
            data-pin={id}
            className="cursor-pointer"
            aria-hidden="true"
            onClick={() => onSelect(id)}
          >
            <path
              d={pin.segments}
              fill="none"
              stroke={isActive ? '#B4512D' : '#22332B'}
              strokeWidth={isActive ? 1.35 : 0.9}
              opacity={isActive ? 1 : 0.75}
            />
            <circle cx={pin.targetX} cy={pin.targetY} r="2.6" fill={isActive ? '#B4512D' : '#22332B'} />
            <circle
              cx={pin.badgeX}
              cy={pin.badgeY}
              r="14"
              fill={isActive ? '#B4512D' : '#FAF7EE'}
              stroke={isActive ? '#B4512D' : '#22332B'}
              strokeWidth="1.5"
            />
            <circle
              cx={pin.badgeX}
              cy={pin.badgeY}
              r="11"
              fill="none"
              stroke={isActive ? '#FAF7EE' : '#CFC8B6'}
              strokeWidth="0.6"
            />
            <text
              x={pin.badgeX}
              y={pin.badgeY + 4}
              textAnchor="middle"
              fill={isActive ? '#FAF7EE' : '#22332B'}
              fontFamily="IBM Plex Mono, monospace"
              fontSize="11"
              fontWeight="600"
            >
              {id}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function JoineryExhibit() {
  const [activeId, setActiveId] = useState<CalloutId>('01')
  const active = content.callouts.find((item) => item.id === activeId) ?? content.callouts[0]

  return (
    <div className="overflow-hidden rounded-sm border border-ink/25 bg-card shadow-[0_14px_34px_-26px_rgba(34,51,43,0.35)]">
      <div className="flex flex-wrap items-end justify-between gap-2 px-4 pt-3.5 pb-3 sm:px-5">
        <div>
          <div className="mb-1 flex items-center gap-2.5">
            <span className="plate-eyebrow">Plate 01 · Structural specimen</span>
            <span className="h-px w-10 bg-rule sm:w-20" aria-hidden="true" />
          </div>
          <h2 className="font-serif text-xl leading-tight font-semibold text-ink sm:text-[22px]">
            Oak scarf splice &amp; lime infill elevation
          </h2>
        </div>
        <span className="rounded-xs border border-ink/20 bg-vellum px-2 py-1 font-mono text-[10px] tracking-wider text-ink-soft uppercase">
          Sheet 01 / Detail bay B—B
        </span>
      </div>

      <div className="px-2.5 sm:px-3.5">
        <JoineryDrawing active={activeId} onSelect={setActiveId} />
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-y border-rule bg-vellum px-4 py-1.5 font-mono text-[10px] text-ink-soft">
        <span className="font-medium text-ink">FIG. A · TIMBER &amp; LIME BUILD-UP</span>
        <span>ORTHOGRAPHIC · SCALE 1:10</span>
        <span>UNITS mm · TOLERANCE ±1.5</span>
      </div>

      <div className="grid grid-cols-2 gap-2 p-3.5 md:grid-cols-4" role="group" aria-label="Inspect joinery callouts">
        {content.callouts.map((item) => {
          const isActive = item.id === activeId
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveId(item.id)}
              className={`flex cursor-pointer items-center gap-2 rounded-xs border px-2.5 py-2 text-left transition-colors duration-150 ${
                isActive
                  ? 'border-rust bg-rust text-vellum shadow-xs'
                  : 'border-rule bg-vellum text-ink hover:border-rust/60 hover:bg-ochre-soft/45'
              }`}
            >
              <span
                className={`font-mono text-xs font-semibold ${isActive ? 'text-ochre-soft' : 'text-rust'}`}
              >
                {item.id}
              </span>
              <span className="text-xs leading-tight font-medium sm:text-[12.5px]">{item.title}</span>
            </button>
          )
        })}
      </div>

      <div
        className="mx-3.5 mb-3.5 rounded-xs border border-ochre/80 bg-ochre-soft/45 px-4 py-3"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="font-mono text-[10.5px] font-semibold tracking-wider text-rust uppercase">
            {active.reference}
          </p>
          <p className="font-mono text-[10.5px] text-sage">{active.spec}</p>
        </div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink">{active.description}</p>
      </div>
    </div>
  )
}
