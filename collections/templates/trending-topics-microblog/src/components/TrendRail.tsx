import { ArrowUpRight, Flame } from 'lucide-react';
import { activityCopy, brand, topicById, topicPageCopy } from '../content';
import { hrefFor } from '../lib/router';
import { useStore } from '../store';
import { CommunityPulse } from './artwork/CommunityPulse';
import { HeatBar, formatDelta } from './ui';

/** Right-rail preview of the five hottest topics, refreshed by the local simulation. */
export function RisingPanel() {
  const { ranking, heatOf } = useStore();
  const rising = ranking
    .slice(0, 5)
    .map((id, index) => {
      const topic = topicById(id);
      return topic ? { topic, rank: index + 1, heat: heatOf(id) } : null;
    })
    .filter((entry) => entry !== null);

  return (
    <section className="card p-5" aria-label={activityCopy.risingHeading}>
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sun/70">
          <Flame className="size-4.5 text-coral-dark" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-lg font-bold leading-tight">{activityCopy.risingHeading}</h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
            <span className="size-2 rounded-full bg-forest" aria-hidden="true" />
            {brand.simulationLabel}
          </p>
        </div>
      </div>

      <ol className="mt-4 space-y-3.5">
        {rising.map((entry) => (
          <li key={entry.topic.id}>
            <a href={hrefFor(`/topic/${entry.topic.id}`)} className="group block">
              <div className="flex items-start gap-3">
                <span className="w-6 shrink-0 pt-0.5 font-mono text-xs text-muted">
                  {String(entry.rank).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-ink group-hover:text-coral-dark">
                      {entry.topic.hashtag}
                    </span>
                    <span className="shrink-0 font-mono text-xs text-coral-dark">
                      {formatDelta(entry.topic.delta)}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-muted">{entry.topic.postsLabel} posts</p>
                  <HeatBar value={entry.heat} className="mt-2" />
                </div>
              </div>
            </a>
          </li>
        ))}
      </ol>

      <a
        href={hrefFor('/trends')}
        className="mt-4 flex items-center justify-between border-t border-line pt-3.5 text-sm font-semibold text-ink hover:text-coral-dark"
      >
        {activityCopy.viewAll}
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </a>
    </section>
  );
}

/** Sage community-pulse card with the fixed local sparkline. */
export function CommunityPulseCard() {
  return (
    <section className="rounded-[18px] bg-sage p-5" aria-label={activityCopy.pulseHeading}>
      <h2 className="font-display text-xl font-bold">{activityCopy.pulseHeading}</h2>
      <CommunityPulse className="mt-3 h-24 w-full" />
      <p className="mt-3 font-mono text-xs font-semibold text-ink">{activityCopy.pulseValue}</p>
      <p className="mt-2 text-xs leading-relaxed text-ink/70">{activityCopy.pulseNote}</p>
    </section>
  );
}

/** Right-rail about panel for a topic conversation. */
export function TopicAboutPanel({ topicId }: { topicId: string }) {
  const { heatOf, visitor } = useStore();
  const topic = topicById(topicId);
  if (!topic) return null;
  const related = topic.related.flatMap((id) => {
    const entry = topicById(id);
    return entry ? [entry] : [];
  });

  return (
    <section className="card p-5" aria-label={`${topicPageCopy.aboutHeading}: ${topic.hashtag}`}>
      <h2 className="font-display text-lg font-bold">{topicPageCopy.aboutHeading}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">{topic.description}</p>
      <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-muted">{topicPageCopy.heatLabel}</dt>
          <dd className="font-mono font-semibold">{heatOf(topic.id)}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted">{topicPageCopy.postsLabel}</dt>
          <dd className="font-mono font-semibold">{topic.postsLabel}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted">{topicPageCopy.followersLabel}</dt>
          <dd className="font-mono font-semibold">
            {topic.followers.toLocaleString('en-US')}
            {visitor.follows.includes(topic.id) ? ' + you' : ''}
          </dd>
        </div>
      </dl>
      <h3 className="mt-5 text-sm font-semibold">{topicPageCopy.relatedHeading}</h3>
      <ul className="mt-2 space-y-1.5">
        {related.map((entry) => (
          <li key={entry.id}>
            <a
              href={hrefFor(`/topic/${entry.id}`)}
              className="flex items-center justify-between rounded-[12px] px-2 py-1.5 text-sm font-medium text-ink hover:bg-canvas"
            >
              {entry.hashtag}
              <ArrowUpRight className="size-3.5 text-muted" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
