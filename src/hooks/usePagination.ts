import { useCallback, useMemo, useState } from "react";

export interface UsePaginationOptions {
  /** Maximum number of items on one page. */
  pageSize: number;
  /**
   * When this key changes (e.g. the sort column), the caller's result set is
   * considered new and the view jumps back to the first page.
   */
  resetKey?: string | number;
}

export interface PaginationModel<T> {
  /** Current page, 1-based, always within `1..pageCount`. */
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
  /** 0-based index of the first visible item. */
  startIndex: number;
  /** 0-based index *after* the last visible item. */
  endIndex: number;
  /** Items on the current page. */
  pageItems: T[];
  setPage: (page: number) => void;
  next: () => void;
  previous: () => void;
  first: () => void;
  last: () => void;
}

/**
 * Client-side pagination for a result list.
 *
 * The requested page is clamped to the current item count, so the list can
 * shrink (e.g. a future rate node disappears) without leaving the user on an
 * empty page. `resetKey` resets to page 1 during render, before the new page
 * paints, so sorting never shows a stale page.
 */
export function usePagination<T>(
  items: T[],
  { pageSize, resetKey }: UsePaginationOptions,
): PaginationModel<T> {
  const size = Math.max(1, Math.floor(pageSize) || 1);
  const [requestedPage, setRequestedPage] = useState(1);
  const [currentKey, setCurrentKey] = useState(resetKey);

  // Reset synchronously on a new result set (React's "adjust state during
  // render" pattern) instead of flashing the old page for one frame.
  if (currentKey !== resetKey) {
    setCurrentKey(resetKey);
    setRequestedPage(1);
  }

  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / size));
  const page = Math.min(Math.max(1, requestedPage), pageCount);
  const startIndex = (page - 1) * size;
  const endIndex = Math.min(startIndex + size, total);

  const pageItems = useMemo(
    () => items.slice(startIndex, endIndex),
    [items, startIndex, endIndex],
  );

  const setPage = useCallback(
    (nextPage: number) => {
      const maxPage = Math.max(1, Math.ceil(items.length / size));
      setRequestedPage(Math.min(Math.max(1, nextPage), maxPage));
    },
    [items.length, size],
  );

  return {
    page,
    pageCount,
    pageSize: size,
    total,
    startIndex,
    endIndex,
    pageItems,
    setPage,
    next: () => setPage(page + 1),
    previous: () => setPage(page - 1),
    first: () => setPage(1),
    last: () => setPage(pageCount),
  };
}
