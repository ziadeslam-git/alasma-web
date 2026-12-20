'use client';

import { useEffect, useMemo, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';
import { useTableUrlState, type FilterDef } from '@/shared/ui/admin/data-table';

import {
  listAbandonedCarts,
  type AbandonedCartList,
  type AbandonedCartsQuery,
} from '../api/carts-api';

export const IDLE_KEY = 'idle';
const copy = messages.admin.abandonedCarts;
// The hours the filter offers; the API accepts 1 to 168 and an empty value means the store's own reminder hours.
export const IDLE_HOURS = ['6', '24', '72', '168'] as const;

type Settled = { data: AbandonedCartList | null; error: MappedAdminError | null; key: string };

// URL state (idle, page) -> one request to GET /admin/abandoned-carts.
export function useAbandonedCarts() {
  const filters = useMemo<FilterDef[]>(
    () => [
      {
        key: IDLE_KEY,
        label: copy.idleLabel,
        options: IDLE_HOURS.map((hours) => ({ label: copy.idle[hours], value: hours })),
        type: 'select',
      },
    ],
    [],
  );
  const table = useTableUrlState(filters);
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const idle = table.state.values[IDLE_KEY];
  const queryText = JSON.stringify({
    page: table.state.page,
    pageSize: table.state.pageSize,
    ...(idle ? { minIdleHours: Number(idle) } : {}),
  });
  const key = `${reloadCount}|${queryText}`;

  useEffect(() => {
    let isActive = true;

    listAbandonedCarts(JSON.parse(queryText) as AbandonedCartsQuery)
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
