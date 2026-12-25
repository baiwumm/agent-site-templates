import { useEffect, useRef } from 'react';
import { ArrowUpRight, Bookmark, X } from 'lucide-react';
import { accountByHandle, drawerCopy, posts as seedPosts, topicOnlyPosts } from '../content';
import { hrefFor } from '../lib/router';
import { useStore } from '../store';
import { AbstractAvatar } from './artwork/AbstractAvatar';

/**
 * Saved posts drawer: slides 24px from the right on desktop and rises from the bottom
 * on mobile. Closing works through the button, the backdrop, or Escape.
 */
export function BookmarksDrawer() {
  const { drawerOpen, setDrawer, visitor, toggleBookmark } = useStore();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, setDrawer]);

  if (!drawerOpen) return null;

  const bookmarked = [...visitor.userPosts, ...seedPosts, ...topicOnlyPosts].filter((post) =>
    visitor.bookmarks.includes(post.id),
  );

  return (
    <div className="fixed inset-0 z-70">
      <button
        type="button"
        className="absolute inset-0 h-full w-full cursor-default bg-ink/40"
        aria-label={drawerCopy.closeLabel}
        onClick={() => setDrawer(false)}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={drawerCopy.title}
        tabIndex={-1}
        className="drawer-enter absolute inset-x-0 bottom-0 flex max-h-[82vh] flex-col rounded-t-[18px] border border-line bg-surface shadow-[0_10px_30px_rgba(32,35,31,0.05)] outline-none sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-90 sm:rounded-b-none sm:rounded-l-[18px] sm:[animation-name:drawer-side]"
      >
        <div className="border-b border-line px-6 py-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-coral-dark">
                {drawerCopy.countTemplate(bookmarked.length)}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-ink">
                {drawerCopy.title}
              </h2>
              <p className="mt-1.5 text-sm text-muted">{drawerCopy.subtitle}</p>
            </div>
            <button
              type="button"
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors hover:bg-canvas hover:text-ink"
              aria-label={drawerCopy.closeLabel}
              onClick={() => setDrawer(false)}
            >
              <X className="size-4.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {bookmarked.length === 0 ? (
            <div className="flex min-h-full flex-col items-center justify-center text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-sage">
                <Bookmark className="size-6 text-forest" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-lg font-bold text-ink">{drawerCopy.emptyTitle}</p>
              <p className="mt-1.5 max-w-56 text-sm leading-relaxed text-muted">{drawerCopy.empty}</p>
              <button
                type="button"
                className="mt-5 h-10 rounded-full bg-ink px-4 text-sm font-semibold text-surface transition-opacity hover:opacity-90"
                onClick={() => setDrawer(false)}
              >
                {drawerCopy.backLabel}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {bookmarked.map((post) => {
                const author = accountByHandle(post.authorHandle);
                return (
                  <div key={post.id} className="card flex items-start gap-3 p-3.5">
                    <AbstractAvatar seed={author?.seed ?? 5} size={36} className="mt-0.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {author?.name ?? 'You'}{' '}
                        <span className="font-normal text-muted">{author?.handle ?? post.authorHandle}</span>
                      </p>
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{post.body}</p>
                      <div className="mt-2 flex items-center gap-1">
                        <button
                          type="button"
                          className="icon-btn size-9"
                          aria-label={drawerCopy.unsave}
                          aria-pressed="true"
                          onClick={() => toggleBookmark(post.id)}
                        >
                          <Bookmark className="size-4 fill-coral-dark text-coral-dark" aria-hidden="true" />
                        </button>
                        <a
                          href={hrefFor(`/?post=${post.id}`)}
                          className="icon-btn size-9"
                          aria-label="Open post"
                          onClick={() => setDrawer(false)}
                        >
                          <ArrowUpRight className="size-4" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
