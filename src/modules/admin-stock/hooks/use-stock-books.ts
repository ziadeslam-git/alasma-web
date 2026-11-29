'use client';

import { useEffect, useMemo, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';
import { useTableUrlState, type FilterDef, type TableState } from '@/shared/ui/admin/data-table';

import {
  listStockBooks,
  type StockBookList,
  type StockBooksQuery,
} from '../api/admin-stock-books-api';

export const SEARCH_KEY = 'q';
export const VIEW_KEY = 'view';
export const VIEW_LOW = 'low';

const copy = messages.admin.stock;

export function buildStockFilters(): FilterDef[] {
  return [
    { key: SEARCH_KEY, label: copy.searchLabel, placeholder: copy.searchLabel, type: 'text' },
    {
      key: VIEW_KEY,
      label: copy.viewAll,
      options: [{ label: copy.viewLow, value: VIEW_LOW }],
      type: 'select',
    },
  ];
}

export function toStockQuery(state: TableState): StockBooksQuery {
  const { values } = state;
  const query: StockBooksQuery = { page: state.page, pageSize: state.pageSize };

  if (values[VIEW_KEY] === VIEW_LOW) query.lowStock = true;
  if (values[SEARCH_KEY]) query.q = values[SEARCH_KEY].slice(0, 100);

  return query;
}

type Settled = { data: StockBookList | null; error: MappedAdminError | null; key: string };

// URL state (q, view, page) -> one request to GET /admin/books. Same shape as the books list.
export function useStockBooks() {
  const filters = useMemo(() => buildStockFilters(), []);
  const table = useTableUrlState(filters);
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const queryText = JSON.stringify(toStockQuery(table.state));
  const key = `${reloadCount}|${queryText}`;

  useEffect(() => {
    let isActive = true;

    listStockBooks(JSON.parse(queryText) as StockBooksQuery)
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
