'use client';

import { useEffect, useMemo, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';
import { useTableUrlState, type FilterDef } from '@/shared/ui/admin/data-table';

import { listAdminEvents, type AdminEventList, type AdminEventsQuery } from '../api/events-api';

type Settled = { data: AdminEventList | null; error: MappedAdminError | null; key: string };

// URL state (page) -> one request to GET /admin/events. The frame has no filter, so only the page is in the URL.
export function useEvents() {
  const filters = useMemo<FilterDef[]>(() => [], []);
  const table = useTableUrlState(filters);
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const queryText = JSON.stringify({ page: table.state.page, pageSize: table.state.pageSize });
  const key = `${reloadCount}|${queryText}`;

  useEffect(() => {
    let isActive = true;

    listAdminEvents(JSON.parse(queryText) as AdminEventsQuery)
      .then((data) => {
        if (isActive) setSettled({ data, error: null, key });
      })
      .catch((cause: unknown) => {
        if (isActive) setSettled({ data: null, error: mapApiError(cause), key });
      });

    return () => {
      isActive = false;
    };
  }, [key, queryText]);

  const isCurrent = settled?.key === key;

  return {
    data: isCurrent ? (settled?.data ?? null) : null,
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: !isCurrent,
    reload: () => setReloadCount((count) => count + 1),
    table,
  };
}
