'use client';

import { useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import { getHistory, type HistoryPage } from '../api/permissions-api';

type Settled = { data: HistoryPage | null; error: MappedAdminError | null; token: string };

// One request per page, page size and reload token (a change just saved bumps `reloadKey`, so the new line shows up).
// `isLoading` is derived: the last answer belongs to an older token.
export function useHistory(page: number, pageSize: number, reloadKey: number) {
  const [retries, setRetries] = useState(0);
  const [settled, setSettled] = useState<Settled | null>(null);
  const token = `${page}:${pageSize}:${reloadKey}:${retries}`;

  useEffect(() => {
    let isActive = true;

    getHistory(page, pageSize)
      .then((data) => {
        if (isActive) setSettled({ data, error: null, token });
      })
      .catch((cause: unknown) => {
        if (isActive) setSettled({ data: null, error: mapApiError(cause), token });
      });

    return () => {
      isActive = false;
    };
  }, [page, pageSize, token]);

  const isCurrent = settled?.token === token;

  return {
    data: isCurrent ? (settled?.data ?? null) : null,
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: !isCurrent,
    retry: () => setRetries((count) => count + 1),
  };
}
