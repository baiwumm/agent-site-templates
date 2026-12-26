import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Bookmark, Heart, MessageCircle, Repeat2, Send, Share2 } from 'lucide-react';
import {
  accountByHandle,
  commentThreads,
  composerCopy,
  topicByHashtag,
  topicById,
  type Comment,
  type Post,
} from '../content';
import { copyText } from '../lib/clipboard';
import { hrefFor } from '../lib/router';
import { useStore } from '../store';
import { AbstractAvatar } from './artwork/AbstractAvatar';
import { ARTWORK_META, Artwork } from './artwork/Artwork';

type Props = {
  post: Post;
  highlight?: boolean;
  /** Freshly published content animates in with a short top drop. */
  enter?: boolean;
};

/** Render post bodies with known hashtags linked to their topic pages. */
function RichBody({ body }: { body: string }): ReactNode {
  const parts = body.split(/(#[A-Za-z]+)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (!part.startsWith('#')) return part;
        const topic = topicByHashtag(part);
        if (!topic) return part;
        return (
          <a
            key={index}
            href={hrefFor(`/topic/${topic.id}`)}
            className="font-medium text-teal-dark hover:underline"
          >
            {part}
          </a>
        );
      })}
    </>
  );
}

/** Field observation entry styled as a journal card with an optional specimen plate. */
export function PostCard({ post, highlight = false, enter = false }: Props) {
  const { visitor, toggleLike, toggleRepost, toggleBookmark, addComment, pushToast } = useStore();
  const [threadOpen, setThreadOpen] = useState(false);
  const [reply, setReply] = useState('');
  const cardRef = useRef<HTMLElement>(null);

  const author = accountByHandle(post.authorHandle);
  const reposter = post.repostedBy ? accountByHandle(post.repostedBy) : null;
  const liked = visitor.liked.includes(post.id);
  const reposted = visitor.reposted.includes(post.id);
  const bookmarked = visitor.bookmarks.includes(post.id);
  const visitorComments = visitor.userComments[post.id] ?? [];
  const seededThread = commentThreads[post.id] ?? [];
  const commentCount = post.comments + visitorComments.length;
  const plateMeta = post.artwork ? ARTWORK_META[post.artwork] : null;
  const linkedTopics = post.topics.flatMap((id) => {
    const topic = topicById(id);
    return topic ? [topic] : [];
  });

  useEffect(() => {
    if (highlight) cardRef.current?.scrollIntoView({ block: 'center' });
  }, [highlight]);

  const share = async () => {
    const url = new URL(`index.html#/?post=${post.id}`, window.location.href).toString();
    const copied = await copyText(url);
    pushToast(copied ? composerCopy.shareToast : composerCopy.shareFailedToast);
  };

  const submitReply = () => {
    const trimmed = reply.trim();
    if (!trimmed) return;
    addComment(post.id, trimmed);
    setReply('');
  };

  const name = author?.name ?? 'You';

  return (
    <article
      ref={cardRef}
      className={`rounded-2xl border bg-surface p-4 transition-colors duration-150 sm:p-5 ${
        highlight
          ? 'border-teal ring-2 ring-teal/40'
          : 'border-line hover:border-teal/35'
      } ${enter ? 'post-enter' : ''}`}
    >
      {reposter ? (
        <p className="mb-2.5 flex items-center gap-1.5 font-mono text-xs text-muted">
          <Repeat2 className="size-3.5 text-teal-dark" aria-hidden="true" />
          Reposted by {reposter.name}
        </p>
      ) : null}

      <div className="flex items-start gap-3">
        <AbstractAvatar seed={author?.seed ?? 5} size={42} className="mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="font-display text-[17px] font-semibold leading-snug text-ink">{name}</span>
              <span className="font-mono text-xs text-muted">@{author?.handle ?? post.authorHandle}</span>
            </div>
            <span className="shrink-0 pt-0.5 font-mono text-xs tabular-nums text-muted">{post.time}</span>
          </div>

          <p className="mt-2 text-[15px] leading-relaxed text-ink">
            <RichBody body={post.body} />
          </p>

          {post.artwork && plateMeta ? (
            <figure className="mt-4 rounded-xl border border-line bg-surface-soft p-1.5">
              <div className="overflow-hidden rounded-lg border border-line/80 bg-surface">
                <Artwork id={post.artwork} crop={post.crop} alt={post.imageAlt} className="aspect-video w-full" />
              </div>
              <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-2 pb-0.5 pt-2">
                <span className="flex items-baseline gap-2.5">
                  <span className="font-mono text-[10px] font-semibold tracking-wider text-amber-dark">
                    PLATE {plateMeta.plate}
                  </span>
                  <span className="font-display text-sm italic text-ink">{plateMeta.latin}</span>
                </span>
                <span className="font-mono text-[10px] text-muted">
                  {post.crop && post.crop !== 'full' ? `${post.crop} detail · ` : ''}
                  {plateMeta.common}
                </span>
              </figcaption>
            </figure>
          ) : null}

          {post.image ? (
            <figure className="mt-4 rounded-xl border border-line bg-surface-soft p-1.5">
              <img
                src={post.image}
                alt={post.imageAltText || 'Visitor-added local photo'}
                className="max-h-105 w-full rounded-lg object-cover"
              />
              <figcaption className="flex items-center justify-between px-2 pb-0.5 pt-1.5 font-mono text-[10px] text-muted">
                <span className="text-amber-dark">FIELD PHOTO</span>
                <span>Local upload · saved in browser</span>
              </figcaption>
            </figure>
          ) : null}

          {linkedTopics.length > 0 ? (
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5" aria-label="Topics">
              {linkedTopics.map((topic) => (
                <a
                  key={topic.id}
                  href={hrefFor(`/topic/${topic.id}`)}
                  className="inline-flex items-center rounded-full border border-teal/20 bg-sage/60 px-2.5 py-1 font-mono text-[11px] font-medium text-teal-dark transition-colors hover:border-teal hover:bg-sage"
                >
                  {topic.hashtag}
                </a>
              ))}
            </div>
          ) : null}

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/70 pt-2.5">
            <div className="flex items-center gap-1.5 sm:gap-4">
              <span className="flex items-center">
                <button
                  type="button"
                  className="inline-flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-sage/60 hover:text-ink"
                  aria-pressed={liked}
                  aria-label={`Like ${name}'s post`}
                  onClick={() => toggleLike(post.id)}
                >
                  <Heart className={`size-4.5 ${liked ? 'fill-amber text-amber' : ''}`} aria-hidden="true" />
                </button>
                <span className="-ml-0.5 font-mono text-xs tabular-nums text-muted">
                  {post.likes + (liked ? 1 : 0)}
                </span>
              </span>

              <span className="flex items-center">
                <button
                  type="button"
                  className="inline-flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-sage/60 hover:text-ink"
                  aria-pressed={reposted}
                  aria-label={`Repost ${name}'s post`}
                  onClick={() => toggleRepost(post.id)}
                >
                  <Repeat2 className={`size-4.5 ${reposted ? 'text-teal' : ''}`} aria-hidden="true" />
                </button>
                <span className="-ml-0.5 font-mono text-xs tabular-nums text-muted">
                  {post.reposts + (reposted ? 1 : 0)}
                </span>
              </span>

              <span className="flex items-center">
                <button
                  type="button"
                  className={`inline-flex size-9 items-center justify-center rounded-full transition-colors hover:bg-sage/60 hover:text-ink ${
                    threadOpen ? 'text-teal-dark' : 'text-muted'
                  }`}
                  aria-expanded={threadOpen}
                  aria-label={`Comment on ${name}'s post`}
                  onClick={() => setThreadOpen((open) => !open)}
                >
                  <MessageCircle className={`size-4.5 ${threadOpen ? 'fill-teal/10 text-teal-dark' : ''}`} aria-hidden="true" />
                </button>
                <span className="-ml-0.5 font-mono text-xs tabular-nums text-muted">{commentCount}</span>
              </span>
            </div>

            <div className="flex items-center gap-0.5">
              <button
                type="button"
                className="inline-flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-sage/60 hover:text-ink"
                aria-pressed={bookmarked}
                aria-label={`Bookmark ${name}'s post`}
                onClick={() => toggleBookmark(post.id)}
              >
                <Bookmark className={`size-4.5 ${bookmarked ? 'fill-teal text-teal' : ''}`} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="inline-flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-sage/60 hover:text-ink"
                aria-label={`Share ${name}'s post`}
                onClick={share}
              >
                <Share2 className="size-4.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {threadOpen ? (
            <div
              className="mt-3 rounded-xl border border-line border-l-2 border-l-teal bg-surface-soft p-3 sm:p-3.5"
              role="region"
              aria-label={`Replies on ${name}'s post`}
            >
              <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-teal-dark">
                Field discussion
              </p>
              {seededThread.length === 0 && visitorComments.length === 0 ? (
                <p className="text-xs text-muted">No sample replies shown here — start the discussion below.</p>
              ) : null}
              <ul className="space-y-3">
                {seededThread.map((entry) => (
                  <CommentLine key={entry.id} comment={entry} />
                ))}
                {visitorComments.map((entry) => (
                  <CommentLine key={entry.id} comment={entry} fresh />
                ))}
              </ul>
              <form
                className="mt-3.5 flex items-center gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  submitReply();
                }}
              >
                <label htmlFor={`reply-${post.id}`} className="sr-only">
                  Write a reply
                </label>
                <input
                  id={`reply-${post.id}`}
                  type="text"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  placeholder="Add to the field discussion…"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:border-teal focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal text-surface transition-colors hover:bg-teal-dark disabled:cursor-not-allowed disabled:bg-sage disabled:text-muted"
                  aria-label="Send reply"
                  disabled={reply.trim().length === 0}
                >
                  <Send className="size-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function CommentLine({ comment, fresh = false }: { comment: Comment; fresh?: boolean }) {
  const author = accountByHandle(comment.authorHandle);
  return (
    <li className={fresh ? 'comment-enter' : ''}>
      <div className="flex items-start gap-2.5">
        <AbstractAvatar seed={author?.seed ?? 13} size={28} className="mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-baseline gap-x-1.5 text-xs">
            <span className="font-semibold text-ink">{author?.name ?? 'You'}</span>
            <span className="font-mono text-[11px] text-muted">@{author?.handle ?? comment.authorHandle}</span>
            <span className="font-mono text-[11px] text-muted">· {comment.time}</span>
          </p>
          <p className="mt-1 text-sm leading-relaxed text-ink">{comment.body}</p>
        </div>
      </div>
    </li>
  );
}
