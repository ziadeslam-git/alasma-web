'use client';

import { useCallback, useEffect, useState } from 'react';

import { getAdminOrder, type AdminOrderDetails } from '../api/admin-order-details-api';
import { getAdminErrorMessage, mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';

type Settled = { error: MappedAdminError | null; key: string; order: AdminOrderDetails | null };

// One order call: gets the row version the screen last read, answers with the order as the API now has it.
export type OrderCall = (rowVersion: string) => Promise<AdminOrderDetails>;

// A business error that means "someone else moved the order": the screen reloads so the buttons follow the new state.
const RELOAD_CODES: ReadonlySet<string> = new Set(['invalid_state_transition', 'order_not_found']);

// The kinds that become a message on the page. Everything else (network, timeout, server) is thrown back to the dialog
// so it stays open and the same click can be tried again.
const MESSAGE_KINDS: ReadonlySet<string> = new Set([
  'business',
  'forbidden',
  'not_found',
  'rate_limited',
  'validation',
]);

// GET /admin/orders/{id} plus every write on it. A write that succeeds replaces the order with the response (the API
// returns the new order, so no second read). `isLoading` is derived, like the list, so no state is set in the effect.
export function useAdminOrder(id: string) {
  const [settled, setSettled] = useState<Settled | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [conflict, setConflict] = useState<OrderCall | null>(null);
  const key = `${id}|${reloadCount}`;

  useEffect(() => {
    let isActive = true;

    getAdminOrder(id)
      .then((order) => {
        if (isActive) setSettled({ error: null, key, order });
      })
      .catch((cause: unknown) => {
        if (isActive) setSettled({ error: mapApiError(cause), key, order: null });
      });

    return () => {
      isActive = false;
    };
  }, [id, key]);

  const isCurrent = settled?.key === key;
  const order = settled?.order ?? null;
  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  const replace = useCallback(
    (next: AdminOrderDetails) => setSettled({ error: null, key, order: next }),
    [key],
  );

  // Runs one write. Resolves when the write is done or fully explained on the page (a message, or the conflict dialog);
  // throws only for what the user may simply try again. The answer is true only when the write went through.
  const perform = useCallback(
    async (call: OrderCall): Promise<boolean> => {
      if (!order) return false;

      try {
        replace(await call(order.rowVersion));
        setNotice(null);

        return true;
      } catch (cause) {
        const mapped = mapApiError(cause);

        if (mapped.kind === 'conflict') {
          setConflict(() => call);

          return false;
        }

        if (!MESSAGE_KINDS.has(mapped.kind)) throw cause;

        setNotice(getAdminErrorMessage(mapped.messageKey));

        if (mapped.code && RELOAD_CODES.has(mapped.code)) reload();

        return false;
      }
    },
    [order, reload, replace],
  );

  return {
    clearConflict: () => setConflict(null),
    clearNotice: () => setNotice(null),
    conflict,
    error: isCurrent ? (settled?.error ?? null) : null,
    isLoading: !isCurrent,
    notice,
    order: isCurrent ? order : null,
    perform,
    reload,
    replace,
  };
}
