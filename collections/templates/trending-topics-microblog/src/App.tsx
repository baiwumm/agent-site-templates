import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  accountByHandle,
  brand,
  featuredTopicId,
  homeIntro,
  posts as seedPosts,
  searchCopy,
  topicById,
  topicOnlyPosts,
  topicPageCopy,
  topics,
  type Post,
} from './content';
import { StoreProvider, useStore } from './store';
import { hrefFor, useHashRoute } from './lib/router';
import { AppShell } from './components/AppShell';
import { BookmarksDrawer } from './components/BookmarksDrawer';
import { Composer } from './components/Composer';
import { PostCard } from './components/PostCard';
import { TrendBoard } from './components/TrendBoard';
import { CommunityPulseCard, RisingPanel, TopicAboutPanel } from './components/TrendRail';
import { TopicHeader } from './components/TopicHeader';
import { Toasts } from './components/Toast';
import { SectionHeading } from './components/ui';

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}

function Shell() {
  const route = useHashRoute();
  const { query } = useStore();

  const routeKey =
    route.page + ('slug' in route ? `:${route.slug ?? ''}` : '') + ('sharedPostId' in route ? `:${route.sharedPostId ?? ''}` : '');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [routeKey]);

  const searching = query.trim().length > 0;
  let center: ReactNode;
  let rightRail: ReactNode | undefined;

  if (searching) {
    center = (
      <PageFade keyName={`search:${routeKey}`}>
        <SearchResults />
        <SiteFooter />
      </PageFade>
    );
    rightRail = (
      <>
        <RisingPanel />
        <CommunityPulseCard />
      </>
    );
  } else if (route.page === 'trends') {
    center = (
      <PageFade keyName={routeKey}>
        <TrendBoard />
        <SiteFooter />
      </PageFade>
    );
    rightRail = (
      <>
        <CommunityPulseCard />
        <TopicAboutPanel topicId={featuredTopicId} />
      </>
    );
  } else if (route.page === 'topic') {
    const topic = route.slug ? topicById(route.slug) : topicById(featuredTopicId);
    const resolved = topic ?? topicById(featuredTopicId);
    if (!resolved) {
      center = null;
    } else {
      rightRail = (
        <>
          <TopicAboutPanel topicId={resolved.id} />
          <CommunityPulseCard />
        </>
      );
      center = (
        <PageFade keyName={routeKey}>
          <TopicConversation topicId={resolved.id} />
          <SiteFooter />
        </PageFade>
      );
    }
  } else {
    center = (
      <PageFade keyName={routeKey}>
        <HomeTimeline sharedPostId={route.sharedPostId} />
        <SiteFooter />
      </PageFade>
    );
    rightRail = (
      <>
        <RisingPanel />
        <CommunityPulseCard />
      </>
    );
  }

  return (
    <>
      <AppShell center={center} rightRail={rightRail} active={route.page} routeKey={routeKey} />
      <BookmarksDrawer />
      <Toasts />
    </>
  );
}

function PageFade({ keyName, children }: { keyName: string; children: ReactNode }) {
  return (
    <div key={keyName} className="page-fade">
      {children}
    </div>
  );
}

type FeedTab = 'latest' | 'discussed';

function HomeTimeline({ sharedPostId }: { sharedPostId: string | null }) {
  const { visitor, lastPublishedId } = useStore();
  const [tab, setTab] = useState<FeedTab>('latest');

  const feed = useMemo(() => {
    const pool = [...visitor.userPosts, ...seedPosts];
    const commentCount = (post: Post) => post.comments + (visitor.userComments[post.id]?.length ?? 0);
    return tab === 'latest'
      ? [...pool].sort((a, b) => a.ageMinutes - b.ageMinutes)
      : [...pool].sort((a, b) => commentCount(b) - commentCount(a));
  }, [tab, visitor]);

  return (
    <>
      <section className="relative overflow-hidden rounded-2xl bg-forest p-5 text-surface sm:p-6" aria-label={homeIntro.heading}>
        <svg
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -right-12 -top-14 size-64 text-sage"
          aria-hidden="true"
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeLinecap="round">
            <path d="M40 190C10 140 24 58 96 30C164 4 234 42 236 116C238 188 168 232 102 222" strokeWidth="1.2" opacity="0.22" />
            <path d="M64 182C40 140 52 74 108 50C162 28 214 58 214 118C214 176 162 210 110 202" strokeWidth="1.2" opacity="0.28" />
            <path d="M88 172C70 140 80 92 120 74C160 56 194 80 192 122C190 162 152 188 116 182" strokeWidth="1.3" opacity="0.32" />
            <path d="M112 162C100 140 108 110 132 100C156 90 174 104 172 128C170 152 146 168 124 164" strokeWidth="1.4" opacity="0.36" />
          </g>
          <circle cx="186" cy="46" r="22" fill="#C96F2B" opacity="0.24" />
        </svg>

        <div className="relative z-10 max-w-xl">
          <p className="font-mono text-[11px] font-semibold tracking-widest text-sage">{homeIntro.eyebrow}</p>
          <h1 className="mt-2 font-display text-[30px] font-semibold leading-tight tracking-tight text-surface sm:text-4xl">
            {homeIntro.heading}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-sage sm:text-[15px]">{homeIntro.support}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-sage/20 pt-3 font-mono text-[10px] tracking-wide text-sage/85">
            <span>ENJOY FROM A DISTANCE</span>
            <span aria-hidden="true">·</span>
            <span>LIMIT PLAYBACK</span>
            <span aria-hidden="true">·</span>
            <span>LEAVE NESTS UNDISTURBED</span>
          </div>
        </div>
      </section>

      <div className="mt-4">
        <Composer />
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-b border-line">
        <div className="flex gap-5" role="group" aria-label="Feed order">
          <TabButton active={tab === 'latest'} onClick={() => setTab('latest')} label="Latest" />
          <TabButton active={tab === 'discussed'} onClick={() => setTab('discussed')} label="Most discussed" />
        </div>
        <span className="pb-2.5 font-mono text-[11px] text-muted">{feed.length} field notes</span>
      </div>

      <div key={tab} className="page-fade mt-4 space-y-4">
        {feed.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            enter={post.id === lastPublishedId}
            highlight={sharedPostId === post.id}
          />
        ))}
      </div>
    </>
  );
}

function TabButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`-mb-px border-b-2 pb-2.5 text-sm font-medium transition-colors duration-150 ${
        active ? 'border-teal font-semibold text-teal-dark' : 'border-transparent text-muted hover:text-ink'
      }`}
    >
      {label}
    </button>
  );
}

function TopicConversation({ topicId }: { topicId: string }) {
  const { visitor, lastPublishedId } = useStore();
  const topic = topicById(topicId);
  if (!topic) return null;

  const pool = [...seedPosts, ...topicOnlyPosts].filter((post) => post.topics.includes(topic.id));
  const mine = visitor.userPosts.filter((post) => post.topics.includes(topic.id));
  const feed = [...mine, ...pool].sort((a, b) => a.ageMinutes - b.ageMinutes);

  return (
    <>
      <TopicHeader topic={topic} />
      <div className="mt-4">
        <Composer
          key={topic.id}
          initialText={`${topic.hashtag} `}
          placeholder={topicPageCopy.composerPlaceholder}
          defaultTopicId={topic.id}
        />
      </div>
      <div className="mt-6 flex items-center justify-between border-b border-line pb-2.5">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-teal-dark">Topic feed</p>
        <p className="text-xs font-medium text-muted">{topicPageCopy.resultCountTemplate(feed.length)}</p>
      </div>
      <div className="mt-4 space-y-4">
        {feed.map((post) => (
          <PostCard key={post.id} post={post} enter={post.id === lastPublishedId} highlight={false} />
        ))}
      </div>
    </>
  );
}

function SearchResults() {
  const { query, visitor } = useStore();
  const q = query.trim().toLowerCase();

  const matchedPosts = [...visitor.userPosts, ...seedPosts, ...topicOnlyPosts].filter((post) => {
    const author = accountByHandle(post.authorHandle);
    const topicText = post.topics
      .map((id) => topicById(id))
      .flatMap((topic) => (topic ? [topic.title.toLowerCase(), topic.hashtag.toLowerCase()] : []));
    return (
      post.body.toLowerCase().includes(q) ||
      (author?.name.toLowerCase().includes(q) ?? false) ||
      (author?.handle.toLowerCase().includes(q) ?? false) ||
      topicText.some((text) => text.includes(q))
    );
  });
  const matchedTopics = topics.filter((topic) =>
    [topic.title, topic.hashtag, topic.description].some((text) => text.toLowerCase().includes(q)),
  );

  return (
    <>
      <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <SectionHeading eyebrow={searchCopy.resultsHeading.toUpperCase()} title={`“${query.trim()}”`} />
        <p className="mt-3 font-mono text-xs text-muted">
          {searchCopy.postsLabel(matchedPosts.length)} · {searchCopy.topicsLabel(matchedTopics.length)}
        </p>

        {matchedTopics.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {matchedTopics.map((topic) => (
              <a
                key={topic.id}
                href={hrefFor(`/topic/${topic.id}`)}
                className="chip border-teal/25 bg-sage/50 font-mono text-xs text-teal-dark hover:border-teal"
              >
                {topic.hashtag}
              </a>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-4 space-y-4">
        {matchedPosts.length === 0 && matchedTopics.length === 0 ? (
          <p className="card p-6 text-sm leading-relaxed text-muted">{searchCopy.empty}</p>
        ) : (
          matchedPosts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-10 flex flex-col gap-2 border-t border-line pt-5 text-xs text-muted sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
      <span className="font-display text-base italic text-ink">{brand.tagline}</span>
      <span>Observe quietly · Leave nests undisturbed · Fictional sample community</span>
      <span className="font-mono text-[11px]">Saved locally in this browser</span>
    </footer>
  );
}
