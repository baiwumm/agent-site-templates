import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { content } from './content';
import { CompareArtworkPair } from './components/PlateArtworkPair';
import { EditorialCompareSlider } from './components/EditorialCompareSlider';
import type { CompareSliderHandle } from './components/EditorialCompareSlider';
import { StageCornerChrome } from './components/StageCornerChrome';
import { getCompareAudio } from './lib/compareAudio';
import { buildExportedTsx } from './lib/codeExport';
import { useReducedMotion } from './hooks/useReducedMotion';
import type { CanvasTone, DampingMode, PlateId } from './types/compare';

export default function App() {
  const [activePlateId, setActivePlateId] = useState<PlateId>(content.plates[0].id);
  const [damping, setDamping] = useState<DampingMode>('silky');
  const [showPills, setShowPills] = useState(true);
  const [canvasTone, setCanvasTone] = useState<CanvasTone>('alabaster');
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
    () => content.canvasTones.find((tone) => tone.id === canvasTone)?.hex ?? content.palette.alabaster,
    [canvasTone],
  );

  const dampingLabel = useMemo(
    () => content.dampingModes.find((mode) => mode.id === damping)?.label ?? 'Silky',
    [damping],
  );

  // Memoize artwork node trees solely by activePlateId so dragging / pill / damping
  // state changes never reconcile the large SVG compositions.
  const beforeArtwork = useMemo(() => <CompareArtworkPair side="before" activePlate={activePlateId} />, [activePlateId]);
  const afterArtwork = useMemo(() => <CompareArtworkPair side="after" activePlate={activePlateId} />, [activePlateId]);

  const handleSliderInteract = useCallback(() => {
    // Invoked strictly inside trusted pointerdown / keydown handlers on the slider.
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
    // Direct user click: permitted to unlock/resume AudioContext here.
    audio.unlock();
    const nextMuted = !muted;
    setMuted(nextMuted);
    audio.setMuted(nextMuted);
    if (!nextMuted) {
      audio.tick(true, { reducedMotion: false });
    }
  }, [audio, muted]);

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
      className="relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden bg-[#F4F2EC] p-3 transition-colors duration-300 sm:p-8"
      style={{ backgroundColor: activeCanvasHex }}
    >
      {/* Museum-framed comparison component — zero navbars, heroes, sidebars or footers. */}
      <section
        aria-label={`${content.brand} before and after comparison`}
        className="w-full max-w-185 rounded-[22px] border border-[#E1DCD0] bg-[#FAF9F5] p-2.5 shadow-[0_24px_60px_-20px_rgba(28,25,23,0.12),0_4px_14px_rgba(28,25,23,0.04)] sm:p-3.5"
      >
        <EditorialCompareSlider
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

        {/* Archival plate caption, switcher pills and live telemetry */}
        <div className="mt-3 flex flex-col justify-between gap-3 px-1 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <div className="flex items-baseline gap-3">
              <h1 className="font-serif text-[21px] leading-tight font-semibold tracking-[-0.01em] text-[#1C1917] sm:text-[24px]">
                <span className="mr-2 font-medium text-[#78716C]">{activePlate.index} ·</span>
                {activePlate.title}
              </h1>
            </div>

            <div
              role="group"
              aria-label="Artwork pair selector"
              className="mt-2.5 flex flex-wrap items-center gap-1.5"
            >
              {content.plates.map((plate) => {
                const isActive = plate.id === activePlateId;
                return (
                  <button
                    key={plate.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handlePlateSelect(plate.id)}
                    className={`min-h-10 rounded-full px-3.5 py-1.5 font-sans text-[12.5px] font-medium outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#C89B63] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F5] ${
                      isActive
                        ? 'bg-[#1C1917] text-[#FAF9F5] shadow-sm'
                        : 'bg-transparent text-[#78716C] hover:bg-[#EFECE4] hover:text-[#1C1917]'
                    }`}
                  >
                    {plate.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-end sm:gap-1.5">
            <div className="font-mono text-[13px] font-medium tabular-nums text-[#1C1917]" aria-live="off">
              <span>{leftDisplay}%</span>
              <span className="mx-1.5 text-[#A8A29A]">/</span>
              <span>{rightDisplay}%</span>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-[#78716C]">
              <kbd className="inline-flex min-w-5 items-center justify-center rounded border border-[#E1DCD0] bg-[#F4F2EC] px-1 py-0.5 font-mono text-[10px] leading-none text-[#5E5752]">
                ←
              </kbd>
              <kbd className="inline-flex min-w-5 items-center justify-center rounded border border-[#E1DCD0] bg-[#F4F2EC] px-1 py-0.5 font-mono text-[10px] leading-none text-[#5E5752]">
                →
              </kbd>
              <span className="ml-1 font-sans">{content.slider.keyboardHint}</span>
            </div>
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
