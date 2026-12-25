import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { breakoutContent, type SlideMeta } from '../../content';
import { useCountdown } from '../../hooks/useCountdown';
import { formatMS, releasePointerFocus } from '../../lib/format';
import { SlideFrame } from '../ui';

export default function BreakoutSlide({ meta }: { meta: SlideMeta }) {
  const timer = useCountdown(breakoutContent.defaultSeconds);
  const statusText = breakoutContent.statusLabels[timer.status];
  const R = 100;
  const circumference = 2 * Math.PI * R;

  const ringColor =
    timer.status === 'done'
      ? '#059669'
      : timer.status === 'running'
        ? timer.displaySeconds <= 60
          ? '#DC2626'
          : '#D97706'
        : '#2A45D4';

  const badgeCls =
    timer.status === 'running'
      ? 'bg-breakout-soft border-breakout-line text-breakout-deep'
      : timer.status === 'done'
        ? 'bg-diag-soft border-diag-line text-diag-deep'
        : 'bg-blueprint-soft border-blueprint-line text-blueprint';

  return (
    <SlideFrame meta={meta}>
      <div className="breakout-layout">
        {/* Countdown clock card */}
        <div className="card p-5 flex flex-col items-center justify-between text-center min-h-0 relative overflow-hidden">
          <div className="w-full flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 card-kicker text-breakout-deep">
              <Timer size={14} className="text-breakout" aria-hidden="true" />
              {breakoutContent.timerBadge}
            </span>
          </div>

          <div className="w-full flex flex-col items-center gap-4">
            <div className="relative my-1 flex items-center justify-center">
              <svg viewBox="0 0 240 240" className="w-49 h-49 lg:w-56 lg:h-56 block" role="img" aria-label={`Countdown ${formatMS(timer.displaySeconds)}`}>
              <circle cx="120" cy="120" r={R} fill="#F8F9FC" stroke="#EEF1FE" strokeWidth="12" />
              <circle
                cx="120"
                cy="120"
                r={R}
                fill="none"
                stroke={ringColor}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - timer.fractionRemaining)}
                transform="rotate(-90 120 120)"
                style={{ transition: 'stroke-dashoffset 120ms linear, stroke 200ms ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="font-mono text-[44px] lg:text-[50px] font-semibold text-ink tracking-tight leading-none tabular-nums">
                {formatMS(timer.displaySeconds)}
              </div>
              <span className={`mt-2.5 inline-flex items-center rounded-md border px-2 py-1 font-mono text-[9.5px] font-semibold tracking-wider ${badgeCls}`}>
                {statusText}
              </span>
            </div>
          </div>

            <div className="grid grid-cols-3 gap-1.5 w-full">
              {(() => {
                const totalMin = timer.totalSeconds / 60;
                const b1 = Math.round(totalMin * 0.3);
                const b2 = Math.round(totalMin * 0.7);
                const windows = [`0–${b1}m`, `${b1}–${b2}m`, `${b2}–${Math.round(totalMin)}m`];
                return breakoutContent.milestones.map((m, i) => (
                  <div
                    key={m.label}
                    className={`rounded-md border px-2 py-1.5 text-center min-w-0 ${
                      timer.status === 'running' ? 'border-breakout-line bg-breakout-soft/60' : 'border-rule bg-paper'
                    }`}
                  >
                    <div className="font-mono text-[10.5px] font-semibold text-ink">{m.label}</div>
                    <div className="font-mono text-[9.5px] text-muted mt-0.5">{windows[i]}</div>
                  </div>
                ));
              })()}
            </div>
          </div>

          {/* Presets */}
          <div className="w-full no-print">
            <div className="font-mono text-[10px] font-semibold text-muted tracking-widest mb-2">{breakoutContent.presetLabel}</div>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Countdown duration presets">
              {breakoutContent.presets.map((preset) => {
                const active = timer.totalSeconds === preset.seconds;
                return (
                  <button
                    key={preset.seconds}
                    type="button"
                    onClick={(e) => {
                      timer.setPreset(preset.seconds);
                      releasePointerFocus(e);
                    }}
                    aria-pressed={active}
                    className={`h-10 rounded-lg border font-mono text-[14px] font-semibold transition-all ${
                      active
                        ? 'bg-blueprint-soft border-blueprint text-blueprint'
                        : 'bg-card border-rule text-ink-soft hover:border-blueprint-line hover:text-blueprint'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Start / Pause / Reset */}
            <div className="grid grid-cols-[1fr_auto] gap-2 mt-2.5">
              <button
                type="button"
                onClick={(e) => {
                  timer.startPause();
                  releasePointerFocus(e);
                }}
                className={`h-11 rounded-lg font-semibold text-[14.5px] inline-flex items-center justify-center gap-2 transition-colors ${
                  timer.status === 'running'
                    ? 'bg-breakout text-white hover:bg-breakout-deep'
                    : 'bg-blueprint text-white hover:bg-blueprint-deep'
                }`}
              >
                {timer.status === 'running' ? (
                  <Pause size={17} aria-hidden="true" />
                ) : (
                  <Play size={17} aria-hidden="true" />
                )}
                {timer.status === 'running' ? breakoutContent.pauseLabel : breakoutContent.startLabel}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  timer.reset();
                  releasePointerFocus(e);
                }}
                className="h-11 px-3.5 rounded-lg border border-rule bg-paper text-ink-soft font-medium text-[13px] inline-flex items-center justify-center gap-1.5 hover:text-ink hover:border-rule-strong transition-colors"
                aria-label={breakoutContent.resetLabel}
              >
                <RotateCcw size={15} aria-hidden="true" />
                {breakoutContent.resetLabel}
              </button>
            </div>
          </div>

          {/* Print summary replaces controls on paper */}
          <div className="print-only w-full rounded-md bg-paper border border-rule py-2 px-3 font-mono text-[12px] text-ink-soft text-center">
            Breakout window: {timer.totalSeconds / 60} min · Start on instructor cue
          </div>
        </div>

        {/* 3-step partner design prompt */}
        <div className="flex flex-col justify-between gap-3 min-h-0">
          <div className="rounded-lg bg-blueprint-soft border border-blueprint-line px-4 py-3.5 shrink-0">
            <div className="font-mono text-[10.5px] font-semibold text-blueprint tracking-wider">{breakoutContent.briefTag}</div>
            <h3 className="font-display font-bold text-[19px] text-ink mt-1 leading-tight">{breakoutContent.briefTitle}</h3>
            <p className="text-[13px] text-ink-soft leading-snug mt-1.5 mb-0">{breakoutContent.briefBody}</p>
          </div>

          <div className="space-y-2.5 flex-1 flex flex-col justify-center">
            {breakoutContent.steps.map((step) => (
              <div key={step.num} className="card p-3.5 lg:px-4 lg:py-3 flex items-start gap-3.5">
                <span className="w-9 h-9 rounded-md bg-blueprint text-white font-mono text-[13px] font-semibold flex items-center justify-center shrink-0">
                  {step.num}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-mono text-[10.5px] font-semibold text-muted tracking-wider">{step.phase}</span>
                    <span className="mono-chip h-6 text-[10.5px] text-blueprint border-blueprint-line bg-blueprint-soft/60">Output: {step.output}</span>
                  </div>
                  <h4 className="font-display font-semibold text-[15.5px] text-ink leading-snug mt-1">{step.title}</h4>
                  <p className="text-[12.5px] text-muted leading-snug mt-1 mb-0">{step.prompt}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            {breakoutContent.logistics.map((item) => (
              <div key={item.label} className="rounded-md bg-card border border-rule px-3 py-2 text-center">
                <div className="font-mono text-[9.5px] font-semibold text-faint tracking-wider">{item.label}</div>
                <div className="font-mono text-[11.5px] font-semibold text-ink mt-0.5">{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}
