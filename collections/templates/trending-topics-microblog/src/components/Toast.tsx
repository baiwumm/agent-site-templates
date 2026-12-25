import { useEffect } from 'react';
import { useStore, type ToastItem } from '../store';

const TOAST_MS = 2500;

function ToastLine({ item, onDone }: { item: ToastItem; onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      role="status"
      className="toast-enter pointer-events-auto rounded-[12px] bg-ink px-4 py-2.5 text-sm font-medium text-surface shadow-lg"
    >
      {item.message}
    </div>
  );
}

/** Toasts sit above the mobile navigation and never cover the composer at the top. */
export function Toasts() {
  const { toasts, dismissToast } = useStore();
  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-20 z-80 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end"
      aria-live="polite"
    >
      {toasts.map((item) => (
        <ToastLine key={item.id} item={item} onDone={() => dismissToast(item.id)} />
      ))}
    </div>
  );
}
