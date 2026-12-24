export type PlateId = 'pavilion' | 'beacon' | 'ridge';

export type DampingMode = 'silky' | 'snappy' | 'direct';

export type CanvasTone = 'alabaster' | 'linen' | 'dark';

export interface CompareSliderHandle {
  /** Smoothly moves the hairline to a target percentage (clamped to min/max). */
  setSplit: (percent: number) => void;
  /** Plays one gentle pendulum sweep; cancels immediately on direct user input. */
  playSweep: () => void;
  /** Stops any running automated sweep. */
  stopSweep: () => void;
}

export interface PlateDefinition {
  id: PlateId;
  /** Two-digit plate index for archival captions (never a year). */
  index: string;
  /** Short archival plate code. */
  code: string;
  /** Serif editorial caption title. */
  title: string;
  /** Short label for the switcher pill. */
  tabLabel: string;
  /** Upper-left readout pill label (left of the hairline). */
  beforeLabel: string;
  /** Upper-right readout pill label (right of the hairline). */
  afterLabel: string;
  /** Short accessible description of the transformation shown. */
  summary: string;
}
