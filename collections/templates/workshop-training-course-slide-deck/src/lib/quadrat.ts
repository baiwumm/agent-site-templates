export type SamplingMethod = 'random' | 'grid' | 'edge';

export const PLOT_SIZE_METERS = 20;
export const TOTAL_CELLS = PLOT_SIZE_METERS * PLOT_SIZE_METERS; // 400 one-square-metre cells
export const MAX_QUADRATS = 24;

export interface MeadowCluster {
  id: number;
  x: number;
  y: number;
  species: 'daisy' | 'clover' | 'tussock';
  size: number;
}

export interface SampledQuadrat {
  x: number;
  y: number;
  daisies: number;
}

export interface QuadratSurveyResult {
  method: SamplingMethod;
  count: number;
  quadrats: SampledQuadrat[];
  mean: number;
  trueMean: number;
  moe: number;
  ciLow: number;
  ciHigh: number;
  bias: number;
  biasPercent: number;
  coversTrueMean: boolean;
  areaSampledPercent: number;
  scaleMax: number;
  methodNote: string;
  classroomTakeaway: string;
}

/** Deterministic 32-bit PRNG so every render produces the exact same simulated meadow. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Centreline of the trampled footpath crossing the lower-left corner of the plot. */
export function pathCenterY(x: number): number {
  return 1.5 + 1.35 * Math.sin(x * 0.34) + x * 0.16;
}

export function distanceToPath(x: number, y: number): number {
  return Math.abs(y - pathCenterY(x)) * 0.92;
}

/** True meadow density field (flowers per m²) before sampling noise. */
function meadowDensity(x: number, y: number): number {
  const cx = x + 0.5;
  const cy = y + 0.5;
  const dist = distanceToPath(cx, cy);
  // Trampling near the footpath suppresses daisies; interior meadow is richer.
  const trampleFactor = dist < 1.2 ? 0.16 : dist < 2.6 ? 0.48 : 1;
  const patches =
    1.15 +
    0.62 * Math.sin(cx * 0.36 + 0.7) * Math.cos(cy * 0.31 - 0.4) +
    0.55 * Math.exp(-((cx - 14.5) ** 2 + (cy - 14) ** 2) / 26) +
    0.42 * Math.exp(-((cx - 7) ** 2 + (cy - 11.5) ** 2) / 18);
  return Math.max(0.12, 2.25 * trampleFactor * patches);
}

function buildDaisyGrid(): number[] {
  const rand = mulberry32(0x5eed2026);
  const cells: number[] = [];
  for (let gy = 0; gy < PLOT_SIZE_METERS; gy += 1) {
    for (let gx = 0; gx < PLOT_SIZE_METERS; gx += 1) {
      const lambda = meadowDensity(gx, gy);
      // Knuth Poisson draw — fixed seed, integer counts per 1 m² cell.
      const limit = Math.exp(-lambda);
      let k = 0;
      let p = 1;
      do {
        k += 1;
        p *= rand();
      } while (p > limit && k < 24);
      cells.push(k - 1);
    }
  }
  return cells;
}

export const DAISY_CELLS: readonly number[] = buildDaisyGrid();

export const TRUE_DAISY_TOTAL: number = DAISY_CELLS.reduce((sum, value) => sum + value, 0);
export const TRUE_DAISY_MEAN: number = TRUE_DAISY_TOTAL / TOTAL_CELLS;
export const SCALE_MAX: number = Math.ceil(TRUE_DAISY_MEAN * 1.85);

/** ~64 botanical cluster markers drawn on the meadow map. */
export const MEADOW_CLUSTERS: readonly MeadowCluster[] = (() => {
  const rand = mulberry32(0xc10f2026);
  const clusters: MeadowCluster[] = [];
  for (let i = 0; i < 64; i += 1) {
    const x = 0.8 + rand() * 18.4;
    const y = 0.8 + rand() * 18.4;
    const dist = distanceToPath(x, y);
    const r = rand();
    let species: MeadowCluster['species'] = 'clover';
    if (r < 0.44 && dist > 1.6) species = 'daisy';
    else if (r > 0.78 || dist <= 1.6) species = 'tussock';
    clusters.push({
      id: i + 1,
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      species,
      size: Number((0.75 + rand() * 0.55).toFixed(2)),
    });
  }
  return clusters;
})();

function buildCandidates(method: SamplingMethod): Array<{ x: number; y: number }> {
  if (method === 'grid') {
    // 5 x 5 regular lattice on a 4 m spacing (offset 2 m from the plot corner), visited in a
    // fixed balanced permutation so prefixes of any size stay spatially spread across the meadow.
    const lattice: Array<{ x: number; y: number }> = [];
    for (let row = 0; row < 5; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        lattice.push({ x: 2 + col * 4, y: 2 + row * 4 });
      }
    }
    const perm = [13, 21, 11, 2, 9, 10, 6, 0, 24, 4, 17, 23, 1, 14, 19, 22, 5, 18, 12, 3, 15, 7, 20, 8];
    return perm.map((index) => lattice[index]);
  }

  const rand = mulberry32(method === 'random' ? 1920 : 0xed9e05);
  const seen = new Set<string>();
  const out: Array<{ x: number; y: number }> = [];

  if (method === 'edge') {
    // Candidate 1 m x 1 m cells sitting on or immediately beside the trampled footpath.
    const edgeCells: Array<{ x: number; y: number }> = [];
    for (let gx = 0; gx < PLOT_SIZE_METERS; gx += 1) {
      for (let gy = 0; gy < 9; gy += 1) {
        const dist = distanceToPath(gx + 0.5, gy + 0.5);
        if (dist <= 1.85) edgeCells.push({ x: gx, y: gy });
      }
    }
    for (let i = edgeCells.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [edgeCells[i], edgeCells[j]] = [edgeCells[j], edgeCells[i]];
    }
    return edgeCells.slice(0, MAX_QUADRATS);
  }

  while (out.length < MAX_QUADRATS) {
    const x = Math.floor(rand() * PLOT_SIZE_METERS);
    const y = Math.floor(rand() * PLOT_SIZE_METERS);
    const key = `${x},${y}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push({ x, y });
    }
  }
  return out;
}

const CANDIDATES: Record<SamplingMethod, Array<{ x: number; y: number }>> = {
  random: buildCandidates('random'),
  grid: buildCandidates('grid'),
  edge: buildCandidates('edge'),
};

export const SAMPLING_METHOD_LABELS: Record<SamplingMethod, string> = {
  random: 'Random points',
  grid: 'Systematic grid',
  edge: 'Path-edge biased',
};

const METHOD_NOTES: Record<SamplingMethod, string> = {
  random:
    'Every 1 m × 1 m position in the 20 m × 20 m plot has an equal chance of selection. Spread comes from chance, so extra quadrats steadily tighten the interval around the true meadow.',
  grid:
    'Quadrats sit on a fixed 4 m × 4 m lattice visited in a balanced order. Even small samples cover all corners of the plot, smoothing out local patchiness without favouring any edge.',
  edge:
    'Every quadrat is dropped within reach of the footpath. Trampled soil along the path carries far fewer oxeye daisies than the open meadow, so every sample shares the same location bias.',
};

export function computeQuadratSurvey(method: SamplingMethod, rawCount: number): QuadratSurveyResult {
  const count = Math.min(MAX_QUADRATS, Math.max(2, Math.round(rawCount)));
  const positions = CANDIDATES[method].slice(0, count);
  const quadrats: SampledQuadrat[] = positions.map(({ x, y }) => ({
    x,
    y,
    daisies: DAISY_CELLS[y * PLOT_SIZE_METERS + x] ?? 0,
  }));

  const sum = quadrats.reduce((acc, q) => acc + q.daisies, 0);
  const mean = sum / count;
  const variance =
    count > 1
      ? quadrats.reduce((acc, q) => acc + (q.daisies - mean) ** 2, 0) / (count - 1)
      : 0;
  const standardError = Math.sqrt(variance / count);
  const moe = 1.96 * standardError;
  const ciLow = Math.max(0, mean - moe);
  const ciHigh = mean + moe;
  const bias = mean - TRUE_DAISY_MEAN;
  const biasPercent = TRUE_DAISY_MEAN > 0 ? (bias / TRUE_DAISY_MEAN) * 100 : 0;
  const coversTrueMean = TRUE_DAISY_MEAN >= ciLow && TRUE_DAISY_MEAN <= ciHigh;
  const areaSampledPercent = (count / TOTAL_CELLS) * 100;

  let classroomTakeaway: string;
  if (method === 'edge') {
    classroomTakeaway = coversTrueMean
      ? 'Even here the interval brushes the true mean, but the centre of your estimate is dragged down toward the trampled path. Sampling more trampled squares will not fix a biased method.'
      : 'Narrow whisker, wrong answer: the true meadow mean lies outside your 95% interval because every quadrat came from trampled ground. Adding more edge quadrats tightens the whisker without removing bias.';
  } else if (coversTrueMean) {
    classroomTakeaway = `True mean (${TRUE_DAISY_MEAN.toFixed(2)}) sits inside your 95% whisker. Sampling ${count} m² (${areaSampledPercent.toFixed(1)}% of the meadow) gives a defensible classroom estimate.`;
  } else {
    classroomTakeaway =
      'Unlucky draw: chance clustered this sample away from typical ground. Re-draw more quadrats or switch to a systematic grid to steady the estimate.';
  }

  return {
    method,
    count,
    quadrats,
    mean,
    trueMean: TRUE_DAISY_MEAN,
    moe,
    ciLow,
    ciHigh,
    bias,
    biasPercent,
    coversTrueMean,
    areaSampledPercent,
    scaleMax: SCALE_MAX,
    methodNote: METHOD_NOTES[method],
    classroomTakeaway,
  };
}
