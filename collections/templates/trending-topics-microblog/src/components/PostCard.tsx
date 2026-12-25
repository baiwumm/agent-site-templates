import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Bookmark, Heart, MessageCircle, Repeat2, Send, Share2 } from 'lucide-react';
import {
  accountByHandle,
  commentThreads,
  composerCopy,
  topicByHashtag,
  type Comment,
  type Post,
} from '../content';
import { copyText } from '../lib/clipboard';
import { hrefFor } from '../lib/router';
import { useStore } from '../store';
import { AbstractAvatar } from './artwork/AbstractAvatar';
import { Artwork } from './artwork/Artwork';

type Props = {
  post: Post;
  highlight?: boolean;
  /** Freshly published content animates in with a short top drop. */
  enter?: boolean;
};

/** Render post bodies with hashtags linked to their topic pages. */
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
            className="font-medium text-coral-dark hover:underline"
          >
            {part}
          </a>
        );
      })}
    </>
  );
}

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
      className={`card p-4 sm:p-5 ${enter ? 'post-enter' : ''} ${highlight ? 'ring-2 ring-coral' : ''}`}
    >
      {reposter ? (
        <p className="mb-2 flex items-center gap-1.5 text-xs text-muted">
          <Repeat2 className="size-3.5" aria-hidden="true" />
          Reposted by {reposter.name}
        </p>
      ) : null}

      <div className="flex gap-3">
        <AbstractAvatar seed={author?.seed ?? 5} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold">{name}</span>
            <span className="truncate text-sm text-muted">{author?.handle ?? post.authorHandle}</span>
            <span className="ml-auto shrink-0 font-mono text-xs text-muted">{post.time}</span>
          </div>
          <p className="mt-1.5 text-[15px] leading-[1.6] text-ink">
            <RichBody body={post.body} />
          </p>

          {post.artwork ? (
            <figure className="mt-3 overflow-hidden rounded-[14px] border border-line">
              <Artwork id={post.artwork} crop={post.crop} alt={post.imageAlt} />
            </figure>
          ) : null}

          {post.image ? (
            <img
              src={post.image}
              alt={post.imageAltText || 'Visitor-added local image'}
              className="mt-3 max-h-105 rounded-[14px] border border-line"
            />
          ) : null}

          <div className="mt-2 flex items-center">
            <span className="flex flex-1 items-center">
              <button
                type="button"
                className="icon-btn"
                aria-pressed={liked}
                aria-label={`Like ${name}'s post`}
                onClick={() => toggleLike(post.id)}
              >
                <Heart className={`size-4.5 ${liked ? 'fill-coral text-coral' : ''}`} aria-hidden="true" />
              </button>
              <span className="ml-1 font-mono text-xs tabular-nums text-muted">
                {post.likes + (liked ? 1 : 0)}
              </span>
            </span>

            <span className="flex flex-1 items-center">
              <button
                type="button"
                className="icon-btn"
                aria-pressed={reposted}
                aria-label={`Repost ${name}'s post`}
                onClick={() => toggleRepost(post.id)}
              >
                <Repeat2 className={`size-4.5 ${reposted ? 'text-forest' : ''}`} aria-hidden="true" />
              </button>
              <span className="ml-1 font-mono text-xs tabular-nums text-muted">
                {post.reposts + (reposted ? 1 : 0)}
              </span>
            </span>

            <span className="flex flex-1 items-center">
              <button
                type="button"
                className="icon-btn"
                aria-expanded={threadOpen}
                aria-label={`Comment on ${name}'s post`}
                onClick={() => setThreadOpen((open) => !open)}
              >
                <MessageCircle className="size-4.5" aria-hidden="true" />
              </button>
              <span className="ml-1 font-mono text-xs tabular-nums text-muted">{commentCount}</span>
            </span>

            <span className="flex items-center">
              <button
                type="button"
                className="icon-btn"
                aria-pressed={bookmarked}
                aria-label={`Bookmark ${name}'s post`}
                onClick={() => toggleBookmark(post.id)}
              >
                <Bookmark
                  className={`size-4.5 ${bookmarked ? 'fill-coral-dark text-coral-dark' : ''}`}
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label={`Share ${name}'s post`}
                onClick={share}
              >
                <Share2 className="size-4.5" aria-hidden="true" />
              </button>
            </span>
          </div>

          {threadOpen ? (
            <div
              className="comment-enter mt-3 border-l-2 border-line pl-4"
              role="region"
              aria-label={`Replies on ${name}'s post`}
            >
              <ul className="space-y-3">
                {seededThread.map((entry) => (
                  <CommentLine key={entry.id} comment={entry} />
                ))}
                {visitorComments.map((entry) => (
                  <CommentLine key={entry.id} comment={entry} fresh />
                ))}
              </ul>
              <form
                className="mt-3 flex items-center gap-2"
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
                  placeholder="Write a reply…"
                  className="h-10 min-w-0 flex-1 rounded-[12px] border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:border-ink/40 focus:outline-none"
                />
                <button
                  type="submit"
                  className="icon-btn size-10 text-coral-dark hover:bg-coral/10 hover:text-coral-dark"
                  aria-label="Send reply"
                  disabled={reply.trim().length === 0}
                >
                  <Send className="size-4.5" aria-hidden="true" />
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
        <div className="min-w-0">
          <p className="text-sm">
            <span className="font-semibold">{author?.name ?? 'You'}</span>{' '}
            <span className="text-muted">{author?.handle ?? comment.authorHandle}</span>{' '}
            <span className="font-mono text-xs text-muted">· {comment.time}</span>
          </p>
          <p className="mt-0.5 text-sm leading-relaxed text-ink">{comment.body}</p>
        </div>
      </div>
    </li>
  );
}
