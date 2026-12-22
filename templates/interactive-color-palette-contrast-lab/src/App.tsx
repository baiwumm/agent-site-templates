import { useCallback, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ContrastMatrix } from './components/ContrastMatrix';
import { ExportPanel } from './components/ExportPanel';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PairInspector } from './components/PairInspector';
import { RampControls } from './components/RampControls';
import { RampSection } from './components/RampSection';
import { Specimen } from './components/Specimen';
import { customName, presets, type MatrixFilter, type Preset, type TokenTab } from './content';
import { simulateHex, type Cvd } from './lib/color/cvd';
import { buildRamp, LIMITS, type RampParams } from './lib/color/ramp';
import { cn, cssVars } from './lib/format';
import { buildPalette, type Pair } from './lib/palette';
import {
  createId,
  MAX_SAVED,
  sameParams,
  uniqueName,
  type SavedPalette,
} from './lib/storage';
import { buildView, viewVars } from './lib/view';
import { useSavedPalettes } from './hooks/useSavedPalettes';

/** Steps shown as the three dots on every preset chip. */
const PRESET_DOT_STEPS = [300, 600, 900] as const;
const presetRamps = presets.map((preset) => buildRamp(preset));

/** Snaps a stored ramp back onto the slider grid before it is loaded. */
function sanitize(params: RampParams): RampParams {
  const snap = (value: number, range: { min: number; max: number; step: number }) =>
    Math.min(range.max, Math.max(range.min, Math.round(value / range.step) * range.step));
  return {
    hue: snap(params.hue, LIMITS.hue),
    chroma: snap(params.chroma, LIMITS.chroma),
    spread: snap(params.spread, LIMITS.spread),
    shift: snap(params.shift, LIMITS.shift),
  };
}

export default function App() {
  const [params, setParams] = useState<RampParams>(presets[0]);
  // The editable scale name; null falls back to the preset / custom name.
  const [customLabel, setCustomLabel] = useState<string | null>(null);
  const [cvd, setCvd] = useState<Cvd>('normal');
  const [pinned, setPinned] = useState<Pair>({ fg: 700, bg: 50 });
  const [filter, setFilter] = useState<MatrixFilter>('all');
  const [tab, setTab] = useState<TokenTab>('css');
  const [saved, setSaved] = useSavedPalettes();
  // The preset "Reset" returns to: the last starter the user picked.
  const lastPreset = useRef<Preset>(presets[0]);

  const ramp = useMemo(() => buildRamp(params), [params]);
  const palette = useMemo(() => buildPalette(ramp), [ramp]);
  const view = useMemo(() => buildView(palette, cvd), [palette, cvd]);
  const vars = useMemo<CSSProperties>(() => cssVars(viewVars(view)), [view]);

  const activeIndex = presets.findIndex((preset) => sameParams(preset, params));
  const derivedName = activeIndex >= 0 ? presets[activeIndex].name : customName;
  const name = customLabel ?? derivedName;

  const presetDots = useMemo(
    () =>
      presetRamps.map((steps) =>
        PRESET_DOT_STEPS.map((step) => {
          const hex = steps.find((item) => item.step === step)?.hex ?? '#000000';
          return simulateHex(hex, cvd);
        }),
      ),
    [cvd],
  );

  const patchParams = useCallback(
    (patch: Partial<RampParams>) => setParams((current) => ({ ...current, ...patch })),
    [],
  );

  function selectPreset(index: number) {
    const preset = presets[index];
    if (!preset) return;
    lastPreset.current = preset;
    setCustomLabel(null);
    setParams({ hue: preset.hue, chroma: preset.chroma, spread: preset.spread, shift: preset.shift });
  }

  function reset() {
    const { hue, chroma, spread, shift } = lastPreset.current;
    setCustomLabel(null);
    setParams({ hue, chroma, spread, shift });
  }

  const alreadySaved = saved.some((entry) => sameParams(entry.params, params));
  const activeSavedIndex = saved.findIndex((entry) => sameParams(entry.params, params));

  function save() {
    if (alreadySaved) return;
    const isPreset = activeIndex >= 0;
    const fallback = isPreset
      ? derivedName
      : uniqueName(`Custom ${Math.round(params.hue)}°`, saved.map((item) => item.name));
    const entry: SavedPalette = {
      id: createId(),
      name: customLabel?.trim() || fallback,
      params,
      hexes: ramp.map((step) => step.hex),
    };
    setSaved((current) => [entry, ...current].slice(0, MAX_SAVED));
  }

  function load(entry: SavedPalette) {
    setParams(sanitize(entry.params));
  }

  return (
    <div style={vars} className="flex min-h-screen flex-col">
      <Header
        presets={presets}
        presetDots={presetDots}
        activeIndex={activeIndex}
        cvd={cvd}
        onCvd={setCvd}
        onSelectPreset={selectPreset}
        onSave={save}
        saved={alreadySaved}
      />

      <main className="mx-auto flex w-full max-w-352 flex-col gap-4 px-4 pt-4 pb-8 xl:px-6">
        <RampSection ramp={ramp} view={view} />

        <RampControls
          params={params}
          ramp={ramp}
          view={view}
          cvd={cvd}
          name={name}
          onRename={setCustomLabel}
          onChange={patchParams}
          onReset={reset}
          canReset={!sameParams(lastPreset.current, params)}
        />

        <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <ContrastMatrix
            palette={palette}
            view={view}
            pinned={pinned}
            onPin={setPinned}
            filter={filter}
            onFilter={setFilter}
          />
          <PairInspector
            pair={pinned}
            palette={palette}
            view={view}
            cvd={cvd}
            onSwap={() => setPinned((current) => ({ fg: current.bg, bg: current.fg }))}
          />
        </div>

        <div className={cn('grid gap-4 lg:grid-cols-2')}>
          <Specimen palette={palette} cvd={cvd} />
          <ExportPanel
            ramp={ramp}
            name={name}
            cvd={cvd}
            tab={tab}
            onTab={setTab}
            saved={saved}
            activeSavedIndex={activeSavedIndex}
            onLoad={load}
            onRemove={(id) => setSaved((current) => current.filter((entry) => entry.id !== id))}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
