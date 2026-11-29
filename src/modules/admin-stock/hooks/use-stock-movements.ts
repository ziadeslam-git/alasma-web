'use client';

import { useEffect, useState } from 'react';

import { listAdminStockMovements, type StockMovementPage } from '../api/admin-stock-api';

type Settled = { data: StockMovementPage | null; hasFailed: boolean; key: string };

// One page of a book's movements. `refreshKey` changes after an adjustment so the newest movement shows up.
export function useStockMovements(bookId: number, page: number, refreshKey: number) {
  const [settled, setSettled] = useState<Settled | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const key = `${bookId}|${page}|${refreshKey}|${retryCount}`;

  useEffect(() => {
    let isActive = true;

    listAdminStockMovements(bookId, page)
      .then((data) => {
        if (isActive) setSettled({ data, hasFailed: false, key });
      })
      .catch(() => {
        if (isActive) setSettled({ data: null, hasFailed: true, key });
      });

    return () => {
      isActive = false;
    };
  }, [bookId, key, page]);

  const isCurrent = settled?.key === key;

  return {
    data: isCurrent ? (settled?.data ?? null) : null,
    hasFailed: isCurrent && settled.hasFailed,
    isLoading: !isCurrent,
    retry: () => setRetryCount((count) => count + 1),
  };
}
