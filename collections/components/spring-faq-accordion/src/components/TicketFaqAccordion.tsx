import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { ChevronDown, ChevronsDownUp, ChevronsUpDown, Flame } from 'lucide-react';
import { SpringHeight } from './SpringHeight';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { playPaperClick, unlockPaperAudio, type PaperSound } from '../lib/paperAudio';
import type { ExpansionMode, FaqCopy, FaqItem, SpringPreset } from '../types/faq';

export interface TicketFaqAccordionProps {
  items: FaqItem[];
  copy: FaqCopy;
  /** Multi-open by default; switch to single-open from StageCornerChrome. */
  expansionMode?: ExpansionMode;
  /** Spring feel: silk/glide (240/26), snappy/crisp (380/32), editorial/weighted (150/22). */
  preset?: SpringPreset;
  /** Plays synthesized stamp clicks on ticket and bulk toggles. */
  soundEnabled?: boolean;
  /** Increment to restore the initial view: category All, first ticket open. */
  resetToken?: number;
  className?: string;
}

const CASCADE_STEP_MS = 40;

function StubBarcode() {
  return (
    <span aria-hidden="true" className="flex h-3 items-stretch gap-0.5 opacity-45">
      <span className="w-0.5 bg-current" />
      <span className="w-1 bg-current" />
      <span className="w-0.5 bg-current" />
      <span className="w-0.5 bg-current" />
      <span className="w-1 bg-current" />
      <span className="w-0.5 bg-current" />
    </span>
  );
}

export function TicketFaqAccordion({
  items,
  copy,
  expansionMode = 'multi',
  preset = 'silk',
  soundEnabled = true,
  resetToken = 0,
  className = '',
}: TicketFaqAccordionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [openIds, setOpenIds] = useState<string[]>(() =>
    items[0] ? [items[0].id] : [],
  );
  const [cascade, setCascade] = useState<Record<string, number> | null>(null);
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());
  const previousResetRef = useRef(resetToken);
  const itemOrder = items.map((item) => item.id).join(' ');

  const reducedMotion = useReducedMotion();
  const reactId = useId();
  const baseId = `kiln-faq-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const headingId = `${baseId}-heading`;
  const bodyId = `${baseId}-body`;
  const bulkHintId = `${baseId}-bulk-hint`;

  const categoryOptions = useMemo(() => {
    const known = new Set(items.map((item) => item.category));
    const declared = copy.categories.filter((category) => known.has(category.id));
    const declaredIds = new Set(declared.map((category) => category.id));
    const extras = Array.from(known)
      .filter((id) => !declaredIds.has(id))
      .map((id) => ({
        id,
        label: items.find((item) => item.category === id)?.categoryLabel ?? id,
      }));
    return [{ id: 'all', label: copy.allCategoriesLabel }, ...declared, ...extras];
  }, [items, copy.categories, copy.allCategoriesLabel]);

  const countForCategory = (categoryId: string) =>
    categoryId === 'all' ? items.length : items.filter((item) => item.category === categoryId).length;

  const filtered = useMemo(
    () =>
      activeCategory === 'all'
        ? items
        : items.filter((item) => item.category === activeCategory),
    [items, activeCategory],
  );

  const openSet = useMemo(() => new Set(openIds), [openIds]);
  const visibleOpenCount = filtered.reduce(
    (count, item) => count + (openSet.has(item.id) ? 1 : 0),
    0,
  );
  const allVisibleOpen = filtered.length > 0 && visibleOpenCount === filtered.length;
  // Single-open allows at most one open ticket, so bulk pull stays disabled with a hint.
  const bulkLocked = expansionMode === 'single';
  const bulkDisabled = bulkLocked || filtered.length === 0;
  const bulkIsCollapse = !bulkLocked && allVisibleOpen;
  const countLabel =
    filtered.length === 0
      ? copy.noMatches
      : copy.countTemplate
          .replace('{visible}', String(filtered.length))
          .replace('{open}', String(visibleOpenCount));

  useEffect(() => {
    if (previousResetRef.current === resetToken) return;
    previousResetRef.current = resetToken;
    setActiveCategory('all');
    setOpenIds(items[0] ? [items[0].id] : []);
    setCascade(null);
  }, [resetToken, items]);

  // Entering single-open mode keeps the first open ticket in document order.
  useEffect(() => {
    setCascade(null);
    if (expansionMode !== 'single') return;
    setOpenIds((previous) => {
      if (previous.length <= 1) return previous;
      const keep = items.find((item) => previous.includes(item.id));
      return keep ? [keep.id] : [];
    });
  }, [expansionMode, itemOrder, items]);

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

  const handleCategoryChange = (categoryId: string) => {
    setActiveCategory(categoryId);
    setCascade(null);
    playSound('expand');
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
      className={`relative w-full min-w-0 max-w-168 text-[#f3eee2] selection:bg-[#c4572f] selection:text-[#fff8ee] ${className}`}
      onPointerDownCapture={() => {
        if (soundEnabled) unlockPaperAudio();
      }}
      onKeyDownCapture={() => {
        if (soundEnabled) unlockPaperAudio();
      }}
    >
      <header className="rounded-3xl border border-[#3b4a40] bg-[#232c25] px-4 pb-4 pt-5 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.65)] sm:px-6 sm:pb-5 sm:pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="inline-flex h-7 items-center gap-2 rounded-full border border-[#425347] bg-[#2b372f] px-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#e7dfd0] sm:text-[10.5px]">
            <Flame aria-hidden="true" className="size-3.5 text-[#e58a5b]" strokeWidth={2} />
            {copy.eyebrow}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#a9b8ab] sm:text-[10.5px]">
            {copy.studioBadge}
          </span>
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <h1
              id={headingId}
              className="font-serif text-[1.65rem] font-semibold leading-[1.14] tracking-[-0.02em] text-[#f5f0e4] sm:text-[2.1rem]"
            >
              {copy.heading}
            </h1>
            <p className="mt-2 max-w-[42ch] text-[13px] leading-[1.55] text-[#c3cdc2] sm:text-[13.5px]">
              {copy.subheading}
            </p>
          </div>
          <span
            aria-live="polite"
            className="inline-flex h-7 shrink-0 items-center self-start whitespace-nowrap rounded-full border border-[#425347] bg-[#2b372f] px-3 font-mono text-[10.5px] font-medium text-[#dfe7de] sm:self-end"
          >
            {countLabel}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#36443a] pt-3.5">
          {categoryOptions.map((category) => {
            const active = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleCategoryChange(category.id)}
                aria-pressed={active}
                aria-controls={bodyId}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e58a5b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#232c25] ${
                  active
                    ? 'border-[#e07648] bg-[#e07648] text-[#1b221d]'
                    : 'border-[#3b4a40] bg-[#2c3830] text-[#e8e2d3] hover:border-[#6d8172] hover:bg-[#35453a]'
                }`}
              >
                <span>{category.label}</span>
                <span
                  className={`font-mono text-[10px] ${active ? 'text-[#1b221d]' : 'text-[#b8c2b6]'}`}
                >
                  {countForCategory(category.id)}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleBulkToggle}
            disabled={bulkDisabled}
            aria-controls={bodyId}
            aria-describedby={bulkLocked ? bulkHintId : undefined}
            title={bulkLocked ? copy.singleModeHint : undefined}
            className="ml-auto inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-[#e07648]/60 px-3.5 text-[12px] font-medium text-[#f3c4a8] transition-colors duration-150 hover:bg-[#e07648]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e58a5b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#232c25] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
          >
            {bulkIsCollapse ? (
              <ChevronsDownUp aria-hidden="true" className="size-3.5" strokeWidth={2} />
            ) : (
              <ChevronsUpDown aria-hidden="true" className="size-3.5" strokeWidth={2} />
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

      <div id={bodyId} className="mt-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cfc3ab] bg-[#f6f0e3] px-5 py-10 text-center text-[#232c25]">
            <div role="status">
              <h2 className="font-serif text-[1.25rem] font-semibold leading-tight text-[#1f261f]">
                {copy.emptyTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-[24rem] text-[13px] leading-6 text-[#5a6258]">
                {copy.emptyBody}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-[#232c25] px-4 text-[12.5px] font-medium text-[#f5f0e4] transition-colors hover:bg-[#324138] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4572f] focus-visible:ring-offset-2"
            >
              {copy.emptyAction}
            </button>
          </div>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
            {filtered.map((item, visibleIndex) => {
              const isOpen = openSet.has(item.id);
              const triggerId = `${baseId}-trigger-${item.id}`;
              const panelId = `${baseId}-panel-${item.id}`;
              const delayMs = cascade ? (cascade[item.id] ?? 0) : 0;

              return (
                <li
                  key={item.id}
                  className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${
                    isOpen
                      ? 'border-[#c4572f]/70 bg-[#fbf5e7] shadow-[0_16px_32px_-22px_rgba(0,0,0,0.55)]'
                      : 'border-[#d9cfb8] bg-[#f6f0e3] hover:border-[#c4572f]/45'
                  }`}
                >
                  <h3 className="m-0">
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
                      className="group flex min-h-11 w-full items-stretch text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c4572f]"
                    >
                      <span
                        aria-hidden="true"
                        className={`flex w-14 shrink-0 flex-col items-center justify-center gap-1 self-stretch border-r border-dashed py-2.5 transition-colors duration-200 sm:w-16 ${
                          isOpen
                            ? 'border-[#d8bfa2] bg-[#f5e7d1] text-[#b44724]'
                            : 'border-[#d2c7b0] bg-[#efe7d6] text-[#5d5544] group-hover:text-[#b44724]'
                        }`}
                      >
                        <span className="font-mono text-[11.5px] font-semibold tracking-[0.06em]">
                          {item.ticketCode}
                        </span>
                        <StubBarcode />
                      </span>

                      <span className="min-w-0 flex-1 px-3.5 py-3 sm:px-5 sm:py-3">
                        <span className="block text-[14px] font-medium leading-[1.5] text-[#1f261f] sm:text-[15px]">
                          {item.question}
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex h-5 items-center rounded-md px-2 font-mono text-[10px] font-medium uppercase tracking-[0.07em] ${
                              isOpen
                                ? 'bg-[#f3dcc6] text-[#8e3519]'
                                : 'bg-[#e7dec9] text-[#5a5242]'
                            }`}
                          >
                            {item.categoryLabel}
                          </span>
                          <span className="font-mono text-[10.5px] text-[#5d5749]">
                            {item.specLabel}
                          </span>
                        </span>
                      </span>

                      <span className="flex items-center pl-1 pr-3.5 sm:pr-5">
                        <span
                          aria-hidden="true"
                          className={`flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                            isOpen
                              ? 'border-[#c4572f] bg-[#c4572f] text-[#fff8ee]'
                              : 'border-[#c6baa2] text-[#5d5749] group-hover:border-[#c4572f] group-hover:text-[#c4572f]'
                          }`}
                        >
                          <ChevronDown
                            aria-hidden="true"
                            className={`size-4 ${reducedMotion ? '' : 'transition-transform duration-200 ease-out'} ${
                              isOpen ? 'rotate-180' : 'rotate-0'
                            }`}
                            strokeWidth={2.2}
                          />
                        </span>
                      </span>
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
                    <div className="px-3.5 pb-3.5 sm:pb-4 sm:pl-19 sm:pr-5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch sm:gap-4">
                        <div className="shrink-0 rounded-xl border border-[#d8cbb2] bg-[#efe6d2] px-3 py-2.5 sm:w-44">
                          <p className="m-0 font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-[#5d4f38]">
                            {item.specLabel}
                          </p>
                          <p className="mb-0 mt-1 font-serif text-[12.5px] font-semibold leading-[1.4] text-[#253024]">
                            {item.specValue}
                          </p>
                        </div>
                        <p className="m-0 min-w-0 flex-1 text-[13.5px] leading-[1.72] text-[#3b4238] sm:text-[14px]">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </SpringHeight>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
