import sliderSource from '../components/EditorialCompareSlider.tsx?raw';
import audioSource from './compareAudio.ts?raw';
import { content } from '../content';

export interface CodeExportOptions {
  damping: string;
  showPills: boolean;
  beforeLabel: string;
  afterLabel: string;
  initialSplit: number;
}

/**
 * Produces a single, self-contained `.tsx` file string for the Code drawer.
 *
 * The exported component and audio engine are embedded verbatim from their real
 * source modules via Vite `?raw` imports, so the copy-pasted code is byte-for-byte
 * the implementation running in the live demo — never a simplified mock.
 *
 * Only dependency: `react` (plus Tailwind CSS in the host project). Zero CDNs,
 * zero icon packages, zero external audio or image URLs.
 */
export function buildExportedTsx(options: CodeExportOptions): string {
  const { damping, showPills, beforeLabel, afterLabel, initialSplit } = options;

  const header = `/**
 * ${content.brand} — Editorial Before & After Compare Slider
 *
 * Self-contained React + Tailwind CSS export (MIT).
 * Includes:
 *   1. EditorialCompareSlider  — spring-smoothed 16:10 compare viewport
 *   2. CompareAudioEngine      — procedural Web Audio vernier ticks (no audio files)
 *   3. ExampleCompareStage     — wiring example with your current studio settings
 *
 * Host requirements: React 19 (or 18) and Tailwind CSS 4. Nothing else.
 * Replace "./before.webp" and "./after.webp" in ExampleCompareStage with your own
 * pixel-aligned images or inline SVG layers.
 */`;

  const example = `
/**
 * Example stage wiring. Replace the two <img> layers with any aligned pair
 * (SVG illustrations, canvas renders, or two identically framed photographs).
 */
export function ExampleCompareStage() {
  const audioRef = useRef<CompareAudioEngine | null>(null);

  const unlockAudioFromGesture = () => {
    if (!audioRef.current) {
      audioRef.current = new CompareAudioEngine(false);
    }
    // Called strictly inside pointer/keyboard user-gesture handlers.
    audioRef.current.unlock();
  };

  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-[#F4F2EC] p-4 sm:p-8">
      <div className="w-full max-w-185 rounded-[22px] border border-[#E1DCD0] bg-[#FAF9F5] p-2.5 shadow-[0_24px_60px_-20px_rgba(28,25,23,0.12)] sm:p-3.5">
        <EditorialCompareSlider
          damping="${damping}"
          showPills={${showPills ? 'true' : 'false'}}
          initialSplit={${initialSplit}}
          beforeLabel="${beforeLabel}"
          afterLabel="${afterLabel}"
          ariaLabel="${content.slider.ariaLabel}"
          onInteract={() => unlockAudioFromGesture()}
          onDetent={(_split, isCenter) =>
            audioRef.current?.tick(isCenter, { reducedMotion: false })
          }
          before={
            <img
              src="./before.webp"
              alt="Before transformation"
              className="h-full w-full object-cover"
            />
          }
          after={
            <img
              src="./after.webp"
              alt="After transformation"
              className="h-full w-full object-cover"
            />
          }
        />
      </div>
    </main>
  );
}
`;

  return [header, sliderSource.trim(), audioSource.trim(), example.trim()].join('\n\n') + '\n';
}
