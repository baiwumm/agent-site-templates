import { useEffect, useState, type ReactNode } from 'react';
import { Bookmark, Home, PenLine, Search, Sparkles, TrendingUp } from 'lucide-react';
import { brand, searchCopy } from '../content';
import { hrefFor, navigate } from '../lib/router';
import { useStore } from '../store';
import { SearchField } from './SearchField';
import { Wordmark } from './ui';

type Props = {
  center: ReactNode;
  rightRail?: ReactNode;
  active: 'home' | 'trends';
  /** Route identity: the right rail remounts with the page-fade transition. */
  routeKey?: string;
};

function navRowClass(active: boolean): string {
  return `flex h-11 w-full items-center gap-3 rounded-full px-4 text-sm font-medium transition-colors duration-150 ${
    active ? 'bg-ink text-surface' : 'text-muted hover:bg-canvas hover:text-ink'
  }`;
}

/**
 * Shared app shell: sticky header with search and the write action, a sticky left rail
 * with primary navigation and the community card, and an optional sticky right rail.
 * Below 1024px the left rail disappears and the right rail stacks under the feed;
 * below 720px the header shrinks and a fixed bottom navigation takes over.
 */
export function AppShell({ center, rightRail, active, routeKey }: Props) {
  const { setDrawer, focusComposer } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const writeFromNav = () => {
    if (active === 'trends') navigate('/');
    focusComposer();
  };

  return (
    <div className="min-h-screen">
      <header
        className={`sticky top-0 z-50 border-b bg-surface/95 backdrop-blur transition-colors duration-150 ${
          scrolled ? 'border-ink/25' : 'border-line/70'
        }`}
      >
        <div className="mx-auto flex h-15 max-w-340 items-center gap-2 px-4 sm:h-17 sm:gap-3 sm:px-6">
          <Wordmark />
          <div className="hidden min-w-0 flex-1 justify-center px-4 sm:flex">
            <div className="w-full max-w-90">
              <SearchField id="header-search" />
            </div>
          </div>
          <button
            type="button"
            className="icon-btn ml-auto sm:hidden"
            aria-expanded={searchOpen}
            aria-label={searchOpen ? searchCopy.closeLabel : searchCopy.openLabel}
            onClick={() => setSearchOpen((open) => !open)}
          >
            <Search className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ml-auto hidden h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-surface transition-opacity hover:opacity-90 sm:inline-flex"
            onClick={() => {
              if (active === 'trends') navigate('/');
              focusComposer();
            }}
          >
            <PenLine className="size-4" aria-hidden="true" />
            Write a post
          </button>
        </div>
        <div
          className={`grid transition-[grid-template-rows] duration-200 sm:hidden ${
            searchOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          }`}
        >
          <div className="overflow-hidden">
            <div className="px-4 pb-3 pt-1">
              <SearchField id="header-search-mobile" autoFocus={searchOpen} />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-340 px-4 sm:px-6">
        <div className="grid gap-6 pb-24 pt-6 sm:pb-10 lg:grid-cols-[216px_minmax(0,1fr)_312px]">
          <div className="hidden self-start lg:sticky lg:top-22 lg:block">
            <nav aria-label="Primary">
              <ul className="space-y-1">
                <li>
                  <a href="./index.html" className={navRowClass(active === 'home')} aria-current={active === 'home' ? 'page' : undefined}>
                    <Home className="size-4.5" aria-hidden="true" />
                    Home
                  </a>
                </li>
                <li>
                  <a href={hrefFor('/trends')} className={navRowClass(active === 'trends')} aria-current={active === 'trends' ? 'page' : undefined}>
                    <TrendingUp className="size-4.5" aria-hidden="true" />
                    Trends
                  </a>
                </li>
                <li>
                  <button type="button" className={navRowClass(false)} onClick={() => setDrawer(true)}>
                    <Bookmark className="size-4.5" aria-hidden="true" />
                    Saved
                  </button>
                </li>
              </ul>
            </nav>

            <div className="mt-6 rounded-[18px] bg-sage p-4">
              <span className="flex size-9 items-center justify-center rounded-full bg-surface/80">
                <Sparkles className="size-4.5 text-forest" aria-hidden="true" />
              </span>
              <p className="mt-3 font-mono text-[10px] font-semibold tracking-[0.18em] text-forest">YOUR COMMUNITY</p>
              <p className="mt-1 font-display text-lg font-bold leading-snug text-forest">{brand.communityTopic}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink/70">{brand.audience}</p>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">{brand.fictionNote}</p>
          </div>

          <div className="min-w-0">
            <div className="mx-auto w-full max-w-165">{center}</div>
          </div>

          {rightRail ? (
            <aside
              key={routeKey}
              className="page-fade space-y-4 self-start lg:sticky lg:top-22"
              aria-label="Community tools"
            >
              {rightRail}
            </aside>
          ) : null}
        </div>
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] sm:hidden"
        aria-label="Primary mobile"
      >
        <a href="./index.html" className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${active === 'home' ? 'text-ink' : 'text-muted'}`} aria-current={active === 'home' ? 'page' : undefined}>
          <Home className="size-5" aria-hidden="true" />
          Home
        </a>
        <a href={hrefFor('/trends')} className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${active === 'trends' ? 'text-ink' : 'text-muted'}`} aria-current={active === 'trends' ? 'page' : undefined}>
          <TrendingUp className="size-5" aria-hidden="true" />
          Trends
        </a>
        <button
          type="button"
          className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted"
          onClick={() => setDrawer(true)}
        >
          <Bookmark className="size-5" aria-hidden="true" />
          Saved
        </button>
        <button
          type="button"
          className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted"
          onClick={writeFromNav}
        >
          <PenLine className="size-5" aria-hidden="true" />
          Write
        </button>
      </nav>
    </div>
  );
}
