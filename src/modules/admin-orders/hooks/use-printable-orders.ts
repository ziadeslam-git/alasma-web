'use client';

import { useCallback, useEffect, useState } from 'react';

import { listAdminOrders, type AdminOrderListItem } from '../api/admin-orders-api';

// The invoice and the shipping label exist from Confirmed through Delivered, so those are the orders worth printing.
const PRINTABLE_STATUSES = ['Confirmed', 'Preparing', 'Shipped', 'Delivered'] as const;
const PER_STATUS = 10;
const MAX_OPTIONS = 10;

type Settled = { key: number; orders: AdminOrderListItem[] | null };

// The newest printable orders, for the picker of the printed-reports page: one request per status (the list filters one
// status at a time), merged newest first. `isLoading` is derived, so no state is set inside the effect.
export function usePrintableOrders() {
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    Promise.all(
      PRINTABLE_STATUSES.map((status) =>
        listAdminOrders({ page: 1, pageSize: PER_STATUS, status }),
      ),
    )
      .then((lists) => {
        const merged = lists
          .flatMap((list) => list.items)
          // an order can move between two requests: keep each one once
          .filter((item, index, all) => all.findIndex((x) => x.orderId === item.orderId) === index)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, MAX_OPTIONS);

        if (isActive) setSettled({ key: reloadCount, orders: merged });
      })
      .catch(() => {
        if (isActive) setSettled({ key: reloadCount, orders: null });
      });

    return () => {
      isActive = false;
    };
  }, [reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);
  const isCurrent = settled?.key === reloadCount;

  return {
    isLoading: !isCurrent,
    orders: isCurrent ? (settled?.orders ?? null) : null,
    reload,
  };
}
