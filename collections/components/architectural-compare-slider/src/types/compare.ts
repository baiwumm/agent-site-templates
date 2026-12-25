export type PlateId = 'fern' | 'koi' | 'pass';

export type DampingMode = 'silky' | 'snappy' | 'direct';

export type CanvasTone = 'walnut' | 'charcoal' | 'kraft';

export interface PlateDefinition {
  id: PlateId;
  /** Two-digit docket number (never a calendar year). */
  index: string;
  /** Short press job code. */
  code: string;
  /** Proof sheet headline. */
  title: string;
  /** Short label for the plate switcher button. */
  tabLabel: string;
  /** Upper-left stamp tag label (left of the hairline). */
  beforeLabel: string;
  /** Upper-right stamp tag label (right of the hairline). */
  afterLabel: string;
  /** Ink recipe dots shown on the plate switcher button. */
  inks: string[];
  /** Color representing the left (Before) layer in the ink coverage meter. */
  coverageLeft: string;
  /** Color representing the right (After) layer in the ink coverage meter. */
  coverageRight: string;
  /** Paper / press note shown on the docket strip. */
  pressNote: string;
  /** Short accessible description of the transformation shown. */
  summary: string;
}
