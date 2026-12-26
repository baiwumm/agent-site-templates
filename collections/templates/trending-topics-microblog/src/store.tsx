import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import {
  activityIntervalMs,
  activityStepCount,
  activitySteps,
  topics,
  youAccount,
  type Comment,
  type Post,
} from './content';
import { loadVisitor, saveVisitor } from './lib/storage';
import { emptyVisitor, type VisitorState } from './visitor';
import { useReducedMotion } from './hooks/useReducedMotion';

export type ToastItem = { id: number; message: string };

type HeatState = {
  /** How many deterministic steps of the sequence have been applied. */
  applied: number;
  /** Cumulative heat delta per topic slug. */
  deltas: Record<string, number>;
  /** Last tick in which each topic changed — drives the brief delta tint. */
  changedAt: Record<string, number>;
  /** Monotonic counter of activity updates (auto ticks and manual refreshes). */
  tick: number;
};

type AppState = {
  visitor: VisitorState;
  heat: HeatState;
  query: string;
  composerFocusTick: number;
  drawerOpen: boolean;
  /** Id of the most recently published visitor post — drives its enter animation. */
  lastPublishedId: string | null;
  toasts: ToastItem[];
};

type Action =
  | { type: 'toggle-like'; postId: string }
  | { type: 'toggle-repost'; postId: string }
  | { type: 'toggle-bookmark'; postId: string }
  | { type: 'toggle-follow'; topicId: string }
  | { type: 'add-post'; post: Post }
  | { type: 'add-comment'; postId: string; comment: Comment }
  | { type: 'apply-step' }
  | { type: 'refresh-activity' }
  | { type: 'set-query'; query: string }
  | { type: 'focus-composer' }
  | { type: 'set-drawer'; open: boolean }
  | { type: 'push-toast'; id: number; message: string }
  | { type: 'dismiss-toast'; id: number };

const initialHeat: HeatState = { applied: 0, deltas: {}, changedAt: {}, tick: 0 };

function initialState(): AppState {
  return {
    visitor: loadVisitor() ?? emptyVisitor,
    heat: initialHeat,
    query: '',
    composerFocusTick: 0,
    drawerOpen: false,
    lastPublishedId: null,
    toasts: [],
  };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'toggle-like': {
      const liked = toggle(state.visitor.liked, action.postId);
      return { ...state, visitor: { ...state.visitor, liked } };
    }
    case 'toggle-repost': {
      const reposted = toggle(state.visitor.reposted, action.postId);
      return { ...state, visitor: { ...state.visitor, reposted } };
    }
    case 'toggle-bookmark': {
      const bookmarks = toggle(state.visitor.bookmarks, action.postId);
      return { ...state, visitor: { ...state.visitor, bookmarks } };
    }
    case 'toggle-follow': {
      const follows = toggle(state.visitor.follows, action.topicId);
      return { ...state, visitor: { ...state.visitor, follows } };
    }
    case 'add-post':
      return {
        ...state,
        lastPublishedId: action.post.id,
        visitor: { ...state.visitor, userPosts: [action.post, ...state.visitor.userPosts] },
      };
    case 'add-comment': {
      const existing = state.visitor.userComments[action.postId] ?? [];
      return {
        ...state,
        visitor: {
          ...state.visitor,
          userComments: {
            ...state.visitor.userComments,
            [action.postId]: [...existing, action.comment],
          },
        },
      };
    }
    case 'apply-step': {
      if (state.heat.applied >= activityStepCount) return state;
      return applyStep(state, state.heat.applied);
    }
    case 'refresh-activity':
      // Manual refresh restarts the deterministic sequence from a stable base.
      return applyStep({ ...state, heat: { ...initialHeat, tick: state.heat.tick } }, 0);
    case 'set-query':
      return { ...state, query: action.query };
    case 'focus-composer':
      return { ...state, composerFocusTick: state.composerFocusTick + 1 };
    case 'set-drawer':
      return { ...state, drawerOpen: action.open };
    case 'push-toast':
      return { ...state, toasts: [...state.toasts, { id: action.id, message: action.message }] };
    case 'dismiss-toast':
      return { ...state, toasts: state.toasts.filter((toast) => toast.id !== action.id) };
    default:
      return state;
  }
}

function applyStep(state: AppState, stepIndex: number): AppState {
  const step = activitySteps[stepIndex] ?? [];
  const deltas = { ...state.heat.deltas };
  const changedAt = { ...state.heat.changedAt };
  for (const change of step) {
    deltas[change.slug] = (deltas[change.slug] ?? 0) + change.delta;
    changedAt[change.slug] = state.heat.tick + 1;
  }
  return {
    ...state,
    heat: {
      applied: stepIndex + 1,
      deltas,
      changedAt,
      tick: state.heat.tick + 1,
    },
  };
}

function toggle(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

type Store = {
  visitor: VisitorState;
  query: string;
  drawerOpen: boolean;
  composerFocusTick: number;
  lastPublishedId: string | null;
  toasts: ToastItem[];
  heatOf: (topicId: string) => number;
  /** Topic ids ordered by current heat, ties broken by the seeded order. */
  ranking: string[];
  /** Cumulative heat delta per topic from the activity sequence. */
  deltas: Record<string, number>;
  changedAt: Record<string, number>;
  tick: number;
  /** True once the deterministic sequence has finished and the board is stable. */
  sequenceDone: boolean;
  toggleLike: (postId: string) => void;
  toggleRepost: (postId: string) => void;
  toggleBookmark: (postId: string) => void;
  toggleFollow: (topicId: string) => void;
  addPost: (post: Post) => void;
  addComment: (postId: string, body: string) => void;
  setQuery: (query: string) => void;
  focusComposer: () => void;
  setDrawer: (open: boolean) => void;
  refreshActivity: () => void;
  pushToast: (message: string) => void;
  dismissToast: (id: number) => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const reducedMotion = useReducedMotion();

  // Persist the visitor slice whenever it changes.
  useEffect(() => {
    saveVisitor(state.visitor);
  }, [state.visitor]);

  // Deterministic activity: one step every eight seconds until the sequence settles.
  // It pauses while the document is hidden and never runs under reduced motion.
  useEffect(() => {
    if (reducedMotion) return;
    if (state.heat.applied >= activityStepCount) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) dispatch({ type: 'apply-step' });
    }, activityIntervalMs);

    return () => window.clearInterval(timer);
  }, [reducedMotion, state.heat.applied]);

  const toastId = useRef(0);
  const pushToast = useCallback((message: string) => {
    toastId.current += 1;
    dispatch({ type: 'push-toast', id: toastId.current, message });
  }, []);

  const value = useMemo<Store>(() => {
    const heatOf = (topicId: string) => {
      const topic = topics.find((candidate) => candidate.id === topicId);
      if (!topic) return 0;
      const heat = topic.heat + (state.heat.deltas[topicId] ?? 0);
      return Math.min(100, Math.max(0, heat));
    };

    const ranking = [...topics]
      .map((topic, index) => ({ id: topic.id, heat: heatOf(topic.id), index }))
      .sort((a, b) => b.heat - a.heat || a.index - b.index)
      .map((entry) => entry.id);

    return {
      visitor: state.visitor,
      query: state.query,
      drawerOpen: state.drawerOpen,
      composerFocusTick: state.composerFocusTick,
      lastPublishedId: state.lastPublishedId,
      toasts: state.toasts,
      heatOf,
      ranking,
      deltas: state.heat.deltas,
      changedAt: state.heat.changedAt,
      tick: state.heat.tick,
      sequenceDone: state.heat.applied >= activityStepCount,
      toggleLike: (postId) => dispatch({ type: 'toggle-like', postId }),
      toggleRepost: (postId) => dispatch({ type: 'toggle-repost', postId }),
      toggleBookmark: (postId) => dispatch({ type: 'toggle-bookmark', postId }),
      toggleFollow: (topicId) => dispatch({ type: 'toggle-follow', topicId }),
      addPost: (post) => dispatch({ type: 'add-post', post }),
      addComment: (postId, body) => {
        const comment: Comment = {
          id: `u-${postId}-${Date.now()}`,
          authorHandle: youAccount.handle,
          body,
          time: 'now',
        };
        dispatch({ type: 'add-comment', postId, comment });
      },
      setQuery: (query) => dispatch({ type: 'set-query', query }),
      focusComposer: () => dispatch({ type: 'focus-composer' }),
      setDrawer: (open) => dispatch({ type: 'set-drawer', open }),
      refreshActivity: () => dispatch({ type: 'refresh-activity' }),
      pushToast,
      dismissToast: (id) => dispatch({ type: 'dismiss-toast', id }),
    };
  }, [state, pushToast]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
