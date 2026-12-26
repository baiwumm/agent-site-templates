import { Disc3 } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { content } from '../content'
import VuMeter from './VuMeter'

type Rpm = 33 | 45

const CENTER_X = 222
const CENTER_Y = 366

const CORNER_SCREWS = [
  { x: 24, y: 24, angle: 32 },
  { x: 536, y: 24, angle: -18 },
  { x: 24, y: 636, angle: 54 },
  { x: 536, y: 636, angle: 12 },
] as const

const GROOVE_RADII = (() => {
  const radii: number[] = []
  let radius = 70
  for (let index = 0; index < 34; index += 1) {
    radii.push(Number(radius.toFixed(2)))
    radius += index % 8 === 7 ? 4.1 : 2.2
  }
  return radii
})()

const STROBE_DOTS = Array.from({ length: 96 }, (_, index) => {
  const rad = (index * 360 * Math.PI) / (180 * 96)
  return {
    x: CENTER_X + 166 * Math.cos(rad),
    y: CENTER_Y + 166 * Math.sin(rad),
  }
})

interface KnobProps {
  cx: number
  cy: number
  r: number
  angle: number
  label: string
}

function RotaryKnob({ cx, cy, r, angle, label }: KnobProps) {
  const ticks = Array.from({ length: 11 }, (_, index) => -135 + index * 27)
  return (
    <g>
      {ticks.map((tick) => (
        <g key={tick} transform={`translate(${cx} ${cy}) rotate(${tick})`}>
          <line x1="0" y1={-(r + 3)} x2="0" y2={-(r + 6)} stroke="#B3A48F" strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
        </g>
      ))}
      <circle cx={cx} cy={cy + 1.6} r={r + 0.5} fill="#120F0D" opacity="0.7" />
      <circle cx={cx} cy={cy} r={r} fill="url(#cn-knob-brass)" stroke="#2A1F14" strokeWidth="1.1" />
      <circle cx={cx} cy={cy} r={r * 0.65} fill="url(#cn-knob-cap)" stroke="#5E4B33" strokeWidth="0.7" />
      <g transform={`translate(${cx} ${cy}) rotate(${angle})`}>
        <line x1="0" y1={-r * 0.3} x2="0" y2={-r * 0.78} stroke="#F3E9D2" strokeWidth="1.9" strokeLinecap="round" />
      </g>
      <text
        x={cx}
        y={cy + r + 11}
        textAnchor="middle"
        fontSize="7"
        letterSpacing="1.1"
        fill="#B3A48F"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        {label}
      </text>
    </g>
  )
}

interface TurntableDeckProps {
  live: boolean
}

/** Mid-century broadcast turntable and monitoring console: code-drawn SVG chassis, platter, tonearm, VU bridge and jewel lamp, plus real HTML speed and cue controls. */
export default function TurntableDeck({ live }: TurntableDeckProps) {
  const [rpm, setRpm] = useState<Rpm>(33)
  const [parked, setParked] = useState(false)

  const spinDuration = rpm === 33 ? '3.6s' : '2.7s'
  const rotorStyle = { '--spin-duration': spinDuration } as CSSProperties

  return (
    <div className="mx-auto w-full max-w-125">
      <div className="relative w-full">
        <svg
          viewBox="0 0 560 660"
          className="block h-auto w-full"
          role="img"
          aria-label={`${content.brand.name} broadcast turntable console with two analog VU meters, vinyl record, tonearm and ${live ? 'ON AIR' : 'standby'} signal lamp`}
        >
          <defs>
            <filter id="cn-drop-shadow" x="-10%" y="-8%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="11" />
            </filter>
            <linearGradient id="cn-bezel-metal" x1="0" y1="0" x2="0.6" y2="1">
              <stop offset="0%" stopColor="#7A644C" />
              <stop offset="35%" stopColor="#4B3C2E" />
              <stop offset="70%" stopColor="#3A2E23" />
              <stop offset="100%" stopColor="#5A4938" />
            </linearGradient>
            <linearGradient id="cn-chassis-body" x1="0" y1="0" x2="0.35" y2="1">
              <stop offset="0%" stopColor="#4D3E30" />
              <stop offset="28%" stopColor="#3B3026" />
              <stop offset="62%" stopColor="#362B22" />
              <stop offset="100%" stopColor="#26201A" />
            </linearGradient>
            <pattern id="cn-brushed-lines" width="4" height="3" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0.5" x2="4" y2="0.5" stroke="#F3E9D2" strokeOpacity="0.04" strokeWidth="0.6" />
            </pattern>
            <linearGradient id="cn-brass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E9C77E" />
              <stop offset="45%" stopColor="#B98E47" />
              <stop offset="80%" stopColor="#7D5A29" />
              <stop offset="100%" stopColor="#D3AC63" />
            </linearGradient>
            <linearGradient id="cn-chrome" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5EFE6" />
              <stop offset="50%" stopColor="#B7AA97" />
              <stop offset="100%" stopColor="#6B5F50" />
            </linearGradient>
            <linearGradient id="cn-arm-tube" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#E8DEC9" />
              <stop offset="40%" stopColor="#CBBEA7" />
              <stop offset="75%" stopColor="#8C7E6A" />
              <stop offset="100%" stopColor="#DED2BC" />
            </linearGradient>
            <radialGradient id="cn-screw" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#E2CEAE" />
              <stop offset="55%" stopColor="#937B5D" />
              <stop offset="100%" stopColor="#4A3B2C" />
            </radialGradient>
            <radialGradient id="cn-well" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#080706" />
              <stop offset="85%" stopColor="#14110E" />
              <stop offset="100%" stopColor="#050404" />
            </radialGradient>
            <radialGradient id="cn-platter-rim" cx="50%" cy="50%" r="50%">
              <stop offset="80%" stopColor="#2A241E" />
              <stop offset="94%" stopColor="#3D342B" />
              <stop offset="100%" stopColor="#1A1612" />
            </radialGradient>
            <radialGradient id="cn-vinyl" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1D1A17" />
              <stop offset="36%" stopColor="#171412" />
              <stop offset="62%" stopColor="#0C0B0A" />
              <stop offset="88%" stopColor="#13100E" />
              <stop offset="97%" stopColor="#1B1714" />
              <stop offset="100%" stopColor="#0A0908" />
            </radialGradient>
            <radialGradient id="cn-label" cx="45%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#F8F0DC" />
              <stop offset="70%" stopColor="#F3E9D2" />
              <stop offset="100%" stopColor="#E6D7B8" />
            </radialGradient>
            <radialGradient id="cn-spindle" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#FFFDF7" />
              <stop offset="55%" stopColor="#CFC7BA" />
              <stop offset="100%" stopColor="#7D7468" />
            </radialGradient>
            <radialGradient id="cn-knob-brass" cx="38%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#EACB86" />
              <stop offset="55%" stopColor="#B88D45" />
              <stop offset="100%" stopColor="#6E4F22" />
            </radialGradient>
            <radialGradient id="cn-knob-cap" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#4E4133" />
              <stop offset="100%" stopColor="#231D18" />
            </radialGradient>
            <radialGradient id="cn-lamp-amber" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#FFE8B8" />
              <stop offset="42%" stopColor="#F2A94B" />
              <stop offset="82%" stopColor="#B86A22" />
              <stop offset="100%" stopColor="#7A4114" />
            </radialGradient>
            <radialGradient id="cn-lamp-live" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#FFD6C8" />
              <stop offset="42%" stopColor="#E04836" />
              <stop offset="82%" stopColor="#A82719" />
              <stop offset="100%" stopColor="#6E170E" />
            </radialGradient>
            <radialGradient id="cn-halo-amber">
              <stop offset="0%" stopColor="#F08A4B" stopOpacity="0.6" />
              <stop offset="55%" stopColor="#F08A4B" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#F08A4B" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cn-halo-live">
              <stop offset="0%" stopColor="#E04836" stopOpacity="0.8" />
              <stop offset="55%" stopColor="#E04836" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#E04836" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Console chassis body, bevel and brushed finish */}
          <rect x="10" y="14" width="540" height="642" rx="22" fill="#080605" opacity="0.75" filter="url(#cn-drop-shadow)" />
          <rect x="6" y="6" width="548" height="648" rx="20" fill="url(#cn-bezel-metal)" />
          <rect x="11" y="11" width="538" height="638" rx="16" fill="url(#cn-chassis-body)" stroke="#17120E" strokeWidth="1.2" />
          <rect x="11" y="11" width="538" height="638" rx="16" fill="url(#cn-brushed-lines)" />
          <rect x="13" y="13" width="534" height="634" rx="14" fill="none" stroke="#F3E9D2" strokeOpacity="0.09" strokeWidth="1" />

          {CORNER_SCREWS.map(({ x, y, angle }) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y + 0.8} r="7.4" fill="#120F0D" opacity="0.6" />
              <circle cx={x} cy={y} r="7" fill="url(#cn-screw)" stroke="#1A1410" strokeWidth="1" />
              <line
                x1={x - 4.4}
                y1={y}
                x2={x + 4.4}
                y2={y}
                transform={`rotate(${angle} ${x} ${y})`}
                stroke="#2B2119"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* Engraved serial plate and copper frequency stencil */}
          <rect x="40" y="19" width="272" height="20" rx="3" fill="#221B15" stroke="#5D4B39" strokeWidth="0.8" />
          <circle cx="48" cy="29" r="1.3" fill="#937B5D" />
          <circle cx="304" cy="29" r="1.3" fill="#937B5D" />
          <text
            x="176"
            y="29.5"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="8.6"
            letterSpacing="1"
            fill="#D8C4A4"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {content.deck.model}
          </text>
          <text
            x="520"
            y="29.5"
            textAnchor="end"
            dominantBaseline="central"
            fontSize="10.5"
            fontWeight="600"
            letterSpacing="1.5"
            fill="#D97742"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {content.brand.frequency}
          </text>

          {/* Meter bridge with twin analog VU meters */}
          <rect x="32" y="48" width="496" height="120" rx="10" fill="#1B1612" stroke="#0E0B09" strokeWidth="2" />
          <rect x="34" y="50" width="492" height="116" rx="8" fill="none" stroke="#F3E9D2" strokeOpacity="0.08" strokeWidth="1" />
          <VuMeter x={40} y={55} idPrefix="left" channel={content.deck.vuLeft} angle={-8} period="2.6s" />
          <VuMeter x={284} y={55} idPrefix="right" channel={content.deck.vuRight} angle={4} period="2.1s" />
          <text x="158" y="163" textAnchor="middle" fontSize="7" letterSpacing="1.4" fill="#B3A48F" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            LEFT · PHONO STAGE
          </text>
          <text x="402" y="163" textAnchor="middle" fontSize="7" letterSpacing="1.4" fill="#B3A48F" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            RIGHT · MONITOR
          </text>

          {/* Recessed platter well */}
          <circle cx={CENTER_X} cy={CENTER_Y} r="186" fill="#0D0B09" />
          <circle cx={CENTER_X} cy={CENTER_Y} r="184" fill="url(#cn-well)" stroke="#060504" strokeWidth="2.5" />
          <circle cx={CENTER_X} cy={CENTER_Y} r="185.5" fill="none" stroke="#F3E9D2" strokeOpacity="0.1" strokeWidth="1" />

          {/* Rotating platter rim, vinyl, grooves and centre label */}
          <g className="platter-rotor" style={rotorStyle}>
            <circle cx={CENTER_X} cy={CENTER_Y} r="171" fill="url(#cn-platter-rim)" stroke="#5A4C3D" strokeWidth="0.8" />
            {STROBE_DOTS.map((dot, index) => (
              <circle key={index} cx={dot.x} cy={dot.y} r="1.15" fill="#F3E9D2" fillOpacity="0.26" />
            ))}
            <circle cx={CENTER_X} cy={CENTER_Y} r="160" fill="url(#cn-vinyl)" stroke="#F3E9D2" strokeOpacity="0.16" strokeWidth="0.8" />
            {GROOVE_RADII.map((radius, index) => (
              <circle
                key={radius}
                cx={CENTER_X}
                cy={CENTER_Y}
                r={radius}
                fill="none"
                stroke="#E9DCC2"
                strokeOpacity={(0.06 + ((index * 11) % 17) / 100).toFixed(2)}
                strokeWidth={index % 5 === 0 ? 1 : 0.65}
              />
            ))}

            <g transform={`translate(${CENTER_X} ${CENTER_Y})`}>
              <circle r="58" fill="url(#cn-label)" stroke="#A94E24" strokeWidth="0.9" />
              <circle r="55.5" fill="none" stroke="#A94E24" strokeOpacity="0.4" strokeWidth="0.5" />
              <circle r="51.5" fill="none" stroke="#D97742" strokeWidth="1.2" />
              <text
                y="-27"
                textAnchor="middle"
                fontSize="9.6"
                fontWeight="600"
                letterSpacing="1.2"
                fill="#1A1614"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                COPPER NEEDLE
              </text>
              <line x1="-30" y1="-19" x2="30" y2="-19" stroke="#D97742" strokeWidth="0.9" />
              <text
                y="-8"
                textAnchor="middle"
                fontSize="8"
                letterSpacing="2"
                fill="#7A4322"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                SIDE A
              </text>
              <text x="-28" y="4" textAnchor="middle" fontSize="6.5" fill="#6B533F" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                88.4
              </text>
              <text x="29" y="4" textAnchor="middle" fontSize="6" fill="#6B533F" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                STEREO
              </text>
              <text
                y="23"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                letterSpacing="0.5"
                fill="#1A1614"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {rpm === 33 ? content.deck.rpm33Label : content.deck.rpm45Label}
              </text>
              <text
                y="35"
                textAnchor="middle"
                fontSize="7.5"
                letterSpacing="2"
                fill="#A94E24"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                CN-001
              </text>
              <circle r="4.5" fill="#120F0D" />
            </g>
          </g>

          {/* Conic specular sheen overlay sits over grooves only, via HTML below SVG */}

          {/* Stationary silver spindle cap */}
          <circle cx={CENTER_X} cy={CENTER_Y} r="6.5" fill="url(#cn-spindle)" stroke="#2B241E" strokeWidth="0.8" />
          <circle cx={CENTER_X - 1.5} cy={CENTER_Y - 1.5} r="1.5" fill="#FFFDF5" opacity="0.85" />

          {/* Armrest fork on right bench strip */}
          <g>
            <ellipse cx="463" cy="423" rx="7" ry="2.4" fill="#120F0D" opacity="0.65" />
            <rect x="460" y="403" width="6" height="19" rx="1.5" fill="url(#cn-bezel-metal)" stroke="#2B241E" strokeWidth="0.6" />
            <path
              d="M 457 398 L 457 403 L 469 403 L 469 398"
              fill="none"
              stroke="#A5957E"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* S-shaped tonearm assembly */}
          <g className="tonearm-pivot" style={{ transform: parked ? 'rotate(-65deg)' : 'rotate(0deg)' }}>
            {/* Counterweight */}
            <g transform="rotate(-21 514 235)">
              <rect x="496" y="225" width="34" height="20" rx="5" fill="url(#cn-brass)" stroke="#2A1F14" strokeWidth="1" />
              <line x1="503" y1="226" x2="503" y2="244" stroke="#5E451E" strokeWidth="1" />
              <line x1="507" y1="226" x2="507" y2="244" stroke="#5E451E" strokeWidth="1" />
              <line x1="521" y1="226" x2="521" y2="244" stroke="#5E451E" strokeWidth="1" />
            </g>
            <line x1="484" y1="258" x2="503" y2="241" stroke="url(#cn-chrome)" strokeWidth="7" strokeLinecap="round" />

            {/* Gimbal base and bearing ring */}
            <circle cx="484" cy="260" r="29" fill="#120F0D" opacity="0.65" />
            <circle cx="484" cy="258" r="28" fill="url(#cn-knob-brass)" stroke="#2A1F14" strokeWidth="1.4" />
            <circle cx="484" cy="258" r="21" fill="#1C1713" stroke="#D8C4A4" strokeOpacity="0.4" strokeWidth="1" />
            <circle cx="484" cy="258" r="13" fill="url(#cn-chrome)" stroke="#2B241E" strokeWidth="1" />

            {/* Curved S-arm tube with specular highlight */}
            <path
              d="M 484 258 C 490 306, 458 326, 422 316 C 402 310, 388 296, 368 293"
              fill="none"
              stroke="#1A1410"
              strokeWidth="11"
              strokeLinecap="round"
              opacity="0.55"
            />
            <path
              d="M 484 258 C 490 306, 458 326, 422 316 C 402 310, 388 296, 368 293"
              fill="none"
              stroke="url(#cn-arm-tube)"
              strokeWidth="8.5"
              strokeLinecap="round"
            />
            <path
              d="M 483 256.5 C 489 304.5, 457 324.5, 422 314.5 C 402 308.5, 388 294.5, 368 291.5"
              fill="none"
              stroke="#FFF8E8"
              strokeOpacity="0.45"
              strokeWidth="1.4"
              strokeLinecap="round"
            />

            {/* Headshell, finger lift, copper cartridge and stylus */}
            <polygon points="368,284 343,295 347,308 372,297" fill="#221C17" stroke="#5E4E3C" strokeWidth="1" />
            <line x1="357" y1="292" x2="363" y2="289" stroke="#B3A48F" strokeWidth="1.2" strokeLinecap="round" />
            <polygon points="346,296 337,299 340,310 349,307" fill="#D97742" stroke="#7A3B18" strokeWidth="0.7" />
            <line x1="339" y1="309" x2="340.5" y2="313" stroke="#F3E9D2" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M 369 286 L 379 278" stroke="#E8DCC8" strokeWidth="2.3" strokeLinecap="round" />
          </g>

          {/* Rotary knobs and toggle switch bank */}
          <RotaryKnob cx={436} cy={458} r={13} angle={-42} label="GAIN" />
          <RotaryKnob cx={480} cy={458} r={13} angle={8} label="BASS" />
          <RotaryKnob cx={524} cy={458} r={13} angle={36} label="TONE" />

          {[
            { cx: 458, on: true, label: 'PHONO' },
            { cx: 502, on: false, label: 'MONO' },
          ].map(({ cx, on, label }) => (
            <g key={label}>
              <rect x={cx - 11} y="502" width="22" height="22" rx="4" fill="#1B1612" stroke="#4E3F31" strokeWidth="1" />
              <circle cx={cx} cy="513" r="6.8" fill="url(#cn-brass)" stroke="#3A2C1A" strokeWidth="0.9" />
              <line
                x1={cx}
                y1="513"
                x2={cx}
                y2={on ? 504 : 522}
                stroke="#EFE3C8"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <text x={cx} y="534" textAnchor="middle" fontSize="6.5" letterSpacing="1" fill="#B3A48F" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                {label}
              </text>
            </g>
          ))}

          {/* Recessed bottom control band and jewel signal lamp */}
          <rect x="32" y="562" width="496" height="80" rx="9" fill="#1A1511" stroke="#0E0B09" strokeWidth="1.5" />
          <rect x="34" y="564" width="492" height="76" rx="7" fill="none" stroke="#F3E9D2" strokeOpacity="0.07" strokeWidth="1" />

          <circle cx="62" cy="602" r="35" fill={live ? 'url(#cn-halo-live)' : 'url(#cn-halo-amber)'} />
          <circle cx="62" cy="603" r="23" fill="#0D0A08" opacity="0.8" />
          <circle cx="62" cy="602" r="22.5" fill="url(#cn-brass)" stroke="#1A120B" strokeWidth="1.4" />
          <circle cx="62" cy="602" r="18" fill="#231A12" stroke="#FFF0D0" strokeOpacity="0.3" strokeWidth="0.8" />
          <circle cx="62" cy="602" r="15.5" fill={live ? 'url(#cn-lamp-live)' : 'url(#cn-lamp-amber)'} />
          <path d="M 51 602 Q 62 595 73 602" fill="none" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="0.9" />
          <path d="M 62 591 Q 66 602 62 613" fill="none" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="0.9" />
          <ellipse cx="56.5" cy="595" rx="4.5" ry="2.6" transform="rotate(-28 56.5 595)" fill="#FFFDF5" opacity="0.6" />
        </svg>

        {/* Conic-gradient specular light wedges over the vinyl grooves */}
        <div
          className="vinyl-sheen pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: '39.6429%', top: '55.4545%', width: '57.1429%' }}
          aria-hidden="true"
        />

        {/* Real accessible HTML controls sitting in the bottom control band */}
        <div className="absolute inset-x-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 sm:inset-x-5" style={{ top: '85.2%', height: '12%' }}>
          <div className="flex items-center gap-2 pl-11 sm:pl-14">
            <span
              className={`font-mono text-[10px] font-semibold tracking-[0.16em] sm:text-[11px] ${
                live ? 'text-live' : 'text-copper-bright'
              }`}
            >
              {live ? content.deck.lampLive : content.deck.lampStandby}
            </span>
            <span className="hidden font-mono text-[9px] tracking-[0.14em] text-muted md:inline">
              {live ? content.deck.lampLiveSub : content.deck.lampStandbySub}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={content.deck.speedGroupLabel}
              className="flex items-center gap-0.5 rounded border border-hairline bg-console p-0.5"
            >
              <button
                type="button"
                aria-pressed={rpm === 33}
                onClick={() => setRpm(33)}
                className={`rounded-sm px-2 py-1.5 font-mono text-[11px] leading-none transition-colors ${
                  rpm === 33
                    ? 'bg-copper font-semibold text-console'
                    : 'bg-transparent text-muted hover:text-cream'
                }`}
              >
                {content.deck.speed33}
              </button>
              <button
                type="button"
                aria-pressed={rpm === 45}
                onClick={() => setRpm(45)}
                className={`rounded-sm px-2 py-1.5 font-mono text-[11px] leading-none transition-colors ${
                  rpm === 45
                    ? 'bg-copper font-semibold text-console'
                    : 'bg-transparent text-muted hover:text-cream'
                }`}
              >
                {content.deck.speed45}
              </button>
            </div>

            <button
              type="button"
              aria-label={parked ? content.deck.cueAria : content.deck.parkAria}
              onClick={() => setParked((value) => !value)}
              className="inline-flex items-center gap-1 rounded border border-hairline bg-chassis px-2 py-1.5 font-mono text-[10px] leading-none text-cream transition-colors hover:border-copper/60 hover:text-copper-bright sm:px-2.5 sm:text-[11px]"
            >
              <Disc3 size={11} aria-hidden="true" className="text-copper" />
              {parked ? content.deck.cue : content.deck.park}
            </button>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center font-mono text-[10px] leading-relaxed tracking-[0.12em] text-muted sm:text-[11px]">
        {content.deck.specLine}
      </p>
      <p className="mt-1.5 text-center font-mono text-[10px] tracking-[0.12em] text-copper/90">
        {content.deck.caption}
      </p>
      <p className="mt-2 text-center font-mono text-[11px] leading-snug text-muted/85">
        {content.deck.hint}
      </p>
    </div>
  )
}
