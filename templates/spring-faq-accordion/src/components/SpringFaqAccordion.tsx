import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { ChevronsDownUp, ChevronsUpDown, Search, X } from 'lucide-react';
import { SpringHeight } from './SpringHeight';
import { PlusMinusGlyph } from './PlusMinusGlyph';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { playPaperClick, unlockPaperAudio, type PaperSound } from '../lib/paperAudio';
import type { ExpansionMode, FaqCopy, FaqItem, SpringPreset } from '../types/faq';

export interface SpringFaqAccordionProps {
  items: FaqItem[];
  copy: FaqCopy;
  /** Multi-open by default; switch to single-open from StageCornerChrome. */
  expansionMode?: ExpansionMode;
  /** Spring feel: silk (240/26), snappy (380/32), editorial (150/22). */
  preset?: SpringPreset;
  /** Plays synthesized paper clicks on row and bulk toggles. */
  soundEnabled?: boolean;
  /** Increment to restore the initial view: item 01 open, empty filter. */
  resetToken?: number;
  className?: string;
}

const INITIAL_OPEN_IDS = ['faq-1'];
const CASCADE_STEP_MS = 35;

function normalizeText(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function getQueryTerms(query: string) {
  const terms = normalizeText(query).split(' ').filter(Boolean);
  return Array.from(new Set(terms)).sort((a, b) => b.length - a.length);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Wrap query matches in a soft terracotta wash without changing the text's
 * casing or punctuation. Longer terms win so "sso" cannot split "sso-only".
 */
function HighlightedText({ text, terms }: { text: string; terms: string[] }) {
  if (terms.length === 0) return <>{text}</>;

  const matcher = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi');
  const pieces = text.split(matcher);

  return (
    <>
      {pieces.map((piece, index) =>
        index % 2 === 1 ? (
          <mark
            key={`${index}-${piece}`}
            className="rounded-[3px] bg-[#F3E4DC] px-0.5 text-inherit decoration-clone"
          >
            {piece}
          </mark>
        ) : (
          piece
        ),
      )}
    </>
  );
}

export function SpringFaqAccordion({
  items,
  copy,
  expansionMode = 'multi',
  preset = 'silk',
  soundEnabled = true,
  resetToken = 0,
  className = '',
}: SpringFaqAccordionProps) {
  const [openIds, setOpenIds] = useState<string[]>(INITIAL_OPEN_IDS);
  const [query, setQuery] = useState('');
  const [cascade, setCascade] = useState<Record<string, number> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());
  const previousResetRef = useRef(resetToken);
  const itemOrder = items.map((item) => item.id).join(' ');

  const reducedMotion = useReducedMotion();
  const reactId = useId();
  const baseId = `faq-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const headingId = `${baseId}-heading`;
  const filterId = `${baseId}-filter`;
  const bodyId = `${baseId}-body`;
  const bulkHintId = `${baseId}-bulk-hint`;

  const normalizedQuery = normalizeText(query);
  const terms = useMemo(() => getQueryTerms(query), [query]);

  const filtered = useMemo(() => {
    const tokens = normalizedQuery.split(' ').filter(Boolean);
    if (tokens.length === 0) return items;

    return items.filter((item) => {
      const haystack = normalizeText(
        [item.question, item.answer, item.categoryTag, ...item.keywords].join(' '),
      );
      return tokens.every((token) => haystack.includes(token));
    });
  }, [items, normalizedQuery]);

  const openSet = useMemo(() => new Set(openIds), [openIds]);
  const visibleOpenCount = filtered.reduce(
    (count, item) => count + (openSet.has(item.id) ? 1 : 0),
    0,
  );
  const allVisibleOpen = filtered.length > 0 && visibleOpenCount === filtered.length;
  // A single-open accordion allows one answer at a time, so its bulk action is
  // unavailable: the button stays labelled "Expand All" and is disabled.
  const bulkLocked = expansionMode === 'single';
  const bulkDisabled = bulkLocked || filtered.length === 0;
  const bulkIsCollapse = !bulkLocked && allVisibleOpen;
  const countLabel =
    filtered.length === 0
      ? copy.noMatches
      : copy.countTemplate
          .replace('{open}', String(visibleOpenCount))
          .replace('{total}', String(filtered.length));

  // Reset is driven by the Controls popover; the first render is already the
  // default state, so only a changed token should restore it.
  useEffect(() => {
    if (previousResetRef.current === resetToken) return;
    previousResetRef.current = resetToken;
    setQuery('');
    setOpenIds([...INITIAL_OPEN_IDS]);
    setCascade(null);
  }, [resetToken]);

  // Entering single-open mode keeps the first open row in document order.
  useEffect(() => {
    setCascade(null);
    if (expansionMode !== 'single') return;
    setOpenIds((previous) => {
      if (previous.length <= 1) return previous;
      const keep = items.find((item) => previous.includes(item.id));
      return keep ? [keep.id] : [];
    });
    // itemOrder keeps the effect reactive to a real reorder without depending
    // on a possibly fresh array identity from the consuming application.
  }, [expansionMode, itemOrder]);

  const playSound = (sound: PaperSound) => {
    if (soundEnabled) playPaperClick(sound);
  };

  const toggleRow = (id: string) => {
    const isOpen = openSet.has(id);
    setCascade(null);

    if (isOpen) {
      setOpenIds((previous) => previous.filter((openId) => openId !== id));
      playSound('collapse');
      return;
    }

    setOpenIds((previous) => (expansionMode === 'single' ? [id] : [...previous, id]));
    playSound('expand');
  };

  const handleBulkToggle = () => {
    if (bulkDisabled) return;
    setCascade(null);

    if (bulkIsCollapse) {
      const visibleIds = new Set(filtered.map((item) => item.id));
      setOpenIds((previous) => previous.filter((id) => !visibleIds.has(id)));
      playSound('collapseAll');
      return;
    }

    const delays: Record<string, number> = {};
    filtered.forEach((item, index) => {
      if (!openSet.has(item.id)) delays[item.id] = index * CASCADE_STEP_MS;
    });
    setCascade(delays);
    setOpenIds((previous) => {
      const next = new Set(previous);
      for (const item of filtered) next.add(item.id);
      return Array.from(next);
    });
    playSound('expandAll');
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    setCascade(null);
  };

  const clearQuery = () => {
    setQuery('');
    setCascade(null);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    visibleIndex: number,
  ) => {
    let nextIndex: number | null = null;

    switch (event.key) {
      case 'ArrowDown':
        nextIndex = Math.min(visibleIndex + 1, filtered.length - 1);
        break;
      case 'ArrowUp':
        nextIndex = Math.max(visibleIndex - 1, 0);
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = filtered.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const nextItem = filtered[nextIndex];
    if (nextItem) triggerRefs.current.get(nextItem.id)?.focus();
  };

  return (
    <section
      aria-labelledby={headingId}
      className={`relative w-full min-w-0 max-w-165 overflow-hidden rounded-[20px] border border-[#E4DDD0] bg-[#FCFBF8] text-[#1E1B18] shadow-[0_28px_70px_-34px_rgba(74,54,33,0.30),0_2px_5px_rgba(74,54,33,0.04)] selection:bg-[#F3E4DC] selection:text-[#1E1B18] ${className}`}
      onPointerDownCapture={() => {
        if (soundEnabled) unlockPaperAudio();
      }}
      onKeyDownCapture={() => {
        if (soundEnabled) unlockPaperAudio();
      }}
    >
      <header className="border-b border-[#E4DDD0] px-4.5 pb-5 pt-6 sm:px-7 sm:pb-5 sm:pt-7">
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
          <div className="min-w-0">
            <h1
              id={headingId}
              className="font-serif text-[1.65rem] font-semibold leading-[1.06] tracking-[-0.022em] text-[#1E1B18] sm:text-[2.05rem]"
            >
              {copy.heading}
            </h1>
            <p className="mt-2 max-w-[30rem] text-[13px] leading-[1.5] text-[#5E574E] sm:mt-2.5 sm:text-[14px]">
              {copy.subheading}
            </p>
          </div>
          <span
            aria-live="polite"
            className="inline-flex h-7 shrink-0 items-center self-end whitespace-nowrap rounded-full border border-[#E4DDD0] bg-[#F7F3EA] px-2.5 font-mono text-[9.5px] font-medium tracking-[0.02em] text-[#5E574E] sm:h-7.5 sm:self-start sm:px-3 sm:text-[10.5px]"
          >
            {countLabel}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:mt-5 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <label htmlFor={filterId} className="sr-only">
              {copy.filterLabel}
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-3.75 -translate-y-1/2 text-[#8B8276]"
              strokeWidth={1.7}
            />
            <input
              ref={inputRef}
              id={filterId}
              type="text"
              value={query}
              onChange={(event) => handleQueryChange(event.target.value)}
              placeholder={copy.filterPlaceholder}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-controls={bodyId}
              className={`h-11 w-full rounded-xl border border-[#E4DDD0] bg-[#F7F3EA] pl-10 text-[13.5px] font-medium text-[#1E1B18] caret-[#B84A27] outline-none transition-[background-color,border-color,box-shadow] duration-200 placeholder:font-normal placeholder:text-[#8B8276] focus:border-[#B84A27]/50 focus:bg-[#FCFBF8] focus:ring-2 focus:ring-[#B84A27]/30 ${
                query ? 'pr-11' : 'pr-4'
              }`}
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={clearQuery}
                aria-label={copy.clearFilterLabel}
                title={copy.clearFilterLabel}
                className="absolute right-0 top-0 flex size-11 items-center justify-center rounded-xl text-[#8B8276] transition-colors duration-150 hover:text-[#1E1B18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B84A27]/40"
              >
                <X aria-hidden="true" className="size-3.75" strokeWidth={1.8} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleBulkToggle}
            disabled={bulkDisabled}
            aria-controls={bodyId}
            aria-describedby={bulkLocked ? bulkHintId : undefined}
            title={bulkLocked ? copy.singleModeHint : undefined}
            className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-[#E4DDD0] bg-[#FCFBF8] px-4 text-[12.5px] font-medium text-[#1E1B18] transition duration-200 hover:bg-[#F7F3EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B84A27]/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCFBF8] active:scale-98 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-[#FCFBF8] disabled:active:scale-100 sm:w-auto"
          >
            {bulkIsCollapse ? (
              <ChevronsDownUp aria-hidden="true" className="size-4" strokeWidth={1.7} />
            ) : (
              <ChevronsUpDown aria-hidden="true" className="size-4" strokeWidth={1.7} />
            )}
            <span>{bulkIsCollapse ? copy.collapseAll : copy.expandAll}</span>
          </button>
          {bulkLocked && (
            <span id={bulkHintId} className="sr-only">
              {copy.singleModeHint}
            </span>
          )}
        </div>
      </header>

      <div id={bodyId}>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center sm:py-14">
            <span
              aria-hidden="true"
              className="flex size-11 items-center justify-center rounded-full border border-[#E4DDD0] bg-[#F7F3EA] text-[#8B8276]"
            >
              <Search className="size-4" strokeWidth={1.6} />
            </span>
            <div role="status">
              <h2 className="mt-4 font-serif text-[1.35rem] font-medium leading-tight text-[#1E1B18]">
                {copy.emptyTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-[19rem] text-[13px] leading-6 text-[#5E574E]">
                {copy.emptyBody}
              </p>
            </div>
            <button
              type="button"
              onClick={clearQuery}
              className="mt-5 inline-flex h-11 items-center justify-center rounded-xl border border-[#E4DDD0] bg-[#FCFBF8] px-4 text-[12.5px] font-medium text-[#1E1B18] transition duration-200 hover:bg-[#F7F3EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B84A27]/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCFBF8] active:scale-98"
            >
              {copy.emptyAction}
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#E4DDD0]">
            {filtered.map((item, visibleIndex) => {
              const isOpen = openSet.has(item.id);
              const triggerId = `${baseId}-trigger-${item.id}`;
              const panelId = `${baseId}-panel-${item.id}`;
              const delayMs = cascade ? (cascade[item.id] ?? 0) : 0;

              return (
                <li
                  key={item.id}
                  className={`relative transition-colors duration-200 ${
                    isOpen ? 'bg-[#F7F3EA]' : 'hover:bg-[#F7F3EA]/60'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-3 left-0 w-0.75 origin-center rounded-full bg-[#B84A27] ${
                      reducedMotion
                        ? 'transition-none'
                        : 'transition-transform duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                    } ${isOpen ? 'scale-y-100' : 'scale-y-0'}`}
                  />

                  <div className="px-4.5 sm:px-7">
                    <h3>
                      <button
                        id={triggerId}
                        ref={(node) => {
                          if (node) triggerRefs.current.set(item.id, node);
                          else triggerRefs.current.delete(item.id);
                        }}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleRow(item.id)}
                        onKeyDown={(event) => handleTriggerKeyDown(event, visibleIndex)}
                        className="group flex min-h-11 w-full items-start gap-3 rounded-xl py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B84A27]/55 sm:items-center sm:gap-4 sm:py-4.5"
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-px w-6 shrink-0 font-mono text-[10.5px] font-medium leading-[1.45] tracking-[0.03em] transition-colors duration-200 sm:mt-0 sm:w-7 sm:text-[11px] ${
                            isOpen ? 'text-[#B84A27]' : 'text-[#8B8276]'
                          }`}
                        >
                          {item.indexLabel}
                        </span>

                        <span className="flex min-w-0 flex-1 flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-4">
                          <span className="min-w-0 flex-1 text-[14.5px] font-medium leading-[1.46] tracking-[-0.008em] text-[#1E1B18] sm:text-[15.5px]">
                            <HighlightedText text={item.question} terms={terms} />
                          </span>
                          <span
                            className={`inline-flex h-5.5 shrink-0 items-center rounded-[6px] px-2 font-mono text-[9.5px] font-medium leading-none tracking-[0.07em] transition-colors duration-200 ${
                              isOpen
                                ? 'bg-[#F3E4DC] text-[#9A4124]'
                                : 'bg-[#F4F0E8] text-[#6F665B]'
                            }`}
                          >
                            {item.categoryTag}
                          </span>
                        </span>

                        <PlusMinusGlyph
                          open={isOpen}
                          instant={reducedMotion}
                          className={`mt-0.5 transition-colors duration-200 sm:mt-0 ${
                            isOpen
                              ? 'text-[#B84A27]'
                              : 'text-[#8B8276] group-hover:text-[#5E574E]'
                          }`}
                        />
                      </button>
                    </h3>

                    <SpringHeight
                      id={panelId}
                      role="region"
                      labelledBy={triggerId}
                      open={isOpen}
                      preset={preset}
                      reducedMotion={reducedMotion}
                      delayMs={delayMs}
                      className="motion-reduce:transition-none"
                    >
                      <div className="pb-5 sm:pb-6">
                        <div className="pl-9 sm:pl-11">
                          <p className="m-0 max-w-[57ch] text-[13.5px] leading-[1.72] tracking-[-0.002em] text-[#5E574E] sm:text-[14.2px]">
                            <HighlightedText text={item.answer} terms={terms} />
                          </p>
                        </div>
                      </div>
                    </SpringHeight>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
