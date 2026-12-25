import { ArrowLeft } from 'lucide-react';
import { topicById, topicPageCopy, type Topic } from '../content';
import { hrefFor } from '../lib/router';
import { useStore } from '../store';
import { TopicContour } from './artwork/TopicContour';
import { Badge, FollowButton } from './ui';

/** Topic masthead: contour drawing on the right third, stats and related chips below. */
export function TopicHeader({ topic }: { topic: Topic }) {
  const { heatOf } = useStore();
  const related = topic.related.flatMap((id) => {
    const entry = topicById(id);
    return entry ? [entry] : [];
  });

  return (
    <div>
      <a
        href={hrefFor('/trends')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {topicPageCopy.backLabel}
      </a>

      <div className="card relative mt-4 overflow-hidden">
        <TopicContour className="absolute inset-y-0 right-0 hidden h-full w-1/3 md:block" />
        <div className="p-5 sm:p-7 md:max-w-[62%]">
          <div className="flex items-center gap-3">
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-coral-dark">
              {topicPageCopy.eyebrow}
            </p>
            {topic.badge ? <Badge kind={topic.badge} /> : null}
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {topic.hashtag}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">{topic.description}</p>

          <dl className="mt-5 grid max-w-105 grid-cols-3 gap-4 border-t border-line pt-4">
            <div>
              <dt className="text-xs text-muted">{topicPageCopy.heatLabel}</dt>
              <dd className="mt-1 font-mono text-xl font-semibold tabular-nums">{heatOf(topic.id)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">{topicPageCopy.postsLabel}</dt>
              <dd className="mt-1 font-mono text-xl font-semibold tabular-nums">{topic.postsLabel}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">{topicPageCopy.followersLabel}</dt>
              <dd className="mt-1 font-mono text-xl font-semibold tabular-nums">
                {topic.followers.toLocaleString('en-US')}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <FollowButton
              topicId={topic.id}
              label={topicPageCopy.follow}
              followingLabel={topicPageCopy.following}
              className="text-sm"
            />
            {related.map((entry) => (
              <a key={entry.id} href={hrefFor(`/topic/${entry.id}`)} className="chip text-sm hover:border-ink/40">
                {entry.hashtag}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
