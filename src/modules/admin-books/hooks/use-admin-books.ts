'use client';

import { useEffect, useMemo, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';
import { useTableUrlState } from '@/shared/ui/admin/data-table';

import { listAdminBooks, type AdminBookList, type AdminBooksQuery } from '../api/admin-books-api';
import { buildUrlFilters, toAdminBooksQuery } from '../lib/books-filters';

type Settled = { data: AdminBookList | null; error: MappedAdminError | null; key: string };

// URL state -> one request. `isLoading` is derived (the last answer belongs to another key).
export function useAdminBooks() {
  const filters = useMemo(() => buildUrlFilters(), []);
  const table = useTableUrlState(filters);
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const queryText = JSON.stringify(toAdminBooksQuery(table.state));
  const key = `${reloadCount}|${queryText}`;

  useEffect(() => {
    let isActive = true;

    listAdminBooks(JSON.parse(queryText) as AdminBooksQuery)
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
    filters,
    isFiltered: table.isFiltered,
    isLoading: !isCurrent,
    reload: () => setReloadCount((count) => count + 1),
    table,
  };
}
