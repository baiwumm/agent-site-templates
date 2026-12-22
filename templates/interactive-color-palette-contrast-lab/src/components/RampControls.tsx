import { RotateCcw, Sliders } from 'lucide-react';
import { useMemo } from 'react';
import { sliderCopy } from '../content';
import { fitGamut, linearToHex, oklchToLinear, type Oklch } from '../lib/color/oklch';
import { simulateHex, type Cvd } from '../lib/color/cvd';
import { LIMITS, type RampParams, type RampStep } from '../lib/color/ramp';
import { cn, cssVars, formatChroma, formatDegrees } from '../lib/format';
import type { ViewModel } from '../lib/view';
import { CurveGraph } from './CurveGraph';
import { card, SectionTitle } from './ui';

interface RampControlsProps {
  params: RampParams;
  ramp: RampStep[];
  view: ViewModel;
  cvd: Cvd;
  name: string;
  onRename: (name: string) => void;
  onChange: (patch: Partial<RampParams>) => void;
  onReset: () => void;
  canReset: boolean;
}

/** A gamut-fitted hex for an OKLCH colour, shown through the active simulation. */
function resolve(color: Oklch, cvd: Cvd): string {
  return simulateHex(linearToHex(oklchToLinear(fitGamut(color))), cvd);
}

interface SliderProps {
  id: string;
  label: string;
  hint: string;
  value: number;
  display: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  track: string;
  onChange: (value: number) => void;
}

function Slider({
  id,
  label,
  hint,
  value,
  display,
  valueText,
  min,
  max,
  step,
  track,
  onChange,
}: SliderProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="flex min-w-0 items-baseline gap-2">
          <label htmlFor={id} className="truncate text-xs font-medium text-ink-soft">
            {label}
          </label>
          <span className="hidden truncate font-mono text-[10px] text-muted xl:inline">{hint}</span>
        </p>
        <output htmlFor={id} className="font-mono text-xs font-medium tabular-nums">
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="range mt-1"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueText}
        onChange={(event) => onChange(Number(event.target.value))}
        style={cssVars({ '--track': track })}
      />
    </div>
  );
}

/** The four tactile curve sliders, the scale name, and the live lightness × chroma graph. */
export function RampControls({
  params,
  ramp,
  view,
  cvd,
  name,
  onRename,
  onChange,
  onReset,
  canReset,
}: RampControlsProps) {
  const { hue, chroma, spread, shift } = params;

  // Every track is painted from the same OKLCH → sRGB maths as the ramp itself,
  // then passed through the active simulation.
  const tracks = useMemo(() => {
    const at = (L: number, C: number, H: number) => resolve({ L, C, H }, cvd);
    const hueStops = Array.from({ length: 13 }, (_, index) => at(0.7, 0.16, index * 30));
    const drift = [-30, -15, 0, 15, 30].map((offset) => at(0.64, 0.13, hue + offset));
    const spreadStops = [ramp[0], ramp[5], ramp[10]].map((step) => simulateHex(step.hex, cvd));
    return {
      hue: `linear-gradient(to right, ${hueStops.join(', ')})`,
      chroma: `linear-gradient(to right, ${at(0.64, 0, hue)}, ${at(0.64, 0.15, hue)}, ${at(0.64, 0.3, hue)})`,
      spread: `linear-gradient(to right, ${spreadStops.join(', ')})`,
      shift: `linear-gradient(to right, ${drift.join(', ')})`,
    };
  }, [cvd, hue, ramp]);

  const signed = (value: number) =>
    value === 0 ? '0 degrees' : `${value > 0 ? 'plus' : 'minus'} ${Math.abs(value)} degrees`;

  return (
    // `min-w-0` lets the cards shrink inside the grid; without it the graph's SVG
    // minimum width forces the section past the viewport on phones.
    <div className="grid min-w-0 gap-4 lg:grid-cols-[7fr_5fr]">
      <section aria-labelledby="controls-title" className={cn(card, 'flex min-w-0 flex-col')}>
        <header className="flex h-10 items-center justify-between gap-3 border-b border-hairline px-4">
          <SectionTitle
            index="02"
            id="controls-title"
            icon={<Sliders aria-hidden="true" className="size-3.5" strokeWidth={1.75} />}
          >
            {sliderCopy.title}
          </SectionTitle>
          <div className="flex items-center gap-3">
            <label
              htmlFor="scale-name"
              className="hidden text-xs text-muted whitespace-nowrap sm:inline"
            >
              {sliderCopy.scaleName}
            </label>
            <input
              id="scale-name"
              type="text"
              value={name}
              onChange={(event) => onRename(event.target.value)}
              aria-label={sliderCopy.scaleName}
              className="h-7 w-40 rounded-md border border-hairline bg-panel px-2 text-xs font-medium text-ink transition-colors duration-150 focus:border-ink focus:outline-none"
            />
            <button
              type="button"
              onClick={onReset}
              disabled={!canReset}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-sm px-1.5 text-xs text-muted transition-colors duration-150 hover:bg-wash hover:text-ink disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted"
            >
              <RotateCcw aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
              {sliderCopy.reset}
            </button>
          </div>
        </header>
        <div className="flex flex-1 flex-col justify-center gap-3 p-4">
          <Slider
            id="slider-hue"
            label={sliderCopy.hue.label}
            hint={sliderCopy.hue.hint}
            value={hue}
            display={formatDegrees(hue)}
            valueText={`${Math.round(hue)} degrees`}
            min={LIMITS.hue.min}
            max={LIMITS.hue.max}
            step={LIMITS.hue.step}
            track={tracks.hue}
            onChange={(value) => onChange({ hue: value })}
          />
          <Slider
            id="slider-chroma"
            label={sliderCopy.chroma.label}
            hint={sliderCopy.chroma.hint}
            value={chroma}
            display={formatChroma(chroma)}
            valueText={formatChroma(chroma)}
            min={LIMITS.chroma.min}
            max={LIMITS.chroma.max}
            step={LIMITS.chroma.step}
            track={tracks.chroma}
            onChange={(value) => onChange({ chroma: value })}
          />
          <Slider
            id="slider-spread"
            label={sliderCopy.spread.label}
            hint={sliderCopy.spread.hint}
            value={spread}
            display={spread.toFixed(2)}
            valueText={spread.toFixed(2)}
            min={LIMITS.spread.min}
            max={LIMITS.spread.max}
            step={LIMITS.spread.step}
            track={tracks.spread}
            onChange={(value) => onChange({ spread: value })}
          />
          <Slider
            id="slider-shift"
            label={sliderCopy.shift.label}
            hint={sliderCopy.shift.hint}
            value={shift}
            display={formatDegrees(shift, true)}
            valueText={signed(shift)}
            min={LIMITS.shift.min}
            max={LIMITS.shift.max}
            step={LIMITS.shift.step}
            track={tracks.shift}
            onChange={(value) => onChange({ shift: value })}
          />
        </div>
      </section>
      <CurveGraph ramp={ramp} view={view} hue={hue} />
    </div>
  );
}
