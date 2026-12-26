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
      className="toast-enter pointer-events-auto rounded-xl border border-teal/35 border-l-4 border-l-teal bg-forest px-4 py-2.5 text-sm font-medium text-surface shadow-[0_10px_28px_rgba(18,51,43,0.2)]"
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
      className="pointer-events-none fixed inset-x-4 bottom-20 z-80 flex flex-col items-center gap-2 lg:inset-x-auto lg:bottom-6 lg:right-6 lg:items-end"
      aria-live="polite"
    >
      {toasts.map((item) => (
        <ToastLine key={item.id} item={item} onDone={() => dismissToast(item.id)} />
      ))}
    </div>
  );
}
