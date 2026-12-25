import { useMemo } from 'react';
import { useSyncExternalStore } from 'react';
import { Check, Play, Mountain } from 'lucide-react';
import { content } from '../content';
import { soundscapeEngine, type SoundMix } from '../lib/soundscapes';
import { playSound } from '../sound';

/** Small deterministic contour stamp illustration per habitat. */
function ContourStamp({ seed, accent, active }: { seed: number; accent: string; active: boolean }) {
  const contours = useMemo(() => {
    const lines: string[] = [];
    for (let ring = 0; ring < 6; ring++) {
      const rx = 8 + ring * 5.4;
      const ry = 5 + ring * 3.8;
      const pts: string[] = [];
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const wobble = 1 + 0.14 * Math.sin(a * 3 + seed * 0.17 + ring) + 0.08 * Math.cos(a * 5 - seed * 0.09);
        const cx = 32 + Math.sin(seed + ring * 0.7) * 3;
        const cy = 28 + Math.cos(seed * 0.5 + ring) * 2;
        pts.push(`${(cx + Math.cos(a) * rx * wobble).toFixed(1)},${(cy + Math.sin(a) * ry * wobble).toFixed(1)}`);
      }
      lines.push(pts.join(' '));
    }
    return lines;
  }, [seed]);

  return (
    <svg viewBox="0 0 64 56" className="size-full" aria-hidden="true">
      <rect width="64" height="56" fill={active ? accent : '#E8E3D1'} />
      {contours.map((pts, i) => (
        <polygon
          key={i}
          points={pts}
          fill="none"
          stroke={active ? '#F4F1E6' : accent}
          strokeOpacity={active ? 0.85 : 0.55 + i * 0.07}
          strokeWidth={i === 0 ? 1.6 : 1}
        />
      ))}
      <circle cx={32 + (seed % 7) - 3} cy={28} r="2.6" fill={active ? '#E6B35A' : accent} />
    </svg>
  );
}

function isSameMix(current: SoundMix, targetMix: SoundMix): boolean {
  return (
    Math.abs(current.rain - targetMix.rain) < 0.015 &&
    Math.abs(current.creek - targetMix.creek) < 0.015 &&
    Math.abs(current.crickets - targetMix.crickets) < 0.015
  );
}

export default function ExpeditionPresets() {
  const snapshot = useSyncExternalStore(soundscapeEngine.subscribe, soundscapeEngine.getSnapshot);

  const recall = (item: (typeof content.presets.items)[number]) => {
    soundscapeEngine.applyMix(item.mix);
    playSound('success');
  };

  return (
    <div className="mt-4 flex flex-1 flex-col gap-2.5">
      {content.presets.items.map((item) => {
        const onDeck = isSameMix(snapshot.levels, item.mix);
        return (
          <div
            key={item.id}
            className={`group flex items-center gap-3 rounded-xl border p-2.5 transition-all duration-200 ${
              onDeck ? 'border-moss bg-moss/6 shadow-[0_2px_0_rgba(59,93,67,0.14)]' : 'border-stone bg-canvas/65 hover:border-moss/40'
            }`}
          >
            <div className="size-13 shrink-0 overflow-hidden rounded-lg border border-ink/10">
              <ContourStamp seed={item.seed} accent={item.accent} active={onDeck} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate font-display text-[13px] font-bold text-ink">{item.name}</p>
                {onDeck ? (
                  <span className="shrink-0 rounded bg-moss px-1.5 py-0.5 font-mono text-[7px] font-bold tracking-wider text-white">
                    {content.presets.activeBadge}
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 font-mono text-[8.5px] text-moss">{item.region} · {item.weather}</p>
              <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-ink/60">{item.note}</p>
              <button
                type="button"
                aria-pressed={onDeck}
                onClick={() => recall(item)}
                className={`mt-2 inline-flex min-h-7 items-center gap-1 rounded-md px-2.5 font-body text-[10px] font-bold transition ${
                  onDeck
                    ? 'bg-moss/15 text-moss hover:bg-moss/20'
                    : 'bg-moss text-white hover:bg-moss-dark'
                }`}
              >
                {onDeck ? <Check size={10} strokeWidth={3} /> : <Play size={9} fill="currentColor" />}
                {onDeck ? content.presets.activeRecall : content.presets.recall}
              </button>
            </div>
          </div>
        );
      })}
      <div className="mt-auto flex items-center gap-1.5 pt-1 text-[9px] text-ink/55">
        <Mountain size={11} className="text-ochre" />
        <span>{content.presets.subtitle}</span>
      </div>
    </div>
  );
}
