import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../lib/format';

/** Shared chrome card on the dark console. */
export const card = 'rounded-xl border border-hairline bg-panel shadow-[0_12px_28px_-24px_rgba(0,0,0,0.8)]';

/** The brand glyph: a rising moon above three ascending tone steps of the live ramp. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={cn('size-5 shrink-0', className)}>
      <circle cx="14.2" cy="5.4" r="2.7" fill="var(--s300)" />
      <rect x="1.5" y="11.5" width="3.6" height="6.5" rx="1" fill="var(--s800)" />
      <rect x="6.6" y="9" width="3.6" height="9" rx="1" fill="var(--s600)" />
      <rect x="11.7" y="10.5" width="3.6" height="7.5" rx="1" fill="var(--s400)" />
    </svg>
  );
}

/** Compact uppercase section heading; optional short tag on the left. */
export function SectionTitle({
  index,
  id,
  icon,
  children,
}: {
  index?: string;
  id: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className="flex items-center gap-2 font-mono text-xs font-medium tracking-[0.08em] text-ink-soft uppercase"
    >
      {index ? (
        <span className="text-faint" aria-hidden="true">
          {index}
        </span>
      ) : null}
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
  /** `radio` renders an inline segmented control; `tabs` renders a tab list. */
  variant?: 'radio' | 'tabs';
  /** Tighter option padding for crowded toolbars. */
  dense?: boolean;
  /** id of the panel the tabs control; or provide getPanelId per tab. */
  panelId?: string;
  /** Per-tab panel id resolver so every tab controls its own tabpanel. */
  getPanelId?: (id: T) => string;
  /** Prefix for generated tab button ids (needed for aria-labelledby on tabpanels). */
  idPrefix?: string;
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
  getPanelId,
  idPrefix,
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
        tabs
          ? 'flex flex-wrap gap-1 rounded-lg border border-hairline bg-paper p-1'
          : 'inline-flex items-center rounded-lg border border-hairline bg-paper p-0.5',
        className,
      )}
    >
      {icon}
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            id={idPrefix ? `${idPrefix}-tab-${option.id}` : undefined}
            type="button"
            role={tabs ? 'tab' : 'radio'}
            aria-checked={tabs ? undefined : selected}
            aria-selected={tabs ? selected : undefined}
            aria-controls={tabs ? (getPanelId ? getPanelId(option.id) : panelId) : undefined}
            tabIndex={selected ? 0 : -1}
            title={option.description}
            onClick={() => onChange(option.id)}
            className={cn(
              'cursor-pointer whitespace-nowrap text-xs font-medium transition-colors duration-150',
              tabs
                ? cn(
                    'rounded-md px-3 py-1.5',
                    selected ? 'bg-ink text-paper' : 'text-muted hover:bg-wash hover:text-ink',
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
