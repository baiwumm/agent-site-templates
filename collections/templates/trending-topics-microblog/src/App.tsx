import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  accountByHandle,
  brand,
  featuredTopicId,
  footerCredit,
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
import { useHashRoute } from './lib/router';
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
    // Route changes jump to the top; the CSS override removes smooth scrolling.
    window.scrollTo(0, 0);
  }, [routeKey]);

  const searching = query.trim().length > 0;
  const active = route.page === 'home' ? 'home' : 'trends';

  let center: ReactNode;
  let rightRail: ReactNode | undefined;

  if (searching) {
    center = (
      <PageFade keyName={routeKey}>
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
    rightRail = <CommunityPulseCard />;
  } else if (route.page === 'topic') {
    const topic = route.slug ? topicById(route.slug) : topicById(featuredTopicId);
    const resolved = topic ?? topicById(featuredTopicId);
    if (!resolved) {
      center = null;
    } else {
      rightRail = <TopicAboutPanel topicId={resolved.id} />;
      center = (
        <PageFade keyName={routeKey}>
          <TopicConversation topicId={resolved.id} sharedPostId={null} />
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
      <AppShell center={center} rightRail={rightRail} active={active} routeKey={routeKey} />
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
      <div className="pt-2">
        <SectionHeading eyebrow={homeIntro.eyebrow} title={homeIntro.heading} support={homeIntro.support} />
      </div>
      <div className="mt-5">
        <Composer />
      </div>

      <div className="mt-6 flex gap-6 border-b border-line" role="group" aria-label="Feed order">
        <TabButton active={tab === 'latest'} onClick={() => setTab('latest')} label="Latest" />
        <TabButton active={tab === 'discussed'} onClick={() => setTab('discussed')} label="Most discussed" />
      </div>

      <div key={tab} className="page-fade mt-4 space-y-3">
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
      className={`-mb-px border-b-2 pb-2.5 text-sm transition-colors duration-150 ${
        active ? 'border-ink font-semibold text-ink' : 'border-transparent text-muted hover:text-ink'
      }`}
    >
      {label}
    </button>
  );
}

function TopicConversation({ topicId, sharedPostId }: { topicId: string; sharedPostId: string | null }) {
  const { visitor, lastPublishedId } = useStore();
  const topic = topicById(topicId);
  if (!topic) return null;

  const pool = [...seedPosts, ...topicOnlyPosts].filter((post) => post.topics.includes(topic.id));
  const mine = visitor.userPosts.filter((post) => post.topics.includes(topic.id));
  const feed = [...mine, ...pool].sort((a, b) => a.ageMinutes - b.ageMinutes);

  return (
    <>
      <TopicHeader topic={topic} />
      <div className="mt-5">
        <Composer
          key={topic.id}
          initialText={`${topic.hashtag} `}
          placeholder={topicPageCopy.composerPlaceholder}
        />
      </div>
      <p className="mt-6 text-sm font-medium text-muted">{topicPageCopy.resultCountTemplate(feed.length)}</p>
      <div className="mt-3 space-y-3">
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

function SearchResults() {
  const { query, visitor } = useStore();
  const q = query.trim().toLowerCase();

  const matchedPosts = [...visitor.userPosts, ...seedPosts, ...topicOnlyPosts].filter((post) => {
    const author = accountByHandle(post.authorHandle);
    return (
      post.body.toLowerCase().includes(q) ||
      (author?.name.toLowerCase().includes(q) ?? false) ||
      (author?.handle.toLowerCase().includes(q) ?? false) ||
      post.authorHandle.toLowerCase().includes(q)
    );
  });
  const matchedTopics = topics.filter((topic) =>
    [topic.title, topic.hashtag, topic.description].some((text) => text.toLowerCase().includes(q)),
  );

  return (
    <>
      <div className="pt-2">
        <SectionHeading eyebrow={searchCopy.resultsHeading.toUpperCase()} title={`“${query.trim()}”`} />
        <p className="mt-3 text-sm text-muted">
          {searchCopy.postsLabel(matchedPosts.length)} · {searchCopy.topicsLabel(matchedTopics.length)}
        </p>
      </div>

      {matchedTopics.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {matchedTopics.map((topic) => (
            <a key={topic.id} href={`./index.html#/topic/${topic.id}`} className="chip text-sm hover:border-ink/40">
              {topic.hashtag}
            </a>
          ))}
        </div>
      ) : null}

      <div className="mt-5 space-y-3">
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
    <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-xs text-muted">
      <span>{brand.tagline}</span>
      <a href={footerCredit.href} className="inline-flex items-center gap-1 hover:text-ink" rel="noopener noreferrer">
        {footerCredit.label}
        <ArrowUpRight className="size-3" aria-hidden="true" />
      </a>
    </footer>
  );
}
