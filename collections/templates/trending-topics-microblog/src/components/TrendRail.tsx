import { ArrowUpRight, Flame } from 'lucide-react';
import { activityCopy, brand, topicById, topicPageCopy } from '../content';
import { hrefFor } from '../lib/router';
import { useFlipList } from '../hooks/useFlipList';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useStore } from '../store';
import { CommunityPulse } from './artwork/CommunityPulse';
import { Badge, DeltaIndicator, FollowButton, HeatBar } from './ui';

/**
 * Prominent right-rail "Live topic board": all six topics ranked by live heat with
 * proportional horizontal heat bars, delta indicators and working Follow toggles.
 * Rows glide via FLIP when the local heat simulation reorders them.
 */
export function RisingPanel() {
  const { ranking, heatOf, tick, deltas, changedAt } = useStore();
  const reducedMotion = useReducedMotion();
  const refFor = useFlipList(!reducedMotion, ranking.join('|'));

  return (
    <section className="card p-4 sm:p-5" aria-label={activityCopy.risingHeading}>
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-soft text-amber">
          <Flame className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl font-semibold leading-tight text-ink">{activityCopy.risingHeading}</h2>
          <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[11px] text-muted">
            <span className="size-1.5 shrink-0 rounded-full bg-teal" aria-hidden="true" />
            {brand.simulationLabel}
          </p>
        </div>
      </div>

      <ol className="mt-3 divide-y divide-line">
        {ranking.map((id, index) => {
          const topic = topicById(id);
          if (!topic) return null;
          const heat = heatOf(id);
          const change = tick > 0 ? (deltas[id] ?? 0) : topic.delta;
          const changed = changedAt[id] === tick && tick > 0;

          return (
            <li key={topic.id} ref={refFor(topic.id)} className="py-2.5 first:pt-2 last:pb-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`w-5 shrink-0 font-mono text-xs tabular-nums ${
                      index < 3 ? 'font-semibold text-ink' : 'text-muted'
                    }`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <a
                    href={hrefFor(`/topic/${topic.id}`)}
                    className="truncate font-display text-[15px] font-semibold text-ink transition-colors hover:text-teal-dark"
                  >
                    {topic.title}
                  </a>
                  {topic.badge ? <Badge kind={topic.badge} /> : null}
                </div>
                <FollowButton
                  topicId={topic.id}
                  label={activityCopy.follow}
                  followingLabel={activityCopy.following}
                  compact
                  className="shrink-0"
                />
              </div>

              <div className="mt-1 flex items-center justify-between gap-2 pl-7 font-mono text-[11px] text-muted">
                <span className="truncate">{topic.hashtag}</span>
                <span className="shrink-0">{topic.postsLabel} posts</span>
              </div>

              <div className="mt-1.5 flex items-center gap-2.5 pl-7">
                <div className="min-w-0 flex-1">
                  <HeatBar value={heat} />
                </div>
                <span className="w-6 shrink-0 text-right font-mono text-xs font-semibold tabular-nums text-ink">
                  {heat}
                </span>
                <DeltaIndicator delta={change} changed={changed} className="w-10 justify-end" />
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-2 font-mono text-[10px] text-muted">{brand.fictionNote}</p>
      <a
        href={hrefFor('/trends')}
        className="mt-2.5 flex items-center justify-between border-t border-line pt-3 text-sm font-semibold text-teal-dark transition-colors hover:text-forest"
      >
        {activityCopy.viewAll}
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </a>
    </section>
  );
}

/** Soft mint-sage field-activity card with the fixed local sparkline. */
export function CommunityPulseCard() {
  return (
    <section className="rounded-2xl border border-line bg-sage/70 p-5" aria-label={activityCopy.pulseHeading}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-xl font-semibold text-ink">{activityCopy.pulseHeading}</h2>
        <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-teal-dark">Live sample</span>
      </div>
      <CommunityPulse className="mt-3 h-24 w-full" />
      <p className="mt-3 font-mono text-xs font-semibold text-ink">{activityCopy.pulseValue}</p>
      <p className="mt-2 text-xs leading-relaxed text-muted">{activityCopy.pulseNote}</p>
      <p className="mt-3 border-t border-teal/15 pt-3 font-mono text-[10px] leading-relaxed text-teal-dark">
        Enjoy birds from a distance · Limit playback · No nest disturbance
      </p>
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
    <section className="card p-5" aria-label={`${topicPageCopy.aboutHeading}: ${topic.title}`}>
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-teal-dark">Topic field guide</p>
      <h2 className="mt-1.5 font-display text-xl font-semibold text-ink">{topicPageCopy.aboutHeading}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">{topic.description}</p>

      <div className="mt-4">
        <FollowButton
          topicId={topic.id}
          label={topicPageCopy.follow}
          followingLabel={topicPageCopy.following}
        />
      </div>

      <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-muted">{topicPageCopy.heatLabel}</dt>
          <dd className="font-mono font-semibold tabular-nums">{heatOf(topic.id)}</dd>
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

      {related.length > 0 ? (
        <>
          <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-muted">{topicPageCopy.relatedHeading}</h3>
          <ul className="mt-2 space-y-1">
            {related.map((entry) => (
              <li key={entry.id}>
                <a
                  href={hrefFor(`/topic/${entry.id}`)}
                  className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-sage/50"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-display text-[15px] font-semibold">{entry.title}</span>
                    <span className="font-mono text-[11px] text-muted">{entry.hashtag}</span>
                  </span>
                  <ArrowUpRight className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
