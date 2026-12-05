'use client';

import { useEffect, useMemo, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';
import { useTableUrlState, type FilterDef, type TableState } from '@/shared/ui/admin/data-table';

import { listRequests, type RequestList, type RequestsQuery } from '../api/requests-api';
import { isRequestStatus, REQUEST_STATUSES } from '../lib/transitions';

export const STATUS_KEY = 'status';
export const PACKAGE_KEY = 'packageId';
export const FROM_KEY = 'from';
export const TO_KEY = 'to';
export const SEARCH_KEY = 'q';
export const MAX_RANGE_DAYS = 366;

export function toRequestsQuery(state: TableState): RequestsQuery {
  const query: RequestsQuery = { page: state.page, pageSize: state.pageSize };
  const status = state.values[STATUS_KEY];
  const packageId = Number(state.values[PACKAGE_KEY]);
  const from = state.values[FROM_KEY];
  const to = state.values[TO_KEY];
  const text = state.values[SEARCH_KEY]?.trim();

  if (isRequestStatus(status)) query.status = status;
  if (Number.isInteger(packageId) && packageId > 0) query.packageId = packageId;
  if (from) query.from = from;
  if (to) query.to = to;
  if (text) query.q = text;

  return query;
}

type Settled = { data: RequestList | null; error: MappedAdminError | null; key: string };

// URL state (status, packageId, from, to, q, page) -> one request to GET /admin/package-requests. Nothing here logs:
// the answer holds names, phones and emails.
export function useRequests() {
  const filters = useMemo<FilterDef[]>(
    () => [
      {
        key: STATUS_KEY,
        label: STATUS_KEY,
        options: REQUEST_STATUSES.map((value) => ({ label: value, value })),
        type: 'status',
      },
      // The package id is only checked as a positive number in toRequestsQuery (the options come from the API).
      { key: PACKAGE_KEY, label: PACKAGE_KEY, type: 'text' },
      {
        fromKey: FROM_KEY,
        label: FROM_KEY,
        maxDays: MAX_RANGE_DAYS,
        toKey: TO_KEY,
        type: 'dateRange',
      },
      { key: SEARCH_KEY, label: SEARCH_KEY, type: 'text' },
    ],
    [],
  );
  const table = useTableUrlState(filters);
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const queryText = JSON.stringify(toRequestsQuery(table.state));
  const key = `${reloadCount}|${queryText}`;

  useEffect(() => {
    let isActive = true;

    listRequests(JSON.parse(queryText) as RequestsQuery)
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
