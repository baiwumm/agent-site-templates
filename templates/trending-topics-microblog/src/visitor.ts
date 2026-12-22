import type { Comment, Post } from './content';

/** Everything the visitor does, persisted under the brand-derived localStorage namespace. */
export type VisitorState = {
  liked: string[];
  reposted: string[];
  bookmarks: string[];
  /** Followed topic slugs. */
  follows: string[];
  /** Posts published through the composer, newest first. */
  userPosts: Post[];
  /** Visitor replies keyed by post id. */
  userComments: Record<string, Comment[]>;
};

export const emptyVisitor: VisitorState = {
  liked: [],
  reposted: [],
  bookmarks: [],
  follows: [],
  userPosts: [],
  userComments: {},
};
