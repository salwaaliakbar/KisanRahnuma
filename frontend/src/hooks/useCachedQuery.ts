import { useEffect, useState } from "react";

import { errorMessage } from "../api/client";

// Results kept for the browser tab's lifetime, by key. Revisiting a page (or going back to a
// page of the farmers list) shows the last data at once and refreshes it in the background,
// so a slow database is felt only on the very first load.
const cache = new Map<string, unknown>();

export interface CachedQuery<T> {
  data: T | null;
  /** A request is in flight (first load or a background refresh). */
  loading: boolean;
  error: string | null;
}

export function useCachedQuery<T>(key: string, fetcher: () => Promise<T>): CachedQuery<T> {
  const [state, setState] = useState<CachedQuery<T>>(() => ({
    data: (cache.get(key) as T | undefined) ?? null,
    loading: true,
    error: null,
  }));

  useEffect(() => {
    let cancelled = false;
    // Show the cached result for the new key, or keep the previous data on screen (under a
    // loader) until the new data arrives, instead of blanking the page.
    setState((s) => ({ data: (cache.get(key) as T | undefined) ?? s.data, loading: true, error: null }));
    fetcher()
      .then((data) => {
        cache.set(key, data);
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((err) => {
        if (!cancelled) setState((s) => ({ ...s, loading: false, error: errorMessage(err) }));
      });
    return () => {
      cancelled = true;
    };
    // The key identifies the request; the fetcher closes over the same values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state;
}

/** Fetch into the cache ahead of time (e.g. the next page), without rendering anything. */
export function prefetchQuery<T>(key: string, fetcher: () => Promise<T>): void {
  if (cache.has(key)) return;
  fetcher()
    .then((data) => cache.set(key, data))
    .catch(() => undefined);
}

/** Drop cached results whose key starts with `prefix` (after data changes). */
export function invalidateQueries(prefix: string): void {
  for (const key of [...cache.keys()]) if (key.startsWith(prefix)) cache.delete(key);
}
