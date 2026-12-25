import { useCallback, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ContrastMatrix } from './components/ContrastMatrix';
import { CurveGraph } from './components/CurveGraph';
import { ExportPanel } from './components/ExportPanel';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PairInspector } from './components/PairInspector';
import { PresetRail } from './components/PresetRail';
import { RampControls } from './components/RampControls';
import { RampSection } from './components/RampSection';
import { Specimen } from './components/Specimen';
import { Segmented } from './components/ui';
import {
  benchViews,
  customName,
  presets,
  type BenchView,
  type MatrixFilter,
  type Preset,
  type TokenTab,
} from './content';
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

/** Steps shown as the three dots on every preset card. */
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
  const [customLabel, setCustomLabel] = useState<string | null>(null);
  const [cvd, setCvd] = useState<Cvd>('normal');
  const [view, setView] = useState<BenchView>('matrix');
  const [pinned, setPinned] = useState<Pair>({ fg: 700, bg: 50 });
  const [filter, setFilter] = useState<MatrixFilter>('all');
  const [tab, setTab] = useState<TokenTab>('css');
  const [saved, setSaved] = useSavedPalettes();
  const lastPreset = useRef<Preset>(presets[0]);

  const ramp = useMemo(() => buildRamp(params), [params]);
  const palette = useMemo(() => buildPalette(ramp), [ramp]);
  const viewModel = useMemo(() => buildView(palette, cvd), [palette, cvd]);
  const vars = useMemo<CSSProperties>(() => cssVars(viewVars(viewModel)), [viewModel]);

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
      : uniqueName(`Mix ${Math.round(params.hue)}°`, saved.map((item) => item.name));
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

  function openExport() {
    setView('tokens');
    window.requestAnimationFrame(() => {
      const target = document.getElementById('export');
      if (!target) return;
      target.scrollIntoView({ block: 'start' });
      target.classList.remove('export-flash');
      void target.offsetWidth;
      target.classList.add('export-flash');
    });
  }

  return (
    <div style={vars} className="flex min-h-screen flex-col">
      <Header cvd={cvd} onCvd={setCvd} onSave={save} saved={alreadySaved} onExport={openExport} />

      <main className="mx-auto grid w-full max-w-360 flex-1 grid-cols-1 gap-4 px-4 py-4 xl:px-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <div className="order-2 flex min-w-0 flex-col gap-4 lg:order-1">
          <PresetRail
            presets={presets}
            presetDots={presetDots}
            activeIndex={activeIndex}
            currentName={name}
            onSelectPreset={selectPreset}
          />
          <RampControls
            params={params}
            ramp={ramp}
            cvd={cvd}
            name={name}
            onRename={setCustomLabel}
            onChange={patchParams}
            onReset={reset}
            canReset={!sameParams(lastPreset.current, params)}
          />
        </div>

        <div className="order-1 flex min-w-0 flex-col gap-4 lg:order-2">
          <RampSection ramp={ramp} view={viewModel} />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Segmented
              label="Analysis view"
              options={benchViews}
              value={view}
              onChange={setView}
              variant="tabs"
              getPanelId={(id) => `bench-panel-${id}`}
              idPrefix="bench"
            />
            <p className="m-0 hidden font-mono text-[11px] text-muted md:block">
              {view === 'matrix' ? 'Click any matrix cell to pin its pair' : view === 'gamut' ? 'Live sRGB gamut slice at the current hue' : 'Live UI preview and exportable tokens'}
            </p>
          </div>

          <div className="min-w-0">
            <div
              id="bench-panel-matrix"
              role="tabpanel"
              aria-labelledby="bench-tab-matrix"
              hidden={view !== 'matrix'}
              className={cn('min-w-0')}
            >
              <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <div className="min-w-0">
                  <ContrastMatrix
                    palette={palette}
                    view={viewModel}
                    pinned={pinned}
                    onPin={setPinned}
                    filter={filter}
                    onFilter={setFilter}
                  />
                </div>
                <PairInspector
                  pair={pinned}
                  palette={palette}
                  view={viewModel}
                  cvd={cvd}
                  onSwap={() => setPinned((current) => ({ fg: current.bg, bg: current.fg }))}
                />
              </div>
            </div>

            <div
              id="bench-panel-gamut"
              role="tabpanel"
              aria-labelledby="bench-tab-gamut"
              hidden={view !== 'gamut'}
            >
              <CurveGraph ramp={ramp} view={viewModel} hue={params.hue} />
            </div>

            <div
              id="bench-panel-tokens"
              role="tabpanel"
              aria-labelledby="bench-tab-tokens"
              hidden={view !== 'tokens'}
            >
              <div className="grid items-start gap-4 xl:grid-cols-2">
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
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
