import { useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import {
  activityCopy,
  heatBoardCopy,
  toastCopy,
  topicById,
  trendsFooter,
  trendsIntro,
  type Topic,
} from '../content';
import { hrefFor } from '../lib/router';
import { useFlipList } from '../hooks/useFlipList';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useStore } from '../store';
import { Badge, FollowButton, HeatBar, SectionHeading, formatDelta } from './ui';

type TrendFilter = 'all' | 'hot' | 'new';

const FILTERS: Array<{ id: TrendFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'hot', label: 'Hot' },
  { id: 'new', label: 'New' },
];

const ROW_GRID =
  'sm:grid sm:grid-cols-[36px_minmax(218px,1fr)_66px_minmax(80px,1fr)_48px_92px] sm:gap-2.5 sm:px-4';

/**
 * The live trend board: a deterministic eight-step sequence adjusts heat scores and
 * reorders rows with a FLIP transition, then the board settles until refreshed.
 * Filtering reruns the same FLIP pass, so remaining rows glide to their new slots.
 */
export function TrendBoard() {
  const { ranking, heatOf, tick, changedAt, deltas, refreshActivity } = useStore();
  const reducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<TrendFilter>('all');
  // The filter participates in the FLIP key so switching All / Hot / New animates.
  const refFor = useFlipList(!reducedMotion, `${filter}:${ranking.join('|')}`);

  // Rows are never unmounted: filtered-out rows hide, so the surviving rows keep a
  // measured "before" position and the FLIP pass can glide them to their new slots.
  const matchesFilter = (topic: Topic, heat: number) => {
    if (filter === 'hot') return heat >= 85;
    if (filter === 'new') return topic.badge === 'NEW';
    return true;
  };

  return (
    <section aria-label={trendsIntro.heading}>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <SectionHeading eyebrow={trendsIntro.eyebrow} title={trendsIntro.heading} support={trendsIntro.support} />
        <aside className="max-w-55 rounded-[14px] border border-line bg-surface p-4 lg:w-55 lg:shrink-0">
          <h2 className="text-sm font-bold text-ink">{trendsIntro.legendTitle}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{trendsIntro.legend}</p>
        </aside>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {FILTERS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={`chip text-sm ${
              filter === entry.id ? 'border-forest/50 bg-sage text-forest' : 'hover:border-ink/40'
            }`}
            aria-pressed={filter === entry.id}
            onClick={() => setFilter(entry.id)}
          >
            {entry.label}
          </button>
        ))}
        <button type="button" className="chip ml-auto text-sm hover:border-ink/40" onClick={refreshActivity}>
          <RefreshCw className="size-4" aria-hidden="true" />
          {activityCopy.refresh}
        </button>
      </div>

      <div className="card mt-5 divide-y divide-line overflow-hidden">
        <div
          className={`hidden items-center border-b border-line bg-surface py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted ${ROW_GRID} h-auto`}
          aria-hidden="true"
        >
          <span>Rank</span>
          <span>Topic</span>
          <span>Posts</span>
          <span>Heat</span>
          <span className="text-right">Change</span>
          <span />
        </div>

        {ranking.map((id, index) => {
          const topic = topicById(id);
          if (!topic) return null;
          const heat = heatOf(id);
          return (
            <TrendRow
              key={topic.id}
              topicId={topic.id}
              heat={heat}
              changed={changedAt[topic.id] === tick && tick > 0}
              rank={index + 1}
              hiddenRow={!matchesFilter(topic, heat)}
              refCallback={refFor(topic.id)}
            />
          );
        })}
      </div>

      <p aria-live="polite" className="sr-only">
        {tick > 0 ? `${toastCopy.announceTrends} — update ${tick}` : ''}
      </p>

      <HeatByTopic ranking={ranking} deltas={deltas} heatOf={heatOf} />
    </section>
  );
}

type RowProps = {
  topicId: string;
  heat: number;
  changed: boolean;
  rank: number;
  hiddenRow?: boolean;
  refCallback: (node: HTMLDivElement | null) => void;
};

function TrendRow({ topicId, heat, changed, rank, hiddenRow = false, refCallback }: RowProps) {
  const topic = topicById(topicId);
  if (!topic) return null;

  // Rank-change highlights are coral, matching the heat language elsewhere.
  const deltaClass = 'text-coral-dark';

  return (
    <div
      ref={refCallback}
      className={
        hiddenRow
          ? 'hidden'
          : `grid grid-cols-[44px_1fr] items-center gap-x-3 gap-y-2.5 px-4 py-3.5 ${ROW_GRID} sm:py-0 sm:h-22`
      }
    >
      <div className="row-span-2 sm:row-span-1">
        <span
          className={`font-mono tabular-nums ${
            rank <= 3 ? 'text-2xl font-semibold text-ink' : 'text-base text-muted'
          }`}
        >
          {String(rank).padStart(2, '0')}
        </span>
      </div>

      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="flex min-w-0 items-baseline gap-2">
            <a
              href={hrefFor(`/topic/${topic.id}`)}
              className="truncate font-display text-[17px] font-bold text-ink hover:text-coral-dark"
            >
              {topic.hashtag}
            </a>
            {topic.badge ? <Badge kind={topic.badge} /> : null}
          </span>
          <span className={`shrink-0 font-mono text-xs sm:hidden ${deltaClass}`}>{formatDelta(topic.delta)}</span>
        </div>
        <p className="mt-0.5 hidden truncate text-sm text-muted sm:block">{topic.description}</p>
      </div>

      <div className="hidden font-mono text-sm tabular-nums text-muted sm:block">{topic.postsLabel}</div>

      <div className="hidden sm:block">
        <span className="mb-1.5 block text-right font-mono text-xs tabular-nums text-muted">{heat}</span>
        <HeatBar value={heat} />
      </div>

      <div className="hidden justify-end sm:flex">
        <span
          className={`rounded px-1 font-mono text-sm tabular-nums ${deltaClass} ${changed ? 'delta-tint' : ''}`}
        >
          {formatDelta(topic.delta)}
        </span>
      </div>

      <div className="flex items-center gap-3 sm:col-start-6 sm:justify-center">
        <span className="font-mono text-xs tabular-nums text-muted sm:hidden">{topic.postsLabel}</span>
        <div className="min-w-24 flex-1 sm:hidden">
          <HeatBar value={heat} />
        </div>
        <FollowButton
          topicId={topic.id}
          label={activityCopy.follow}
          followingLabel={activityCopy.following}
          compact
        />
      </div>
    </div>
  );
}

type HeatByTopicProps = {
  ranking: string[];
  deltas: Record<string, number>;
  heatOf: (topicId: string) => number;
};

/**
 * Full-series heat panel under the board. The summary chips recompute from the live
 * sequence, so every Refresh activity press produces a visible change.
 */
function HeatByTopic({ ranking, deltas, heatOf }: HeatByTopicProps) {
  const ordered = ranking.flatMap((id) => {
    const topic = topicById(id);
    return topic ? [topic] : [];
  });

  let biggest: { topic: Topic; delta: number } | null = null;
  for (const topic of ordered) {
    const delta = deltas[topic.id] ?? 0;
    if (delta > 0 && (!biggest || delta > biggest.delta)) biggest = { topic, delta };
  }
  const newest = [...ordered]
    .filter((topic) => topic.badge === 'NEW')
    .sort((a, b) => b.heat - a.heat)[0];

  return (
    <div className="card mt-6 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl font-bold text-ink">{heatBoardCopy.heading}</h3>
        <div className="flex flex-wrap gap-2">
          {biggest ? (
            <span className="chip h-8 border-transparent bg-sage text-xs text-forest">
              {heatBoardCopy.biggestMover} · {biggest.topic.hashtag} {formatDelta(biggest.delta)}
            </span>
          ) : null}
          {newest ? (
            <span className="chip h-8 border-transparent bg-sun text-xs text-coral-dark">
              {heatBoardCopy.newest} · {newest.hashtag}
            </span>
          ) : null}
        </div>
      </div>

      <ul className="mt-4 space-y-3">
        {ordered.map((topic) => (
          <li key={topic.id} className="grid grid-cols-[132px_1fr_40px] items-center gap-3 sm:grid-cols-[160px_1fr_44px]">
            <a
              href={hrefFor(`/topic/${topic.id}`)}
              className="truncate text-sm font-semibold text-ink hover:text-coral-dark"
            >
              {topic.hashtag}
            </a>
            <HeatBar value={heatOf(topic.id)} />
            <span className="text-right font-mono text-sm tabular-nums text-muted">{heatOf(topic.id)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <span className="font-mono text-xs text-muted">{trendsFooter.localNote}</span>
        <a
          href={trendsFooter.leadingLink.href}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-coral-dark hover:underline"
        >
          {trendsFooter.leadingLink.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
