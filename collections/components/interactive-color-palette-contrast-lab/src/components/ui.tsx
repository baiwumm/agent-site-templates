import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../lib/format';

/** Shared chrome: every white studio card. */
export const card = 'rounded-lg border border-hairline bg-panel';

/** The brand glyph: a 2×2 chip grid tinted with the live ramp. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={cn('size-5 shrink-0', className)}>
      <rect x="1" y="1" width="8" height="8" rx="1.75" fill="var(--s300)" />
      <rect x="11" y="1" width="8" height="8" rx="1.75" fill="var(--s500)" />
      <rect x="1" y="11" width="8" height="8" rx="1.75" fill="var(--s700)" />
      <rect x="11" y="11" width="8" height="8" rx="1.75" fill="var(--s900)" />
    </svg>
  );
}

/** Numbered section heading in the Swiss technical style: `03  Contrast matrix`. */
export function SectionTitle({
  index,
  id,
  icon,
  children,
}: {
  index: string;
  id: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className="flex items-center gap-2 font-mono text-xs font-medium tracking-[0.08em] text-ink-soft uppercase"
    >
      <span className="text-faint" aria-hidden="true">
        {index}
      </span>
      {icon}
      {children}
    </h2>
  );
}

/** Pass / fail pill; `tone` picks the simulated status colour pair. */
export function StatusPill({
  tone,
  children,
  className,
}: {
  tone: 'pass' | 'fail';
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none whitespace-nowrap',
        tone === 'pass' ? 'bg-(--sim-pass-soft) text-(--sim-pass)' : 'bg-(--sim-fail-soft) text-(--sim-fail)',
        className,
      )}
    >
      {children}
    </span>
  );
}

interface Option<T extends string> {
  id: T;
  label: string;
  description?: string;
}

interface SegmentedProps<T extends string> {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (id: T) => void;
  /** `radio` renders an inline segmented control; `tabs` renders an underline tab list. */
  variant?: 'radio' | 'tabs';
  /** Tighter option padding for crowded toolbars. */
  dense?: boolean;
  /** id of the panel the tabs control; adds `aria-controls` to every tab. */
  panelId?: string;
  icon?: ReactNode;
  className?: string;
}

/**
 * Segmented control with roving focus: one tab stop, arrow keys move the selection.
 * Rendered as a radiogroup or a tablist depending on `variant`.
 */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  variant = 'radio',
  dense = false,
  panelId,
  icon,
  className,
}: SegmentedProps<T>) {
  const group = useRef<HTMLDivElement>(null);
  const tabs = variant === 'tabs';

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = options.findIndex((option) => option.id === value);
    let next = current;
    const vertical = !tabs && event.key === 'ArrowDown';
    const backward = !tabs && event.key === 'ArrowUp';

    if (event.key === 'ArrowRight' || vertical) next = (current + 1) % options.length;
    else if (event.key === 'ArrowLeft' || backward) next = (current - 1 + options.length) % options.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    else return;

    event.preventDefault();
    const option = options[next];
    if (!option) return;
    onChange(option.id);
    group.current
      ?.querySelectorAll<HTMLElement>('[role="radio"], [role="tab"]')
      [next]?.focus();
  }

  return (
    <div
      ref={group}
      role={tabs ? 'tablist' : 'radiogroup'}
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn(
        tabs ? 'flex gap-4' : 'inline-flex items-center rounded-lg border border-hairline bg-panel p-0.5',
        className,
      )}
    >
      {icon}
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role={tabs ? 'tab' : 'radio'}
            aria-checked={tabs ? undefined : selected}
            aria-selected={tabs ? selected : undefined}
            aria-controls={tabs ? panelId : undefined}
            tabIndex={selected ? 0 : -1}
            title={option.description}
            onClick={() => onChange(option.id)}
            className={cn(
              'cursor-pointer whitespace-nowrap text-xs font-medium transition-colors duration-150',
              tabs
                ? cn(
                    '-outline-offset-2 border-b-2 px-0.5 py-2.5',
                    selected ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink',
                  )
                : cn(
                    'rounded-md py-1',
                    dense ? 'px-1.5' : 'px-2',
                    selected ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-wash hover:text-ink',
                  ),
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
