import { useCallback, useEffect, useRef, useState } from 'react';

export type CountdownStatus = 'ready' | 'running' | 'paused' | 'done';

/**
 * Drift-free breakout countdown. Uses wall-clock deadlines so background tab
 * throttling never slows down the workshop clock.
 */
export function useCountdown(initialSeconds: number) {
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds);
  const [remainingMs, setRemainingMs] = useState(initialSeconds * 1000);
  const [status, setStatus] = useState<CountdownStatus>('ready');
  const endAtRef = useRef<number>(0);

  useEffect(() => {
    if (status !== 'running') return undefined;
    const tick = () => {
      const left = Math.max(0, endAtRef.current - Date.now());
      setRemainingMs(left);
      if (left <= 0) {
        setStatus('done');
      }
    };
    tick();
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [status]);

  const setPreset = useCallback((seconds: number) => {
    setTotalSeconds(seconds);
    setRemainingMs(seconds * 1000);
    setStatus('ready');
  }, []);

  const startPause = useCallback(() => {
    if (status === 'running') {
      const left = Math.max(0, endAtRef.current - Date.now());
      setRemainingMs(left);
      setStatus('paused');
      return;
    }
    if (status === 'done' || remainingMs <= 0) {
      setRemainingMs(totalSeconds * 1000);
      endAtRef.current = Date.now() + totalSeconds * 1000;
      setStatus('running');
      return;
    }
    endAtRef.current = Date.now() + remainingMs;
    setStatus('running');
  }, [status, remainingMs, totalSeconds]);

  const reset = useCallback(() => {
    setRemainingMs(totalSeconds * 1000);
    setStatus('ready');
  }, [totalSeconds]);

  const displaySeconds = status === 'done' ? 0 : Math.ceil(remainingMs / 1000);
  const fractionRemaining = totalSeconds > 0 ? remainingMs / (totalSeconds * 1000) : 0;

  return {
    totalSeconds,
    displaySeconds,
    fractionRemaining: Math.max(0, Math.min(1, fractionRemaining)),
    status,
    setPreset,
    startPause,
    reset,
  };
}

export type CountdownController = ReturnType<typeof useCountdown>;
