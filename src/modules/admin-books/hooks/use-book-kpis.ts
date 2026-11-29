'use client';

import { useEffect, useState } from 'react';

import { countAdminBooks } from '../api/admin-books-api';

export const KPI_KEYS = ['total', 'published', 'lowStock', 'outOfPrint'] as const;

export type KpiKey = (typeof KPI_KEYS)[number];

export type KpiValue =
  { state: 'error' } | { state: 'loading' } | { state: 'ready'; value: number };

const FILTERS = {
  lowStock: 'lowStock',
  outOfPrint: { status: 'OutOfPrint' },
  published: { status: 'Published' },
  total: {},
} as const;

const INITIAL: Record<KpiKey, KpiValue> = {
  lowStock: { state: 'loading' },
  outOfPrint: { state: 'loading' },
  published: { state: 'loading' },
  total: { state: 'loading' },
};

// Four counts from the list endpoints (one row each, only totalCount is read). Each card settles on its own, and one
// failing request leaves a dash on that card only.
export function useBookKpis(): Record<KpiKey, KpiValue> {
  const [values, setValues] = useState(INITIAL);

  useEffect(() => {
    let isActive = true;

    function settle(key: KpiKey, value: KpiValue) {
      if (isActive) setValues((current) => ({ ...current, [key]: value }));
    }

    for (const key of KPI_KEYS) {
      countAdminBooks(FILTERS[key])
        .then((total) => settle(key, { state: 'ready', value: total }))
        .catch(() => settle(key, { state: 'error' }));
    }

    return () => {
      isActive = false;
    };
  }, []);

  return values;
}
