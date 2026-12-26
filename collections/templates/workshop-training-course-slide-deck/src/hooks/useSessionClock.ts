import { useEffect, useState } from 'react';

/** Live elapsed session clock in whole seconds since mount (used in facilitator notes). */
export function useSessionClock(): number {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const id = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return elapsedSeconds;
}
