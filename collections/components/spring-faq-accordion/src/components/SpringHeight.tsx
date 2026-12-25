import {
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type AriaRole,
  type ReactNode,
} from 'react';
import type { SpringPreset } from '../types/faq';

interface SpringHeightProps {
  open: boolean;
  preset: SpringPreset;
  reducedMotion: boolean;
  /** Delay before an opening spring starts. Used for the bulk-open cascade. */
  delayMs?: number;
  id?: string;
  role?: AriaRole;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}

const SPRINGS: Record<SpringPreset, { stiffness: number; damping: number }> = {
  silk: { stiffness: 240, damping: 26 },
  snappy: { stiffness: 380, damping: 32 },
  editorial: { stiffness: 150, damping: 22 },
};

const MAX_FRAME_SECONDS = 0.032;
const SUBSTEP_SECONDS = 0.008;
const SETTLE_DISTANCE = 0.35;
const SETTLE_VELOCITY = 3;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Measures an inner content wrapper with ResizeObserver and interpolates the
 * outer height with a damped harmonic spring driven by requestAnimationFrame.
 * The final open state is `height: auto`, so fonts, zoom and wrapping can never
 * leave a clipped last line.
 */
export function SpringHeight({
  open,
  preset,
  reducedMotion,
  delayMs = 0,
  id,
  role,
  labelledBy,
  className = '',
  children,
}: SpringHeightProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const heightRef = useRef(0);
  const velocityRef = useRef(0);
  const targetRef = useRef(0);
  const rangeRef = useRef(1);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(false);

  const stopAnimation = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // The first commit always reflects `open` immediately, so the default row
  // paints fully expanded with no intro animation.
  useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const initialHeight = open ? inner.getBoundingClientRect().height : 0;
    heightRef.current = initialHeight;
    targetRef.current = initialHeight;
    rangeRef.current = Math.max(initialHeight, 1);
    velocityRef.current = 0;
    outer.style.height = open ? 'auto' : '0px';
    outer.style.opacity = open ? '1' : '0';
    outer.style.transform = 'translateY(0px)';
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      stopAnimation();
    };
    // This intentionally runs on mount only. Later changes are handled by the
    // spring effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animate whenever the requested state, spring preset, or timing changes.
  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner || !mountedRef.current) return;

    stopAnimation();

    const measure = () => inner.getBoundingClientRect().height;
    const destination = open ? measure() : 0;
    targetRef.current = destination;

    const snap = () => {
      heightRef.current = targetRef.current;
      velocityRef.current = 0;
      outer.style.height = open ? 'auto' : '0px';
      outer.style.opacity = open ? '1' : '0';
      outer.style.transform = 'translateY(0px)';
    };

    if (reducedMotion) {
      snap();
      return;
    }

    const { stiffness, damping } = SPRINGS[preset];
    const currentHeight = Number.parseFloat(window.getComputedStyle(outer).height);
    if (Number.isFinite(currentHeight) && outer.style.height !== 'auto') {
      heightRef.current = Math.max(0, currentHeight);
    }
    if (Math.abs(destination - heightRef.current) < 0.5) {
      snap();
      return;
    }

    // Opening starts at zero and settles at its natural height. Closing starts
    // at its measured height and settles at zero. Opacity and lift follow the
    // same normalized progress as the spring.
    if (open) {
      rangeRef.current = Math.max(destination, 1);
    } else {
      rangeRef.current = Math.max(
        outer.style.height === 'auto' ? measure() : heightRef.current,
        1,
      );
      heightRef.current = rangeRef.current;
    }
    outer.style.height = `${heightRef.current}px`;
    outer.style.opacity = `${clamp(heightRef.current / rangeRef.current, 0, 1)}`;
    outer.style.transform = `translateY(${8 * (1 - clamp(heightRef.current / rangeRef.current, 0, 1))}px)`;

    const applyProgress = () => {
      const progress = clamp(heightRef.current / rangeRef.current, 0, 1);
      outer.style.height = `${Math.max(0, heightRef.current)}px`;
      outer.style.opacity = `${progress}`;
      outer.style.transform = `translateY(${8 * (1 - progress)}px)`;
    };

    const tick = (now: number) => {
      rafRef.current = null;
      const elapsed = now - lastFrame;
      lastFrame = now;
      const frameSeconds = Math.min(Math.max(elapsed / 1000, 0), MAX_FRAME_SECONDS);
      const steps = Math.max(1, Math.ceil(frameSeconds / SUBSTEP_SECONDS));
      const step = frameSeconds / steps;

      for (let i = 0; i < steps; i += 1) {
        const acceleration =
          -stiffness * (heightRef.current - targetRef.current) - damping * velocityRef.current;
        velocityRef.current += acceleration * step;
        heightRef.current += velocityRef.current * step;
      }
      heightRef.current = Math.max(0, heightRef.current);

      const settled =
        Math.abs(heightRef.current - targetRef.current) < SETTLE_DISTANCE &&
        Math.abs(velocityRef.current) < SETTLE_VELOCITY;

      if (settled) {
        snap();
        return;
      }

      applyProgress();
      rafRef.current = requestAnimationFrame(tick);
    };

    const start = () => {
      timerRef.current = null;
      lastFrame = performance.now();
      rafRef.current = requestAnimationFrame(tick);
    };
    let lastFrame = performance.now();

    const openingDelay = open ? Math.max(0, delayMs) : 0;
    if (openingDelay > 0) {
      timerRef.current = window.setTimeout(start, openingDelay);
    } else {
      start();
    }

    return stopAnimation;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, preset, reducedMotion, delayMs]);

  // Follow font loading, zoom, and width changes while the panel is open.
  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      if (!open || !mountedRef.current) return;
      const nextHeight = inner.getBoundingClientRect().height;
      targetRef.current = nextHeight;

      if (rafRef.current === null && outer.style.height === 'auto') {
        heightRef.current = nextHeight;
        outer.style.height = 'auto';
      } else {
        targetRef.current = nextHeight;
        rangeRef.current = Math.max(nextHeight, 1);
      }
    });
    observer.observe(inner);
    return () => observer.disconnect();
  }, [open]);

  const style: CSSProperties = { willChange: 'height, opacity, transform' };

  return (
    <div
      ref={outerRef}
      id={id}
      role={role}
      aria-labelledby={labelledBy}
      className={`overflow-hidden ${className}`}
      style={style}
      aria-hidden={!open}
      inert={!open}
    >
      <div ref={innerRef}>{children}</div>
    </div>
  );
}
