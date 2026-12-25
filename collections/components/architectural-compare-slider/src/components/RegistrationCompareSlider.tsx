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
 * ProofPress — RegistrationCompareSlider
 *
 * Self-contained React + Tailwind CSS before/after compare component. Depends only on `react` (no icon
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

export interface RegistrationCompareSliderProps {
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

function RegistrationCrosshair() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-7"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="16" cy="16" r="7.5" strokeWidth={1.6} />
      <path d="M16 3v26M3 16h26" strokeWidth={1.4} />
      <path d="M9 11.5 6.5 16 9 20.5M23 11.5l2.5 4.5-2.5 4.5" strokeWidth={1.5} />
    </svg>
  );
}

function CornerRegister({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      className={`pointer-events-none absolute size-4 opacity-75 ${className}`}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="5" />
      <path d="M12 1v22M1 12h22" />
    </svg>
  );
}

export const RegistrationCompareSlider = forwardRef(function RegistrationCompareSlider(
  props: RegistrationCompareSliderProps,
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

  const rulerTicks = Array.from({ length: 21 }, (_, i) => i * 5);

  return (
    <div
      ref={viewportRef}
      className={`relative aspect-[16/10] w-full touch-none overflow-hidden rounded-[6px] border-2 border-[#161310] bg-[#1D3B63] select-none ${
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

      {/* Print-bed millimeter ruler strip along the top edge. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-5 items-end justify-between border-b border-black/40 bg-[#1B1713]/88 px-2 pb-0.5 font-mono text-[8px] leading-none text-[#F3EBD8]/80"
      >
        {rulerTicks.map((tick) => (
          <span key={tick} className="relative flex flex-col items-center">
            <span className="mb-0.5 hidden sm:inline">{tick % 10 === 0 ? tick : ''}</span>
            <span className={`block w-px bg-[#F3EBD8]/70 ${tick % 10 === 0 ? 'h-1.5' : 'h-1'}`} />
          </span>
        ))}
      </div>

      {/* Cinnabar registration cut rule, brass crosshair carriage and ruler pointer. */}
      <div
        ref={dividerRef}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-0"
        style={{ left: `${initialClamped}%` }}
      >
        <div className="absolute inset-y-0 -left-0.75 w-px bg-black/65" />
        <div
          className={`absolute inset-y-0 -left-0.25 w-0.5 bg-[#E4572E] transition-shadow duration-200 ${
            isDragging ? 'shadow-[0_0_12px_rgba(228,87,46,0.85)]' : ''
          }`}
        />
        <div className="absolute inset-y-0 left-0.5 w-px bg-black/65" />

        <div
          aria-hidden="true"
          className="absolute top-0 -translate-x-1/2 border-t-[8px] border-r-[7px] border-l-[7px] border-t-[#E7B957] border-r-transparent border-l-transparent drop-shadow-[0_1px_0_rgba(0,0,0,0.6)]"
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
          className={`group pointer-events-auto absolute top-1/2 left-0 flex h-14 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[6px] border-2 border-[#161310] bg-[#E7B957] text-[#1B1713] shadow-[3px_4px_0_rgba(22,19,16,0.55),inset_0_1px_0_rgba(255,255,255,0.45)] outline-none transition-[transform,background-color,box-shadow] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-[#E4572E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1B1713] ${
            isDragging
              ? 'scale-106 bg-[#F2C969] shadow-[2px_3px_0_rgba(22,19,16,0.65),0_0_0_4px_rgba(228,87,46,0.28)]'
              : 'hover:bg-[#F0C462] hover:shadow-[3px_5px_0_rgba(22,19,16,0.6),0_0_0_3px_rgba(231,185,87,0.25)]'
          }`}
          onKeyDown={handleKeyDown}
        >
          <span className="pointer-events-none absolute inset-y-2 left-1 flex flex-col justify-between py-0.5 opacity-60" aria-hidden="true">
            <span className="block h-0.5 w-1 bg-[#1B1713]" />
            <span className="block h-0.5 w-1 bg-[#1B1713]" />
            <span className="block h-0.5 w-1 bg-[#1B1713]" />
          </span>
          <span className="pointer-events-none absolute inset-y-2 right-1 flex flex-col justify-between py-0.5 opacity-60" aria-hidden="true">
            <span className="block h-0.5 w-1 bg-[#1B1713]" />
            <span className="block h-0.5 w-1 bg-[#1B1713]" />
            <span className="block h-0.5 w-1 bg-[#1B1713]" />
          </span>
          <RegistrationCrosshair />
        </div>
      </div>

      {/* Corner registration crosshairs printed on the proof sheet. */}
      <CornerRegister className="bottom-2 left-2.5 text-[#F4EDDC] drop-shadow-[0_0_2px_rgba(0,0,0,0.95)]" />
      <CornerRegister className="right-2.5 bottom-2 text-[#F4EDDC] drop-shadow-[0_0_2px_rgba(0,0,0,0.95)]" />

      {/* Ink-stamp docket tags; complementary integers sum strictly to 100%. */}
      {showPills ? (
        <>
          <div
            ref={pillLeftRef}
            aria-hidden="true"
            style={pillBaseStyle}
            className="pointer-events-none absolute top-7 left-3 z-20 flex items-center gap-1.5 rounded-[3px] border border-[#1B1713]/30 bg-[#F4EDDC]/94 px-2.5 py-1 font-mono text-[9.5px] font-medium tracking-[0.06em] text-[#5B5146] uppercase shadow-[2px_2px_0_rgba(22,19,16,0.4)] sm:top-8 sm:left-4 sm:px-3 sm:py-1.5 sm:text-[11px]"
          >
            <span className="size-2 rounded-[1px] bg-[#1B1713]" aria-hidden="true" />
            <span>{beforeLabel}</span>
            <span className="font-bold tabular-nums text-[#1B1713]">{leftPercent}%</span>
          </div>
          <div
            ref={pillRightRef}
            aria-hidden="true"
            style={pillBaseStyle}
            className="pointer-events-none absolute top-7 right-3 z-20 flex items-center gap-1.5 rounded-[3px] border border-[#1B1713]/30 bg-[#F4EDDC]/94 px-2.5 py-1 font-mono text-[9.5px] font-medium tracking-[0.06em] text-[#5B5146] uppercase shadow-[2px_2px_0_rgba(22,19,16,0.4)] sm:top-8 sm:right-4 sm:px-3 sm:py-1.5 sm:text-[11px]"
          >
            <span className="size-2 rounded-[1px] bg-[#E4572E]" aria-hidden="true" />
            <span>{afterLabel}</span>
            <span className="font-bold tabular-nums text-[#1B1713]">{rightPercent}%</span>
          </div>
        </>
      ) : null}
    </div>
  );
});
