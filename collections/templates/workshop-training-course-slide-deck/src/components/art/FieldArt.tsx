import type { LeafKind, LookalikeKind } from '../../content';

interface Pt {
  x: number;
  y: number;
}

function closedSmoothPath(pts: Pt[]): string {
  if (pts.length < 3) return '';
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  const n = pts.length;
  for (let i = 0; i < n; i += 1) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return `${d} Z`;
}

function buildSimpleLeafOutline(halfWidthAt: (s: number) => number, samples = 70, baseY = 158, height = 138): string {
  const right: Pt[] = [];
  const left: Pt[] = [];
  for (let i = 0; i <= samples; i += 1) {
    const s = i / samples;
    const y = baseY - height * s;
    const w = halfWidthAt(s);
    right.push({ x: 90 + w, y });
    left.push({ x: 90 - w, y });
  }
  return closedSmoothPath([...left.reverse(), ...right]);
}

const ENTIRE_PATH = buildSimpleLeafOutline(
  (s) => 39 * Math.pow(Math.sin(Math.PI * s), 0.82) * (0.92 + 0.08 * s),
  64,
);

const LOBED_PATH = buildSimpleLeafOutline(
  (s) =>
    (11 + 33 * Math.pow(Math.abs(Math.sin(s * Math.PI * 4.6)), 0.68)) *
    Math.pow(Math.sin(Math.PI * (0.04 + s * 0.94)), 0.5),
  200,
);

function buildSerratePath(): string {
  const pts: string[] = [];
  const baseY = 158;
  const height = 140;
  const teeth = 11;
  const env = (s: number) => 52 * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.62)), 0.9) * (1 - s * 0.12);
  const right: string[] = [];
  for (let j = 0; j < teeth; j += 1) {
    const s0 = j / teeth;
    const ds = 1 / teeth;
    const wv = env(s0 + ds * 0.04) * 0.86;
    const wm = env(s0 + ds * 0.36) * 0.94;
    const wt = env(s0 + ds * 0.78) * 1.08;
    right.push(`L ${(90 + wv).toFixed(2)} ${(baseY - height * (s0 + ds * 0.05)).toFixed(2)}`);
    right.push(`L ${(90 + wm).toFixed(2)} ${(baseY - height * (s0 + ds * 0.38)).toFixed(2)}`);
    right.push(`L ${(90 + wt).toFixed(2)} ${(baseY - height * (s0 + ds * 0.8)).toFixed(2)}`);
  }
  right.push('L 90 16');
  const left = right
    .slice(1, -1)
    .reverse()
    .map((seg) => {
      const nums = seg.match(/-?\d+\.?\d*/g);
      if (!nums) return seg;
      const x = 180 - Number(nums[0]);
      return `L ${x.toFixed(2)} ${nums[1]}`;
    });
  pts.push(`M 90 ${baseY}`, ...right, ...left);
  return `${pts.join(' ')} Z`;
}

const SERRATE_PATH = buildSerratePath();

const PALMATE_LOBES: Array<{ angleDeg: number; length: number }> = [
  { angleDeg: -14, length: 70 },
  { angleDeg: 42, length: 96 },
  { angleDeg: 90, length: 114 },
  { angleDeg: 138, length: 96 },
  { angleDeg: 194, length: 70 },
];

function buildPalmatePath(): string {
  const cx = 90;
  const cy = 140;
  const pts: Pt[] = [{ x: cx, y: cy + 4 }];
  for (let i = 0; i < PALMATE_LOBES.length; i += 1) {
    const lobe = PALMATE_LOBES[i];
    const prevAngle = i === 0 ? lobe.angleDeg - 18 : (lobe.angleDeg + PALMATE_LOBES[i - 1].angleDeg) / 2;
    const nextAngle =
      i === PALMATE_LOBES.length - 1 ? lobe.angleDeg + 18 : (lobe.angleDeg + PALMATE_LOBES[i + 1].angleDeg) / 2;
    const sinR = (i === 0 ? 38 : i === PALMATE_LOBES.length - 1 ? 38 : 44) * (lobe.length / 104);

    for (let k = 0; k <= 16; k += 1) {
      const f = k / 16;
      const ang = prevAngle + (lobe.angleDeg - prevAngle) * f;
      const rad = ((sinR + (lobe.length - sinR) * Math.pow(Math.sin((f * Math.PI) / 2), 1.4)) / 1) * (1 + 0.025 * Math.sin(f * Math.PI * 10));
      const a = (ang * Math.PI) / 180;
      pts.push({ x: cx + Math.cos(a) * rad, y: cy - Math.sin(a) * rad });
    }
    pts.push({ x: cx + Math.cos((lobe.angleDeg * Math.PI) / 180) * lobe.length, y: cy - Math.sin((lobe.angleDeg * Math.PI) / 180) * lobe.length });
    for (let k = 1; k <= 16; k += 1) {
      const f = k / 16;
      const ang = lobe.angleDeg + (nextAngle - lobe.angleDeg) * f;
      const rad = (lobe.length - (lobe.length - sinR) * Math.pow(Math.cos((f * Math.PI) / 2), 1.4)) * (1 + 0.025 * Math.sin(f * Math.PI * 10));
      const a = (ang * Math.PI) / 180;
      pts.push({ x: cx + Math.cos(a) * rad, y: cy - Math.sin(a) * rad });
    }
  }
  return closedSmoothPath(pts);
}

const PALMATE_PATH = buildPalmatePath();

function serrateLeafletPath(len: number, halfW: number): string {
  const pts: string[] = [`M 0 0`];
  const teeth = 7;
  for (let j = 0; j < teeth; j += 1) {
    const s0 = j / teeth;
    const ds = 1 / teeth;
    const env = (s: number) => halfW * Math.sin(Math.PI * Math.pow(s, 0.7)) * (1 - s * 0.15);
    pts.push(`L ${env(s0 + ds * 0.08).toFixed(2)} ${(-len * (s0 + ds * 0.08)).toFixed(2)}`);
    pts.push(`L ${(env(s0 + ds * 0.75) * 1.15).toFixed(2)} ${(-len * (s0 + ds * 0.78)).toFixed(2)}`);
  }
  pts.push(`L 0 ${(-len).toFixed(2)}`);
  for (let j = teeth - 1; j >= 0; j -= 1) {
    const s0 = j / teeth;
    const ds = 1 / teeth;
    const env = (s: number) => halfW * Math.sin(Math.PI * Math.pow(s, 0.7)) * (1 - s * 0.15);
    pts.push(`L ${(-env(s0 + ds * 0.75) * 1.15).toFixed(2)} ${(-len * (s0 + ds * 0.78)).toFixed(2)}`);
    pts.push(`L ${(-env(s0 + ds * 0.08)).toFixed(2)} ${(-len * (s0 + ds * 0.08)).toFixed(2)}`);
  }
  pts.push('Z');
  return pts.join(' ');
}

const ROWAN_LEAFLETS: Array<{ y: number; side: -1 | 1; scale: number }> = (() => {
  const out: Array<{ y: number; side: -1 | 1; scale: number }> = [];
  for (let k = 0; k < 7; k += 1) {
    const y = 152 - k * 16.5;
    const scale = 0.72 + 0.36 * Math.sin(Math.PI * (k + 1) / 9);
    out.push({ y, side: -1, scale });
    out.push({ y: y - 4.5, side: 1, scale });
  }
  return out;
})();

export function LeafDrawing({
  kind,
  showVeins,
  active = false,
}: {
  kind: LeafKind;
  showVeins: boolean;
  active?: boolean;
}) {
  const fill = active ? '#5F8F55' : '#7E9F6A';
  const stroke = active ? '#24442B' : '#35593A';
  const veinColor = '#BE5A3A';

  const renderVeinHalo = (paths: string[]) => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none">
      {paths.map((d, i) => (
        <g key={i}>
          <path d={d} stroke="#FBF8EF" strokeWidth="4.6" opacity="0.95" />
          <path d={d} stroke={veinColor} strokeWidth="2.3" />
        </g>
      ))}
    </g>
  );

  if (kind === 'entire') {
    const sideVeins: string[] = [];
    for (let k = 0; k < 7; k += 1) {
      const y0 = 146 - k * 16.5;
      const span = 32 * Math.sin(Math.PI * ((146 - y0) / 138 + 0.12));
      sideVeins.push(`M 90 ${y0} Q ${90 - span * 0.5} ${y0 - 6} ${90 - span} ${y0 - 20}`);
      sideVeins.push(`M 90 ${y0} Q ${90 + span * 0.5} ${y0 - 6} ${90 + span} ${y0 - 20}`);
    }
    return (
      <svg viewBox="0 0 180 196" className="w-full h-full block" aria-hidden="true">
        <path d="M 90 184 L 90 154" stroke="#5A4B2E" strokeWidth="3.4" strokeLinecap="round" />
        <path d={ENTIRE_PATH} fill={fill} stroke={stroke} strokeWidth="1.5" />
        {showVeins ? (
          renderVeinHalo(['M 90 180 L 90 22', ...sideVeins])
        ) : (
          <g fill="none" stroke="#3E6B48" strokeWidth="1.2" opacity="0.62">
            <path d="M 90 180 L 90 24" />
            {sideVeins.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        )}
      </svg>
    );
  }

  if (kind === 'serrate') {
    const veins: string[] = ['M 90 182 L 90 18'];
    for (let j = 1; j < 10; j += 1) {
      const s = j / 11;
      const y = 158 - 140 * s;
      const w = 52 * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.62)), 0.9) * (1 - s * 0.12);
      veins.push(`M 90 ${y} L ${90 - w * 0.98} ${y - 12}`);
      veins.push(`M 90 ${y} L ${90 + w * 0.98} ${y - 12}`);
    }
    return (
      <svg viewBox="0 0 180 196" className="w-full h-full block" aria-hidden="true">
        <path d="M 90 186 L 90 154" stroke="#5A4B2E" strokeWidth="3" strokeLinecap="round" />
        <path d={SERRATE_PATH} fill={fill} stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
        {showVeins ? (
          renderVeinHalo(veins)
        ) : (
          <g fill="none" stroke="#3E6B48" strokeWidth="1.15" opacity="0.65">
            {veins.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        )}
      </svg>
    );
  }

  if (kind === 'lobed') {
    const lobes = [
      { y: 140, tipY: 134 },
      { y: 110, tipY: 106 },
      { y: 80, tipY: 78 },
      { y: 50, tipY: 50 },
    ];
    const paths = ['M 90 182 L 90 24'];
    for (const l of lobes) {
      paths.push(`M 90 ${l.y} Q 68 ${l.y - 4} 45 ${l.tipY}`);
      paths.push(`M 90 ${l.y} Q 112 ${l.y - 4} 135 ${l.tipY}`);
    }
    return (
      <svg viewBox="0 0 180 196" className="w-full h-full block" aria-hidden="true">
        <path d="M 90 186 L 90 156" stroke="#5A4B2E" strokeWidth="3.4" strokeLinecap="round" />
        <path d={LOBED_PATH} fill={fill} stroke={stroke} strokeWidth="1.5" />
        {showVeins ? (
          renderVeinHalo(paths)
        ) : (
          <g fill="none" stroke="#3E6B48" strokeWidth="1.2" opacity="0.62">
            {paths.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        )}
      </svg>
    );
  }

  if (kind === 'compound') {
    const mini = serrateLeafletPath(43, 9.2);
    const terminal = serrateLeafletPath(36, 8.4);
    const veinPaths: string[] = ['M 90 188 L 90 22'];
    ROWAN_LEAFLETS.forEach((lf) => {
      const angle = lf.side === -1 ? -48 : 48;
      const rad = (angle * Math.PI) / 180;
      const tipX = 90 + Math.sin(rad) * 41 * lf.scale;
      const tipY = lf.y - Math.cos(rad) * 41 * lf.scale;
      veinPaths.push(`M 90 ${lf.y} L ${tipX.toFixed(1)} ${tipY.toFixed(1)}`);
    });
    veinPaths.push('M 90 36 L 90 18');
    return (
      <svg viewBox="0 0 180 196" className="w-full h-full block" aria-hidden="true">
        <path d="M 90 190 L 90 30" stroke="#6A5836" strokeWidth="3.4" strokeLinecap="round" />
        {ROWAN_LEAFLETS.map((lf, idx) => (
          <g key={idx} transform={`translate(${lf.side === -1 ? 88 : 92} ${lf.y}) rotate(${lf.side === -1 ? -48 : 48}) scale(${lf.scale})`}>
            <path d={mini} fill={fill} stroke={stroke} strokeWidth="1.1" />
            {!showVeins ? <line x1="0" y1="0" x2="0" y2="-39" stroke="#3E6B48" strokeWidth="1" opacity="0.7" /> : null}
          </g>
        ))}
        <g transform="translate(90 38)">
          <path d={terminal} fill={fill} stroke={stroke} strokeWidth="1.1" />
          {!showVeins ? <line x1="0" y1="0" x2="0" y2="-32" stroke="#3E6B48" strokeWidth="1" opacity="0.7" /> : null}
        </g>
        {showVeins ? renderVeinHalo(veinPaths) : null}
      </svg>
    );
  }

  const palmateVeins: string[] = PALMATE_LOBES.map((lobe) => {
    const a = (lobe.angleDeg * Math.PI) / 180;
    const x = 90 + Math.cos(a) * lobe.length * 0.92;
    const y = 140 - Math.sin(a) * lobe.length * 0.92;
    return `M 90 140 L ${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  palmateVeins.push('M 90 140 L 90 186');

  return (
    <svg viewBox="0 0 180 196" className="w-full h-full block" aria-hidden="true">
      <path d="M 90 186 L 90 140" stroke="#5A4B2E" strokeWidth="3.4" strokeLinecap="round" />
      <path d={PALMATE_PATH} fill={fill} stroke={stroke} strokeWidth="1.5" />
      {showVeins ? (
        renderVeinHalo(palmateVeins)
      ) : (
        <g fill="none" stroke="#3E6B48" strokeWidth="1.3" opacity="0.66">
          {palmateVeins.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      )}
    </svg>
  );
}

export function TrackImpressionArt() {
  const toes = [
    { cx: 148, cy: 110, rx: 14.5, ry: 19.5, rot: -24 },
    { cx: 184, cy: 92, rx: 15.5, ry: 21, rot: -7 },
    { cx: 222, cy: 101, rx: 15.5, ry: 20, rot: 11 },
    { cx: 253, cy: 124, rx: 14.5, ry: 18.5, rot: 24 },
  ];
  const padPath =
    'M 163 164 C 168 151, 181 154, 193 157 C 205 153, 220 152, 225 166 C 231 183, 220 203, 207 199 C 200 197, 196 194, 193 195 C 189 195, 184 199, 177 199 C 163 199, 157 180, 163 164 Z';

  const flecks = Array.from({ length: 46 }, (_, i) => ({
    x: 46 + ((i * 67) % 328),
    y: 42 + ((i * 41) % 198),
    r: 0.8 + ((i * 7) % 3) * 0.45,
  }));

  return (
    <svg
      viewBox="0 0 420 316"
      className="w-full h-auto block"
      role="img"
      aria-label="Illustrated mystery track pressed into damp creek silt: four oval toe pads with no claw marks and one leading toe, beside a centimetre ruler"
    >
      <defs>
        <radialGradient id="siltGrad" cx="48%" cy="42%" r="62%">
          <stop offset="0%" stopColor="#7B654A" />
          <stop offset="72%" stopColor="#8E7758" />
          <stop offset="100%" stopColor="#A28D6E" />
        </radialGradient>
        <radialGradient id="padFloor" cx="45%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#5A4833" />
          <stop offset="100%" stopColor="#6E5A41" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="420" height="316" rx="8" fill="#EFE6CF" />

      {/* Organic damp silt patch */}
      <path
        d="M 44 96 C 50 46, 118 30, 184 34 C 254 26, 340 40, 374 84 C 400 122, 388 190, 366 222 C 336 254, 250 258, 182 252 C 110 258, 44 238, 30 190 C 22 152, 34 124, 44 96 Z"
        fill="url(#siltGrad)"
      />
      <path
        d="M 72 108 C 84 62, 144 52, 204 54 C 272 52, 338 68, 350 112 C 362 158, 348 206, 312 224 C 262 238, 150 236, 102 220 C 66 202, 58 148, 72 108 Z"
        fill="#6F5B42"
        opacity="0.45"
      />
      {flecks.map((f, idx) => (
        <circle key={idx} cx={f.x} cy={f.y} r={f.r} fill="#4E3F2C" opacity="0.32" />
      ))}
      {/* Pebbles and sedge blade */}
      <ellipse cx="76" cy="168" rx="9" ry="6" fill="#9D8F78" stroke="#6E604B" strokeWidth="1" />
      <ellipse cx="342" cy="82" rx="7" ry="5" fill="#A69880" stroke="#6E604B" strokeWidth="1" />
      <path d="M 338 238 C 352 204, 362 172, 358 140" fill="none" stroke="#6F7C48" strokeWidth="3" strokeLinecap="round" />
      <path d="M 342 236 C 362 214, 372 196, 376 174" fill="none" stroke="#87945B" strokeWidth="2.4" strokeLinecap="round" />

      {/* Impression outer pressed rims */}
      {toes.map((t, idx) => (
        <ellipse
          key={`rim-${idx}`}
          cx={t.cx}
          cy={t.cy + 2}
          rx={t.rx + 4.5}
          ry={t.ry + 4.5}
          transform={`rotate(${t.rot} ${t.cx} ${t.cy})`}
          fill="#473A2A"
          opacity="0.5"
        />
      ))}
      <path d={padPath} transform="translate(0 3)" fill="#473A2A" opacity="0.52" stroke="#473A2A" strokeWidth="7" />

      {/* Pad floors */}
      {toes.map((t, idx) => (
        <g key={`toe-${idx}`} transform={`rotate(${t.rot} ${t.cx} ${t.cy})`}>
          <ellipse cx={t.cx} cy={t.cy} rx={t.rx} ry={t.ry} fill="url(#padFloor)" />
          <path
            d={`M ${t.cx - t.rx + 3} ${t.cy + 6} A ${t.rx - 3} ${t.ry - 3} 0 0 0 ${t.cx + t.rx - 3} ${t.cy + 6}`}
            fill="none"
            stroke="#A8906D"
            strokeWidth="1.6"
            opacity="0.55"
          />
        </g>
      ))}
      <path d={padPath} fill="url(#padFloor)" />
      <path
        d="M 169 186 C 176 195, 186 192, 193 191 C 200 192, 210 195, 218 186"
        fill="none"
        stroke="#A8906D"
        strokeWidth="1.6"
        opacity="0.55"
      />

      {/* 4.5 cm width measurement arrow */}
      <line x1="134" y1="234" x2="268" y2="234" stroke="#BE5A3A" strokeWidth="2" />
      <path d="M 141 229 L 133 234 L 141 239" fill="none" stroke="#BE5A3A" strokeWidth="2" />
      <path d="M 261 229 L 269 234 L 261 239" fill="none" stroke="#BE5A3A" strokeWidth="2" />
      <rect x="168" y="222" width="68" height="23" rx="4" fill="#FBF8EF" />
      <text x="202" y="238" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="13" fill="#BE5A3A">
        4.5 cm
      </text>

      {/* Field callout labels */}
      <g>
        <rect x="18" y="18" width="130" height="26" rx="4" fill="#FBF8EF" stroke="#C5B99C" strokeWidth="1" />
        <text x="83" y="35" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="11.5" fill="#223A2C">
          4 toe pads
        </text>
        <path d="M 96 44 L 146 88" fill="none" stroke="#223A2C" strokeWidth="1.3" strokeDasharray="3 2" />
      </g>
      <g>
        <rect x="272" y="16" width="134" height="26" rx="4" fill="#FBF8EF" stroke="#C5B99C" strokeWidth="1" />
        <text x="339" y="33" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="11.5" fill="#223A2C">
          No claw marks
        </text>
        <path d="M 302 42 L 240 76" fill="none" stroke="#223A2C" strokeWidth="1.3" strokeDasharray="3 2" />
      </g>

      {/* Centimetre scale ruler */}
      <g transform="translate(54 274)">
        <rect x="-6" y="-5" width="318" height="30" rx="3" fill="#FBF8EF" stroke="#8C7F64" strokeWidth="1.2" />
        {Array.from({ length: 101 }, (_, mm) => {
          const x = mm * 2.85;
          const isCm = mm % 10 === 0;
          const isHalf = mm % 5 === 0 && !isCm;
          const h = isCm ? 13 : isHalf ? 9 : 5;
          return <line key={mm} x1={x} y1={-5} x2={x} y2={-5 + h} stroke="#223A2C" strokeWidth={isCm ? 1.5 : 0.8} />;
        })}
        {[0, 2, 4, 6, 8, 10].map((cm) => (
          <text
            key={cm}
            x={cm * 28.5}
            y="18"
            textAnchor="middle"
            fontFamily="'Courier Prime', monospace"
            fontSize="10.5"
            fontWeight="700"
            fill="#223A2C"
          >
            {cm === 10 ? '10 cm' : cm}
          </text>
        ))}
      </g>
    </svg>
  );
}

export function WeatherSkyArt() {
  const rainLines = Array.from({ length: 20 }, (_, i) => {
    const x = 252 + i * 7.5;
    const y = 174 + ((i * 11) % 16);
    return `M ${x} ${y} L ${x - 10} ${y + 46}`;
  });

  return (
    <svg
      viewBox="0 0 440 312"
      className="w-full h-auto block"
      role="img"
      aria-label="Cross-section diagram of a cumulonimbus cloud with dark base and sheared anvil top over wooded ridges and a rising creek"
    >
      <defs>
        <linearGradient id="skyGrad" x1="0%" y1="0%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="#F6ECD4" />
          <stop offset="48%" stopColor="#DCE2DA" />
          <stop offset="100%" stopColor="#9BA8A2" />
        </linearGradient>
        <linearGradient id="cloudBody" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F7F6F0" />
          <stop offset="55%" stopColor="#CFD6D2" />
          <stop offset="100%" stopColor="#8E9B96" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="440" height="312" rx="8" fill="url(#skyGrad)" />
      <circle cx="62" cy="56" r="24" fill="#F5D38A" opacity="0.75" />
      {/* Small fair-weather cumulus on left for contrast */}
      <path
        d="M 28 124 C 28 112, 40 106, 50 108 C 56 96, 76 96, 82 108 C 94 106, 102 114, 100 124 Z"
        fill="#FBF8EF"
        stroke="#DED5BF"
        strokeWidth="1"
      />
      <text x="64" y="140" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontSize="10" fill="#4A5044">
        09:00 fair cumulus
      </text>

      {/* Cumulonimbus incus */}
      <g>
        {/* Rain curtain */}
        {rainLines.map((d, idx) => (
          <path key={idx} d={d} stroke="#637572" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
        ))}
        {/* Towering body */}
        <path
          d="M 136 176 C 114 158, 120 132, 138 122 C 128 98, 148 78, 170 78 C 172 54, 198 46, 222 52 C 246 40, 282 50, 288 74 C 316 74, 334 94, 328 118 C 352 126, 360 154, 346 176 Z"
          fill="url(#cloudBody)"
          stroke="#7E8B86"
          strokeWidth="1"
        />
        {/* Anvil top — flat sheared cap */}
        <path
          d="M 78 58 C 104 46, 150 40, 178 34 C 218 24, 284 26, 324 34 C 352 38, 382 44, 404 56 C 376 62, 344 62, 320 64 L 164 64 C 128 64, 96 63, 78 58 Z"
          fill="#E8ECE8"
          stroke="#7E8B86"
          strokeWidth="1.2"
        />
        {/* Dark storm base */}
        <path
          d="M 112 174 C 130 160, 160 164, 182 168 C 208 156, 238 158, 258 166 C 286 156, 326 160, 366 176 C 348 186, 306 188, 272 186 C 228 192, 158 190, 112 174 Z"
          fill="#4E5A58"
        />
        {/* Sunlit rim highlights */}
        <path d="M 144 122 C 136 104, 150 86, 170 86" fill="none" stroke="#FBF8EF" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        <path d="M 178 58 C 214 46, 274 46, 318 54" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      </g>

      {/* Updraft / downdraft arrows */}
      <path d="M 158 168 C 150 130, 170 100, 192 78" fill="none" stroke="#BE5A3A" strokeWidth="3" strokeDasharray="5 4" />
      <path d="M 186 84 L 194 75 L 196 88" fill="none" stroke="#BE5A3A" strokeWidth="3" strokeLinecap="round" />
      <path d="M 318 96 C 328 122, 324 146, 316 164" fill="none" stroke="#3E6B48" strokeWidth="2.6" />
      <path d="M 309 158 L 315 167 L 322 157" fill="none" stroke="#3E6B48" strokeWidth="2.6" />

      {/* Ridges and valley */}
      <path d="M 0 234 L 56 204 L 124 222 L 196 196 L 276 218 L 352 198 L 440 224 L 440 312 L 0 312 Z" fill="#7E9166" />
      <path d="M 0 256 L 76 236 L 152 250 L 232 232 L 320 252 L 396 236 L 440 248 L 440 312 L 0 312 Z" fill="#3E6B48" />

      {/* Lone pine on meadow */}
      <g transform="translate(58 234)">
        <rect x="-2.5" y="-10" width="5" height="26" fill="#5D4328" />
        <path d="M 0 -66 L -18 -36 L -9 -38 L -23 -16 L -12 -18 L -26 0 L 26 0 L 12 -18 L 23 -16 L 9 -38 L 18 -36 Z" fill="#223A2C" />
      </g>
      <path d="M 70 148 L 64 164 L 72 164 L 64 182" fill="none" stroke="#BE5A3A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      {/* Creek channel with rising water */}
      <path d="M 174 250 C 206 258, 230 252, 264 262 C 298 272, 322 266, 356 278 L 350 312 L 158 312 C 160 286, 160 264, 174 250 Z" fill="#7E9A94" />
      <path d="M 172 260 C 208 268, 234 262, 268 272 C 300 280, 322 276, 352 286" fill="none" stroke="#FBF8EF" strokeWidth="2.4" strokeDasharray="8 6" />
      <path d="M 198 286 L 198 272 M 192 277 L 198 271 L 204 277" fill="none" stroke="#FBF8EF" strokeWidth="2" />

      {/* Labels */}
      <g>
        <rect x="10" y="24" width="90" height="24" rx="4" fill="#FBF8EF" stroke="#C5B99C" />
        <text x="55" y="40" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="11" fill="#223A2C">
          Anvil top
        </text>
        <path d="M 100 38 L 146 40" stroke="#223A2C" strokeWidth="1.2" strokeDasharray="3 2" />
      </g>
      <g>
        <rect x="12" y="176" width="94" height="24" rx="4" fill="#FBF8EF" stroke="#C5B99C" />
        <text x="59" y="192" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="11" fill="#223A2C">
          Dark base
        </text>
        <path d="M 106 186 L 126 178" stroke="#223A2C" strokeWidth="1.2" strokeDasharray="3 2" />
      </g>
      <g>
        <rect x="6" y="280" width="156" height="25" rx="4" fill="#FBF8EF" stroke="#C5B99C" />
        <text x="84" y="297" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="10.5" fill="#BE5A3A">
          Lone pine — strike risk
        </text>
      </g>
      <g>
        <rect x="272" y="284" width="160" height="23" rx="4" fill="#223A2C" />
        <text x="352" y="300" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="10.5" fill="#FBF8EF">
          Creek +2 cm in 20 min
        </text>
      </g>
    </svg>
  );
}

export function LookalikeArt({ kind }: { kind: LookalikeKind }) {
  return (
    <svg viewBox="0 0 360 124" className="w-full h-auto block" aria-hidden="true">
      <rect x="0" y="0" width="176" height="124" rx="5" fill="#F6F1E3" />
      <rect x="184" y="0" width="176" height="124" rx="5" fill="#F6F1E3" />
      <line x1="180" y1="8" x2="180" y2="116" stroke="#C5B99C" strokeWidth="1.2" strokeDasharray="3 3" />
      <circle cx="180" cy="62" r="11" fill="#EFE6CF" stroke="#C5B99C" strokeWidth="1" />
      <text x="180" y="66" textAnchor="middle" fontFamily="'Spectral', Georgia, serif" fontStyle="italic" fontSize="11" fill="#223A2C">
        vs
      </text>
      <circle cx="16" cy="16" r="10" fill="#223A2C" />
      <text x="16" y="20" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="11" fill="#FBF8EF">
        A
      </text>
      <circle cx="200" cy="16" r="10" fill="#BE5A3A" />
      <text x="200" y="20" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="11" fill="#FBF8EF">
        B
      </text>

      {kind === 'umbel' && (
        <g>
          {/* A: hairy stem + flat umbel + dark central floret */}
          <line x1="88" y1="116" x2="88" y2="56" stroke="#5B7D4B" strokeWidth="5" strokeLinecap="round" />
          {Array.from({ length: 22 }, (_, i) => {
            const y = 60 + i * 2.5;
            return (
              <g key={i} stroke="#4C6A3E" strokeWidth="1.1">
                <line x1="85" y1={y} x2={i % 2 === 0 ? 80 : 82} y2={y - 3} />
                <line x1="91" y1={y + 1} x2={i % 2 === 0 ? 96 : 94} y2={y - 2} />
              </g>
            );
          })}
          {[-42, -28, -14, 0, 14, 28, 42].map((dx, i) => (
            <g key={i}>
              <line x1="88" y1="58" x2={88 + dx} y2={38 + Math.abs(dx) * 0.18} stroke="#7E9166" strokeWidth="1.4" />
              {[-4, 0, 4].map((ox) => (
                <circle key={ox} cx={88 + dx + ox} cy={36 + Math.abs(dx) * 0.18} r="3" fill="#FBF8EF" stroke="#C5B99C" strokeWidth="0.7" />
              ))}
            </g>
          ))}
          <circle cx="88" cy="35" r="3.2" fill="#BE5A3A" />
          <path d="M 56 50 L 70 43 M 120 50 L 106 43" stroke="#7E9166" strokeWidth="1.6" />

          {/* B: smooth stem with purple blotches */}
          <line x1="272" y1="116" x2="272" y2="58" stroke="#6E8B56" strokeWidth="6.5" strokeLinecap="round" />
          {[
            [272, 108, 3.5],
            [270, 98, 2.8],
            [274, 88, 3.2],
            [271, 76, 3.6],
            [273, 67, 2.4],
            [269, 112, 2.2],
          ].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 1.35} fill="#5A2E4A" opacity="0.88" />
          ))}
          {[-40, -26, -13, 0, 13, 26, 40].map((dx, i) => (
            <g key={i}>
              <line x1="272" y1="60" x2={272 + dx} y2={38 + Math.abs(dx) * 0.15} stroke="#7E9166" strokeWidth="1.3" />
              {[-4, 0, 4].map((ox) => (
                <circle key={ox} cx={272 + dx + ox} cy={36 + Math.abs(dx) * 0.15} r="2.8" fill="#FBF8EF" stroke="#C5B99C" strokeWidth="0.7" />
              ))}
            </g>
          ))}
          <text x="132" y="108" fontFamily="'Courier Prime', monospace" fontSize="10.5" fontWeight="700" fill="#3E6B48">
            hairs
          </text>
          <line x1="130" y1="104" x2="93" y2="98" stroke="#3E6B48" strokeWidth="1" />
          <text x="286" y="92" fontFamily="'Courier Prime', monospace" fontSize="10.5" fontWeight="700" fill="#5A2E4A">
            purple
          </text>
          <text x="286" y="105" fontFamily="'Courier Prime', monospace" fontSize="10.5" fontWeight="700" fill="#5A2E4A">
            spots
          </text>
        </g>
      )}

      {kind === 'fungus' && (
        <g>
          {/* A: chanterelle funnel with blunt forked ridges */}
          <path d="M 76 114 C 78 96, 72 82, 54 62 C 46 52, 50 38, 68 38 C 84 44, 104 44, 120 38 C 138 38, 142 52, 130 64 C 112 82, 104 96, 106 114 Z" fill="#E9B44C" stroke="#A97822" strokeWidth="1.5" />
          <path d="M 62 44 C 72 52, 98 52, 112 44" fill="none" stroke="#B88328" strokeWidth="1.6" />
          {[58, 66, 74, 82, 90, 98, 106, 114, 122].map((x, i) => (
            <path
              key={i}
              d={`M ${x} 54 Q ${86 + (x - 90) * 0.62} ${76 + (i % 3) * 3} ${91 + (x - 90) * 0.2} 110`}
              fill="none"
              stroke="#B67F22"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          ))}
          <path d="M 72 72 L 64 84 M 104 74 L 112 84" stroke="#B67F22" strokeWidth="2" strokeLinecap="round" />

          {/* B: false chanterelle with thin blade gills */}
          <path d="M 272 114 C 272 98, 268 86, 248 64 C 234 50, 238 36, 260 38 C 276 48, 290 48, 306 38 C 328 36, 332 50, 318 64 C 298 86, 292 98, 292 114 Z" fill="#E5853D" stroke="#A95019" strokeWidth="1.4" />
          <ellipse cx="283" cy="44" rx="15" ry="5" fill="#B85A22" />
          {Array.from({ length: 21 }, (_, i) => {
            const x = 240 + i * 4.3;
            const spread = (x - 283) * 0.62;
            return (
              <line
                key={i}
                x1={x}
                y1={50 + Math.abs(x - 283) * 0.28}
                x2={282 + spread * 0.14}
                y2={106 - Math.abs(x - 283) * 0.18}
                stroke="#9C4418"
                strokeWidth="1.2"
              />
            );
          })}
          <text x="28" y="108" fontFamily="'Courier Prime', monospace" fontSize="10" fontWeight="700" fill="#8F6118">
            forked
          </text>
          <text x="300" y="108" fontFamily="'Courier Prime', monospace" fontSize="10" fontWeight="700" fill="#9C4418">
            gills
          </text>
        </g>
      )}

      {kind === 'bryophyte' && (
        <g>
          {/* A: upright leafy moss shoots */}
          {[56, 78, 100, 118].map((x, idx) => {
            const top = 32 + (idx % 2) * 12;
            return (
              <g key={idx}>
                <line x1={x} y1="112" x2={x} y2={top} stroke="#4D6E3E" strokeWidth="2" />
                {Array.from({ length: 7 }, (_, k) => {
                  const y = 106 - k * ((104 - top) / 7);
                  return (
                    <g key={k} stroke="#6E934E" strokeWidth="2.2" strokeLinecap="round">
                      <line x1={x} y1={y} x2={x - 9 + k * 0.4} y2={y - 8} />
                      <line x1={x} y1={y} x2={x + 9 - k * 0.4} y2={y - 8} />
                    </g>
                  );
                })}
              </g>
            );
          })}
          <line x1="78" y1="44" x2="72" y2="24" stroke="#9C5B2D" strokeWidth="1.5" />
          <ellipse cx="71" cy="22" rx="3.2" ry="5" transform="rotate(24 71 22)" fill="#B88B3A" />

          {/* B: flat Y-forking ribbon thallus */}
          <g transform="translate(272 72)" stroke="#4E7347" strokeWidth="1.2" fill="#86A96E">
            <path d="M -8 40 L -12 16 L -34 2 L -48 -18 L -38 -24 L -24 -8 L -8 0 L 0 -16 L -4 -36 L 6 -38 L 12 -18 L 12 -2 L 28 -10 L 44 -26 L 52 -18 L 36 0 L 16 14 L 12 40 Z" />
            <path d="M -6 34 L -8 16 L -40 -18 M 4 30 L 6 12 L 0 -32 M 10 8 L 46 -20" fill="none" stroke="#4E7347" strokeWidth="1.2" />
          </g>
          <g fill="#D9E4C8">
            <circle cx="258" cy="62" r="3.5" stroke="#4E7347" strokeWidth="0.8" />
            <circle cx="290" cy="66" r="3.5" stroke="#4E7347" strokeWidth="0.8" />
          </g>
          <text x="28" y="116" fontFamily="'Courier Prime', monospace" fontSize="9.5" fill="#4A5044">
            upright shoots
          </text>
          <text x="222" y="116" fontFamily="'Courier Prime', monospace" fontSize="9.5" fill="#4A5044">
            flat ribbons
          </text>
        </g>
      )}

      {kind === 'nettle' && (
        <g>
          {/* A: stinging nettle with drooping green tassels and stinging hairs */}
          <line x1="88" y1="116" x2="88" y2="28" stroke="#5C7F47" strokeWidth="4" />
          {[
            [86, 92, -1],
            [90, 84, 1],
            [86, 66, -1],
            [90, 58, 1],
          ].map(([x, y, side], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${side === -1 ? -118 : 118})`}>
              <path d="M 0 0 C -10 -6, -12 -24, 0 -38 C 12 -24, 10 -6, 0 0 Z" fill="#6B9556" stroke="#3E6B48" strokeWidth="1.2" />
              <line x1="0" y1="0" x2="0" y2="-34" stroke="#3E6B48" strokeWidth="0.9" />
            </g>
          ))}
          {/* Drooping flower tassels */}
          {[64, 46].map((y, i) => (
            <g key={i} fill="#A8B86E" stroke="#6E8445" strokeWidth="0.7">
              <path d={`M 88 ${y} C 76 ${y + 6}, 72 ${y + 14}, 68 ${y + 20}`} fill="none" stroke="#6E8445" strokeWidth="1.4" />
              <path d={`M 88 ${y} C 100 ${y + 6}, 104 ${y + 14}, 108 ${y + 20}`} fill="none" stroke="#6E8445" strokeWidth="1.4" />
              {[-3, 0, 3, 6, 9, 12, 15].map((dy, k) => (
                <circle key={k} cx={74 - dy * 0.3} cy={y + 8 + dy * 0.8} r="1.9" />
              ))}
              {[-3, 0, 3, 6, 9, 12, 15].map((dy, k) => (
                <circle key={`r${k}`} cx={102 + dy * 0.3} cy={y + 8 + dy * 0.8} r="1.9" />
              ))}
            </g>
          ))}
          {/* Glassy stinging hairs */}
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={i % 2 === 0 ? 86 : 90} y1={34 + i * 6} x2={i % 2 === 0 ? 80 : 96} y2={30 + i * 6} stroke="#7A5C3E" strokeWidth="1.2" />
          ))}

          {/* B: white dead-nettle with tiered white lipped flowers */}
          <line x1="272" y1="116" x2="272" y2="30" stroke="#5C7F47" strokeWidth="4.5" />
          {[96, 80].map((y, i) => (
            <g key={i}>
              <path
                d={`M 272 ${y} C 254 ${y - 4}, 246 ${y - 20}, 254 ${y - 28} C 264 ${y - 24}, 270 ${y - 12}, 272 ${y} Z`}
                fill="#78A062"
                stroke="#3E6B48"
                strokeWidth="1.2"
              />
              <path
                d={`M 272 ${y} C 290 ${y - 4}, 298 ${y - 20}, 290 ${y - 28} C 280 ${y - 24}, 274 ${y - 12}, 272 ${y} Z`}
                fill="#78A062"
                stroke="#3E6B48"
                strokeWidth="1.2"
              />
            </g>
          ))}
          {[68, 50, 34].map((y) => (
            <g key={y} fill="#FFFFFF" stroke="#9CA58E" strokeWidth="1">
              <path d={`M 272 ${y} C 260 ${y - 12}, 248 ${y - 10}, 250 ${y} C 256 ${y + 5}, 264 ${y + 4}, 272 ${y} Z`} />
              <path d={`M 272 ${y} C 284 ${y - 12}, 296 ${y - 10}, 294 ${y} C 288 ${y + 5}, 280 ${y + 4}, 272 ${y} Z`} />
            </g>
          ))}
          <text x="26" y="118" fontFamily="'Courier Prime', monospace" fontSize="9.5" fontWeight="700" fill="#7A5C3E">
            hairs + tassels
          </text>
          <text x="222" y="118" fontFamily="'Courier Prime', monospace" fontSize="9.5" fontWeight="700" fill="#3E6B48">
            white whorls
          </text>
        </g>
      )}
    </svg>
  );
}

export function BookmarkTagArt({ className = 'w-full h-auto block' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 460"
      className={className}
      role="img"
      aria-label="Pressed fern leaf bookmark with terracotta ribbon beside a tied manila field tag"
    >
      <defs>
        <filter id="bmShadow" x="-15%" y="-10%" width="135%" height="130%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#0E1F14" floodOpacity="0.28" />
        </filter>
      </defs>
      {/* Ribbon loop and tail */}
      <path d="M 154 62 C 132 14, 198 10, 178 66" fill="none" stroke="#BE5A3A" strokeWidth="9" strokeLinecap="round" />
      <path d="M 166 330 L 152 424 L 168 412 L 182 426 L 192 330" fill="#BE5A3A" />

      {/* Bookmark card */}
      <g filter="url(#bmShadow)">
        <path d="M 84 64 L 256 64 L 256 348 L 170 316 L 84 348 Z" fill="#F6F1E3" stroke="#C5B99C" strokeWidth="1.6" />
      </g>
      <rect x="96" y="76" width="148" height="250" fill="none" stroke="#DED5BF" strokeWidth="1" />
      <circle cx="170" cy="96" r="9" fill="#223A2C" />
      <circle cx="170" cy="96" r="5.5" fill="#B88B3A" />

      {/* Pressed oak leaf on bookmark */}
      <g transform="translate(170 248)">
        <path d="M 0 78 L 0 52" stroke="#6B5536" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M 0 54 C -18 54, -30 38, -22 28 C -38 24, -42 8, -28 2 C -42 -6, -40 -22, -24 -24 C -34 -38, -22 -54, -10 -48 C -12 -66, 0 -78, 0 -78 C 0 -78, 12 -66, 10 -48 C 22 -54, 34 -38, 24 -24 C 40 -22, 42 -6, 28 2 C 42 8, 38 24, 22 28 C 30 38, 18 54, 0 54 Z"
          fill="#8C9452"
          stroke="#5F6A38"
          strokeWidth="1.4"
          opacity="0.9"
        />
        <g stroke="#5F6A38" strokeWidth="1.1" opacity="0.85">
          <line x1="0" y1="52" x2="0" y2="-74" />
          <line x1="0" y1="30" x2="-20" y2="26" />
          <line x1="0" y1="30" x2="20" y2="26" />
          <line x1="0" y1="8" x2="-26" y2="2" />
          <line x1="0" y1="8" x2="26" y2="2" />
          <line x1="0" y1="-14" x2="-22" y2="-22" />
          <line x1="0" y1="-14" x2="22" y2="-22" />
        </g>
      </g>

      <text x="170" y="134" textAnchor="middle" fontFamily="'Spectral', Georgia, serif" fontWeight="600" fontSize="17" fill="#223A2C">
        Understory
      </text>
      <text x="170" y="152" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontSize="10" letterSpacing="1.4" fill="#7A5C3E">
        FIELD JOURNAL
      </text>
      {/* Twine and manila tag */}
      <path d="M 174 94 C 224 86, 258 114, 274 154" fill="none" stroke="#C9B488" strokeWidth="2.6" strokeLinecap="round" />
      <g transform="translate(248 136) rotate(12 70 60)">
        <path d="M 18 0 L 128 0 L 128 136 L 0 136 L 0 18 Z" fill="#EFE6CF" stroke="#B8A882" strokeWidth="1.5" />
        <circle cx="11" cy="12" r="6" fill="#B88B3A" />
        <circle cx="11" cy="12" r="3" fill="#223A2C" />
        <text x="22" y="30" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="10.5" fill="#5E5644">
          LEAVE AS FOUND
        </text>
        <text x="18" y="62" fontFamily="'Spectral', Georgia, serif" fontStyle="italic" fontSize="21" fill="#223A2C">
          Field log
        </text>
        <text x="18" y="84" fontFamily="'Courier Prime', monospace" fontSize="11" fill="#4A5044">
          No. FH–012
        </text>
        <rect x="16" y="98" width="96" height="24" rx="2" fill="none" stroke="#BE5A3A" strokeWidth="2" />
        <text x="64" y="114" textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="11" fill="#BE5A3A">
          NOT PICKED
        </text>
      </g>
    </svg>
  );
}
