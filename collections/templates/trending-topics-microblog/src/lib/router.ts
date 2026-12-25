import { useEffect, useState } from 'react';
import { topicById } from '../content';

export type Route =
  | { page: 'home'; sharedPostId: string | null }
  | { page: 'trends' }
  | { page: 'topic'; slug: string | null };

/**
 * Hash routes only: '' → home, #/trends → the trend board, #/topic → the featured
 * topic and #/topic/<slug> → any other topic. Unknown slugs fall back to the featured
 * topic, never an empty state.
 */
export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#/, '');
  const withoutQuery = raw.split('?')[0] ?? '';
  const segments = withoutQuery.split('/').filter(Boolean);

  if (segments[0] === 'trends') return { page: 'trends' };

  if (segments[0] === 'topic') {
    const slug = segments[1] ? decodeURIComponent(segments[1]) : null;
    // Unknown slugs resolve to the featured conversation.
    return { page: 'topic', slug: slug && topicById(slug) ? slug : null };
  }

  const query = raw.split('?')[1] ?? '';
  const sharedPostId = new URLSearchParams(query).get('post');
  return { page: 'home', sharedPostId: sharedPostId && /^[a-z0-9]+$/i.test(sharedPostId) ? sharedPostId : null };
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}

/** Deep-link helper: ./index.html#/trends works from any nested demo path. */
export function hrefFor(path: string): string {
  return `./index.html#${path}`;
}

export function navigate(path: string): void {
  window.location.hash = path;
}
