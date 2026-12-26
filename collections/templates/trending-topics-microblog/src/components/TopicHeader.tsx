import { ArrowLeft } from 'lucide-react';
import { topicById, topicPageCopy, type Topic } from '../content';
import { hrefFor } from '../lib/router';
import { useStore } from '../store';
import { TopicContour } from './artwork/TopicContour';
import { Badge, FollowButton } from './ui';

/** Topic masthead: habitat contour art on the right third, stats, follow and related topics. */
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
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-teal-dark"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {topicPageCopy.backLabel}
      </a>

      <div className="card relative mt-3 overflow-hidden bg-gradient-to-br from-surface via-surface to-sage/60">
        <TopicContour className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-1/3 md:block" />
        <div className="relative z-10 p-5 sm:p-6 md:w-2/3">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="font-mono text-[11px] font-semibold tracking-widest text-teal-dark">
              {topicPageCopy.eyebrow}
            </p>
            {topic.badge ? <Badge kind={topic.badge} /> : null}
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
            {topic.title}
          </h1>
          <p className="mt-1 font-mono text-sm font-medium text-teal-dark">{topic.hashtag}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[15px]">{topic.description}</p>

          <dl className="mt-5 grid max-w-105 grid-cols-3 gap-3 border-t border-line pt-4">
            <div>
              <dt className="text-xs text-muted">{topicPageCopy.heatLabel}</dt>
              <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-ink sm:text-xl">
                {heatOf(topic.id)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">{topicPageCopy.postsLabel}</dt>
              <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-ink sm:text-xl">
                {topic.postsLabel}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Followers</dt>
              <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-ink sm:text-xl">
                {topic.followers.toLocaleString('en-US')}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <FollowButton
              topicId={topic.id}
              label={topicPageCopy.follow}
              followingLabel={topicPageCopy.following}
              className="text-xs sm:text-sm"
            />
          </div>

          {related.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {related.map((entry) => (
                <a
                  key={entry.id}
                  href={hrefFor(`/topic/${entry.id}`)}
                  className="inline-flex items-center rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-teal-dark transition-colors hover:border-teal hover:bg-sage"
                >
                  {entry.hashtag}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
