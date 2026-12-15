'use client';

import { useEffect, useState } from 'react';

import {
  getAdminOrderCounts,
  type AdminOrderCounts,
  type AdminOrdersQuery,
} from '../api/admin-orders-api';

export const KPI_KEYS = ['today', 'review', 'preparing', 'shipped'] as const;

export type KpiKey = (typeof KPI_KEYS)[number];

export type KpiValue =
  { state: 'error' } | { state: 'loading' } | { state: 'ready'; value: number };

// The API wants whole seconds; toISOString adds milliseconds.
function instant(date: Date): string {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

// Today as the browser's own calendar day: from its first instant to the first instant of tomorrow.
export function todayRange(now: Date): Pick<AdminOrdersQuery, 'from' | 'to'> {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  return { from: instant(start), to: instant(end) };
}

const INITIAL: Record<KpiKey, KpiValue> = {
  preparing: { state: 'loading' },
  review: { state: 'loading' },
  shipped: { state: 'loading' },
  today: { state: 'loading' },
};

type StatusKpi = Exclude<KpiKey, 'today'>;

const STATUS_OF: Record<StatusKpi, string> = {
  preparing: 'Preparing',
  review: 'PaymentReview',
  shipped: 'Shipped',
};

function statusValue(counts: AdminOrderCounts, key: StatusKpi): KpiValue {
  const count = counts.byStatus[STATUS_OF[key]];

  return count === undefined ? { state: 'error' } : { state: 'ready', value: Number(count) };
}

// Two calls to the counts endpoint: today's total needs a period, and the three status cards count every order. A
// failing call leaves a dash on its own cards only.
export function useOrderKpis(): Record<KpiKey, KpiValue> {
  const [values, setValues] = useState(INITIAL);

  useEffect(() => {
    let isActive = true;

    function settle(next: Partial<Record<KpiKey, KpiValue>>) {
      if (isActive) setValues((current) => ({ ...current, ...next }));
    }

    getAdminOrderCounts(todayRange(new Date()))
      .then((counts) => settle({ today: { state: 'ready', value: Number(counts.total) } }))
      .catch(() => settle({ today: { state: 'error' } }));

    getAdminOrderCounts()
      .then((counts) =>
        settle({
          preparing: statusValue(counts, 'preparing'),
          review: statusValue(counts, 'review'),
          shipped: statusValue(counts, 'shipped'),
        }),
      )
      .catch(() =>
        settle({
          preparing: { state: 'error' },
          review: { state: 'error' },
          shipped: { state: 'error' },
        }),
      );

    return () => {
      isActive = false;
    };
  }, []);

  return values;
}
