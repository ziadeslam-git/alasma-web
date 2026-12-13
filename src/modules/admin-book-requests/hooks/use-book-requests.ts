'use client';

import { useEffect, useMemo, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';
import { useTableUrlState, type FilterDef, type TableState } from '@/shared/ui/admin/data-table';

import {
  listBookRequests,
  type BookRequestKind,
  type BookRequestList,
  type BookRequestsQuery,
  type BookRequestStatus,
} from '../api/book-requests-api';

export const STATUS_KEY = 'status';
export const KIND_KEY = 'kind';
export const STAFF_KEY = 'staffUserId';
export const REQUEST_STATUSES: readonly BookRequestStatus[] = ['Pending', 'Approved', 'Rejected'];
export const REQUEST_KINDS: readonly BookRequestKind[] = [
  'Create',
  'Details',
  'Price',
  'Stock',
  'Status',
];

function isStatus(value: string | undefined): value is BookRequestStatus {
  return REQUEST_STATUSES.includes(value as BookRequestStatus);
}

function isKind(value: string | undefined): value is BookRequestKind {
  return REQUEST_KINDS.includes(value as BookRequestKind);
}

export function toBookRequestsQuery(state: TableState): BookRequestsQuery {
  const query: BookRequestsQuery = { page: state.page, pageSize: state.pageSize };
  const status = state.values[STATUS_KEY];
  const kind = state.values[KIND_KEY];
  const staff = Number(state.values[STAFF_KEY]);

  if (isStatus(status)) query.status = status;
  if (isKind(kind)) query.kind = kind;
  if (Number.isInteger(staff) && staff > 0) query.staffUserId = staff;

  return query;
}

type Settled = { data: BookRequestList | null; error: MappedAdminError | null; key: string };

// URL state (status, kind, staffUserId, page) -> one GET /admin/book-requests.
export function useBookRequests() {
  const filters = useMemo<FilterDef[]>(
    () => [
      {
        key: STATUS_KEY,
        label: STATUS_KEY,
        options: REQUEST_STATUSES.map((value) => ({ label: value, value })),
        type: 'status',
      },
      {
        key: KIND_KEY,
        label: KIND_KEY,
        options: REQUEST_KINDS.map((value) => ({ label: value, value })),
        type: 'status',
      },
      { key: STAFF_KEY, label: STAFF_KEY, type: 'text' },
    ],
    [],
  );
  const table = useTableUrlState(filters);
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const queryText = JSON.stringify(toBookRequestsQuery(table.state));
  const key = `${reloadCount}|${queryText}`;

  useEffect(() => {
    let isActive = true;

    listBookRequests(JSON.parse(queryText) as BookRequestsQuery)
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
