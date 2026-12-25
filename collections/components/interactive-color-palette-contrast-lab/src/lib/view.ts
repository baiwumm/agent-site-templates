import { simulateHex, type Cvd } from './color/cvd';
import { STEPS, type Step } from './color/ramp';
import { luminanceOf, type Key, type Palette, type Swatch } from './palette';

export interface ViewSwatch {
  /** The colour as displayed: the true colour, or its colour-vision simulation. */
  hex: string;
  /** Relative luminance of the displayed colour. */
  luminance: number;
}

export interface ViewModel {
  steps: Record<Step, ViewSwatch>;
  swatches: Record<Key, ViewSwatch>;
  status: Record<'pass' | 'passSoft' | 'fail' | 'failSoft', string>;
}

const STATUS = {
  pass: '#34D399',
  passSoft: '#12382B',
  fail: '#FB7185',
  failSoft: '#3D1A24',
} as const;

const view = (swatch: Swatch, cvd: Cvd): ViewSwatch => {
  const hex = simulateHex(swatch.hex, cvd);
  return { hex, luminance: cvd === 'normal' ? swatch.luminance : luminanceOf(hex) };
};

/** Everything the UI paints with, after the active colour-vision simulation. */
export function buildView(palette: Palette, cvd: Cvd): ViewModel {
  const steps = {} as Record<Step, ViewSwatch>;
  for (const step of STEPS) steps[step] = view(palette.steps[step], cvd);

  const swatches = { ...steps } as Record<Key, ViewSwatch>;
  swatches.white = view(palette.swatches.white, cvd);
  swatches.black = view(palette.swatches.black, cvd);

  return {
    steps,
    swatches,
    status: {
      pass: simulateHex(STATUS.pass, cvd),
      passSoft: simulateHex(STATUS.passSoft, cvd),
      fail: simulateHex(STATUS.fail, cvd),
      failSoft: simulateHex(STATUS.failSoft, cvd),
    },
  };
}

/** CSS custom properties for the active view: the ramp plus the simulated status colours. */
export function viewVars(view: ViewModel): Record<string, string> {
  const vars: Record<string, string> = {
    '--sim-pass': view.status.pass,
    '--sim-pass-soft': view.status.passSoft,
    '--sim-fail': view.status.fail,
    '--sim-fail-soft': view.status.failSoft,
  };
  for (const step of STEPS) vars[`--s${step}`] = view.steps[step].hex;
  return vars;
}
