'use client';

import { useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import { searchAdmin, type AdminSearchResult } from './search-api';
import { SEARCH_DEBOUNCE_MS } from '@/shared/config/timing';

export { SEARCH_DEBOUNCE_MS };

type Settled = { data: AdminSearchResult | null; error: MappedAdminError | null; key: string };

// One request per settled query. While the next one is on its way the previous answer stays on screen; an older
// request is aborted, so a slow answer can never replace a newer one. `query` is null when nothing should be asked.
export function useAdminSearch(query: string | null) {
  const [settled, setSettled] = useState<Settled | null>(null);
  const [attempt, setAttempt] = useState(0);
  const key = query === null ? null : `${attempt}|${query}`;

  useEffect(() => {
    if (query === null || key === null) return undefined;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchAdmin(query, controller.signal)
        .then((data) => {
          if (!controller.signal.aborted) setSettled({ data, error: null, key });
        })
        .catch((cause: unknown) => {
          if (!controller.signal.aborted) {
            setSettled({ data: null, error: mapApiError(cause), key });
          }
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, query]);

  const isCurrent = key !== null && settled?.key === key;

  return {
    data: key === null ? null : (settled?.data ?? null),
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: key !== null && !isCurrent,
    retry: () => setAttempt((count) => count + 1),
  };
}
