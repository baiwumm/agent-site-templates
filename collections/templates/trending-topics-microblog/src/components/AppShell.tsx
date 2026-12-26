import { useEffect, useState, type ReactNode } from 'react';
import { Bookmark, Home, PenLine, Search, TrendingUp } from 'lucide-react';
import { drawerCopy, navigation, searchCopy } from '../content';
import { hrefFor, navigate } from '../lib/router';
import { useStore } from '../store';
import { SearchField } from './SearchField';
import { Wordmark } from './ui';

type Props = {
  center: ReactNode;
  rightRail?: ReactNode;
  active: 'home' | 'trends' | 'topic';
  /** Route identity: the right rail remounts with the page transition. */
  routeKey?: string;
};

function quickTabClass(isActive: boolean): string {
  return `inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-medium transition-colors duration-150 ${
    isActive ? 'bg-forest text-surface' : 'text-muted hover:bg-canvas hover:text-ink'
  }`;
}

function mobileTabClass(isActive: boolean): string {
  return `flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${
    isActive ? 'text-teal-dark' : 'text-muted'
  }`;
}

/**
 * Field Journal shell: sticky translucent header with emblem wordmark, pill search and
 * "Log a sighting" action; a two-column desktop grid (field-log feed + observation board)
 * with a horizontal quick-filter bar atop the left column; and a fixed four-item bottom
 * navigation on viewports below 1024px.
 */
export function AppShell({ center, rightRail, active, routeKey }: Props) {
  const { setDrawer, drawerOpen, focusComposer, query, setQuery, visitor } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setSearchOpen(false);
  }, [routeKey]);

  const writeFromNav = () => {
    if (active !== 'home') navigate('/');
    if (query.trim()) setQuery('');
    focusComposer();
  };

  const mobileSavedActive = drawerOpen;

  return (
    <div className="min-h-screen">
      <header
        className={`sticky top-0 z-50 border-b bg-canvas/90 backdrop-blur-md transition-colors duration-150 ${
          scrolled ? 'border-ink/20' : 'border-line'
        }`}
      >
        <div className="mx-auto flex h-15 max-w-6xl items-center gap-2.5 px-4 sm:h-17 sm:gap-4 sm:px-6">
          <Wordmark />
          <div className="hidden min-w-0 flex-1 justify-center px-2 sm:flex lg:px-6">
            <div className="w-full max-w-72 lg:max-w-88">
              <SearchField id="header-search" />
            </div>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:ml-0 sm:gap-2">
            <button
              type="button"
              className="icon-btn sm:hidden"
              aria-expanded={searchOpen}
              aria-label={searchOpen ? searchCopy.closeLabel : searchCopy.openLabel}
              onClick={() => setSearchOpen((open) => !open)}
            >
              <Search className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-teal px-3.5 text-sm font-semibold text-surface transition-colors hover:bg-teal-dark sm:px-4"
              aria-label="Log a sighting"
              onClick={writeFromNav}
            >
              <PenLine className="size-4" aria-hidden="true" />
              <span className="hidden md:inline">Log a sighting</span>
              <span className="md:hidden">Log</span>
            </button>
          </div>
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

      <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-6">
        <div className="grid gap-8 pb-28 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:pb-12">
          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-surface p-2">
              <nav aria-label="Primary" className="flex items-center gap-1">
                <a
                  href={navigation.home.href}
                  className={quickTabClass(active === 'home')}
                  aria-current={active === 'home' ? 'page' : undefined}
                >
                  <Home className="size-4" aria-hidden="true" />
                  {navigation.home.label}
                </a>
                <a
                  href={hrefFor('/trends')}
                  className={quickTabClass(active === 'trends')}
                  aria-current={active === 'trends' ? 'page' : undefined}
                >
                  <TrendingUp className="size-4" aria-hidden="true" />
                  {navigation.trends.label}
                </a>
              </nav>

              <div className="flex items-center gap-2">
                <a
                  href={navigation.featuredTopic.href}
                  className="hidden items-center rounded-full bg-surface-soft px-2.5 py-1.5 font-mono text-xs font-medium text-teal-dark transition-colors hover:bg-sage lg:inline-flex"
                >
                  #DawnChorus
                </a>
                <button
                  type="button"
                  className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors sm:gap-2 sm:px-3 sm:text-sm ${
                    drawerOpen
                      ? 'border-teal bg-sage text-teal-dark'
                      : 'border-line bg-surface text-ink hover:border-teal/50 hover:bg-sage/40'
                  }`}
                  aria-label={drawerCopy.openLabel}
                  onClick={() => setDrawer(true)}
                >
                  <Bookmark className="size-4 text-teal-dark" aria-hidden="true" />
                  <span>Saved</span>
                  <span className="rounded-full bg-sage px-1.5 py-0.5 font-mono text-[10px] leading-none text-teal-dark">
                    {visitor.bookmarks.length}
                  </span>
                </button>
              </div>
            </div>

            {center}
          </div>

          {rightRail ? (
            <aside
              key={routeKey}
              className="page-fade min-w-0 space-y-5 self-start lg:sticky lg:top-24"
              aria-label="Community field tools"
            >
              {rightRail}
            </aside>
          ) : null}
        </div>
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        aria-label="Primary mobile"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4">
          <a href={navigation.home.href} className={mobileTabClass(active === 'home')} aria-current={active === 'home' ? 'page' : undefined}>
            <span className={`flex size-7 items-center justify-center rounded-full ${active === 'home' ? 'bg-sage' : ''}`}>
              <Home className="size-4.5" aria-hidden="true" />
            </span>
            Home
          </a>
          <a href={hrefFor('/trends')} className={mobileTabClass(active === 'trends')} aria-current={active === 'trends' ? 'page' : undefined}>
            <span className={`flex size-7 items-center justify-center rounded-full ${active === 'trends' ? 'bg-sage' : ''}`}>
              <TrendingUp className="size-4.5" aria-hidden="true" />
            </span>
            Trends
          </a>
          <button
            type="button"
            className={mobileTabClass(mobileSavedActive)}
            aria-pressed={mobileSavedActive}
            onClick={() => setDrawer(true)}
          >
            <span className={`flex size-7 items-center justify-center rounded-full ${mobileSavedActive ? 'bg-sage' : ''}`}>
              <Bookmark className="size-4.5" aria-hidden="true" />
            </span>
            Saved
          </button>
          <button type="button" className={mobileTabClass(false)} onClick={writeFromNav}>
            <span className="flex size-7 items-center justify-center rounded-full bg-teal/10 text-teal-dark">
              <PenLine className="size-4.5" aria-hidden="true" />
            </span>
            Log
          </button>
        </div>
      </nav>
    </div>
  );
}
