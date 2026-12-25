import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Pause, Play, Radio, Square, Volume2 } from 'lucide-react';
import { content } from '../content';
import { soundscapeEngine, type SoundChannelId } from '../lib/soundscapes';
import { playSound } from '../sound';

const timeFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: content.profile.timezone,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const BAR_COUNT = 28;

export default function SoundscapeDeck({ now }: { now: Date }) {
  const snapshot = useSyncExternalStore(soundscapeEngine.subscribe, soundscapeEngine.getSnapshot);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasSupported, setCanvasSupported] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) {
      setCanvasSupported(false);
      return undefined;
    }

    let rafId: number | null = null;
    const data = new Uint8Array(64);

    const draw = () => {
      const parentWidth = canvas.clientWidth || 480;
      const parentHeight = canvas.clientHeight || 88;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(parentWidth * dpr) || canvas.height !== Math.round(parentHeight * dpr)) {
        canvas.width = Math.round(parentWidth * dpr);
        canvas.height = Math.round(parentHeight * dpr);
      }
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = parentWidth;
      const h = parentHeight;
      ctx2d.clearRect(0, 0, w, h);

      // Faint LCD horizontal graticule lines
      ctx2d.strokeStyle = 'rgba(167, 199, 150, 0.09)';
      ctx2d.lineWidth = 1;
      for (let gy = h * 0.25; gy < h; gy += h * 0.25) {
        ctx2d.beginPath();
        ctx2d.moveTo(0, gy);
        ctx2d.lineTo(w, gy);
        ctx2d.stroke();
      }

      const analyser = soundscapeEngine.getAnalyser();
      if (analyser && snapshot.anyPlaying) {
        analyser.getByteFrequencyData(data);
      } else {
        data.fill(0);
      }

      const gap = 3;
      const barW = (w - gap * (BAR_COUNT - 1)) / BAR_COUNT;
      const colors = ['#A7C796', '#8CC6CE', '#E6B35A'];

      for (let i = 0; i < BAR_COUNT; i++) {
        // Logarithmic-ish bin grouping so lows and highs both read clearly.
        const bin = Math.min(data.length - 1, Math.floor(Math.pow(i / BAR_COUNT, 1.45) * 52));
        const mag = snapshot.anyPlaying ? data[bin] / 255 : 0;
        const barH = Math.max(3, mag * (h - 10));
        const x = i * (barW + gap);
        const y = h - barH - 3;
        ctx2d.fillStyle = snapshot.anyPlaying
          ? colors[i < 10 ? 0 : i < 20 ? 1 : 2]
          : 'rgba(167, 199, 150, 0.24)';
        ctx2d.globalAlpha = snapshot.anyPlaying ? 0.65 + mag * 0.35 : 1;
        ctx2d.beginPath();
        ctx2d.roundRect(x, y, barW, barH, 2);
        ctx2d.fill();
      }
      ctx2d.globalAlpha = 1;

      if (snapshot.anyPlaying && !document.hidden) {
        rafId = window.requestAnimationFrame(draw);
      } else {
        rafId = null;
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        rafId = null;
      } else {
        draw();
      }
    };
    const onResize = () => draw();

    draw();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, [snapshot.anyPlaying, snapshot.revision]);

  useEffect(() => {
    return () => {
      soundscapeEngine.dispose();
    };
  }, []);

  const handleToggle = (id: SoundChannelId) => {
    playSound('tick');
    soundscapeEngine.toggleChannel(id);
  };

  const handleStopAll = () => {
    playSound('click');
    soundscapeEngine.stopAll();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Recorder top bar */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[#B8CBAE]">
            <Radio size={12} className="text-[#E6B35A]" />
            <p className="font-mono text-[8.5px] uppercase tracking-[0.14em]">{content.deck.eyebrow}</p>
          </div>
          <h2 className="mt-2 font-body text-[17px] font-bold tracking-[-0.02em] text-[#F4F1E6] sm:text-[18px]">
            {content.deck.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={handleStopAll}
          disabled={!snapshot.anyPlaying}
          className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/6 px-2.5 font-mono text-[9.5px] font-medium text-[#E9EFE3] transition hover:border-white/30 hover:bg-white/12 disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Square size={9} fill="currentColor" />
          {content.deck.stopAll}
        </button>
      </div>

      {/* Spectrum LCD */}
      <div className="mt-3.5 rounded-xl border border-white/10 bg-[#131E17] p-3">
        <div className="mb-2 flex items-center justify-between font-mono text-[9px] tracking-[0.08em] text-[#9AB48F]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`size-1.5 rounded-full ${snapshot.anyPlaying ? 'animate-pulse bg-[#A7C796]' : 'bg-white/30'}`}
              aria-hidden="true"
            />
            {snapshot.anyPlaying ? content.deck.monitoring : content.deck.standby}
          </span>
          <span>{content.deck.formatLabel}</span>
          <span>
            {content.deck.stationLabel} {timeFormatter.format(now)}
          </span>
        </div>
        {canvasSupported ? (
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={content.deck.spectrumAria}
            className="block h-22 w-full"
          />
        ) : (
          <p className="py-6 text-center font-mono text-[10px] text-[#A7C796]">
            {snapshot.anyPlaying ? content.deck.monitoring : content.deck.standby}
          </p>
        )}
      </div>

      {/* Three synthesis channels */}
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {content.deck.channels.map((channel) => {
          const id = channel.id as SoundChannelId;
          const level = snapshot.levels[id];
          const isOn = level > 0.01;
          const label = isOn
            ? content.deck.pauseChannel.replace('{name}', channel.label)
            : content.deck.playChannel.replace('{name}', channel.label);
          return (
            <div
              key={id}
              className={`rounded-xl border p-2.5 transition-colors duration-200 ${
                isOn ? 'border-white/20 bg-white/8' : 'border-white/8 bg-white/4'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="truncate font-mono text-[10px] font-semibold tracking-[0.06em] text-[#F2F0E4]">
                  {channel.short}
                </span>
                <span className="font-mono text-[9.5px] tabular-nums text-white/60">{Math.round(level * 100)}%</span>
              </div>
              <p className="mt-0.5 truncate font-mono text-[8px] text-white/45">{channel.detail}</p>
              <button
                type="button"
                onClick={() => handleToggle(id)}
                aria-pressed={isOn}
                aria-label={label}
                title={channel.label}
                className={`mt-2 flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg font-body text-[11px] font-semibold transition ${
                  isOn ? 'text-[#142018]' : 'bg-white/8 text-[#EDF0E6] hover:bg-white/15'
                }`}
                style={isOn ? { backgroundColor: channel.accent } : undefined}
              >
                {isOn ? <Pause size={11} fill="currentColor" /> : <Play size={11} fill="currentColor" />}
                {channel.label}
              </button>
              <label className="mt-2 flex items-center gap-1.5">
                <Volume2 size={10} className="shrink-0 text-white/45" aria-hidden="true" />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(level * 100)}
                  onChange={(event) => soundscapeEngine.setLevel(id, Number(event.target.value) / 100)}
                  aria-label={content.deck.levelLabel.replace('{name}', channel.label)}
                  className="h-1.5 w-full cursor-pointer rounded-lg"
                  style={{ accentColor: channel.accent }}
                />
              </label>
            </div>
          );
        })}
      </div>

      <p className="mt-auto pt-3 font-mono text-[8px] leading-relaxed tracking-wide text-white/55">{content.deck.note}</p>
    </div>
  );
}
