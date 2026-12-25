import { useMemo, useState } from 'react';
import { Layers, ShieldCheck, Sliders, Zap } from 'lucide-react';
import {
  computeReliability,
  simulatorContent,
  type SimulatorModeId,
  type SlideMeta,
} from '../../content';
import { formatInt, releasePointerFocus } from '../../lib/format';
import { ArcGauge, SlideFrame } from '../ui';

const MODE_ICONS: Record<SimulatorModeId, typeof Zap> = {
  sync: Zap,
  queue: Layers,
  breaker: ShieldCheck,
};

function healthColor(value: number, goodMax: number, warnMax: number): string {
  if (value <= goodMax) return '#059669';
  if (value <= warnMax) return '#D97706';
  return '#DC2626';
}

export default function SimulatorSlide({ meta }: { meta: SlideMeta }) {
  const [mode, setMode] = useState<SimulatorModeId>('sync');
  const [multiplier, setMultiplier] = useState<number>(simulatorContent.defaultMultiplier);
  const result = useMemo(() => computeReliability(mode, multiplier), [mode, multiplier]);

  const t = simulatorContent.thresholds;
  const sliderPct = ((multiplier - simulatorContent.multiplierMin) / (simulatorContent.multiplierMax - simulatorContent.multiplierMin)) * 100;
  const queueScaleMax = mode === 'sync' ? 2000 : 20000;
  const queueScaleLabel = mode === 'sync' ? '2,000' : '20,000';

  const chartW = 940;
  const chartH = 104;
  const toPath = (key: 'offered' | 'served', closeBottom = false) => {
    const pts = result.series.map((p, i) => {
      const x = (i / (result.series.length - 1)) * chartW;
      const y = chartH - 10 - p[key] * (chartH - 24);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    });
    if (closeBottom) return `${pts.join(' ')} L${chartW},${chartH - 10} L0,${chartH - 10} Z`;
    return pts.join(' ');
  };

  // Shaded band between offered load and served load = buffered or shed traffic.
  const bandPath = useMemo(() => {
    const top = result.series.map((p, i) => {
      const x = (i / (result.series.length - 1)) * chartW;
      const y = chartH - 10 - p.offered * (chartH - 24);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const bottom = [...result.series].reverse().map((p, ri) => {
      const i = result.series.length - 1 - ri;
      const x = (i / (result.series.length - 1)) * chartW;
      const y = chartH - 10 - p.served * (chartH - 24);
      return `L${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return `${top.join(' ')} ${bottom.join(' ')} Z`;
  }, [result.series]);

  const toneBg =
    result.zone === 'healthy'
      ? 'bg-diag-soft border-diag-line'
      : result.zone === 'strained'
        ? 'bg-breakout-soft border-breakout-line'
        : 'bg-danger-soft border-danger-line';
  const pillCls =
    result.zone === 'healthy'
      ? 'bg-diag text-white'
      : result.zone === 'strained'
        ? 'bg-breakout text-white'
        : 'bg-danger text-white';

  const modeMeta = simulatorContent.modes.find((m) => m.id === mode)!;

  return (
    <SlideFrame meta={meta}>
      <div className="sim-layout">
        {/* Left: strategy toggle + traffic spike slider */}
        <div className="card p-4 lg:p-5 flex flex-col justify-between min-h-0">
          <div>
            <div className="flex items-center justify-between">
              <span className="card-kicker">{simulatorContent.labels.strategyLabel}</span>
              <Sliders size={15} className="text-blueprint" aria-hidden="true" />
            </div>

            <div className="mt-3 space-y-2" role="group" aria-label="Protection strategy">
              {simulatorContent.modes.map((m) => {
                const Icon = MODE_ICONS[m.id];
                const active = m.id === mode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={(e) => {
                      setMode(m.id);
                      releasePointerFocus(e);
                    }}
                    aria-pressed={active}
                    className={`w-full text-left rounded-lg border px-3 py-2.5 flex items-center gap-3 transition-all duration-200 ${
                      active
                        ? 'bg-blueprint border-blueprint text-white shadow-sm'
                        : 'bg-card border-rule text-ink hover:border-blueprint-line hover:bg-blueprint-soft/50'
                    }`}
                  >
                    <Icon size={18} className={active ? 'text-white shrink-0' : 'text-blueprint shrink-0'} aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="font-display font-semibold text-[14px] leading-tight">{m.label}</div>
                      <div className={`text-[11px] mt-0.5 leading-snug ${active ? 'text-blueprint-soft' : 'text-muted'}`}>{m.tagline.split(' — ')[0]}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-rule mt-4 pt-4">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="spike-multiplier" className="text-[12.5px] font-semibold text-ink-soft">
                  {simulatorContent.labels.sliderLabel}
                </label>
                <span className="font-mono text-[24px] font-semibold text-blueprint leading-none tabular-nums">
                  {multiplier.toFixed(multiplier % 1 === 0 ? 0 : 1)}×
                </span>
              </div>
              <input
                id="spike-multiplier"
                type="range"
                min={simulatorContent.multiplierMin}
                max={simulatorContent.multiplierMax}
                step={simulatorContent.multiplierStep}
                value={multiplier}
                aria-label={simulatorContent.labels.sliderAria}
                onChange={(e) => setMultiplier(Number(e.target.value))}
                className="spike-slider mt-3.5"
                style={{
                  background: `linear-gradient(to right, #2A45D4 0%, #2A45D4 ${sliderPct}%, #E2E6F0 ${sliderPct}%, #E2E6F0 100%)`,
                }}
                data-no-swipe
              />
              <div className="flex justify-between font-mono text-[10.5px] text-muted mt-1.5">
                <span>1× normal</span>
                <span>5× burst</span>
                <span>10× extreme</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 mt-3 no-print">
                {simulatorContent.presets.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={(e) => {
                      setMultiplier(preset.value);
                      releasePointerFocus(e);
                    }}
                    className={`h-7 rounded-md border font-mono text-[10.5px] font-medium transition-colors ${
                      multiplier === preset.value
                        ? 'bg-blueprint-soft border-blueprint-line text-blueprint'
                        : 'bg-paper border-rule text-muted hover:text-ink hover:border-rule-strong'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Offered vs admitted readout */}
          <div className="rounded-md bg-paper border border-rule px-3 py-2.5 mt-4 shrink-0">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-muted">{simulatorContent.labels.offeredLabel}</span>
              <span className="font-semibold text-ink tabular-nums">{formatInt(result.offeredRps)} rps</span>
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono mt-1.5">
              <span className="text-muted">{simulatorContent.labels.admittedLabel}</span>
              <span className="font-semibold text-diag-deep tabular-nums">{formatInt(result.admittedRps)} rps</span>
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono mt-1.5">
              <span className="text-muted">{simulatorContent.labels.downstreamLabel}</span>
              <span className="font-semibold text-blueprint tabular-nums">{result.downstreamLoadX.toFixed(1)}×</span>
            </div>
          </div>
          <p className="sr-only">{modeMeta.tagline}</p>
        </div>

        {/* Right: 3 live gauges + load trace + diagnosis */}
        <div className="flex flex-col gap-3.5 min-h-0">
          <div className="gauge-grid shrink-0">
            {/* P99 */}
            <div className="card p-3.5 flex flex-col">
              <div className="flex items-center justify-between gap-2 w-full mb-1">
                <span className="font-display font-semibold text-[14px] text-ink">{simulatorContent.labels.p99Title}</span>
                <span className={`font-mono text-[9.5px] font-semibold px-1.5 py-0.5 rounded ${result.p99Ms <= t.p99SloMs ? 'bg-diag-soft text-diag-deep' : 'bg-breakout-soft text-breakout-deep'}`}>
                  {result.p99Ms <= t.p99SloMs ? 'OK' : 'SLO!'}
                </span>
              </div>
              <ArcGauge
                fraction={result.p99Ms / t.p99ScaleMax}
                thresholdFraction={t.p99SloMs / t.p99ScaleMax}
                thresholdLabel={`SLO ${t.p99SloMs}ms`}
                color={healthColor(result.p99Ms, t.p99SloMs, 1200)}
                centerText={`${formatInt(result.p99Ms)} ms`}
                subText={result.latencyCaption}
                valueLabel={`P99 ${result.p99Ms} ms`}
                scaleMaxLabel="10s"
              />
            </div>

            {/* Error rate */}
            <div className="card p-3.5 flex flex-col">
              <div className="flex items-center justify-between gap-2 w-full mb-1">
                <span className="font-display font-semibold text-[14px] text-ink">{simulatorContent.labels.errorTitle}</span>
                <span className={`font-mono text-[9.5px] font-semibold px-1.5 py-0.5 rounded ${result.errorPct <= t.errorSloPct ? 'bg-diag-soft text-diag-deep' : 'bg-breakout-soft text-breakout-deep'}`}>
                  {result.errorPct <= t.errorSloPct ? 'OK' : 'HIGH'}
                </span>
              </div>
              <ArcGauge
                fraction={result.errorPct / t.errorScaleMax}
                thresholdFraction={t.errorSloPct / t.errorScaleMax}
                thresholdLabel="SLO 1%"
                color={healthColor(result.errorPct, t.errorSloPct, 10)}
                centerText={`${result.errorPct.toFixed(1)}%`}
                subText={result.errorCaption}
                valueLabel={`Error rate ${result.errorPct}%`}
                scaleMaxLabel="60%"
              />
            </div>

            {/* Queue depth */}
            <div className="card p-3.5 flex flex-col">
              <div className="flex items-center justify-between gap-2 w-full mb-1">
                <span className="font-display font-semibold text-[14px] text-ink">{simulatorContent.labels.queueTitle}</span>
                {result.breakerState ? (
                  <span className={`font-mono text-[9.5px] font-semibold px-1.5 py-0.5 rounded ${result.breakerState === 'CLOSED' ? 'bg-diag-soft text-diag-deep' : 'bg-blueprint-soft text-blueprint'}`}>
                    {result.breakerState}
                  </span>
                ) : null}
              </div>
              <ArcGauge
                fraction={result.queueDepth / queueScaleMax}
                color={healthColor((result.queueDepth / queueScaleMax) * 100, 35, 72)}
                centerText={formatInt(result.queueDepth)}
                subText={result.queueCaption}
                valueLabel={`Queue depth ${result.queueDepth} jobs`}
                scaleMaxLabel={queueScaleLabel}
              />
            </div>
          </div>

          {/* Live load trace */}
          <div className="card px-4 py-3 shrink-0">
            <div className="flex items-center justify-between gap-3 flex-wrap mb-1.5">
              <span className="card-kicker text-[10.5px]">{simulatorContent.labels.sparkTitle}</span>
              <div className="flex items-center gap-3.5 text-[10.5px] font-mono text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-4 h-0.5 bg-blueprint inline-block" /> {simulatorContent.labels.sparkOffered}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-4 h-0.5 bg-diag inline-block" /> {simulatorContent.labels.sparkServed}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-2.5 bg-breakout/20 border border-breakout/40 inline-block rounded-sm" />{' '}
                  {mode === 'queue' ? simulatorContent.labels.sparkBuffered : 'Unserved / shed'}
                </span>
              </div>
            </div>
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-23 block" role="img" aria-label="Load trace chart comparing offered and served requests">
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = chartH - 10 - ratio * (chartH - 24);
                return <line key={ratio} x1="0" y1={y} x2={chartW} y2={y} stroke="#E2E6F0" strokeWidth="1" strokeDasharray="3 4" />;
              })}
              <path d={bandPath} fill="#D97706" fillOpacity="0.18" />
              <path d={toPath('offered')} fill="none" stroke="#2A45D4" strokeWidth="2" strokeDasharray="5 4" />
              <path d={toPath('served')} fill="none" stroke="#059669" strokeWidth="2.6" strokeLinejoin="round" />
            </svg>
          </div>

          {/* Dynamic diagnosis */}
          <div className={`rounded-lg border px-4 py-3 flex items-center gap-3.5 shrink-0 ${toneBg}`} role="status" aria-live="polite">
            <span className={`font-mono text-[10.5px] font-semibold px-2.5 py-1 rounded-md shrink-0 ${pillCls}`}>{result.zoneLabel}</span>
            <p className="text-[12.5px] lg:text-[13px] text-ink font-medium leading-snug m-0">{result.diagnosis}</p>
          </div>

          {/* Diagnostic readout cards — fill remaining bench space with tuning context */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
            <div className="card p-3 flex flex-col justify-center">
              <div className="font-mono text-[9.5px] font-semibold text-muted tracking-wider">{simulatorContent.labels.bottleneckLabel}</div>
              <p className="text-[12.5px] font-semibold text-ink leading-snug mt-1.5 mb-0">{result.bottleneck}</p>
            </div>
            <div className="card p-3 flex flex-col justify-center">
              <div className="font-mono text-[9.5px] font-semibold text-muted tracking-wider">{simulatorContent.labels.tradeoffLabel}</div>
              <p className="text-[12.5px] font-semibold text-ink leading-snug mt-1.5 mb-0">{result.tradeoffNote}</p>
            </div>
            <div className="card p-3 flex flex-col justify-center border-blueprint-line bg-blueprint-soft/40">
              <div className="font-mono text-[9.5px] font-semibold text-blueprint tracking-wider">{simulatorContent.labels.tuningLabel}</div>
              <p className="text-[12.5px] font-semibold text-ink leading-snug mt-1.5 mb-0">{result.tuningKnob}</p>
            </div>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}
