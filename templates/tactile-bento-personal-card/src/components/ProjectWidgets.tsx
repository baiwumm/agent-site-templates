import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Pause, Play, RotateCcw } from 'lucide-react';
import { content } from '../content';
import { playSound } from '../sound';

function channelLuminance(channel: number) {
  const value = channel / 255;
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function contrastRatio(hex: string, comparison = '#FFFFFF') {
  const luminance = (color: string) => {
    const rgb = color.match(/[\da-f]{2}/gi)?.map((part) => parseInt(part, 16)) ?? [0, 0, 0];
    return 0.2126 * channelLuminance(rgb[0]) + 0.7152 * channelLuminance(rgb[1]) + 0.0722 * channelLuminance(rgb[2]);
  };
  const first = luminance(hex);
  const second = luminance(comparison);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

export function ChromaGridWidget() {
  const project = content.projects.chroma;
  const [selected, setSelected] = useState(0);
  const accent = project.colors[selected].value;
  const ratio = useMemo(() => contrastRatio(accent), [accent]);
  const actionText = contrastRatio(accent, '#14161B') > ratio ? '#14161B' : '#FFFFFF';

  const selectColor = (index: number) => {
    setSelected(index);
    playSound('pop');
  };

  return (
    <div className="mt-5 rounded-control border border-stone bg-[#F7F5F0] p-3.5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-ink">{project.widgetLabel}</p>
          <p className="mt-0.5 text-[10px] text-ink/60">{project.widgetHint}</p>
        </div>
        <div className="flex gap-2" aria-label={project.widgetLabel}>
          {project.colors.map((color, index) => (
            <button
              key={color.name}
              type="button"
              aria-label={project.colorTokenLabel.replace('{color}', color.name)}
              aria-pressed={selected === index}
              onClick={() => selectColor(index)}
              className={`grid h-7 w-7 place-items-center rounded-full border-2 transition duration-200 hover:scale-110 active:scale-90 ${selected === index ? 'border-ink bg-white shadow-sm' : 'border-transparent'}`}
            >
              <span className="grid h-4 w-4 place-items-center rounded-full" style={{ backgroundColor: color.value }}>
                {selected === index && <Check size={10} strokeWidth={3} color={index === 0 ? 'white' : '#14161B'} />}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-[10px] border border-ink/10 bg-white shadow-sm" aria-label={project.previewLabel}>
        <div className="flex h-7 items-center gap-1.5 border-b border-ink/10 bg-white px-2.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF605C]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#FFBD2E]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#28CA42]" />
          <span className="ml-auto h-1.5 w-12 rounded-full bg-ink/5" />
        </div>
        <div className="grid grid-cols-[38px_1fr]">
          <div className="flex flex-col items-center gap-2 border-r border-ink/10 py-3" style={{ backgroundColor: `${accent}0D` }}>
            {[0, 1, 2].map((item) => (
              <span key={item} className="h-4 w-4 rounded-[4px]" style={{ backgroundColor: item === 0 ? accent : '#14161B0D' }} />
            ))}
          </div>
          <div className="p-3.5">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-6 w-6 rounded-md transition-colors duration-300" style={{ backgroundColor: accent }} />
              <div>
                <p className="font-mono text-[7px] uppercase tracking-wider text-ink/60">{project.tokenPath}</p>
                <p className="font-mono text-[8px] font-medium text-ink/70">{accent.toUpperCase()}</p>
              </div>
              <span className="ml-auto rounded-full px-2 py-1 font-mono text-[7px] text-ink" style={{ backgroundColor: `${accent}12` }}>
                {ratio.toFixed(2)}:1
              </span>
            </div>
            <p className="font-display text-[13px] font-bold leading-tight text-ink">{project.previewTitle}</p>
            <p className="mt-1 text-[8px] leading-relaxed text-ink/60">{project.previewBody}</p>
            <div className="mt-3 flex items-center gap-2">
              <span className="rounded-md px-2.5 py-1.5 font-display text-[8px] font-bold transition-colors duration-300" style={{ backgroundColor: accent, color: actionText }}>
                {project.previewAction}
              </span>
              <span className="h-1.5 w-10 rounded-full" style={{ backgroundColor: `${accent}33` }} />
              <span className="h-1.5 w-5 rounded-full bg-ink/5" />
            </div>
          </div>
        </div>
      </div>
      <div className="mt-2.5 flex items-center justify-between font-mono text-[8px] text-ink/60">
        <span>{project.contrastLabel}</span>
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />{project.colors[selected].name} · token-0{selected + 1}</span>
      </div>
    </div>
  );
}

export function PulseTimerWidget() {
  const project = content.projects.pulse;
  const [duration, setDuration] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const endAt = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    const updateRemaining = () => {
      if (endAt.current === null) return;
      setRemaining(Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000)));
    };
    updateRemaining();
    const timer = window.setInterval(updateRemaining, 250);
    document.addEventListener('visibilitychange', updateRemaining);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', updateRemaining);
    };
  }, [running]);

  useEffect(() => {
    if (remaining !== 0 || !running) return;
    endAt.current = null;
    setRunning(false);
    playSound('success');
  }, [remaining, running]);

  const toggleTimer = () => {
    if (running) {
      if (endAt.current !== null) setRemaining(Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000)));
      endAt.current = null;
      setRunning(false);
    } else {
      const nextRemaining = remaining === 0 ? duration : remaining;
      endAt.current = Date.now() + nextRemaining * 1000;
      setRemaining(nextRemaining);
      setRunning(true);
    }
    playSound('pop');
  };

  const resetTimer = () => {
    endAt.current = null;
    setRunning(false);
    setRemaining(duration);
    playSound('click');
  };

  const chooseDuration = (minutes: number) => {
    endAt.current = null;
    setDuration(minutes * 60);
    setRemaining(minutes * 60);
    setRunning(false);
    playSound('tick');
  };

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const progress = remaining / duration;
  const minutes = Math.floor(remaining / 60).toString().padStart(2, '0');
  const seconds = (remaining % 60).toString().padStart(2, '0');
  const status = remaining === 0 ? project.complete : running ? project.running : project.paused;

  return (
    <div className="mt-5 rounded-control border border-stone bg-[#F7F5F0] p-3.5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-ink">{project.widgetLabel}</p>
          <p className="mt-0.5 text-[10px] text-ink/60">{project.widgetHint}</p>
        </div>
        <div className="flex rounded-full border border-stone bg-white p-0.5">
          {[5, 25].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => chooseDuration(value)}
              aria-pressed={duration === value * 60}
              className={`rounded-full px-2 py-1 font-mono text-[8px] transition ${duration === value * 60 ? 'bg-ink text-white' : 'text-ink/60 hover:text-ink'}`}
            >
              {value === 5 ? project.minutesFive : project.minutesTwentyFive}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-1 flex items-center gap-4">
        <button
          type="button"
          onClick={toggleTimer}
          className="group relative grid h-[136px] w-[136px] shrink-0 place-items-center rounded-full outline-offset-4 transition active:scale-95"
          aria-label={running ? project.pause : project.start}
        >
          <svg viewBox="0 0 124 124" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="62" cy="62" r={radius} fill="white" stroke="#E6E2D8" strokeWidth="5" />
            <circle
              cx="62"
              cy="62"
              r={radius}
              fill="none"
              stroke={running ? '#F97316' : '#2563EB'}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              className="transition-[stroke-dashoffset,stroke] duration-500"
            />
            <circle cx="62" cy="10" r="3" fill={running ? '#F97316' : '#2563EB'} className={running ? 'animate-pulse' : ''} />
          </svg>
          <span className="relative z-10 text-center">
            <span className="block font-mono text-[22px] font-medium tracking-[-0.06em] text-ink">{minutes}:{seconds}</span>
            <span className="mt-1 flex items-center justify-center gap-1 font-display text-[8px] font-bold uppercase tracking-[0.13em] text-ink/60">
              {running ? <Pause size={9} fill="currentColor" /> : <Play size={9} fill="currentColor" />}
              {project.sessionLabel}
            </span>
          </span>
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${running ? 'animate-pulse bg-tangerine' : remaining === 0 ? 'bg-emerald' : 'bg-cobalt'}`} />
            <span className="font-mono text-[8px] uppercase tracking-wider text-ink/60">{running ? project.liveSession : project.menuBar}</span>
          </div>
          <p className="mt-2 font-display text-[13px] font-bold leading-snug text-ink" aria-live="polite">{status}</p>
          <div className="mt-3 space-y-2">
            {project.settings.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-2 text-[8px]">
                <span className="text-ink/60">{label}</span>
                <span className="truncate font-medium text-ink/65">{value}</span>
              </div>
            ))}
          </div>
          <button type="button" onClick={resetTimer} className="mt-3 inline-flex items-center gap-1.5 font-display text-[9px] font-bold text-ink/60 transition hover:text-cobalt">
            <RotateCcw size={11} /> {project.reset}
          </button>
        </div>
      </div>
    </div>
  );
}
