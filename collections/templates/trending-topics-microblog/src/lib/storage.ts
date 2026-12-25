import { brand, type Comment, type Post } from '../content';
import type { VisitorState } from '../visitor';

const STORAGE_KEY = `${brand.slug}:v1:visitor`;

/** Restore the visitor slice from the brand-namespaced localStorage key. */
export function loadVisitor(): VisitorState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const data = parsed as Record<string, unknown>;
    return {
      liked: strings(data.liked),
      reposted: strings(data.reposted),
      bookmarks: strings(data.bookmarks),
      follows: strings(data.follows),
      userPosts: posts(data.userPosts),
      userComments: commentLists(data.userComments),
    };
  } catch {
    return null;
  }
}

export function saveVisitor(state: VisitorState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Local storage can be full or unavailable; the demo keeps working in memory.
  }
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function posts(value: unknown): Post[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is Post =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as Post).id === 'string' &&
      typeof (item as Post).body === 'string' &&
      typeof (item as Post).authorHandle === 'string',
  );
}

function commentLists(value: unknown): Record<string, Comment[]> {
  if (typeof value !== 'object' || value === null) return {};
  const result: Record<string, Comment[]> = {};
  for (const [key, list] of Object.entries(value)) {
    const cleaned = (list as unknown[])?.filter(
      (item): item is Comment =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Comment).id === 'string' &&
        typeof (item as Comment).body === 'string',
    );
    if (cleaned && cleaned.length > 0) result[key] = cleaned;
  }
  return result;
}
