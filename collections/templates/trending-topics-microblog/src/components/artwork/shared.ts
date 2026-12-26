import type { ArtworkCrop } from '../../content';

/**
 * All scenes are drawn on a 320×180 grid (16:9). A crop shows a 240×135 slice of the
 * same scene, so topic feeds can reuse a detail of an illustration cleanly.
 */
export const CROP_VIEWBOX: Record<ArtworkCrop, string> = {
  full: '0 0 320 180',
  top: '40 0 240 135',
  bottom: '40 45 240 135',
};

export const INK = '#153A32';
export const SPRUCE = '#12332B';
export const TEAL = '#197A6E';
export const TEAL_DARK = '#125E55';
export const AZURE = '#2E6FE8';
export const COBALT = '#1B8AB5';
export const CHESTNUT = '#D97538';
export const AMBER = '#C96F2B';
export const SAGE = '#DCEAE3';
export const SAGE_DEEP = '#8FB5A4';
export const MIST = '#EDF3F0';
export const CREAM = '#FFFDF6';
export const SAND = '#E6D3AE';
export const OCHRE = '#C9A76A';
export const INDIGO = '#17263F';
export const SLATE = '#2C4663';
