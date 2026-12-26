interface Point {
  x: number;
  y: number;
}

function cubicAt(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

function cubicTangent(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  const dx = 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x);
  const dy = 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y);
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

function norm(v: Point): Point {
  const len = Math.hypot(v.x, v.y) || 1;
  return { x: v.x / len, y: v.y / len };
}

interface PinnaSpec {
  path: string;
  veinPath: string;
  sori: Point[];
  fill: string;
  opacity: number;
}

function buildFrond(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  count: number,
  maxLen: number,
  palette: string[],
  opacity: number,
  withSori: boolean,
): { rachis: string; pinnae: PinnaSpec[] } {
  const curvePts: Point[] = [];
  for (let i = 0; i <= 40; i += 1) curvePts.push(cubicAt(p0, p1, p2, p3, i / 40));
  const rachis = curvePts.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ');
  const pinnae: PinnaSpec[] = [];

  for (let i = 0; i < count; i += 1) {
    const baseT = 0.14 + (i / (count - 1)) * 0.83;
    for (const side of [-1, 1] as const) {
      const t = Math.min(0.985, baseT + (side === 1 ? 0.014 : 0));
      const origin = cubicAt(p0, p1, p2, p3, t);
      const tangent = cubicTangent(p0, p1, p2, p3, t);
      const normal = { x: -tangent.y * side, y: tangent.x * side };
      const dir = norm({ x: normal.x * 0.9 + tangent.x * 0.42, y: normal.y * 0.9 + tangent.y * 0.42 });
      const perp = { x: -dir.y, y: dir.x };
      const u = Math.max(0.02, (t - 0.08) / 0.94);
      const length = maxLen * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.82)), 0.85) * (1 - 0.12 * t) + 5;

      const upper: Point[] = [];
      const lower: Point[] = [];
      const lobes = 9;
      const steps = lobes * 4;
      for (let s = 0; s <= steps; s += 1) {
        const frac = s / steps;
        const lobeWave = Math.abs(Math.sin(Math.PI * frac * lobes));
        const profile = Math.sin(Math.PI * Math.pow(frac, 0.72)) * (0.42 + 0.58 * Math.pow(lobeWave, 0.7));
        const halfW = length * 0.135 * profile;
        const cx = origin.x + dir.x * length * frac;
        const cy = origin.y + dir.y * length * frac;
        upper.push({ x: cx + perp.x * halfW, y: cy + perp.y * halfW });
        lower.push({ x: cx - perp.x * halfW, y: cy - perp.y * halfW });
      }
      const outline = [...upper, ...lower.reverse()];
      const path =
        outline.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ') + ' Z';
      const tipX = origin.x + dir.x * (length * 0.94);
      const tipY = origin.y + dir.y * (length * 0.94);
      const veinPath = `M ${origin.x.toFixed(1)} ${origin.y.toFixed(1)} Q ${(origin.x + dir.x * length * 0.5).toFixed(1)} ${(origin.y + dir.y * length * 0.5 - 1.5).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`;

      const sori: Point[] = [];
      if (withSori && i >= 3 && i <= 15 && (i + side) % 2 === 0) {
        for (let k = 2; k <= 7; k += 1) {
          const frac = k / 10;
          const spread = length * 0.07 * (1 - frac * 0.45);
          for (const sSide of [-1, 1]) {
            sori.push({
              x: origin.x + dir.x * length * frac + perp.x * spread * sSide,
              y: origin.y + dir.y * length * frac + perp.y * spread * sSide,
            });
          }
        }
      }

      pinnae.push({
        path,
        veinPath,
        sori,
        fill: palette[(i + (side === 1 ? 1 : 0)) % palette.length],
        opacity,
      });
    }
  }

  return { rachis, pinnae };
}

const BACK_FROND = buildFrond(
  { x: 88, y: 566 },
  { x: 58, y: 424 },
  { x: 96, y: 280 },
  { x: 184, y: 196 },
  16,
  78,
  ['#7E9166', '#8B9C73', '#73875C'],
  0.58,
  false,
);

const MAIN_FROND = buildFrond(
  { x: 100, y: 570 },
  { x: 124, y: 338 },
  { x: 282, y: 182 },
  { x: 448, y: 92 },
  23,
  118,
  ['#48794D', '#568A58', '#3E6B48', '#679660', '#4F8151'],
  0.95,
  true,
);

export function FernMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path d="M11 35 C15 25 21 15 30 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <g fill="currentColor">
        <path d="M14 28 C7 27 5 23 5 20 C10 21 13 23 15 26 Z" />
        <path d="M18 21 C11 20 9 16 10 13 C14 14 17 16 19 19 Z" />
        <path d="M23 14 C18 13 17 10 18 7 C21 8 23 10 24 12 Z" />
        <path d="M15 29 C21 29 26 26 28 22 C22 22 18 24 16 26 Z" />
        <path d="M19 22 C25 22 30 18 31 14 C25 15 22 17 20 19 Z" />
        <path d="M24 14 C29 14 33 11 34 8 C29 8 26 10 24 12 Z" />
      </g>
    </svg>
  );
}

export default function CoverPlateArt() {
  // Magnified venation segment inside the loupe lens
  const loupeVeins: string[] = [];
  const loupeSori: Point[] = [];
  for (let i = 0; i < 10; i += 1) {
    const t = i / 9;
    const vx = 360 + t * 176;
    const vy = 478 - t * 172;
    const len = 44 * Math.sin(Math.PI * (0.12 + t * 0.8)) + 14;
    loupeVeins.push(`M ${vx} ${vy} Q ${vx - len * 0.5} ${vy - len * 0.25} ${vx - len} ${vy - len * 0.95}`);
    loupeVeins.push(`M ${vx} ${vy} Q ${vx + len * 0.5} ${vy + len * 0.25} ${vx + len * 1.05} ${vy - len * 0.15}`);
    loupeSori.push({ x: vx - len * 0.55, y: vy - len * 0.42 });
    loupeSori.push({ x: vx + len * 0.56, y: vy - len * 0.04 });
  }

  return (
    <svg
      viewBox="0 0 580 686"
      className="w-full h-full block"
      role="img"
      aria-label="Pressed woodland fern specimen plate with tied herbarium label, sori dots and a brass magnifying loupe showing enlarged venation"
    >
      <defs>
        <linearGradient id="brassRim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F0D68A" />
          <stop offset="35%" stopColor="#C79B3B" />
          <stop offset="70%" stopColor="#8E6A22" />
          <stop offset="100%" stopColor="#E2C36E" />
        </linearGradient>
        <linearGradient id="woodHandle" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#5D3D21" />
          <stop offset="45%" stopColor="#94653A" />
          <stop offset="100%" stopColor="#4E331B" />
        </linearGradient>
        <radialGradient id="lensTint" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#F6F8EA" />
          <stop offset="100%" stopColor="#DFE7CE" />
        </radialGradient>
        <filter id="plateLift" x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="5" stdDeviation="8" floodColor="#14271B" floodOpacity="0.14" />
        </filter>
        <filter id="tagLift" x="-15%" y="-15%" width="135%" height="140%">
          <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#2B2416" floodOpacity="0.2" />
        </filter>
        <clipPath id="lensClip">
          <circle cx="444" cy="392" r="90" />
        </clipPath>
      </defs>

      {/* Herbarium mounting sheet */}
      <g filter="url(#plateLift)">
        <rect x="6" y="6" width="568" height="672" rx="4" fill="#FBF8EF" stroke="#C5B99C" strokeWidth="1.4" />
      </g>
      <rect x="18" y="18" width="544" height="648" rx="2" fill="none" stroke="#DED5BF" strokeWidth="1" />
      <rect x="24" y="24" width="532" height="636" rx="1" fill="none" stroke="#E9E1CC" strokeWidth="0.8" />

      {/* Washi mounting tapes */}
      <g transform="translate(34 22) rotate(-8)">
        <rect x="0" y="0" width="96" height="24" fill="#D49B35" opacity="0.3" />
        <line x1="0" y1="3" x2="96" y2="3" stroke="#FBF8EF" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
        <line x1="0" y1="21" x2="96" y2="21" stroke="#FBF8EF" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
      </g>
      <g transform="translate(454 610) rotate(-11)">
        <rect x="0" y="0" width="98" height="24" fill="#7E9166" opacity="0.3" />
        <line x1="0" y1="3" x2="98" y2="3" stroke="#FBF8EF" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
        <line x1="0" y1="21" x2="98" y2="21" stroke="#FBF8EF" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
      </g>

      {/* Specimen plate header inside sheet */}
      <text x="46" y="64" fontFamily="'Courier Prime', monospace" fontSize="11.5" letterSpacing="2" fill="#6B705F">
        PLATE I · PTERIDOPHYTA STUDY
      </text>
      <text x="46" y="90" fontFamily="'Spectral', Georgia, serif" fontStyle="italic" fontSize="17.5" fill="#223A2C">
        Woodland understory frond, pressed flat
      </text>

      {/* Round herbarium stamp */}
      <g transform="translate(494 76) rotate(13)" opacity="0.72">
        <circle cx="0" cy="0" r="38" fill="none" stroke="#BE5A3A" strokeWidth="2.2" />
        <circle cx="0" cy="0" r="32" fill="none" stroke="#BE5A3A" strokeWidth="1" />
        <text x="0" y="-7" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="10" letterSpacing="1.2" fill="#BE5A3A">
          HERBARIUM
        </text>
        <line x1="-22" y1="0" x2="22" y2="0" stroke="#BE5A3A" strokeWidth="1" />
        <text x="0" y="14" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="11" letterSpacing="1" fill="#BE5A3A">
          FH · 042
        </text>
      </g>

      {/* Back sage frond */}
      <path d={BACK_FROND.rachis} fill="none" stroke="#5D7349" strokeWidth="3.4" strokeLinecap="round" opacity="0.65" />
      {BACK_FROND.pinnae.map((p, idx) => (
        <g key={`back-${idx}`} opacity={p.opacity}>
          <path d={p.path} fill={p.fill} stroke="#536B41" strokeWidth="0.6" />
          <path d={p.veinPath} fill="none" stroke="#3E5733" strokeWidth="0.9" opacity="0.7" />
        </g>
      ))}

      {/* Main fern frond */}
      <path d={MAIN_FROND.rachis} fill="none" stroke="#4A3E24" strokeWidth="5.4" strokeLinecap="round" />
      <path d={MAIN_FROND.rachis} fill="none" stroke="#5C7440" strokeWidth="3.6" strokeLinecap="round" />
      {MAIN_FROND.pinnae.map((p, idx) => (
        <g key={`main-${idx}`}>
          <path d={p.path} fill={p.fill} fillOpacity={p.opacity} stroke="#2C5233" strokeWidth="0.75" />
          <path d={p.veinPath} fill="none" stroke="#223E2A" strokeWidth="1.05" opacity="0.78" />
          {p.sori.map((s, sIdx) => (
            <circle key={sIdx} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r="1.55" fill="#7A441B" opacity="0.92" />
          ))}
        </g>
      ))}

      {/* Loupe source marker and dashed leader */}
      <circle cx="332" cy="256" r="9" fill="#FBF8EF" stroke="#BE5A3A" strokeWidth="2" />
      <circle cx="332" cy="256" r="3" fill="#BE5A3A" />
      <path d="M 340 248 C 364 228, 376 244, 384 298" fill="none" stroke="#BE5A3A" strokeWidth="1.5" strokeDasharray="4 4" />

      {/* Tied cotton string behind label */}
      <path
        d="M 86 516 C 56 488, 84 452, 114 474 C 128 458, 124 492, 108 482 C 102 476, 110 468, 116 476"
        fill="none"
        stroke="#7A5C3E"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M 86 516 C 56 488, 84 452, 114 474"
        fill="none"
        stroke="#D8C39B"
        strokeWidth="1.1"
        strokeLinecap="round"
      />

      {/* Manila specimen label */}
      <g transform="translate(40 502) rotate(-6 110 60)" filter="url(#tagLift)">
        <path d="M 22 0 L 214 0 L 214 122 L 0 122 L 0 22 Z" fill="#EFE6CF" stroke="#B8A882" strokeWidth="1.4" />
        <path d="M 24 5 L 209 5 L 209 117 L 5 117 L 5 24 Z" fill="none" stroke="#D4C6A3" strokeWidth="0.9" />
        <circle cx="12" cy="14" r="7.5" fill="#B88B3A" />
        <circle cx="12" cy="14" r="4" fill="#E5D8B8" stroke="#5E4B22" strokeWidth="1" />
        <text x="32" y="24" fontFamily="'Courier Prime', monospace" fontSize="10.5" fontWeight="700" letterSpacing="1" fill="#5E5644">
          FERNHOLLOW SCHOOL
        </text>
        <text x="26" y="52" fontFamily="'Spectral', Georgia, serif" fontStyle="italic" fontWeight="600" fontSize="23" fill="#223A2C">
          Dryopteris sp.
        </text>
        <line x1="26" y1="61" x2="200" y2="61" stroke="#C5B99C" strokeWidth="1" />
        <text x="26" y="78" fontFamily="'Courier Prime', monospace" fontSize="11" fill="#4A5044">
          Shaded creek slope · Plot B
        </text>
        <text x="26" y="96" fontFamily="'Courier Prime', monospace" fontSize="11" fill="#4A5044">
          Frond 38 cm · sori mature
        </text>
        <text x="26" y="113" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="11.5" fill="#223A2C">
          FH–2026–042
        </text>
        <g transform="translate(166 106) rotate(-8)">
          <rect x="-31" y="-10" width="62" height="20" rx="2" fill="none" stroke="#BE5A3A" strokeWidth="1.8" />
          <text x="0" y="4" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="10" fill="#BE5A3A">
            OBSERVED
          </text>
        </g>
      </g>

      {/* Magnifying loupe handle + ring */}
      <g>
        <line x1="508" y1="456" x2="560" y2="544" stroke="url(#woodHandle)" strokeWidth="31" strokeLinecap="round" />
        <line x1="508" y1="456" x2="560" y2="544" stroke="#B88B5A" strokeWidth="7" strokeLinecap="round" opacity="0.35" />
        <line x1="501" y1="447" x2="518" y2="475" stroke="url(#brassRim)" strokeWidth="34" strokeLinecap="butt" />

        <g clipPath="url(#lensClip)">
          <circle cx="444" cy="392" r="90" fill="url(#lensTint)" />
          {/* Epidermis stipple */}
          {Array.from({ length: 34 }, (_, i) => {
            const px = 366 + ((i * 53) % 158);
            const py = 314 + ((i * 37) % 154);
            return <circle key={`sp-${i}`} cx={px} cy={py} r="1.3" fill="#8EA67E" opacity="0.45" />;
          })}
          {/* Enlarged pinnule margin and midvein */}
          <path d="M 344 490 C 392 424, 462 352, 538 292" fill="none" stroke="#7E9E70" strokeWidth="52" opacity="0.34" />
          {loupeVeins.map((d, idx) => (
            <path key={`lv-${idx}`} d={d} fill="none" stroke="#3E6B48" strokeWidth="2.6" strokeLinecap="round" />
          ))}
          <path d="M 344 490 C 392 424, 462 352, 538 292" fill="none" stroke="#223A2C" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M 344 490 C 392 424, 462 352, 538 292" fill="none" stroke="#6D8C60" strokeWidth="1.6" strokeLinecap="round" />
          {/* Enlarged sori clusters */}
          {loupeSori.map((s, idx) => (
            <g key={`sor-${idx}`}>
              <circle cx={s.x} cy={s.y} r="7.4" fill="#9A5427" opacity="0.9" />
              <circle cx={s.x - 2.2} cy={s.y - 1.6} r="2.4" fill="#C67A43" />
              <circle cx={s.x + 2.4} cy={s.y - 0.8} r="2.3" fill="#B86834" />
              <circle cx={s.x} cy={s.y + 2.6} r="2.2" fill="#D58E58" />
            </g>
          ))}
        </g>

        {/* Glass highlight */}
        <path d="M 382 344 A 74 74 0 0 1 434 318" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity="0.62" />
        <circle cx="444" cy="392" r="90" fill="none" stroke="#5E471B" strokeWidth="2" />
        <circle cx="444" cy="392" r="97" fill="none" stroke="url(#brassRim)" strokeWidth="13" />
        <circle cx="444" cy="392" r="103.5" fill="none" stroke="#5E471B" strokeWidth="1.6" />
        <rect x="362" y="266" width="190" height="24" rx="4" fill="#FBF8EF" stroke="#C5B99C" strokeWidth="1.2" />
        <text x="457" y="283" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="11.5" letterSpacing="1" fill="#7A4A22">
          LOUPE ×10 · SORI &amp; VEINS
        </text>
      </g>

      {/* Botanical scale bar */}
      <g transform="translate(342 638)">
        <rect x="0" y="0" width="24" height="7" fill="#223A2C" />
        <rect x="24" y="0" width="24" height="7" fill="#FBF8EF" stroke="#223A2C" strokeWidth="1" />
        <rect x="48" y="0" width="24" height="7" fill="#223A2C" />
        <rect x="72" y="0" width="24" height="7" fill="#FBF8EF" stroke="#223A2C" strokeWidth="1" />
        <rect x="96" y="0" width="24" height="7" fill="#223A2C" />
        <text x="0" y="20" fontFamily="'Courier Prime', monospace" fontSize="10.5" fill="#4A5044">
          0
        </text>
        <text x="66" y="20" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontSize="10.5" fill="#4A5044">
          5
        </text>
        <text x="120" y="20" textAnchor="end" fontFamily="'Courier Prime', monospace" fontSize="10.5" fill="#4A5044">
          10 cm
        </text>
      </g>
    </svg>
  );
}
