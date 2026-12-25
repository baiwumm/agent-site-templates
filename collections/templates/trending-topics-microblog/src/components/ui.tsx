import { Check, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { brand } from '../content';
import { useStore } from '../store';

/** Typographic delta: +3 climbs, −1 slips. */
export function formatDelta(delta: number): string {
  return delta > 0 ? `+${delta}` : `−${Math.abs(delta)}`;
}

export function Badge({ kind }: { kind: 'HOT' | 'NEW' }) {
  const styles =
    kind === 'HOT'
      ? 'bg-sun text-coral-dark'
      : 'bg-sage text-forest';
  return (
    <span className={`inline-flex h-5 items-center rounded-full px-2 font-mono text-[10px] font-semibold tracking-[0.08em] ${styles}`}>
      {kind}
    </span>
  );
}

/** Five-pixel heat track with a width transition; value is clamped 0–100. */
export function HeatBar({ value, className }: { value: number; className?: string }) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={`h-1.25 w-full overflow-hidden rounded-full bg-line ${className ?? ''}`}>
      <div
        className="h-full rounded-full bg-coral transition-[width] duration-500 ease-settle"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

type FollowButtonProps = {
  topicId: string;
  label: string;
  followingLabel: string;
  /** Tighter footprint for the trend-board rows. */
  compact?: boolean;
  className?: string;
};

/** Outlined-plus state flips to a sage check state; the toggle persists locally. */
export function FollowButton({ topicId, label, followingLabel, compact = false, className }: FollowButtonProps) {
  const { visitor, toggleFollow } = useStore();
  const following = visitor.follows.includes(topicId);
  return (
    <button
      type="button"
      onClick={() => toggleFollow(topicId)}
      aria-pressed={following}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border font-medium transition-colors duration-150 ${
        following
          ? 'border-forest/50 bg-sage text-forest'
          : 'border-line bg-surface hover:border-ink/40 hover:bg-canvas'
      } ${compact ? 'h-8 px-2.5 text-xs' : 'h-9 px-3.5 text-sm'} ${className ?? ''}`}
    >
      {following ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
      <span>{following ? followingLabel : label}</span>
    </button>
  );
}

/** The Proofpost mark: a speech bubble with three culture bubbles rising inside. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <path
        d="M16 2.5C8.5 2.5 2.5 7.6 2.5 14c0 3.7 2.1 7 5.4 9.1V29a1 1 0 0 0 1.7.7l4-4c.8.1 1.6.2 2.4.2 7.5 0 13.5-5.1 13.5-11.5S23.5 2.5 16 2.5Z"
        fill="var(--color-ink)"
      />
      <circle cx="10.6" cy="17.4" r="3" fill="var(--color-sun)" />
      <circle cx="16.6" cy="13.4" r="3.9" fill="var(--color-coral)" />
      <circle cx="22.4" cy="8.9" r="2.4" fill="var(--color-sage)" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <a href="./index.html" className="flex shrink-0 items-center gap-2.5" aria-label={`${brand.name} home`}>
      <BrandMark className="size-8" />
      <span className="font-display text-[21px] font-extrabold tracking-tight">{brand.name}</span>
    </a>
  );
}

export function SectionHeading({ eyebrow, title, support }: {
  eyebrow: string;
  title: string;
  support?: string;
}) {
  return (
    <div className="max-w-165">
      <p className="font-mono text-xs font-semibold tracking-[0.18em] text-coral-dark">{eyebrow}</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        {title}
      </h1>
      {support ? <p className="mt-3 text-[15px] leading-relaxed text-muted">{support}</p> : null}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className ?? ''}`}>{children}</div>;
}
