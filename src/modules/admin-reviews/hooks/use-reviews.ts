'use client';

import { useEffect, useMemo, useState } from 'react';

import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';
import { useTableUrlState, type FilterDef, type TableState } from '@/shared/ui/admin/data-table';

import {
  REVIEW_STATUSES,
  listAdminReviews,
  type AdminReviewList,
  type AdminReviewsQuery,
  type ReviewStatus,
} from '../api/reviews-api';

export const STATUS_KEY = 'status';
export const SEARCH_KEY = 'q';
const SEARCH_MAX = 100;

function isReviewStatus(value: string | undefined): value is ReviewStatus {
  return REVIEW_STATUSES.some((status) => status === value);
}

export function toReviewsQuery(state: TableState): AdminReviewsQuery {
  const status = state.values[STATUS_KEY];
  const query: AdminReviewsQuery = { page: state.page, pageSize: state.pageSize };

  const text = state.values[SEARCH_KEY]?.trim().slice(0, SEARCH_MAX);

  if (isReviewStatus(status)) query.status = status;
  if (text) query.q = text;

  return query;
}

type Settled = { data: AdminReviewList | null; error: MappedAdminError | null; key: string };

// URL state (q, status, page) -> one request to GET /admin/reviews. `isLoading` is derived from the last answer's key.
export function useReviews() {
  const filters = useMemo<FilterDef[]>(
    () => [
      {
        key: STATUS_KEY,
        label: STATUS_KEY,
        options: REVIEW_STATUSES.map((value) => ({ label: value, value })),
        type: 'status',
      },
      { key: SEARCH_KEY, label: SEARCH_KEY, type: 'text' },
    ],
    [],
  );
  const table = useTableUrlState(filters);
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const queryText = JSON.stringify(toReviewsQuery(table.state));
  const key = `${reloadCount}|${queryText}`;

  useEffect(() => {
    let isActive = true;

    listAdminReviews(JSON.parse(queryText) as AdminReviewsQuery)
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
