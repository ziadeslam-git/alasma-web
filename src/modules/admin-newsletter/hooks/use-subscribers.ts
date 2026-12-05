'use client';

import { useEffect, useMemo, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';
import { useTableUrlState, type FilterDef, type TableState } from '@/shared/ui/admin/data-table';

import {
  listSubscribers,
  SUBSCRIBER_STATUSES,
  type SubscriberList,
  type SubscribersExportQuery,
  type SubscribersQuery,
  type SubscriberStatus,
} from '../api/subscribers-api';

export const STATUS_KEY = 'status';
export const SEARCH_KEY = 'q';

function isSubscriberStatus(value: string | undefined): value is SubscriberStatus {
  return SUBSCRIBER_STATUSES.some((status) => status === value);
}

// The filters shared by the list and the export (the export has no paging).
export function toExportQuery(state: TableState): SubscribersExportQuery {
  const query: SubscribersExportQuery = {};
  const status = state.values[STATUS_KEY];
  const text = state.values[SEARCH_KEY]?.trim();

  if (isSubscriberStatus(status)) query.status = status;
  if (text) query.q = text;

  return query;
}

export function toSubscribersQuery(state: TableState): SubscribersQuery {
  return { ...toExportQuery(state), page: state.page, pageSize: state.pageSize };
}

type Settled = { data: SubscriberList | null; error: MappedAdminError | null; key: string };

// URL state (status, q, page) -> one request to GET /admin/subscribers. `isLoading` comes from the last answer's key.
// Nothing here logs: the answer holds email addresses.
export function useSubscribers() {
  const filters = useMemo<FilterDef[]>(
    () => [
      {
        key: STATUS_KEY,
        label: STATUS_KEY,
        options: SUBSCRIBER_STATUSES.map((value) => ({ label: value, value })),
        type: 'status',
      },
      { key: SEARCH_KEY, label: SEARCH_KEY, type: 'text' },
    ],
    [],
  );
  const table = useTableUrlState(filters);
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const queryText = JSON.stringify(toSubscribersQuery(table.state));
  const key = `${reloadCount}|${queryText}`;

  useEffect(() => {
    let isActive = true;

    listSubscribers(JSON.parse(queryText) as SubscribersQuery)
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
