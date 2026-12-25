import { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { searchCopy } from '../content';
import { useStore } from '../store';

/**
 * Header search: filters post text, account names and topic titles as the visitor
 * types, offers a clear button, and supports '/' as a global keyboard shortcut.
 */
export function SearchField({ id, autoFocus = false }: { id: string; autoFocus?: boolean }) {
  const { query, setQuery } = useStore();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/') return;
      const target = event.target as HTMLElement | null;
      const typing =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (typing) return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <form
      role="search"
      onSubmit={(event) => event.preventDefault()}
      className="relative w-full"
    >
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setQuery('');
        }}
        placeholder={searchCopy.placeholder}
        aria-label={searchCopy.placeholder}
        className="h-11 w-full rounded-full border border-line bg-surface pl-10 pr-10 text-sm text-ink placeholder:text-muted focus:border-ink/40 focus:outline-none"
      />
      {query ? (
        <button
          type="button"
          className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-canvas hover:text-ink"
          aria-label={searchCopy.clearLabel}
          onClick={() => {
            setQuery('');
            inputRef.current?.focus();
          }}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      ) : null}
    </form>
  );
}
