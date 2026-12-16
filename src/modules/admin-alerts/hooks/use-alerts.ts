'use client';

import { useEffect, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

import { listAlerts, type AlertFilters, type AlertList } from '../api/alerts-api';

type Settled = { data: AlertList | null; error: MappedAdminError | null; token: string };

// One request per filters, page, page size and reload token (a resolved alert bumps `reloadKey`, so the row leaves the
// open list). `isLoading` is derived: the last answer belongs to an older token.
export function useAlerts(
  filters: AlertFilters,
  page: number,
  pageSize: number,
  reloadKey: number,
) {
  const [retries, setRetries] = useState(0);
  const [settled, setSettled] = useState<Settled | null>(null);
  const { q, status, type } = filters;
  const token = `${status}:${type ?? ''}:${q ?? ''}:${page}:${pageSize}:${reloadKey}:${retries}`;

  useEffect(() => {
    let isActive = true;

    listAlerts({ q, status, type }, page, pageSize)
      .then((data) => {
        if (isActive) setSettled({ data, error: null, token });
      })
      .catch((cause: unknown) => {
        if (isActive) setSettled({ data: null, error: mapApiError(cause), token });
      });

    return () => {
      isActive = false;
    };
  }, [page, pageSize, q, status, token, type]);

  const isCurrent = settled?.token === token;

  return {
    data: isCurrent ? (settled?.data ?? null) : null,
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: !isCurrent,
    retry: () => setRetries((count) => count + 1),
  };
}
