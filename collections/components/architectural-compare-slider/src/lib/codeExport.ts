import sliderSource from '../components/RegistrationCompareSlider.tsx?raw';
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
 * Both modules are embedded verbatim from their real source via Vite `?raw`
 * imports so the copied code is byte-for-byte what runs in the live bench.
 * Host requirements: React + Tailwind CSS only. Zero icon packages or CDNs.
 */
export function buildExportedTsx(options: CodeExportOptions): string {
  const { damping, showPills, beforeLabel, afterLabel, initialSplit } = options;

  const header = `/**
 * ${content.brand} — RegistrationCompareSlider (Print Proof Before/After)
 *
 * Self-contained React + Tailwind CSS export (MIT).
 * Includes:
 *   1. RegistrationCompareSlider — spring-smoothed 16:10 viewport with vernier ruler
 *      and brass registration crosshair carriage
 *   2. CompareAudioEngine        — procedural Web Audio detent ticks (no audio files)
 *   3. ExampleProofStage         — wiring example with your current press settings
 *
 * Host requirements: React 18/19 and Tailwind CSS 4. Pass any two pixel-aligned
 * React nodes (inline SVG plates, <canvas>, or identically cropped <img> layers).
 */`;

  const example = `
/** Minimal inline SVG proof layers so the example renders with zero asset files. */
function SampleKeyPlate() {
  return (
    <svg viewBox="0 0 1600 1000" className="h-full w-full" aria-hidden="true">
      <rect width="1600" height="1000" fill="#F4EDDC" />
      {Array.from({ length: 26 }, (_, i) => (
        <line key={i} x1={80 + i * 56} y1="0" x2={320 + i * 56} y2="1000" stroke="#231F1B" strokeOpacity="0.16" strokeWidth="3" />
      ))}
      <circle cx="800" cy="500" r="260" fill="none" stroke="#231F1B" strokeWidth="10" />
      <circle cx="800" cy="500" r="170" fill="none" stroke="#231F1B" strokeWidth="5" />
    </svg>
  );
}

function SampleOverprint() {
  return (
    <svg viewBox="0 0 1600 1000" className="h-full w-full" aria-hidden="true">
      <rect width="1600" height="1000" fill="#1D3B63" />
      <circle cx="800" cy="500" r="260" fill="#E4572E" />
      <circle cx="800" cy="500" r="170" fill="#F4EDDC" />
    </svg>
  );
}

export function ExampleProofStage() {
  const audioRef = useRef<CompareAudioEngine | null>(null);

  const unlockAudioFromGesture = () => {
    if (!audioRef.current) {
      audioRef.current = new CompareAudioEngine(false);
    }
    // Called strictly inside pointer/keyboard user-gesture handlers.
    audioRef.current.unlock();
  };

  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-[#211D19] p-4 sm:p-8">
      <div className="w-full max-w-200 rounded-[8px] border-2 border-[#161310] bg-[#EFE6D2] p-3 shadow-[10px_12px_0_rgba(12,10,8,0.42)] sm:p-4">
        <RegistrationCompareSlider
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
          before={<SampleKeyPlate />}
          after={<SampleOverprint />}
        />
      </div>
    </main>
  );
}
`;

  return [header, sliderSource.trim(), audioSource.trim(), example.trim()].join('\n\n') + '\n';
}
