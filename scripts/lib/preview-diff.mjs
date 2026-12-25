/**
 * Platform-tolerant preview freshness comparison.
 *
 * Comparing raw 1440×900 pixels one by one fails across operating systems and GPUs:
 * DirectWrite vs FreeType glyph antialiasing, system font fallbacks on machines without
 * the design's font stack, and WebGL precision differences shift thousands of isolated
 * edge pixels even when the build and committed preview are identical.
 *
 * Instead both images are downscaled to a 30×18 grid (each cell is the average color of
 * a 48×50 px region). Local edge noise averages out, while real layout, palette, card,
 * hero or illustration changes still shift block averages strongly.
 */
export const PREVIEW_BLOCK_GRID = Object.freeze({ cols: 30, rows: 18 });
export const PREVIEW_BLOCK_DELTA_THRESHOLD = 60;
export const MAX_CHANGED_BLOCK_RATIO = 0.02;
export const COLOR_HIST_BINS_PER_CHANNEL = 8;
export const COLOR_HIST_BIN_COUNT = COLOR_HIST_BINS_PER_CHANNEL ** 3;
export const MAX_COLOR_HIST_DISTANCE = 0.08;
export const MAX_FALLBACK_MEAN_BLOCK_DELTA = 16;

/**
 * Quantizes full-resolution RGBA pixels into an 8×8×8 RGB color histogram.
 */
export function computeColorHistogram(rgbaData) {
  const histogram = new Array(COLOR_HIST_BIN_COUNT).fill(0);
  for (let i = 0; i < rgbaData.length; i += 4) {
    const bin =
      ((rgbaData[i] >> 5) * COLOR_HIST_BINS_PER_CHANNEL + (rgbaData[i + 1] >> 5)) * COLOR_HIST_BINS_PER_CHANNEL +
      (rgbaData[i + 2] >> 5);
    histogram[bin] += 1;
  }
  return histogram;
}

/**
 * Applies a separable [0.25, 0.5, 0.25] kernel along R, G and B axes so small
 * color shifts across hard bin boundaries do not jump between distant bins.
 */
export function smoothColorHistogram(hist) {
  if (hist.length !== COLOR_HIST_BIN_COUNT) {
    throw new Error(`Expected ${COLOR_HIST_BIN_COUNT}-bin histogram, got ${hist.length}`);
  }
  const n = COLOR_HIST_BINS_PER_CHANNEL;
  let data = Array.from(hist, (value) => Number(value));

  for (const stride of [1, n, n * n]) {
    const next = new Array(COLOR_HIST_BIN_COUNT).fill(0);
    for (let i = 0; i < COLOR_HIST_BIN_COUNT; i += 1) {
      const coord = Math.floor(i / stride) % n;
      const prevIndex = coord === 0 ? i : i - stride;
      const nextIndex = coord === n - 1 ? i : i + stride;
      next[i] = 0.25 * data[prevIndex] + 0.5 * data[i] + 0.25 * data[nextIndex];
    }
    data = next;
  }
  return data;
}

/**
 * Total variation distance between two smoothed color histograms, in [0, 1].
 * Invariant to 1px rule shifts, glyph antialiasing and GPU phase drift, while
 * sensitive to palette / theme / accent color changes.
 */
export function colorHistogramDistance(histA, histB) {
  if (histA.length !== COLOR_HIST_BIN_COUNT || histB.length !== COLOR_HIST_BIN_COUNT) {
    throw new Error(`Expected ${COLOR_HIST_BIN_COUNT}-bin histograms, got ${histA.length} and ${histB.length}`);
  }
  const smoothA = smoothColorHistogram(histA);
  const smoothB = smoothColorHistogram(histB);
  const sumA = smoothA.reduce((total, value) => total + value, 0);
  const sumB = smoothB.reduce((total, value) => total + value, 0);
  if (sumA <= 0 || sumB <= 0) throw new Error('Color histograms must be non-empty');
  let diff = 0;
  for (let i = 0; i < smoothA.length; i += 1) {
    diff += Math.abs(smoothA[i] / sumA - smoothB[i] / sumB);
  }
  return diff / 2;
}

/**
 * A preview is fresh when either:
 * 1. strict spatial block structure matches (normal DOM layouts), or
 * 2. global palette distribution and mean color shift match tightly (unbundled
 *    system fonts or domain-warped WebGL shaders whose local pixels diverge across OS/GPU).
 */
export function evaluatePreviewFreshness({ committedBlocks, freshBlocks, committedHist, freshHist }) {
  const spatial = comparePreviewBlocks(committedBlocks, freshBlocks);
  const histDistance = colorHistogramDistance(committedHist, freshHist);
  const spatialMatch = spatial.pass;
  const paletteMatch =
    histDistance <= MAX_COLOR_HIST_DISTANCE && spatial.meanBlockDelta <= MAX_FALLBACK_MEAN_BLOCK_DELTA;
  return {
    ...spatial,
    histDistance,
    spatialMatch,
    paletteMatch,
    pass: spatialMatch || paletteMatch,
  };
}

/**
 * @param {ArrayLike<number>} committedBlocks RGBA bytes, length cols*rows*4.
 * @param {ArrayLike<number>} freshBlocks RGBA bytes, length cols*rows*4.
 */
export function comparePreviewBlocks(
  committedBlocks,
  freshBlocks,
  {
    cols = PREVIEW_BLOCK_GRID.cols,
    rows = PREVIEW_BLOCK_GRID.rows,
    blockDeltaThreshold = PREVIEW_BLOCK_DELTA_THRESHOLD,
    maxChangedBlockRatio = MAX_CHANGED_BLOCK_RATIO,
  } = {},
) {
  const expectedLength = cols * rows * 4;
  if (!Number.isInteger(cols) || !Number.isInteger(rows) || cols <= 0 || rows <= 0) {
    throw new Error(`Invalid preview block grid: ${cols}×${rows}`);
  }
  if (committedBlocks.length !== expectedLength || freshBlocks.length !== expectedLength) {
    throw new Error(
      `Preview block buffer length mismatch: expected ${expectedLength}, got ${committedBlocks.length} and ${freshBlocks.length}`,
    );
  }

  const totalBlocks = cols * rows;
  let changedBlocks = 0;
  let deltaSum = 0;
  let maxBlockDelta = 0;

  for (let i = 0; i < expectedLength; i += 4) {
    const delta = Math.max(
      Math.abs(committedBlocks[i] - freshBlocks[i]),
      Math.abs(committedBlocks[i + 1] - freshBlocks[i + 1]),
      Math.abs(committedBlocks[i + 2] - freshBlocks[i + 2]),
    );
    deltaSum += delta;
    if (delta > maxBlockDelta) maxBlockDelta = delta;
    if (delta > blockDeltaThreshold) changedBlocks += 1;
  }

  const changedBlockRatio = changedBlocks / totalBlocks;
  return {
    totalBlocks,
    changedBlocks,
    changedBlockRatio,
    meanBlockDelta: deltaSum / totalBlocks,
    maxBlockDelta,
    pass: changedBlockRatio <= maxChangedBlockRatio,
  };
}
