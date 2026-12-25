import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  Ref,
} from 'react';

/**
 * Casa Meridiana — Editorial Before/After Compare Slider
 *
 * Self-contained React + Tailwind CSS component. Depends only on `react` (no icon
 * package, no audio library, no external network requests). Pass any two aligned
 * visual layers (`before` and `after` ReactNode elements, e.g. two matching <img>
 * tags or inline SVGs) and they are clipped cleanly by the divider hairline.
 */

export type DampingPreset = 'silky' | 'snappy' | 'direct';

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
}

export interface CompareSliderHandle {
  setSplit: (percent: number) => void;
  playSweep: () => void;
  stopSweep: () => void;
}

export interface EditorialCompareSliderProps {
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  initialSplit?: number;
  minSplit?: number;
  maxSplit?: number;
  homeSplit?: number;
  endSplit?: number;
  detentStep?: number;
  damping?: DampingPreset;
  springConfig?: SpringConfig;
  showPills?: boolean;
  reducedMotion?: boolean;
  ariaLabel?: string;
  className?: string;
  /** Fires when crossing a detent multiple (e.g. every 5%). Safe to wire to Web Audio. */
  onDetent?: (split: number, isCenter: boolean) => void;
  /** Fires inside trusted pointer/key user gestures so callers may unlock Web Audio. */
  onInteract?: (kind: 'pointer' | 'keyboard') => void;
  /** Reports the rounded integer left-hand percentage for external readouts. */
  onSplitChange?: (percent: number) => void;
  /** Reports when automated pendulum sweeps start or stop. */
  onSweepChange?: (sweeping: boolean) => void;
}

const SPRING_PRESETS: Record<DampingPreset, SpringConfig> = {
  silky: { stiffness: 165, damping: 24, mass: 1 },
  snappy: { stiffness: 360, damping: 34, mass: 1 },
  direct: { stiffness: 980, damping: 62, mass: 1 },
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const smoothstep = (t: number): number => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

function usePrefersReducedMotion(override?: boolean): boolean {
  const [prefers, setPrefers] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    if (override !== undefined || typeof window.matchMedia !== 'function') return undefined;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setPrefers(event.matches);
    setPrefers(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [override]);

  return override ?? prefers;
}

function ChevronGlyph({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
      aria-hidden="true"
      focusable="false"
    >
      {direction === 'left' ? (
        <path d="M10 3.5 5.5 8l4.5 4.5" />
      ) : (
        <path d="m6 3.5 4.5 4.5L6 12.5" />
      )}
    </svg>
  );
}

export const EditorialCompareSlider = forwardRef(function EditorialCompareSlider(
  props: EditorialCompareSliderProps,
  ref: Ref<CompareSliderHandle>,
) {
  const {
    before,
    after,
    beforeLabel = 'BEFORE',
    afterLabel = 'AFTER',
    initialSplit = 48,
    minSplit = 3,
    maxSplit = 97,
    homeSplit = 5,
    endSplit = 95,
    detentStep = 5,
    damping = 'silky',
    springConfig,
    showPills = true,
    ariaLabel = 'Before and after comparison slider',
    className = '',
    onDetent,
    onInteract,
    onSplitChange,
  } = props;

  const reducedMotion = usePrefersReducedMotion(props.reducedMotion);
  const initialClamped = clamp(initialSplit, minSplit, maxSplit);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const beforeLayerRef = useRef<HTMLDivElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);
  const pillLeftRef = useRef<HTMLDivElement | null>(null);
  const pillRightRef = useRef<HTMLDivElement | null>(null);

  const positionRef = useRef(initialClamped);
  const targetRef = useRef(initialClamped);
  const velocityRef = useRef(0);
  const metricsRef = useRef({ viewportW: 712, leftPillRightPx: 170, rightPillLeftFromRightPx: 170 });
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef(0);
  const lastBucketRef = useRef(Math.round(initialClamped / detentStep));
  const lastReportedIntRef = useRef(Math.round(initialClamped));

  const draggingRef = useRef(false);
  const activePointerRef = useRef<number | null>(null);
  const grabOffsetRef = useRef(0);

  const sweepRef = useRef<{
    startTime: number;
    duration: number;
    origin: number;
    high: number;
    low: number;
  } | null>(null);

  const [displayPercent, setDisplayPercent] = useState(Math.round(initialClamped));
  const [isDragging, setIsDragging] = useState(false);

  const sweepingRefState = useRef(false);
  const updateSweepingState = useCallback((sweeping: boolean) => {
    if (sweepingRefState.current === sweeping) return;
    sweepingRefState.current = sweeping;
    callbacksRef.current.onSweepChange?.(sweeping);
  }, []);

  // Keep latest callbacks/configs in refs so the rAF loop never restarts on prop changes.
  const callbacksRef = useRef({ onDetent, onSplitChange, onInteract, onSweepChange: props.onSweepChange });
  callbacksRef.current = { onDetent, onSplitChange, onInteract, onSweepChange: props.onSweepChange };

  const boundsRef = useRef({ minSplit, maxSplit, detentStep });
  boundsRef.current = { minSplit, maxSplit, detentStep };

  const springRef = useRef<SpringConfig>(
    springConfig ?? SPRING_PRESETS[damping] ?? SPRING_PRESETS.silky,
  );
  springRef.current = springConfig ?? SPRING_PRESETS[damping] ?? SPRING_PRESETS.silky;

  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const applyVisual = useCallback((position: number) => {
    const beforeLayer = beforeLayerRef.current;
    const divider = dividerRef.current;
    if (beforeLayer) {
      beforeLayer.style.clipPath = `inset(0 ${(100 - position).toFixed(4)}% 0 0)`;
    }
    if (divider) {
      divider.style.left = `${position.toFixed(4)}%`;
    }

    // Collision-aware pill fade measured from real pill bounds: pills fade to zero
    // before the hairline reaches them, so they never overlap the hairline.
    const m = metricsRef.current;
    const fadeSpanPx = Math.min(m.viewportW * 0.15, 96);
    const leftLinePx = (position / 100) * m.viewportW;
    const rightLineFromEdgePx = ((100 - position) / 100) * m.viewportW;
    const leftFactor = smoothstep((leftLinePx - (m.leftPillRightPx + 8)) / fadeSpanPx);
    const rightFactor = smoothstep((rightLineFromEdgePx - (m.rightPillLeftFromRightPx + 8)) / fadeSpanPx);
    if (pillLeftRef.current) pillLeftRef.current.style.opacity = leftFactor.toFixed(3);
    if (pillRightRef.current) pillRightRef.current.style.opacity = rightFactor.toFixed(3);
  }, []);

  const syncPercentState = useCallback((position: number) => {
    const rounded = Math.round(position);
    if (rounded !== lastReportedIntRef.current) {
      lastReportedIntRef.current = rounded;
      setDisplayPercent(rounded);
      callbacksRef.current.onSplitChange?.(rounded);
    }
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const frameRef = useRef<(now: number) => void>(() => {});

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastFrameTimeRef.current = performance.now();
    rafRef.current = requestAnimationFrame((now) => frameRef.current(now));
  }, []);

  const tickFrame = useCallback(
    (now: number) => {
      rafRef.current = null;
      const dt = Math.min(Math.max((now - lastFrameTimeRef.current) / 1000, 0), 1 / 30);
      lastFrameTimeRef.current = now;

      const sweep = sweepRef.current;
      if (sweep) {
        const elapsed = (now - sweep.startTime) / 1000;
        const progress = elapsed / sweep.duration;
        if (progress >= 1) {
          targetRef.current = sweep.origin;
          sweepRef.current = null;
          updateSweepingState(false);
        } else if (progress < 0.32) {
          const t = (progress / 0.32) * Math.PI;
          targetRef.current = sweep.origin + ((sweep.high - sweep.origin) * (1 - Math.cos(t))) / 2;
        } else if (progress < 0.68) {
          const t = ((progress - 0.32) / 0.36) * Math.PI;
          targetRef.current = sweep.high - ((sweep.high - sweep.low) * (1 - Math.cos(t))) / 2;
        } else {
          const t = ((progress - 0.68) / 0.32) * Math.PI;
          targetRef.current = sweep.low + ((sweep.origin - sweep.low) * (1 - Math.cos(t))) / 2;
        }
      }

      if (reducedMotionRef.current) {
        positionRef.current = targetRef.current;
        velocityRef.current = 0;
        applyVisual(positionRef.current);
        syncPercentState(positionRef.current);
        if (sweepRef.current) {
          sweepRef.current = null;
          updateSweepingState(false);
        }
        return;
      }

      const { stiffness, damping: dampingCoeff, mass } = springRef.current;
      const substeps = Math.max(1, Math.ceil(dt / (1 / 240)));
      const h = dt / substeps;
      let position = positionRef.current;
      let velocity = velocityRef.current;

      for (let i = 0; i < substeps; i += 1) {
        const force = stiffness * (targetRef.current - position) - dampingCoeff * velocity;
        velocity += (force / mass) * h;
        position += velocity * h;
      }

      const { minSplit: min, maxSplit: max, detentStep: step } = boundsRef.current;
      if (position < min) {
        position = min;
        if (velocity < 0) velocity = 0;
      } else if (position > max) {
        position = max;
        if (velocity > 0) velocity = 0;
      }

      positionRef.current = position;
      velocityRef.current = velocity;

      // Detent ticks follow the actual visible hairline position.
      const bucket = Math.round(position / step);
      if (bucket !== lastBucketRef.current) {
        lastBucketRef.current = bucket;
        callbacksRef.current.onDetent?.(position, bucket === 10);
      }

      applyVisual(position);
      syncPercentState(position);

      const settled =
        Math.abs(targetRef.current - position) < 0.004 &&
        Math.abs(velocity) < 0.01 &&
        !sweepRef.current &&
        !draggingRef.current;

      if (settled) {
        positionRef.current = targetRef.current;
        velocityRef.current = 0;
        applyVisual(positionRef.current);
        syncPercentState(positionRef.current);
        lastBucketRef.current = Math.round(positionRef.current / step);
        return;
      }

      rafRef.current = requestAnimationFrame((nextNow) => frameRef.current(nextNow));
    },
    [applyVisual, syncPercentState, updateSweepingState],
  );
  frameRef.current = tickFrame;

  const stopSweep = useCallback(() => {
    if (sweepRef.current) {
      sweepRef.current = null;
      updateSweepingState(false);
    }
  }, [updateSweepingState]);

  const playSweep = useCallback(() => {
    if (reducedMotionRef.current) {
      // Reduced motion: resolve cleanly to center without automated travel.
      targetRef.current = 50;
      velocityRef.current = 0;
      startLoop();
      return;
    }
    const origin = positionRef.current;
    const high = Math.min(boundsRef.current.maxSplit - 3, Math.max(origin + 26, 84));
    const low = Math.max(boundsRef.current.minSplit + 3, Math.min(origin - 26, 16));
    sweepRef.current = {
      startTime: performance.now(),
      duration: 5.2,
      origin,
      high: clamp(high, boundsRef.current.minSplit, boundsRef.current.maxSplit),
      low: clamp(low, boundsRef.current.minSplit, boundsRef.current.maxSplit),
    };
    updateSweepingState(true);
    startLoop();
  }, [startLoop, updateSweepingState]);

  const setSplit = useCallback(
    (percent: number) => {
      stopSweep();
      targetRef.current = clamp(percent, boundsRef.current.minSplit, boundsRef.current.maxSplit);
      if (reducedMotionRef.current) {
        positionRef.current = targetRef.current;
        velocityRef.current = 0;
        applyVisual(positionRef.current);
        syncPercentState(positionRef.current);
        return;
      }
      startLoop();
    },
    [applyVisual, startLoop, stopSweep, syncPercentState],
  );

  useImperativeHandle(
    ref,
    () => ({
      setSplit,
      playSweep,
      stopSweep,
    }),
    [playSweep, setSplit, stopSweep],
  );

  // Initial paint + measured collision bounds via ResizeObserver.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || typeof ResizeObserver === 'undefined') {
      applyVisual(positionRef.current);
      return undefined;
    }
    const measure = () => {
      const w = viewport.clientWidth || 712;
      const leftPill = pillLeftRef.current;
      const rightPill = pillRightRef.current;
      metricsRef.current = {
        viewportW: w,
        leftPillRightPx: leftPill ? leftPill.offsetLeft + leftPill.offsetWidth : w * 0.24,
        rightPillLeftFromRightPx: rightPill ? w - rightPill.offsetLeft : w * 0.24,
      };
      applyVisual(positionRef.current);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    if (pillLeftRef.current) observer.observe(pillLeftRef.current);
    if (pillRightRef.current) observer.observe(pillRightRef.current);
    return () => observer.disconnect();
  }, [applyVisual, showPills, beforeLabel, afterLabel]);

  // Cancel rAF loop on unmount.
  useEffect(() => stopLoop, [stopLoop]);

  // Re-clamp target if bounds change.
  useEffect(() => {
    targetRef.current = clamp(targetRef.current, minSplit, maxSplit);
    positionRef.current = clamp(positionRef.current, minSplit, maxSplit);
    applyVisual(positionRef.current);
    syncPercentState(positionRef.current);
  }, [minSplit, maxSplit, applyVisual, syncPercentState]);

  const pointerPercent = (clientX: number): number => {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return positionRef.current;
    return ((clientX - rect.left) / rect.width) * 100;
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    // Ignore clicks on native links/buttons inside custom artwork layers if any.
    const targetNode = event.target as HTMLElement | null;
    if (targetNode?.closest('a')) return;

    callbacksRef.current.onInteract?.('pointer');

    const pointerX = event.clientX;
    const rawPercent = pointerPercent(pointerX);
    const fromKnob = Boolean(knobRef.current?.contains(targetNode));

    stopSweep();
    draggingRef.current = true;
    activePointerRef.current = event.pointerId;
    setIsDragging(true);

    if (fromKnob) {
      // Grabbing anywhere on the 44px knob keeps relative finger-to-hairline offset.
      grabOffsetRef.current = positionRef.current - rawPercent;
    } else {
      // Click-to-jump: spring glides to the click point immediately.
      grabOffsetRef.current = 0;
      setSplit(rawPercent);
    }

    knobRef.current?.focus({ preventScroll: true });
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic events without an active pointer may not support capture.
    }
    startLoop();
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || activePointerRef.current !== event.pointerId) return;
    const next = pointerPercent(event.clientX) + grabOffsetRef.current;
    targetRef.current = clamp(next, minSplit, maxSplit);
    if (reducedMotionRef.current) {
      positionRef.current = targetRef.current;
      velocityRef.current = 0;
      applyVisual(positionRef.current);
      syncPercentState(positionRef.current);
    } else {
      startLoop();
    }
  };

  const endPointerDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || activePointerRef.current !== event.pointerId) return;
    draggingRef.current = false;
    activePointerRef.current = null;
    setIsDragging(false);
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore stale capture releases.
    }
    startLoop();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 5 : 1;
    let next: number | null = null;

    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        next = targetRef.current - step;
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        next = targetRef.current + step;
        break;
      case 'Home':
        next = homeSplit;
        break;
      case 'End':
        next = endSplit;
        break;
      case ' ':
      case 'Spacebar':
        event.preventDefault();
        if (!event.repeat) {
          callbacksRef.current.onInteract?.('keyboard');
          if (sweepRef.current) {
            stopSweep();
            targetRef.current = positionRef.current;
            startLoop();
          } else {
            playSweep();
          }
        }
        return;
      default:
        return;
    }

    event.preventDefault();
    stopSweep();
    callbacksRef.current.onInteract?.('keyboard');
    setSplit(next);
  };

  const leftPercent = clamp(Math.round(displayPercent), 0, 100);
  const rightPercent = 100 - leftPercent;

  const pillBaseStyle: CSSProperties = {
    opacity: 1,
  };

  return (
    <div
      ref={viewportRef}
      className={`relative aspect-[16/10] w-full touch-none overflow-hidden rounded-[14px] bg-[#16202E] select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-ew-resize'
      } ${className}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endPointerDrag}
      onPointerCancel={endPointerDrag}
      onLostPointerCapture={endPointerDrag}
      onContextMenu={(event) => event.preventDefault()}
    >
      {/* After layer: full-bleed beneath the clipped Before layer. */}
      <div className="pointer-events-none absolute inset-0">{after}</div>

      {/* Before layer: GPU-composited clip-path updated directly inside rAF. */}
      <div
        ref={beforeLayerRef}
        className="pointer-events-none absolute inset-0 will-change-[clip-path]"
        style={{ ...pillBaseStyle, clipPath: `inset(0 ${100 - initialClamped}% 0 0)` }}
      >
        {before}
      </div>

      {/* Hairline divider and frosted optical-glass grip knob. */}
      <div
        ref={dividerRef}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-0"
        style={{ left: `${initialClamped}%` }}
      >
        <div
          className={`absolute inset-y-0 -left-[0.75px] w-[1.5px] bg-white transition-shadow duration-200 ${
            isDragging
              ? 'shadow-[0_0_14px_rgba(255,255,255,0.75),0_0_3px_rgba(0,0,0,0.35)]'
              : 'shadow-[0_0_6px_rgba(0,0,0,0.28)]'
          }`}
        />

        <div
          ref={knobRef}
          role="slider"
          tabIndex={0}
          aria-label={ariaLabel}
          aria-orientation="horizontal"
          aria-valuemin={minSplit}
          aria-valuemax={maxSplit}
          aria-valuenow={leftPercent}
          aria-valuetext={`${beforeLabel} ${leftPercent}%, ${afterLabel} ${rightPercent}%`}
          className={`group pointer-events-auto absolute top-1/2 left-0 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-white/90 bg-white/35 text-[#1C1917] shadow-[0_6px_24px_rgba(15,12,8,0.28),inset_0_1px_1px_rgba(255,255,255,0.85)] backdrop-blur-md outline-none transition-[scale,box-shadow,background-color] duration-200 ease-out focus-visible:ring-2 focus-visible:ring-[#C89B63] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16202E] ${
            isDragging
              ? 'scale-108 bg-white/55 shadow-[0_8px_30px_rgba(15,12,8,0.36),0_0_0_5px_rgba(255,255,255,0.2)]'
              : 'hover:scale-108 hover:bg-white/48 hover:shadow-[0_8px_28px_rgba(15,12,8,0.32),0_0_0_4px_rgba(255,255,255,0.16)]'
          }`}
          onKeyDown={handleKeyDown}
        >
          <span className="flex items-center text-[#1C1917]/85">
            <span
              className={`transition-transform duration-200 ease-out ${
                isDragging ? '-translate-x-0.5' : 'group-hover:-translate-x-0.5'
              }`}
            >
              <ChevronGlyph direction="left" />
            </span>
            <span
              className={`transition-transform duration-200 ease-out ${
                isDragging ? 'translate-x-0.5' : 'group-hover:translate-x-0.5'
              }`}
            >
              <ChevronGlyph direction="right" />
            </span>
          </span>
        </div>
      </div>

      {/* Translucent ivory frosted corner readout pills; sum strictly to 100%. */}
      {showPills ? (
        <>
          <div
            ref={pillLeftRef}
            aria-hidden="true"
            style={pillBaseStyle}
            className="pointer-events-none absolute top-2.5 left-2.5 z-20 rounded-full border border-white/75 bg-[#FAF9F5]/84 px-2.5 py-1 font-mono text-[9.5px] font-medium tracking-[0.06em] text-[#78716C] uppercase shadow-[0_4px_14px_rgba(20,16,10,0.12)] backdrop-blur-md sm:top-3.5 sm:left-3.5 sm:px-3 sm:py-1.5 sm:text-[11px] sm:tracking-[0.09em]"
          >
            {beforeLabel} <span className="mx-1 text-[#A8A29A]">·</span>
            <span className="font-semibold tabular-nums text-[#1C1917]">{leftPercent}%</span>
          </div>
          <div
            ref={pillRightRef}
            aria-hidden="true"
            style={pillBaseStyle}
            className="pointer-events-none absolute top-2.5 right-2.5 z-20 rounded-full border border-white/75 bg-[#FAF9F5]/84 px-2.5 py-1 font-mono text-[9.5px] font-medium tracking-[0.06em] text-[#78716C] uppercase shadow-[0_4px_14px_rgba(20,16,10,0.12)] backdrop-blur-md sm:top-3.5 sm:right-3.5 sm:px-3 sm:py-1.5 sm:text-[11px] sm:tracking-[0.09em]"
          >
            {afterLabel} <span className="mx-1 text-[#A8A29A]">·</span>
            <span className="font-semibold tabular-nums text-[#1C1917]">{rightPercent}%</span>
          </div>
        </>
      ) : null}
    </div>
  );
});
