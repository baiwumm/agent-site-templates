import type { ArtworkCrop } from '../../content';

/**
 * All scenes are drawn on a 320×180 grid (16:9). A crop shows a 240×135 slice of the
 * same scene, so topic pages can reuse a detail of an illustration instead of a new file.
 */
export const CROP_VIEWBOX: Record<ArtworkCrop, string> = {
  full: '0 0 320 180',
  top: '40 0 240 135',
  bottom: '40 45 240 135',
};

export const INK = '#20231F';
export const CREAM = '#FFFCF6';
export const CORAL = '#E86A4A';
export const CORAL_DARK = '#A63F2A';
export const SAGE = '#DCE8D8';
export const FOREST = '#285846';
export const SUN = '#F1C75B';
