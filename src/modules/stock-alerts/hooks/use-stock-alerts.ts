'use client';

import { useEffect, useSyncExternalStore } from 'react';

import { useAuth } from '@/modules/auth';

import {
  ensureStockAlertsLoaded,
  resetStockAlerts,
  stockAlertsStore,
  type StockAlertsState,
} from '../state/stock-alerts-store';

// The shared state of the customer's requests. A signed-in customer loads the ids once; a visitor clears them.
export function useStockAlerts(): StockAlertsState {
  const { status } = useAuth();
  const snapshot = useSyncExternalStore(
    stockAlertsStore.subscribe,
    stockAlertsStore.getSnapshot,
    stockAlertsStore.getServerSnapshot,
  );

  useEffect(() => {
    if (status === 'authenticated') void ensureStockAlertsLoaded();
    else if (status === 'anonymous') resetStockAlerts();
  }, [status]);

  return snapshot;
}
