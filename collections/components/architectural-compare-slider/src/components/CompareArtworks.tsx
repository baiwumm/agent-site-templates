import { memo, useId } from 'react';
import type { ComponentType } from 'react';
import type { PlateId } from '../types/compare';

/**
 * Three bespoke architectural transformation studies, drawn 100% in inline SVG.
 *
 * Pixel-alignment guarantee: every Before/After pair reads the exact same module
 * geometry constants and silhouette builders (`PAVILION`, `COAST`, `RIDGE`).
 * Pair 1 goes further: both its CAD wireframe and its rendered scene are projected
 * from one shared 3D coordinate model through a pinhole camera (`proj`), so
 * columns, arches, steps, pergola rafters, pool corners and paving joints land on
 * identical screen coordinates — a true perspective draft-to-built transformation.
 *
 * All organic texture, foliage clusters, grain and starlight come from a seeded
 * PRNG evaluated at module load, never Math.random() during React render.
 */

type Pt = [number, number];
type Pt3 = [number, number, number];

function createPrng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function pointsToPath(points: ReadonlyArray<Pt>, close = true): string {
  return (
    points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ') +
    (close ? ' Z' : '')
  );
}

/** Smooth closed curve through control points using midpoint quadratic Beziers. */
function smoothClosedPath(points: ReadonlyArray<Pt>): string {
  const n = points.length;
  if (n < 3) return pointsToPath(points);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(points[n - 1], points[0]);
  let d = `M${start[0].toFixed(2)} ${start[1].toFixed(2)}`;
  for (let i = 0; i < n; i += 1) {
    const current = points[i];
    const nextMid = mid(current, points[(i + 1) % n]);
    d += ` Q${current[0].toFixed(2)} ${current[1].toFixed(2)} ${nextMid[0].toFixed(2)} ${nextMid[1].toFixed(2)}`;
  }
  return `${d} Z`;
}

function lerpPt(a: Pt, b: Pt, t: number): Pt {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function useSvgPrefix(tag: string): string {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return `${tag}${id}`;
}

/**
 * Organic cypress silhouette: slender flame envelope with gentle scalloped foliage
 * bulges, smoothed into a continuous curve. Shared by CAD outline and render clip.
 */
function cypressOutline(cx: number, baseY: number, topY: number, halfWidth: number, seed: number): string {
  const height = baseY - topY;
  const left: Pt[] = [];
  const right: Pt[] = [];
  const steps = 26;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const y = baseY - t * height;
    const envelope = Math.sin(Math.PI * Math.pow(t, 0.68)) * (1 - 0.12 * t);
    const scallop = 1 + 0.07 * Math.sin(i * 1.9 + seed) + 0.04 * Math.cos(i * 3.1 + seed * 0.5);
    const hw = i === 0 || i === steps ? 0.8 : Math.max(0.8, halfWidth * envelope * scallop);
    left.push([cx - hw, y]);
    right.push([cx + hw, y]);
  }
  return smoothClosedPath([...left, ...right.reverse()]);
}

/** Deterministic painterly foliage blobs placed inside a tree's bounds (clipped to outline). */
function makeFoliageClusters(cx: number, baseY: number, topY: number, halfWidth: number, count: number, seed: number) {
  const rand = createPrng(seed);
  const height = baseY - topY;
  return Array.from({ length: count }, () => {
    const t = 0.03 + rand() * 0.9;
    const y = baseY - t * height;
    const envelope = Math.sin(Math.PI * Math.pow(t, 0.68)) * halfWidth;
    const offset = (rand() * 2 - 1) * envelope * 0.88;
    const r = Math.max(2, halfWidth * (0.11 + rand() * 0.15));
    return {
      cx: cx + offset,
      cy: y,
      rx: r * 0.62,
      ry: r * 1.55,
      light: -offset / Math.max(1, halfWidth) + (rand() - 0.5) * 0.32,
    };
  });
}

/**
 * Spruce/fir silhouette with gently drooping curved boughs (quadratic Beziers).
 * Shared between Before (forest fill) and After (indigo silhouette + clipped texture).
 */
function coniferOutline(cx: number, baseY: number, height: number, halfWidth: number, seed: number): string {
  const topY = baseY - height;
  const trunkHalf = Math.max(2.5, halfWidth * 0.08);
  const rightSide: string[] = [`M${cx.toFixed(2)} ${topY.toFixed(2)}`];
  const tiers = 10;
  const ptsRight: Pt[] = [];
  const ptsLeft: Pt[] = [];
  for (let i = 1; i <= tiers; i += 1) {
    const t = i / tiers;
    const y = topY + t * height * 0.9;
    const w = halfWidth * (0.15 + 0.85 * Math.pow(t, 0.9)) * (1 + 0.05 * Math.sin(i * 2.3 + seed));
    const innerW = w * 0.64;
    const yInner = y - height * 0.024;
    const dropY = y + height * 0.018;
    ptsRight.push([cx + innerW, yInner], [cx + w, dropY], [cx + innerW * 0.28, y - height * 0.004]);
    ptsLeft.push([cx - innerW * 0.28, y - height * 0.004], [cx - w, dropY], [cx - innerW, yInner]);
  }

  // Build smooth curved path through bough tips and notches.
  let d = rightSide[0];
  for (let i = 0; i < ptsRight.length; i += 3) {
    const p0 = ptsRight[i];
    const tip = ptsRight[i + 1];
    const p2 = ptsRight[i + 2];
    const midTip: Pt = [cx + (tip[0] - cx) * 0.55, tip[1] - 3];
    d += ` Q${p0[0].toFixed(1)} ${p0[1].toFixed(1)} ${midTip[0].toFixed(1)} ${midTip[1].toFixed(1)}`;
    d += ` Q${(tip[0] - (tip[0] - midTip[0]) * 0.3).toFixed(1)} ${(tip[1] - 1).toFixed(1)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)}`;
    d += ` L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  d += ` L${(cx + trunkHalf).toFixed(1)} ${baseY.toFixed(1)} L${(cx - trunkHalf).toFixed(1)} ${baseY.toFixed(1)}`;
  for (let i = ptsLeft.length - 3; i >= 0; i -= 3) {
    const p2 = ptsLeft[i + 2];
    const tip = ptsLeft[i + 1];
    const p0 = ptsLeft[i];
    const midTip: Pt = [cx + (tip[0] - cx) * 0.55, tip[1] - 3];
    d += ` L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    d += ` Q${(tip[0] - (tip[0] - midTip[0]) * 0.3).toFixed(1)} ${(tip[1] - 1).toFixed(1)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)}`;
    d += ` Q${p0[0].toFixed(1)} ${p0[1].toFixed(1)} ${midTip[0].toFixed(1)} ${midTip[1].toFixed(1)}`;
  }
  return `${d} Z`;
}

/* ================================================================== */
/* PAIR 1 — COURTYARD PAVILION                                         */
/* Shared 3D model projected by one pinhole camera into screen coords. */
/* ================================================================== */

const CAM = { f: 1600, camH: 2.1, horizonY: 455, cx: 800 } as const;

function proj(X: number, Yh: number, Z: number): Pt {
  return [CAM.cx + (X / Z) * CAM.f, CAM.horizonY + ((CAM.camH - Yh) / Z) * CAM.f];
}

function poly3(pts3: ReadonlyArray<Pt3>): string {
  return pointsToPath(pts3.map(([x, y, z]) => proj(x, y, z)));
}

/** Parallel-sun shadow projection onto a horizontal plane at height hGround. */
const SUN_SLOPE = { x: 0.48, z: 0.26 } as const;
function groundShadow(X: number, Yh: number, Z: number, hGround = 0): Pt {
  const drop = Yh - hGround;
  return proj(X + drop * SUN_SLOPE.x, hGround, Z + drop * SUN_SLOPE.z);
}

const PC_X = -0.4; // Pavilion centerline in 3D X: puts central arch axis at screen x=768 (48%).
const ARCH_OFFSETS = [-4.8, -2.4, 0, 2.4, 4.8] as const;
const COL_XS = [-6.4, -4.0, -1.6, 0.8, 3.2, 5.6].map((v) => v + 0) as number[]; // 3D X of 6 front columns
// COL_XS values were chosen so screen centers are 160, 400, 640, 880, 1120, 1360.

const PAV_3D = {
  porticoZ: 16,
  rearZ: 20,
  yBase: 0.36,
  yColTop: 3.88,
  roofY0: 3.88,
  roofY1: 4.18,
  parapetY: 4.3,
  colHalf: 0.18,
  archHalf: 0.78,
  archSpringY: 2.12,
  leftX: PC_X - 6.4,
  rightX: PC_X + 6.4,
} as const;

const ARCHES = ARCH_OFFSETS.map((off) => {
  const X = PC_X + off;
  const base = proj(X, PAV_3D.yBase, PAV_3D.rearZ);
  const spring = proj(X, PAV_3D.archSpringY, PAV_3D.rearZ);
  const half = (PAV_3D.archHalf / PAV_3D.rearZ) * CAM.f;
  const left = proj(X - PAV_3D.archHalf, PAV_3D.archSpringY, PAV_3D.rearZ);
  const right = proj(X + PAV_3D.archHalf, PAV_3D.archSpringY, PAV_3D.rearZ);
  const d = `M${left[0].toFixed(2)} ${base[1].toFixed(2)} L${left[0].toFixed(2)} ${spring[1].toFixed(2)} A${half.toFixed(2)} ${half.toFixed(2)} 0 0 1 ${right[0].toFixed(2)} ${spring[1].toFixed(2)} L${right[0].toFixed(2)} ${base[1].toFixed(2)} Z`;
  return { cx: base[0], baseY: base[1], springY: spring[1], half, d };
});

const PORTICO_COLUMNS = COL_XS.map((X) => {
  const h = PAV_3D.colHalf;
  const z = PAV_3D.porticoZ;
  const frontFace: Pt3[] = [
    [X - h, PAV_3D.yBase, z - h],
    [X + h, PAV_3D.yBase, z - h],
    [X + h, PAV_3D.yColTop, z - h],
    [X - h, PAV_3D.yColTop, z - h],
  ];
  const sideFace: Pt3[] = [
    [X + h, PAV_3D.yBase, z - h],
    [X + h, PAV_3D.yBase, z + h],
    [X + h, PAV_3D.yColTop, z + h],
    [X + h, PAV_3D.yColTop, z - h],
  ];
  const topFace: Pt3[] = [
    [X - h, PAV_3D.yColTop, z - h],
    [X + h, PAV_3D.yColTop, z - h],
    [X + h, PAV_3D.yColTop, z + h],
    [X - h, PAV_3D.yColTop, z + h],
  ];
  // Column shadow on terrace ground level (Yh=0).
  const shadowPoly: Pt[] = [
    groundShadow(X - h, 0, z - h, 0),
    groundShadow(X + h, 0, z - h, 0),
    groundShadow(X + h, PAV_3D.yColTop, z - h, 0),
    groundShadow(X - h, PAV_3D.yColTop, z - h, 0),
    groundShadow(X - h, PAV_3D.yColTop, z + h, 0),
    groundShadow(X + h, PAV_3D.yColTop, z + h, 0),
  ];
  const shadowHull = convexHull(shadowPoly);
  return { X, frontFace: poly3(frontFace), sideFace: poly3(sideFace), topFace: poly3(topFace), shadowHull: pointsToPath(shadowHull) };
});

function convexHull(points: ReadonlyArray<Pt>): Pt[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (sorted.length < 3) return sorted;
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Pt[] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: Pt[] = [];
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return [...lower, ...upper];
}

const STEPS_3D = [
  { zFront: 14.3, zBack: 14.9, yBottom: 0, yTop: 0.12, xHalf: 6.85 },
  { zFront: 14.9, zBack: 15.5, yBottom: 0.12, yTop: 0.24, xHalf: 6.65 },
  { zFront: 15.5, zBack: 20.2, yBottom: 0.24, yTop: 0.36, xHalf: 6.45 },
].map((s) => ({
  top: poly3([
    [PC_X - s.xHalf, s.yTop, s.zFront],
    [PC_X + s.xHalf, s.yTop, s.zFront],
    [PC_X + s.xHalf, s.yTop, s.zBack],
    [PC_X - s.xHalf, s.yTop, s.zBack],
  ]),
  riser: poly3([
    [PC_X - s.xHalf, s.yBottom, s.zFront],
    [PC_X + s.xHalf, s.yBottom, s.zFront],
    [PC_X + s.xHalf, s.yTop, s.zFront],
    [PC_X - s.xHalf, s.yTop, s.zFront],
  ]),
}));

const ROOF_FACES = (() => {
  const { roofY0, roofY1, parapetY, leftX, rightX, porticoZ } = PAV_3D;
  const zFront = porticoZ - 0.42; // Cornice projection toward viewer
  const zBack = PAV_3D.rearZ + 0.2;
  const lx = leftX - 0.28;
  const rx = rightX + 0.28;
  return {
    // Underside soffit + fascia band facing viewer
    fascia: poly3([
      [lx, roofY0, zFront],
      [rx, roofY0, zFront],
      [rx, roofY1, zFront],
      [lx, roofY1, zFront],
    ]),
    parapetFront: poly3([
      [lx, roofY1, zFront],
      [rx, roofY1, zFront],
      [rx, parapetY, zFront],
      [lx, parapetY, zFront],
    ]),
    roofTop: poly3([
      [lx, parapetY, zFront],
      [rx, parapetY, zFront],
      [rx, parapetY, zBack],
      [lx, parapetY, zBack],
    ]),
    soffit: poly3([
      [lx, roofY0, zFront],
      [rx, roofY0, zFront],
      [rx, roofY0, PAV_3D.rearZ],
      [lx, roofY0, PAV_3D.rearZ],
    ]),
  };
})();

// Rear wall front face at constant Z (arch wall) — fill-rule evenodd cuts true arch openings.
const REAR_WALL_OUTER = poly3([
  [PAV_3D.leftX, PAV_3D.yBase, PAV_3D.rearZ],
  [PAV_3D.rightX, PAV_3D.yBase, PAV_3D.rearZ],
  [PAV_3D.rightX, PAV_3D.roofY0, PAV_3D.rearZ],
  [PAV_3D.leftX, PAV_3D.roofY0, PAV_3D.rearZ],
]);
const REAR_WALL_COMPOUND = REAR_WALL_OUTER + ' ' + ARCHES.map((a) => a.d).join(' ');

// Pergola on the right: 3D timber rafters from main entablature to outer posts.
const PERGOLA = (() => {
  const outerX = PC_X + 8.6; // 8.2m
  const attachX = PAV_3D.rightX - 0.1;
  const zNear = 16.7;
  const zFar = 20.5;
  const yBeam = 3.62;
  const postHalf = 0.11;
  const postZs = [zNear + 0.3, zFar - 0.3];
  const posts = postZs.map((Z) => ({
    Z,
    front: poly3([
      [outerX - postHalf, 0, Z - postHalf],
      [outerX + postHalf, 0, Z - postHalf],
      [outerX + postHalf, yBeam, Z - postHalf],
      [outerX - postHalf, yBeam, Z - postHalf],
    ]),
    side: poly3([
      [outerX + postHalf, 0, Z - postHalf],
      [outerX + postHalf, 0, Z + postHalf],
      [outerX + postHalf, yBeam, Z + postHalf],
      [outerX + postHalf, yBeam, Z - postHalf],
    ]),
    shadow: pointsToPath(
      convexHull([
        groundShadow(outerX - postHalf, 0, Z - postHalf),
        groundShadow(outerX + postHalf, 0, Z - postHalf),
        groundShadow(outerX + postHalf, yBeam, Z - postHalf),
        groundShadow(outerX - postHalf, yBeam, Z - postHalf),
      ]),
    ),
  }));
  const beamOuter = poly3([
    [outerX - postHalf, yBeam, zNear - 0.3],
    [outerX + postHalf, yBeam, zNear - 0.3],
    [outerX + postHalf, yBeam + 0.16, zNear - 0.3],
    [outerX - postHalf, yBeam + 0.16, zNear - 0.3],
  ]);
  const outerBeamSide = poly3([
    [outerX - postHalf, yBeam, zNear - 0.3],
    [outerX - postHalf, yBeam, zFar + 0.3],
    [outerX - postHalf, yBeam + 0.16, zFar + 0.3],
    [outerX - postHalf, yBeam + 0.16, zNear - 0.3],
  ]);
  const outerBeamTop = poly3([
    [outerX - postHalf, yBeam + 0.16, zNear - 0.3],
    [outerX + postHalf, yBeam + 0.16, zNear - 0.3],
    [outerX + postHalf, yBeam + 0.16, zFar + 0.3],
    [outerX - postHalf, yBeam + 0.16, zFar + 0.3],
  ]);
  const rafters = Array.from({ length: 10 }, (_, i) => {
    const Z = zNear - 0.1 + (i / 9) * (zFar - zNear + 0.2);
    const yR = yBeam + 0.18;
    const thick = 0.055;
    return {
      poly: poly3([
        [attachX, yR, Z - thick],
        [outerX + 0.16, yR, Z - thick],
        [outerX + 0.16, yR, Z + thick],
        [attachX, yR, Z + thick],
      ]),
      shadow: pointsToPath(
        convexHull([
          groundShadow(attachX, yR, Z - thick),
          groundShadow(outerX, yR, Z - thick),
          groundShadow(outerX, yR, Z + thick),
          groundShadow(attachX, yR, Z + thick),
        ]),
      ),
    };
  });
  return { posts, beamOuter, outerBeamSide, outerBeamTop, rafters };
})();

// Pool geometry projected on ground plane Yh=-0.06 (water surface slightly below coping).
const POOL = (() => {
  const yWater = -0.06;
  const inner3: Pt3[] = [
    [-5.2, yWater, 11.1],
    [1.8, yWater, 11.1],
    [1.8, yWater, 14.5],
    [-5.2, yWater, 14.5],
  ];
  const copingY = 0.015;
  const outer3: Pt3[] = [
    [-5.55, copingY, 10.76],
    [2.15, copingY, 10.76],
    [2.15, copingY, 14.82],
    [-5.55, copingY, 14.82],
  ];
  const inner = inner3.map(([x, y, z]) => proj(x, y, z));
  const outer = outer3.map(([x, y, z]) => proj(x, y, z));
  const compound = pointsToPath(outer) + ' ' + pointsToPath(inner);
  // Far waterline y for approximate vertical reflection anchor
  const farY = inner[2][1];
  return { inner, outer, compound, innerPath: pointsToPath(inner), outerPath: pointsToPath(outer), farY };
})();

// Perspective paving joints (shared by drafting grid on ground and rendered stone joints).
const PAVING_Z = [9.3, 9.8, 10.4, 11.1, 11.9, 12.8, 13.8, 14.9, 16.2, 17.7, 19.5, 21.8, 24.8, 29];
const PAVING_X = Array.from({ length: 27 }, (_, i) => -10.4 + i * 0.8);

const PAV_CYPRESSES_3D: Array<[number, number, number, number]> = [
  // [X, Z, heightMeters, halfWidthMeters]
  [-8.9, 17.2, 5.1, 0.46],
  [-7.4, 16.6, 5.5, 0.5],
  [-7.3, 18.9, 4.6, 0.43],
  [-5.9, 20.8, 4.2, 0.4],
  [7.6, 16.2, 5.4, 0.5],
  [8.8, 18.4, 5.7, 0.52],
  [7.1, 20.4, 4.5, 0.42],
  [10.1, 20.0, 5.1, 0.46],
];

const PAV_TREES = PAV_CYPRESSES_3D.map(([X, Z, h, hw], i) => {
  const base = proj(X, 0, Z);
  const top = proj(X, h, Z);
  const hwPx = (hw / Z) * CAM.f;
  const d = cypressOutline(base[0], base[1], top[1], hwPx, i * 3.7 + 1);
  const clusters = makeFoliageClusters(base[0], base[1], top[1], hwPx, 125, 700 + i * 41);
  const shadow = pointsToPath(
    convexHull([
      proj(X - hw * 0.6, 0, Z),
      proj(X + hw * 0.6, 0, Z),
      groundShadow(X + hw * 0.4, h * 0.85, Z),
      groundShadow(X, h * 0.95, Z),
      groundShadow(X - hw * 0.4, h * 0.85, Z),
    ]),
  );
  return { base, top, hwPx, d, clusters, shadow, trunkX: base[0], baseY: base[1] };
});

// Garden olive canopies beyond rear wall (seen through arches) — at Z = 25 m.
const GARDEN_OLIVES = [-6.2, -4.4, -2.5, -0.5, 1.4, 3.2, 4.9, 6.5].map((X, i) => {
  const center = proj(X, 2.25 + (i % 2) * 0.15, 25);
  const r = ((0.62 + (i % 3) * 0.08) / 25) * CAM.f;
  return { cx: center[0], cy: center[1], r };
});

const GARDEN_WALL_POLY = poly3([
  [-11, 0, 25],
  [11, 0, 25],
  [11, 1.15, 25],
  [-11, 1.15, 25],
]);
const GARDEN_WALL_CAP = poly3([
  [-11, 1.15, 24.85],
  [11, 1.15, 24.85],
  [11, 1.15, 25.15],
  [-11, 1.15, 25.15],
]);

// Distant landscape horizon band (soft rolling hills above ground horizon y≈567).
const FAR_HILLS_1 = (() => {
  const pts: Pt[] = [];
  for (let x = 0; x <= 1600; x += 80) {
    const y = 548 - 16 * Math.sin(x * 0.006 + 0.8) - 10 * Math.cos(x * 0.011);
    pts.push([x, y]);
  }
  pts.push([1600, 600], [0, 600]);
  return pointsToPath(pts);
})();
const FAR_HILLS_2 = (() => {
  const pts: Pt[] = [];
  for (let x = 0; x <= 1600; x += 80) {
    const y = 561 - 11 * Math.sin(x * 0.0075 + 2.2) - 7 * Math.cos(x * 0.013);
    pts.push([x, y]);
  }
  pts.push([1600, 605], [0, 605]);
  return pointsToPath(pts);
})();

// Ground horizon start for full-bleed ground fill (ground plane begins at far distance Z=36m).
const GROUND_START_Y = proj(0, 0, 36)[1];

// Sunlit light patches cast through arches onto loggia floor (Yh = 0.36 plane).
const ARCH_LIGHT_PATCHES = ARCHES.map((_, i) => {
  const X = PC_X + ARCH_OFFSETS[i];
  const patch3: Pt3[] = [
    [X - 0.68 + 0.9, PAV_3D.yBase, PAV_3D.rearZ - 1.2],
    [X + 0.68 + 0.9, PAV_3D.yBase, PAV_3D.rearZ - 1.2],
    [X + 0.55 + 0.42, PAV_3D.yBase, PAV_3D.porticoZ - 0.2],
    [X - 0.55 + 0.42, PAV_3D.yBase, PAV_3D.porticoZ - 0.2],
  ];
  return poly3(patch3);
});

// Shimmer lines inside pool bounds.
const POOL_SHIMMER = Array.from({ length: 38 }, (_, i) => {
  const rand = createPrng(500 + i * 23);
  const t = (i + 0.5) / 38;
  // Interpolate between far pool edge and near pool edge.
  const y = POOL.farY + 8 + t * (POOL.inner[0][1] - POOL.farY - 20);
  const left = lerpPt(POOL.inner[3], POOL.inner[0], t);
  const right = lerpPt(POOL.inner[2], POOL.inner[1], t);
  const xStart = left[0] + rand() * (right[0] - left[0]) * 0.75;
  const maxW = Math.max(10, right[0] - xStart - 10);
  return { x: xStart, y, w: Math.min(maxW, 18 + rand() * 68), opacity: 0.14 + rand() * 0.26 };
});

const PavilionBefore = memo(function PavilionBefore() {
  const uid = useSvgPrefix('pavB');
  return (
    <svg
      viewBox="0 0 1600 1000"
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Perspective architectural wireframe blueprint of a courtyard pavilion"
    >
      <defs>
        <radialGradient id={`${uid}-bg`} cx="48%" cy="42%" r="78%">
          <stop offset="0%" stopColor="#1C2D43" />
          <stop offset="100%" stopColor="#101924" />
        </radialGradient>
        <pattern id={`${uid}-minor`} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#22364D" strokeWidth="1" />
        </pattern>
        <pattern id={`${uid}-major`} width="200" height="200" patternUnits="userSpaceOnUse">
          <path d="M200 0H0V200" fill="none" stroke="#33506F" strokeWidth="1.4" />
        </pattern>
        <pattern id={`${uid}-hatch`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#6EA8D0" strokeWidth="1" opacity="0.45" />
        </pattern>
      </defs>

      <rect width="1600" height="1000" fill={`url(#${uid}-bg)`} />
      <rect width="1600" height="1000" fill={`url(#${uid}-minor)`} />
      <rect width="1600" height="1000" fill={`url(#${uid}-major)`} />

      {/* Perspective ground vanishing grid */}
      <g stroke="#3E6587" strokeWidth="1.1" opacity="0.65">
        {PAVING_Z.map((Z, i) => {
          const y = proj(0, 0, Z)[1];
          return <line key={`gz-${i}`} x1="0" y1={y} x2="1600" y2={y} />;
        })}
        {PAVING_X.map((X, i) => {
          const a = proj(X, 0, 9.2);
          const b = proj(X, 0, 36);
          return <line key={`gx-${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
        })}
      </g>

      {/* Horizon + distant terrain contour */}
      <line x1="0" y1={CAM.horizonY} x2="1600" y2={CAM.horizonY} stroke="#6BA2CA" strokeWidth="1.3" strokeDasharray="20 6 4 6" />
      <path d={FAR_HILLS_1} fill="none" stroke="#578BB3" strokeWidth="1.4" strokeDasharray="8 5" />
      <path d={FAR_HILLS_2} fill="none" stroke="#77AED6" strokeWidth="1.3" />

      {/* Garden wall + olive tree symbols behind colonnade */}
      <path d={GARDEN_WALL_POLY} fill="rgba(120,180,225,0.04)" stroke="#6BA0C7" strokeWidth="1.3" strokeDasharray="6 4" />
      {GARDEN_OLIVES.map((o, i) => (
        <circle key={`ol-${i}`} cx={o.cx} cy={o.cy} r={o.r} fill="none" stroke="#5B93BC" strokeWidth="1.2" strokeDasharray="4 4" />
      ))}

      {/* Cypress contour + inner contour ring + axis */}
      {PAV_TREES.map((t, i) => (
        <g key={`t-${i}`}>
          <path d={t.d} fill={`url(#${uid}-hatch)`} stroke="#92C8EC" strokeWidth="1.6" />
          <path d={cypressOutline(t.base[0], t.base[1] - 4, t.top[1] + 16, t.hwPx * 0.62, i * 3.7 + 1)} fill="none" stroke="#5D93BA" strokeWidth="1.1" strokeDasharray="4 3" />
          <line x1={t.trunkX} y1={t.baseY + 8} x2={t.trunkX} y2={t.top[1] - 10} stroke="#49799C" strokeWidth="1" strokeDasharray="12 4 2 4" />
        </g>
      ))}

      {/* Rear arched wall: outer frame + arch openings (true 3D projection) */}
      <path d={REAR_WALL_COMPOUND} fill="rgba(120,180,225,0.04)" fillRule="evenodd" stroke="#A6D5F4" strokeWidth="2" />
      {ARCHES.map((a, i) => (
        <g key={`as-${i}`}>
          {/* Keystone & impost drafting marks */}
          <line x1={a.cx - 10} y1={a.springY - a.half} x2={a.cx + 10} y2={a.springY - a.half} stroke="#D9F0FF" strokeWidth="2" />
          <line x1={a.cx - a.half - 7} y1={a.springY} x2={a.cx + a.half + 7} y2={a.springY} stroke="#7FB9E0" strokeWidth="1.2" />
          <line x1={a.cx} y1={a.baseY + 8} x2={a.cx} y2={a.springY - a.half - 14} stroke="#4A7B9E" strokeWidth="1" strokeDasharray="14 4 3 4" />
        </g>
      ))}

      {/* Loggia floor light-patch projected geometry (drafting hidden/dashed) */}
      {ARCH_LIGHT_PATCHES.map((d, i) => (
        <path key={`lp-${i}`} d={d} fill="none" stroke="#5F97C0" strokeWidth="1.2" strokeDasharray="5 4" />
      ))}

      {/* Steps */}
      {STEPS_3D.map((s, i) => (
        <g key={`st-${i}`}>
          <path d={s.riser} fill={`url(#${uid}-hatch)`} stroke="#B8DFF7" strokeWidth="1.8" />
          <path d={s.top} fill="rgba(120,180,225,0.03)" stroke="#9FD2F3" strokeWidth="1.5" />
        </g>
      ))}

      {/* Pergola structure on right */}
      {PERGOLA.rafters.map((r, i) => (
        <path key={`pr-${i}`} d={r.poly} fill="none" stroke="#7DB6DF" strokeWidth="1.4" />
      ))}
      {PERGOLA.posts.map((p, i) => (
        <g key={`pp-${i}`}>
          <path d={p.front} fill="rgba(120,180,225,0.04)" stroke="#A9D8F6" strokeWidth="1.8" />
          <path d={p.side} fill="none" stroke="#6FA8D1" strokeWidth="1.4" />
        </g>
      ))}
      <path d={PERGOLA.beamOuter} fill="none" stroke="#BFE4FB" strokeWidth="1.8" />
      <path d={PERGOLA.outerBeamSide} fill="none" stroke="#BFE4FB" strokeWidth="1.8" />

      {/* Portico columns: front face bright, side/top crisp */}
      {PORTICO_COLUMNS.map((c, i) => (
        <g key={`pc-${i}`}>
          <path d={c.frontFace} fill="#16202E" stroke="#E0F3FF" strokeWidth="2.2" />
          <path d={c.sideFace} fill="#1B2C40" stroke="#9ED1F2" strokeWidth="1.6" />
          {/* Vertical construction centerline */}
          <line x1={proj(c.X, 0, PAV_3D.porticoZ)[0]} y1={proj(c.X, PAV_3D.yColTop, PAV_3D.porticoZ)[1] - 12} x2={proj(c.X, 0, PAV_3D.porticoZ)[0]} y2={proj(c.X, 0, PAV_3D.porticoZ)[1] + 14} stroke="#5E94BC" strokeWidth="1.1" strokeDasharray="16 5 3 5" opacity="0.8" />
        </g>
      ))}

      {/* Roof stack */}
      <path d={ROOF_FACES.soffit} fill="rgba(120,180,225,0.03)" stroke="#7EB5DC" strokeWidth="1.4" />
      <path d={ROOF_FACES.fascia} fill="rgba(120,180,225,0.06)" stroke="#DFF2FF" strokeWidth="2.2" />
      <path d={ROOF_FACES.parapetFront} fill="rgba(120,180,225,0.05)" stroke="#C8E8FC" strokeWidth="1.8" />
      <path d={ROOF_FACES.roofTop} fill="none" stroke="#8CC3E8" strokeWidth="1.6" />

      {/* Grid bubbles above portico at y≈196 (below HUD pills) */}
      {COL_XS.map((X, i) => {
        const cx = proj(X, PAV_3D.parapetY, PAV_3D.porticoZ)[0];
        return (
          <g key={`gb-${i}`}>
            <line x1={cx} y1={210} x2={cx} y2={224} stroke="#7FB6DC" strokeWidth="1.3" />
            <circle cx={cx} cy={193} r={15} fill="#16202E" stroke="#A8D9F6" strokeWidth="1.5" />
            <text x={cx} y={198.5} textAnchor="middle" fill="#D8F0FF" fontSize="15" fontFamily="'JetBrains Mono', monospace">
              {i + 1}
            </text>
          </g>
        );
      })}

      {/* Pool perspective outline + waterline + title block */}
      <path d={POOL.outerPath} fill="none" stroke="#6FA6CF" strokeWidth="1.5" />
      <path d={POOL.innerPath} fill={`url(#${uid}-hatch)`} stroke="#AEDBF6" strokeWidth="2.2" />
      <line
        x1={POOL.inner[3][0] - 18}
        y1={POOL.farY}
        x2={POOL.inner[2][0] + 18}
        y2={POOL.farY}
        stroke="#D8F1FF"
        strokeWidth="1.6"
        strokeDasharray="22 7 4 7"
      />
      <text x={POOL.inner[2][0] + 22} y={POOL.farY - 8} fill="#BFE4FB" fontSize="15" fontFamily="'JetBrains Mono', monospace">
        WL -0.06
      </text>

      {/* Linear dimension annotation along portico roof */}
      <g stroke="#8CC3E8" strokeWidth="1.3" fill="none">
        <line x1={220} y1={154} x2={1380} y2={154} />
        <path d="M214 160 L226 148 M1374 160 L1386 148" stroke="#E3F4FF" strokeWidth="2.4" />
        <line x1={220} y1={166} x2={220} y2={146} />
        <line x1={1380} y1={166} x2={1380} y2={146} />
      </g>
      <rect x={472} y={140} width={144} height={26} fill="#15202F" />
      <text x={544} y={159} textAnchor="middle" fill="#E3F4FF" fontSize="17" fontFamily="'JetBrains Mono', monospace">
        12.80 m
      </text>

      {/* Arch radial construction geometry on central arch */}
      <g stroke="#6DA5CE" strokeWidth="1.1" fill="none" opacity="0.85">
        <circle cx={ARCHES[2].cx} cy={ARCHES[2].springY} r={ARCHES[2].half + 12} strokeDasharray="4 4" />
      </g>

      {/* Sheet title block bottom-left inside perspective pool zone */}
      <g fontFamily="'JetBrains Mono', monospace">
        <rect x={92} y={836} width={282} height={98} fill="#131E2D" stroke="#8CC3E8" strokeWidth="1.6" />
        <line x1={92} y1={868} x2={374} y2={868} stroke="#8CC3E8" strokeWidth="1.2" />
        <line x1={92} y1={902} x2={374} y2={902} stroke="#8CC3E8" strokeWidth="1.2" />
        <line x1={264} y1={902} x2={264} y2={934} stroke="#8CC3E8" strokeWidth="1.2" />
        <text x={108} y={857} fill="#D4EEFF" fontSize="14.5" letterSpacing="1.2">
          COURTYARD PAVILION
        </text>
        <text x={108} y={890} fill="#8CC3E8" fontSize="12">
          PERSPECTIVE · SCALE 1:50
        </text>
        <text x={108} y={924} fill="#BFE4FB" fontSize="13.5">
          1 : 50
        </text>
        <text x={278} y={924} fill="#BFE4FB" fontSize="13.5">
          A-101
        </text>
      </g>
    </svg>
  );
});

const PavilionAfter = memo(function PavilionAfter() {
  const uid = useSvgPrefix('pavA');
  const waterY = POOL.farY;

  return (
    <svg
      viewBox="0 0 1600 1000"
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Sunlit travertine courtyard pavilion with arches, pergola, cypresses and perspective reflecting pool"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8BBBD8" />
          <stop offset="48%" stopColor="#C9DFE8" />
          <stop offset="82%" stopColor="#F0E8D4" />
          <stop offset="100%" stopColor="#F9E9CC" />
        </linearGradient>
        <radialGradient id={`${uid}-sun`} cx="18%" cy="12%" r="62%">
          <stop offset="0%" stopColor="#FFF8E4" stopOpacity="0.92" />
          <stop offset="40%" stopColor="#FFEFD0" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FFEFD0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DFD0B4" />
          <stop offset="45%" stopColor="#EBDCC0" />
          <stop offset="100%" stopColor="#E3D1B0" />
        </linearGradient>
        <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F4EAD4" />
          <stop offset="55%" stopColor="#EADBC0" />
          <stop offset="100%" stopColor="#D9C29B" />
        </linearGradient>
        <linearGradient id={`${uid}-colFront`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FBF3E2" />
          <stop offset="42%" stopColor="#EFE2C6" />
          <stop offset="100%" stopColor="#D6BE96" />
        </linearGradient>
        <linearGradient id={`${uid}-loggiaShade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5B4228" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#5B4228" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={`${uid}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9EC2C8" />
          <stop offset="32%" stopColor="#6E9AA2" />
          <stop offset="100%" stopColor="#3F6D7A" />
        </linearGradient>

        <pattern id={`${uid}-travertine`} width="140" height="56" patternUnits="userSpaceOnUse">
          <rect width="140" height="56" fill="#EDE0C5" />
          <path d="M0 8 Q 42 5 86 9 T140 8" stroke="#D2BB92" strokeWidth="1.4" fill="none" opacity="0.45" />
          <path d="M0 21 Q 52 24 104 20 T140 22" stroke="#C8AC80" strokeWidth="1" fill="none" opacity="0.4" />
          <path d="M0 36 Q 36 33 74 37 T140 35" stroke="#D8C29B" strokeWidth="2.2" fill="none" opacity="0.5" />
          <path d="M0 48 Q 60 50 112 47 T140 48" stroke="#C6A97C" strokeWidth="1" fill="none" opacity="0.35" />
          <ellipse cx="32" cy="15" rx="3.5" ry="1" fill="#BE9F72" opacity="0.32" />
          <ellipse cx="98" cy="29" rx="4.5" ry="1.1" fill="#BE9F72" opacity="0.28" />
          <ellipse cx="64" cy="43" rx="2.8" ry="0.9" fill="#BE9F72" opacity="0.3" />
        </pattern>

        <filter id={`${uid}-ripple`} x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.014 0.16" numOctaves="2" seed="19" result="waves" />
          <feDisplacementMap in="SourceGraphic" in2="waves" scale="15" xChannelSelector="R" yChannelSelector="G" result="disp" />
          <feGaussianBlur in="disp" stdDeviation="0.75" />
        </filter>

        <radialGradient id={`${uid}-olive`} cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#9AA878" />
          <stop offset="55%" stopColor="#7E8F62" />
          <stop offset="100%" stopColor="#5E714B" />
        </radialGradient>
        <clipPath id={`${uid}-poolClip`}>
          <path d={POOL.innerPath} />
        </clipPath>
        {PAV_TREES.map((t, i) => (
          <clipPath key={`clip-${i}`} id={`${uid}-tree${i}`}>
            <path d={t.d} />
          </clipPath>
        ))}
      </defs>

      {/* Sky + soft cirrus clouds */}
      <rect width="1600" height="700" fill={`url(#${uid}-sky)`} />
      <g fill="#FFFFFF" opacity="0.42">
        <path d="M180 188 Q 320 172 490 184 Q 590 192 480 198 Q 320 202 180 196 Z" />
        <path d="M960 154 Q 1120 142 1310 152 Q 1380 160 1260 165 Q 1100 166 960 162 Z" opacity="0.75" />
        <path d="M540 112 Q 680 104 820 112 Q 870 118 770 121 Q 650 122 540 118 Z" opacity="0.55" />
      </g>
      <rect width="1600" height="700" fill={`url(#${uid}-sun)`} />

      {/* Distant hills and garden landscape beyond arches */}
      <path d={FAR_HILLS_1} fill="#C5C8B3" opacity="0.78" />
      <path d={FAR_HILLS_2} fill="#AEB79D" opacity="0.85" />
      <rect x="0" y="566" width="1600" height="50" fill="#B2B491" />

      {/* Garden trees behind loggia arches */}
      {GARDEN_OLIVES.map((o, i) => (
        <g key={`olive-${i}`}>
          <ellipse cx={o.cx} cy={o.cy} rx={o.r * 1.06} ry={o.r * 0.88} fill={`url(#${uid}-olive)`} />
          <ellipse cx={o.cx - o.r * 0.42} cy={o.cy + o.r * 0.12} rx={o.r * 0.62} ry={o.r * 0.56} fill="#8C9C6F" opacity="0.72" />
          <ellipse cx={o.cx + o.r * 0.38} cy={o.cy - o.r * 0.08} rx={o.r * 0.58} ry={o.r * 0.52} fill="#6D8056" opacity="0.7" />
        </g>
      ))}
      <path d={GARDEN_WALL_POLY} fill="#DFCFAF" />
      <path d={GARDEN_WALL_CAP} fill="#F5E8CF" />

      {/* FULL-BLEED ground plane (covers to y=1000 — zero edge leaks) */}
      <path d={`M0 ${GROUND_START_Y} L1600 ${GROUND_START_Y} L1600 1000 L0 1000 Z`} fill={`url(#${uid}-ground)`} />

      {/* Perspective stone paving joints + joint bevel highlight */}
      <g stroke="#BFA582" strokeWidth="1.35" opacity="0.55">
        {PAVING_Z.map((Z, i) => {
          const y = proj(0, 0, Z)[1];
          return <line key={`pgz-${i}`} x1="0" y1={y} x2="1600" y2={y} />;
        })}
        {PAVING_X.map((X, i) => {
          const a = proj(X, 0, 9.2);
          const b = proj(X, 0, 36);
          return <line key={`pgx-${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
        })}
      </g>
      <g stroke="#FFF6E2" strokeWidth="1" opacity="0.5" transform="translate(0, 1.4)">
        {PAVING_Z.map((Z, i) => {
          const y = proj(0, 0, Z)[1];
          return <line key={`pgzh-${i}`} x1="0" y1={y} x2="1600" y2={y} />;
        })}
      </g>

      {/* Ground shadows: portico columns, pergola posts & rhythmic rafter shadows */}
      <g fill="#8B673E" opacity="0.2">
        {PORTICO_COLUMNS.map((c, i) => (
          <path key={`csh-${i}`} d={c.shadowHull} />
        ))}
        {PERGOLA.posts.map((p, i) => (
          <path key={`psh-${i}`} d={p.shadow} opacity="1.15" />
        ))}
        {PERGOLA.rafters.map((r, i) => (
          <path key={`rsh-${i}`} d={r.shadow} />
        ))}
      </g>
      {/* Cypress cast shadows on terrace */}
      <g fill="#6F5635" opacity="0.22">
        {PAV_TREES.map((t, i) => (
          <path key={`tsh-${i}`} d={t.shadow} />
        ))}
      </g>

      {/* Loggia interior: floor light patches seen through colonnade + shaded ceiling */}
      {ARCH_LIGHT_PATCHES.map((d, i) => (
        <path key={`alp-${i}`} d={d} fill="#FFF1D0" opacity="0.62" />
      ))}

      {/* Rear arched wall (travertine with true arch cutouts via evenodd) */}
      <path d={REAR_WALL_COMPOUND} fill={`url(#${uid}-travertine)`} fillRule="evenodd" />
      <path d={REAR_WALL_COMPOUND} fill={`url(#${uid}-wall)`} fillRule="evenodd" opacity="0.42" />
      {/* Arch reveal depth: inner shaded soffit crescents on right side of each arch */}
      {ARCHES.map((a, i) => (
        <g key={`arev-${i}`}>
          <path
            d={`M${a.cx + a.half} ${a.baseY} L${a.cx + a.half} ${a.springY} A${a.half} ${a.half} 0 0 0 ${a.cx} ${a.springY - a.half} L${a.cx + 12} ${a.springY - a.half + 10} A${a.half - 12} ${a.half - 12} 0 0 1 ${a.cx + a.half - 12} ${a.springY} L${a.cx + a.half - 12} ${a.baseY} Z`}
            fill="#7D5F3C"
            opacity="0.34"
          />
          {/* Crisp archivolt highlight on left rim */}
          <path
            d={`M${a.cx - a.half - 2} ${a.baseY} L${a.cx - a.half - 2} ${a.springY} A${a.half + 2} ${a.half + 2} 0 0 1 ${a.cx + a.half + 2} ${a.springY}`}
            fill="none"
            stroke="#FFF5DE"
            strokeWidth="3"
            opacity="0.8"
          />
          {/* Impost blocks */}
          <rect x={a.cx - a.half - 7} y={a.springY - 4} width={12} height={6} fill="#C9AF87" />
        </g>
      ))}

      {/* Cool ambient shade across loggia floor under portico overhang */}
      <path d={poly3([
        [PAV_3D.leftX, PAV_3D.yBase, PAV_3D.rearZ],
        [PAV_3D.rightX, PAV_3D.yBase, PAV_3D.rearZ],
        [PAV_3D.rightX, PAV_3D.yBase, PAV_3D.porticoZ],
        [PAV_3D.leftX, PAV_3D.yBase, PAV_3D.porticoZ],
      ])} fill="#6E5133" opacity="0.24" />

      {/* Steps with stone nosing highlights */}
      {STEPS_3D.map((s, i) => (
        <g key={`rst-${i}`}>
          <path d={s.top} fill={i === 0 ? '#DFCCAA' : i === 1 ? '#E8D7B8' : '#EFE1C6'} />
          <path d={s.riser} fill={i === 0 ? '#C7AE87' : '#CEB792'} />
          <path d={s.top} fill="none" stroke="#FFF7E4" strokeWidth="1.6" />
        </g>
      ))}

      {/* Portico columns (3D projected faces) */}
      {PORTICO_COLUMNS.map((c, i) => (
        <g key={`rpc-${i}`}>
          <path d={c.frontFace} fill={`url(#${uid}-colFront)`} />
          <path d={c.sideFace} fill="#BFA176" />
          {/* Plinth base and capital */}
          <path
            d={poly3([
              [c.X - 0.23, PAV_3D.yBase, PAV_3D.porticoZ - 0.22],
              [c.X + 0.23, PAV_3D.yBase, PAV_3D.porticoZ - 0.22],
              [c.X + 0.23, PAV_3D.yBase + 0.14, PAV_3D.porticoZ - 0.22],
              [c.X - 0.23, PAV_3D.yBase + 0.14, PAV_3D.porticoZ - 0.22],
            ])}
            fill="#E5D4B3"
          />
          <path
            d={poly3([
              [c.X - 0.23, PAV_3D.yColTop - 0.12, PAV_3D.porticoZ - 0.22],
              [c.X + 0.23, PAV_3D.yColTop - 0.12, PAV_3D.porticoZ - 0.22],
              [c.X + 0.23, PAV_3D.yColTop, PAV_3D.porticoZ - 0.22],
              [c.X - 0.23, PAV_3D.yColTop, PAV_3D.porticoZ - 0.22],
            ])}
            fill="#F7EDD9"
          />
        </g>
      ))}

      {/* Deep warm shadow under entablature soffit */}
      <path d={ROOF_FACES.soffit} fill="#4F371F" opacity="0.58" />

      {/* Entablature */}
      <path d={ROOF_FACES.fascia} fill={`url(#${uid}-travertine)`} />
      <path d={ROOF_FACES.fascia} fill="#F1E4CB" opacity="0.5" />
      <path d={ROOF_FACES.parapetFront} fill="#EFE2C8" />
      <path d={ROOF_FACES.roofTop} fill="#FBF3E3" />
      {/* Molding shadow line */}
      <path d={poly3([
        [PAV_3D.leftX - 0.28, PAV_3D.roofY1, PAV_3D.porticoZ - 0.42],
        [PAV_3D.rightX + 0.28, PAV_3D.roofY1, PAV_3D.porticoZ - 0.42],
        [PAV_3D.rightX + 0.28, PAV_3D.roofY1 + 0.03, PAV_3D.porticoZ - 0.42],
        [PAV_3D.leftX - 0.28, PAV_3D.roofY1 + 0.03, PAV_3D.porticoZ - 0.42],
      ])} fill="#B2936A" opacity="0.75" />

      {/* Pergola timber beams & rafters */}
      {PERGOLA.rafters.map((r, i) => (
        <path key={`rpf-${i}`} d={r.poly} fill="#9B6C42" stroke="#6E4728" strokeWidth="1" />
      ))}
      <path d={PERGOLA.outerBeamSide} fill="#855A35" />
      {PERGOLA.posts.map((p, i) => (
        <g key={`rpp-${i}`}>
          <path d={p.front} fill="#A6784C" />
          <path d={p.side} fill="#7C5432" />
        </g>
      ))}
      <path d={PERGOLA.beamOuter} fill="#B88758" />
      <path d={PERGOLA.outerBeamTop} fill="#D4A775" />

      {/* Cypress trees: painterly foliage clipped to shared silhouette */}
      {PAV_TREES.map((t, i) => (
        <g key={`cyp-${i}`}>
          <rect x={t.trunkX - 3} y={t.baseY - 24} width={6} height={26} fill="#4E3A26" />
          <path d={t.d} fill="#273E2D" />
          <g clipPath={`url(#${uid}-tree${i})`}>
            {t.clusters.map((c, j) => (
              <ellipse
                key={`cl-${j}`}
                cx={c.cx}
                cy={c.cy}
                rx={c.rx}
                ry={c.ry}
                fill={c.light > 0.36 ? '#7A9156' : c.light > 0.05 ? '#5D7848' : c.light > -0.3 ? '#3F5C3D' : '#2C4732'}
                opacity="0.86"
              />
            ))}
            {/* Sunlit left rim highlight */}
            <ellipse cx={t.base[0] - t.hwPx * 0.68} cy={(t.baseY + t.top[1]) / 2} rx={t.hwPx * 0.22} ry={(t.baseY - t.top[1]) * 0.44} fill="#9AAE68" opacity="0.36" />
          </g>
        </g>
      ))}

      {/* Perspective reflecting pool: coping + reflective water */}
      <path d={POOL.compound} fill="#E8D8BA" fillRule="evenodd" />
      <path d={POOL.outerPath} fill="none" stroke="#FFF6E1" strokeWidth="2.5" />
      <g clipPath={`url(#${uid}-poolClip)`}>
        <path d={POOL.innerPath} fill={`url(#${uid}-water)`} />
        {/* Mirrored pavilion and trees reflected vertically from far waterline */}
        <g opacity="0.36" filter={`url(#${uid}-ripple)`}>
          <g transform={`translate(0, ${waterY * 1.9}) scale(1, -0.9)`}>
            <path d={REAR_WALL_COMPOUND} fill="#EAD8B7" fillRule="evenodd" />
            {PORTICO_COLUMNS.map((c, i) => (
              <path key={`refcol-${i}`} d={c.frontFace} fill="#FAEFD7" />
            ))}
            <path d={ROOF_FACES.fascia} fill="#F6EAD2" />
            {PAV_TREES.map((t, i) => (
              <path key={`reftree-${i}`} d={t.d} fill="#254236" />
            ))}
          </g>
        </g>
        {/* Soft sky sheen */}
        <path d={POOL.innerPath} fill={`url(#${uid}-water)`} opacity="0.28" />
        {POOL_SHIMMER.map((s, i) => (
          <rect key={`shim-${i}`} x={s.x} y={s.y} width={s.w} height={1.7} rx={0.85} fill="#FFF7DF" opacity={s.opacity} />
        ))}
        <path d={POOL.innerPath} fill="none" stroke="#264852" strokeWidth="4" opacity="0.24" />
      </g>

      {/* Gentle warm atmospheric bloom from upper-left */}
      <rect width="1600" height="600" fill={`url(#${uid}-sun)`} opacity="0.45" pointerEvents="none" />
    </svg>
  );
});

/* ================================================================== */
/* PAIR 2 — COASTAL BEACON (re-centered hero tower at x=780)            */
/* ================================================================== */

const COAST = {
  horizonY: 430,
  sun: { x: 1265, y: 452 },
  towerCx: 795,
  leftCape: 'M0 400 L95 384 L205 398 L312 420 L355 430 L0 430 Z',
  rightIsland: 'M1370 427 L1450 411 L1536 416 L1600 425 L1600 431 Z',
  cliffOutline: [
    [0, 664],
    [118, 606],
    [258, 550],
    [420, 525],
    [640, 516],
    [880, 518],
    [1062, 529],
    [1152, 568],
    [1214, 632],
    [1268, 708],
    [1336, 766],
    [1384, 846],
    [1424, 924],
    [1452, 1000],
    [0, 1000],
  ] as Pt[],
  strata: [
    { pts: [[60, 616], [250, 566], [480, 548], [710, 548], [680, 570], [430, 574], [200, 602]] as Pt[], tone: 0 },
    { pts: [[200, 646], [450, 612], [760, 604], [1010, 612], [980, 638], [710, 632], [410, 654]] as Pt[], tone: 1 },
    { pts: [[0, 726], [240, 690], [540, 682], [880, 686], [1110, 704], [1070, 734], [820, 722], [470, 722], [180, 754], [0, 762]] as Pt[], tone: 0 },
    { pts: [[940, 560], [1080, 554], [1150, 586], [1180, 626], [1110, 618], [1020, 590], [930, 586]] as Pt[], tone: 2 },
    { pts: [[1040, 768], [1190, 756], [1290, 790], [1340, 838], [1260, 852], [1150, 812], [1020, 808]] as Pt[], tone: 1 },
    { pts: [[80, 828], [360, 804], [690, 816], [980, 852], [940, 890], [620, 858], [290, 868], [40, 856]] as Pt[], tone: 0 },
  ],
  tower: {
    base: { x: 717, y: 504, w: 104, h: 18 },
    body: [[727, 504], [745, 268], [793, 268], [811, 504]] as Pt[],
    gallery: { x: 731, y: 256, w: 76, h: 12 },
    lantern: { x: 747, y: 198, w: 44, h: 38 },
    dome: 'M739 198 C739 170 799 170 799 198 Z',
    finial: { x1: 769, y1: 176, x2: 769, y2: 156 },
  },
  cottage: {
    body: { x: 813, y: 480, w: 108, h: 42 },
    roof: [[805, 480], [867, 455], [929, 480]] as Pt[],
    chimney: { x: 889, y: 440, w: 12, h: 22 },
    door: { x: 853, y: 494, w: 18, h: 28 },
    windows: [
      { x: 827, y: 492, w: 14, h: 16 },
      { x: 893, y: 492, w: 14, h: 16 },
    ],
  },
  boat: {
    hull: 'M1186 664 L1254 664 L1242 678 L1198 678 Z',
    mainSail: 'M1222 592 L1249 656 L1222 656 Z',
    jibSail: 'M1216 596 L1195 658 L1216 658 Z',
    mastX: 1220,
  },
  birds: [
    { x: 1045, y: 272, s: 1 },
    { x: 1110, y: 250, s: 0.85 },
    { x: 1172, y: 292, s: 0.95 },
    { x: 1010, y: 318, s: 0.75 },
  ],
  swells: Array.from({ length: 40 }, (_, i) => {
    const rand = createPrng(900 + i * 31);
    const y = 444 + i * 13.6;
    const x = 20 + rand() * 1540;
    const w = 48 + rand() * 150;
    return { x, y, w };
  }),
};

const COAST_CLIFF_PATH = pointsToPath(COAST.cliffOutline);

// Rock fracture lines inside cliff (shared across Before/After for fine mineral detail).
const COAST_ROCK_LINES = Array.from({ length: 46 }, (_, i) => {
  const rand = createPrng(1700 + i * 13);
  const x = 30 + rand() * 1260;
  const y = 540 + rand() * 430;
  const len = 28 + rand() * 84;
  const slope = (rand() - 0.35) * 26;
  return `M${x.toFixed(1)} ${y.toFixed(1)} l${(len * 0.5).toFixed(1)} ${(slope * 0.6).toFixed(1)} l${(len * 0.5).toFixed(1)} ${(slope * 0.4 - 5).toFixed(1)}`;
});

const COAST_GLINTS = Array.from({ length: 78 }, (_, i) => {
  const rand = createPrng(1200 + i * 19);
  const t = i / 77;
  const y = 437 + t * 470;
  const spread = 14 + t * 165;
  const x = COAST.sun.x + (rand() - 0.5) * spread * 2;
  const w = 14 + t * 72 + rand() * 36;
  const centerBias = 1 - Math.min(1, Math.abs(x - COAST.sun.x) / (spread + 1));
  return { x: x - w / 2, y, w, opacity: (0.22 + centerBias * 0.62) * (1 - t * 0.4) };
});

function TowerSharedShapes({ bodyFill, shadowFill, baseFill, detailStroke }: { bodyFill: string; shadowFill?: string; baseFill: string; detailStroke: string }) {
  const t = COAST.tower;
  return (
    <g>
      <rect x={t.base.x} y={t.base.y} width={t.base.w} height={t.base.h} fill={baseFill} />
      <path d={pointsToPath(t.body)} fill={bodyFill} />
      {shadowFill ? (
        <path d="M727 504 L745 268 L761 268 L753 504 Z" fill={shadowFill} />
      ) : null}
      {[452, 404, 356, 308].map((y, i) => {
        const ratio = (y - 268) / (504 - 268);
        const leftX = 745 - ratio * 18;
        const rightX = 793 + ratio * 18;
        return <line key={`tj-${i}`} x1={leftX} y1={y} x2={rightX} y2={y} stroke={detailStroke} strokeWidth="1.4" opacity="0.35" />;
      })}
      <rect x={t.gallery.x} y={t.gallery.y} width={t.gallery.w} height={t.gallery.h} fill={baseFill} />
      <g stroke={baseFill} strokeWidth="3">
        {[735, 747, 759, 771, 783, 795, 803].map((x) => (
          <line key={`rail-${x}`} x1={x} y1={235} x2={x} y2={256} />
        ))}
        <line x1="731" y1="235" x2="807" y2="235" strokeWidth="3.5" />
      </g>
      <rect x={t.lantern.x} y={t.lantern.y} width={t.lantern.w} height={t.lantern.h} fill={bodyFill} stroke={baseFill} strokeWidth="2.4" />
      <g stroke={baseFill} strokeWidth="2.5">
        <line x1="758" y1="198" x2="758" y2="236" />
        <line x1="769" y1="198" x2="769" y2="236" />
        <line x1="780" y1="198" x2="780" y2="236" />
      </g>
      <path d={t.dome} fill={baseFill} />
      <line x1={t.finial.x1} y1={t.finial.y1} x2={t.finial.x2} y2={t.finial.y2} stroke={baseFill} strokeWidth="3.2" />
    </g>
  );
}

function CottageSharedShapes({ wallFill, roofFill, openingFill, doorFill }: { wallFill: string; roofFill: string; openingFill: string; doorFill: string }) {
  const c = COAST.cottage;
  return (
    <g>
      <rect x={c.body.x} y={c.body.y} width={c.body.w} height={c.body.h} fill={wallFill} />
      <path d={pointsToPath(c.roof)} fill={roofFill} />
      <rect x={c.chimney.x} y={c.chimney.y} width={c.chimney.w} height={c.chimney.h} fill={roofFill} />
      <rect x={c.door.x} y={c.door.y} width={c.door.w} height={c.door.h} fill={doorFill} />
      {c.windows.map((w, i) => (
        <rect key={`cw-${i}`} x={w.x} y={w.y} width={w.w} height={w.h} fill={openingFill} />
      ))}
    </g>
  );
}

const CoastBefore = memo(function CoastBefore() {
  const uid = useSvgPrefix('cstB');
  return (
    <svg
      viewBox="0 0 1600 1000"
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Flat desaturated log-curve coastal beacon seascape"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9BA6AA" />
          <stop offset="100%" stopColor="#BCC3C4" />
        </linearGradient>
        <linearGradient id={`${uid}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8B989D" />
          <stop offset="100%" stopColor="#7B898F" />
        </linearGradient>
        <clipPath id={`${uid}-cliffClip`}>
          <path d={COAST_CLIFF_PATH} />
        </clipPath>
      </defs>

      <rect width="1600" height={COAST.horizonY + 2} fill={`url(#${uid}-sky)`} />
      <circle cx={COAST.sun.x} cy={COAST.sun.y} r={64} fill="#D5DCDD" opacity="0.2" />

      <path d={COAST.leftCape} fill="#949FA3" />
      <path d={COAST.rightIsland} fill="#A1ABAE" />

      <rect x="0" y={COAST.horizonY} width="1600" height={1000 - COAST.horizonY} fill={`url(#${uid}-sea)`} />
      {COAST.swells.map((s, i) => (
        <line key={`sw-${i}`} x1={s.x} y1={s.y} x2={s.x + s.w} y2={s.y} stroke="#909DA2" strokeWidth="1.4" opacity="0.35" strokeLinecap="round" />
      ))}

      {/* Boat */}
      <g fill="#768388" stroke="#768388">
        <path d={COAST.boat.hull} stroke="none" />
        <line x1={COAST.boat.mastX} y1="664" x2={COAST.boat.mastX} y2="590" strokeWidth="2.5" />
        <path d={COAST.boat.mainSail} stroke="none" />
        <path d={COAST.boat.jibSail} stroke="none" opacity="0.8" />
      </g>

      {/* Cliff promontory */}
      <path d={COAST_CLIFF_PATH} fill="#707A7F" />
      <g clipPath={`url(#${uid}-cliffClip)`}>
        {COAST.strata.map((s, i) => (
          <path
            key={`st-${i}`}
            d={pointsToPath(s.pts)}
            fill={s.tone === 0 ? '#777F83' : s.tone === 1 ? '#6A7479' : '#7C868A'}
          />
        ))}
        {COAST_ROCK_LINES.map((d, i) => (
          <path key={`rl-${i}`} d={d} fill="none" stroke="#687277" strokeWidth="1.5" opacity="0.4" />
        ))}
      </g>

      <TowerSharedShapes bodyFill="#A4ACAE" baseFill="#909A9D" detailStroke="#8E989B" />
      <CottageSharedShapes wallFill="#9DA6A9" roofFill="#859095" openingFill="#8E989B" doorFill="#859095" />

      {/* Gulls */}
      <g fill="none" stroke="#7A868B" strokeWidth="2.4" strokeLinecap="round">
        {COAST.birds.map((b, i) => (
          <path
            key={`bd-${i}`}
            d={`M${b.x - 14 * b.s} ${b.y} Q${b.x - 6 * b.s} ${b.y - 8 * b.s} ${b.x} ${b.y} Q${b.x + 6 * b.s} ${b.y - 8 * b.s} ${b.x + 14 * b.s} ${b.y}`}
          />
        ))}
      </g>

      {/* LOG lifted black floor & desaturating milk veil */}
      <rect width="1600" height="1000" fill="#B9C2C4" opacity="0.12" />
    </svg>
  );
});

const CoastAfter = memo(function CoastAfter() {
  const uid = useSvgPrefix('cstA');
  const t = COAST.tower;
  return (
    <svg
      viewBox="0 0 1600 1000"
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Warm golden-hour amber and Prussian cerulean film-graded coastal beacon"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E3148" />
          <stop offset="34%" stopColor="#236277" />
          <stop offset="68%" stopColor="#C88B4C" />
          <stop offset="88%" stopColor="#F1B059" />
          <stop offset="100%" stopColor="#FAD17C" />
        </linearGradient>
        <radialGradient id={`${uid}-sunHalo`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE59D" stopOpacity="0.88" />
          <stop offset="32%" stopColor="#FFC660" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#FFB24C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-reflectionBand`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD98A" stopOpacity="0.46" />
          <stop offset="30%" stopColor="#F6B865" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#F6B865" stopOpacity="0" />
        </linearGradient>
        <filter id={`${uid}-bandBlur`} x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <linearGradient id={`${uid}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#CE904B" />
          <stop offset="15%" stopColor="#366975" />
          <stop offset="48%" stopColor="#194E65" />
          <stop offset="100%" stopColor="#0C2A40" />
        </linearGradient>
        <linearGradient id={`${uid}-towerCyl`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2F4E65" />
          <stop offset="34%" stopColor="#6D7E82" />
          <stop offset="68%" stopColor="#E5AC6C" />
          <stop offset="100%" stopColor="#FBD598" />
        </linearGradient>
        <linearGradient id={`${uid}-cottageWall`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#304D62" />
          <stop offset="55%" stopColor="#9E774F" />
          <stop offset="100%" stopColor="#F0B875" />
        </linearGradient>
        <radialGradient id={`${uid}-lanternGlow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFEAB0" stopOpacity="0.95" />
          <stop offset="40%" stopColor="#FFC96B" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#FFB84D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-beam`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFE093" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#FFE093" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-vignette`} cx="50%" cy="48%" r="72%">
          <stop offset="56%" stopColor="#081724" stopOpacity="0" />
          <stop offset="100%" stopColor="#081724" stopOpacity="0.44" />
        </radialGradient>
        <filter id={`${uid}-grain`} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" stitchTiles="stitch" result="noise" />
          <feColorMatrix in="noise" type="saturate" values="0" />
        </filter>
        <clipPath id={`${uid}-cliffClip`}>
          <path d={COAST_CLIFF_PATH} />
        </clipPath>
      </defs>

      <rect width="1600" height={COAST.horizonY + 2} fill={`url(#${uid}-sky)`} />
      <circle cx={COAST.sun.x} cy={COAST.sun.y} r={360} fill={`url(#${uid}-sunHalo)`} />
      <circle cx={COAST.sun.x} cy={COAST.sun.y} r={31} fill="#FFF5CC" />

      {/* Lit cirrus streaks */}
      <g fill="#F7C47B" opacity="0.3">
        <path d="M90 142 Q 250 128 420 140 Q 500 148 420 154 Q 250 158 90 152 Z" />
        <path d="M690 102 Q 880 90 1080 100 Q 1140 108 1030 114 Q 860 114 690 110 Z" />
        <path d="M1260 198 Q 1410 190 1560 200 Q 1590 208 1500 212 Q 1380 212 1260 208 Z" />
      </g>

      <path d={COAST.leftCape} fill="#714F48" opacity="0.8" />
      <path d={COAST.rightIsland} fill="#876150" opacity="0.72" />

      {/* Sea */}
      <rect x="0" y={COAST.horizonY} width="1600" height={1000 - COAST.horizonY} fill={`url(#${uid}-sea)`} />
      {/* Soft trapezoidal reflection column (blurred edges, no hard polygon seams) */}
      <path
        d={`M${COAST.sun.x - 34} ${COAST.horizonY} L${COAST.sun.x + 34} ${COAST.horizonY} L${COAST.sun.x + 175} 900 L${COAST.sun.x - 175} 900 Z`}
        fill={`url(#${uid}-reflectionBand)`}
        filter={`url(#${uid}-bandBlur)`}
      />
      {/* Subtle swell lines integrated into water tone */}
      {COAST.swells.map((s, i) => (
        <line key={`gsw-${i}`} x1={s.x} y1={s.y} x2={s.x + s.w} y2={s.y} stroke="#5E9BA3" strokeWidth="1.3" opacity="0.14" strokeLinecap="round" />
      ))}
      {COAST_GLINTS.map((g, i) => (
        <rect key={`gl-${i}`} x={g.x} y={g.y} width={g.w} height={2.6} rx={1.3} fill="#FFE49E" opacity={g.opacity} />
      ))}

      {/* Lantern halo & soft beam */}
      <circle cx="769" cy="217" r={118} fill={`url(#${uid}-lanternGlow)`} />
      <polygon points="791,204 1350,118 1350,304" fill={`url(#${uid}-beam)`} />

      {/* Sailboat */}
      <g>
        <path d="M1192 682 L1248 682 L1238 688 L1200 688 Z" fill="#F3BC68" opacity="0.35" />
        <path d={COAST.boat.hull} fill="#122538" />
        <path d={COAST.boat.hull} fill="none" stroke="#F5B865" strokeWidth="1.6" />
        <line x1={COAST.boat.mastX} y1="664" x2={COAST.boat.mastX} y2="590" stroke="#1B3044" strokeWidth="3" />
        <path d={COAST.boat.mainSail} fill="#23394D" />
        <path d="M1222 592 L1249 656 L1234 656 Z" fill="#E9AC62" opacity="0.88" />
        <path d={COAST.boat.jibSail} fill="#EAC48E" opacity="0.92" />
      </g>

      {/* Cliff promontory */}
      <path d={COAST_CLIFF_PATH} fill="#7C492D" />
      <g clipPath={`url(#${uid}-cliffClip)`}>
        <polygon points="258,550 430,524 640,516 880,518 846,572 760,622 612,654 480,668 342,610" fill="#9E5B32" />
        <polygon points="640,516 880,518 1062,529 1152,568 1080,668 960,656 820,648 846,572" fill="#D88A42" />
        <polygon points="880,518 1062,529 1152,568 1180,640 1090,636 980,630 902,578" fill="#ECA350" />
        <polygon points="1062,529 1214,632 1268,708 1180,730 1146,684 1100,618" fill="#E29548" />
        {/* Deep Prussian crevices with organic craggy outlines */}
        <polygon points="0,664 118,606 198,586 258,550 292,612 330,664 262,704 170,740 72,748 0,760" fill="#274155" />
        <polygon points="360,654 452,636 548,638 620,644 596,712 560,800 462,796 372,804 300,806 326,724" fill="#294559" />
        <polygon points="780,648 876,636 980,638 962,706 930,812 852,804 776,800 740,792 764,720" fill="#223B4F" />
        <polygon points="60,762 210,742 340,728 470,722 452,802 430,880 268,890 120,900 48,904 82,830" fill="#284355" />
        <polygon points="980,812 1104,822 1260,852 1284,912 1300,960 1160,954 1020,940 952,936 968,876" fill="#243E51" />

        {COAST.strata.map((s, i) => (
          <g key={`gst-${i}`}>
            <path
              d={pointsToPath(s.pts)}
              fill={s.tone === 0 ? '#AD6737' : s.tone === 1 ? '#D88D47' : '#F3AE5A'}
              opacity="0.86"
            />
            <path
              d={pointsToPath(s.pts.slice(0, Math.ceil(s.pts.length / 2)), false)}
              fill="none"
              stroke="#F8C67D"
              strokeWidth="2.8"
              opacity="0.72"
            />
          </g>
        ))}
        {/* Mineral fracture lines in dark umber & warm lit rims */}
        {COAST_ROCK_LINES.map((d, i) => (
          <path key={`grl-${i}`} d={d} fill="none" stroke={i % 3 === 0 ? '#F7BF72' : '#2B211C'} strokeWidth={i % 3 === 0 ? 1.2 : 1.6} opacity={i % 3 === 0 ? 0.32 : 0.38} />
        ))}
        {/* Sun rim along right-hand rock slope */}
        <polyline
          points="1062,529 1152,568 1214,632 1268,708 1336,766 1384,846 1424,924 1452,1000"
          fill="none"
          stroke="#FFD388"
          strokeWidth="5"
          opacity="0.88"
          strokeLinejoin="round"
        />
      </g>

      {/* Long cast shadows from tower & cottage pointing away from low right sun */}
      <polygon points="717,504 811,504 509,540 409,540" fill="#102538" opacity="0.5" />
      <polygon points="813,508 921,508 729,534 619,534" fill="#102538" opacity="0.42" />

      {/* Golden grass tufts */}
      <g stroke="#E9AE5A" strokeWidth="2" strokeLinecap="round" opacity="0.72">
        {Array.from({ length: 34 }, (_, i) => {
          const rand = createPrng(55 + i * 9);
          const x = 260 + rand() * 820;
          const y = 524 + rand() * 30;
          return <path key={`tuft-${i}`} d={`M${x} ${y} l-5 -12 M${x + 3} ${y} l1 -14 M${x + 6} ${y} l7 -10`} />;
        })}
      </g>

      {/* Tower with 3D gradient (no flat shadow polygon needed) */}
      <rect x={t.base.x} y={t.base.y} width={t.base.w} height={t.base.h} fill="#6B5443" />
      <rect x={t.base.x} y={t.base.y} width={t.base.w} height={4} fill="#ECB873" />
      <path d={pointsToPath(t.body)} fill={`url(#${uid}-towerCyl)`} />
      {[452, 404, 356, 308].map((y, i) => {
        const ratio = (y - 268) / (504 - 268);
        return <line key={`gtj-${i}`} x1={745 - ratio * 18} y1={y} x2={793 + ratio * 18} y2={y} stroke="#4A3A2C" strokeWidth="1.4" opacity="0.26" />;
      })}
      <rect x={t.gallery.x} y={t.gallery.y} width={t.gallery.w} height={t.gallery.h} fill="#294255" />
      <rect x={t.gallery.x} y={t.gallery.y} width={t.gallery.w} height={3} fill="#F4C079" />
      <g stroke="#233B4D" strokeWidth="3">
        {[735, 747, 759, 771, 783, 795, 803].map((x) => (
          <line key={`grail-${x}`} x1={x} y1={235} x2={x} y2={256} />
        ))}
        <line x1="731" y1="235" x2="807" y2="235" stroke="#3D5A6C" strokeWidth="3.5" />
      </g>
      <rect x={t.lantern.x} y={t.lantern.y} width={t.lantern.w} height={t.lantern.h} fill="#FFE9AE" stroke="#2A4356" strokeWidth="2.5" />
      <rect x="757" y="204" width="24" height="26" fill="#FFF8DA" />
      <g stroke="#334F63" strokeWidth="2.5">
        <line x1="758" y1="198" x2="758" y2="236" />
        <line x1="780" y1="198" x2="780" y2="236" />
      </g>
      <path d={t.dome} fill="#21394C" />
      <path d="M769 170 C783 170 795 182 799 198 L789 198 C787 184 781 176 769 170 Z" fill="#F2B46A" />
      <line x1={769} y1={176} x2={769} y2={156} stroke="#21394C" strokeWidth="3.5" />

      <CottageSharedShapes wallFill={`url(#${uid}-cottageWall)`} roofFill="#3B2922" openingFill="#FFD37F" doorFill="#2A3B48" />
      <polyline points="805,480 867,455 929,480" fill="none" stroke="#F7C077" strokeWidth="3" strokeLinejoin="round" />

      {/* Gulls */}
      <g fill="none" stroke="#FFE2A8" strokeWidth="2.4" strokeLinecap="round" opacity="0.86">
        {COAST.birds.map((b, i) => (
          <path
            key={`gbd-${i}`}
            d={`M${b.x - 14 * b.s} ${b.y} Q${b.x - 6 * b.s} ${b.y - 8 * b.s} ${b.x} ${b.y} Q${b.x + 6 * b.s} ${b.y - 8 * b.s} ${b.x + 14 * b.s} ${b.y}`}
          />
        ))}
      </g>

      <rect width="1600" height="1000" fill={`url(#${uid}-vignette)`} pointerEvents="none" />
      <rect
        width="1600"
        height="1000"
        filter={`url(#${uid}-grain)`}
        opacity="0.13"
        style={{ mixBlendMode: 'overlay' }}
        pointerEvents="none"
      />
    </svg>
  );
});

/* ================================================================== */
/* PAIR 3 — ALPINE RIDGE HOUSE                                         */
/* ================================================================== */

const RIDGE_PEAKS: Pt[] = [
  [0, 446],
  [130, 344],
  [224, 388],
  [352, 246],
  [442, 328],
  [534, 282],
  [648, 390],
  [772, 306],
  [884, 362],
  [1024, 218],
  [1146, 326],
  [1256, 284],
  [1392, 384],
  [1502, 330],
  [1600, 394],
];

const RIDGE = {
  farPoly: pointsToPath([...RIDGE_PEAKS, [1600, 690], [0, 690]]),
  snowCaps: RIDGE_PEAKS.slice(1, -1).map((peak, i) => {
    const left = RIDGE_PEAKS[i];
    const right = RIDGE_PEAKS[i + 2];
    // All vertices are convex combinations of (peak, left, right) -> strictly inside the peak face.
    const cap: Pt[] = [
      peak,
      lerpPt(peak, right, 0.3),
      lerpPt(peak, lerpPt(left, right, 0.62), 0.23),
      lerpPt(peak, lerpPt(left, right, 0.46), 0.27),
      lerpPt(peak, lerpPt(left, right, 0.34), 0.2),
      lerpPt(peak, left, 0.3),
    ];
    return pointsToPath(cap);
  }),
  facets: [
    { pts: [[352, 246], [442, 328], [390, 446], [352, 348]] as Pt[], lit: false },
    { pts: [[352, 246], [224, 388], [286, 446], [348, 344]] as Pt[], lit: true },
    { pts: [[534, 282], [648, 390], [578, 446], [532, 352]] as Pt[], lit: false },
    { pts: [[1024, 218], [1146, 326], [1074, 452], [1024, 330]] as Pt[], lit: false },
    { pts: [[1024, 218], [884, 362], [952, 452], [1020, 334]] as Pt[], lit: true },
    { pts: [[1256, 284], [1392, 384], [1310, 448], [1254, 350]] as Pt[], lit: false },
  ],
  midRidge: pointsToPath([
    [0, 532],
    [190, 468],
    [360, 516],
    [570, 444],
    [800, 504],
    [990, 458],
    [1190, 516],
    [1400, 466],
    [1600, 522],
    [1600, 730],
    [0, 730],
  ]),
  meadow: pointsToPath([
    [0, 702],
    [200, 670],
    [380, 652],
    [620, 646],
    [980, 646],
    [1240, 652],
    [1430, 680],
    [1600, 708],
    [1600, 1000],
    [0, 1000],
  ]),
  trees: [
    { cx: 92, baseY: 720, h: 282, hw: 54 },
    { cx: 152, baseY: 696, h: 336, hw: 64 },
    { cx: 218, baseY: 682, h: 248, hw: 48 },
    { cx: 278, baseY: 668, h: 204, hw: 40 },
    { cx: 1332, baseY: 668, h: 238, hw: 46 },
    { cx: 1396, baseY: 680, h: 324, hw: 62 },
    { cx: 1458, baseY: 692, h: 272, hw: 52 },
    { cx: 1526, baseY: 708, h: 360, hw: 66 },
    { cx: 322, baseY: 654, h: 124, hw: 26 },
    { cx: 1272, baseY: 654, h: 120, hw: 25 },
  ],
  house: {
    plinth: { x: 384, y: 644, w: 832, h: 18 },
    deck: { x: 276, y: 644, w: 1048, h: 13 },
    leftCedar: { x: 396, y: 452, w: 192, h: 192 },
    rightCedar: { x: 1052, y: 452, w: 164, h: 192 },
    glass: { x: 588, y: 456, w: 464, h: 188 },
    mullionXs: Array.from({ length: 7 }, (_, i) => 588 + i * (464 / 6)),
    roof: { x: 344, y: 430, w: 912, h: 22 },
    chimney: { x: 1096, y: 386, w: 46, h: 66 },
    chimneyCap: { x: 1090, y: 380, w: 58, h: 8 },
  },
  furniture: {
    tableTop: { x: 666, y: 576, w: 176, h: 9 },
    tableLegs: [
      { x: 678, y: 585, w: 8, h: 59 },
      { x: 822, y: 585, w: 8, h: 59 },
    ],
    chairs: [
      { x: 692, y: 592, w: 26, h: 52 },
      { x: 738, y: 592, w: 26, h: 52 },
      { x: 784, y: 592, w: 26, h: 52 },
    ],
    sofaBack: { x: 866, y: 574, w: 118, h: 28 },
    sofaSeat: { x: 862, y: 598, w: 126, h: 28 },
    pendantCords: [714, 794],
    pendantBar: { x: 686, y: 496, w: 136, h: 8 },
    floorLampStem: { x1: 1012, y1: 532, x2: 1012, y2: 644 },
    floorLampShade: [[992, 532], [1000, 512], [1024, 512], [1032, 532]] as Pt[],
  },
  railingXs: [284, 322, 360, 1224, 1254, 1284, 1314],
  boulders: [
    { cx: 176, cy: 796, rx: 72, ry: 26 },
    { cx: 376, cy: 868, rx: 54, ry: 21 },
    { cx: 1198, cy: 836, rx: 80, ry: 27 },
    { cx: 1372, cy: 772, rx: 48, ry: 18 },
    { cx: 860, cy: 920, rx: 66, ry: 20 },
  ],
};

const RIDGE_TREE_PATHS = RIDGE.trees.map((t, i) => coniferOutline(t.cx, t.baseY, t.h, t.hw, i * 5.1 + 2));
const RIDGE_STARS = Array.from({ length: 120 }, (_, i) => {
  const rand = createPrng(3100 + i * 23);
  return {
    x: 18 + rand() * 1564,
    y: 14 + rand() * 440,
    r: 0.9 + rand() * 1.45,
    opacity: 0.35 + rand() * 0.62,
    flare: rand() > 0.93,
  };
});

function HouseFurniture({ fill }: { fill: string }) {
  const f = RIDGE.furniture;
  return (
    <g fill={fill}>
      <rect x={f.tableTop.x} y={f.tableTop.y} width={f.tableTop.w} height={f.tableTop.h} />
      {f.tableLegs.map((leg, i) => (
        <rect key={`leg-${i}`} x={leg.x} y={leg.y} width={leg.w} height={leg.h} />
      ))}
      {f.chairs.map((chair, i) => (
        <g key={`chair-${i}`}>
          <rect x={chair.x} y={chair.y} width={chair.w} height={chair.h * 0.65} rx={2} />
          <rect x={chair.x} y={chair.y + chair.h * 0.62} width={chair.w} height={5} />
          <rect x={chair.x + 3} y={chair.y + chair.h * 0.72} width={4} height={chair.h * 0.28} />
          <rect x={chair.x + chair.w - 7} y={chair.y + chair.h * 0.72} width={4} height={chair.h * 0.28} />
        </g>
      ))}
      <rect x={f.sofaBack.x} y={f.sofaBack.y} width={f.sofaBack.w} height={f.sofaBack.h} rx={6} />
      <rect x={f.sofaSeat.x} y={f.sofaSeat.y} width={f.sofaSeat.w} height={f.sofaSeat.h} rx={5} />
      <rect x={f.floorLampStem.x1 - 1.5} y={f.floorLampStem.y1} width={3} height={f.floorLampStem.y2 - f.floorLampStem.y1} />
    </g>
  );
}

const RidgeBefore = memo(function RidgeBefore() {
  const uid = useSvgPrefix('rdgB');
  const h = RIDGE.house;
  return (
    <svg
      viewBox="0 0 1600 1000"
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Midday alpine cedar-and-glass ridge house under clear azure sky"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2B7FCE" />
          <stop offset="58%" stopColor="#74B5EA" />
          <stop offset="100%" stopColor="#C3E2F7" />
        </linearGradient>
        <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8DC6EE" stopOpacity="0.76" />
          <stop offset="55%" stopColor="#6BA7D4" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#4C82AA" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={`${uid}-farMtn`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#86A6C7" />
          <stop offset="75%" stopColor="#A6C1DC" />
          <stop offset="100%" stopColor="#C4D9EC" />
        </linearGradient>
        <linearGradient id={`${uid}-meadow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#819C53" />
          <stop offset="45%" stopColor="#6B8848" />
          <stop offset="100%" stopColor="#4D6833" />
        </linearGradient>
        <clipPath id={`${uid}-glassClip`}>
          <rect x={h.glass.x} y={h.glass.y} width={h.glass.w} height={h.glass.h} />
        </clipPath>
      </defs>

      <rect width="1600" height="700" fill={`url(#${uid}-sky)`} />

      {/* Soft natural cumulus puffs */}
      <g fill="#FFFFFF" opacity="0.88">
        <path d="M142 178 C142 164 158 156 174 158 C182 138 210 132 226 144 C240 124 282 126 292 148 C316 144 338 158 336 178 Z" />
        <path d="M1148 146 C1148 134 1162 126 1178 128 C1188 108 1224 106 1234 122 C1250 104 1288 110 1294 130 C1316 128 1332 138 1330 148 Z" opacity="0.82" />
        <path d="M610 118 C616 108 632 104 646 108 C658 96 682 98 688 110 C704 108 714 114 712 120 L612 120 Z" opacity="0.65" />
      </g>

      {/* Far alpine peaks + facets + fitted snow caps */}
      <path d={RIDGE.farPoly} fill={`url(#${uid}-farMtn)`} />
      {RIDGE.facets.map((f, i) => (
        <path key={`fac-${i}`} d={pointsToPath(f.pts)} fill={f.lit ? '#B4CCE3' : '#6C8EB3'} opacity={f.lit ? 0.5 : 0.46} />
      ))}
      {RIDGE.snowCaps.map((d, i) => (
        <path key={`snow-${i}`} d={d} fill="#F7FBFF" />
      ))}

      {/* Mid ridge */}
      <path d={RIDGE.midRidge} fill="#628275" />
      <path d={RIDGE.midRidge} fill="#4C6E63" opacity="0.32" transform="translate(14 12)" />

      {/* Meadow */}
      <path d={RIDGE.meadow} fill={`url(#${uid}-meadow)`} />
      <path d="M0 738 C 320 704 680 700 1020 708 C 1280 714 1460 736 1600 754" fill="none" stroke="#98B464" strokeWidth="4" opacity="0.45" />

      {[RIDGE_TREE_PATHS[8], RIDGE_TREE_PATHS[9]].map((d, i) => (
        <path key={`bt-${i}`} d={d} fill="#4A6944" />
      ))}

      <ellipse cx="822" cy="664" rx="520" ry="18" fill="#2D4424" opacity="0.34" />

      {/* Stone plinth */}
      <rect x={h.plinth.x} y={h.plinth.y} width={h.plinth.w} height={h.plinth.h} fill="#9C9A92" />
      <line x1={h.plinth.x} y1={h.plinth.y + 6} x2={h.plinth.x + h.plinth.w} y2={h.plinth.y + 6} stroke="#7E7D76" strokeWidth="1.5" />

      {/* Interior behind glazing */}
      <rect x={h.glass.x} y={h.glass.y} width={h.glass.w} height={h.glass.h} fill="#6E675C" />
      <rect x={h.glass.x} y={h.glass.y} width={h.glass.w} height={24} fill="#8A6342" />
      <HouseFurniture fill="#4A443C" />
      <g stroke="#4A443C" strokeWidth="2">
        {RIDGE.furniture.pendantCords.map((cx) => (
          <line key={`dpc-${cx}`} x1={cx} y1="452" x2={cx} y2="496" />
        ))}
      </g>
      <rect x={RIDGE.furniture.pendantBar.x} y={RIDGE.furniture.pendantBar.y} width={RIDGE.furniture.pendantBar.w} height={RIDGE.furniture.pendantBar.h} fill="#3F3830" />
      <path d={pointsToPath(RIDGE.furniture.floorLampShade)} fill="#574E43" />

      <g clipPath={`url(#${uid}-glassClip)`}>
        <rect x={h.glass.x} y={h.glass.y} width={h.glass.w} height={h.glass.h} fill={`url(#${uid}-glass)`} />
        <polygon points="600,456 708,456 596,644 588,644" fill="#E6F3FC" opacity="0.34" />
        <polygon points="738,456 776,456 664,644 626,644" fill="#E6F3FC" opacity="0.24" />
        <polygon points="916,456 1006,456 894,644 804,644" fill="#E6F3FC" opacity="0.3" />
      </g>

      {/* Cedar cladding */}
      {[h.leftCedar, h.rightCedar].map((wall, index) => (
        <g key={`ced-${index}`}>
          <rect x={wall.x} y={wall.y} width={wall.w} height={wall.h} fill={index === 0 ? '#B9804E' : '#9D683D'} />
          {Array.from({ length: Math.floor(wall.w / 14) }, (_, i) => wall.x + i * 14).map((sx) => (
            <g key={`slat-${sx}`}>
              <line x1={sx} y1={wall.y} x2={sx} y2={wall.y + wall.h} stroke="#7B4F2B" strokeWidth="2" opacity="0.62" />
              <line x1={sx + 2} y1={wall.y} x2={sx + 2} y2={wall.y + wall.h} stroke="#D49A65" strokeWidth="1" opacity="0.38" />
            </g>
          ))}
          <rect x={wall.x} y={wall.y} width={wall.w} height={26} fill="#3B2514" opacity="0.36" />
          <rect x={wall.x} y={wall.y} width={wall.w} height={wall.h} fill="#1F3342" opacity={index === 1 ? 0.18 : 0.05} />
        </g>
      ))}
      <rect x={h.leftCedar.x - 2} y={h.leftCedar.y} width={2} height={h.leftCedar.h} fill="#20262A" />
      <rect x={h.rightCedar.x} y={h.rightCedar.y} width={3} height={h.rightCedar.h} fill="#20262A" />

      {/* Roof & chimney */}
      <rect x={h.roof.x} y={h.roof.y} width={h.roof.w} height={h.roof.h} fill="#22282C" />
      <rect x={h.roof.x} y={h.roof.y} width={h.roof.w} height={3} fill="#3A4248" />
      <rect x={h.roof.x} y={h.roof.y + h.roof.h - 5} width={h.roof.w} height={5} fill="#6E4B2E" />
      <rect x={h.chimney.x} y={h.chimney.y} width={h.chimney.w} height={h.chimney.h} fill="#8E8D88" />
      <rect x={h.chimneyCap.x} y={h.chimneyCap.y} width={h.chimneyCap.w} height={h.chimneyCap.h} fill="#5E6060" />
      {h.mullionXs.map((mx, i) => (
        <rect key={`bmul-${i}`} x={mx - 2.5} y={h.glass.y} width={5} height={h.glass.h} fill="#23292D" />
      ))}

      {/* Timber deck */}
      <rect x={h.deck.x} y={h.deck.y} width={h.deck.w} height={h.deck.h} fill="#C38E5B" />
      <rect x={h.deck.x} y={h.deck.y} width={h.deck.w} height={3} fill="#E2B07A" />
      {Array.from({ length: 26 }, (_, i) => h.deck.x + 12 + i * 40).map((dx) => (
        <line key={`dk-${dx}`} x1={dx} y1={h.deck.y} x2={dx} y2={h.deck.y + h.deck.h} stroke="#8E6036" strokeWidth="1.4" opacity="0.6" />
      ))}

      <rect x="276" y="596" width="100" height="48" fill="#CBE8FA" opacity="0.22" />
      <rect x="1220" y="596" width="100" height="48" fill="#CBE8FA" opacity="0.22" />
      <g stroke="#343C40" strokeWidth="3">
        {RIDGE.railingXs.map((rx) => (
          <line key={`rl-${rx}`} x1={rx} y1="595" x2={rx} y2="644" />
        ))}
        <line x1="276" y1="594" x2="376" y2="594" strokeWidth="3.5" />
        <line x1="1220" y1="594" x2="1320" y2="594" strokeWidth="3.5" />
      </g>

      {/* Boulders */}
      {RIDGE.boulders.map((b, i) => (
        <g key={`bld-${i}`}>
          <ellipse cx={b.cx + 12} cy={b.cy + b.ry * 0.65} rx={b.rx * 0.95} ry={b.ry * 0.35} fill="#334A28" opacity="0.32" />
          <path
            d={`M${b.cx - b.rx} ${b.cy + b.ry * 0.5} Q${b.cx - b.rx * 0.8} ${b.cy - b.ry} ${b.cx} ${b.cy - b.ry} Q${b.cx + b.rx * 0.9} ${b.cy - b.ry * 0.8} ${b.cx + b.rx} ${b.cy + b.ry * 0.5} Z`}
            fill="#9AA1A4"
          />
          <path
            d={`M${b.cx - b.rx * 0.75} ${b.cy - b.ry * 0.35} Q${b.cx - b.rx * 0.4} ${b.cy - b.ry} ${b.cx + b.rx * 0.3} ${b.cy - b.ry * 0.85} Q${b.cx - b.rx * 0.1} ${b.cy - b.ry * 0.2} ${b.cx - b.rx * 0.75} ${b.cy - b.ry * 0.35} Z`}
            fill="#CBD1D4"
            opacity="0.8"
          />
        </g>
      ))}

      {/* Alpine conifers with clipped foliage shading */}
      {RIDGE_TREE_PATHS.slice(0, 8).map((d, i) => (
        <g key={`rt-${i}`}>
          <path d={d} fill={i % 2 === 0 ? '#2D5034' : '#3A5F3C'} />
          <clipPath id={`${uid}-treeclip${i}`}>
            <path d={d} />
          </clipPath>
          <g clipPath={`url(#${uid}-treeclip${i})`}>
            <ellipse cx={RIDGE.trees[i].cx - RIDGE.trees[i].hw * 0.48} cy={RIDGE.trees[i].baseY - RIDGE.trees[i].h * 0.45} rx={RIDGE.trees[i].hw * 0.55} ry={RIDGE.trees[i].h * 0.52} fill="#51764A" opacity="0.65" />
            <ellipse cx={RIDGE.trees[i].cx + RIDGE.trees[i].hw * 0.55} cy={RIDGE.trees[i].baseY - RIDGE.trees[i].h * 0.42} rx={RIDGE.trees[i].hw * 0.55} ry={RIDGE.trees[i].h * 0.5} fill="#23432A" opacity="0.55" />
          </g>
        </g>
      ))}
    </svg>
  );
});

const RidgeAfter = memo(function RidgeAfter() {
  const uid = useSvgPrefix('rdgA');
  const h = RIDGE.house;
  return (
    <svg
      viewBox="0 0 1600 1000"
      className="block h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Blue-hour indigo alpine elevation with glowing tungsten interiors and starlight"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0B152E" />
          <stop offset="36%" stopColor="#17264E" />
          <stop offset="66%" stopColor="#2E4475" />
          <stop offset="85%" stopColor="#5B6791" />
          <stop offset="94%" stopColor="#9C8695" />
          <stop offset="100%" stopColor="#CA9578" />
        </linearGradient>
        <linearGradient id={`${uid}-interior`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E99A43" />
          <stop offset="34%" stopColor="#FFD27C" />
          <stop offset="100%" stopColor="#F2A348" />
        </linearGradient>
        <radialGradient id={`${uid}-roomGlow`} cx="42%" cy="38%" r="68%">
          <stop offset="0%" stopColor="#FFF2C4" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#F8A948" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-pendantCone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF2C2" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#FFCE74" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`${uid}-spill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFB75C" stopOpacity="0.56" />
          <stop offset="45%" stopColor="#F59E3D" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#F59E3D" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-ambience`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFB15B" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#FFB15B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-lampHalo`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE9AE" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#FFB54E" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-moonGlow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C9D8FF" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#C9D8FF" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1600" height="700" fill={`url(#${uid}-sky)`} />

      <g fill="#EEF3FF">
        {RIDGE_STARS.map((s, i) => (
          <g key={`star-${i}`}>
            <circle cx={s.x} cy={s.y} r={s.r} opacity={s.opacity} />
            {s.flare ? (
              <path d={`M${s.x - 6} ${s.y} H${s.x + 6} M${s.x} ${s.y - 6} V${s.y + 6}`} stroke="#EEF3FF" strokeWidth="0.8" opacity={s.opacity * 0.7} />
            ) : null}
          </g>
        ))}
      </g>

      <circle cx="1268" cy="142" r="94" fill={`url(#${uid}-moonGlow)`} />
      <path d="M1262 116 A27 27 0 1 0 1290 158 A22 22 0 1 1 1262 116 Z" fill="#F3F6FF" opacity="0.95" />

      <path d={RIDGE.farPoly} fill="#263963" />
      {RIDGE.facets.map((f, i) => (
        <path key={`nfac-${i}`} d={pointsToPath(f.pts)} fill={f.lit ? '#38507F' : '#1F3057'} opacity="0.65" />
      ))}
      {RIDGE.snowCaps.map((d, i) => (
        <path key={`nsnow-${i}`} d={d} fill="#7D94C2" opacity="0.42" />
      ))}

      <path d={RIDGE.midRidge} fill="#1A284A" />
      <path d={RIDGE.meadow} fill="#111C35" />
      <path d="M0 738 C 320 704 680 700 1020 708 C 1280 714 1460 736 1600 754" fill="none" stroke="#213154" strokeWidth="3" opacity="0.55" />

      {[RIDGE_TREE_PATHS[8], RIDGE_TREE_PATHS[9]].map((d, i) => (
        <path key={`nbt-${i}`} d={d} fill="#0E1830" />
      ))}

      <ellipse cx="820" cy="600" rx="560" ry="320" fill={`url(#${uid}-ambience)`} />

      <rect x={h.plinth.x} y={h.plinth.y} width={h.plinth.w} height={h.plinth.h} fill="#292C3A" />
      <line x1={h.plinth.x} y1={h.plinth.y} x2={h.plinth.x + h.plinth.w} y2={h.plinth.y} stroke="#5C6278" strokeWidth="2" />

      {/* Tungsten interior */}
      <rect x={h.glass.x} y={h.glass.y} width={h.glass.w} height={h.glass.h} fill={`url(#${uid}-interior)`} />
      <rect x={h.glass.x} y={h.glass.y} width={h.glass.w} height={24} fill="#B86E32" />
      <rect x={h.glass.x} y={h.glass.y} width={h.glass.w} height={h.glass.h} fill={`url(#${uid}-roomGlow)`} />
      <polygon
        points={`${RIDGE.furniture.pendantBar.x},504 ${RIDGE.furniture.pendantBar.x + RIDGE.furniture.pendantBar.w},504 876,644 632,644`}
        fill={`url(#${uid}-pendantCone)`}
      />

      <HouseFurniture fill="#5C3015" />
      <path d={pointsToPath(RIDGE.furniture.floorLampShade)} fill="#FFE8AC" />
      <circle cx="1012" cy="524" r="46" fill={`url(#${uid}-lampHalo)`} />

      <g stroke="#6B3C1B" strokeWidth="2">
        {RIDGE.furniture.pendantCords.map((cx) => (
          <line key={`pc-${cx}`} x1={cx} y1="452" x2={cx} y2="496" />
        ))}
      </g>
      <rect x={RIDGE.furniture.pendantBar.x} y={RIDGE.furniture.pendantBar.y} width={RIDGE.furniture.pendantBar.w} height={RIDGE.furniture.pendantBar.h} rx={2} fill="#FFF6D6" />

      {/* Cedar in blue-hour shade */}
      {[h.leftCedar, h.rightCedar].map((wall, index) => (
        <g key={`nced-${index}`}>
          <rect x={wall.x} y={wall.y} width={wall.w} height={wall.h} fill={index === 0 ? '#3D3140' : '#4B383E'} />
          {Array.from({ length: Math.floor(wall.w / 14) }, (_, i) => wall.x + i * 14).map((sx) => (
            <line key={`nslat-${sx}`} x1={sx} y1={wall.y} x2={sx} y2={wall.y + wall.h} stroke="#251F2B" strokeWidth="2" opacity="0.68" />
          ))}
          <rect x={index === 0 ? wall.x + wall.w - 30 : wall.x} y={wall.y} width={30} height={wall.h} fill="#E58C3D" opacity="0.28" />
          <rect x={wall.x} y={wall.y} width={wall.w} height={22} fill="#101728" opacity="0.42" />
        </g>
      ))}

      {h.mullionXs.map((mx, i) => (
        <rect key={`nmul-${i}`} x={mx - 2.5} y={h.glass.y} width={5} height={h.glass.h} fill="#1B1D26" />
      ))}
      <rect x={h.glass.x} y={h.glass.y} width={h.glass.w} height={4} fill="#181A22" />
      <rect x={h.glass.x} y={h.glass.y + h.glass.h - 5} width={h.glass.w} height={5} fill="#181A22" />

      <rect x={h.roof.x} y={h.roof.y} width={h.roof.w} height={h.roof.h} fill="#151B2D" />
      <rect x={h.roof.x} y={h.roof.y} width={h.roof.w} height={2} fill="#5C6B8E" opacity="0.8" />
      <rect x={h.roof.x + 44} y={h.roof.y + h.roof.h - 4} width={h.roof.w - 88} height={4} fill="#C57A3C" opacity="0.65" />
      <rect x={h.chimney.x} y={h.chimney.y} width={h.chimney.w} height={h.chimney.h} fill="#232B42" />
      <rect x={h.chimney.x + h.chimney.w - 8} y={h.chimney.y} width={8} height={h.chimney.h} fill="#3D4B70" />
      <rect x={h.chimneyCap.x} y={h.chimneyCap.y} width={h.chimneyCap.w} height={h.chimneyCap.h} fill="#171E31" />

      <rect x={h.deck.x} y={h.deck.y} width={h.deck.w} height={h.deck.h} fill="#4B3540" />
      <rect x={h.deck.x} y={h.deck.y} width={h.deck.w} height={3} fill="#8E6249" />

      <g style={{ mixBlendMode: 'screen' }}>
        <polygon points="592,644 1048,644 1160,790 470,790" fill={`url(#${uid}-spill)`} />
        <polygon points="622,644 1018,644 1070,700 576,700" fill="#FFC46E" opacity="0.22" />
      </g>
      {h.mullionXs.slice(1, -1).map((mx, i) => {
        const spread = (mx - 820) * 0.32;
        return (
          <polygon
            key={`msp-${i}`}
            points={`${mx - 3},644 ${mx + 3},644 ${mx + spread + 9},784 ${mx + spread - 9},784`}
            fill="#161A2C"
            opacity="0.34"
          />
        );
      })}

      <rect x="1220" y="596" width="100" height="48" fill="#FFB963" opacity="0.12" />
      <g stroke="#1A2134" strokeWidth="3">
        {RIDGE.railingXs.map((rx) => (
          <line key={`nrl-${rx}`} x1={rx} y1="595" x2={rx} y2="644" />
        ))}
        <line x1="276" y1="594" x2="376" y2="594" strokeWidth="3.5" />
        <line x1="1220" y1="594" x2="1320" y2="594" stroke="#3E4762" strokeWidth="3.5" />
      </g>
      <line x1="1220" y1="593" x2="1320" y2="593" stroke="#F2A65A" strokeWidth="1.5" opacity="0.65" />

      {RIDGE.boulders.map((b, i) => (
        <g key={`nbld-${i}`}>
          <path
            d={`M${b.cx - b.rx} ${b.cy + b.ry * 0.5} Q${b.cx - b.rx * 0.8} ${b.cy - b.ry} ${b.cx} ${b.cy - b.ry} Q${b.cx + b.rx * 0.9} ${b.cy - b.ry * 0.8} ${b.cx + b.rx} ${b.cy + b.ry * 0.5} Z`}
            fill="#1A2540"
          />
          <path
            d={`M${b.cx - b.rx * 0.6} ${b.cy - b.ry * 0.55} Q${b.cx - b.rx * 0.2} ${b.cy - b.ry} ${b.cx + b.rx * 0.45} ${b.cy - b.ry * 0.78}`}
            fill="none"
            stroke="#4E6292"
            strokeWidth="2.4"
            opacity="0.65"
          />
        </g>
      ))}

      {RIDGE_TREE_PATHS.slice(0, 8).map((d, i) => (
        <path key={`nrt-${i}`} d={d} fill={i % 2 === 0 ? '#0B1428' : '#101B33'} />
      ))}
    </svg>
  );
});

/* ------------------------------------------------------------------ */
/* Layer lookup + public exports                                       */
/* ------------------------------------------------------------------ */

const PLATE_COMPONENTS: Record<PlateId, { before: ComponentType; after: ComponentType }> = {
  pavilion: { before: PavilionBefore, after: PavilionAfter },
  beacon: { before: CoastBefore, after: CoastAfter },
  ridge: { before: RidgeBefore, after: RidgeAfter },
};

export function PlateArtwork({ plate, side }: { plate: PlateId; side: 'before' | 'after' }) {
  const Pair = PLATE_COMPONENTS[plate];
  const Art = side === 'before' ? Pair.before : Pair.after;
  return (
    <div className="h-full w-full" aria-hidden="true">
      <Art />
    </div>
  );
}
