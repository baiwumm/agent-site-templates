/** The page's single wide visual: a stylized developer desk at night, drawn
    entirely in code — two monitors in terminal green, a mechanical keyboard,
    headphones on a stand, one desk lamp. No photographs anywhere on the page. */

const CITY_DOTS: Array<[number, number]> = [
  [470, 90], [510, 130], [545, 76], [580, 150], [615, 105], [660, 70],
  [700, 140], [735, 95], [790, 120], [830, 75], [870, 150], [915, 100],
  [950, 135], [985, 65], [1010, 120], [1040, 160],
]

const CODE_ROWS: Array<Array<[number, number]>> = [
  [[0, 46], [54, 88], [150, 60]],
  [[10, 30], [48, 120]],
  [[0, 64], [72, 40], [120, 96]],
  [[10, 22], [40, 74], [122, 52]],
  [[0, 96], [104, 58]],
  [[10, 40], [58, 84]],
  [[0, 28], [36, 110], [154, 34]],
]

const TERM_ROWS: number[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

const KEY_ROWS: number[] = [0, 1, 2]
const KEY_COLS: number[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

export function NightArt({ alt }: { alt: string }) {
  return (
    <svg
      viewBox="0 0 1280 720"
      role="img"
      aria-label={alt}
      className="night-art w-full transition-[filter] duration-220 ease-out-soft dark:brightness-85"
    >
      <defs>
        <linearGradient id="nd-room" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1015" />
          <stop offset="1" stopColor="#171b21" />
        </linearGradient>
        <radialGradient id="nd-screen-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#1f6f33" stopOpacity="0.5" />
          <stop offset="1" stopColor="#1f6f33" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nd-lamp-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f2b856" stopOpacity="0.45" />
          <stop offset="1" stopColor="#f2b856" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="nd-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2015" />
          <stop offset="1" stopColor="#191309" />
        </linearGradient>
        <linearGradient id="nd-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2b856" stopOpacity="0.38" />
          <stop offset="1" stopColor="#f2b856" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* room + window with city lights */}
      <rect width="1280" height="720" fill="url(#nd-room)" />
      <rect x="430" y="40" width="640" height="180" fill="#07090d" />
      <g fill="#d9a441" opacity="0.5">
        {CITY_DOTS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" />
        ))}
      </g>
      <rect x="430" y="40" width="640" height="180" fill="none" stroke="#1d2129" strokeWidth="2" />
      <line x1="750" y1="40" x2="750" y2="220" stroke="#1d2129" strokeWidth="2" />

      {/* glows */}
      <ellipse cx="600" cy="330" rx="330" ry="230" fill="url(#nd-screen-glow)" />
      <ellipse cx="1010" cy="380" rx="250" ry="190" fill="url(#nd-lamp-glow)" />

      {/* desk */}
      <rect x="0" y="560" width="1280" height="160" fill="url(#nd-desk)" />
      <rect x="0" y="560" width="1280" height="2" fill="#3a2e1d" opacity="0.6" />

      {/* left monitor — editor */}
      <g>
        <rect x="330" y="190" width="310" height="215" rx="8" fill="#0e1013" stroke="#23272e" strokeWidth="2" />
        <rect x="344" y="204" width="282" height="187" rx="4" fill="#0a0d0f" />
        {CODE_ROWS.map((row, y) => (
          <g key={y}>
            {row.map(([dx, w], i) => (
              <rect
                key={i}
                x={352 + dx}
                y={222 + y * 20}
                width={w}
                height="9"
                rx="2"
                fill={i === 1 && y % 3 === 0 ? '#d9a441' : '#2ea043'}
                opacity={i === 0 ? 0.45 : 0.8}
              />
            ))}
          </g>
        ))}
        <rect x="470" y="405" width="30" height="42" fill="#14171b" />
        <rect x="430" y="447" width="110" height="10" rx="4" fill="#14171b" />
      </g>

      {/* right monitor — terminal with a selected plan block */}
      <g>
        <rect x="700" y="175" width="350" height="240" rx="8" fill="#0e1013" stroke="#23272e" strokeWidth="2" />
        <rect x="714" y="189" width="322" height="212" rx="4" fill="#0a0d0f" />
        <rect x="726" y="238" width="130" height="56" fill="#12351d" opacity="0.85" />
        {TERM_ROWS.map((row) => (
          <rect
            key={row}
            x={726}
            y={205 + row * 16}
            width={90 + ((row * 37) % 180)}
            height="7"
            rx="2"
            fill="#2ea043"
            opacity={row % 4 === 0 ? 0.4 : 0.7}
          />
        ))}
        <rect x="860" y="415" width="30" height="38" fill="#14171b" />
        <rect x="820" y="453" width="110" height="10" rx="4" fill="#14171b" />
      </g>

      {/* headphones on a stand */}
      <g stroke="#23272e" strokeWidth="6" fill="none">
        <path d="M240 560 V332" />
        <path d="M197 330 a43 43 0 0 1 86 0" />
      </g>
      <rect x="188" y="322" width="26" height="42" rx="10" fill="#14171b" stroke="#23272e" strokeWidth="2" />
      <rect x="266" y="322" width="26" height="42" rx="10" fill="#14171b" stroke="#23272e" strokeWidth="2" />

      {/* mechanical keyboard */}
      <g>
        <rect x="540" y="588" width="240" height="42" rx="6" fill="#14161a" stroke="#23272e" strokeWidth="2" />
        {KEY_ROWS.map((row) =>
          KEY_COLS.map((col) => (
            <rect
              key={`${row}-${col}`}
              x={550 + col * 18}
              y={596 + row * 11}
              width="14"
              height="8"
              rx="2"
              fill="#21252b"
            />
          )),
        )}
      </g>

      {/* mug */}
      <g>
        <rect x="836" y="584" width="40" height="50" rx="5" fill="#8a6d4a" />
        <path d="M876 598 h8 a11 11 0 0 1 0 24 h-8" fill="none" stroke="#8a6d4a" strokeWidth="6" />
      </g>

      {/* desk lamp with a warm cone */}
      <g>
        <ellipse cx="1030" cy="606" rx="46" ry="10" fill="#14171b" stroke="#23272e" strokeWidth="2" />
        <line x1="1030" y1="600" x2="1002" y2="470" stroke="#23272e" strokeWidth="6" />
        <line x1="1002" y1="470" x2="1052" y2="404" stroke="#23272e" strokeWidth="6" />
        <path d="M1032 382 L1094 400 L1076 440 L1016 420 Z" fill="#2a2018" stroke="#23272e" strokeWidth="2" />
        <ellipse cx="1058" cy="438" rx="24" ry="10" fill="#ffd489" opacity="0.9" />
        <path d="M1016 442 L1098 414 L1190 560 L940 560 Z" fill="url(#nd-cone)" opacity="0.55" />
        <ellipse cx="1055" cy="566" rx="150" ry="16" fill="#f2b856" opacity="0.22" />
      </g>
    </svg>
  )
}
