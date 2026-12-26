import { useState } from 'react';
import { ArrowRight, Compass, RefreshCw } from 'lucide-react';
import {
  activityCopy,
  featuredTopicId,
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
import { Badge, DeltaIndicator, FollowButton, HeatBar, SectionHeading, formatDelta } from './ui';

type TrendFilter = 'all' | 'hot' | 'new';

const FILTERS: Array<{ id: TrendFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'hot', label: 'Hot' },
  { id: 'new', label: 'New' },
];

/**
 * Full ranked observation board: horizontal heat-bar rows with Follow toggles and a
 * deterministic eight-step heat simulation. Rows glide via FLIP when order changes
 * and never unmount while filtering, so surviving rows keep their before positions.
 */
export function TrendBoard() {
  const { ranking, heatOf, tick, changedAt, deltas, refreshActivity } = useStore();
  const reducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<TrendFilter>('all');
  const refFor = useFlipList(!reducedMotion, `${filter}:${ranking.join('|')}`);

  const matchesFilter = (topic: Topic, heat: number) => {
    if (filter === 'hot') return heat >= 82;
    if (filter === 'new') return topic.badge === 'NEW';
    return true;
  };

  return (
    <section aria-label={trendsIntro.heading}>
      <SectionHeading eyebrow={trendsIntro.eyebrow} title={trendsIntro.heading} support={trendsIntro.support} />

      <aside className="mt-4 flex items-start gap-3 rounded-2xl border border-line bg-surface-soft p-4" aria-label={trendsIntro.legendTitle}>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sage text-teal-dark">
          <Compass className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-xs font-semibold text-ink">{trendsIntro.legendTitle}</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">{trendsIntro.legend}</p>
        </div>
      </aside>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter topics">
          {FILTERS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                filter === entry.id
                  ? 'border-teal bg-sage text-teal-dark'
                  : 'border-line bg-surface text-muted hover:border-teal/40 hover:text-ink'
              }`}
              aria-pressed={filter === entry.id}
              onClick={() => setFilter(entry.id)}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-teal-dark transition-colors hover:border-teal hover:bg-sage/40"
          onClick={refreshActivity}
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          {activityCopy.refresh}
        </button>
      </div>

      <div className="card mt-4 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line bg-surface-soft px-4 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
          <span>Rank · Topic</span>
          <span>Live heat</span>
        </div>

        <div className="divide-y divide-line">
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
                change={tick > 0 ? (deltas[topic.id] ?? 0) : topic.delta}
                rank={index + 1}
                hiddenRow={!matchesFilter(topic, heat)}
                refCallback={refFor(topic.id)}
              />
            );
          })}
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {tick > 0 ? `${toastCopy.announceTrends} — update ${tick}` : ''}
      </p>

      <SessionSummary ranking={ranking} deltas={deltas} />
    </section>
  );
}

type RowProps = {
  topicId: string;
  heat: number;
  change: number;
  changed: boolean;
  rank: number;
  hiddenRow?: boolean;
  refCallback: (node: HTMLDivElement | null) => void;
};

function TrendRow({ topicId, heat, change, changed, rank, hiddenRow = false, refCallback }: RowProps) {
  const topic = topicById(topicId);
  if (!topic) return null;

  return (
    <div
      ref={refCallback}
      className={hiddenRow ? 'hidden' : 'flex items-start gap-2.5 px-3.5 py-4 sm:gap-4 sm:px-5'}
    >
      <span
        className={`w-6 shrink-0 pt-0.5 font-mono text-base font-semibold tabular-nums sm:w-8 sm:text-xl ${
          rank <= 3 ? 'text-ink' : 'text-muted'
        }`}
      >
        {String(rank).padStart(2, '0')}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={hrefFor(`/topic/${topic.id}`)}
            className="font-display text-lg font-semibold leading-snug text-ink transition-colors hover:text-teal-dark"
          >
            {topic.title}
          </a>
          {topic.badge ? <Badge kind={topic.badge} /> : null}
        </div>
        <p className="mt-0.5 font-mono text-xs text-muted">{topic.hashtag}</p>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted sm:text-sm">{topic.description}</p>

        <div className="mt-3 flex items-center gap-2.5 sm:gap-3">
          <div className="min-w-0 flex-1">
            <HeatBar value={heat} />
          </div>
          <span className="w-8 shrink-0 text-right font-mono text-sm font-semibold tabular-nums text-ink">{heat}</span>
          <DeltaIndicator delta={change} changed={changed} />
        </div>
        <p className="mt-1.5 font-mono text-[11px] text-muted">{topic.postsLabel} sample posts</p>
      </div>

      <div className="shrink-0 pt-0.5">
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

function SessionSummary({ ranking, deltas }: { ranking: string[]; deltas: Record<string, number> }) {
  const ordered = ranking.flatMap((id) => {
    const topic = topicById(id);
    return topic ? [topic] : [];
  });

  let biggest: { topic: Topic; delta: number } | null = null;
  for (const topic of ordered) {
    const delta = deltas[topic.id] ?? 0;
    if (delta !== 0 && (!biggest || Math.abs(delta) > Math.abs(biggest.delta))) biggest = { topic, delta };
  }
  const newest = ordered.filter((topic) => topic.badge === 'NEW')[0];
  const leaderId = ranking[0] ?? featuredTopicId;

  return (
    <div className="card mt-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold text-ink">{heatBoardCopy.heading}</h2>
        <div className="flex flex-wrap gap-1.5">
          {biggest ? (
            <span className="inline-flex items-center rounded-full bg-sage px-2.5 py-1 font-mono text-[11px] font-medium text-teal-dark">
              {heatBoardCopy.biggestMover} · {biggest.topic.hashtag} {formatDelta(biggest.delta)}
            </span>
          ) : null}
          {newest ? (
            <span className="inline-flex items-center rounded-full bg-amber-soft px-2.5 py-1 font-mono text-[11px] font-medium text-amber-dark">
              {heatBoardCopy.newest} · {newest.hashtag}
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5">
        <span className="font-mono text-xs text-muted">{trendsFooter.localNote}</span>
        <a
          href={hrefFor(`/topic/${leaderId}`)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-dark hover:underline"
        >
          {trendsFooter.leadingLink.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
