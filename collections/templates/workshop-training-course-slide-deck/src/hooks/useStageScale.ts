import { useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

const LOGICAL_WIDTH = 1440;
const LOGICAL_HEIGHT = 810;

/**
 * Fits the 1440x810 logical slide canvas inside the desktop stage area while
 * preserving exact 16:9 proportions. Below 1024px, slides reflow naturally.
 */
export function useStageScale(viewportRef: RefObject<HTMLDivElement | null>) {
  const [layout, setLayout] = useState({ isDesktop: true, scale: 1 });
  const frameRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const width = window.innerWidth;
      const isDesktop = width >= 1024;
      const el = viewportRef.current;
      if (!isDesktop || !el) {
        setLayout({ isDesktop: false, scale: 1 });
        return;
      }
      const rect = el.getBoundingClientRect();
      const availW = Math.max(320, rect.width - 48);
      const availH = Math.max(240, rect.height - 28);
      const scale = Math.min(availW / LOGICAL_WIDTH, availH / LOGICAL_HEIGHT, 1.2);
      setLayout({ isDesktop: true, scale: Number(scale.toFixed(4)) });
    };

    const schedule = () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(measure);
    };

    measure();
    const observer = new ResizeObserver(schedule);
    if (viewportRef.current) observer.observe(viewportRef.current);
    window.addEventListener('resize', schedule);
    document.addEventListener('fullscreenchange', schedule);

    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      observer.disconnect();
      window.removeEventListener('resize', schedule);
      document.removeEventListener('fullscreenchange', schedule);
    };
  }, [viewportRef]);

  return layout;
}
