import { Check, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { brand } from '../content';
import { useStore } from '../store';

/** Typographic delta: +3 climbs, -1 slips. */
export function formatDelta(delta: number): string {
  if (delta > 0) return `+${delta}`;
  if (delta < 0) return `-${Math.abs(delta)}`;
  return '0';
}

export function Badge({ kind }: { kind: 'HOT' | 'NEW' }) {
  const styles =
    kind === 'HOT'
      ? 'border-amber/35 bg-amber-soft text-amber-dark'
      : 'border-teal/25 bg-sage text-teal-dark';
  return (
    <span className={`inline-flex h-5 shrink-0 items-center rounded-full border px-2 font-mono text-[10px] font-semibold tracking-wider ${styles}`}>
      {kind}
    </span>
  );
}

export function DeltaIndicator({
  delta,
  changed = false,
  className = '',
}: {
  delta: number;
  changed?: boolean;
  className?: string;
}) {
  const color = delta > 0 ? 'text-teal-dark' : 'text-muted';
  const marker = delta > 0 ? '▲' : delta < 0 ? '▼' : '–';
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 font-mono text-xs tabular-nums ${color} ${changed ? 'delta-tint' : ''} ${className}`}
    >
      <span aria-hidden="true" className="text-[9px] leading-none">
        {marker}
      </span>
      <span>{delta === 0 ? '0' : formatDelta(delta)}</span>
    </span>
  );
}

/** Rounded horizontal heat track with a smooth width transition; value clamped 0–100. */
export function HeatBar({ value, className }: { value: number; className?: string }) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-sage ${className ?? ''}`}>
      <div
        className="h-full rounded-full bg-teal transition-[width] duration-500 ease-settle"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

type FollowButtonProps = {
  topicId: string;
  label: string;
  followingLabel: string;
  /** Tighter footprint for ranked topic rows. */
  compact?: boolean;
  className?: string;
};

/** Outlined-plus state flips to a sage-check state; the toggle persists locally. */
export function FollowButton({ topicId, label, followingLabel, compact = false, className }: FollowButtonProps) {
  const { visitor, toggleFollow } = useStore();
  const following = visitor.follows.includes(topicId);
  return (
    <button
      type="button"
      onClick={() => toggleFollow(topicId)}
      aria-pressed={following}
      className={`inline-flex items-center justify-center gap-1 rounded-full border font-medium transition-colors duration-150 ${
        following
          ? 'border-teal/40 bg-sage text-teal-dark'
          : 'border-line bg-surface text-ink hover:border-teal/50 hover:bg-sage/40 hover:text-teal-dark'
      } ${compact ? 'h-8 px-2.5 text-xs' : 'h-9 px-3.5 text-sm'} ${className ?? ''}`}
    >
      {following ? <Check className="size-3.5" aria-hidden="true" /> : <Plus className="size-3.5" aria-hidden="true" />}
      <span>{following ? followingLabel : label}</span>
    </button>
  );
}

/** FieldNote emblem: binoculars over a field feather on a spruce tile. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="30" height="30" rx="9" fill="#12332B" />
      <path d="M8 25.5C11.5 18.5 17.5 11.5 25 7c-0.8 7.5-5.5 14.5-14 18.5H8Z" fill="#DCEAE3" />
      <path d="M6.5 27L23.5 9" stroke="#C96F2B" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="6" y="10" width="8" height="12" rx="3" fill="#FFFFFF" />
      <rect x="18" y="10" width="8" height="12" rx="3" fill="#FFFFFF" />
      <path d="M14 13.5h4" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="10" cy="21" r="3.2" fill="#197A6E" />
      <circle cx="22" cy="21" r="3.2" fill="#197A6E" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <a href="./index.html" className="flex shrink-0 items-center gap-2.5" aria-label={`${brand.name} home`}>
      <BrandMark className="size-9 shrink-0" />
      <span className="flex flex-col">
        <span className="font-display text-[23px] font-bold leading-none tracking-tight text-ink">{brand.name}</span>
        <span className="mt-1 hidden font-mono text-[9px] font-medium leading-none tracking-widest text-teal-dark sm:block">
          FIELD LOG
        </span>
      </span>
    </a>
  );
}

export function SectionHeading({ eyebrow, title, support }: {
  eyebrow: string;
  title: string;
  support?: string;
}) {
  return (
    <div>
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-teal-dark">{eyebrow}</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        {title}
      </h1>
      {support ? <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{support}</p> : null}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className ?? ''}`}>{children}</div>;
}
