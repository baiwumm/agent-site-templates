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
