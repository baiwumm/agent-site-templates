import { memo, useId } from 'react';
import type { ComponentType } from 'react';
import type { PlateId } from '../types/compare';

/**
 * ProofPress — three original print-plate transformation studies in inline SVG.
 *
 * Every Before/After pair derives from the exact same module-level geometry
 * (leaflet curves, koi spines and patch blobs, mountain contours, postal trail,
 * river and pine placements). Before renders the single-ink key block; After
 * renders the spot-colour overprint on those same coordinates.
 *
 * All organic variation comes from a deterministic LCG evaluated at module load,
 * never Math.random() during render.
 */

type Pt = [number, number];

const VW = 1200;
const VH = 750;

function createPrng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const r2 = (n: number) => n.toFixed(2);

function polyPath(points: ReadonlyArray<Pt>, close = false): string {
  return (
    points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${r2(x)} ${r2(y)}`).join(' ') +
    (close ? ' Z' : '')
  );
}

function smoothClosed(points: ReadonlyArray<Pt>): string {
  const n = points.length;
  if (n < 3) return polyPath(points, true);
  let d = `M${r2(points[0][0])} ${r2(points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${r2(c1x)} ${r2(c1y)} ${r2(c2x)} ${r2(c2y)} ${r2(p2[0])} ${r2(p2[1])}`;
  }
  return `${d} Z`;
}

function smoothOpen(points: ReadonlyArray<Pt>): string {
  const n = points.length;
  if (n < 2) return '';
  if (n === 2) return polyPath(points);
  let d = `M${r2(points[0][0])} ${r2(points[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(n - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${r2(c1x)} ${r2(c1y)} ${r2(c2x)} ${r2(c2y)} ${r2(p2[0])} ${r2(p2[1])}`;
  }
  return d;
}

function distToSegment(p: Pt, a: Pt, b: Pt): number {
  const vx = b[0] - a[0];
  const vy = b[1] - a[1];
  const len2 = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / len2));
  return Math.hypot(p[0] - (a[0] + t * vx), p[1] - (a[1] + t * vy));
}

function distToPolyline(p: Pt, line: ReadonlyArray<Pt>): number {
  let best = Infinity;
  for (let i = 0; i < line.length - 1; i++) {
    best = Math.min(best, distToSegment(p, line[i], line[i + 1]));
  }
  return best;
}

/** Shared SVG defs: paper/ink grain filter and hatch pattern. */
function PrintDefs({ prefix, darkGrain = false }: { prefix: string; darkGrain?: boolean }) {
  return (
    <defs>
      <filter id={`${prefix}-grain`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" result="noise" />
        <feColorMatrix
          in="noise"
          type="matrix"
          values={
            darkGrain
              ? '0 0 0 0 0.95  0 0 0 0 0.91  0 0 0 0 0.82  0 0 0 0.09 0'
              : '0 0 0 0 0.16  0 0 0 0 0.12  0 0 0 0 0.08  0 0 0 0.085 0'
          }
        />
      </filter>
      <pattern id={`${prefix}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <line x1="0" y1="0" x2="0" y2="7" stroke="#231F1B" strokeWidth="1.15" strokeOpacity="0.62" />
      </pattern>
      <pattern id={`${prefix}-washi`} width="18" height="18" patternUnits="userSpaceOnUse">
        <path d="M0 3H18M4 0V18" stroke="#8E7E63" strokeWidth="0.6" strokeOpacity="0.12" />
      </pattern>
    </defs>
  );
}

/* ================================================================== */
/* Pair 1 — Shade Fern: carbon key block vs three-ink riso overprint    */
/* ================================================================== */

interface Leaflet {
  outline: string;
  vein: string;
  hatches: string[];
}

interface Frond {
  rachis: string;
  rachisInner: string;
  leaflets: Leaflet[];
}

function quadAt(p0: Pt, p1: Pt, p2: Pt, t: number): { p: Pt; tan: Pt } {
  const x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
  const y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  const len = Math.hypot(dx, dy) || 1;
  return { p: [x, y], tan: [dx / len, dy / len] };
}

function makeFrond(p0: Pt, p1: Pt, p2: Pt, pairs: number, maxLen: number, maxWidth: number): Frond {
  const leaflets: Leaflet[] = [];
  const spinePts: Pt[] = [];
  for (let i = 0; i <= 30; i++) spinePts.push(quadAt(p0, p1, p2, i / 30).p);

  for (let i = 0; i < pairs; i++) {
    const t = 0.07 + (i / Math.max(1, pairs - 1)) * 0.88;
    const { p, tan } = quadAt(p0, p1, p2, t);
    const baseAngle = Math.atan2(tan[1], tan[0]);
    const env = Math.sin(Math.PI * Math.pow(t, 0.82));
    const len = maxLen * (0.16 + 0.84 * env) * (1.04 - 0.26 * t);
    const halfW = maxWidth * (0.25 + 0.75 * env);

    for (const side of [-1, 1] as const) {
      const angle = baseAngle + side * (1.06 - 0.3 * t);
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      const nx = -uy;
      const ny = ux;
      const left: Pt[] = [];
      const right: Pt[] = [];
      for (let k = 0; k <= 18; k++) {
        const s = 0.04 + (k / 18) * 0.92;
        const lobe = 0.72 + 0.28 * Math.cos(s * 7 * 2 * Math.PI);
        const w = halfW * Math.sin(Math.PI * s) * lobe;
        const cx = p[0] + ux * len * s;
        const cy = p[1] + uy * len * s;
        left.push([cx + nx * w, cy + ny * w]);
        right.push([cx - nx * w, cy - ny * w]);
      }
      const tip: Pt = [p[0] + ux * len, p[1] + uy * len];
      const base: Pt = [p[0] + ux * 2, p[1] + uy * 2];
      const outline = smoothClosed([base, ...left, tip, ...right.reverse()]);
      const veinEnd: Pt = [p[0] + ux * len * 0.94, p[1] + uy * len * 0.94];
      const hatches: string[] = [];
      for (let h = 1; h <= 5; h++) {
        const s = 0.14 + h * 0.13;
        const lobe = 0.72 + 0.28 * Math.cos(s * 7 * 2 * Math.PI);
        const w = halfW * Math.sin(Math.PI * s) * lobe * 0.85;
        const mx = p[0] + ux * len * s;
        const my = p[1] + uy * len * s;
        const fx = mx + ux * len * 0.045;
        const fy = my + uy * len * 0.045;
        hatches.push(`M${r2(mx)} ${r2(my)}L${r2(fx + nx * w)} ${r2(fy + ny * w)}`);
        hatches.push(`M${r2(mx)} ${r2(my)}L${r2(fx - nx * w)} ${r2(fy - ny * w)}`);
      }
      leaflets.push({ outline, vein: `M${r2(base[0])} ${r2(base[1])}L${r2(veinEnd[0])} ${r2(veinEnd[1])}`, hatches });
    }
  }

  return {
    rachis: smoothOpen(spinePts),
    rachisInner: smoothOpen(spinePts),
    leaflets,
  };
}

interface SeedPod {
  cx: number;
  cy: number;
  ax: number;
  ay: number;
  rot: number;
  rx: number;
  ry: number;
}

function buildStem(p0: Pt, p1: Pt, p2: Pt, podCount: number, seed: number): { stem: string; pods: SeedPod[] } {
  const rng = createPrng(seed);
  const pts: Pt[] = [];
  for (let i = 0; i <= 20; i++) pts.push(quadAt(p0, p1, p2, i / 20).p);
  const pods: SeedPod[] = [];
  for (let i = 0; i < podCount; i++) {
    const t = 0.45 + (i / Math.max(1, podCount - 1)) * 0.52;
    const { p, tan } = quadAt(p0, p1, p2, t);
    const side = i % 2 === 0 ? 1 : -1;
    const angle = Math.atan2(tan[1], tan[0]) + side * (0.62 + rng() * 0.2);
    const dist = 22 + rng() * 8;
    const cx = p[0] + Math.cos(angle) * dist;
    const cy = p[1] + Math.sin(angle) * dist;
    pods.push({ cx, cy, ax: p[0], ay: p[1], rot: (angle * 180) / Math.PI - 90, rx: 11.5, ry: 17 });
  }
  return { stem: smoothOpen(pts), pods };
}

const FERN_MAIN = makeFrond([155, 692], [405, 330], [880, 88], 24, 142, 15.5);
const FERN_SIDE = makeFrond([1095, 708], [975, 505], [715, 392], 16, 88, 10.5);
const FERN_STEMS = [
  buildStem([968, 704], [988, 455], [1045, 210], 6, 11),
  buildStem([1012, 706], [1065, 480], [1122, 318], 5, 23),
  buildStem([930, 700], [902, 510], [945, 345], 5, 37),
];

function podPath(pod: SeedPod): string {
  const rad = (pod.rot * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const nx = -uy;
  const ny = ux;
  const pts: Pt[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const lx = Math.cos(a) * pod.rx * (1 - 0.18 * Math.sin(a));
    const ly = Math.sin(a) * pod.ry;
    pts.push([pod.cx + lx * nx + ly * ux, pod.cy + lx * ny + ly * uy]);
  }
  return smoothClosed(pts);
}

function SporeCluster({ color, radiusScale = 1 }: { color: string; radiusScale?: number }) {
  const rng = createPrng(404);
  const dots: Array<{ cx: number; cy: number; r: number }> = [];
  for (let i = 0; i < 46; i++) {
    const a = rng() * Math.PI * 2;
    const d = 18 + rng() * 135;
    dots.push({
      cx: 258 + Math.cos(a) * d * 1.25,
      cy: 598 + Math.sin(a) * d * 0.62,
      r: (1.6 + rng() * 2.6) * radiusScale,
    });
  }
  return (
    <g fill={color}>
      {dots.map((d, i) => (
        <circle key={i} cx={r2(d.cx)} cy={r2(d.cy)} r={r2(d.r)} opacity={0.72} />
      ))}
    </g>
  );
}

function MarginCross({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g stroke={color} strokeWidth="1.3" fill="none" opacity="0.7">
      <circle cx={x} cy={y} r="6" />
      <path d={`M${x - 11} ${y}H${x + 11}M${x} ${y - 11}V${y + 11}`} />
    </g>
  );
}

const FernKeyBlock = memo(function FernKeyBlock() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="block h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <PrintDefs prefix={uid} />
      <rect width={VW} height={VH} fill="#F4EDDC" />
      <rect width={VW} height={VH} fill={`url(#${uid}-washi)`} />

      {/* Ghosted engraving halo rings behind specimen */}
      <circle cx="540" cy="370" r="255" fill="none" stroke="#231F1B" strokeWidth="1" strokeDasharray="3 7" opacity="0.25" />
      <circle cx="540" cy="370" r="282" fill="none" stroke="#231F1B" strokeWidth="0.8" opacity="0.18" />

      {/* Secondary frond (drawn behind main frond) */}
      <g>
        {FERN_SIDE.leaflets.map((leaf, i) => (
          <g key={`s${i}`}>
            <path d={leaf.outline} fill="#F4EDDC" stroke="#231F1B" strokeWidth="1.6" strokeLinejoin="round" />
            <path d={leaf.hatches.join(' ')} fill="none" stroke="#231F1B" strokeWidth="0.85" opacity="0.62" />
            <path d={leaf.vein} fill="none" stroke="#231F1B" strokeWidth="1.1" />
          </g>
        ))}
        <path d={FERN_SIDE.rachis} fill="none" stroke="#231F1B" strokeWidth="4" strokeLinecap="round" />
        <path d={FERN_SIDE.rachisInner} fill="none" stroke="#F4EDDC" strokeWidth="1.2" strokeLinecap="round" />
      </g>

      {/* Main frond */}
      <g>
        {FERN_MAIN.leaflets.map((leaf, i) => (
          <g key={`m${i}`}>
            <path d={leaf.outline} fill="#F4EDDC" stroke="#231F1B" strokeWidth="2" strokeLinejoin="round" />
            <path d={leaf.hatches.join(' ')} fill="none" stroke="#231F1B" strokeWidth="0.85" opacity="0.46" />
            <path d={leaf.vein} fill="none" stroke="#231F1B" strokeWidth="1.3" />
          </g>
        ))}
        <path d={FERN_MAIN.rachis} fill="none" stroke="#231F1B" strokeWidth="6.5" strokeLinecap="round" />
        <path d={FERN_MAIN.rachisInner} fill="none" stroke="#F4EDDC" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Seed stems and lantern pods */}
      {FERN_STEMS.map((stem, si) => (
        <g key={`st${si}`}>
          <path d={stem.stem} fill="none" stroke="#231F1B" strokeWidth="2.6" strokeLinecap="round" />
          {stem.pods.map((pod, pi) => {
            const d = podPath(pod);
            return (
              <g key={`p${pi}`}>
                <line x1={pod.ax} y1={pod.ay} x2={pod.cx} y2={pod.cy} stroke="#231F1B" strokeWidth="1.8" strokeLinecap="round" />
                <path d={d} fill="#F4EDDC" stroke="#231F1B" strokeWidth="2" />
                <path d={d} fill={`url(#${uid}-hatch)`} opacity="0.55" />
                <line x1={pod.cx} y1={pod.cy - pod.ry * 0.8} x2={pod.cx} y2={pod.cy + pod.ry * 0.8} stroke="#231F1B" strokeWidth="1.1" transform={`rotate(${pod.rot} ${pod.cx} ${pod.cy})`} />
              </g>
            );
          })}
        </g>
      ))}

      <SporeCluster color="#231F1B" />

      {/* Plate frame and specimen label */}
      <rect x="24" y="24" width="1152" height="702" fill="none" stroke="#231F1B" strokeWidth="2.4" />
      <rect x="33" y="33" width="1134" height="684" fill="none" stroke="#231F1B" strokeWidth="0.9" />
      <MarginCross x={56} y={56} color="#231F1B" />
      <MarginCross x={1144} y={56} color="#231F1B" />
      <MarginCross x={1144} y={694} color="#231F1B" />

      <g transform="translate(74 572)">
        <rect width="304" height="112" fill="#F4EDDC" stroke="#231F1B" strokeWidth="2" />
        <line x1="0" y1="30" x2="304" y2="30" stroke="#231F1B" strokeWidth="1.4" />
        <text x="14" y="20" fontFamily="monospace" fontSize="12" fontWeight="700" letterSpacing="1.5" fill="#231F1B">
          SPECIMEN 01 · SHADE FERN
        </text>
        <text x="14" y="63" fontFamily="sans-serif" fontSize="26" fontWeight="800" letterSpacing="0.5" fill="#231F1B">
          KEY BLOCK
        </text>
        <text x="14" y="90" fontFamily="monospace" fontSize="12" letterSpacing="1" fill="#231F1B" opacity="0.8">
          CARBON BLACK · 1 PASS
        </text>
      </g>

      <rect width={VW} height={VH} filter={`url(#${uid}-grain)`} />
    </svg>
  );
});

const FernOverprint = memo(function FernOverprint() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="block h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <PrintDefs prefix={uid} />
      <rect width={VW} height={VH} fill="#F4EDDC" />

      {/* Flat riso ochre halo block */}
      <circle cx="545" cy="368" r="272" fill="#EED7A1" opacity="0.78" style={{ mixBlendMode: 'multiply' }} />
      <circle cx="545" cy="368" r="272" fill="none" stroke="#DDA638" strokeWidth="2" strokeDasharray="2 8" opacity="0.55" />

      {/* Secondary frond in lighter moss */}
      <g style={{ mixBlendMode: 'multiply' }}>
        {FERN_SIDE.leaflets.map((leaf, i) => (
          <path key={`s${i}`} d={leaf.outline} fill="#4F8F66" fillOpacity="0.85" stroke="#2B5A3F" strokeWidth="1.2" />
        ))}
        <path d={FERN_SIDE.rachis} fill="none" stroke="#2B5A3F" strokeWidth="4.5" strokeLinecap="round" />
      </g>

      {/* Main frond in deep moss ink */}
      <g style={{ mixBlendMode: 'multiply' }}>
        {FERN_MAIN.leaflets.map((leaf, i) => (
          <path
            key={`m${i}`}
            d={leaf.outline}
            fill={i % 7 === 0 ? '#3E7B58' : '#2F6B4F'}
            fillOpacity="0.88"
            stroke="#1E3F2E"
            strokeWidth="1.05"
          />
        ))}
        <path d={FERN_MAIN.rachis} fill="none" stroke="#234B35" strokeWidth="7" strokeLinecap="round" />
      </g>

      {/* Vermilion & ochre seedpods */}
      {FERN_STEMS.map((stem, si) => (
        <g key={`st${si}`}>
          <path d={stem.stem} fill="none" stroke="#2B4A36" strokeWidth="3.2" strokeLinecap="round" />
          {stem.pods.map((pod, pi) => {
            const isOchre = (pi + si) % 3 === 2;
            return (
              <g key={`p${pi}`} style={{ mixBlendMode: 'multiply' }}>
                <line x1={pod.ax} y1={pod.ay} x2={pod.cx} y2={pod.cy} stroke="#2B4A36" strokeWidth="2" strokeLinecap="round" />
                <path d={podPath(pod)} fill={isOchre ? '#E3A92C' : '#D84B2A'} fillOpacity="0.92" />
                <line
                  x1={pod.cx}
                  y1={pod.cy - pod.ry * 0.72}
                  x2={pod.cx}
                  y2={pod.cy + pod.ry * 0.72}
                  stroke={isOchre ? '#B57B14' : '#9E2B14'}
                  strokeWidth="1.3"
                  transform={`rotate(${pod.rot} ${pod.cx} ${pod.cy})`}
                />
              </g>
            );
          })}
        </g>
      ))}

      <SporeCluster color="#E3A92C" radiusScale={1.45} />
      <SporeCluster color="#D84B2A" radiusScale={0.65} />

      {/* Frame and proof stamp */}
      <rect x="24" y="24" width="1152" height="702" fill="none" stroke="#231F1B" strokeWidth="2.4" />
      <rect x="33" y="33" width="1134" height="684" fill="none" stroke="#231F1B" strokeWidth="0.9" />
      <MarginCross x={56} y={56} color="#231F1B" />
      <MarginCross x={1144} y={56} color="#D84B2A" />
      <MarginCross x={1144} y={694} color="#2F6B4F" />

      <g transform="translate(74 572)">
        <rect width="304" height="112" fill="#F4EDDC" stroke="#D84B2A" strokeWidth="2.4" />
        <line x1="0" y1="30" x2="304" y2="30" stroke="#D84B2A" strokeWidth="1.4" />
        <text x="14" y="20" fontFamily="monospace" fontSize="12" fontWeight="700" letterSpacing="1.5" fill="#D84B2A">
          SPECIMEN 01 · SHADE FERN
        </text>
        <text x="14" y="63" fontFamily="sans-serif" fontSize="26" fontWeight="800" letterSpacing="0.5" fill="#1B1713">
          3-INK RISO
        </text>
        <g transform="translate(14 82)">
          <rect width="24" height="14" fill="#2F6B4F" />
          <rect x="30" width="24" height="14" fill="#D84B2A" />
          <rect x="60" width="24" height="14" fill="#E3A92C" />
          <text x="96" y="11.5" fontFamily="monospace" fontSize="11.5" letterSpacing="0.8" fill="#231F1B">
            MOSS · VERMILION · OCHRE
          </text>
        </g>
      </g>

      <rect width={VW} height={VH} filter={`url(#${uid}-grain)`} />
    </svg>
  );
});

/* ================================================================== */
/* Pair 2 — Pond Koi: sumi woodblock key vs indigo/vermilion overprint  */
/* ================================================================== */

function cubicAt(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): { p: Pt; tan: Pt } {
  const u = 1 - t;
  const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
  const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
  const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  const len = Math.hypot(dx, dy) || 1;
  return { p: [x, y], tan: [dx / len, dy / len] };
}

interface KoiModel {
  body: string;
  tail: string;
  tailRays: string[];
  fins: string[];
  finRays: string[];
  scales: string[];
  patches: string[];
  eyes: Array<{ cx: number; cy: number; r: number }>;
  browLines: string[];
}

function buildKoi(p0: Pt, p1: Pt, p2: Pt, p3: Pt, halfMax: number, patchSpecs: Array<[number, number, number, number]>, seed: number): KoiModel {
  const wTable = [9, 16, 24, 33, 41, 47, halfMax, halfMax * 0.98, halfMax * 0.92, halfMax * 0.82, halfMax * 0.66];
  const widthAt = (t: number) => {
    const x = Math.max(0, Math.min(10, t * 10));
    const i = Math.min(9, Math.floor(x));
    const f = x - i;
    const s = 0.5 - 0.5 * Math.cos(Math.PI * f);
    return wTable[i] * (1 - s) + wTable[i + 1] * s;
  };
  const frameAt = (t: number) => {
    const { p, tan } = cubicAt(p0, p1, p2, p3, t);
    return { p, tan, n: [-tan[1], tan[0]] as Pt, w: widthAt(t) };
  };

  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    const f = frameAt(t);
    left.push([f.p[0] + f.n[0] * f.w, f.p[1] + f.n[1] * f.w]);
    right.push([f.p[0] - f.n[0] * f.w, f.p[1] - f.n[1] * f.w]);
  }
  const head = frameAt(1);
  const nosePts: Pt[] = [];
  for (let i = 1; i < 8; i++) {
    const a = Math.PI / 2 - (i / 8) * Math.PI;
    const along = Math.cos(a) * head.w * 0.95;
    const side = Math.sin(a) * head.w;
    nosePts.push([
      head.p[0] + head.tan[0] * along + head.n[0] * side,
      head.p[1] + head.tan[1] * along + head.n[1] * side,
    ]);
  }
  const body = smoothClosed([...left, ...nosePts, ...right.reverse()]);

  // Forked tail fan
  const tailBase = frameAt(0.04);
  const backAng = Math.atan2(-tailBase.tan[1], -tailBase.tan[0]);
  const tailTipCenter: Pt = [
    tailBase.p[0] + Math.cos(backAng) * 108,
    tailBase.p[1] + Math.sin(backAng) * 108,
  ];
  const tailPts: Pt[] = [
    [tailBase.p[0] + tailBase.n[0] * 9, tailBase.p[1] + tailBase.n[1] * 9],
  ];
  const tailRays: string[] = [];
  for (let i = 0; i <= 12; i++) {
    const a = backAng - 0.72 + (i / 12) * 1.44;
    const notch = i === 6 ? 0.74 : i === 5 || i === 7 ? 0.88 : 1;
    const r = 104 * notch;
    const edgePt: Pt = [tailBase.p[0] + Math.cos(a) * r, tailBase.p[1] + Math.sin(a) * r];
    tailPts.push(edgePt);
    if (i % 2 === 0) {
      tailRays.push(
        `M${r2(tailBase.p[0])} ${r2(tailBase.p[1])}L${r2(tailBase.p[0] + (edgePt[0] - tailBase.p[0]) * 0.92)} ${r2(tailBase.p[1] + (edgePt[1] - tailBase.p[1]) * 0.92)}`,
      );
    }
  }
  tailPts.push([tailBase.p[0] - tailBase.n[0] * 9, tailBase.p[1] - tailBase.n[1] * 9]);
  const tail = smoothClosed(tailPts);
  void tailTipCenter;

  // Pectoral fins
  const fins: string[] = [];
  const finRays: string[] = [];
  for (const side of [-1, 1] as const) {
    const root = frameAt(0.76);
    const bx = root.p[0] + root.n[0] * root.w * side * 0.88;
    const by = root.p[1] + root.n[1] * root.w * side * 0.88;
    const outAng = Math.atan2(root.n[1] * side, root.n[0] * side) - 0.68;
    const baseA: Pt = [bx + root.tan[0] * 14, by + root.tan[1] * 14];
    const baseB: Pt = [bx - root.tan[0] * 18, by - root.tan[1] * 18];
    const arc: Pt[] = [];
    for (let i = 0; i <= 10; i++) {
      const a = outAng + side * (-0.35 + (i / 10) * 0.95);
      const rr = 62 - Math.abs(i - 5) * 3.2;
      arc.push([bx + Math.cos(a) * rr, by + Math.sin(a) * rr]);
    }
    fins.push(smoothClosed([baseA, ...arc, baseB]));
    for (let i = 1; i < 10; i += 2) {
      const e = arc[i];
      finRays.push(`M${r2(bx)} ${r2(by)}L${r2(bx + (e[0] - bx) * 0.88)} ${r2(by + (e[1] - by) * 0.88)}`);
    }
  }

  // Scale chevrons
  const scales: string[] = [];
  for (let row = 0; row < 10; row++) {
    const t = 0.2 + row * 0.058;
    const f = frameAt(t);
    const lats = row % 2 === 0 ? [-0.56, -0.2, 0.2, 0.56] : [-0.38, 0, 0.38];
    for (const lat of lats) {
      const cx = f.p[0] + f.n[0] * f.w * lat;
      const cy = f.p[1] + f.n[1] * f.w * lat;
      const halfSpan = f.w * 0.17;
      const x1 = cx - f.n[0] * halfSpan;
      const y1 = cy - f.n[1] * halfSpan;
      const x2 = cx + f.n[0] * halfSpan;
      const y2 = cy + f.n[1] * halfSpan;
      const qx = cx - f.tan[0] * 9;
      const qy = cy - f.tan[1] * 9;
      scales.push(`M${r2(x1)} ${r2(y1)}Q${r2(qx)} ${r2(qy)} ${r2(x2)} ${r2(y2)}`);
    }
  }

  // Organic ink patches along spine
  const rng = createPrng(seed);
  const patches = patchSpecs.map(([pt, lat, alongScale, acrossScale], idx) => {
    const f = frameAt(pt);
    const cx = f.p[0] + f.n[0] * f.w * lat;
    const cy = f.p[1] + f.n[1] * f.w * lat;
    const pts: Pt[] = [];
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const jitter = 0.82 + rng() * 0.34;
      const localX = Math.cos(a) * f.w * alongScale * jitter;
      const localY = Math.sin(a) * f.w * acrossScale * jitter;
      pts.push([
        cx + f.tan[0] * localX + f.n[0] * localY,
        cy + f.tan[1] * localX + f.n[1] * localY,
      ]);
    }
    void idx;
    return smoothClosed(pts);
  });

  // Eyes near head (t = 0.88)
  const headF = frameAt(0.88);
  const eyes = [-1, 1].map((side) => ({
    cx: headF.p[0] + headF.n[0] * headF.w * 0.62 * side,
    cy: headF.p[1] + headF.n[1] * headF.w * 0.62 * side,
    r: 5.4,
  }));

  const browLines = [-1, 1].map((side) => {
    const a = frameAt(0.83);
    const b = frameAt(0.93);
    const x1 = a.p[0] + a.n[0] * a.w * 0.82 * side;
    const y1 = a.p[1] + a.n[1] * a.w * 0.82 * side;
    const x2 = b.p[0] + b.n[0] * b.w * 0.78 * side;
    const y2 = b.p[1] + b.n[1] * b.w * 0.78 * side;
    return `M${r2(x1)} ${r2(y1)}L${r2(x2)} ${r2(y2)}`;
  });

  return { body, tail, tailRays, fins, finRays, scales, patches, eyes, browLines };
}

function rotate180(p: Pt): Pt {
  return [VW - p[0], VH - p[1]];
}

const KOI_A = buildKoi(
  [350, 560],
  [345, 240],
  [665, 150],
  [902, 316],
  48,
  [
    [0.83, -0.15, 1.15, 0.85],
    [0.6, 0.28, 1.25, 0.85],
    [0.36, -0.3, 0.95, 0.7],
    [0.22, 0.22, 0.7, 0.5],
  ],
  901,
);

const KOI_B = buildKoi(
  rotate180([350, 560]),
  rotate180([345, 240]),
  rotate180([665, 150]),
  rotate180([902, 316]),
  46,
  [
    [0.89, 0, 1.25, 1.15],
    [0.56, -0.22, 1.35, 1.05],
    [0.31, 0.25, 0.85, 0.75],
  ],
  902,
);

const RIPPLE_RADII = [168, 242, 322, 410, 506, 592];
const KOI_RIPPLE_ARCS: string[] = (() => {
  const rng = createPrng(777);
  const arcs: string[] = [];
  for (const r of RIPPLE_RADII) {
    for (let seg = 0; seg < 4; seg++) {
      const start = seg * (Math.PI / 2) + rng() * 0.35 + 0.12;
      const span = 0.62 + rng() * 0.55;
      const x1 = 600 + Math.cos(start) * r;
      const y1 = 375 + Math.sin(start) * r * 0.92;
      const x2 = 600 + Math.cos(start + span) * r;
      const y2 = 375 + Math.sin(start + span) * r * 0.92;
      const large = span > Math.PI ? 1 : 0;
      arcs.push(`M${r2(x1)} ${r2(y1)}A${r} ${r2(r * 0.92)} 0 ${large} 1 ${r2(x2)} ${r2(y2)}`);
    }
  }
  return arcs;
})();

const KOI_BUBBLES = (() => {
  const rng = createPrng(313);
  return Array.from({ length: 34 }, () => {
    const a = rng() * Math.PI * 2;
    const d = 120 + rng() * 450;
    return { cx: 600 + Math.cos(a) * d, cy: 375 + Math.sin(a) * d * 0.82, r: 2.5 + rng() * 5.5 };
  });
})();

function KoiInkKey({ koi, accentFill, uid }: { koi: KoiModel; accentFill?: string; uid: string }) {
  return (
    <g>
      {/* Fins & tail paper-filled over ripple lines */}
      <path d={koi.tail} fill="#F5EFE0" stroke="#1B1713" strokeWidth="2.6" strokeLinejoin="round" />
      {koi.tailRays.map((d, i) => (
        <path key={`tr${i}`} d={d} fill="none" stroke="#1B1713" strokeWidth="1.2" opacity="0.78" />
      ))}
      {koi.fins.map((d, i) => (
        <path key={`fn${i}`} d={d} fill="#F5EFE0" stroke="#1B1713" strokeWidth="2.2" strokeLinejoin="round" />
      ))}
      {koi.finRays.map((d, i) => (
        <path key={`fr${i}`} d={d} fill="none" stroke="#1B1713" strokeWidth="1.05" opacity="0.75" />
      ))}
      <path d={koi.body} fill={accentFill ?? '#F5EFE0'} stroke="#1B1713" strokeWidth="3.2" strokeLinejoin="round" />
      {koi.scales.map((d, i) => (
        <path key={`sc${i}`} d={d} fill="none" stroke="#1B1713" strokeWidth="1.05" opacity="0.58" />
      ))}
      {koi.patches.map((d, i) => (
        <g key={`pt${i}`}>
          <path d={d} fill={accentFill ? 'none' : '#F5EFE0'} stroke="#1B1713" strokeWidth="2.2" />
          <path d={d} fill={`url(#${uid}-koi-hatch)`} opacity={accentFill ? 0 : 0.85} />
          {accentFill ? (
            <path
              d={d}
              fill="none"
              stroke="#1B1713"
              strokeWidth="1.1"
              strokeDasharray="3 3"
              transform="translate(3 3)"
            />
          ) : null}
        </g>
      ))}
      {koi.browLines.map((d, i) => (
        <path key={`br${i}`} d={d} stroke="#1B1713" strokeWidth="1.8" strokeLinecap="round" />
      ))}
      {koi.eyes.map((e, i) => (
        <g key={`ey${i}`}>
          <circle cx={e.cx} cy={e.cy} r={e.r + 2.2} fill="#F5EFE0" stroke="#1B1713" strokeWidth="1.6" />
          <circle cx={e.cx} cy={e.cy} r={e.r * 0.78} fill="#1B1713" />
        </g>
      ))}
    </g>
  );
}

// Shared hatch pattern id used by KoiInkKey (rendered once per SVG via defs below).
function KoiKeyDefs({ uid }: { uid: string }) {
  return (
    <defs>
      <pattern id={`${uid}-koi-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
        <line x1="0" y1="0" x2="0" y2="6" stroke="#1B1713" strokeWidth="1.6" />
      </pattern>
    </defs>
  );
}

const KoiSumiKey = memo(function KoiSumiKey() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="block h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <PrintDefs prefix={uid} />
      <KoiKeyDefs uid={uid} />
      <rect width={VW} height={VH} fill="#F5EFE0" />
      <rect width={VW} height={VH} fill={`url(#${uid}-washi)`} />

      {/* Woodblock concentric ripple key lines */}
      <circle cx="600" cy="375" r="112" fill="none" stroke="#1B1713" strokeWidth="2.4" />
      <circle cx="600" cy="375" r="132" fill="none" stroke="#1B1713" strokeWidth="1.3" strokeDasharray="16 8" />
      {KOI_RIPPLE_ARCS.map((d, i) => (
        <path key={`rp${i}`} d={d} fill="none" stroke="#1B1713" strokeWidth={i % 5 === 0 ? 2.4 : 1.6} strokeLinecap="round" opacity="0.88" />
      ))}

      {/* Carved wave crests in corners */}
      {[
        'M40 180C120 130 190 210 275 162',
        'M34 214C124 166 198 244 286 196',
        'M910 604C995 556 1068 632 1162 582',
        'M898 638C988 590 1072 666 1166 616',
        'M955 128C1025 92 1090 140 1158 102',
      ].map((d, i) => (
        <path key={`wv${i}`} d={d} fill="none" stroke="#1B1713" strokeWidth="2.2" strokeLinecap="round" opacity="0.72" />
      ))}

      {KOI_BUBBLES.map((b, i) => (
        <circle key={`bb${i}`} cx={r2(b.cx)} cy={r2(b.cy)} r={r2(b.r)} fill="none" stroke="#1B1713" strokeWidth="1.5" />
      ))}

      <KoiInkKey koi={KOI_B} uid={uid} />
      <KoiInkKey koi={KOI_A} accentFill="#F5EFE0" uid={uid} />

      {/* Hanko-style seal mark */}
      <g transform="translate(96 148)">
        <rect width="56" height="56" fill="none" stroke="#1B1713" strokeWidth="3" />
        <rect x="7" y="7" width="18" height="42" fill="#1B1713" />
        <path d="M31 10h18M31 24h18M31 38h18M38 10v36" stroke="#1B1713" strokeWidth="3.2" />
      </g>

      <rect x="24" y="24" width="1152" height="702" fill="none" stroke="#1B1713" strokeWidth="2.6" />
      <rect width={VW} height={VH} filter={`url(#${uid}-grain)`} />
    </svg>
  );
});

function KoiColorBody({
  koi,
  bodyFill,
  patchFill,
  scaleStroke,
}: {
  koi: KoiModel;
  bodyFill: string;
  patchFill: string;
  scaleStroke: string;
}) {
  return (
    <g>
      <path d={koi.tail} fill="#F5EFE0" stroke="#1B1713" strokeWidth="2.2" strokeLinejoin="round" />
      {koi.tailRays.map((d, i) => (
        <path key={`tr${i}`} d={d} fill="none" stroke="#D84B2A" strokeWidth="1.4" opacity="0.45" />
      ))}
      {koi.fins.map((d, i) => (
        <path key={`fn${i}`} d={d} fill="#F5EFE0" stroke="#1B1713" strokeWidth="1.8" strokeLinejoin="round" />
      ))}
      {koi.finRays.map((d, i) => (
        <path key={`fr${i}`} d={d} fill="none" stroke="#D84B2A" strokeWidth="1.2" opacity="0.42" />
      ))}
      <path d={koi.body} fill={bodyFill} stroke="#161310" strokeWidth="2.8" strokeLinejoin="round" />
      {koi.scales.map((d, i) => (
        <path key={`sc${i}`} d={d} fill="none" stroke={scaleStroke} strokeWidth="1.15" opacity="0.34" />
      ))}
      {koi.patches.map((d, i) => (
        <path key={`pt${i}`} d={d} fill={patchFill} />
      ))}
      {koi.browLines.map((d, i) => (
        <path key={`br${i}`} d={d} stroke="#1B1713" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
      ))}
      {koi.eyes.map((e, i) => (
        <g key={`ey${i}`}>
          <circle cx={e.cx} cy={e.cy} r={e.r + 2.4} fill="#F5EFE0" stroke="#1B1713" strokeWidth="1.4" />
          <circle cx={e.cx} cy={e.cy} r={e.r * 0.85} fill="#1B1713" />
          <circle cx={e.cx - 1.6} cy={e.cy - 1.8} r="1.5" fill="#F5EFE0" />
        </g>
      ))}
    </g>
  );
}

const KoiIndigoPond = memo(function KoiIndigoPond() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="block h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-pond`} cx="50%" cy="50%" r="62%">
          <stop offset="0%" stopColor="#2B598B" />
          <stop offset="62%" stopColor="#1E406B" />
          <stop offset="100%" stopColor="#152C4B" />
        </radialGradient>
        <PrintDefs prefix={uid} darkGrain />
      </defs>
      <rect width={VW} height={VH} fill={`url(#${uid}-pond)`} />

      {/* Flowing current ribbons */}
      <g fill="none" stroke="#3D6FA3" strokeWidth="18" opacity="0.22" strokeLinecap="round">
        <path d="M-40 255C240 160 420 360 640 290C860 220 1000 110 1240 195" />
        <path d="M-40 560C220 470 430 640 670 560C890 490 1030 410 1240 495" />
      </g>

      <circle cx="600" cy="375" r="112" fill="none" stroke="#C9DDEA" strokeWidth="2.4" opacity="0.7" />
      <circle cx="600" cy="375" r="132" fill="none" stroke="#C9DDEA" strokeWidth="1.6" strokeDasharray="16 8" opacity="0.5" />
      {KOI_RIPPLE_ARCS.map((d, i) => (
        <path
          key={`rp${i}`}
          d={d}
          fill="none"
          stroke="#C9DDEA"
          strokeWidth={i % 5 === 0 ? 3 : 1.8}
          strokeLinecap="round"
          opacity={i % 5 === 0 ? 0.62 : 0.42}
        />
      ))}

      {[
        'M40 180C120 130 190 210 275 162',
        'M34 214C124 166 198 244 286 196',
        'M910 604C995 556 1068 632 1162 582',
        'M898 638C988 590 1072 666 1166 616',
        'M955 128C1025 92 1090 140 1158 102',
      ].map((d, i) => (
        <path key={`wv${i}`} d={d} fill="none" stroke="#E4572E" strokeWidth="3.4" strokeLinecap="round" opacity="0.85" />
      ))}

      {KOI_BUBBLES.map((b, i) => (
        <circle key={`bb${i}`} cx={r2(b.cx)} cy={r2(b.cy)} r={r2(b.r)} fill={i % 4 === 0 ? '#E4572E' : 'none'} stroke="#DCEBF4" strokeWidth="1.6" opacity="0.85" />
      ))}

      {/* Koi B: ivory body with vermilion markings */}
      <KoiColorBody koi={KOI_B} bodyFill="#F5EFE0" patchFill="#E4572E" scaleStroke="#9C7B58" />
      {/* Koi A: vermilion body with sumi black markings */}
      <KoiColorBody koi={KOI_A} bodyFill="#E4572E" patchFill="#1B1713" scaleStroke="#8E2310" />

      {/* Vermilion hanko seal */}
      <g transform="translate(96 148)">
        <rect width="56" height="56" fill="#E4572E" />
        <rect x="7" y="7" width="18" height="42" fill="#F5EFE0" />
        <path d="M31 10h18M31 24h18M31 38h18M38 10v36" stroke="#F5EFE0" strokeWidth="3.2" />
      </g>

      <rect x="24" y="24" width="1152" height="702" fill="none" stroke="#F5EFE0" strokeWidth="2.2" opacity="0.72" />
      <rect width={VW} height={VH} filter={`url(#${uid}-grain)`} />
    </svg>
  );
});

/* ================================================================== */
/* Pair 3 — Post Route: contour survey plate vs relief colour overprint */
/* ================================================================== */

function buildRidge(seed: number, baseY: number, amp: number, freq: number): { crest: Pt[]; fill: string; contours: string[] } {
  const rng = createPrng(seed);
  const p1 = rng() * 10;
  const p2 = rng() * 10;
  const p3 = rng() * 10;
  const crest: Pt[] = [];
  for (let x = -60; x <= 1260; x += 36) {
    const u = x / VW;
    const y =
      baseY -
      amp * (0.52 * Math.sin(u * Math.PI * 2 * freq + p1) + 0.32 * Math.sin(u * Math.PI * 2 * (freq * 1.7) + p2) + 0.16 * Math.cos(u * 19 + p3)) -
      (u > 0.62 && u < 0.88 ? amp * 0.9 * Math.sin(((u - 0.62) / 0.26) * Math.PI) : 0);
    crest.push([x, y]);
  }
  const crestD = smoothOpen(crest);
  const fill = `${crestD} L1260 800 L-60 800 Z`;
  const contours: string[] = [];
  for (let j = 1; j <= 6; j++) {
    const shifted = crest.map(([x, y], idx) => [x + Math.sin(idx * 0.4 + j) * 4, y + j * 19] as Pt);
    contours.push(smoothOpen(shifted));
  }
  return { crest, fill, contours };
}

const PASS_RIDGES = [
  buildRidge(21, 265, 95, 1.15),
  buildRidge(22, 355, 105, 1.35),
  buildRidge(23, 465, 112, 1.5),
  buildRidge(24, 585, 105, 1.2),
];

const RIVER_POINTS: Pt[] = (() => {
  const p0: Pt = [380, 285];
  const p1: Pt = [680, 390];
  const p2: Pt = [420, 560];
  const p3: Pt = [660, 760];
  return Array.from({ length: 41 }, (_, i) => cubicAt(p0, p1, p2, p3, i / 40).p);
})();
const RIVER_D = smoothOpen(RIVER_POINTS);

const TRAIL_WAYPOINTS: Pt[] = [
  [66, 686],
  [362, 648],
  [266, 584],
  [566, 526],
  [454, 462],
  [756, 398],
  [702, 338],
  [902, 284],
];
const TRAIL_D = polyPath(TRAIL_WAYPOINTS);

const CABIN = { x: 888, y: 212, w: 92, h: 58 };

const PASS_PINES: Array<{ x: number; y: number; s: number; tone: number }> = (() => {
  const rng = createPrng(555);
  const trees: Array<{ x: number; y: number; s: number; tone: number }> = [];
  for (let attempt = 0; attempt < 900 && trees.length < 64; attempt++) {
    const x = 45 + rng() * 1110;
    const y = 335 + rng() * 375;
    if (distToPolyline([x, y], TRAIL_WAYPOINTS) < 34) continue;
    if (distToPolyline([x, y], RIVER_POINTS) < 38) continue;
    if (x > CABIN.x - 40 && x < CABIN.x + CABIN.w + 40 && y < CABIN.y + CABIN.h + 30) continue;
    if (trees.some((t) => Math.hypot(t.x - x, t.y - y) < 30)) continue;
    trees.push({ x, y, s: 0.72 + (y - 330) / 420 + rng() * 0.22, tone: Math.floor(rng() * 3) });
  }
  return trees;
})();

function PineTree({ x, y, s, variant }: { x: number; y: number; s: number; variant: 'line' | 'dark' | 'mid' | 'light' }) {
  const tiers = [
    { apex: y - 44 * s, base: y - 24 * s, hw: 9.5 * s },
    { apex: y - 33 * s, base: y - 13 * s, hw: 12.5 * s },
    { apex: y - 21 * s, base: y - 2 * s, hw: 15 * s },
  ];
  if (variant === 'line') {
    return (
      <g>
        {tiers.map((t, i) => (
          <path
            key={i}
            d={`M${r2(x)} ${r2(t.apex)}L${r2(x + t.hw)} ${r2(t.base)}L${r2(x - t.hw)} ${r2(t.base)}Z`}
            fill="#F4EDDC"
            stroke="#231F1B"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        ))}
        <line x1={r2(x)} y1={r2(y - 3)} x2={r2(x)} y2={r2(y + 7 * s)} stroke="#231F1B" strokeWidth="1.8" />
      </g>
    );
  }
  const fill = variant === 'dark' ? '#244735' : variant === 'mid' ? '#2F5C43' : '#3E7453';
  return (
    <g fill={fill}>
      {tiers.map((t, i) => (
        <path key={i} d={`M${r2(x)} ${r2(t.apex)}L${r2(x + t.hw)} ${r2(t.base)}L${r2(x - t.hw)} ${r2(t.base)}Z`} />
      ))}
    </g>
  );
}

function CompassRose({ color, accent }: { color: string; accent: string }) {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const r = i % 4 === 0 ? 38 : i % 2 === 0 ? 25 : 12;
    pts.push(`${r2(118 + Math.cos(a) * r)},${r2(112 + Math.sin(a) * r)}`);
  }
  return (
    <g>
      <circle cx="118" cy="112" r="45" fill="none" stroke={color} strokeWidth="1.6" opacity="0.8" />
      <circle cx="118" cy="112" r="40" fill="none" stroke={color} strokeWidth="0.8" strokeDasharray="2 4" opacity="0.6" />
      <polygon points={pts.join(' ')} fill={accent} stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="118" cy="112" r="4.5" fill={color} />
      <text x="118" y="53" textAnchor="middle" fontFamily="monospace" fontSize="13" fontWeight="700" fill={color}>
        N
      </text>
    </g>
  );
}

const BRIDGE_POSE = (() => {
  // Intersect a trail segment with the sampled river polyline.
  for (let t = 0; t < TRAIL_WAYPOINTS.length - 1; t++) {
    const a = TRAIL_WAYPOINTS[t];
    const b = TRAIL_WAYPOINTS[t + 1];
    const rx = b[0] - a[0];
    const ry = b[1] - a[1];
    for (let r = 0; r < RIVER_POINTS.length - 1; r++) {
      const c = RIVER_POINTS[r];
      const d = RIVER_POINTS[r + 1];
      const sx = d[0] - c[0];
      const sy = d[1] - c[1];
      const denom = rx * sy - ry * sx;
      if (Math.abs(denom) < 1e-6) continue;
      const u = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / denom;
      const v = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / denom;
      if (u >= 0 && u <= 1 && v >= 0 && v <= 1) {
        return { x: a[0] + u * rx, y: a[1] + u * ry, angle: (Math.atan2(ry, rx) * 180) / Math.PI };
      }
    }
  }
  return { x: 430, y: 560, angle: -12 };
})();

function BridgeGroup({ lineOnly }: { lineOnly: boolean }) {
  return (
    <g transform={`translate(${r2(BRIDGE_POSE.x)} ${r2(BRIDGE_POSE.y)}) rotate(${r2(BRIDGE_POSE.angle)})`}>
      <rect
        x="-50"
        y="-15"
        width="100"
        height="30"
        fill={lineOnly ? '#F4EDDC' : '#8A5A36'}
        stroke={lineOnly ? '#231F1B' : '#1F1710'}
        strokeWidth="2.4"
      />
      {Array.from({ length: 11 }, (_, i) => (
        <line
          key={i}
          x1={-44 + i * 8.8}
          y1="-15"
          x2={-44 + i * 8.8}
          y2="15"
          stroke={lineOnly ? '#231F1B' : '#3A2618'}
          strokeWidth={lineOnly ? 1.2 : 1.8}
        />
      ))}
      <line x1="-54" y1="-20" x2="54" y2="-20" stroke={lineOnly ? '#231F1B' : '#F4EDDC'} strokeWidth="2.6" />
      <line x1="-54" y1="20" x2="54" y2="20" stroke={lineOnly ? '#231F1B' : '#F4EDDC'} strokeWidth="2.6" />
    </g>
  );
}

const PassSurvey = memo(function PassSurvey() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="block h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <PrintDefs prefix={uid} />
      <rect width={VW} height={VH} fill="#F4EDDC" />

      {/* Survey grid crosses */}
      <g stroke="#231F1B" strokeWidth="1" opacity="0.22">
        {[160, 320, 480, 640, 800, 960, 1120].map((x) =>
          [110, 230, 350, 470, 590].map((y) => <path key={`${x}-${y}`} d={`M${x - 6} ${y}H${x + 6}M${x} ${y - 6}V${y + 6}`} />),
        )}
      </g>

      {/* Far sky contour arcs */}
      <g fill="none" stroke="#231F1B" opacity="0.3">
        <path d="M-20 120Q300 40 640 108T1220 96" strokeWidth="1.2" strokeDasharray="6 5" />
        <path d="M-20 152Q320 78 650 138T1220 130" strokeWidth="1" />
      </g>

      {/* Ridges + contour lines */}
      {PASS_RIDGES.map((ridge, ri) => (
        <g key={`rg${ri}`}>
          {ridge.contours.map((d, ci) => (
            <path key={`c${ci}`} d={d} fill="none" stroke="#231F1B" strokeWidth={ci % 2 === 0 ? 1.25 : 0.85} opacity={ci % 2 === 0 ? 0.5 : 0.32} />
          ))}
          <path d={smoothOpen(ridge.crest)} fill="none" stroke="#231F1B" strokeWidth={2.8 - ri * 0.25} />
        </g>
      ))}

      {/* Pines */}
      {PASS_PINES.map((t, i) => (
        <PineTree key={`pt${i}`} x={t.x} y={t.y} s={t.s} variant="line" />
      ))}

      {/* River channel */}
      <path d={RIVER_D} fill="none" stroke="#231F1B" strokeWidth="1.8" opacity="0.75" transform="translate(-9 0)" />
      <path d={RIVER_D} fill="none" stroke="#231F1B" strokeWidth="1.8" opacity="0.75" transform="translate(9 0)" />
      <path d={RIVER_D} fill="none" stroke="#231F1B" strokeWidth="1.2" strokeDasharray="12 9" opacity="0.55" />

      <BridgeGroup lineOnly />

      {/* Switchback postal trail */}
      <path d={TRAIL_D} fill="none" stroke="#F4EDDC" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" />
      <path d={TRAIL_D} fill="none" stroke="#231F1B" strokeWidth="2.8" strokeDasharray="11 7" strokeLinejoin="round" />
      {TRAIL_WAYPOINTS.slice(0, -1).map(([x, y], i) => (
        <g key={`wp${i}`} transform={`translate(${x} ${y})`}>
          <circle r="11" fill="#F4EDDC" stroke="#231F1B" strokeWidth="2" />
          <text y="4" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="700" fill="#231F1B">
            {i + 1}
          </text>
        </g>
      ))}

      {/* Summit post cabin elevation */}
      <g>
        <rect x={CABIN.x} y={CABIN.y} width={CABIN.w} height={CABIN.h} fill="#F4EDDC" stroke="#231F1B" strokeWidth="2.8" />
        <path d={`M${CABIN.x - 14} ${CABIN.y + 4}L${CABIN.x + CABIN.w / 2} ${CABIN.y - 40}L${CABIN.x + CABIN.w + 14} ${CABIN.y + 4}Z`} fill={`url(#${uid}-hatch)`} stroke="#231F1B" strokeWidth="2.8" strokeLinejoin="round" />
        <rect x={CABIN.x + 12} y={CABIN.y + 18} width="22" height="22" fill="none" stroke="#231F1B" strokeWidth="1.8" />
        <path d={`M${CABIN.x + 23} ${CABIN.y + 18}V${CABIN.y + 40}M${CABIN.x + 12} ${CABIN.y + 29}H${CABIN.x + 34}`} stroke="#231F1B" strokeWidth="1.2" />
        <rect x={CABIN.x + 52} y={CABIN.y + 16} width="22" height="42" fill="none" stroke="#231F1B" strokeWidth="1.8" />
        {/* Flagpole */}
        <line x1={CABIN.x + CABIN.w / 2} y1={CABIN.y - 40} x2={CABIN.x + CABIN.w / 2} y2={CABIN.y - 78} stroke="#231F1B" strokeWidth="2.2" />
        <path d={`M${CABIN.x + CABIN.w / 2} ${CABIN.y - 78}h30l-8 9 8 9h-30Z`} fill="#F4EDDC" stroke="#231F1B" strokeWidth="1.8" />
      </g>

      <CompassRose color="#231F1B" accent="#F4EDDC" />

      {/* Elevation bar scale + frame */}
      <g transform="translate(944 672)" fontFamily="monospace" fontSize="11" fill="#231F1B">
        <rect x="0" y="0" width="60" height="8" fill="#231F1B" />
        <rect x="60" y="0" width="60" height="8" fill="#F4EDDC" stroke="#231F1B" strokeWidth="1.5" />
        <rect x="120" y="0" width="60" height="8" fill="#231F1B" />
        <text x="0" y="-7">0</text>
        <text x="53" y="-7">200</text>
        <text x="110" y="-7">400</text>
        <text x="170" y="-7">m</text>
      </g>

      <rect x="24" y="24" width="1152" height="702" fill="none" stroke="#231F1B" strokeWidth="2.4" />
      <rect width={VW} height={VH} filter={`url(#${uid}-grain)`} />
    </svg>
  );
});

const PassRelief = memo(function PassRelief() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const skyFills = ['#8BA7C4', '#6F8EAA', '#54766C', '#3A5E48'];
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="block h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <PrintDefs prefix={uid} />
      <rect width={VW} height={VH} fill="#F0D59E" />
      {/* Low print sun disc */}
      <circle cx="258" cy="176" r="76" fill="#E9A03B" opacity="0.9" />

      {PASS_RIDGES.map((ridge, ri) => (
        <g key={`rg${ri}`}>
          <path d={ridge.fill} fill={skyFills[ri]} />
          <path d={smoothOpen(ridge.crest)} fill="none" stroke="#231F1B" strokeWidth={2.4 - ri * 0.2} opacity="0.55" />
          {/* Snow/light caps on highest crest segments */}
          {ri === 0
            ? ridge.crest
                .filter((p) => p[1] < 182)
                .map((p, ci) => <circle key={`sn${ci}`} cx={p[0]} cy={p[1] + 8} r={14 - ri} fill="#F4EDDC" opacity="0.55" />)
            : null}
        </g>
      ))}

      {/* Pines in three pine-ink tones */}
      {PASS_PINES.map((t, i) => (
        <PineTree key={`pt${i}`} x={t.x} y={t.y} s={t.s} variant={t.tone === 0 ? 'dark' : t.tone === 1 ? 'mid' : 'light'} />
      ))}

      {/* Cobalt river */}
      <path d={RIVER_D} fill="none" stroke="#1F497A" strokeWidth="38" strokeLinecap="round" />
      <path d={RIVER_D} fill="none" stroke="#3E79B8" strokeWidth="31" strokeLinecap="round" />
      <path d={RIVER_D} fill="none" stroke="#BFDDF2" strokeWidth="2.4" strokeDasharray="18 16" strokeLinecap="round" opacity="0.8" />

      <BridgeGroup lineOnly={false} />

      {/* Terracotta postal route */}
      <path d={TRAIL_D} fill="none" stroke="#231F1B" strokeWidth="18" strokeLinejoin="round" strokeLinecap="round" opacity="0.25" />
      <path d={TRAIL_D} fill="none" stroke="#C95B38" strokeWidth="15" strokeLinejoin="round" strokeLinecap="round" />
      <path d={TRAIL_D} fill="none" stroke="#F4EDDC" strokeWidth="2.6" strokeDasharray="10 8" strokeLinejoin="round" />
      {TRAIL_WAYPOINTS.slice(0, -1).map(([x, y], i) => (
        <g key={`wp${i}`} transform={`translate(${x} ${y})`}>
          <circle r="11.5" fill="#F4EDDC" stroke="#C95B38" strokeWidth="3" />
          <text y="4" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="700" fill="#231F1B">
            {i + 1}
          </text>
        </g>
      ))}

      {/* Summit cabin in vermilion/cream */}
      <g>
        <rect x={CABIN.x} y={CABIN.y} width={CABIN.w} height={CABIN.h} fill="#F4EDDC" stroke="#231F1B" strokeWidth="2.8" />
        <path d={`M${CABIN.x - 14} ${CABIN.y + 4}L${CABIN.x + CABIN.w / 2} ${CABIN.y - 40}L${CABIN.x + CABIN.w + 14} ${CABIN.y + 4}Z`} fill="#D84B2A" stroke="#231F1B" strokeWidth="2.8" strokeLinejoin="round" />
        <rect x={CABIN.x + 12} y={CABIN.y + 18} width="22" height="22" fill="#E9A03B" stroke="#231F1B" strokeWidth="2" />
        <path d={`M${CABIN.x + 23} ${CABIN.y + 18}V${CABIN.y + 40}M${CABIN.x + 12} ${CABIN.y + 29}H${CABIN.x + 34}`} stroke="#231F1B" strokeWidth="1.5" />
        <rect x={CABIN.x + 52} y={CABIN.y + 16} width="22" height="42" fill="#6E4226" stroke="#231F1B" strokeWidth="2" />
        <line x1={CABIN.x + CABIN.w / 2} y1={CABIN.y - 40} x2={CABIN.x + CABIN.w / 2} y2={CABIN.y - 78} stroke="#231F1B" strokeWidth="2.4" />
        <path d={`M${CABIN.x + CABIN.w / 2} ${CABIN.y - 78}h30l-8 9 8 9h-30Z`} fill="#E4572E" stroke="#231F1B" strokeWidth="2" />
      </g>

      <CompassRose color="#F4EDDC" accent="#E4572E" />

      {/* Print legend badge bottom right */}
      <g transform="translate(944 654)">
        <rect width="196" height="44" fill="#F4EDDC" stroke="#231F1B" strokeWidth="2.2" />
        <circle cx="20" cy="22" r="7" fill="#C95B38" />
        <text x="35" y="27" fontFamily="monospace" fontSize="11.5" fontWeight="700" letterSpacing="0.8" fill="#231F1B">
          POST ROUTE · 4 INKS
        </text>
      </g>

      <rect x="24" y="24" width="1152" height="702" fill="none" stroke="#231F1B" strokeWidth="2.4" />
      <rect width={VW} height={VH} filter={`url(#${uid}-grain)`} />
    </svg>
  );
});

const PRINT_COMPONENTS: Record<PlateId, { before: ComponentType; after: ComponentType }> = {
  fern: { before: FernKeyBlock, after: FernOverprint },
  koi: { before: KoiSumiKey, after: KoiIndigoPond },
  pass: { before: PassSurvey, after: PassRelief },
};

export function PrintArtwork({ plate, side }: { plate: PlateId; side: 'before' | 'after' }) {
  const Pair = PRINT_COMPONENTS[plate];
  const Art = side === 'before' ? Pair.before : Pair.after;
  return (
    <div className="h-full w-full" aria-hidden="true">
      <Art />
    </div>
  );
}
