'use client';

import { useEffect, useRef, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';
import { useTableUrlState, type FilterDef, type TableState } from '@/shared/ui/admin/data-table';

type Settled<Data> = { data: Data | null; error: MappedAdminError | null; key: string };

// URL state (search, page) -> one request. `isLoading` is derived: the last answer belongs to another key. `fetcher`
// and `toQuery` are read through refs, so a screen can pass inline functions.
export function useTableList<Query, Data>(
  filters: FilterDef[],
  toQuery: (state: TableState) => Query,
  fetcher: (query: Query) => Promise<Data>,
  defaultPageSize?: number,
) {
  const table = useTableUrlState(filters, defaultPageSize);
  const [settled, setSettled] = useState<Settled<Data> | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const fetcherRef = useRef(fetcher);
  const queryText = JSON.stringify(toQuery(table.state));
  const key = `${reloadCount}|${queryText}`;

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    let isActive = true;

    fetcherRef
      .current(JSON.parse(queryText) as Query)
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
    isFiltered: table.isFiltered,
    isLoading: !isCurrent,
    reload: () => setReloadCount((count) => count + 1),
    table,
  };
}
