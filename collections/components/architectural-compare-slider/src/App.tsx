import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { content } from './content';
import { ProofArtworkPair } from './components/ProofArtworkPair';
import { RegistrationCompareSlider } from './components/RegistrationCompareSlider';
import type { CompareSliderHandle } from './components/RegistrationCompareSlider';
import { StageCornerChrome } from './components/StageCornerChrome';
import { getCompareAudio } from './lib/compareAudio';
import { buildExportedTsx } from './lib/codeExport';
import { useReducedMotion } from './hooks/useReducedMotion';
import type { CanvasTone, DampingMode, PlateId } from './types/compare';

function PressMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="3" width="26" height="26" rx="3" fill="#E4572E" stroke="#1B1713" strokeWidth="2" />
      <circle cx="16" cy="16" r="6" stroke="#F4EDDC" strokeWidth="2" />
      <path d="M16 6v20M6 16h20" stroke="#F4EDDC" strokeWidth="1.8" />
    </svg>
  );
}

export default function App() {
  const [activePlateId, setActivePlateId] = useState<PlateId>(content.plates[0].id);
  const [damping, setDamping] = useState<DampingMode>('silky');
  const [showPills, setShowPills] = useState(true);
  const [canvasTone, setCanvasTone] = useState<CanvasTone>('walnut');
  const [muted, setMuted] = useState(false);
  const [splitPercent, setSplitPercent] = useState<number>(content.initialSplit);
  const [isSweeping, setIsSweeping] = useState(false);
  const handleSweepChange = useCallback((sweeping: boolean) => setIsSweeping(sweeping), []);

  const sliderRef = useRef<CompareSliderHandle | null>(null);
  const reducedMotion = useReducedMotion();
  const audio = useMemo(() => getCompareAudio(), []);

  useEffect(() => {
    audio.setMuted(muted);
  }, [audio, muted]);

  const activePlate = useMemo(
    () => content.plates.find((plate) => plate.id === activePlateId) ?? content.plates[0],
    [activePlateId],
  );

  const activeCanvasHex = useMemo(
    () => content.canvasTones.find((tone) => tone.id === canvasTone)?.hex ?? content.canvasTones[0].hex,
    [canvasTone],
  );

  const dampingLabel = useMemo(
    () => content.dampingModes.find((mode) => mode.id === damping)?.label ?? 'Damped',
    [damping],
  );

  // Memoize SVG trees by plate id so carriage dragging never reconciles vector paths.
  const beforeArtwork = useMemo(() => <ProofArtworkPair side="before" activePlate={activePlateId} />, [activePlateId]);
  const afterArtwork = useMemo(() => <ProofArtworkPair side="after" activePlate={activePlateId} />, [activePlateId]);

  const handleSliderInteract = useCallback(() => {
    audio.unlock();
  }, [audio]);

  const handleDetent = useCallback(
    (_split: number, isCenter: boolean) => {
      audio.tick(isCenter, { reducedMotion });
    },
    [audio, reducedMotion],
  );

  const handleSplitChange = useCallback((percent: number) => {
    setSplitPercent(percent);
  }, []);

  const handlePlateSelect = useCallback(
    (id: PlateId) => {
      audio.unlock();
      if (id !== activePlateId) {
        audio.plateClick();
        setActivePlateId(id);
      }
    },
    [activePlateId, audio],
  );

  const handleToggleMute = useCallback(() => {
    audio.unlock();
    const nextMuted = !muted;
    setMuted(nextMuted);
    audio.setMuted(nextMuted);
    if (!nextMuted) {
      audio.tick(true, { reducedMotion: false });
    }
  }, [audio, muted, reducedMotion]);

  const handleAutoSweep = useCallback(() => {
    audio.unlock();
    sliderRef.current?.playSweep();
  }, [audio]);

  const handleResetSplit = useCallback(() => {
    audio.unlock();
    sliderRef.current?.stopSweep();
    setIsSweeping(false);
    sliderRef.current?.setSplit(content.resetSplit);
  }, [audio]);

  const handleDampingChange = useCallback((mode: DampingMode) => setDamping(mode), []);
  const handleCanvasToneChange = useCallback((tone: CanvasTone) => setCanvasTone(tone), []);

  const exportedCode = useMemo(
    () =>
      buildExportedTsx({
        damping,
        showPills,
        beforeLabel: activePlate.beforeLabel,
        afterLabel: activePlate.afterLabel,
        initialSplit: content.initialSplit,
      }),
    [activePlate.afterLabel, activePlate.beforeLabel, damping, showPills],
  );

  const leftDisplay = Math.min(100, Math.max(0, splitPercent));
  const rightDisplay = 100 - leftDisplay;

  return (
    <main
      className="proof-bench-grid relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden px-3 pt-6 pb-28 transition-colors duration-300 sm:px-6 sm:pt-8 sm:pb-28"
      style={{ backgroundColor: activeCanvasHex }}
    >
      <section
        aria-label={`${content.brand} ink plate comparison`}
        className="w-full max-w-200 overflow-hidden rounded-[8px] border-2 border-[#161310] bg-[#EFE6D2] shadow-[10px_12px_0_rgba(12,10,8,0.42)]"
      >
        {/* Press job header strip */}
        <header className="flex items-center justify-between gap-3 border-b-2 border-[#1B1713] bg-[#E4D6B8] px-3.5 py-2.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <PressMark className="size-7 shrink-0" />
            <span className="font-display text-[18px] leading-none font-extrabold tracking-[-0.03em] text-[#1B1713] uppercase sm:text-[20px]">
              {content.brand}
            </span>
            <span className="hidden rounded-[3px] border border-[#1B1713]/35 px-1.5 py-0.5 font-mono text-[9.5px] font-medium tracking-[0.08em] text-[#4A4035] sm:inline-block">
              {content.benchCode}
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[10.5px] tracking-[0.06em] text-[#3B332A]">
            <span className="hidden md:inline">{content.paperStock}</span>
            <span className="rounded-[3px] bg-[#1B1713] px-2 py-1 font-semibold text-[#F4EDDC]">JOB {activePlate.code}</span>
          </div>
        </header>

        {/* Print bed viewport */}
        <div className="px-3 pt-3 sm:px-4 sm:pt-4">
          <RegistrationCompareSlider
            ref={sliderRef}
            before={beforeArtwork}
            after={afterArtwork}
            beforeLabel={activePlate.beforeLabel}
            afterLabel={activePlate.afterLabel}
            initialSplit={content.initialSplit}
            minSplit={content.minSplit}
            maxSplit={content.maxSplit}
            homeSplit={content.homeSplit}
            endSplit={content.endSplit}
            detentStep={content.detentStep}
            damping={damping}
            showPills={showPills}
            reducedMotion={reducedMotion}
            ariaLabel={content.slider.ariaLabel}
            onInteract={handleSliderInteract}
            onDetent={handleDetent}
            onSplitChange={handleSplitChange}
            onSweepChange={handleSweepChange}
          />
        </div>

        {/* Proof docket strip */}
        <div className="px-3.5 pt-3 pb-3.5 sm:px-5 sm:pb-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="rounded-[3px] bg-[#E4572E] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#1B1713]">
                  {activePlate.index}
                </span>
                <h1 className="font-display text-[18px] leading-tight font-bold tracking-[-0.02em] text-[#1B1713] sm:text-[21px]">
                  {activePlate.title}
                </h1>
              </div>
              <p className="mt-1 max-w-xl text-[11.5px] leading-snug text-[#5B5146]">{activePlate.pressNote}</p>
            </div>

            {/* Live ink coverage meter */}
            <div className="w-full shrink-0 sm:w-48">
              <div className="flex items-baseline justify-between font-mono text-[12px] font-bold tabular-nums text-[#1B1713]" aria-live="off">
                <span>{leftDisplay}%</span>
                <span className="text-[9.5px] font-medium tracking-[0.1em] text-[#6E6255]">INK COVERAGE</span>
                <span>{rightDisplay}%</span>
              </div>
              <div className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-[2px] border border-[#1B1713]" aria-hidden="true">
                <div
                  className="h-full transition-[width] duration-75"
                  style={{ width: `${leftDisplay}%`, backgroundColor: activePlate.coverageLeft }}
                />
                <div
                  className="h-full transition-[width] duration-75"
                  style={{ width: `${rightDisplay}%`, backgroundColor: activePlate.coverageRight }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-[#6E6255]">
                <kbd className="rounded-[2px] border border-[#B9AB90] bg-[#F7F1E3] px-1 font-mono text-[9.5px] text-[#3B332A]">←</kbd>
                <kbd className="rounded-[2px] border border-[#B9AB90] bg-[#F7F1E3] px-1 font-mono text-[9.5px] text-[#3B332A]">→</kbd>
                <span className="ml-0.5">{content.slider.keyboardHint}</span>
              </div>
            </div>
          </div>

          {/* Ink-recipe plate selector */}
          <div
            role="group"
            aria-label="Proof plate selector"
            className="mt-3 grid grid-cols-3 gap-2 border-t border-dashed border-[#B9AB90] pt-3"
          >
            {content.plates.map((plate) => {
              const isActive = plate.id === activePlateId;
              return (
                <button
                  key={plate.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handlePlateSelect(plate.id)}
                  className={`flex min-h-10 items-center justify-center gap-1.5 rounded-[4px] border px-2 py-1.5 text-left outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#E4572E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EFE6D2] sm:gap-2.5 sm:px-3 ${
                    isActive
                      ? 'border-[#1B1713] bg-[#1B1713] text-[#F4EDDC] shadow-[2px_2px_0_#E4572E]'
                      : 'border-[#C9BCA1] bg-[#F7F1E3] text-[#3B332A] hover:border-[#1B1713] hover:bg-[#EFE6D2]'
                  }`}
                >
                  <span className="hidden items-center -space-x-1 sm:flex" aria-hidden="true">
                    {plate.inks.map((hex) => (
                      <span
                        key={hex}
                        className="size-3 rounded-full border border-[#161310]/70"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                  <span className="truncate font-sans text-[11.5px] font-semibold sm:text-[12.5px]">{plate.tabLabel}</span>
                  <span className={`hidden font-mono text-[10px] lg:inline ${isActive ? 'text-[#F4EDDC]/60' : 'text-[#7A6E5E]'}`}>
                    {plate.index}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <StageCornerChrome
        muted={muted}
        onToggleMute={handleToggleMute}
        damping={damping}
        onDampingChange={handleDampingChange}
        showPills={showPills}
        onShowPillsChange={setShowPills}
        canvasTone={canvasTone}
        onCanvasToneChange={handleCanvasToneChange}
        isSweeping={isSweeping}
        onAutoSweep={handleAutoSweep}
        onResetSplit={handleResetSplit}
        exportedCode={exportedCode}
        dampingLabel={dampingLabel}
      />
    </main>
  );
}
