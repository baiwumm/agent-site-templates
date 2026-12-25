import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Live instructor session clock (counts up from first load, pausable).
 */
export function useSessionClock() {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const anchorRef = useRef<number>(Date.now());
  const accumulatedRef = useRef<number>(0);

  useEffect(() => {
    if (!running) return undefined;
    anchorRef.current = Date.now();
    const id = window.setInterval(() => {
      const deltaMs = Date.now() - anchorRef.current;
      setElapsedSeconds(accumulatedRef.current + deltaMs / 1000);
    }, 250);
    return () => window.clearInterval(id);
  }, [running]);

  const pause = useCallback(() => {
    if (!running) return;
    const deltaMs = Date.now() - anchorRef.current;
    accumulatedRef.current = accumulatedRef.current + deltaMs / 1000;
    setElapsedSeconds(accumulatedRef.current);
    setRunning(false);
  }, [running]);

  const resume = useCallback(() => {
    if (running) return;
    anchorRef.current = Date.now();
    setRunning(true);
  }, [running]);

  const reset = useCallback(() => {
    accumulatedRef.current = 0;
    anchorRef.current = Date.now();
    setElapsedSeconds(0);
    setRunning(true);
  }, []);

  return {
    elapsedSeconds: Math.floor(elapsedSeconds),
    running,
    pause,
    resume,
    reset,
  };
}
