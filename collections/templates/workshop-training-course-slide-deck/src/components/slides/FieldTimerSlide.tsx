import { Pause, PencilRuler, Play, RotateCcw, Timer } from 'lucide-react';
import { timerProtocols, type SlideMeta } from '../../content';
import type { CountdownController } from '../../hooks/useCountdown';
import { formatMS, releasePointerFocus } from '../../lib/format';
import SlideChrome from '../SlideChrome';

const SCREW_ANGLES = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];

function describeArc(cx: number, cy: number, r: number, startDeg: number, sweepDeg: number): string {
  const sweep = Math.min(359.99, Math.max(0, sweepDeg));
  const start = polar(cx, cy, r, startDeg);
  const end = polar(cx, cy, r, startDeg + sweep);
  const large = sweep > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function polar(cx: number, cy: number, r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
}

export default function FieldTimerSlide({
  meta,
  timer,
}: {
  meta: SlideMeta;
  timer: CountdownController;
}) {
  const selectedMinutes = timer.totalSeconds / 60;
  const protocol = timerProtocols[selectedMinutes] ?? timerProtocols[10];
  const progressSweep = timer.fractionRemaining * 360;
  const handAngle = (1 - timer.fractionRemaining) * 360;

  return (
    <SlideChrome
      meta={meta}
      tag={<span className="specimen-chip">Timer keeps running while you turn slides</span>}
    >
      <div className="timer-layout">
        {/* Left: brass & enamel dial */}
        <section className="specimen-card paper-grain-cream p-4 flex flex-col items-center" aria-label="Field timer dial">
          <div className="w-full flex items-center justify-between font-mono text-[10.5px] text-muted">
            <span>BRASS CASE · ENAMEL FACE</span>
            <span>{protocol.label} DIAL</span>
          </div>

          <svg viewBox="0 0 400 400" className="timer-dial-svg my-1" role="img" aria-label={`Field sketch timer showing ${formatMS(timer.displaySeconds)} remaining`}>
            <defs>
              <linearGradient id="bezelBrass" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#EED187" />
                <stop offset="32%" stopColor="#C79B3B" />
                <stop offset="68%" stopColor="#8F6922" />
                <stop offset="100%" stopColor="#E3C46E" />
              </linearGradient>
              <radialGradient id="enamelFace" cx="42%" cy="34%" r="72%">
                <stop offset="0%" stopColor="#FFFDF6" />
                <stop offset="100%" stopColor="#F2EBD9" />
              </radialGradient>
            </defs>

            <circle cx="200" cy="205" r="194" fill="#14251A" opacity="0.14" />
            <circle cx="200" cy="200" r="192" fill="url(#bezelBrass)" stroke="#6E511B" strokeWidth="2" />
            <circle cx="200" cy="200" r="179" fill="none" stroke="#F4DC97" strokeWidth="1.4" opacity="0.7" />

            {SCREW_ANGLES.map((ang) => {
              const p = polar(200, 200, 186, ang);
              return (
                <g key={ang}>
                  <circle cx={p.x} cy={p.y} r="4.2" fill="#8C6A26" stroke="#5E4518" strokeWidth="0.8" />
                  <line x1={p.x - 2.6} y1={p.y - 1} x2={p.x + 2.6} y2={p.y + 1} stroke="#F0D68A" strokeWidth="1.1" />
                </g>
              );
            })}

            <circle cx="200" cy="200" r="172" fill="url(#enamelFace)" stroke="#9C7B33" strokeWidth="2" />

            {/* Progress ring */}
            <circle cx="200" cy="200" r="161" fill="none" stroke="#EAE1C9" strokeWidth="8" />
            {timer.fractionRemaining > 0.001 ? (
              <path
                d={describeArc(200, 200, 161, -90, progressSweep)}
                fill="none"
                stroke={timer.status === 'done' ? '#9C4429' : '#BE5A3A'}
                strokeWidth="8"
                strokeLinecap="round"
              />
            ) : null}

            {/* Minute ticks and numerals */}
            {Array.from({ length: 60 }, (_, i) => {
              const major = i % 5 === 0;
              const deg = i * 6 - 90;
              const outer = polar(200, 200, 149, deg);
              const inner = polar(200, 200, major ? 137 : 143, deg);
              return (
                <line
                  key={i}
                  x1={outer.x.toFixed(2)}
                  y1={outer.y.toFixed(2)}
                  x2={inner.x.toFixed(2)}
                  y2={inner.y.toFixed(2)}
                  stroke={major ? '#223A2C' : '#8F957F'}
                  strokeWidth={major ? 2.2 : 1.1}
                  strokeLinecap="round"
                />
              );
            })}
            {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((n) => {
              const p = polar(200, 200, 121, n * 6 - 90);
              return n === 30 ? null : (
                <text
                  key={n}
                  x={p.x.toFixed(2)}
                  y={(p.y + 5).toFixed(2)}
                  textAnchor="middle"
                  fontFamily="'Courier Prime', monospace"
                  fontWeight="700"
                  fontSize="14.5"
                  fill="#4A5044"
                >
                  {n}
                </text>
              );
            })}

            {/* Faint botanical engraving */}
            <g opacity="0.1" transform="translate(200 192)">
              <path d="M -24 36 C -12 16, 4 -6, 24 -30" fill="none" stroke="#3E6B48" strokeWidth="4" strokeLinecap="round" />
              <ellipse cx="-16" cy="20" rx="16" ry="6" transform="rotate(-24 -16 20)" fill="#3E6B48" />
              <ellipse cx="10" cy="10" rx="16" ry="6" transform="rotate(-32 10 10)" fill="#3E6B48" />
              <ellipse cx="-2" cy="0" rx="14" ry="5" transform="rotate(-24 -2 0)" fill="#3E6B48" />
            </g>

            {/* Botanical leaf pointer */}
            <g transform={`rotate(${handAngle} 200 200)`}>
              <line x1="200" y1="206" x2="200" y2="86" stroke="#8C6A26" strokeWidth="4" strokeLinecap="round" />
              <path d="M 200 60 C 187 74, 188 92, 200 104 C 212 92, 213 74, 200 60 Z" fill="#BE5A3A" stroke="#8A3B22" strokeWidth="1" />
              <line x1="200" y1="66" x2="200" y2="98" stroke="#FBF8EF" strokeWidth="1.2" opacity="0.8" />
              <circle cx="200" cy="220" r="5" fill="#B88B3A" stroke="#6E511B" strokeWidth="1" />
            </g>
            <circle cx="200" cy="200" r="8.5" fill="url(#bezelBrass)" stroke="#5E4518" strokeWidth="1.2" />

            {/* Enamel digital inset window with tabular numerals */}
            <rect x="116" y="246" width="168" height="68" rx="9" fill="#F2EBD9" stroke="#B88B3A" strokeWidth="2.2" />
            <rect x="121" y="251" width="158" height="58" rx="6" fill="none" stroke="#D8C89E" strokeWidth="1" />
            <text
              x="200"
              y="293"
              textAnchor="middle"
              fontFamily="'Courier Prime', monospace"
              fontWeight="700"
              fontSize="44"
              fill={timer.status === 'done' ? '#9C4429' : '#223A2C'}
              style={{ fontVariantNumeric: 'tabular-nums' }}
              data-testid="timer-readout"
            >
              {formatMS(timer.displaySeconds)}
            </text>
          </svg>

          {/* Fixed-height status banner slot */}
          <div className="w-full h-11 flex items-center justify-center mt-1">
            {timer.status === 'done' ? (
              <div className="timer-done-pulse w-full rounded-md bg-berry px-3 py-2 text-cream font-bold text-[14px] text-center flex items-center justify-center gap-2" role="status" data-testid="timer-done-banner">
                <Timer size={16} className="shrink-0" aria-hidden="true" />
                <span>Time&apos;s up — put pencils down and compare sketches!</span>
              </div>
            ) : timer.status === 'running' ? (
              <div className="w-full rounded-md bg-fern-soft border border-fern/40 px-3 py-1.5 text-fern font-bold text-[13px] text-center flex items-center justify-center gap-2">
                <span className="timer-done-pulse inline-block w-2 h-2 rounded-full bg-fern" aria-hidden="true" />
                Sketching in progress — leave the eraser in your pocket
              </div>
            ) : (
              <p className="font-mono text-[12px] text-muted text-center m-0">
                {timer.status === 'paused'
                  ? 'Paused — press Start to resume where the group left off.'
                  : `${selectedMinutes}-minute protocol selected — press Start when pencils are out.`}
              </p>
            )}
          </div>
        </section>

        {/* Right: presets, controls and sketch protocol */}
        <div className="flex flex-col gap-3 min-h-0">
          <section className="specimen-card paper-grain-cream p-3.5" aria-label="Timer controls">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-muted">Duration presets</span>
              <div className="flex items-center gap-2" role="group" aria-label="Timer duration presets">
                {[5, 10, 15].map((min) => (
                  <button
                    key={min}
                    type="button"
                    className={`btn-herb px-4 py-1.5 ${timer.totalSeconds === min * 60 ? 'btn-herb-active' : ''}`}
                    aria-pressed={timer.totalSeconds === min * 60}
                    onClick={(e) => {
                      releasePointerFocus(e);
                      timer.setPreset(min * 60);
                    }}
                  >
                    {min} min
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              <button
                type="button"
                className={`btn-herb px-5 py-2 text-[15px] ${timer.status === 'running' ? 'btn-herb-active' : 'btn-berry'}`}
                onClick={(e) => {
                  releasePointerFocus(e);
                  timer.startPause();
                }}
              >
                {timer.status === 'running' ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                {timer.status === 'running' ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                className="btn-herb px-4 py-2 text-[15px]"
                onClick={(e) => {
                  releasePointerFocus(e);
                  timer.reset();
                }}
              >
                <RotateCcw size={15} aria-hidden="true" />
                Reset
              </button>
              <span className="font-mono text-[12px] text-muted ml-auto">
                {timer.status === 'running' ? 'Counts down by wall clock' : 'Ready when you are'}
              </span>
            </div>
          </section>

          <section className="specimen-card paper-grain-cream p-4 flex-1 flex flex-col" aria-label="Three-step sketch protocol">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-mono text-[11.5px] font-bold uppercase tracking-widest text-berry">
                <PencilRuler size={16} aria-hidden="true" />
                3-step sketch protocol
              </span>
              <span className="specimen-chip text-[11px]">{protocol.label} field protocol</span>
            </div>
            <p className="font-serif italic text-[17px] text-fern mt-2 mb-0">{protocol.focusLine}</p>

            <div className="mt-3 space-y-2.5">
              {protocol.steps.map((step, idx) => (
                <div key={step.timeLabel} className="bg-cream border border-rule rounded-md p-3 flex items-start gap-3">
                  <span className="shrink-0 w-24 text-center font-mono font-bold text-[12px] text-moss bg-manila rounded px-1.5 py-1.5 leading-tight">
                    {step.timeLabel}
                    <span className="block text-[10px] text-muted font-normal mt-0.5">Step {idx + 1}</span>
                  </span>
                  <div>
                    <h3 className="font-serif font-semibold text-[18px] text-moss leading-tight m-0">{step.title}</h3>
                    <p className="text-[13.5px] leading-snug text-ink-soft mt-1 mb-0">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="bg-manila border border-rule-strong rounded-md px-3 py-2.5">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-muted m-0">On the sketch board</p>
              <p className="text-[12.5px] text-ink leading-snug mt-1 mb-0">HB pencil, waterproof notebook, steel rule, hand lens. No eraser.</p>
            </div>
            <div className="bg-fern-soft border border-fern/30 rounded-md px-3 py-2.5">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-fern m-0">Field facilitation tip</p>
              <p className="text-[12.5px] text-ink leading-snug mt-1 mb-0">Turn to Look-Alikes while timing — this dial keeps counting.</p>
            </div>
          </div>
        </div>
      </div>
    </SlideChrome>
  );
}
