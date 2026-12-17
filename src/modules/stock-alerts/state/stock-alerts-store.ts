import { ApiError } from '@/shared/lib/api';

import { cancelStockAlert, getStockAlertIds, requestStockAlert } from '../api/stock-alerts-api';

// The ids of the books the signed-in customer asked about, shared by every «أبلغني» button on the page. Memory only:
// nothing is written to web storage.
export type StockAlertsStatus = 'idle' | 'loading' | 'ready' | 'error';

export type StockAlertsState = {
  status: StockAlertsStatus;
  ids: ReadonlySet<number>;
  pending: ReadonlySet<number>;
};

const initialState: StockAlertsState = { status: 'idle', ids: new Set(), pending: new Set() };

let state: StockAlertsState = initialState;
let generation = 0;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function publish(next: StockAlertsState) {
  state = next;
  listeners.forEach((listener) => listener());
}

const withId = (set: ReadonlySet<number>, id: number, present: boolean) => {
  const next = new Set(set);
  if (present) next.add(id);
  else next.delete(id);
  return next;
};

export const stockAlertsStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => state,
  getServerSnapshot: () => initialState,
};

// One request per session however many buttons are mounted.
export function ensureStockAlertsLoaded(): Promise<void> {
  if (state.status === 'ready') return Promise.resolve();
  if (loading) return loading;
  const mine = generation;
  publish({ ...state, status: 'loading' });
  loading = getStockAlertIds()
    .then((ids) => {
      if (mine !== generation) return;
      publish({ ...state, status: 'ready', ids: new Set(ids) });
    })
    .catch(() => {
      if (mine !== generation) return;
      publish({ ...state, status: 'error' });
    })
    .finally(() => {
      if (mine === generation) loading = null;
    });
  return loading;
}

// Sign-out or another customer: nothing of the previous session may stay.
export function resetStockAlerts() {
  generation += 1;
  loading = null;
  if (state !== initialState) publish(initialState);
}

// Optimistic: the id changes at once, the request follows, and a failure puts the id back before the error is thrown.
// 409 on a request means it was already open, so the id stays and nothing is thrown.
export async function setStockAlert(bookId: number, wanted: boolean): Promise<void> {
  if (state.pending.has(bookId)) return;
  const mine = generation;
  const hasPrevious = state.ids.has(bookId);
  publish({
    ...state,
    ids: withId(state.ids, bookId, wanted),
    pending: withId(state.pending, bookId, true),
  });
  try {
    await (wanted ? requestStockAlert(bookId) : cancelStockAlert(bookId));
  } catch (error) {
    if (wanted && error instanceof ApiError && error.code === 'stock_alert_exists') return;
    if (mine === generation) {
      publish({ ...state, ids: withId(state.ids, bookId, hasPrevious) });
    }
    throw error;
  } finally {
    if (mine === generation) {
      publish({ ...state, pending: withId(state.pending, bookId, false) });
    }
  }
}
